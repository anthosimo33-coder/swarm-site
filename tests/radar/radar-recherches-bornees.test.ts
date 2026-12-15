import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withAppMirror } from "../../convex/radar/functions";
import { reconcileStep } from "../../convex/radar/radarAppRules";
import { otherPlaceOf, placeOf } from "../../convex/radar/radarAppRulesSync";
import { MAX_PER_OTHER_APP, MAX_TRACKED } from "../../convex/radar/radarNetworkMath";
import { attachFromSearch, finishNetworkSearch } from "../../convex/radar/radarNetworks";
import { moveAccount, refreshAppNet, trackedCounts } from "../../convex/radar/radarSignals";
import { SCENARIOS, SC_KEY, runScenario } from "./briques-banc";
import { memoryDb, type MemoryDb, type MemoryDoc } from "./convex-memory-db";
import { DAY, gibPerDay, realAccount, realApp, realApps, world, type World } from "./monde-facture";

/**
 * LA RECHERCHE DU RÉSEAU, MOINS CHÈRE EN BASE (15/12/2026, facture Convex). Le 15/12/2026, `attachFromSearch` (une page
 * de la recherche du réseau d'une app) a lu 520 Mo en 386 appels sur 14 h : 1,35 Mo par appel, ~0,83 Gio par jour au
 * rythme du jour (93 à 198 appels par jour du 12 au 14/12). Mesuré appel par appel dans les journaux de la prod
 * (`usageStats`) : presque tout vient du COMPTEUR DES PLACES (radarSignals.trackedCounts), lu dès qu'un auteur qui cite
 * l'app n'est pas encore suivi — ~1 600 lignes du miroir radarAppRules (~0,4 Mo ; avant que le miroir soit déclaré
 * complet, le 15/12 à 4 h 31 UTC, les mêmes apps entières dans radarApps), pour répondre le plus souvent « plein » : les
 * comptes suivis prenaient 34 938 places sur 35 000 le 14/12.
 *
 * Ce qu'on prouve ici, sur la base en mémoire qui compte les octets (tests/radar/convex-memory-db.ts), dans un monde à la
 * taille de la prod (tests/radar/monde-facture.ts) :
 *  1. LE COMPTE DES PLACES (radarPlaces) rend les mêmes décisions que le calcul complet — mêmes comptes rattachés, mêmes
 *     refus « plein », mêmes écritures — en lisant une ligne au lieu de ~1 600 ; il suit chaque écriture d'une ligne du
 *     miroir, et la réconciliation de chaque jour le refait et range son écart ;
 *  2. LE RÉSUMÉ DU RÉSEAU (refreshAppNet, qui relit tous les comptes de l'app) est refait une fois à la fin de la
 *     recherche de l'app, et non après chaque page qui rattache un compte : le même résumé à la fin.
 */

const NOW = Date.parse("2026-12-15T12:00:00Z");
const HOUR = 3_600_000;
const APPS = 2_450;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
});

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const run = (f: unknown, ctx: unknown, args: unknown) => (f as Handler)._handler(ctx, args);

function ctxOf(tables: Record<string, MemoryDoc[]>) {
  const mem = memoryDb(tables, { limit: null });
  const scheduled: { fn: string; args: unknown }[] = [];
  const ctx = { db: mem.db, scheduler: { runAfter: async (_ms: number, ref: unknown, args: unknown) => void scheduled.push({ fn: getFunctionName(ref as never), args }) } };
  return { mem, ctx, scheduled };
}

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const kib = (b: number) => `${(b / 1024).toFixed(1)} Kio`;

/** La réconciliation du miroir jouée jusqu'au bout (elle pose aussi le compte des places). */
async function reconcileAll(tables: Record<string, MemoryDoc[]>): Promise<void> {
  const { ctx } = ctxOf(tables);
  let step = { phase: "apps" as "apps" | "rows" | "done", cursor: null as string | null, fixed: 0, startedAt: NOW };
  const c = withAppMirror(ctx as never) as never;
  while (step.phase !== "done") step = await reconcileStep(c, step);
}

/** Les places comptées sur les lignes du miroir, telles qu'elles sont : ce que le compte des places doit dire. */
function placesOfRows(tables: Record<string, MemoryDoc[]>) {
  const rows = (tables.radarAppRules ?? []) as unknown as Parameters<typeof placeOf>[0][];
  return { total: rows.reduce((n, r) => n + placeOf(r), 0), others: rows.reduce((n, r) => n + otherPlaceOf(r), 0) };
}
const placesDoc = (tables: Record<string, MemoryDoc[]>) => {
  const p = tables.radarPlaces?.[0];
  return p ? { total: p.total as number, others: p.others as number } : null;
};

/** Une vidéo de recherche (radarSignals.signalInput) d'un auteur, qui cite l'app ou non. */
function video(videoId: string, handle: string, caption: string, extra: Record<string, unknown> = {}) {
  return {
    videoId,
    url: `https://www.tiktok.com/@${handle}/video/${videoId}`,
    authorId: `uid_${handle}`,
    authorHandle: handle,
    authorFans: 3_400,
    caption,
    lang: "en",
    region: "US",
    publishedAt: NOW - 30 * HOUR,
    isAd: false,
    views: 48_000,
    likes: 2_100,
    comments: 64,
    shares: 17,
    saves: 40,
    hook: "pov tu testes encore une app",
    ...extra,
  };
}

/**
 * Le monde d'une page de recherche, à la taille de la prod : 2 450 apps (1 600 environ avec des comptes), le miroir
 * réconcilié, l'app cherchée avec ses comptes et sa recherche en cours, des auteurs déjà suivis (sous elle ou une autre
 * app), un auteur écarté par le filtre d'entrée, des vidéos déjà rangées en signaux. `room` : places laissées sous le
 * plafond de tous les comptes ; `ofApp` : la place que prend déjà l'app cherchée.
 */
function pageWorld(seed: number, opts: { room: number; ofApp: number; mirror?: boolean }) {
  const w = world(seed);
  const apps = realApps(w, APPS, NOW);
  // Comme en prod (2 apps sur 2 508 le 14/12) : presque toutes les apps ont leur compteur ; deux n'en ont pas encore.
  apps.filter((a) => a.trackedCount === undefined).forEach((a, i) => i >= 2 && (a.trackedCount = 0));
  // Et la même part d'apps avec des comptes : 1 628 sur 2 508 le 14/12.
  const withAccounts = Math.round((APPS * 1_628) / 2_508);
  let counted = apps.filter((a) => (a.trackedCount as number | undefined) !== 0).length;
  for (const a of apps) {
    if (counted >= withAccounts) break;
    if (a.trackedCount !== 0) continue;
    a.trackedCount = 1 + (counted % 7);
    counted++;
  }
  w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  const target = realApp(w, APPS, NOW, {
    slug: "cible",
    name: "Cible",
    rivalOf: [],
    strong: ["cibleapp"],
    weak: [],
    context: [],
    not: undefined,
    searches: ["cibleapp", "#cibleapp"],
    status: "active",
    pausedReason: undefined,
    trackedCount: opts.ofApp,
    net: { accounts: opts.ofApp, active: opts.ofApp, posts7d: 3, at: NOW - DAY },
    networkSearch: { requestedAt: NOW - 5 * 60_000, startedAt: NOW - 5 * 60_000, step: 1, steps: 4, attached: 0, signals: 0 },
  });
  delete target.not;
  delete target.pausedReason;
  for (let i = 0; i < Math.min(opts.ofApp, 40); i++) realAccount(w, 10_000 + i, target._id, NOW);
  realAccount(w, 20_001, apps.find((a) => a.status === "active")!._id, NOW, { handle: "suivie_ailleurs" });
  w.add("radarRejected", { handle: "ecartee_hier", appId: target._id, at: NOW - DAY });
  // Une grosse app prend ce qu'il faut pour laisser `room` places sous le plafond.
  const used = w.tables.radarApps.reduce((n, a) => n + placeOf({ trackedCount: a.trackedCount as number | undefined, offTopic: (a.net as { offTopic?: number } | undefined)?.offTopic }), 0);
  realApp(w, APPS + 1, NOW, { trackedCount: MAX_TRACKED - opts.room - used, net: { accounts: 0, active: 0, posts7d: 0, at: NOW - DAY } });
  const videos = [
    video("7400000000000000101", "compte10000", "cibleapp ma routine du soir #cibleapp"),
    video("7400000000000000102", "nouvelle_1", "j'ai testé cibleapp pendant 7 jours"),
    video("7400000000000000103", "ecartee_hier", "cibleapp avis honnête"),
    video("7400000000000000104", "nouvelle_fr", "cibleapp c'est trop bien", { lang: "fr", region: "FR" }),
    video("7400000000000000105", "suivie_ailleurs", "cibleapp vs les autres"),
    video("7400000000000000106", "nouvelle_2", "the cibleapp hack nobody talks about", { views: 260_000 }),
    video("7400000000000000107", "hors_sujet", "ma routine du matin #fyp"),
    video("7400000000000000108", "nouvelle_3", "cibleapp day 3", { lang: "fr", region: "FR" }),
  ];
  // Deux vidéos déjà rangées en signaux (vues relevées avant).
  for (const v of [videos[0], videos[5]]) {
    w.add("radarSignals", {
      ...v,
      platform: "tiktok",
      views: 20_000,
      ratio: 5.9,
      snapshots: Array.from({ length: 8 }, (_, k) => ({ at: NOW - (8 - k) * 6 * HOUR, views: 2_500 * (k + 1) })),
      foundBy: ["réseau Cible"],
      appId: target._id,
      appName: "Cible",
      appRivalOf: [],
      firstSeenAt: NOW - 2 * DAY,
      lastSeenAt: NOW - DAY,
    });
  }
  return { w, target, videos };
}

/** Le monde, miroir réconcilié (le compte des places posé) : `withPlaces` faux, il est retiré (calcul complet). */
async function prepared(seed: number, opts: { room: number; ofApp: number }, withPlaces: boolean) {
  const p = pageWorld(seed, opts);
  await reconcileAll(p.w.tables);
  if (!withPlaces) delete p.w.tables.radarPlaces;
  return p;
}

/** Une page de recherche jouée ; ses écritures hors du compte des places (lui seul diffère d'un chemin à l'autre). */
async function onePage(p: Awaited<ReturnType<typeof prepared>>, extra: Record<string, unknown> = {}) {
  const { mem, ctx, scheduled } = ctxOf(p.w.tables);
  const out = await run(attachFromSearch, ctx, { appId: p.target._id, videos: p.videos, foundBy: "réseau Cible", now: NOW, step: 2, ...extra });
  const writes = mem.writes().filter((x) => x.table !== "radarPlaces");
  return { out, writes: renumbered(writes), scheduled, mem };
}

/**
 * Les documents créés renumérotés dans l'ordre où ils apparaissent : le calcul complet crée d'abord le compte des places
 * (la première fois, cf trackedCounts), ce qui décale d'un cran le numéro des documents créés après lui.
 */
function renumbered(writes: unknown): unknown {
  const seen = new Map<string, string>();
  const text = JSON.stringify(writes).replace(/\b([A-Za-z]+)_w\d{5}\b/g, (id, table: string) => {
    if (!seen.has(id)) seen.set(id, `${table}_n${seen.size}`);
    return seen.get(id)!;
  });
  return JSON.parse(text) as unknown;
}

// ─── 1. Le compte des places ─────────────────────────────────────────────────────────────────────────────────────

describe("compte des places : une page de recherche ne relit plus les lignes du miroir", () => {
  const CASES = [
    ["réseau plein (le cas du 15/12)", { room: 0, ofApp: 40 }],
    ["deux places : deux comptes entrent, puis « plein », même pour un compte francophone", { room: 2, ofApp: 40 }],
    ["l'app au plafond de 300 : un compte francophone passe outre", { room: 500, ofApp: MAX_PER_OTHER_APP - 1 }],
  ] as const;
  for (const [what, opts] of CASES) {
    it(`${what} : mêmes comptes, mêmes refus, mêmes signaux, mêmes écritures que le calcul complet`, { timeout: 60_000 }, async () => {
      const slow = await onePage(await prepared(31, opts, false));
      const fast = await onePage(await prepared(31, opts, true));
      expect(fast.out).toEqual(slow.out);
      expect(fast.writes).toEqual(slow.writes);
      expect(fast.scheduled).toEqual(slow.scheduled);
      // Le scénario passe par l'issue annoncée (sinon l'égalité ne dirait rien d'elle).
      const added = slow.writes.filter((x) => x.op === "insert" && x.table === "radarTracked").map((x) => (x.value as { handle: string }).handle);
      if (opts.room === 0) expect(added).toEqual([]);
      if (opts.room === 2) expect(added).toEqual(["nouvelle_1", "nouvelle_fr"]);
      if (opts.room === 500) expect(added).toEqual(["nouvelle_1", "nouvelle_fr", "nouvelle_3"]);
      const ns = slow.writes.filter((x) => x.table === "radarApps" && "networkSearch" in ((x.value ?? {}) as object)).at(-1)?.value as { networkSearch: { full?: number } };
      expect(ns.networkSearch.full ?? 0).toBe(opts.room === 0 ? 4 : opts.room === 2 ? 2 : 1);
    });
  }

  it("réseau plein : ~1 600 lignes du miroir lues par le calcul complet, une ligne et le compte par le compte des places", { timeout: 60_000 }, async () => {
    // Le régime de croisière : les deux apps sans compteur déjà recomptées (par le premier passage, comme en prod).
    const warm = async (withPlaces: boolean) => {
      const p = await prepared(32, { room: 0, ofApp: 40 }, true);
      await trackedCounts(withAppMirror(ctxOf(p.w.tables).ctx as never) as never);
      expect(p.w.tables.radarAppRules.filter((r) => r.trackedCount === undefined)).toEqual([]);
      if (!withPlaces) delete p.w.tables.radarPlaces;
      return p;
    };
    const slowP = await warm(false);
    const fastP = await warm(true);
    const counted = slowP.w.tables.radarAppRules.filter((r) => r.trackedCount === undefined || (r.trackedCount as number) > 0).length;
    expect(counted).toBeGreaterThan(1_200);
    const slow = await onePage(slowP);
    const fast = await onePage(fastP);
    expect(slow.mem.readsOf("radarAppRules")).toBeGreaterThanOrEqual(counted);
    expect(fast.mem.readsOf("radarAppRules")).toBeLessThanOrEqual(1);
    expect(fast.mem.readsOf("radarPlaces")).toBe(1);
    expect(fast.mem.readBytes()).toBeLessThan(slow.mem.readBytes() / 10);
    const saved = slow.mem.readBytes() - fast.mem.readBytes();
    console.log(
      `[compte des places] page de recherche, réseau plein : ${kib(slow.mem.readBytes())} → ${kib(fast.mem.readBytes())} lus ; ` +
        `au rythme du 15/12 (386 appels en 14 h, ~662 par jour) : −${gibPerDay(saved, 662).toFixed(3)} Gio/j au banc`,
    );
  });

  it("le premier calcul complet, miroir déclaré complet, pose le compte ; le suivant le lit", { timeout: 60_000 }, async () => {
    const p = await prepared(33, { room: 3, ofApp: 12 }, false);
    expect(p.w.tables.radarPlaces).toBeUndefined();
    const first = ctxOf(p.w.tables);
    const c1 = await trackedCounts(withAppMirror(first.ctx as never) as never);
    expect(placesDoc(p.w.tables)).toEqual({ total: c1.total, others: c1.others });
    expect(c1.total).toBe(MAX_TRACKED - 3);
    const second = ctxOf(p.w.tables);
    const c2 = await trackedCounts(withAppMirror(second.ctx as never) as never);
    expect({ total: c2.total, others: c2.others }).toEqual({ total: c1.total, others: c1.others });
    expect(second.mem.readsOf("radarAppRules")).toBe(0);
    expect(second.mem.writes()).toEqual([]);
  });

  it("une app sans compteur : ses comptes comptés et posés, comme le calcul complet, et le compte des places les prend", { timeout: 60_000 }, async () => {
    const make = async (withPlaces: boolean) => {
      const p = await prepared(34, { room: 50, ofApp: 12 }, withPlaces);
      const sans = p.w.tables.radarApps.find((a) => a.slug !== "cible" && a.trackedCount === 7)!;
      for (let i = 0; i < 9; i++) realAccount(p.w, 30_000 + i, sans._id, NOW);
      // Son compteur retiré (radarAuto : motifs réparés) : à recompter. Les lignes du miroir suivent.
      const { ctx } = ctxOf(p.w.tables);
      await (withAppMirror(ctx as never) as unknown as { db: { patch: (id: string, v: unknown) => Promise<void> } }).db.patch(sans._id, { trackedCount: undefined });
      return { p, sans };
    };
    const slow = await make(false);
    const fast = await make(true);
    const a = ctxOf(slow.p.w.tables);
    const b = ctxOf(fast.p.w.tables);
    const cs = await trackedCounts(withAppMirror(a.ctx as never) as never);
    const cf = await trackedCounts(withAppMirror(b.ctx as never) as never);
    expect({ total: cf.total, others: cf.others }).toEqual({ total: cs.total, others: cs.others });
    expect(a.mem.writes().filter((x) => x.table === "radarApps")).toEqual(b.mem.writes().filter((x) => x.table === "radarApps"));
    expect(b.mem.writes().filter((x) => x.table === "radarApps" && x.id === fast.sans._id).map((x) => x.value)).toEqual([{ trackedCount: 9 }]);
    expect(cf.rows.get(fast.sans._id)).toBe(9);
    expect(placesDoc(fast.p.w.tables)).toEqual(placesOfRows(fast.p.w.tables));
  });

  it("le compte suit chaque écriture d'une ligne du miroir : comptes rattachés, déplacés, hors sujet, écartés, compteur retiré, concurrence, création, effacement", { timeout: 60_000 }, async () => {
    const p = await prepared(35, { room: 40, ofApp: 12 }, true);
    const { ctx } = ctxOf(p.w.tables);
    const mctx = withAppMirror(ctx as never) as never as { db: { patch: (id: string, v: unknown) => Promise<void>; insert: (t: string, v: unknown) => Promise<string>; delete: (id: string) => Promise<void> } };
    const apps = p.w.tables.radarApps;
    const other = apps.find((a) => a.slug !== "cible" && (a.trackedCount as number) > 5 && (a.rivalOf as string[]).length === 0)!;
    const rival = apps.find((a) => (a.rivalOf as string[]).length > 0 && (a.trackedCount as number) > 0)!;
    // Une app qui prend des places, effacée : le compte les rend.
    const gone = apps.find((a) => a._id !== other._id && a._id !== rival._id && a.slug !== "cible" && (a.trackedCount as number) > 3 && !(a.net as { offTopic?: number } | undefined)?.offTopic)!;
    const goneRow = () => p.w.tables.radarAppRules.find((r) => r.appId === gone._id) as Parameters<typeof placeOf>[0];
    const goneTakes = placeOf(goneRow());
    expect(goneTakes).toBeGreaterThan(0);
    const steps: [string, () => Promise<unknown>][] = [
      ["page qui rattache des comptes", () => run(attachFromSearch, ctx, { appId: p.target._id, videos: p.videos, foundBy: "réseau Cible", now: NOW, step: 2 })],
      [
        "compte déplacé vers une autre app",
        async () => {
          const acc = p.w.tables.radarTracked.find((t) => t.appId === p.target._id)!;
          await moveAccount(mctx as never, acc as never, { _id: p.target._id } as never, { _id: rival._id } as never, []);
        },
      ],
      ["comptes hors sujet (résumé du réseau)", () => mctx.db.patch(other._id, { net: { accounts: 9, active: 4, offTopic: 5, posts7d: 1, at: NOW } })],
      ["comptes écartés par le filtre d'entrée", () => mctx.db.patch(other._id, { trackedCount: (other.trackedCount as number) - 2 })],
      ["compteur retiré", () => mctx.db.patch(rival._id, { trackedCount: undefined })],
      ["l'app devient concurrente", () => mctx.db.patch(other._id, { rivalOf: ["projet-a"] })],
      ["création avec des comptes", () => mctx.db.insert("radarApps", { slug: "neuve", name: "Neuve", rivalOf: [], strong: ["neuve"], weak: [], context: [], searches: [], status: "active", source: "manual", createdAt: NOW, trackedCount: 6 })],
      ["effacement", () => mctx.db.delete(other._id)],
      [
        "effacement d'une app qui prend des places",
        async () => {
          const before = placesDoc(p.w.tables)!.total;
          await mctx.db.delete(gone._id);
          expect(placesDoc(p.w.tables)!.total).toBe(before - goneTakes);
        },
      ],
      ["recompte de l'app sans compteur", () => trackedCounts(mctx as never)],
    ];
    expect(placesDoc(p.w.tables)).toEqual(placesOfRows(p.w.tables));
    const seen: number[] = [];
    for (const [what, write] of steps) {
      await write();
      expect(placesDoc(p.w.tables), what).toEqual(placesOfRows(p.w.tables));
      seen.push(placesDoc(p.w.tables)!.total);
    }
    // Les écritures ont bien bougé le compte (sinon l'égalité ne dirait rien).
    expect(new Set(seen).size).toBeGreaterThan(4);
  });

  it("la réconciliation refait le compte, range l'écart, puis repasse sans rien écrire", { timeout: 60_000 }, async () => {
    const p = await prepared(36, { room: 10, ofApp: 12 }, true);
    const want = placesOfRows(p.w.tables);
    expect(placesDoc(p.w.tables)).toEqual(want);
    // Un compte faussé (un écrivain hors du Radar) : la réconciliation le corrige et dit de combien.
    p.w.tables.radarPlaces[0].total = want.total + 7;
    p.w.tables.radarPlaces[0].others = want.others - 3;
    await reconcileAll(p.w.tables);
    expect(placesDoc(p.w.tables)).toEqual(want);
    expect(p.w.tables.radarPlaces[0].fixed).toBe(10);
    // Juste : l'écart rangé revient à 0, puis plus rien n'est écrit.
    await reconcileAll(p.w.tables);
    expect(p.w.tables.radarPlaces[0].fixed).toBe(0);
    const { mem, ctx } = ctxOf(p.w.tables);
    let step = { phase: "apps" as "apps" | "rows" | "done", cursor: null as string | null, fixed: 0, startedAt: NOW };
    while (step.phase !== "done") step = await reconcileStep(withAppMirror(ctx as never) as never, step);
    expect(mem.writes().map((x) => x.table)).toEqual(["radarSettings"]);
    expect(p.w.tables.radarPlaces).toHaveLength(1);
  });
});

// ─── 2. Le résumé du réseau, une fois par app ──────────────────────────────────────────────────────────────────

describe("résumé du réseau : refait une fois, à la fin de la recherche de l'app", () => {
  /** Trois pages qui rattachent chacune un compte, puis la fin de la recherche de l'app. */
  async function search(atEnd: boolean) {
    const p = await prepared(41, { room: 200, ofApp: 40 }, true);
    const { mem, ctx } = ctxOf(p.w.tables);
    const pages = [0, 1, 2].map((k) => [video(`74000000000000002${k}1`, `recrue_${k}`, `cibleapp jour ${k}`), video(`74000000000000002${k}2`, "compte10001", "cibleapp encore")]);
    let attached = 0;
    let accountsRead = 0;
    for (const [k, videos] of pages.entries()) {
      const before = mem.readsOf("radarTracked");
      const r = (await run(attachFromSearch, ctx, { appId: p.target._id, videos, foundBy: "réseau Cible", now: NOW, step: k + 1, ...(atEnd ? { netAtEnd: true } : {}) })) as { attached: number };
      attached += r.attached;
      accountsRead += mem.readsOf("radarTracked") - before;
    }
    const before = mem.readsOf("radarTracked");
    await run(finishNetworkSearch, ctx, { appId: p.target._id, now: NOW + 60_000, outcome: "done", searched: true, ...(atEnd && attached > 0 ? { refreshNet: true } : {}) });
    accountsRead += mem.readsOf("radarTracked") - before;
    const app = p.w.tables.radarApps.find((a) => a._id === p.target._id)!;
    return { attached, net: clone(app.net) as Record<string, unknown>, accountsRead, mem };
  }

  it("trois pages qui rattachent : le même résumé à la fin, les comptes de l'app relus une fois au lieu de trois", { timeout: 60_000 }, async () => {
    const perPage = await search(false);
    const atEnd = await search(true);
    expect(perPage.attached).toBe(3);
    expect(atEnd.attached).toBe(3);
    const { at: _a, ...netPerPage } = perPage.net;
    const { at: _b, ...netAtEnd } = atEnd.net;
    expect(netAtEnd).toEqual(netPerPage);
    expect(netAtEnd.accounts).toBe(43);
    // Chaque résumé relit les comptes de l'app : 41, 42 et 43 après chaque page, contre 43 une fois.
    expect(perPage.accountsRead - atEnd.accountsRead).toBe(41 + 42);
    console.log(`[résumé du réseau] 3 pages qui rattachent : ${perPage.accountsRead} → ${atEnd.accountsRead} comptes lus`);
  });

  it("une recherche qui ne rattache rien ne refait pas le résumé", { timeout: 60_000 }, async () => {
    const p = await prepared(42, { room: 0, ofApp: 40 }, true);
    const { mem, ctx } = ctxOf(p.w.tables);
    const r = (await run(attachFromSearch, ctx, { appId: p.target._id, videos: p.videos, foundBy: "réseau Cible", now: NOW, step: 1, netAtEnd: true })) as { attached: number };
    expect(r.attached).toBe(0);
    await run(finishNetworkSearch, ctx, { appId: p.target._id, now: NOW + 60_000, outcome: "done", searched: true });
    expect(mem.writes().some((x) => x.table === "radarApps" && "net" in ((x.value ?? {}) as object))).toBe(false);
    expect(mem.readsOf("radarTracked")).toBeLessThan(10);
  });

  it("la tâche passe `netAtEnd` à chaque page, et `refreshNet` à la fin de la seule app qui a rattaché un compte", async () => {
    const base = SCENARIOS.find((s) => s.name === "reseau:hashtags")!;
    let first: string | undefined;
    const scenario = {
      ...base,
      answers: {
        ...base.answers,
        // Seule la première app cherchée rattache un compte, à sa première page.
        "radar/radarNetworks:attachFromSearch": (a: Record<string, unknown>) => {
          first ??= String(a.appId);
          return { attached: a.appId === first && a.step === 1 ? 1 : 0, signals: 0, updated: 0 };
        },
      },
    };
    const saved = { sc: process.env.SCRAPECREATORS_API_KEY, th: process.env.TIKHUB_API_KEY, jobs: process.env.RADAR_TIKHUB };
    process.env.SCRAPECREATORS_API_KEY = SC_KEY;
    delete process.env.TIKHUB_API_KEY;
    delete process.env.RADAR_TIKHUB;
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    let r: Awaited<ReturnType<typeof runScenario>>;
    try {
      r = await runScenario(scenario);
    } finally {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
      for (const [k, v] of [["SCRAPECREATORS_API_KEY", saved.sc], ["TIKHUB_API_KEY", saved.th], ["RADAR_TIKHUB", saved.jobs]] as const) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
    const attaches = r.ctx.filter((c) => c.name === "radar/radarNetworks:attachFromSearch");
    const finishes = r.ctx.filter((c) => c.name === "radar/radarNetworks:finishNetworkSearch");
    expect(attaches.length).toBeGreaterThan(2);
    expect(attaches.every((c) => c.args.netAtEnd === true)).toBe(true);
    const apps = [...new Set(finishes.map((c) => String(c.args.appId)))];
    expect(apps.length).toBeGreaterThan(1);
    expect(finishes.filter((c) => c.args.refreshNet === true).map((c) => String(c.args.appId))).toEqual([first]);
  });
});

export type { World, MemoryDb };
