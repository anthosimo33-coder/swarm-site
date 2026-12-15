import fs from "node:fs";
import path from "node:path";
import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withAppMirror } from "../../convex/radar/functions";
import { dayKeyParis } from "../../convex/radar/dateFr";
import { MIRROR_VERSION, appRulesOf, liteOfApp, reconcile, reconcileStep, unmergedStrong } from "../../convex/radar/radarAppRules";
import { ruleRowOf } from "../../convex/radar/radarAppRulesSync";
import { trialApps } from "../../convex/radar/radarAuto";
import { settleOrder } from "../../convex/radar/radarAutoMath";
import { dueChecks, noteDarkCore } from "../../convex/radar/radarAvailability";
import { CHECKS_PER_RUN, CHECK_WINDOW_MS, RECHECK_UNAVAILABLE_MS, RECHECK_VISIBLE_MS, isTikTokVideoId, pickDue } from "../../convex/radar/radarAvailabilityMath";
import { natureCandidates, natureWork } from "../../convex/radar/radarJudge";
import { NATURE_BATCH, NATURE_REFRESH_MS, NATURE_VERSION, natureDue } from "../../convex/radar/radarJudgeMath";
import { applyNamed } from "../../convex/radar/radarNaming";
import { isSmallAccount, mergeKnown, namingText } from "../../convex/radar/radarNamingMath";
import { findApp } from "../../convex/radar/radarNetworkMath";
import { activeApps, appLite, attachAccount, noteCandidates, refreshAppNet, type TrackedCounter } from "../../convex/radar/radarSignals";
import { dueTranscripts } from "../../convex/radar/radarSources";
import { rankTranscripts, transcriptQueue } from "../../convex/radar/radarSourcesMath";
import { dueStoreApps, siblingsCandidates, siblingsWork, upsertStoreAppsCore } from "../../convex/radar/radarStore";
import { SIBLINGS_REFRESH_MS, firstCheckAt, siblingsDue, type StoreEntry } from "../../convex/radar/radarStoreMath";
import { memoryDb, type MemoryDoc } from "./convex-memory-db";
import { DAY, gibPerDay, realApp, realApps, world, type World } from "./monde-facture";

/**
 * LEVIERS NEUTRES ET SIMPLES DE LA FACTURE CONVEX (15/12/2026). Chaque tâche ci-dessous relisait toute la table des apps
 * (ou toutes les actives) pour n'en garder qu'une poignée, ou relisait des apps entières pour n'en garder que les
 * motifs. Pour chacune, le chemin d'avant (le code d'origin/main, recopié tel quel plus bas) et le nouveau tournent sur
 * les MÊMES données — cas limites compris (bornes exactes des délais, champs absents, versions passées et futures,
 * égalités de tri, doublons fondus, apps en pause) — et doivent choisir exactement les mêmes apps, signaux et comptes,
 * dans le même ordre, et écrire la même chose. Les octets lus sont mesurés sur un monde à la taille de la prod
 * (tests/radar/monde-facture.ts : ~2 500 apps, dont ~1 300 actives).
 */

const ROOT = path.join(__dirname, "../..");
const NOW = Date.parse("2026-12-15T12:00:00Z");

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const run = (f: unknown, ctx: unknown, args: unknown) => (f as Handler)._handler(ctx, args);
type Ctx = { db: unknown; scheduler: { runAfter: (ms: number, ref: unknown, args: unknown) => Promise<void> } };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
});

function ctxOf(tables: Record<string, MemoryDoc[]>) {
  const mem = memoryDb(tables, { limit: null });
  const scheduled: { fn: string; args: unknown }[] = [];
  const ctx: Ctx = { db: mem.db, scheduler: { runAfter: async (_ms, ref, args) => void scheduled.push({ fn: getFunctionName(ref as never), args }) } };
  return { mem, ctx, scheduled };
}

const clone = (tables: Record<string, MemoryDoc[]>) => JSON.parse(JSON.stringify(tables)) as Record<string, MemoryDoc[]>;
const ids = (docs: readonly { _id: string }[]) => docs.map((d) => d._id);
const plain = (x: unknown) => JSON.parse(JSON.stringify(x)) as unknown;
type App = MemoryDoc & Record<string, never>;
const apps = (tables: Record<string, MemoryDoc[]>) => tables.radarApps as unknown as App[];

/** Le miroir rempli par une réconciliation entière, de la version donnée (sans : celle du code d'avant, la 1). */
async function reconcileAll(tables: Record<string, MemoryDoc[]>, v?: number) {
  const { ctx } = ctxOf(tables);
  let step = { phase: "apps" as "apps" | "rows" | "done", cursor: null as string | null, fixed: 0, startedAt: NOW, ...(v ? { v } : {}) };
  const c = withAppMirror(ctx as never) as never;
  while (step.phase !== "done") step = await reconcileStep(c, step);
}

/** Les lignes du miroir dans un autre ordre que celui des apps (après des réparations) : les lecteurs les rangent. */
function shuffleRows(tables: Record<string, MemoryDoc[]>) {
  const rows = tables.radarAppRules ?? [];
  const times = rows.map((r) => r._creationTime).reverse();
  rows.forEach((r, i) => (r._creationTime = times[i]));
}

/** Un monde à la taille de la prod du 14/12/2026 (2 508 apps : 1 300 actives, 1 208 en pause dont 4 fondues ; prod : 1 293 et 1 215). */
function prodWorld(seed: number): World {
  const w = world(seed);
  const all = realApps(w, 2_508, NOW);
  all.forEach((a, i) => {
    const paused = i % 100 < 48;
    a.status = paused ? "paused" : "active";
    if (paused) a.pausedReason = "attente";
    else delete a.pausedReason;
    // Jugées en version 2 dans le mois, sauf 19 actives jamais jugées (prod du 14/12 : natureWork en voit 19).
    a.natureV = NATURE_VERSION;
    a.natureAt = NOW - (i % 25) * DAY;
    // Essai : 50 actives, ~1 200 en pause.
    delete a.trialSince;
    if (paused || i % 26 === 0) a.trialSince = NOW - (i % 7) * DAY;
    // Apps sœurs : regardées depuis le 14/11/2026 (la fonction a un mois), aucune n'est due avant 90 jours.
    if (a.store) a.siblingsAt = NOW - (i % 30) * DAY;
  });
  all.filter((a) => a.status === "active").slice(0, 19).forEach((a) => {
    delete a.natureV;
    delete a.natureAt;
    delete a.nature;
  });
  all.slice(-4).forEach((a, k) => (a.mergedInto = all[k]._id));
  w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  return w;
}

/** Octets et documents lus par `f`, sur une copie des tables. */
async function measure<T>(tables: Record<string, MemoryDoc[]>, f: (ctx: Ctx) => Promise<T>) {
  const { mem, ctx } = ctxOf(tables);
  const out = await f(ctx);
  return { out: plain(out), bytes: mem.readBytes(), appsRead: mem.readsOf("radarApps"), signalsRead: mem.readsOf("radarSignals"), writes: mem.writes() };
}

const mio = (b: number) => (b / 2 ** 20).toFixed(2);

// ─── Le code d'avant (origin/main du 15/12/2026), recopié tel quel ─────────────

type Db = { query: (t: string) => { collect: () => Promise<App[]>; withIndex: (i: string, f: (q: unknown) => unknown) => { collect: () => Promise<App[]>; take: (n: number) => Promise<App[]> } } };
const dbOf = (ctx: unknown) => (ctx as { db: Db }).db;

/** radarAuto.settleTrialsCore : les apps à l'essai. */
async function trialAppsAvant(ctx: unknown, only?: (slug: string) => boolean) {
  return (await dbOf(ctx).query("radarApps").collect()).filter((a) => a.trialSince !== undefined && a.status === "active" && (!only || only(a.slug)));
}

/** radarJudge.natureWorkCore : les apps à juger, avant la lecture de leurs preuves. */
async function natureAppsAvant(ctx: unknown, now: number, limit: number) {
  type A = App & { mergedInto?: string; natureAt?: number; createdAt: number };
  return ((await dbOf(ctx).query("radarApps").withIndex("by_status", (q) => (q as { eq: (f: string, v: unknown) => unknown }).eq("status", "active")).collect()) as A[])
    .filter((a) => a.mergedInto === undefined && natureDue(a as never, now))
    .sort((a, b) => (a.natureAt ?? 0) - (b.natureAt ?? 0) || a.createdAt - b.createdAt)
    .slice(0, limit);
}

/** radarStore.siblingsWork. */
async function siblingsWorkAvant(ctx: unknown, now: number) {
  type A = App & { mergedInto?: string; siblingsAt?: number; store?: { storeId: string } };
  return ((await dbOf(ctx).query("radarApps").withIndex("by_status", (q) => (q as { eq: (f: string, v: unknown) => unknown }).eq("status", "active")).collect()) as A[])
    .filter((a) => a.mergedInto === undefined && !!a.store?.storeId && siblingsDue(a, now))
    .sort((a, b) => (a.siblingsAt ?? 0) - (b.siblingsAt ?? 0))
    .slice(0, 6)
    .map((a) => ({ id: a._id, storeId: a.store!.storeId }));
}

/** radarSources.dueTranscripts. */
async function dueTranscriptsAvant(ctx: unknown, { now, limit, freeLimit = 0 }: { now: number; limit: number; freeLimit?: number }) {
  if (limit <= 0 && freeLimit <= 0) return [];
  const db = dbOf(ctx);
  const rows = await (db.query("radarSignals").withIndex("by_published", (q) => (q as { gte: (f: string, v: unknown) => unknown }).gte("publishedAt", now - 7 * DAY)) as unknown as { order: (d: string) => { take: (n: number) => Promise<App[]> } })
    .order("desc")
    .take(800);
  const all = await db.query("radarApps").collect();
  return transcriptQueue(rankTranscripts(rows as never, all as never), Math.max(freeLimit, limit), limit).map(({ row, checked }) => ({ id: (row as App)._id, url: (row as unknown as { url: string }).url, checked }));
}

/** radarStore.dueStoreApps. */
async function dueStoreAppsAvant(ctx: unknown, { now, limit }: { now: number; limit: number }) {
  const db = dbOf(ctx);
  const rows = (await db
    .query("radarStoreApps")
    .withIndex("by_due", (q) => (q as { lte: (f: string, v: unknown) => unknown }).lte("nextCheckAt", now))
    .take(Math.max(0, limit))) as unknown as { _id: string; name: string; artist: string }[];
  if (rows.length === 0) return { due: [], followed: [] };
  const all = (await db.query("radarApps").collect()).filter((a) => (a as { mergedInto?: string }).mergedInto === undefined);
  return { due: rows.map((r) => ({ id: r._id, name: r.name, artist: r.artist })), followed: all.map((a) => ({ strong: a.strong })) };
}

/** radarNaming.applyNamedCore. */
type Video = Parameters<typeof namingText>[0] & { authorHandle: string; authorFans: number; authorId: string; url: string; lang: string; authorBio?: string };
async function applyNamedAvant(ctx: never, videos: readonly Video[], now: number): Promise<{ attached: number; small: number; known: number }> {
  const c = ctx as unknown as { db: { query: Db["query"]; patch: (id: string, v: unknown) => Promise<void>; insert: (t: string, v: unknown) => Promise<string> } };
  const all = await activeApps(ctx);
  const counter: TrackedCounter = {};
  let attached = 0;
  let small = 0;
  const hits: { slug: string; author: string }[] = [];
  const grown = new Set<string>();
  for (const s of videos) {
    const text = namingText(s);
    const app = findApp(text, s.authorHandle, all);
    if (app) {
      hits.push({ slug: app.slug, author: s.authorHandle });
      if ((await attachAccount(ctx, app, s.authorHandle, s.authorFans, "caption", now, counter, s.lang, true)) === "added") {
        attached++;
        grown.add(app._id);
      }
      continue;
    }
    if (!isSmallAccount(s.authorFans)) continue;
    small++;
    // Les sites seulement : un compte mentionné par un petit compte est le plus souvent un ami.
    await noteCandidates(ctx, { caption: text, authorId: s.authorId, authorHandle: s.authorHandle, url: s.url, authorBio: s.authorBio }, now, all);
  }
  // Le compteur de comptes des apps qui en ont gagné suit tout de suite à l'écran.
  for (const id of grown) await refreshAppNet(ctx, id as never, now);
  const day = dayKeyParis(now);
  const got = (await c.db
    .query("radarNamingStats")
    .withIndex("by_day", (q) => (q as { eq: (f: string, v: unknown) => unknown }).eq("day", day))
    .take(1))[0] as unknown as { _id: string; videos: number; small: number; known: never[] } | undefined;
  if (got) await c.db.patch(got._id, { videos: got.videos + videos.length, small: got.small + small, known: mergeKnown(got.known, hits) });
  else await c.db.insert("radarNamingStats", { day, videos: videos.length, small, known: mergeKnown([], hits) });
  return { attached, small, known: hits.length };
}

/** radarAvailability.dueChecks. */
async function dueChecksAvant(ctx: unknown, { now, limit }: { now: number; limit: number }) {
  if (limit <= 0) return [];
  type S = { _id: string; url: string; videoId: string; authorHandle: string; platform: string; publishedAt: number; checkedAt?: number; unavailable?: { reason: "private" }; multiplier?: number; ratio: number };
  const rows = (await dbOf(ctx)
    .query("radarSignals")
    .withIndex("by_published", (q) => (q as { gte: (f: string, v: unknown) => unknown }).gte("publishedAt", now - CHECK_WINDOW_MS))
    .collect()) as unknown as S[];
  const due = pickDue(
    rows.filter((r) => isTikTokVideoId(r.videoId)).map((r) => ({
      id: r._id,
      url: r.url,
      videoId: r.videoId,
      handle: r.authorHandle,
      platform: r.platform,
      publishedAt: r.publishedAt,
      checkedAt: r.checkedAt,
      unavailable: r.unavailable,
      score: r.multiplier ?? r.ratio,
    })),
    now,
    limit,
  );
  return due.map((r) => ({ id: r.id, url: r.url, videoId: r.videoId }));
}

/** radarStore.upsertStoreAppsCore. */
async function upsertStoreAppsAvant(ctx: unknown, country: string, entries: readonly StoreEntry[], now: number): Promise<number> {
  const db = (ctx as { db: { query: Db["query"]; insert: (t: string, v: unknown) => Promise<string>; patch: (id: string, v: unknown) => Promise<void> } }).db;
  let created = 0;
  for (const e of entries) {
    const got = (await db
      .query("radarStoreApps")
      .withIndex("by_store", (q) => (q as { eq: (f: string, v: unknown) => unknown }).eq("storeId", e.storeId))
      .take(1))[0] as unknown as { _id: string; countries: string[]; lastSeenAt: number } | undefined;
    if (!got) {
      await db.insert("radarStoreApps", { ...e, countries: [country], firstSeenAt: now, lastSeenAt: now, nextCheckAt: firstCheckAt(e.released, now, e.genre) });
      created++;
    } else if (!got.countries.includes(country) || now - got.lastSeenAt > DAY) {
      // Une écriture par jour au plus pour une app déjà là : les listes sont relues plusieurs fois par jour.
      await db.patch(got._id, { lastSeenAt: now, ...(got.countries.includes(country) ? {} : { countries: [...got.countries, country] }) });
    }
  }
  return created;
}

// ─── 1. Les apps à l'essai (radarAuto.settleTrials) ───────────────────────────

describe("settleTrials : les apps à l'essai lues par leur index", () => {
  /** Un monde où l'essai prend toutes ses formes, égalités de tri comprises. */
  function trialWorld(seed: number) {
    const w = world(seed);
    const all = realApps(w, 400, NOW);
    all.forEach((a, i) => {
      if (w.r() < 0.4) a.trialSince = NOW - Math.floor(w.r() * 9) * DAY;
      // Des égalités sur ce que settleOrder trie : départagées par l'ordre d'entrée.
      if (i % 7 === 0) a.networkSearchedAt = NOW - 3 * DAY;
      if (i % 11 === 0) delete a.networkSearchedAt;
    });
    const edge = (extra: Record<string, unknown>) => realApp(w, 1_000 + (w.tables.radarApps.length % 997), NOW, extra);
    edge({ status: "active", trialSince: 0 }); // la plus petite date possible
    edge({ status: "active", trialSince: NOW });
    edge({ status: "active", trialSince: NOW + DAY }); // dans le futur
    edge({ status: "paused", pausedReason: "essai", trialSince: NOW - DAY }); // en pause : ni avant, ni après
    edge({ status: "active", trialSince: NOW - DAY, mergedInto: all[0]._id }); // fondue : l'essai ne la filtrait pas
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    return w;
  }

  it("les mêmes apps, dans le même ordre (avec et sans filtre de slugs), et le même tri de settleOrder", async () => {
    for (const seed of [1, 2, 3]) {
      const w = trialWorld(seed);
      const { ctx } = ctxOf(w.tables);
      const avant = await trialAppsAvant(ctx);
      const apres = await trialApps(ctx as never);
      expect(ids(apres)).toEqual(ids(avant));
      expect(avant.length).toBeGreaterThan(50);
      const only = (slug: string) => slug.charCodeAt(0) % 2 === 0;
      expect(ids(await trialApps(ctx as never, only))).toEqual(ids(await trialAppsAvant(ctx, only)));
      const order = (list: readonly App[]) => ids(settleOrder(list.filter((a) => (a as { networkSearchedAt?: number }).networkSearchedAt !== undefined) as never, NOW) as never);
      expect(order(apres as never)).toEqual(order(avant));
    }
  });

  it("à la taille de la prod : ~50 apps lues au lieu de ~2 500", { timeout: 60_000 }, async () => {
    const w = prodWorld(21);
    const avant = await measure(w.tables, (ctx) => trialAppsAvant(ctx));
    const apres = await measure(w.tables, (ctx) => trialApps(ctx as never));
    expect(apres.out).toEqual(avant.out);
    expect(avant.appsRead).toBe(2_508);
    expect(apres.appsRead).toBe((avant.out as unknown[]).length);
    expect(apres.appsRead).toBeGreaterThan(40);
    expect(apres.appsRead).toBeLessThan(60);
    console.log(`[settleTrials] ${mio(avant.bytes)} Mio → ${mio(apres.bytes)} Mio par passage ; prod 43 passages/j : −${gibPerDay(avant.bytes - apres.bytes, 43).toFixed(3)} Gio/j`);
  });
});

// ─── 2. Les apps dont la nature est à juger (radarJudge.natureWork) ───────────

describe("natureWork : les apps à juger lues par leur index", () => {
  /** Toutes les formes de `natureDue` : versions passées, en cours, futures, sans version ; dates aux bornes. */
  function natureWorld(seed: number) {
    const w = world(seed);
    const all = realApps(w, 500, NOW);
    const cases: Record<string, unknown>[] = [
      { natureV: undefined, natureAt: undefined },
      { natureV: undefined, natureAt: NOW - DAY }, // jugée avant les versions : version 1
      { natureV: 1, natureAt: NOW - DAY },
      { natureV: 1.5, natureAt: NOW - DAY },
      { natureV: 0, natureAt: NOW },
      { natureV: -3, natureAt: NOW },
      { natureV: NATURE_VERSION, natureAt: undefined },
      { natureV: NATURE_VERSION, natureAt: NOW - NATURE_REFRESH_MS }, // pile à la borne : due
      { natureV: NATURE_VERSION, natureAt: NOW - NATURE_REFRESH_MS + 1 }, // juste avant : pas due
      { natureV: NATURE_VERSION, natureAt: NOW - 3 * DAY },
      { natureV: NATURE_VERSION, natureAt: NOW + DAY },
      { natureV: NATURE_VERSION, natureAt: 0 },
      { natureV: NATURE_VERSION + 1, natureAt: undefined },
      { natureV: NATURE_VERSION + 1, natureAt: NOW - 2 * NATURE_REFRESH_MS },
      { natureV: NATURE_VERSION + 1, natureAt: NOW - DAY },
    ];
    all.forEach((a, i) => {
      const c = cases[Math.floor(w.r() * cases.length)];
      for (const [k, v] of Object.entries(c)) {
        if (v === undefined) delete a[k];
        else a[k] = v;
      }
      // Des égalités du tri (date du jugement, puis création) : départagées par l'ordre de la table.
      if (i % 5 === 0) a.createdAt = NOW - 10 * DAY;
      if (i % 13 === 0) a.mergedInto = all[(i + 1) % all.length]._id;
    });
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    return w;
  }

  it("les mêmes apps dues, dans le même ordre, et la même file (toute, et le lot de 20)", async () => {
    for (const seed of [4, 5, 6]) {
      const w = natureWorld(seed);
      for (const now of [NOW, NOW + 10 * DAY, NOW + 40 * DAY]) {
        const { ctx } = ctxOf(w.tables);
        type A = App & { status: string };
        const active = (w.tables.radarApps as unknown as A[]).filter((a) => a.status === "active");
        const due = (list: readonly App[]) => ids(list.filter((a) => natureDue(a as never, now)));
        expect(due((await natureCandidates(ctx as never, now)) as never)).toEqual(due(active as never));
        for (const limit of [NATURE_BATCH, 10_000]) {
          const avant = await natureAppsAvant(ctx, now, limit);
          // Toutes les apps du monde ont une phrase de présentation : aucune n'est sautée faute de preuve.
          const apres = (await run(natureWork, ctx, { now, limit })) as { id: string }[];
          expect(apres.map((x) => x.id)).toEqual(ids(avant));
          if (limit > NATURE_BATCH) expect(avant.length).toBeGreaterThan(100);
        }
      }
    }
  });

  it("à la taille de la prod : les 19 apps jamais jugées lues au lieu des ~1 300 actives", { timeout: 60_000 }, async () => {
    const w = prodWorld(22);
    const avant = await measure(w.tables, (ctx) => natureAppsAvant(ctx, NOW, NATURE_BATCH));
    const apres = await measure(w.tables, async (ctx) => {
      const out = (await natureCandidates(ctx as never, NOW)).filter((a) => a.mergedInto === undefined && natureDue(a, NOW));
      return out.sort((a, b) => (a.natureAt ?? 0) - (b.natureAt ?? 0) || a.createdAt - b.createdAt).slice(0, NATURE_BATCH);
    });
    expect(apres.out).toEqual(avant.out);
    expect(avant.appsRead).toBe(1_300);
    expect(apres.appsRead).toBe(19);
    console.log(`[natureWork] ${mio(avant.bytes)} Mio → ${mio(apres.bytes)} Mio par appel ; prod 48 appels/j : −${gibPerDay(avant.bytes - apres.bytes, 48).toFixed(3)} Gio/j`);
  });
});

// ─── 3. Les apps sœurs à demander (radarStore.siblingsWork) ───────────────────

describe("siblingsWork : les apps à regarder lues par leur index", () => {
  function siblingsWorld(seed: number) {
    const w = world(seed);
    const all = realApps(w, 500, NOW);
    const store = (i: number) => ({ storeId: String(2_000_000 + i), artist: "Studio", genre: "Productivity", released: "2025-03-01" });
    const cases: ((i: number) => Record<string, unknown>)[] = [
      (i) => ({ store: store(i), siblingsAt: undefined }), // jamais regardée : due (et en égalité avec les autres)
      () => ({ store: undefined, siblingsAt: undefined }), // pas de fiche : jamais
      () => ({ store: { storeId: "", artist: "", genre: "", released: "" }, siblingsAt: undefined }), // identifiant vide : jamais
      () => ({ store: undefined, siblingsAt: NOW - 200 * DAY }), // vieille, sans fiche : jamais
      (i) => ({ store: store(i), siblingsAt: NOW - SIBLINGS_REFRESH_MS }), // pile à la borne : due
      (i) => ({ store: store(i), siblingsAt: NOW - SIBLINGS_REFRESH_MS + 1 }), // juste avant : pas due
      (i) => ({ store: store(i), siblingsAt: NOW - 200 * DAY }),
      (i) => ({ store: store(i), siblingsAt: NOW - 10 * DAY }),
      (i) => ({ store: store(i), siblingsAt: NOW + DAY }),
      (i) => ({ store: store(i), siblingsAt: 0 }),
    ];
    all.forEach((a, i) => {
      for (const [k, v] of Object.entries(cases[Math.floor(w.r() * cases.length)](i))) {
        if (v === undefined) delete a[k];
        else a[k] = v;
      }
      if (i % 17 === 0) a.mergedInto = all[(i + 3) % all.length]._id;
    });
    return w;
  }

  it("la même file de 6 (égalités comprises), et les mêmes apps dues dans le même ordre", async () => {
    for (const seed of [7, 8, 9]) {
      const w = siblingsWorld(seed);
      for (const now of [NOW, NOW + 30 * DAY, NOW + 100 * DAY]) {
        const { ctx } = ctxOf(w.tables);
        expect(await run(siblingsWork, ctx, { now })).toEqual(await siblingsWorkAvant(ctx, now));
        type A = App & { status: string; store?: { storeId: string } };
        const keep = (list: readonly A[]) => ids(list.filter((a) => a.status === "active" && !!a.store?.storeId && siblingsDue(a as never, now)));
        expect(keep((await siblingsCandidates(ctx as never, now)) as never)).toEqual(keep(w.tables.radarApps as never));
      }
      // Sans égalité de tri tranchée par l'ordre de la table, la file de 6 ne prouverait rien.
      const never = (w.tables.radarApps as unknown as { status: string; siblingsAt?: number; store?: { storeId: string } }[]).filter(
        (a) => a.status === "active" && a.siblingsAt === undefined && !!a.store?.storeId,
      );
      expect(never.length).toBeGreaterThan(6);
    }
  });

  it("à la taille de la prod : aucune app lue tant qu'aucune n'est due", { timeout: 60_000 }, async () => {
    const w = prodWorld(23);
    const avant = await measure(w.tables, (ctx) => siblingsWorkAvant(ctx, NOW));
    const apres = await measure(w.tables, (ctx) => run(siblingsWork, ctx, { now: NOW }));
    expect(apres.out).toEqual(avant.out);
    expect(avant.appsRead).toBe(1_300);
    expect(apres.appsRead).toBe(0);
    console.log(`[siblingsWork] ${mio(avant.bytes)} Mio → ${mio(apres.bytes)} Mio par appel ; prod 24 appels/j : −${gibPerDay(avant.bytes - apres.bytes, 24).toFixed(3)} Gio/j`);
  });
});

// ─── 4. Le miroir des motifs : dueTranscripts, applyNamed, dueStoreApps ──────

/** Des apps, des signaux de la semaine qui les citent (actives, en pause, concurrentes, fondues) ou non. */
function citingWorld(seed: number) {
  const w = world(seed);
  const all = realApps(w, 300, NOW);
  all.forEach((a, i) => {
    if (i % 23 === 0) a.mergedInto = all[(i + 1) % all.length]._id;
    // Des motifs partagés : la première app citée, dans l'ordre de création, l'emporte (l'une concurrente, l'autre non :
    // leur rang dans la file des transcriptions diffère).
    if (i % 31 === 0 && i > 0) {
      a.strong = [...(all[i - 1].strong as string[])];
      a.rivalOf = (all[i - 1].rivalOf as string[]).length ? [] : ["projet-a"];
    }
  });
  let seq = 0;
  for (let k = 0; k < 500; k++) {
    const app = all[Math.floor(w.r() * all.length)];
    const word = (app.strong as string[])[0];
    const cites = w.r() < 0.6;
    const own = w.r() < 0.4;
    seq++;
    w.add("radarSignals", {
      platform: w.r() < 0.9 ? "tiktok" : "instagram",
      videoId: `7${String(seq).padStart(8, "0")}`,
      url: `https://www.tiktok.com/@auteur${seq}/${w.r() < 0.05 ? "photo" : "video"}/7${String(seq).padStart(8, "0")}`,
      authorHandle: `auteur${seq}`,
      caption: cites ? `je teste ${word} depuis une semaine` : "ma routine du matin",
      ...(w.r() < 0.3 ? { hook: cites ? `${word} m'a sauvée` : "trois choses que j'aurais aimé savoir" } : {}),
      views: Math.floor(w.r() * 50_000),
      publishedAt: NOW - Math.floor(w.r() * 9 * DAY),
      ...(w.r() < 0.8 ? { durationSec: Math.floor(5 + w.r() * 150) } : {}),
      ...(w.r() < 0.1 ? { transcribedAt: NOW - DAY } : {}),
      ...(w.r() < 0.3 ? { subtitlesCheckedAt: NOW - DAY } : {}),
      ...(own ? { appId: app._id } : {}),
    });
  }
  w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  return w;
}

/** Le même monde sous ses quatre formes : miroir absent, version 1 (code d'avant), version 2, version 2 réordonnée. */
async function mirrorStates(w: World): Promise<[string, Record<string, MemoryDoc[]>][]> {
  const none = clone(w.tables);
  const v1 = clone(w.tables);
  await reconcileAll(v1);
  // Les lignes d'avant n'ont pas `merged`.
  for (const r of v1.radarAppRules) delete r.merged;
  const v2 = clone(w.tables);
  await reconcileAll(v2, MIRROR_VERSION);
  const v2s = clone(v2);
  shuffleRows(v2s);
  expect(v1.radarSettings[0].appRulesReady).toBe(true);
  expect(v1.radarSettings[0].appRulesV ?? 1).toBe(1);
  expect(v2.radarSettings[0].appRulesV).toBe(2);
  return [
    ["miroir absent", none],
    ["miroir v1", v1],
    ["miroir v2", v2],
    ["miroir v2 réordonné", v2s],
  ];
}

describe("dueTranscripts : les motifs lus dans le miroir", () => {
  it("une app rendue par le miroir est celle que rendait appLite", () => {
    const w = citingWorld(10);
    for (const a of w.tables.radarApps) expect(liteOfApp(a as never)).toEqual(appLite(a as never));
  });

  it("les motifs rendus sont ceux d'appLite, dans l'ordre des apps (toutes, ou les actives), quel que soit l'état du miroir", async () => {
    const w = citingWorld(9);
    const want = apps(w.tables).map((a) => appLite(a as never));
    for (const [what, tables] of await mirrorStates(w)) {
      const { ctx } = ctxOf(tables);
      expect(await appRulesOf(ctx as never), what).toEqual(want);
      expect(await appRulesOf(ctx as never, true), what).toEqual(want.filter((a) => a.status === "active"));
    }
  });

  it("la même file, dans le même ordre, quel que soit l'état du miroir", async () => {
    for (const seed of [10, 11]) {
      const w = citingWorld(seed);
      const avant = await dueTranscriptsAvant(ctxOf(w.tables).ctx, { now: NOW, limit: 40, freeLimit: 40 });
      expect(avant.length).toBeGreaterThan(30);
      for (const [what, tables] of await mirrorStates(w)) {
        for (const args of [{ now: NOW, limit: 40, freeLimit: 40 }, { now: NOW, limit: 1_000, freeLimit: 1_000 }, { now: NOW, limit: 0, freeLimit: 5 }]) {
          const { ctx } = ctxOf(tables);
          expect(await run(dueTranscripts, ctx, args), `${what} ${JSON.stringify(args)}`).toEqual(await dueTranscriptsAvant(ctx, args));
        }
      }
    }
  });
});

describe("applyNamed : les motifs des actives lus dans le miroir, dans la même transaction", () => {
  function namedVideos(w: World): Video[] {
    const all = apps(w.tables) as unknown as { strong: string[]; status: string }[];
    return Array.from({ length: 120 }, (_, k) => {
      const app = all[Math.floor(w.r() * all.length)];
      const word = app.strong[0];
      const mode = k % 5;
      return {
        platform: "tiktok",
        videoId: `8${String(k).padStart(8, "0")}`,
        url: `https://www.tiktok.com/@nomme${k % 40}/video/8${String(k).padStart(8, "0")}`,
        authorId: `id${k % 40}`,
        // Des auteurs qui reviennent (« known » : le même compte, deux vidéos).
        authorHandle: `nomme${k % 40}`,
        authorFans: mode === 3 ? 50_000 : Math.floor(w.r() * 9_000),
        // Cite une app (active ou en pause), un site (le sien : ignoré ; un autre : repéré), ou rien.
        caption: mode === 0 ? `${word} change tout` : mode === 1 ? `dispo sur ${word}.com` : mode === 2 ? `lien : autresite${k % 9}.app` : "rien à voir",
        lang: "fr",
        publishedAt: NOW - DAY,
        isAd: false,
        views: 1_000,
        likes: 10,
        comments: 1,
        shares: 0,
        saves: 0,
        ...(k % 7 === 0 ? { authorBio: `tout sur bio${k % 3}.io` } : {}),
      } as unknown as Video;
    });
  }

  it("les mêmes comptes rattachés, apps repérées, compteurs et témoin du jour : chaque écriture identique", { timeout: 60_000 }, async () => {
    for (const seed of [12, 13]) {
      const w = citingWorld(seed);
      const videos = namedVideos(w);
      for (const [what, tables] of await mirrorStates(w)) {
        // Un témoin du jour déjà là sur l'une des deux passes : la fusion des slugs y passe aussi.
        if (seed === 13) tables.radarNamingStats = [{ _id: "radarNamingStats_x", _creationTime: 1, day: dayKeyParis(NOW), videos: 3, small: 1, known: [{ slug: (w.tables.radarApps[2] as { slug: string }).slug, authors: ["nomme1"] }] } as never];
        const a = clone(tables);
        const b = clone(tables);
        const ca = ctxOf(a);
        const cb = ctxOf(b);
        const avant = await applyNamedAvant(withAppMirror(ca.ctx as never) as never, videos, NOW);
        const apres = await run(applyNamed, cb.ctx, { videos, now: NOW });
        expect(apres, what).toEqual(avant);
        expect((avant as { attached: number }).attached, what).toBeGreaterThan(5);
        expect(cb.mem.writes(), what).toEqual(ca.mem.writes());
        expect(b, what).toEqual(a);
      }
    }
  });

  it("à la taille de la prod : ~5 fois moins d'octets pour lire les motifs des actives", { timeout: 60_000 }, async () => {
    const w = prodWorld(24);
    const before = await measure(w.tables, (ctx) => activeApps(ctx as never));
    await reconcileAll(w.tables, MIRROR_VERSION);
    const after = await measure(w.tables, (ctx) => appRulesOf(ctx as never, true));
    expect(after.out).toEqual(plain((before.out as never[]).map((a) => appLite(a))));
    expect(after.appsRead).toBe(0);
    console.log(`[applyNamed] ${mio(before.bytes)} Mio → ${mio(after.bytes)} Mio par appel ; prod 29 appels/j : −${gibPerDay(before.bytes - after.bytes, 29).toFixed(3)} Gio/j`);
    const all = await measure(w.tables, (ctx) => appRulesOf(ctx as never));
    const full = await measure(w.tables, (ctx) => dbOf(ctx).query("radarApps").collect());
    console.log(`[dueTranscripts] radarApps ${mio(full.bytes)} Mio → miroir ${mio(all.bytes)} Mio par appel ; prod 12 appels/j : −${gibPerDay(full.bytes - all.bytes, 12).toFixed(3)} Gio/j`);
  });
});

describe("dueStoreApps : les motifs des apps non fondues lus dans le miroir version 2", () => {
  function storeWorld(seed: number) {
    const w = citingWorld(seed);
    for (let k = 0; k < 30; k++) {
      w.add("radarStoreApps", { storeId: String(3_000_000 + k), name: `Classée ${k}`, artist: "Studio", genre: "Lifestyle", released: "2026-12-01", countries: ["fr"], firstSeenAt: NOW - DAY, lastSeenAt: NOW - DAY, nextCheckAt: NOW - k * 60_000 });
    }
    return w;
  }

  it("la même file et les mêmes motifs suivis, quel que soit l'état du miroir ; la version 1 relit radarApps", async () => {
    const w = storeWorld(14);
    expect(apps(w.tables).filter((a) => (a as { mergedInto?: string }).mergedInto !== undefined).length).toBeGreaterThan(5);
    for (const [what, tables] of await mirrorStates(w)) {
      for (const args of [{ now: NOW, limit: 10 }, { now: NOW - DAY * 30, limit: 10 }]) {
        const m = await measure(tables, (ctx) => run(dueStoreApps, ctx, args));
        const { ctx } = ctxOf(tables);
        expect(m.out, what).toEqual(plain(await dueStoreAppsAvant(ctx, args)));
        // File vide : rien n'est relu ; version 1 : radarApps, comme avant ; version 2 : le miroir seul.
        const empty = (m.out as { due: unknown[] }).due.length === 0;
        expect(m.appsRead, what).toBe(empty ? 0 : what.includes("v2") ? 0 : 300);
      }
    }
  });

  it("une app fondue après la réconciliation sort des motifs suivis dans la même transaction", async () => {
    const w = storeWorld(15);
    await reconcileAll(w.tables, MIRROR_VERSION);
    const { ctx } = ctxOf(w.tables);
    const db = withAppMirror(ctx as never).db as unknown as { patch: (id: string, v: unknown) => Promise<void> };
    const all = apps(w.tables);
    await db.patch(all[5]._id, { mergedInto: all[6]._id, status: "paused" });
    await db.patch(all[7]._id, { mergedInto: undefined });
    const args = { now: NOW, limit: 10 };
    expect(await run(dueStoreApps, ctxOf(w.tables).ctx, args)).toEqual(await dueStoreAppsAvant(ctxOf(w.tables).ctx, args));
    expect((w.tables.radarAppRules.find((r) => r.appId === all[5]._id) as { merged?: boolean }).merged).toBe(true);
  });

  it("la réconciliation : un parcours neuf range la version 2 ; un parcours commencé sous le code d'avant finit en version 1", async () => {
    const w = storeWorld(16);
    const tables = clone(w.tables);
    const { ctx, scheduled } = ctxOf(tables);
    let args: Record<string, unknown> = {};
    for (let i = 0; i < 40; i++) {
      const r = (await run(reconcile, ctx, args)) as { phase: string };
      if (r.phase === "done") break;
      args = scheduled.at(-1)!.args as Record<string, unknown>;
      expect(args.v).toBe(MIRROR_VERSION);
    }
    expect(tables.radarSettings[0].appRulesV).toBe(MIRROR_VERSION);
    for (const a of apps(tables)) {
      const row = tables.radarAppRules.find((r) => r.appId === a._id)!;
      expect(row.merged === true).toBe((a as { mergedInto?: string }).mergedInto !== undefined);
    }
    // Un pas planifié par le code d'avant (sans `v`) : les apps vues avant le déploiement n'ont pas `merged`.
    const old = clone(w.tables);
    const o = ctxOf(old);
    let oargs: Record<string, unknown> = { phase: "apps", cursor: null, fixed: 0, startedAt: NOW };
    for (let i = 0; i < 40; i++) {
      const r = (await run(reconcile, o.ctx, oargs)) as { phase: string };
      if (r.phase === "done") break;
      oargs = o.scheduled.at(-1)!.args as Record<string, unknown>;
    }
    expect(old.radarSettings[0].appRulesReady).toBe(true);
    expect(old.radarSettings[0].appRulesV).toBe(1);
  });

  it("à la taille de la prod : le miroir au lieu de la table", { timeout: 60_000 }, async () => {
    const w = prodWorld(25);
    w.add("radarStoreApps", { storeId: "3999999", name: "Classée", artist: "Studio", genre: "Lifestyle", released: "2026-12-01", countries: ["fr"], firstSeenAt: NOW, lastSeenAt: NOW, nextCheckAt: NOW - 1 });
    const avant = await measure(w.tables, (ctx) => dueStoreAppsAvant(ctx, { now: NOW, limit: 10 }));
    await reconcileAll(w.tables, MIRROR_VERSION);
    const apres = await measure(w.tables, (ctx) => run(dueStoreApps, ctx, { now: NOW, limit: 10 }));
    expect(apres.out).toEqual(avant.out);
    expect(apres.appsRead).toBe(0);
    const full = await unmergedStrong(ctxOf(w.tables).ctx as never);
    expect(full.length).toBe(2_504);
    // 15/12 extrapolé : 0,143 Gio/j à 2,83 Mo par lecture de la table, soit ~52 passages à file non vide par jour.
    console.log(`[dueStoreApps] ${mio(avant.bytes)} Mio → ${mio(apres.bytes)} Mio par passage à file non vide ; ~52 passages/j : −${gibPerDay(avant.bytes - apres.bytes, 52).toFixed(3)} Gio/j`);
  });
});

// ─── 5. Le contrôle de visibilité (radarAvailability.dueChecks) ───────────────

describe("dueChecks : les vidéos jamais contrôlées d'abord, la fenêtre entière seulement s'il en manque", () => {
  /**
   * Une fenêtre de signaux : `fresh` jamais contrôlés (sur `authors` comptes), le reste contrôlé à toutes les dates,
   * visibles ou non, et les bords : publication pile au bord de la fenêtre, dans le futur, hors fenêtre ; contrôle pile
   * au délai de 24 h ou 48 h ; Instagram ; identifiant qui n'est pas celui d'une vidéo TikTok ; scores égaux ou absents.
   */
  function signalWorld(seed: number, fresh: number, authors: number, checked = 600) {
    const w = world(seed);
    let k = 0;
    const add = (o: Record<string, unknown>) => {
      k++;
      const id = String(7_100_000_000_000_000_000n + BigInt(k));
      return w.add("radarSignals", {
        platform: "tiktok",
        videoId: id,
        url: `https://www.tiktok.com/@compte${k % 97}/video/${id}`,
        authorHandle: `compte${k % 97}`,
        caption: "",
        views: 100,
        publishedAt: NOW - Math.floor(w.r() * CHECK_WINDOW_MS),
        ratio: Math.floor(w.r() * 5),
        ...(w.r() < 0.5 ? { multiplier: Math.floor(w.r() * 8) } : {}),
        ...o,
      });
    };
    for (let i = 0; i < fresh; i++) add({ authorHandle: `Neuf${i % authors}` });
    for (let i = 0; i < checked; i++) {
      const unavailable = w.r() < 0.2;
      add({ checkedAt: NOW - Math.floor(w.r() * 4 * DAY), ...(unavailable ? { unavailable: { reason: "private", at: NOW - DAY } } : {}) });
    }
    // Les bords jamais contrôlés sur un compte déjà compté : le nombre de comptes reste `authors`.
    add({ publishedAt: NOW - CHECK_WINDOW_MS, authorHandle: "Neuf0" }); // pile au bord : dans la fenêtre
    add({ publishedAt: NOW - CHECK_WINDOW_MS - 1, authorHandle: "Neuf0" }); // juste dehors
    add({ publishedAt: NOW + DAY, authorHandle: "Neuf0" }); // dans le futur
    add({ platform: "instagram", videoId: "C0dEinsta", authorHandle: "Neuf0" });
    add({ videoId: "12345", authorHandle: "Neuf0" }); // pas un identifiant de vidéo TikTok
    add({ checkedAt: NOW - RECHECK_VISIBLE_MS }); // pile au délai : due
    add({ checkedAt: NOW - RECHECK_VISIBLE_MS + 1 });
    add({ checkedAt: NOW - RECHECK_UNAVAILABLE_MS, unavailable: { reason: "removed", at: NOW } });
    add({ checkedAt: NOW - RECHECK_UNAVAILABLE_MS + 1, unavailable: { reason: "removed", at: NOW } });
    add({ ratio: undefined, multiplier: undefined, authorHandle: "neuf0" }); // sans score ; le pseudo, en minuscules
    return w;
  }

  it("le même passage, que les jamais contrôlées le remplissent seules ou non", async () => {
    const cases: [string, number, number][] = [
      ["un gros stock de jamais contrôlées", 1_500, 400],
      ["juste assez de comptes", 300, CHECKS_PER_RUN],
      ["un compte de moins qu'un passage", 300, CHECKS_PER_RUN - 1],
      ["peu de jamais contrôlées", 12, 12],
      ["aucune", 0, 1],
    ];
    for (const [what, fresh, authors] of cases) {
      for (const seed of [17, 18]) {
        const w = signalWorld(seed, fresh, authors);
        for (const now of [NOW, NOW + 3 * DAY]) {
          for (const limit of [CHECKS_PER_RUN, 5, 0]) {
            const avant = await measure(w.tables, (ctx) => dueChecksAvant(ctx, { now, limit }));
            const apres = await measure(w.tables, (ctx) => run(dueChecks, ctx, { now, limit }));
            expect(apres.out, `${what} ${now} ${limit}`).toEqual(avant.out);
            if (limit === CHECKS_PER_RUN && now === NOW) {
              expect((avant.out as unknown[]).length, what).toBe(CHECKS_PER_RUN);
              // Les deux chemins sont pris : les jamais contrôlées seules (moins de lectures), ou la fenêtre en plus.
              if (authors >= CHECKS_PER_RUN) expect(apres.bytes, what).toBeLessThan(avant.bytes);
              else expect(apres.bytes, what).toBeGreaterThanOrEqual(avant.bytes);
            }
          }
        }
      }
    }
  });

  it("à la taille de la prod : seul le stock des jamais contrôlées est relu", { timeout: 60_000 }, async () => {
    // Prod du 14/12 : ~6,9 Mo par lecture de la fenêtre, soit ~5 150 signaux de ~1,3 Ko ; 440 contrôles par jour, tous
    // de 40 (11 passages) ; ~640 signaux neufs par jour. Hypothèse : ~1 600 jamais contrôlés dans la fenêtre.
    const w = signalWorld(19, 1_600, 600, 3_550);
    // Les signaux plus vieux que la fenêtre, gardés (radarSignalsMath.RETENTION_DAYS) : ceux qui n'ont pas été
    // contrôlés à temps ne le seront plus jamais, et ne doivent pas être relus.
    for (let i = 0; i < 2_000; i++) w.add("radarSignals", { platform: "tiktok", videoId: String(7_200_000_000_000_000_000n + BigInt(i)), url: "https://www.tiktok.com/@vieux/video/1", authorHandle: `vieux${i % 300}`, caption: "", views: 10, ratio: 1, publishedAt: NOW - CHECK_WINDOW_MS - (1 + (i % 30)) * DAY });
    for (const s of w.tables.radarSignals) {
      s.caption = "une légende de la taille de celles de la prod ".repeat(6);
      s.snapshots = Array.from({ length: 10 }, (_, i) => ({ at: NOW - i * 3_600_000, views: 100 * i }));
    }
    const avant = await measure(w.tables, (ctx) => dueChecksAvant(ctx, { now: NOW, limit: CHECKS_PER_RUN }));
    const apres = await measure(w.tables, (ctx) => run(dueChecks, ctx, { now: NOW, limit: CHECKS_PER_RUN }));
    expect(apres.out).toEqual(avant.out);
    // Lues : les jamais contrôlées de la fenêtre, et elles seules.
    const neverInWindow = w.tables.radarSignals.filter((x) => x.checkedAt === undefined && (x.publishedAt as number) >= NOW - CHECK_WINDOW_MS).length;
    expect(apres.signalsRead).toBe(neverInWindow);
    const perSignal = avant.bytes / avant.signalsRead;
    console.log(
      `[dueChecks] ${mio(avant.bytes)} Mio → ${mio(apres.bytes)} Mio par passage (${Math.round(perSignal)} o/signal) ; ` +
        `prod 6,9 Mo × 12 passages/j : −${gibPerDay(6.9e6 * (1 - apres.bytes / avant.bytes), 12).toFixed(3)} Gio/j`,
    );
  });
});

// ─── 6. Travail mort : noteDarkNetworks et le `lastSeenAt` des classements ────

/** Les fichiers de code du dépôt (hors tests, dépendances et code généré). */
function sources(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      if (["node_modules", "_generated", "dist", ".git", "tests", "public"].includes(e.name)) continue;
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (/\.(ts|tsx|js|jsx|mjs|cjs|html)$/.test(e.name)) out.push(rel);
    }
  };
  for (const d of ["convex", "src", "scripts", "server", "api", "design"]) if (fs.existsSync(path.join(ROOT, d))) walk(d);
  return out;
}
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");

describe("noteDarkNetworks : plus lancé à chaque contrôle", () => {
  it("les deux compteurs qu'il tient ne sont lus que par lui (et par le retour d'un test e2e) ; rien ne part", () => {
    const users = sources().filter((f) => /darkSeen|darkAlerted/.test(read(f)));
    expect(users.sort()).toEqual(["convex/radar/radarAvailability.ts", "convex/radar/schemaTables.ts"]);
    const src = read("convex/radar/radarAvailability.ts");
    const core = src.slice(src.indexOf("export async function noteDarkCore"), src.indexOf("export const e2eApplyCheck"));
    // Aucun envoi (Telegram, courriel, planification) : il ne fait qu'écrire ses deux compteurs.
    expect(core).not.toMatch(/fetch|telegram|scheduler|runAction|runMutation|insert\(/i);
    // Le contrôle ne le lance plus ; seul le test e2e le fait, à la demande.
    const checks = src.slice(src.indexOf("export const runChecks"));
    expect(checks).not.toMatch(/noteDark/);
    expect(src.match(/noteDarkCore\(/g)?.length).toBe(2); // sa définition, et e2eApplyCheck
  });

  it("ce qu'il faisait : lire les signaux privés et toute la table des apps, pour n'écrire que darkSeen et darkAlerted", { timeout: 60_000 }, async () => {
    const w = prodWorld(26);
    const rivals = apps(w.tables).filter((a) => (a.rivalOf as unknown as string[]).length > 0).slice(0, 3);
    let k = 0;
    for (const a of rivals) {
      for (let n = 0; n < 6; n++) {
        k++;
        w.add("radarSignals", { platform: "tiktok", videoId: `9${k}`, url: `https://www.tiktok.com/@prive${k}/video/9${k}`, authorHandle: `prive${k}`, caption: "", views: 10, publishedAt: NOW - DAY, appId: a._id, unavailable: { reason: "private", at: NOW } });
      }
    }
    const m = await measure(w.tables, async (ctx) => noteDarkCore(withAppMirror(ctx as never) as never, NOW));
    for (const wr of m.writes) {
      expect(wr.table).toBe("radarApps");
      expect(Object.keys(wr.value as object).sort()).toEqual(["darkAlerted", "darkSeen"]);
    }
    expect(m.writes.length).toBe(3);
    console.log(`[noteDarkNetworks] ${mio(m.bytes)} Mio lus par passage ; 12 passages/j : −${gibPerDay(m.bytes, 12).toFixed(3)} Gio/j`);
  });
});

describe("upsertStoreApps : plus de réécriture quotidienne de `lastSeenAt`", () => {
  it("rien ne lit `lastSeenAt` d'une app des classements", () => {
    const users = sources().filter((f) => read(f).includes("radarStoreApps"));
    expect(users.sort()).toEqual(["convex/radar/radarStore.ts", "convex/radar/schemaTables.ts", "scripts/radar-bancs/hashtags-cote-a-cote.ts", "scripts/radar-bancs/hashtags.ts"]);
    // Dans le code (commentaires ôtés), `lastSeenAt` n'apparaît que comme clé d'un objet écrit (`lastSeenAt: now`).
    const code = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
    for (const f of ["convex/radar/radarStore.ts", "convex/radar/radarStoreMath.ts"]) {
      const uses = [...code(f).matchAll(/lastSeenAt\s*(.)/g)].map((m) => m[1]);
      expect(uses.every((c) => c === ":"), `${f} : ${uses.join(" ")}`).toBe(true);
    }
    for (const f of ["scripts/radar-bancs/hashtags-cote-a-cote.ts", "scripts/radar-bancs/hashtags.ts"]) expect(read(f), f).not.toMatch(/lastSeenAt/);
  });

  it("les mêmes apps créées, les mêmes pays, la même file : seul `lastSeenAt` n'est plus rafraîchi chaque jour", async () => {
    const entries = (n: number, from: number): StoreEntry[] =>
      Array.from({ length: n }, (_, k) => ({ storeId: String(4_000_000 + from + k), name: `App ${from + k}`, artist: "Studio", genre: k % 3 ? "Lifestyle" : "Games", released: k % 2 ? "2026-12-10" : "2024-01-01" }));
    const a: Record<string, MemoryDoc[]> = { radarStoreApps: [] };
    const b: Record<string, MemoryDoc[]> = { radarStoreApps: [] };
    const ca = ctxOf(a);
    const cb = ctxOf(b);
    // Les listes relues sur trois jours : les mêmes apps, de nouveaux pays, des apps neuves.
    const passes: [string, StoreEntry[], number][] = [
      ["fr", entries(50, 0), NOW],
      ["fr", entries(50, 0), NOW + 3_600_000],
      ["us", entries(60, 20), NOW + 2 * 3_600_000],
      ["fr", entries(50, 0), NOW + DAY + 1],
      ["de", entries(30, 70), NOW + 2 * DAY],
      ["us", entries(60, 20), NOW + 3 * DAY],
    ];
    let patchesAvant = 0;
    let patchesApres = 0;
    for (const [country, list, now] of passes) {
      const n = ca.mem.writes().length;
      const m = cb.mem.writes().length;
      expect(await upsertStoreAppsCore(cb.ctx as never, country, list, now)).toBe(await upsertStoreAppsAvant(ca.ctx, country, list, now));
      patchesAvant += ca.mem.writes().slice(n).filter((x) => x.op === "patch").length;
      patchesApres += cb.mem.writes().slice(m).filter((x) => x.op === "patch").length;
    }
    const strip = (rows: MemoryDoc[]) => rows.map(({ lastSeenAt: _, ...r }) => r);
    expect(strip(b.radarStoreApps)).toEqual(strip(a.radarStoreApps));
    // Avant : les pays ajoutés et une réécriture par app et par jour ; après : les pays ajoutés seuls (30 apps de la
    // liste française vues aux États-Unis, 10 apps de la liste américaine vues en Allemagne).
    expect(patchesApres).toBe(30 + 10);
    expect(patchesAvant).toBeGreaterThan(patchesApres + 50);
  });
});
