import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withAppMirror } from "../../convex/radar/functions";
import { MIRROR_VERSION, reconcileStep } from "../../convex/radar/radarAppRules";
import { autoFollow } from "../../convex/radar/radarAuto";
import { AUTO_COMMON_NOTE } from "../../convex/radar/radarAutoMath";
import { oldAutoFollowCore } from "./ancien-suivi";
import { memoryDb, type MemoryDoc } from "./convex-memory-db";
import { gibPerDay, realApps, world as prodWorld } from "./monde-facture";

/**
 * LE SUIVI D'OFFICE LIT LES APPS SUIVIES DANS LE MIROIR DES MOTIFS (17/12/2026, facture Convex). autoFollowCore
 * (convex/radar/radarAuto.ts) relisait toute la table radarApps (~1,1 Ko l'app) à la première app repérée à regarder,
 * pour n'en garder que le nom, les motifs et le statut — sauf pour les apps des classements, dont la jumelle possible
 * (radarAutoMath.storeTwin) se juge aussi sur ses recherches et sa fiche. Il les lit désormais dans le miroir
 * (radarAppRules, ~0,26 Ko la ligne) dès qu'une réconciliation de sa version 2 est passée, et relit entières, une fois
 * par passage, les seules apps actives du même nom qu'une app des classements.
 *
 * Preuve : le suivi d'office d'avant (tests/radar/ancien-suivi.ts, recopié de main tel quel) et le nouveau tournent
 * côte à côte sur les mêmes mondes, dans chaque état du miroir (absent, version 1, version 2, lignes dans un autre
 * ordre que les apps) : même rendu, mêmes écritures dans le même ordre, même base à la fin, mêmes tâches planifiées.
 */

const NOW = Date.parse("2026-11-20T12:00:00Z");
const DAY = 86_400_000;
const BULK = 400;

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const run = (f: unknown, ctx: unknown, args: unknown) => (f as Handler)._handler(ctx, args);
type Ctx = { db: unknown; scheduler: { runAfter: (...a: unknown[]) => Promise<void>; runAt: (...a: unknown[]) => Promise<void> } };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
});

function ctxOf(tables: Record<string, MemoryDoc[]>) {
  const mem = memoryDb(tables, { limit: null });
  const scheduled: { at: string; fn: string; args: unknown }[] = [];
  const note = (at: string) => async (when: unknown, ref: unknown, args: unknown) => void scheduled.push({ at: `${at} ${String(when)}`, fn: getFunctionName(ref as never), args });
  const ctx: Ctx = { db: mem.db, scheduler: { runAfter: note("après"), runAt: note("à") } };
  return { mem, ctx, scheduled };
}

const clone = (tables: Record<string, MemoryDoc[]>) => JSON.parse(JSON.stringify(tables)) as Record<string, MemoryDoc[]>;

// ─── Les mondes (ceux de tests/radar/radar-lectures-leviers.test.ts, L1, plus les jumelles d'un même passage) ──

/** Un monde : identifiants dans un autre ordre que la création (une permutation), comme en Convex. */
function world() {
  let seq = 0;
  const tables: Record<string, MemoryDoc[]> = {};
  const add = (table: string, fields: Record<string, unknown>): MemoryDoc => {
    seq += 1;
    const id = (Math.imul(seq, 2_654_435_761) >>> 0).toString(16).padStart(8, "0");
    const doc = { ...fields, _id: `${table}_${id}`, _creationTime: seq } as MemoryDoc;
    (tables[table] ??= []).push(doc);
    return doc;
  };
  const app = (slug: string, strong: string[], extra: Record<string, unknown> = {}) =>
    add("radarApps", {
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1),
      rivalOf: [],
      strong,
      weak: [],
      context: [],
      searches: [...strong],
      status: "active",
      source: "manual",
      createdAt: 0,
      trackedCount: 0,
      ...extra,
    });
  const bulk = (n: number) => {
    for (let i = 0; i < n; i++) app(`bulk${i}`, [`bulkmotif${i}`], i % 3 === 0 ? { status: "paused" } : {});
  };
  add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  return { tables, add, app, bulk };
}
type W = ReturnType<typeof world>;

function candidate(w: W, kind: string, label: string, extra: Record<string, unknown> = {}) {
  return w.add("radarAppCandidates", {
    key: `${kind}:${label.toLowerCase()}:${(w.tables.radarAppCandidates?.length ?? 0) + 1}`,
    kind,
    label,
    authors: [],
    authorCount: 0,
    fromApps: [],
    examples: [],
    status: "new",
    firstSeenAt: NOW - DAY,
    lastSeenAt: NOW - DAY,
    ...extra,
  });
}

const store = (tag: string, creators: string[], genre = "Productivity", storeId = `id${tag}`) => ({
  store: { storeId, artist: `${tag} Inc`, genre, released: "2026-01-01", tag, tagVideos: 40, tagViews: 400_000, creators: creators.map((handle) => ({ handle, why: "half" })) },
  authors: creators,
  authorCount: creators.length,
});

/** Que des apps écartées d'emblée, dont deux des classements à hashtag (sans jumelle). */
function skipOnlyWorld() {
  const w = world();
  w.bulk(BULK);
  w.app("glowly", ["glowly"]);
  candidate(w, "store", "Solo", store("soloapp", ["fan1"]));
  candidate(w, "store", "Duo boutique", store("duoshop", ["fan2", "fan3"], "Shopping"));
  candidate(w, "ia", "Leadly", { authors: ["fan4"], authorCount: 1 });
  candidate(w, "mention", "@chose", { authorCount: 3, triage: { at: NOW - DAY, kind: "other", name: "" } });
  return w;
}

/** Toutes les issues du suivi d'office dans un passage, dans l'ordre de ses sources. */
function mixedWorld() {
  const w = world();
  w.bulk(BULK);
  const glowly = w.app("glowly", ["glowly"], { trackedCount: 1 });
  // Un doublon fondu : ses motifs ne comptent plus pour « déjà suivie » ni « motif déjà pris ».
  w.app("glowlyold", ["fondusmotif"], { status: "paused", mergedInto: glowly._id });
  w.app("bookshelf", ["bookshelfapp"], { name: "Bookshelf" });
  w.app("vocaai", ["vocaai"], { name: "Vocaai" });
  w.app("pixa", ["pixaphoto"], { name: "Pixa" });
  const old = w.app("ancienne", ["ancienne"], { trackedCount: 2 });
  for (const handle of ["pisteur1", "pisteur2"]) {
    w.add("radarTracked", { platform: "tiktok", handle, appId: old._id, status: "paused", pausedReason: "offTopic", matchedBy: "caption", fans: 500, videosSeen: 3, nextReadAt: NOW, readErrors: 0, addedAt: 0 });
  }
  const mkt = (handle = "") => ({ market: { source: "m", productKind: "app", handle, org: "o", campaignUrl: "u", campaigns: 2, creators: 9, views: 90_000, spentCents: 5_000 } });
  candidate(w, "store", "Solo", store("soloapp", ["fan1"]));
  candidate(w, "store", "Lumiq", store("lumiq", ["crea1", "crea2", "crea3", "crea4"]));
  candidate(w, "store", "Lumiq Pro", store("lumiq", ["crea5", "crea6", "crea7"]));
  candidate(w, "store", "Tryla", store("tryla", ["essai1", "essai2"]));
  candidate(w, "store", "Notes", store("notesapp", ["n1", "n2", "n3"]));
  candidate(w, "market", "Glowly", mkt());
  candidate(w, "market", "Voca", mkt());
  candidate(w, "market", "Pixa", mkt());
  candidate(w, "market", "Waitly", mkt());
  candidate(w, "market", "Fondusmotif", mkt());
  candidate(w, "ia", "Pistely", { authors: ["pisteur1", "pisteur2"], authorCount: 2 });
  candidate(w, "liste", "Simple", { liste: { source: "import", category: "Productivity" } });
  candidate(w, "liste", "Shelf", { liste: { source: "import" } });
  candidate(w, "liste", "Quizzo", { liste: { source: "import", category: "Education" } });
  candidate(w, "mention", "@habitoapp", { authorCount: 3, authors: ["m1", "m2", "m3"], triage: { at: NOW - DAY, kind: "app", name: "Habito" } });
  candidate(w, "domain", "deckmaker.io", { authorCount: 2, authors: ["d1", "d2"], triage: { at: NOW - DAY, kind: "software", name: "Deckmaker" } });
  return w;
}

/** Le monde mixte, plus des apps des classements qui SONT une app suivie (Fable, Orbi), et une homonyme en pause (Duna). */
function twinWorld() {
  const w = mixedWorld();
  const fable = w.app("fable", ["fableapp"], { name: "Fable", searches: ["fable app", "#fableapp"] });
  const orbi = w.app("orbi", ["orbiapp"], { name: "Orbi", searches: ["#orbiapp"], trackedCount: 1 });
  w.app("duna", ["dunaapp"], { name: "Duna", searches: ["#dunaapp"], status: "paused" });
  w.add("radarTracked", { platform: "tiktok", handle: "orbi1", appId: orbi._id, status: "active", matchedBy: "caption", fans: 900, videosSeen: 4, nextReadAt: NOW, readErrors: 0, addedAt: 0 });
  w.add("radarRejected", { handle: "fanfable", appId: fable._id, at: NOW - 3 * DAY });
  candidate(w, "store", "Duna", store("dunaapp", ["du1", "du2", "du3"]));
  candidate(w, "store", "Orbi", store("orbiapp", ["orbi1", "orbi2", "orbi3"]));
  candidate(w, "store", "Fable", store("fableapp", ["fanfable"]));
  return w;
}

/**
 * Les jumelles d'un même passage, là où un instantané relu à tort se verrait :
 * - Kiro, jumelle de deux apps des classements homonymes (fiches différentes) : la première lui donne sa fiche ; la
 *   seconde la juge sur l'app telle qu'au début du passage (sans fiche), comme avant — relue fraîche, elle ne la
 *   rejoindrait plus ;
 * - un doublon fondu, actif, du même nom et du même hashtag que Kiro : écarté (sinon deux jumelles, aucune) ;
 * - Mira et Mira (deux actives homonymes, même hashtag) : aucune jumelle, à trancher à la main ;
 * - Zest, créée dans le passage (4 comptes), puis jumelle d'une autre app des classements « Zest » (2 comptes) ;
 * - Nova, homonyme active SANS le hashtag : lue entière, pas jumelle ;
 * - Shelf, d'une liste, dont le motif est dans ceux de deux apps suivies (Bookshelf, puis Myshelf) : les tournures
 *   retirées suivent l'ordre de création des apps (radarAutoMath.shadowNot), que le miroir range comme la table.
 */
function sameRunTwinWorld() {
  const w = world();
  w.bulk(BULK);
  const kiro = w.app("kiro", ["kiroapp"], { name: "Kiro", searches: ["#kiroapp"] });
  w.app("kiroold", ["kiroold"], { name: "Kiro", searches: ["#kiroapp"], mergedInto: kiro._id });
  w.app("mira", ["miraapp"], { name: "Mira", searches: ["#miraapp"] });
  w.app("mira2", ["miraapp2"], { name: "Mira", searches: ["#miraapp"] });
  w.app("nova", ["novaapp"], { name: "Nova", searches: ["nova app"] });
  w.app("bookshelf", ["bookshelfapp"], { name: "Bookshelf" });
  w.app("myshelf", ["myshelfapp"], { name: "Myshelf" });
  candidate(w, "liste", "Shelf", { liste: { source: "import" } });
  candidate(w, "store", "Zest", store("zestapp", ["z1", "z2", "z3", "z4"]));
  candidate(w, "store", "Kiro", store("kiroapp", ["k1", "k2", "k3"]));
  candidate(w, "store", "Mira", store("miraapp", ["mi1", "mi2", "mi3"]));
  candidate(w, "store", "Nova", store("novaapp", ["no1", "no2", "no3"]));
  candidate(w, "store", "Kiro", store("kiroapp", ["k4", "k5"], "Productivity", "autreid"));
  candidate(w, "store", "Zest", store("zestapp", ["z5", "z6"]));
  return w;
}

/** Le verdict de l'IA sur le motif de chaque app repérée : courant pour « Notes » et « Simple », aucun pour « Waitly ». */
function verdictsFor(tables: Record<string, MemoryDoc[]>) {
  return (tables.radarAppCandidates ?? []).filter((c) => c.label !== "Waitly").map((c) => ({ id: c._id, common: c.label === "Notes" || c.label === "Simple" }));
}

// ─── Les états du miroir ──────────────────────────────────────────────────────

async function reconcileAll(tables: Record<string, MemoryDoc[]>, v?: number) {
  const { ctx } = ctxOf(tables);
  let step = { phase: "apps" as "apps" | "rows" | "done", cursor: null as string | null, fixed: 0, startedAt: NOW, ...(v ? { v } : {}) };
  const c = withAppMirror(ctx as never) as never;
  while (step.phase !== "done") step = await reconcileStep(c, step);
}

async function mirrorStates(tables: Record<string, MemoryDoc[]>): Promise<[string, Record<string, MemoryDoc[]>][]> {
  const none = clone(tables);
  const v1 = clone(tables);
  await reconcileAll(v1);
  for (const r of v1.radarAppRules) delete r.merged;
  const v2 = clone(tables);
  await reconcileAll(v2, MIRROR_VERSION);
  // Les lignes dans un autre ordre que les apps (après des réparations) : le passage les range.
  const v2s = clone(v2);
  const times = v2s.radarAppRules.map((r) => r._creationTime).reverse();
  v2s.radarAppRules.forEach((r, i) => (r._creationTime = times[i]));
  expect(v1.radarSettings[0].appRulesV ?? 1).toBe(1);
  expect(v2.radarSettings[0].appRulesV).toBe(MIRROR_VERSION);
  return [
    ["miroir absent", none],
    ["miroir v1", v1],
    ["miroir v2", v2],
    ["miroir v2 réordonné", v2s],
  ];
}

/** Le passage d'avant et le nouveau, sur deux copies du même monde. */
async function sideBySide(tables: Record<string, MemoryDoc[]>) {
  const a = clone(tables);
  const b = clone(tables);
  const o = ctxOf(a);
  const n = ctxOf(b);
  const verdicts = verdictsFor(tables);
  const outOld = await oldAutoFollowCore(withAppMirror(o.ctx as never) as never, NOW, new Map(verdicts.map((x) => [x.id, x.common])));
  const outNew = await run(autoFollow, n.ctx, { now: NOW, verdicts });
  return { a, b, o, n, outOld, outNew };
}

const notesOf = (writes: readonly { table: string; op: string; value?: unknown }[]) =>
  writes
    .filter((x) => x.table === "radarAppCandidates" && x.op === "patch")
    .map((x) => (x.value as { autoNote?: string }).autoNote)
    .filter((x) => x !== undefined);

describe("autoFollow : les apps suivies lues dans le miroir des motifs (côte à côte avec le passage d'avant)", () => {
  const WORLDS: [string, () => W][] = [
    ["que des apps écartées", skipOnlyWorld],
    ["toutes les issues", mixedWorld],
    ["jumelles parmi toutes les issues", twinWorld],
    ["jumelles d'un même passage", sameRunTwinWorld],
  ];
  for (const [name, make] of WORLDS) {
    it(`${name} : même rendu, mêmes écritures dans le même ordre, même base, dans chaque état du miroir`, async () => {
      const w = make();
      for (const [what, tables] of await mirrorStates(w.tables)) {
        const { a, b, o, n, outOld, outNew } = await sideBySide(tables);
        expect(outNew, what).toEqual(outOld);
        expect(n.mem.writes(), what).toEqual(o.mem.writes());
        expect(b, what).toEqual(a);
        expect(n.scheduled, what).toEqual(o.scheduled);
        // Le miroir v2 : radarApps n'est plus relue entière (restent les apps patchées, créées, et les jumelles
        // possibles lues une à une) ; sinon, comme avant.
        const appsOld = o.mem.readsOf("radarApps");
        const appsNew = n.mem.readsOf("radarApps");
        if (what.includes("v2")) expect(appsOld - appsNew, what).toBeGreaterThanOrEqual(tables.radarApps.length - 5);
        else expect(appsNew, what).toBe(appsOld);
        if (name !== "que des apps écartées" || what.includes("v2")) expect(appsOld, what).toBeGreaterThan(BULK);
      }
    });
  }

  it("les mondes passent bien par chaque issue (sinon l'égalité ne prouverait rien sur elle)", async () => {
    const mixed = await sideBySide(twinWorld().tables);
    const notes = notesOf(mixed.o.mem.writes());
    expect(notes).toEqual(
      expect.arrayContaining([
        "preuve insuffisante",
        "suivie d'office",
        "déjà suivie",
        AUTO_COMMON_NOTE,
        "motif déjà pris par une autre app",
        "même app que Fable : ses comptes l'ont rejointe",
        "même app que Orbi : ses comptes l'ont rejointe",
      ]),
    );
    expect(notes.some((x) => x?.startsWith("à l'essai"))).toBe(true);
    expect(notes.some((x) => x?.includes("nom courant"))).toBe(true);

    const same = await sideBySide(sameRunTwinWorld().tables);
    const byLabel = same.a.radarAppCandidates.map((c) => [c.label, (c as { autoNote?: string }).autoNote]);
    // Zest créée, puis rejointe par sa seconde app des classements ; Kiro rejointe deux fois ; Mira et Nova : pas jumelles.
    expect(byLabel).toEqual(
      expect.arrayContaining([
        ["Zest", "suivie d'office"],
        ["Zest", "même app que Zest : ses comptes l'ont rejointe"],
        ["Kiro", "même app que Kiro : ses comptes l'ont rejointe"],
      ]),
    );
    expect(byLabel.filter(([l, x]) => l === "Kiro" && x === "même app que Kiro : ses comptes l'ont rejointe")).toHaveLength(2);
    expect(byLabel.filter(([l, x]) => (l === "Mira" || l === "Nova") && String(x).startsWith("même app"))).toHaveLength(0);
    // La seconde Kiro a bien rejoint une app qui portait déjà une fiche à la fin de la première.
    const kiro = same.a.radarApps.find((x) => x.slug === "kiro") as { store?: { storeId: string } };
    expect(kiro.store?.storeId).toBe("autreid");
    // Shelf suivie, sans les noms ni les motifs des deux apps qui contiennent le sien, dans l'ordre des apps.
    const shelf = same.a.radarApps.find((x) => x.name === "Shelf") as { not?: string[] } | undefined;
    expect(shelf?.not?.filter((x) => x.includes("shelf"))).toEqual(["bookshelf", "bookshelfapp", "myshelf", "myshelfapp"]);
  });

  it("à la taille de la prod : le miroir au lieu de la table, quelques apps entières seulement", { timeout: 60_000 }, async () => {
    const w = prodWorld(31);
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    realApps(w, 2_500, NOW);
    const all = w.tables.radarApps as (MemoryDoc & { name: string; strong: string[]; status: string })[];
    // Une app des classements jumelle d'une app suivie active, une app de place de marché à créer.
    const twin = all.find((x) => x.status === "active")!;
    twin.searches = [...(twin.searches as string[]), `#${twin.strong[0]}`];
    delete twin.store;
    w.add("radarAppCandidates", {
      key: "store:jumelle",
      kind: "store",
      label: twin.name,
      fromApps: [],
      examples: [],
      status: "new",
      firstSeenAt: NOW - DAY,
      lastSeenAt: NOW - DAY,
      ...store(twin.strong[0], ["p1", "p2", "p3"]),
    });
    w.add("radarAppCandidates", {
      key: "market:nouvelle",
      kind: "market",
      label: "Quasarnote",
      authors: [],
      authorCount: 0,
      fromApps: [],
      examples: [],
      status: "new",
      firstSeenAt: NOW - DAY,
      lastSeenAt: NOW - DAY,
      market: { source: "m", productKind: "app", handle: "", org: "o", campaignUrl: "u", campaigns: 2, creators: 9, views: 90_000, spentCents: 5_000 },
    });
    await reconcileAll(w.tables, MIRROR_VERSION);
    const { o, n, outOld, outNew } = await sideBySide(w.tables);
    expect(outNew).toEqual(outOld);
    expect(n.mem.writes()).toEqual(o.mem.writes());
    expect(notesOf(o.mem.writes())).toEqual([`même app que ${twin.name} : ses comptes l'ont rejointe`, "suivie d'office"]);
    const before = o.mem.readBytes();
    const after = n.mem.readBytes();
    expect(n.mem.readsOf("radarApps")).toBeLessThan(10);
    expect(after).toBeLessThan(before * 0.4);
    const mio = (x: number) => (x / 2 ** 20).toFixed(2);
    // 16/12/2026 : autoFollow, 151 appels, 0,198 Gio/j, presque tout dans cette lecture de la table.
    console.log(
      `[autoFollow] ${mio(before)} Mio → ${mio(after)} Mio par passage qui lit les apps (radarApps ${mio(o.mem.readBytesOf("radarApps"))} Mio → ${mio(n.mem.readBytesOf("radarApps"))} Mio, miroir ${mio(n.mem.readBytesOf("radarAppRules"))} Mio) ; 0,198 Gio/j × ${(1 - after / before).toFixed(2)} = −${(0.198 * (1 - after / before)).toFixed(3)} Gio/j ; ${gibPerDay(before - after, 1).toFixed(5)} Gio par passage`,
    );
  });
});
