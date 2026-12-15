import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Id } from "../../convex/_generated/dataModel";
import { withAppMirror } from "../../convex/radar/functions";
import { fill as fillLabels } from "../../convex/radar/radarIdeaLabels";
import { labelRowOf } from "../../convex/radar/radarIdeaLabelsSync";
import { applyIdeas, ideaWork, purgeIdeas, refreshIdeaMember } from "../../convex/radar/radarIdeas";
import { hookTemplate, MEDIAN_WINDOW } from "../../convex/radar/radarNetworkMath";
import { applyAccountRead } from "../../convex/radar/radarNetworks";
import { appLite } from "../../convex/radar/radarSignals";
import { applyIgRead } from "../../convex/radar/radarSources";
import { LINK_VERSION, PROOF_FRESH_MS, linkKey, linkOfAccount } from "../../convex/radar/radarVetMath";
import { exportPage } from "../../convex/radar/swarmExportPage";
import { oldApplyAccountRead, oldIdeaWork, oldRefreshIdeaMember, type ReadArgs } from "./ancien-chemin";
import { exportPage as oldExportPage } from "./ancien-export";
import { docBytes, memoryDb, type MemoryDoc, type MemoryWrite } from "./convex-memory-db";
import { DAY, coverOf, gibPerDay, realAccount, realApp, realApps, realVideo, world } from "./monde-facture";

/**
 * LES LEVIERS « MOYENS » DE LA FACTURE CONVEX (15/12/2026) : chacun NEUTRE (rien ne change pour l'utilisateur ni pour la
 * donnée) et PROUVÉ ici côte à côte : l'ancien chemin, figé tel qu'il était sur main (tests/radar/ancien-chemin.ts,
 * tests/radar/ancien-export.ts), et le nouveau rendent les mêmes résultats et écrivent la même chose sur les mêmes
 * données, cas limites compris ; puis les octets lus, avant et après, sur des documents à la taille de la prod
 * (tests/radar/monde-facture.ts).
 *  - A1 : le relevé d'un compte lit ses 30 dernières vidéos d'abord et calcule tout en mémoire ;
 *  - E1 : l'export vers Kopycat tire le lien d'un compte à son app d'un résumé rangé par son relevé ;
 *  - I1 : l'appel des idées d'accroches lit leurs libellés, plus les idées entières.
 */

const NOW = Date.parse("2026-12-15T12:00:00Z");
const HOUR = 3_600_000;

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const run = (f: unknown, ctx: unknown, args: unknown) => (f as Handler)._handler(ctx, args);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
});

type Ctx = { mem: ReturnType<typeof memoryDb>; ctx: { db: unknown; scheduler: unknown }; scheduled: { fn: string; args: unknown }[] };
const ctxs = new WeakMap<object, Ctx>();
/**
 * La base en mémoire d'un monde, UNE par monde : les identifiants qu'elle crée se suivent d'une écriture à l'autre (deux
 * bases sur les mêmes tables en créeraient deux fois les mêmes). Les compteurs de lecture : `mem.resetReads()`.
 */
function ctxOf(tables: Record<string, MemoryDoc[]>): Ctx {
  const had = ctxs.get(tables);
  if (had) return had;
  const mem = memoryDb(tables, { limit: null });
  const scheduled: { fn: string; args: unknown }[] = [];
  const ctx = {
    db: mem.db,
    scheduler: {
      runAfter: async (_ms: number, ref: unknown, args: unknown) => void scheduled.push({ fn: getFunctionName(ref as never), args }),
      runAt: async () => undefined,
    },
  };
  const c = { mem, ctx, scheduled };
  ctxs.set(tables, c);
  return c;
}

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const kib = (b: number) => `${(b / 1024).toFixed(1)} Kio`;
/** Un champ tiré au sort retiré du document (un `undefined` posé par `extra` n'existe pas en base). */
const clean = (d: MemoryDoc) => {
  for (const k of Object.keys(d)) if (d[k] === undefined) delete d[k];
  return d;
};
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const MOTS = ["pov", "tu", "oublies", "encore", "ton", "plan", "regarde", "ce", "que", "j'ai", "fait", "avec", "mon", "copain", "hier", "soir"];
const words = (r: () => number, n: number) => Array.from({ length: n }, () => pick(r, MOTS)).join(" ");

// ─── A1 : le relevé d'un compte, côte à côte ────────────────────────────────────────────────────────────────────

type ReadWorld = { tables: Record<string, MemoryDoc[]>; args: ReadArgs; accountId: string };

/** La vidéo telle que le relevé la rend (signalInput). */
function scraped(handle: string, videoId: string, publishedAt: number, views: number, r: () => number, extra: Record<string, unknown> = {}) {
  const hook = r() < 0.7 ? words(r, 6) : undefined;
  return {
    videoId,
    url: `https://www.tiktok.com/@${handle}/video/${videoId}`,
    authorId: `id${handle}`,
    authorHandle: handle,
    authorFans: 12_000,
    caption: r() < 0.3 ? `${words(r, 5)} ownapp #fyp` : r() < 0.15 ? `${words(r, 4)} otherapp` : words(r, 7),
    lang: pick(r, ["fr", "en", "autre"]),
    ...(r() < 0.8 ? { region: pick(r, ["FR", "us", " BE ", "x1"]) } : {}),
    publishedAt,
    coverUrl: coverOf(videoId),
    isAd: false,
    views,
    likes: Math.floor(views / 20),
    comments: 3,
    shares: 1,
    saves: 2,
    ...(hook ? { hook } : {}),
    ...(r() < 0.6 ? { musicId: `${5_000 + Math.floor(r() * 5)}`, musicTitle: "son original" } : {}),
    ...extra,
  };
}

/**
 * Un monde tiré au sort pour un relevé : son compte (de 0 à 44 vidéos rangées : Reels, miniatures, légendes absentes,
 * gabarits périmés, pays absents, vidéos rangées dans une idée, dates de publication égales), un autre compte, et le
 * relevé (gratuit, payant, vues seules) avec ses cas limites : vidéo plus ancienne que les 30 dernières, vidéo d'un
 * autre compte, vidéo inconnue, la même vidéo deux fois, une vidéo neuve à la date d'une vidéo rangée.
 */
function readWorld(seed: number, mode: "free" | "paid" | "views"): ReadWorld {
  const w = world(seed);
  const r = w.r;
  const apps = realApps(w, 10, NOW);
  const own = clean(realApp(w, 100, NOW, { slug: "ownapp", name: "Ownapp", status: "active", strong: ["ownapp"], weak: [], context: [], pausedReason: undefined }));
  const other = clean(realApp(w, 101, NOW, { slug: "otherapp", name: "Otherapp", status: "active", strong: ["otherapp"], weak: [], context: [], pausedReason: undefined }));
  const shape = r();
  const acc = clean(
    realAccount(w, 1, own._id, NOW, {
      matchedBy: r() < 0.8 ? "caption" : "seed",
      ...(shape < 0.15 ? { readAt: undefined, proofAt: undefined } : {}),
      ...(r() < 0.2 ? { bio: "j'utilise ownapp tous les jours" } : {}),
      ...(r() < 0.1 ? { placement: true } : {}),
      ...(r() < 0.1 ? { gapChecked: "7100003" } : {}),
      ...(r() < 0.3 ? { country: undefined, lang: undefined } : {}),
    }),
  );
  const acc2 = clean(realAccount(w, 2, other._id, NOW));
  const theirs = realVideo(w, acc2, "7900001", NOW - 3 * DAY, NOW, { coverUrl: undefined });
  clean(theirs);
  // Ses vidéos rangées.
  const n = Math.floor(r() * 45);
  // Les comptes qui changent d'app ou passent hors sujet : beaucoup de vidéos qui citent l'autre app, ou aucune la sienne.
  const bias = r();
  let at = NOW - Math.floor(r() * 20) * HOUR;
  const stored: MemoryDoc[] = [];
  for (let k = 0; k < n; k++) {
    if (k > 0 && r() > 0.1) at -= Math.floor((2 + r() * 40) * HOUR);
    const ig = r() < 0.08;
    const videoId = ig ? `ig:C${seed}${k}` : `71${String(k).padStart(5, "0")}`;
    const hook = r() < 0.6 ? words(r, 6) : undefined;
    const cap = r();
    const caption =
      bias < 0.2 ? (cap < 0.5 ? `${words(r, 5)} otherapp` : words(r, 6)) : bias < 0.3 ? words(r, 6) : cap < 0.3 ? `${words(r, 5)} ownapp` : cap < 0.4 ? `${words(r, 4)} otherapp` : cap < 0.5 ? undefined : words(r, 8);
    const v = realVideo(w, acc, videoId, at, NOW, {
      ...(ig ? { platform: "instagram", caption: undefined } : { caption }),
      hook,
      hookKey: hook ? (r() < 0.1 ? "gabarit perime" : (hookTemplate(hook) ?? undefined)) : undefined,
      region: r() < 0.7 ? pick(r, ["FR", "US", "BE"]) : undefined,
      coverUrl: r() < 0.3 ? coverOf(videoId) : undefined,
    });
    clean(v);
    stored.push(v);
  }
  // Quelques vidéos rangées dans une idée (leur reprise y est tenue à jour par le relevé).
  for (const v of stored.filter(() => r() < 0.15)) {
    const idea = w.add("radarIdeas", {
      appId: own._id,
      label: "une idee",
      examples: [words(r, 5)],
      members: [{ accountId: acc._id, handle: acc.handle, appId: own._id, videoId: v.videoId, publishedAt: v.publishedAt, views: v.views, hook: "pov tu oublies" }],
      videoIds: [v.videoId],
      accountIds: [acc._id],
      accountCount: 1,
      lastPostAt: v.publishedAt,
      createdAt: NOW - 5 * DAY,
      lastSeenAt: NOW - 5 * DAY,
    });
    v.ideaId = idea._id;
  }
  w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  const tiktok = stored.filter((x) => !x.platform);
  const inWindow = tiktok.filter((x) => stored.indexOf(x) < MEDIAN_WINDOW);
  const outside = tiktok.filter((x) => stored.indexOf(x) >= MEDIAN_WINDOW);
  const handle = acc.handle as string;
  const bump = (x: MemoryDoc) => (x.views as number) + Math.floor(r() * 500);
  // Vidéos neuves : récentes, plus anciennes que les 30 dernières, ou à la date d'une vidéo rangée (égalité dans l'index).
  const fresh = Array.from({ length: Math.floor(r() * 4) }, (_, k) => {
    const when = r();
    const publishedAt = when < 0.5 || !stored.length ? NOW - Math.floor(r() * 30) * HOUR : when < 0.75 ? (stored.at(-1)!.publishedAt as number) - DAY : (pick(r, stored).publishedAt as number);
    return scraped(handle, `72${seed}${k}`, publishedAt, Math.floor(r() * 200_000), r);
  });
  const lightOf = (xs: MemoryDoc[]) => xs.map((x) => ({ videoId: x.videoId as string, views: bump(x), ...(r() < 0.8 ? { coverUrl: coverOf(x.videoId as string) } : {}) }));
  let args: ReadArgs;
  if (mode === "paid") {
    const known = inWindow.filter(() => r() < 0.5).map((x) => scraped(handle, x.videoId as string, x.publishedAt as number, bump(x), r));
    const old = outside.filter(() => r() < 0.3).map((x) => scraped(handle, x.videoId as string, x.publishedAt as number, bump(x), r));
    const cross = r() < 0.3 ? [scraped(handle, theirs.videoId as string, theirs.publishedAt as number, (theirs.views as number) + 10, r)] : [];
    const list = [...fresh, ...known, ...old, ...cross];
    // La même vidéo deux fois dans le relevé.
    if (list.length && r() < 0.3) list.push({ ...pick(r, list), views: 999_999 });
    args = { accountId: acc._id as Id<"radarTracked">, videos: list, now: NOW };
  } else {
    const light = [
      ...lightOf(inWindow.filter(() => r() < 0.4).slice(0, 10)),
      ...(r() < 0.4 && outside.length ? lightOf([pick(r, outside)]) : []),
      ...(r() < 0.3 ? [{ videoId: "7999999", views: 10 }] : []),
      ...(r() < 0.3 ? lightOf([theirs]) : []),
      // Une vidéo à la fois neuve et relue (relevée en entier plus haut) : relue à jour.
      ...(r() < 0.2 && fresh.length ? [{ videoId: fresh[0].videoId, views: fresh[0].views + 5 }] : []),
    ];
    args = {
      accountId: acc._id as Id<"radarTracked">,
      videos: mode === "free" ? fresh : [],
      light,
      now: NOW,
      ...(r() < 0.5 ? { profile: { fans: 3_000, bio: r() < 0.5 ? "lien en bio ownapp" : "rien a voir" } } : {}),
    };
  }
  if (r() < 0.7) args.apps = [...apps, own, other].map((a) => appLite(a as never));
  return { tables: w.tables, args, accountId: acc._id };
}

/** Les écritures, sans le résumé du lien rangé sur le compte (levier E1, que l'ancien chemin n'écrivait pas). */
const withoutLink = (ws: MemoryWrite[]) =>
  ws.map((x) => (x.table === "radarTracked" && x.value && typeof x.value === "object" && "videoLink" in x.value ? { ...x, value: Object.fromEntries(Object.entries(x.value).filter(([k]) => k !== "videoLink")) } : x));
const tablesWithoutLink = (t: Record<string, MemoryDoc[]>) =>
  Object.fromEntries(Object.entries(t).map(([k, docs]) => [k, k === "radarTracked" ? docs.map((d) => Object.fromEntries(Object.entries(d).filter(([f]) => f !== "videoLink"))) : docs]));

/** Les relevés d'un compte tels qu'il les porte (ceux que son résumé doit avoir vus). */
const stampOf = (t: MemoryDoc) => ({ readAt: t.readAt as number | undefined, igReadAt: t.igReadAt as number | undefined });

/** Les 30 dernières vidéos d'un compte, relues en base (l'ordre de l'index : publication, puis création). */
const dbWindow = (tables: Record<string, MemoryDoc[]>, accountId: string) =>
  tables.radarTrackedVideos
    .filter((x) => x.accountId === accountId)
    .sort((a, b) => (b.publishedAt as number) - (a.publishedAt as number) || b._creationTime - a._creationTime)
    .slice(0, MEDIAN_WINDOW);

async function sideBySide(seed: number, mode: "free" | "paid" | "views") {
  const a = readWorld(seed, mode);
  const b = readWorld(seed, mode);
  const before = clone(a.tables);
  const o = ctxOf(a.tables);
  const n = ctxOf(b.tables);
  const outOld = await oldApplyAccountRead(withAppMirror(o.ctx) as never, a.args);
  const outNew = await run(applyAccountRead, n.ctx, b.args);
  return { a, b, o, n, outOld, outNew, before };
}

describe("A1 : le relevé lit ses 30 dernières vidéos d'abord, tout en mémoire (côte à côte avec l'ancien relevé)", () => {
  const SEEDS = Array.from({ length: 60 }, (_, i) => 1_000 + i);
  for (const mode of ["free", "paid", "views"] as const) {
    it(`${mode} : ${SEEDS.length} mondes tirés au sort — mêmes écritures, dans le même ordre, même base, même rendu`, async () => {
      const seen = { moved: 0, paused: 0, inserted: 0, ties: 0, outside: 0, cross: 0 };
      for (const seed of SEEDS) {
        const { a, b, o, n, outOld, outNew, before } = await sideBySide(seed, mode);
        expect(outNew, `graine ${seed}`).toEqual(outOld);
        expect(withoutLink(n.mem.writes()), `graine ${seed}`).toEqual(o.mem.writes());
        expect(tablesWithoutLink(b.tables), `graine ${seed}`).toEqual(a.tables);
        expect(n.scheduled).toEqual(o.scheduled);
        // Ce que le monde a exercé (les cas limites doivent apparaître sur l'ensemble des graines).
        const acc0 = before.radarTracked.find((x) => x._id === a.accountId)!;
        const acc1 = a.tables.radarTracked.find((x) => x._id === a.accountId)!;
        if (acc1.appId !== acc0.appId) seen.moved++;
        if (acc1.status === "paused" && acc0.status === "active") seen.paused++;
        const ins = o.mem.writes().filter((x) => x.table === "radarTrackedVideos" && x.op === "insert");
        seen.inserted += ins.length;
        const known = new Map(before.radarTrackedVideos.map((x) => [x.videoId, x]));
        if (ins.some((x) => [...known.values()].some((k) => k.accountId === a.accountId && k.publishedAt === (x.value as { publishedAt: number }).publishedAt))) seen.ties++;
        const win = new Set(dbWindow(before, a.accountId).map((x) => x.videoId));
        const touched = [...a.args.videos.map((x) => x.videoId), ...(a.args.light ?? []).map((x) => x.videoId)];
        if (touched.some((id) => known.get(id)?.accountId === a.accountId && !win.has(id))) seen.outside++;
        if (touched.some((id) => known.has(id) && known.get(id)!.accountId !== a.accountId)) seen.cross++;
      }
      expect(seen.inserted + seen.outside + seen.cross).toBeGreaterThan(0);
      if (mode !== "views") expect(seen.inserted).toBeGreaterThan(10);
      if (mode !== "views") expect(seen.ties).toBeGreaterThan(0);
      expect(seen.outside).toBeGreaterThan(0);
      expect(seen.cross).toBeGreaterThan(0);
      if (mode === "paid") expect(seen.moved + seen.paused).toBeGreaterThan(0);
    });
  }

  it("ses 30 dernières vidéos tenues en mémoire sont celles que la base relit après le relevé (le résumé du lien le montre, vidéo par vidéo)", async () => {
    for (const mode of ["free", "paid", "views"] as const) {
      for (const seed of [2_000, 2_001, 2_002, 2_003, 2_004, 2_005, 2_006, 2_007]) {
        const { b } = await sideBySide(seed, mode);
        const acc = b.tables.radarTracked.find((x) => x._id === b.accountId)!;
        const app = b.tables.radarApps.find((x) => x._id === acc.appId)!;
        expect(acc.videoLink, `${mode} ${seed}`).toEqual(linkOfAccount(app as never, dbWindow(b.tables, b.accountId) as never, stampOf(acc)));
      }
    }
  });

  it("octets : les vidéos déjà rangées ne sont plus cherchées une à une ; la vidéo relue l'était deux fois", async () => {
    const out: string[] = [];
    const per: Record<string, number[]> = {};
    for (const mode of ["free", "paid", "views"] as const) {
      for (const seed of SEEDS) {
        const { o, n } = await sideBySide(seed, mode);
        expect(n.mem.readsOf("radarTrackedVideos")).toBeLessThanOrEqual(o.mem.readsOf("radarTrackedVideos"));
        (per[mode] ??= []).push(o.mem.readBytes() - n.mem.readBytes());
      }
      const avg = per[mode].reduce((s, x) => s + x, 0) / per[mode].length;
      out.push(`${mode} −${kib(avg)} lus par relevé en moyenne`);
    }
    // Le relevé type du banc L1 (2 vidéos neuves + 10 relues), sur le compte de 30 vidéos à la taille de la prod.
    const w = world(44);
    const apps = realApps(w, 40, NOW);
    const app = apps.find((x) => x.status === "active")!;
    const acc = realAccount(w, 1, app._id, NOW);
    const vids = Array.from({ length: 30 }, (_, k) => clean(realVideo(w, acc, `${7_000_100 + k}`, NOW - (k + 1) * 20 * HOUR, NOW, { coverUrl: undefined })));
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    const r = w.r;
    const args: ReadArgs = {
      accountId: acc._id as Id<"radarTracked">,
      videos: [scraped(acc.handle as string, "7000201", NOW - 2 * HOUR, 900, r), scraped(acc.handle as string, "7000202", NOW - 5 * HOUR, 150_000, r)],
      light: vids.slice(0, 10).map((x) => ({ videoId: x.videoId as string, views: (x.views as number) + 50, coverUrl: coverOf(x.videoId as string) })),
      now: NOW,
      apps: apps.map((x) => appLite(x as never)),
    };
    const t1 = clone(w.tables);
    const t2 = clone(w.tables);
    const o = ctxOf(t1);
    await oldApplyAccountRead(withAppMirror(o.ctx) as never, clone(args));
    const n = ctxOf(t2);
    await run(applyAccountRead, n.ctx, clone(args));
    const saved = o.mem.readBytes() - n.mem.readBytes();
    // Les 10 vidéos relues ne sont plus cherchées par by_video : ~10 documents de ~0,6 Ko (~0,8 Ko avant la courbe à
    // 8 points, #146, 15/12/2026).
    expect(o.mem.readsOf("radarTrackedVideos") - n.mem.readsOf("radarTrackedVideos")).toBe(10);
    expect(saved).toBeGreaterThan(10 * 550);
    // 13 469 relevés par jour le 15/12 (usage par fonction du tableau de bord).
    console.log(
      `[A1 applyAccountRead] ${out.join(" ; ")} ; relevé type ${kib(o.mem.readBytes())} → ${kib(n.mem.readBytes())} lus (−${kib(saved)}) ; ` +
        `× 13 469 relevés/j : −${gibPerDay(saved, 13_469).toFixed(3)} Gio/j (le résumé du lien écrit ${docBytes(t2.radarTracked.find((x) => x._id === acc._id)!.videoLink)} o de plus par relevé)`,
    );
  });
});

// ─── E1 : l'export tire le lien d'un compte du résumé rangé par son relevé ───────────────────────────────────────

/**
 * Un monde d'export : trois apps (motif fort ; mot courant et contexte ; tournure exclue), et des comptes de toutes les
 * formes : vidéos qui citent l'app ou non, la nomment seulement par son nom, sans texte, Reels, plus de 30 vidéos, preuve
 * périmée (citée il y a plus de 42 jours, puis deux vidéos qui ne la nomment pas), aux bornes des 42 jours ; pseudo ou
 * bio qui la citent, placement, liste de départ, en pause, app à l'essai, jugement relu « pousse ».
 */
function exportWorld(seed: number) {
  const w = world(seed);
  const r = w.r;
  const apps = [
    clean(realApp(w, 0, NOW, { slug: "zorbly", name: "Zorbly", status: "active", strong: ["getzorbly"], weak: [], context: [], not: undefined, pausedReason: undefined, trialSince: undefined })),
    clean(realApp(w, 1, NOW, { slug: "plimfo", name: "Plimfo", status: "active", strong: ["plimfoapp"], weak: ["plimfo"], context: ["download", "app"], not: undefined, pausedReason: undefined })),
    clean(realApp(w, 2, NOW, { slug: "quietnest", name: "Quiet Nest", status: "active", strong: ["quietnest"], weak: [], context: [], not: ["quiet nest"], pausedReason: undefined })),
    clean(realApp(w, 3, NOW, { slug: "essai", name: "Essai", status: "active", strong: ["essaiapp"], weak: [], context: [], trialSince: NOW - DAY, pausedReason: undefined })),
  ];
  const texts = (app: MemoryDoc) =>
    app.slug === "zorbly"
      ? { cite: () => `${words(r, 4)} getzorbly`, name: () => `${words(r, 3)} zorbly trop bien` }
      : app.slug === "plimfo"
        ? { cite: () => (r() < 0.5 ? `${words(r, 3)} plimfoapp` : `download plimfo ${words(r, 3)}`), name: () => `${words(r, 3)} plimfo` }
        : app.slug === "quietnest"
          ? { cite: () => `${words(r, 3)} quietnest`, name: () => `his quiet nest ${words(r, 2)}` }
          : { cite: () => `${words(r, 3)} essaiapp`, name: () => `${words(r, 3)} essai` };
  const accounts: MemoryDoc[] = [];
  for (let i = 0; i < 90; i++) {
    const app = apps[i % apps.length];
    const t = texts(app);
    const kind = r();
    const acc = clean(
      realAccount(w, 10 + i, app._id, NOW, {
        matchedBy: kind < 0.85 ? "caption" : kind < 0.93 ? "seed" : "manual",
        bio: r() < 0.1 ? `${t.cite()} en bio` : `${words(r, 5)}`,
        ...(r() < 0.05 ? { handle: `${app.strong as unknown as string}fan${i}` } : {}),
        ...(r() < 0.07 ? { placement: true } : {}),
        status: r() < 0.08 ? "paused" : "active",
      }),
    );
    accounts.push(acc);
    if (r() < 0.1) w.add("radarAccountJudgments", { accountId: acc._id, appId: app._id, handle: acc.handle, weak: "cites", proof: { by: null, cites: 0, of: 0 }, verdict: "pousse", why: "x", at: NOW, reviewed: "pousse" });
    // Ses vidéos, des plus récentes aux plus anciennes.
    const shape = r();
    const n = Math.floor(r() * 42);
    const p = pick(r, [0, 0.05, 0.2, 0.6]);
    let at = NOW - Math.floor(r() * 3) * DAY;
    for (let k = 0; k < n; k++) {
      at -= Math.floor((0.5 + r() * 4) * DAY);
      let caption: string | undefined;
      let hook: string | undefined;
      if (shape < 0.25) {
        // Preuve qui vieillit : rien qui cite pendant `gap` vidéos récentes, puis des vidéos qui citent, plus anciennes.
        const gap = 1 + Math.floor(r() * 4);
        caption = k < gap ? (r() < 0.15 ? t.name() : r() < 0.2 ? "" : words(r, 6)) : r() < 0.7 ? t.cite() : words(r, 5);
      } else {
        caption = r() < p ? t.cite() : r() < 0.05 ? t.name() : r() < 0.1 ? undefined : r() < 0.05 ? "  " : words(r, 6);
        hook = r() < 0.4 ? (r() < p ? t.cite() : words(r, 5)) : undefined;
      }
      const ig = r() < 0.07;
      clean(realVideo(w, acc, ig ? `ig:R${i}x${k}` : `73${String(i).padStart(3, "0")}${String(k).padStart(3, "0")}`, at, NOW, { ...(ig ? { platform: "instagram" } : {}), caption, hook, coverUrl: undefined }));
    }
  }
  // Aux bornes des 42 jours : la vidéo qui cite a exactement 42 jours, ou une milliseconde de plus.
  for (const [i, age] of [
    [0, PROOF_FRESH_MS],
    [1, PROOF_FRESH_MS + 1],
  ] as const) {
    const acc = clean(realAccount(w, 500 + i, apps[0]._id, NOW, { matchedBy: "caption", bio: "rien" }));
    accounts.push(acc);
    realVideo(w, acc, `7400${i}1`, NOW - DAY, NOW, { caption: "mon matin tranquille", hook: undefined, coverUrl: undefined });
    realVideo(w, acc, `7400${i}2`, NOW - 2 * DAY, NOW, { caption: "ma routine du soir", hook: undefined, coverUrl: undefined });
    realVideo(w, acc, `7400${i}3`, NOW - age, NOW, { caption: "getzorbly m'a sauvée", hook: undefined, coverUrl: undefined });
    realVideo(w, acc, `7400${i}4`, NOW - age - DAY, NOW, { caption: "encore getzorbly", hook: undefined, coverUrl: undefined });
  }
  for (const x of w.tables.radarTrackedVideos) clean(x);
  return { w, apps, accounts };
}

/** Chaque compte porte le résumé que son relevé aurait rangé : celui de ses 30 dernières vidéos rangées et de son app. */
function storeLinks(tables: Record<string, MemoryDoc[]>) {
  for (const t of tables.radarTracked) {
    const app = tables.radarApps.find((a) => a._id === t.appId) ?? null;
    const link = linkOfAccount(app as never, dbWindow(tables, t._id) as never, stampOf(t));
    if (link) t.videoLink = link;
  }
}

type Row = { id: string; status: string };
async function trackedRows(fn: typeof exportPage, tables: Record<string, MemoryDoc[]>, now: number, appIds?: string[]) {
  const mem = memoryDb(tables, { limit: null });
  const rows: Row[] = [];
  let cursor: string | null = null;
  for (let i = 0; i < 50; i++) {
    const page = (await fn({ db: mem.db } as never, "tracked", cursor, appIds as Id<"radarApps">[] | undefined, now)) as { rows: Row[]; cursor: string; done: boolean };
    rows.push(...page.rows);
    if (page.done) break;
    cursor = page.cursor;
  }
  return { rows, mem };
}

describe("E1 : l'export tire le lien d'un compte du résumé rangé par son relevé (côte à côte avec l'export d'avant)", () => {
  const NOWS = [NOW, NOW + 10 * DAY, NOW + 30 * DAY, NOW + 45 * DAY, NOW + 90 * DAY];

  for (const seed of [3_001, 3_002, 3_003]) {
    it(`graine ${seed} : mêmes comptes, même statut, à toute heure — résumé rangé, absent, ou ne valant plus`, async () => {
      const { w } = exportWorld(seed);
      const plain = clone(w.tables);
      const stored = clone(w.tables);
      storeLinks(stored);
      const ids = w.tables.radarApps.map((a) => a._id);
      const statuses = new Set<string>();
      for (const now of NOWS) {
        for (const appIds of [undefined, ids]) {
          const old = await trackedRows(oldExportPage as never, plain, now, appIds);
          const fallback = await trackedRows(exportPage, plain, now, appIds);
          const fromLink = await trackedRows(exportPage, stored, now, appIds);
          expect(fallback.rows).toEqual(old.rows);
          // Le résumé ne part pas vers Kopycat : les lignes sont les mêmes, champ par champ.
          expect(fromLink.rows).toEqual(old.rows);
          // Sans résumé, les vidéos sont relues comme avant, pas une de plus ; avec, aucune.
          expect(fallback.mem.readsOf("radarTrackedVideos")).toBe(old.mem.readsOf("radarTrackedVideos"));
          expect(fromLink.mem.readsOf("radarTrackedVideos")).toBe(0);
          for (const x of old.rows) statuses.add(x.status);
        }
      }
      expect(statuses).toEqual(new Set(["active", "paused"]));
    });
  }

  it("les cas qui comptent sont exercés : prouvé, périmé (et à la borne des 42 jours), rien, à chaque heure", async () => {
    const { w, accounts } = exportWorld(3_001);
    const stored = clone(w.tables);
    storeLinks(stored);
    const facts = stored.radarTracked.map((t) => t.videoLink as { citeAt?: number; quiet?: boolean; proven?: boolean } | undefined);
    expect(facts.some((f) => f?.citeAt !== undefined && f.proven)).toBe(true);
    expect(facts.some((f) => f?.citeAt !== undefined && f.quiet && f.citeAt < NOW - PROOF_FRESH_MS)).toBe(true);
    expect(facts.some((f) => f?.citeAt !== undefined && !f.proven)).toBe(true);
    expect(facts.some((f) => f?.citeAt === undefined)).toBe(true);
    // La borne : 42 jours pile reste frais (relié), une milliseconde de plus est périmé (en pause), comme avant.
    const [pile, plus] = accounts.slice(-2).map((a) => a._id);
    const rows = (await trackedRows(exportPage, stored, NOW)).rows;
    expect(rows.find((x) => x.id === pile)?.status).toBe("active");
    expect(rows.find((x) => x.id === plus)?.status).toBe("paused");
  });

  it("le résumé ne vaut plus (motifs ou nom de l'app changés, compte changé d'app, version de la règle) : les vidéos sont relues, le verdict est celui d'avant", async () => {
    const { w, apps, accounts } = exportWorld(3_004);
    const stored = clone(w.tables);
    storeLinks(stored);
    const plain = clone(w.tables);
    const change = (t: Record<string, MemoryDoc[]>, f: (t: Record<string, MemoryDoc[]>) => void) => (f(t), t);
    const cases: [string, (t: Record<string, MemoryDoc[]>) => void][] = [
      ["motif ajouté", (t) => (t.radarApps.find((a) => a._id === apps[0]._id)!.strong = ["getzorbly", "matin"])],
      ["motif retiré", (t) => (t.radarApps.find((a) => a._id === apps[1]._id)!.strong = [])],
      ["contexte changé", (t) => (t.radarApps.find((a) => a._id === apps[1]._id)!.context = ["download"])],
      ["tournure exclue retirée", (t) => delete t.radarApps.find((a) => a._id === apps[2]._id)!.not],
      ["nom changé", (t) => (t.radarApps.find((a) => a._id === apps[0]._id)!.name = "Zorbly Pro")],
      ["comptes changés d'app", (t) => t.radarTracked.filter((x) => x.appId === apps[0]._id).forEach((x) => (x.appId = apps[2]._id))],
    ];
    for (const [what, f] of cases) {
      const s = change(clone(stored), f);
      const p = change(clone(plain), f);
      for (const now of NOWS) {
        const old = await trackedRows(oldExportPage as never, p, now);
        const neu = await trackedRows(exportPage, s, now);
        expect(neu.rows, what).toEqual(old.rows);
        expect(neu.mem.readsOf("radarTrackedVideos"), what).toBeGreaterThan(0);
      }
    }
    // La clé tient l'app, ses motifs, son nom et la version de la règle.
    const a = apps[0] as never as { _id: string; name: string; strong: string[] };
    expect(linkKey(a._id, a as never)).toBe(linkKey(a._id, clone(a) as never));
    expect(linkKey(a._id, { ...a, strong: [...a.strong, "x"] } as never)).not.toBe(linkKey(a._id, a as never));
    expect(linkKey(accounts[1].appId as string, a as never)).not.toBe(linkKey(a._id, a as never));
    expect(LINK_VERSION).toBe(1);
  });

  it("le relevé TikTok et le relevé Instagram rangent le résumé de leurs 30 dernières vidéos (les Reels repoussent les vidéos TikTok)", async () => {
    const { w, apps } = exportWorld(3_005);
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    // Un compte prouvé par deux vidéos récentes, puis Instagram : 30 Reels neufs les repoussent hors des 30.
    const acc = clean(realAccount(w, 900, apps[0]._id, NOW, { matchedBy: "caption", bio: "rien", igHandle: "compte900.ig" }));
    for (let k = 0; k < 6; k++) clean(realVideo(w, acc, `7500${k}`, NOW - (k + 1) * DAY, NOW, { caption: k < 2 ? "getzorbly encore" : "ma journee", hook: undefined, coverUrl: undefined }));
    const tables = w.tables;
    await run(applyAccountRead, ctxOf(tables).ctx, { accountId: acc._id, videos: [], light: [{ videoId: "75000", views: 10 }], now: NOW });
    const after = () => tables.radarTracked.find((x) => x._id === acc._id)!;
    expect(after().videoLink).toEqual(linkOfAccount(apps[0] as never, dbWindow(tables, acc._id) as never, stampOf(after())));
    expect((after().videoLink as { proven?: boolean }).proven).toBe(true);
    const reels = Array.from({ length: 30 }, (_, k) => ({ code: `RE${k}`, url: `https://www.instagram.com/reel/RE${k}/`, publishedAt: NOW - k * 60_000, views: 100, likes: 1, comments: 0 }));
    await run(applyIgRead, ctxOf(tables).ctx, { accountId: acc._id, reels, now: NOW });
    expect(after().videoLink).toEqual(linkOfAccount(apps[0] as never, dbWindow(tables, acc._id) as never, stampOf(after())));
    expect((after().videoLink as { citeAt?: number }).citeAt).toBeUndefined();
    // Et l'export d'avant, sur cette base, dit la même chose.
    const plain = clone(tables);
    for (const t of plain.radarTracked) delete t.videoLink;
    expect((await trackedRows(exportPage, tables, NOW)).rows).toEqual((await trackedRows(oldExportPage as never, plain, NOW)).rows);
  });

  it("retour arrière : un relevé par le code d'avant (sans résumé) change ses vidéos — le résumé resté sur le compte ne vaut plus", async () => {
    let changed = 0;
    for (const seed of [3_101, 3_102, 3_103, 3_104, 3_105, 3_106, 3_107, 3_108]) {
      for (const mode of ["free", "paid"] as const) {
        // Le compte relevé par le code d'aujourd'hui : son résumé est rangé.
        const a = readWorld(seed, mode);
        await run(applyAccountRead, ctxOf(a.tables).ctx, clone(a.args));
        const acc = () => a.tables.radarTracked.find((x) => x._id === a.accountId)!;
        if (!acc().videoLink) continue;
        const before = (await trackedRows(exportPage, a.tables, NOW)).rows.find((x) => x.id === a.accountId)?.status;
        // Retour arrière : le relevé d'avant (figé) insère des vidéos qui citent l'app, ou pas, et ne refait pas le résumé.
        const w = world(seed + 50);
        const handle = acc().handle as string;
        const later = NOW + DAY;
        const cites = w.r() < 0.5;
        const videos = Array.from({ length: 3 }, (_, k) =>
          scraped(handle, `79${seed}${k}`, later - k * HOUR, 1_000, w.r, { caption: cites ? "ownapp encore" : "rien a voir", hook: undefined }),
        );
        vi.setSystemTime(later);
        await oldApplyAccountRead(withAppMirror(ctxOf(a.tables).ctx) as never, { accountId: a.accountId as Id<"radarTracked">, videos, now: later });
        vi.setSystemTime(NOW);
        expect(acc().videoLink).toBeDefined();
        // L'export d'aujourd'hui rend ce que rend l'export d'avant sur la même base.
        const plain = clone(a.tables);
        for (const t of plain.radarTracked) delete t.videoLink;
        for (const now of [later, later + 30 * DAY, later + 60 * DAY]) {
          const neu = await trackedRows(exportPage, a.tables, now);
          const old = await trackedRows(oldExportPage as never, plain, now);
          expect(neu.rows).toEqual(old.rows);
        }
        const after = (await trackedRows(oldExportPage as never, a.tables, later + 60 * DAY)).rows.find((x) => x.id === a.accountId)?.status;
        if (after !== undefined && after !== before) changed++;
      }
    }
    // Des comptes dont le verdict a changé avec ces vidéos : le résumé d'avant, s'il valait, aurait menti.
    expect(changed).toBeGreaterThan(0);
  });

  it("garde : seuls les deux relevés et la graine e2e écrivent les vidéos d'un compte de façon à changer ce que dit le lien", () => {
    const ROOT = path.join(__dirname, "../..");
    const files = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "_generated" ? [] : files(path.join(dir, e.name))) : /\.ts$/.test(e.name) ? [path.join(dir, e.name)] : []));
    const fnAt = (src: string, at: number) => {
      const fn = [...src.slice(0, at).matchAll(/export const (\w+) = |export async function (\w+)|async function (\w+)|function (\w+)/g)].at(-1);
      return fn?.[1] ?? fn?.[2] ?? fn?.[3] ?? fn?.[4];
    };
    const inserts: string[] = [];
    const deletes: string[] = [];
    for (const f of files(path.join(ROOT, "convex"))) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/insert\("radarTrackedVideos"/g)) inserts.push(`${path.basename(f)}:${fnAt(src, m.index)}`);
      // Les effacements de vidéos rangées : la fonction qui lit radarTrackedVideos puis efface ce qu'elle a lu.
      for (const m of src.matchAll(/\.query\("radarTrackedVideos"\)[\s\S]{0,600}?\.delete\(/g)) deletes.push(`${path.basename(f)}:${fnAt(src, m.index)}`);
    }
    // Une nouvelle écriture des vidéos d'un compte change ses 30 dernières : elle doit refaire son résumé
    // (radarVetMath.linkOfAccount) ou l'effacer, puis s'ajouter ici.
    expect(inserts.sort()).toEqual(["radarNetworks.ts:applyAccountRead", "radarNetworks.ts:e2eSeedNetwork", "radarSources.ts:applyIgRead"]);
    // purgeOldVideos n'efface que sous la 30e vidéo de chaque compte ; e2eClearNetwork efface le compte avec.
    expect([...new Set(deletes)].sort()).toEqual(["radarNetworks.ts:e2eClearNetwork", "radarNetworks.ts:purgeOldVideos"]);
    // Les fonctions qui lisent des vidéos rangées et récrivent des documents : aucune autre que les deux relevés ne
    // touche au texte, à la date ou à la plateforme d'une vidéo rangée (ce que lit le lien).
    const writers: string[] = [];
    for (const f of files(path.join(ROOT, "convex"))) {
      const src = fs.readFileSync(f, "utf8");
      const starts = [...src.matchAll(/^(export )?(const \w+ = |async function \w+|function \w+)/gm)].map((m) => m.index);
      starts.push(src.length);
      for (let i = 0; i < starts.length - 1; i++) {
        const b = src.slice(starts[i], starts[i + 1]);
        if (b.includes('"radarTrackedVideos"') && /\.(patch|replace)\(/.test(b)) writers.push(`${path.basename(f)}:${/(?:const |function )(\w+)/.exec(b)![1]}`);
      }
    }
    expect(writers.sort()).toEqual([
      "radarIdeas.ts:applyIdeas", // l'idée d'une vidéo (ideaId)
      "radarIdeas.ts:ideaBackfillPage", // son propre curseur (radarSettings)
      "radarJudge.ts:applyReviewedOne", // le compte ; ses vidéos changent d'app par moveAccount
      "radarNetworks.ts:applyAccountRead", // LE RELEVÉ TIKTOK : range le résumé
      "radarNetworks.ts:clearTrackedCovers", // la miniature d'une vidéo
      "radarNetworks.ts:followCandidateCore", // le candidat, le compte ; moveAccount
      "radarNetworks.ts:rejudgeAccounts", // le compte ; moveAccount
      "radarNetworks.ts:shareFormat", // un format
      "radarSignals.ts:mergeApp", // moveAccount
      "radarSignals.ts:moveAccount", // l'app du compte et de ses vidéos : la clé du résumé change (linkKey)
      "radarSources.ts:applyIgRead", // LE RELEVÉ INSTAGRAM : range le résumé
    ]);
  });

  it("garde : la règle du lien n'a pas changé depuis LINK_VERSION (sinon, monter LINK_VERSION et recopier l'empreinte)", () => {
    const ROOT = path.join(__dirname, "../..");
    const src = (f: string) => fs.readFileSync(path.join(ROOT, "convex/radar", f), "utf8");
    const block = (s: string, name: string) => {
      const m = new RegExp(`^(export )?function ${name}\\b`, "m").exec(s);
      expect(m, name).not.toBeNull();
      return s.slice(m!.index, s.indexOf("\n}\n", m!.index) + 2);
    };
    const line = (s: string, name: string) => {
      const l = s.split("\n").find((x) => new RegExp(`^(export )?const ${name}\\b`).test(x));
      expect(l, name).toBeDefined();
      return l!;
    };
    const net = src("radarNetworkMath.ts");
    const vet = src("radarVetMath.ts");
    const parts = [
      block(net, "normalize"),
      block(net, "citesNormalized"),
      line(net, "MEDIAN_WINDOW"),
      ...["accountProof", "namesApp", "staleVideoProof", "linkScanner", "linkFacts", "linkVerdict"].map((n) => block(vet, n)),
      ...["VET_MIN_VIDEOS", "VET_MIN_SHARE", "PROOF_FRESH_MS", "NAME_MIN", "LINK_WINDOW"].map((n) => line(vet, n)),
    ];
    for (const p of parts) expect(p.length).toBeGreaterThan(20);
    const print = createHash("sha256").update(parts.join("\n")).digest("hex").slice(0, 16);
    expect({ LINK_VERSION, print }).toEqual({ LINK_VERSION: 1, print: EMPREINTE_REGLE_DU_LIEN });
  });

  it("octets : l'export d'une page de comptes ne relit plus leurs vidéos", async () => {
    const out: string[] = [];
    for (const seed of [3_001, 3_002, 3_003]) {
      const { w } = exportWorld(seed);
      const stored = clone(w.tables);
      storeLinks(stored);
      const old = await trackedRows(oldExportPage as never, w.tables, NOW);
      const neu = await trackedRows(exportPage, stored, NOW);
      const accountBytes = (t: Record<string, MemoryDoc[]>) => t.radarTracked.reduce((s, x) => s + docBytes(x), 0);
      out.push(
        `graine ${seed} : ${kib(old.mem.readBytes())} → ${kib(neu.mem.readBytes())} (vidéos ${kib(old.mem.readBytesOf("radarTrackedVideos"))} → 0 ; comptes +${kib(accountBytes(stored) - accountBytes(w.tables))})`,
      );
      expect(neu.mem.readBytes()).toBeLessThan(old.mem.readBytes());
    }
    console.log(`[E1 export tracked] ${out.join(" ; ")}`);
  });
});

/** L'empreinte du code de la règle du lien (cf le test « garde : la règle du lien ») pour LINK_VERSION = 1. */
const EMPREINTE_REGLE_DU_LIEN = "ee5be6043e1b6243";

// ─── I1 : les idées connues lues dans leurs libellés ─────────────────────────────────────────────────────────────

/**
 * Un monde d'idées à la taille de la prod (0,6 à 2,6 Ko l'idée) : 520 idées pour l'app appelée (plus que les 400 lues),
 * dont beaucoup à la même date de dernière reprise et au même nombre de comptes (l'ordre se joue alors à la date de
 * création), 40 plus vieilles que 60 jours, 60 d'une autre app ; une file d'accroches pour l'app.
 */
function ideasWorld(seed: number) {
  const w = world(seed);
  const r = w.r;
  const app = clean(realApp(w, 0, NOW, { status: "active", pausedReason: undefined, trialSince: undefined, mergedInto: undefined }));
  const other = clean(realApp(w, 1, NOW, { status: "active", pausedReason: undefined }));
  const accs = Array.from({ length: 12 }, (_, i) => clean(realAccount(w, i, app._id, NOW)));
  const ideaOf = (appId: string, lastSeenAt: number) => {
    const n = 1 + Math.floor(r() * 7);
    const members = Array.from({ length: n }, (_, k) => {
      const a = pick(r, accs);
      return { accountId: a._id, handle: a.handle, appId, videoId: `76${Math.floor(r() * 1e6)}`, publishedAt: lastSeenAt - k * HOUR, views: Math.floor(r() * 50_000), hook: words(r, 9) };
    });
    return w.add("radarIdeas", {
      appId,
      label: words(r, 6),
      examples: members.slice(0, 2).map((m) => m.hook),
      members,
      videoIds: members.map((m) => m.videoId),
      accountIds: [...new Set(members.map((m) => m.accountId))],
      accountCount: new Set(members.map((m) => m.accountId)).size,
      lastPostAt: lastSeenAt,
      createdAt: lastSeenAt - DAY,
      lastSeenAt,
    });
  };
  const SEEN = [NOW, NOW - HOUR, NOW - DAY, NOW - 3 * DAY, NOW - 10 * DAY, NOW - 59 * DAY];
  for (let i = 0; i < 520; i++) ideaOf(app._id, r() < 0.8 ? pick(r, SEEN) : NOW - Math.floor(r() * 59 * DAY));
  for (let i = 0; i < 40; i++) ideaOf(app._id, NOW - 61 * DAY - i * HOUR);
  for (let i = 0; i < 60; i++) ideaOf(other._id, pick(r, SEEN));
  // La file : des vidéos de l'app, avec leur accroche.
  for (let i = 0; i < 30; i++) {
    const v = clean(realVideo(w, pick(r, accs), `77${String(i).padStart(4, "0")}`, NOW - (i + 1) * HOUR, NOW, { hook: `${words(r, 7)} ${i}`, coverUrl: undefined }));
    w.add("radarIdeaQueue", { videoId: v.videoId, appId: app._id, dueAt: NOW - HOUR, tries: 0 });
  }
  return { w, app, other, accs };
}

/** Le remplissage des libellés, de bout en bout (chaque pas planifie le suivant). Rend les lignes corrigées. */
async function fillAll(tables: Record<string, MemoryDoc[]>, between?: () => Promise<void>) {
  const c = ctxOf(tables);
  const from = c.mem.writes().length;
  let args: Record<string, unknown> = {};
  let out = { phase: "", fixed: 0 };
  for (let i = 0; i < 100; i++) {
    out = (await run(fillLabels, c.ctx, args)) as typeof out;
    // Entre deux pas du remplissage, la vie continue (des idées naissent, d'autres sont reprises).
    if (i === 0 && between) await between();
    const next = c.scheduled.splice(0).at(-1);
    if (!next) break;
    expect(next.fn).toBe("radar/radarIdeaLabels:fill");
    args = next.args as Record<string, unknown>;
  }
  return { ...out, writes: c.mem.writes().slice(from) };
}

/** Les libellés attendus : une ligne par idée, comme `labelRowOf` la fait. */
const expectedLabels = (tables: Record<string, MemoryDoc[]>) =>
  (tables.radarIdeas ?? []).map((i) => labelRowOf(i as never)).sort((a, b) => (a.ideaId < b.ideaId ? -1 : 1));
const actualLabels = (tables: Record<string, MemoryDoc[]>) =>
  (tables.radarIdeaLabels ?? []).map(({ _id, _creationTime, ...row }) => row).sort((a, b) => ((a.ideaId as string) < (b.ideaId as string) ? -1 : 1));

describe("I1 : l'appel des idées d'accroches lit leurs libellés (côte à côte avec l'appel d'avant)", () => {
  for (const seed of [4_001, 4_002, 4_003]) {
    it(`graine ${seed} : le même travail, idées connues comprises, dans le même ordre ; libellés absents, en cours ou complets`, async () => {
      const { w } = ideasWorld(seed);
      const old = await oldIdeaWork(ctxOf(clone(w.tables)).ctx as never, { now: NOW, skip: [] });
      expect(old?.known.length).toBe(150);
      // Avant le remplissage : l'appel relit les idées, comme avant.
      const before = ctxOf(clone(w.tables));
      expect(await run(ideaWork, before.ctx, { now: NOW, skip: [] })).toEqual(old);
      expect(before.mem.readsOf("radarIdeas")).toBe(400);
      // Rempli : le même travail, sans relire une idée.
      const filled = clone(w.tables);
      const f = await fillAll(filled);
      expect(f.phase).toBe("done");
      expect(actualLabels(filled)).toEqual(expectedLabels(filled));
      const after = ctxOf(filled);
      after.mem.resetReads();
      expect(await run(ideaWork, after.ctx, { now: NOW, skip: [] })).toEqual(old);
      expect(after.mem.readsOf("radarIdeas")).toBe(0);
      // Relancé, le remplissage ne trouve rien à corriger et n'écrit rien.
      const again = await fillAll(filled);
      expect(again.fixed).toBe(0);
      expect(again.writes.filter((x) => x.table === "radarIdeaLabels")).toEqual([]);
    });
  }

  it("des idées naissent et sont reprises PENDANT le remplissage (à la même heure que d'autres) : le même travail qu'avant", async () => {
    for (const seed of [4_005, 4_006, 4_007]) {
      const { w, app, accs } = ideasWorld(seed);
      const t = w.tables;
      const known = t.radarIdeas.filter((i) => i.appId === app._id && i.lastSeenAt === NOW - DAY).slice(0, 2);
      // Les vidéos rangées de ces reprises (applyIdeas n'y range que des vidéos relevées).
      const m = (a: MemoryDoc, videoId: string) => {
        if (!t.radarTrackedVideos.some((x) => x.videoId === videoId)) clean(realVideo(w, a, videoId, NOW - HOUR, NOW, { coverUrl: undefined, hook: `accroche ${videoId}` }));
        return { accountId: a._id, handle: a.handle as string, appId: app._id, videoId, publishedAt: NOW - HOUR, views: 50, hook: `accroche ${videoId}` };
      };
      const groups = [
        ...known.map((k, i) => ({ known: k._id, members: [m(accs[i], `78000${i}`)] })),
        // Reprises par 7 comptes (le plus haut du monde) : à égalité avec les plus reprises, en tête de ce que lit l'appel.
        ...Array.from({ length: 12 }, (_, i) => ({ ref: `N${i}`, members: Array.from({ length: 7 }, (_, k) => m(accs[(i + k) % accs.length], `781${i}${k}`)) })),
      ];
      await fillAll(t, async () => {
        await run(applyIdeas, ctxOf(t).ctx, {
          now: NOW,
          appId: app._id,
          groups,
          newIdeas: Array.from({ length: 12 }, (_, i) => ({ ref: `N${i}`, label: `idée neuve ${i}` })),
          place: [],
          retry: [],
          drop: [],
        });
      });
      expect(actualLabels(t)).toEqual(expectedLabels(t));
      const old = await oldIdeaWork(ctxOf(clone(t)).ctx as never, { now: NOW, skip: [] });
      const neu = ctxOf(t);
      neu.mem.resetReads();
      expect(await run(ideaWork, neu.ctx, { now: NOW, skip: [] })).toEqual(old);
      expect(neu.mem.readsOf("radarIdeas")).toBe(0);
      // Les idées neuves sont à la même heure que des idées remplies après elles : l'ordre se joue à la date de l'idée.
      expect(old!.known.some((k) => k.label.startsWith("idée neuve"))).toBe(true);
    }
  });

  it("chaque écriture d'une idée tient sa ligne (rangement, reprise relevée, purge), avant comme après le remplissage", async () => {
    for (const fillFirst of [false, true]) {
      const { w, app, accs } = ideasWorld(4_010);
      const t = w.tables;
      if (fillFirst) await fillAll(t);
      const known = t.radarIdeas.filter((i) => i.appId === app._id).slice(0, 3);
      const m = (a: MemoryDoc, videoId: string, views: number) => ({ accountId: a._id, handle: a.handle as string, appId: app._id, videoId, publishedAt: NOW - HOUR, views, hook: `accroche ${videoId}` });
      // Rangement : deux idées connues reprises, une idée neuve.
      await run(applyIdeas, ctxOf(t).ctx, {
        now: NOW,
        appId: app._id,
        groups: [
          { known: known[0]._id, members: [m(accs[0], "770000", 900)] },
          { known: known[1]._id, members: [m(accs[1], "770001", 80_000)] },
          { ref: "N1", members: [m(accs[2], "770002", 10), m(accs[3], "770003", 20)] },
        ],
        newIdeas: [{ ref: "N1", label: "une idée neuve" }],
        place: [],
        retry: [],
        drop: [],
      });
      // Les lignes des idées touchées suivent ; avant le remplissage, seule l'idée neuve en a une.
      const touched = new Set([known[0]._id, known[1]._id, ...t.radarIdeas.filter((i) => i.label === "une idée neuve").map((i) => i._id)]);
      const want = expectedLabels(t).filter((x) => fillFirst || touched.has(x.ideaId));
      expect(actualLabels(t).filter((x) => fillFirst || x.label === "une idée neuve")).toEqual(want.filter((x) => fillFirst || x.label === "une idée neuve"));
      if (fillFirst) expect(actualLabels(t)).toEqual(expectedLabels(t));
      // Une reprise relevée (vues changées) : ses exemples changent ou non, sa ligne suit.
      const v = t.radarTrackedVideos.find((x) => x.videoId === "770000") ?? clean(realVideo(w, accs[0], "770000", NOW - HOUR, NOW, { coverUrl: undefined, hook: "accroche 770000" }));
      v.ideaId = known[0]._id;
      for (const views of [900, 1_000_000, 5]) await refreshIdeaMember(withAppMirror(ctxOf(t).ctx) as never, known[0]._id as never, { ...m(accs[0], "770000", views) } as never, NOW);
      // La purge : les idées sans reprise depuis 90 jours partent avec leur ligne.
      t.radarIdeas[5].lastSeenAt = NOW - 91 * DAY;
      if (fillFirst) t.radarIdeaLabels.find((x) => x.ideaId === t.radarIdeas[5]._id)!.lastSeenAt = NOW - 91 * DAY;
      await run(purgeIdeas, ctxOf(t).ctx, {});
      if (fillFirst) expect(actualLabels(t)).toEqual(expectedLabels(t));
      // Le remplissage (ou sa relance) remet tout d'aplomb : rien à corriger une fois rempli.
      const f = await fillAll(t);
      expect(actualLabels(t)).toEqual(expectedLabels(t));
      if (fillFirst) expect(f.fixed).toBe(0);
    }
  });

  it("la reprise relevée écrit la même idée qu'avant (ses exemples ne sont plus récrits quand ils ne changent pas)", async () => {
    const { w, app, accs } = ideasWorld(4_020);
    const a = clone(w.tables);
    const b = clone(w.tables);
    const ideas = w.tables.radarIdeas.filter((i) => i.appId === app._id).slice(0, 4);
    const steps = ideas.flatMap((i, k) =>
      [3, 900, 900, 1_000_000, 7].map((views) => ({ id: i._id, member: { ...(i.members as Record<string, unknown>[])[0], views, ...(k % 2 ? { multiplier: views / 1_000 } : {}) } })),
    );
    steps.push({ id: ideas[0]._id, member: { accountId: accs[5]._id, handle: accs[5].handle, appId: app._id, videoId: "7799999", publishedAt: NOW, views: 2, hook: "une autre reprise" } });
    for (const s of steps) {
      await oldRefreshIdeaMember(ctxOf(a).ctx as never, s.id as never, s.member as never, NOW);
      await refreshIdeaMember(withAppMirror(ctxOf(b).ctx) as never, s.id as never, s.member as never, NOW);
    }
    expect(b.radarIdeas).toEqual(a.radarIdeas);
    expect(b.radarFormats).toEqual(a.radarFormats);
  });

  it("octets : les idées connues d'un appel, entières puis en libellés", async () => {
    const out: string[] = [];
    for (const seed of [4_001, 4_002]) {
      const { w } = ideasWorld(seed);
      const t = clone(w.tables);
      await fillAll(t);
      const o = ctxOf(clone(w.tables));
      await oldIdeaWork(o.ctx as never, { now: NOW, skip: [] });
      const n = ctxOf(t);
      n.mem.resetReads();
      await run(ideaWork, n.ctx, { now: NOW, skip: [] });
      const ideaBytes = o.mem.readBytesOf("radarIdeas");
      const labelBytes = n.mem.readBytesOf("radarIdeaLabels") + n.mem.readBytesOf("radarMirrors");
      expect(labelBytes).toBeLessThan(ideaBytes * 0.5);
      const sizes = w.tables.radarIdeas.map((i) => docBytes(i));
      out.push(`graine ${seed} : idées de ${Math.min(...sizes)} à ${Math.max(...sizes)} o ; 400 idées lues ${kib(ideaBytes)} → libellés ${kib(labelBytes)} (×${(labelBytes / ideaBytes).toFixed(2)})`);
    }
    console.log(`[I1 ideaWork] ${out.join(" ; ")}`);
  });
});

