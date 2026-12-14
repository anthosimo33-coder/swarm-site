import fs from "node:fs";
import path from "node:path";
import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { autoFollow, autoToJudge } from "../../convex/radar/radarAuto";
import { ficheWork } from "../../convex/radar/radarFiche";
import { NICHE_RETRY_MS, nicheDue } from "../../convex/radar/radarFicheMath";
import { applyJudgmentsNow } from "../../convex/radar/radarJudge";
import { APP_REVIEW, JUDGE_REVIEW, REVIEW_VERSION } from "../../convex/radar/radarJudgeReview";
import { FORMAT_MAX_MEMBERS, hookTemplate } from "../../convex/radar/radarNetworkMath";
import { applyAccountRead, clearTrackedCovers, dueAccounts, freeNewest } from "../../convex/radar/radarNetworks";
import { appLite } from "../../convex/radar/radarSignals";
import { applyIgRead } from "../../convex/radar/radarSources";
import { docBytes, memoryDb, type MemoryDb, type MemoryDoc } from "./convex-memory-db";
import { DAY, coverOf, gibPerDay, realAccount, realApp, realApps, realVideo, world, type World } from "./monde-facture";

/**
 * LES LEVIERS DE LA FACTURE CONVEX (14/12/2026), hors miroir des apps (tests/radar/radar-miroir-apps.test.ts). Pour
 * chacun : la même sortie et les mêmes écritures qu'avant, et les octets lus (ou écrits) par appel, avant et après,
 * mesurés sur un monde à la taille de la prod (tests/radar/monde-facture.ts). « Avant » est mesuré en jouant, sur la même
 * base, la lecture que le code faisait (la même requête) ; les gains par jour appliquent ces mesures aux volumes de
 * décembre (appels par jour de chaque fonction).
 */

const ROOT = path.join(__dirname, "../..");
const NOW = Date.parse("2026-12-14T12:00:00Z");
const HOUR = 3_600_000;
const MIB = 2 ** 20;

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const run = (f: unknown, ctx: unknown, args: unknown) => (f as Handler)._handler(ctx, args);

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
  const ctx = {
    db: mem.db,
    scheduler: {
      runAfter: async (_ms: number, ref: unknown, args: unknown) => void scheduled.push({ fn: getFunctionName(ref as never), args }),
      runAt: async () => undefined,
    },
  };
  return { mem, ctx, scheduled };
}

type Db = MemoryDb["db"] & { query: (t: string) => Record<string, (...a: unknown[]) => unknown> };
/** Les octets lus par une requête jouée seule sur la base (la lecture que faisait le code d'avant). */
async function bytesOf(tables: Record<string, MemoryDoc[]>, q: (db: Db) => Promise<unknown>): Promise<number> {
  const mem = memoryDb(tables, { limit: null });
  await q(mem.db as Db);
  return mem.readBytes();
}

const kib = (b: number) => `${(b / 1024).toFixed(1)} Kio`;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

// ─── L1 : la miniature n'est plus rangée sur les vidéos relevées ─────────────────────────────────────────────────

/** Un compte et ses 30 dernières vidéos, avec ou sans l'adresse de leur miniature (avant / après la migration). */
function accountWorld(seed: number, covers: boolean) {
  const w = world(seed);
  const apps = realApps(w, 40, NOW);
  const app = apps.find((a) => a.status === "active")!;
  const acc = realAccount(w, 1, app._id, NOW);
  const videos = Array.from({ length: 30 }, (_, k) => realVideo(w, acc, `${7_000_100 + k}`, NOW - (k + 1) * 20 * HOUR, NOW, covers ? {} : { coverUrl: undefined }));
  for (const x of videos) if (!covers) delete x.coverUrl;
  w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  return { w, apps, app, acc, videos };
}

/** La vidéo telle que le relevé la rend (signalInput), miniature comprise : le relevé la donne toujours. */
function scraped(acc: MemoryDoc, videoId: string, publishedAt: number, views: number, extra: Record<string, unknown> = {}) {
  return {
    videoId,
    url: `https://www.tiktok.com/@${acc.handle as string}/video/${videoId}`,
    authorId: `id${acc.handle as string}`,
    authorHandle: acc.handle as string,
    authorFans: 12_000,
    caption: "focus plan calm habit #focus #fyp",
    lang: "fr",
    region: "FR",
    publishedAt,
    coverUrl: coverOf(videoId),
    isAd: false,
    views,
    likes: Math.floor(views / 20),
    comments: 3,
    shares: 1,
    saves: 2,
    hook: "pov tu oublies encore ton plan",
    musicId: "5001",
    musicTitle: `son original - ${acc.handle as string}`,
    ...extra,
  };
}

/** Le relevé type : 2 vidéos neuves lues en entier, les 10 suivantes dont seules les vues sont relues (voie gratuite). */
function freeReadArgs(s: ReturnType<typeof accountWorld>) {
  const fresh = [scraped(s.acc, "7000201", NOW - 2 * HOUR, 900), scraped(s.acc, "7000202", NOW - 5 * HOUR, 150_000)];
  const light = s.videos.slice(0, 10).map((x) => ({ videoId: x.videoId as string, views: (x.views as number) + 50, coverUrl: coverOf(x.videoId as string) }));
  return { accountId: s.acc._id, videos: fresh, light, now: NOW, apps: s.apps.map((a) => appLite(a as never)) };
}

/** Le relevé payant : ses 12 dernières vidéos lues en entier (vues changées), dont 2 neuves. */
function paidReadArgs(s: ReturnType<typeof accountWorld>) {
  const fresh = [scraped(s.acc, "7000201", NOW - 2 * HOUR, 900), scraped(s.acc, "7000202", NOW - 5 * HOUR, 150_000)];
  const known = s.videos.slice(0, 10).map((x) => scraped(s.acc, x.videoId as string, x.publishedAt as number, (x.views as number) + 50));
  return { accountId: s.acc._id, videos: [...fresh, ...known], now: NOW, apps: s.apps.map((a) => appLite(a as never)) };
}

describe("L1 : la miniature n'est plus rangée sur les vidéos relevées", () => {
  it("aucun lecteur : l'export vers Swarm l'omet, la synchro la remet à null, Swarm lit celle du signal ou de la page", () => {
    const exportSrc = fs.readFileSync(path.join(ROOT, "convex/radar/swarmExportPage.ts"), "utf8");
    const project = exportSrc.slice(exportSrc.indexOf("function projectTrackedVideo"), exportSrc.indexOf("\n}\n", exportSrc.indexOf("function projectTrackedVideo")));
    expect(project.length).toBeGreaterThan(100);
    expect(project).not.toMatch(/coverUrl/);
    const sync = fs.readFileSync(path.join(ROOT, "convex/radarSync.ts"), "utf8");
    expect(sync).toMatch(/hook: row\.hook, musicTitle: row\.musicTitle, coverUrl: null/);
    // L'admin ne lit pas la table : aucun écran (src/) ne nomme radarTrackedVideos.
    const srcFiles = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? srcFiles(path.join(dir, e.name)) : /\.(tsx?|jsx?)$/.test(e.name) ? [path.join(dir, e.name)] : []));
    expect(srcFiles(path.join(ROOT, "src")).filter((f) => fs.readFileSync(f, "utf8").includes("radarTrackedVideos"))).toEqual([]);
  });

  for (const [what, argsOf] of [
    ["relevé gratuit (vidéos neuves + vues relues)", freeReadArgs],
    ["relevé payant", paidReadArgs],
  ] as const) {
    it(`${what} : aucune vidéo relevée n'est écrite avec sa miniature, celles qui en portaient la perdent ; le signal garde la sienne`, async () => {
      const s = accountWorld(41, true);
      const { mem, ctx } = ctxOf(s.w.tables);
      await run(applyAccountRead, ctx, argsOf(s));
      const vids = mem.writes().filter((x) => x.table === "radarTrackedVideos");
      expect(vids.length).toBeGreaterThanOrEqual(12);
      for (const x of vids) expect(x.op === "insert" ? x.value : {}).not.toHaveProperty("coverUrl");
      expect(s.w.tables.radarTrackedVideos.filter((x) => x.coverUrl !== undefined).map((x) => x.videoId)).toEqual(s.videos.slice(10).map((x) => x.videoId));
      // La vidéo qui perce est promue : son signal porte sa miniature, comme avant.
      const sig = s.w.tables.radarSignals?.find((x) => x.videoId === "7000202");
      expect(sig?.coverUrl).toBe(coverOf("7000202"));
    });
  }

  it("relevé Instagram : les Reels rangés n'ont plus de miniature, ceux qui en portaient la perdent", async () => {
    const s = accountWorld(42, true);
    s.acc.igHandle = "compte1.ig";
    const old = realVideo(s.w, s.acc, "ig:C01", NOW - 3 * DAY, NOW, { platform: "instagram" });
    const reel = (code: string, publishedAt: number, views: number) => ({ code, url: `https://www.instagram.com/reel/${code}/`, publishedAt, views, likes: 10, comments: 1, coverUrl: coverOf(code), hook: "pov tu oublies encore ton plan" });
    const { mem, ctx } = ctxOf(s.w.tables);
    await run(applyIgRead, ctx, { accountId: s.acc._id, reels: [reel("C01", NOW - 3 * DAY, 4_000), reel("C02", NOW - HOUR, 300)], fans: 900, now: NOW });
    expect(mem.writes().filter((x) => x.table === "radarTrackedVideos" && x.op === "insert").map((x) => x.value)).toEqual([expect.not.objectContaining({ coverUrl: expect.anything() })]);
    expect(s.w.tables.radarTrackedVideos.find((x) => x._id === old._id)?.coverUrl).toBeUndefined();
  });

  it("la migration retire toutes les miniatures, page après page (la suite planifiée), et repasse sans rien écrire", async () => {
    const w = world(43);
    const app = realApp(w, 0, NOW);
    for (let a = 0; a < 4; a++) {
      const acc = realAccount(w, a, app._id, NOW);
      for (let k = 0; k < 300; k++) realVideo(w, acc, `${7_100_000 + a * 1_000 + k}`, NOW - k * HOUR, NOW, k % 7 === 0 ? { coverUrl: undefined } : {});
    }
    for (const x of w.tables.radarTrackedVideos) if (x.coverUrl === undefined) delete x.coverUrl;
    const withCover = w.tables.radarTrackedVideos.filter((x) => x.coverUrl !== undefined).length;
    const { mem, ctx, scheduled } = ctxOf(w.tables);
    let args: Record<string, unknown> = {};
    let cleared = 0;
    for (let i = 0; i < 10; i++) {
      cleared += (await run(clearTrackedCovers, ctx, args)) as number;
      const next = scheduled.splice(0).at(-1);
      if (!next) break;
      expect(next.fn).toBe("radar/radarNetworks:clearTrackedCovers");
      args = next.args as Record<string, unknown>;
    }
    expect(cleared).toBe(withCover);
    expect(w.tables.radarTrackedVideos.filter((x) => x.coverUrl !== undefined)).toEqual([]);
    expect(mem.writes()).toHaveLength(withCover);
    // Rien d'autre ne bouge que la miniature.
    expect(new Set(mem.writes().map((x) => JSON.stringify(Object.keys(x.value ?? {}))))).toEqual(new Set(['["coverUrl"]']));
    const again = ctxOf(w.tables);
    for (let i = 0, a: Record<string, unknown> = {}; i < 10; i++) {
      expect(await run(clearTrackedCovers, again.ctx, a)).toBe(0);
      const next = again.scheduled.splice(0).at(-1);
      if (!next) break;
      a = next.args as Record<string, unknown>;
    }
    expect(again.mem.writes()).toEqual([]);
  });

  it("octets par relevé, avant (miniatures rangées et réécrites) / après (migration passée)", async () => {
    const out: string[] = [];
    const savedPerCall: number[] = [];
    for (const [what, argsOf] of [
      ["gratuit", freeReadArgs],
      ["payant", paidReadArgs],
    ] as const) {
      const before = accountWorld(44, true);
      const b = ctxOf(before.w.tables);
      await run(applyAccountRead, b.ctx, argsOf(before));
      // Le code d'avant écrivait chaque vidéo relevée avec sa miniature (celle du relevé) : le même document, plus elle.
      const vidWrites = b.mem.writes().filter((x) => x.table === "radarTrackedVideos");
      const coverBytes = vidWrites.reduce((sum, x) => {
        const d = before.w.tables.radarTrackedVideos.find((v) => v._id === x.id)!;
        return sum + docBytes({ ...d, coverUrl: coverOf(d.videoId as string) }) - docBytes(d);
      }, 0);
      const bytesBefore = b.mem.readBytes() + b.mem.writtenBytes() + coverBytes;
      const after = accountWorld(44, false);
      const a = ctxOf(after.w.tables);
      await run(applyAccountRead, a.ctx, argsOf(after));
      const bytesAfter = a.mem.readBytes() + a.mem.writtenBytes();
      const saved = bytesBefore - bytesAfter;
      // Au moins la miniature de chaque vidéo relevée écrite (~0,3 Ko), et de chaque vidéo relue.
      expect(saved).toBeGreaterThan(vidWrites.length * 2 * 280);
      expect(bytesAfter).toBeLessThan(bytesBefore);
      savedPerCall.push(saved);
      const vids = (m: MemoryDb) => kib(m.readBytesOf("radarTrackedVideos") + m.writtenBytesOf("radarTrackedVideos"));
      out.push(`${what} ${kib(bytesBefore)} → ${kib(bytesAfter)} (−${kib(saved)} ; vidéos relevées ${vids(b.mem)} → ${vids(a.mem)})`);
    }
    // applyAccountRead : 15 114 appels par jour en décembre (1,23 Gio) ; l'économie par appel, entre les deux relevés.
    const lo = gibPerDay(Math.min(...savedPerCall), 15_114);
    const hi = gibPerDay(Math.max(...savedPerCall), 15_114);
    console.log(`[L1 applyAccountRead] ${out.join(" ; ")} ; × 15 114 appels/j : −${lo.toFixed(3)} à −${hi.toFixed(3)} Gio/j`);
  });
});

// ─── L4 : la vidéo la plus récente portée par le compte ─────────────────────────────────────────────────────────

describe("L4 : la vidéo la plus récente, portée par le compte (freeNewest n'est plus relu)", () => {
  const stored = (tables: Record<string, MemoryDoc[]>, accId: string) => tables.radarTracked.find((a) => a._id === accId)!.newest;
  const relu = async (tables: Record<string, MemoryDoc[]>, accId: string) => clone(await run(freeNewest, ctxOf(tables).ctx, { accountId: accId }));

  it("chaque relevé (gratuit, payant, Instagram, compte sans vidéo) pose sur le compte ce que freeNewest relirait", async () => {
    const cases: [string, () => Promise<{ tables: Record<string, MemoryDoc[]>; id: string }>][] = [
      [
        "gratuit",
        async () => {
          const s = accountWorld(51, false);
          await run(applyAccountRead, ctxOf(s.w.tables).ctx, freeReadArgs(s));
          return { tables: s.w.tables, id: s.acc._id };
        },
      ],
      [
        "payant",
        async () => {
          const s = accountWorld(52, false);
          await run(applyAccountRead, ctxOf(s.w.tables).ctx, paidReadArgs(s));
          return { tables: s.w.tables, id: s.acc._id };
        },
      ],
      [
        "vues seules, la plus récente déjà rangée",
        async () => {
          const s = accountWorld(53, false);
          await run(applyAccountRead, ctxOf(s.w.tables).ctx, { ...freeReadArgs(s), videos: [] });
          return { tables: s.w.tables, id: s.acc._id };
        },
      ],
      [
        "Reels en tête (3) : la plus récente vidéo TikTok parmi les 6",
        async () => {
          const s = accountWorld(54, false);
          s.acc.igHandle = "compte1.ig";
          const reels = [1, 2, 3].map((k) => ({ code: `R${k}`, url: `https://www.instagram.com/reel/R${k}/`, publishedAt: NOW - k * HOUR, views: 100, likes: 1, comments: 0 }));
          await run(applyIgRead, ctxOf(s.w.tables).ctx, { accountId: s.acc._id, reels, now: NOW });
          return { tables: s.w.tables, id: s.acc._id };
        },
      ],
      [
        "Reels en tête (6) : aucune",
        async () => {
          const s = accountWorld(55, false);
          s.acc.igHandle = "compte1.ig";
          const reels = [1, 2, 3, 4, 5, 6].map((k) => ({ code: `R${k}`, url: `https://www.instagram.com/reel/R${k}/`, publishedAt: NOW - k * HOUR, views: 100, likes: 1, comments: 0 }));
          await run(applyIgRead, ctxOf(s.w.tables).ctx, { accountId: s.acc._id, reels, now: NOW });
          return { tables: s.w.tables, id: s.acc._id };
        },
      ],
      [
        "compte sans vidéo",
        async () => {
          const s = accountWorld(56, false);
          s.w.tables.radarTrackedVideos = [];
          await run(applyAccountRead, ctxOf(s.w.tables).ctx, { accountId: s.acc._id, videos: [], light: [], now: NOW, profile: { fans: 10, bio: "" }, apps: [] });
          return { tables: s.w.tables, id: s.acc._id };
        },
      ],
    ];
    const seen: unknown[] = [];
    for (const [what, play] of cases) {
      const { tables, id } = await play();
      const want = await relu(tables, id);
      expect(stored(tables, id), what).toEqual(want);
      seen.push(want);
    }
    // Les cas couvrent une vidéo neuve, une vidéo déjà rangée et « aucune ».
    expect(seen.filter((x) => x === null)).toHaveLength(2);
    expect(new Set(seen.map((x) => (x as { videoId: string } | null)?.videoId ?? null))).toEqual(new Set(["7000201", "7000100", null]));
  });

  it("dueAccounts la rend telle quelle, nulle si c'est la vidéo déjà vérifiée (gapChecked), absente si le compte ne la porte pas", async () => {
    const w = world(57);
    const app = realApp(w, 0, NOW, { status: "active" });
    const n = { videoId: "7000300", publishedAt: NOW - DAY };
    const porte = realAccount(w, 1, app._id, NOW, { newest: n });
    const verifiee = realAccount(w, 2, app._id, NOW, { newest: n, gapChecked: "7000300" });
    const autre = realAccount(w, 3, app._id, NOW, { newest: n, gapChecked: "7000299" });
    const aucune = realAccount(w, 4, app._id, NOW, { newest: null });
    const jamais = realAccount(w, 5, app._id, NOW);
    const out = (await run(dueAccounts, ctxOf(w.tables).ctx, { now: NOW, limit: 10 })) as { due: { id: string; newest?: unknown }[] };
    const by = new Map(out.due.map((d) => [d.id, d]));
    expect(by.get(porte._id)?.newest).toEqual(n);
    expect(by.get(verifiee._id)?.newest).toBeNull();
    expect(by.get(autre._id)?.newest).toEqual(n);
    expect(by.get(aucune._id)?.newest).toBeNull();
    expect(by.get(jamais._id)).not.toHaveProperty("newest");
  });

  it("octets : freeNewest (le compte et ses 6 dernières vidéos) n'est plus lu ; le compte dû pèse ~60 octets de plus", async () => {
    const s = accountWorld(58, false);
    const { mem, ctx } = ctxOf(s.w.tables);
    await run(freeNewest, ctx, { accountId: s.acc._id });
    const perCall = mem.readBytes();
    const plus = docBytes({ ...s.acc, newest: { videoId: "7000100", publishedAt: NOW } }) - docBytes(s.acc);
    expect(perCall).toBeGreaterThan(5 * 1024);
    expect(plus).toBeLessThan(80);
    // freeNewest : 0,10 Gio par jour, soit ~ un appel par relevé gratuit. Chaque compte dû lu par dueAccounts (et chaque
    // relecture d'un compte) pèse `plus` octets de plus ; ~15 000 relevés par jour, ~2 lectures du compte chacun.
    const calls = (0.1 * 1024 ** 3) / perCall;
    console.log(
      `[L4 freeNewest] ${kib(perCall)} → 0 par appel (~${Math.round(calls)} appels/j) : −0,10 Gio/j ; compte +${plus} o, ` +
        `~${gibPerDay(plus, 2 * 15_114).toFixed(4)} Gio/j de plus`,
    );
  });
});

// ─── L5 : les apps à ficher, par leurs index ─────────────────────────────────────────────────────────────────────

describe("L5 : ficheWork lit les apps à ficher par leurs index, plus toute la table", () => {
  /** 2 450 apps : fichées, à refaire (sans phrase, vide ou absente, demandées il y a 7 jours ou plus — ou juste moins), jamais demandées, fusionnées. */
  function ficheWorld(seed: number) {
    const w = world(seed);
    const apps = realApps(w, 2_450, NOW);
    const r = w.r;
    for (const a of apps) {
      const x = r();
      // Assez peu pour que le lot de 60 les prenne toutes (borne comprise) : une app oubliée par les index s'y voit.
      if (x < 0.008) delete a.nicheAt, delete a.pitch, delete a.niche;
      else if (x < 0.016) delete a.pitch;
      else if (x < 0.022) a.pitch = "";
      if (r() < 0.02) a.mergedInto = apps[0]._id;
      // Égalités : la même date de demande et de création, départagées par l'ordre de la table.
      if (r() < 0.05) (a.nicheAt === undefined ? null : (a.nicheAt = NOW - 30 * DAY), (a.createdAt = NOW - 40 * DAY));
    }
    // La borne : demandée il y a exactement 7 jours (due), ou une milliseconde de moins (pas due).
    Object.assign(apps[5], { pitch: "", nicheAt: NOW - NICHE_RETRY_MS });
    Object.assign(apps[6], { pitch: undefined, nicheAt: NOW - NICHE_RETRY_MS + 1 });
    delete apps[6].pitch;
    delete apps[5].mergedInto;
    delete apps[6].mergedInto;
    return { w, apps };
  }
  /** Ce que lisait le code d'avant : toute la table, filtrée et triée (radarFiche.ficheWorkCore avant le 14/12). */
  const before = (apps: readonly MemoryDoc[], limit: number) =>
    apps
      .filter((a) => a.mergedInto === undefined)
      .filter((a) => a.nicheAt === undefined || nicheDue(a as never, 0, NOW))
      .sort((a, b) => ((a.nicheAt as number) ?? 0) - ((b.nicheAt as number) ?? 0) || (a.createdAt as number) - (b.createdAt as number))
      .slice(0, 60)
      .filter((a) => nicheDue(a as never, 0, NOW))
      .slice(0, limit)
      .map((a) => a._id);

  for (const seed of [61, 62]) {
    it(`graine ${seed} : le même lot, dans le même ordre ; octets par appel`, async () => {
      const { w, apps } = ficheWorld(seed);
      for (const limit of [20, 60]) {
        const { mem, ctx } = ctxOf(w.tables);
        const out = (await run(ficheWork, ctx, { now: NOW, limit })) as { id: string }[];
        expect(out.map((x) => x.id)).toEqual(before(apps, limit));
        expect(out.length).toBe(limit === 20 ? 20 : before(apps, 1_000).length);
        if (limit === 60) {
          // Toutes les dues y sont : jamais demandées, sans phrase, phrase vide, et la borne des 7 jours (pas une ms de moins).
          expect(out.length).toBeLessThan(60);
          expect(out.map((x) => x.id)).toContain(apps[5]._id);
          expect(out.map((x) => x.id)).not.toContain(apps[6]._id);
          const kinds = apps.filter((a) => out.some((x) => x.id === a._id)).map((a) => (a.nicheAt === undefined ? "jamais" : a.pitch === "" ? "vide" : "absente"));
          expect(new Set(kinds)).toEqual(new Set(["jamais", "vide", "absente"]));
        }
        if (limit !== 20) continue;
        const table = await bytesOf(w.tables, (db) => db.query("radarApps").collect() as Promise<unknown>);
        const idx = await bytesOf(w.tables, async (db) => {
          await (db.query("radarApps").withIndex("by_niche_at", (q: Record<string, (...a: unknown[]) => unknown>) => q.eq("nicheAt", undefined)) as Record<string, () => Promise<unknown>>).collect();
          for (const p of [undefined, ""])
            await (
              db.query("radarApps").withIndex("by_pitch_niche", (q: { eq: (f: string, v: unknown) => { gte: (f: string, v: number) => { lte: (f: string, v: number) => unknown } } }) =>
                q.eq("pitch", p).gte("nicheAt", 0).lte("nicheAt", NOW - NICHE_RETRY_MS),
              ) as Record<string, () => Promise<unknown>>
            ).collect();
        });
        const after = mem.readBytes();
        const bytesBefore = after - idx + table;
        expect(mem.readsOf("radarApps")).toBeLessThan(apps.length * 0.15);
        console.log(`[L5 ficheWork] graine ${seed} : ${kib(bytesBefore)} → ${kib(after)} par appel (×${(after / bytesBefore).toFixed(3)}) ; prod 2,5 Mio × ${Math.round((0.11 * 1024) / 2.5)} appels/j : −${(0.11 * (1 - after / bytesBefore)).toFixed(3)} Gio/j`);
      }
    });
  }
});

// ─── L6 : les apps en pause « périmètre », par leur index ────────────────────────────────────────────────────────

describe("L6 : le périmètre relu ne lit plus toutes les apps en pause", () => {
  it("applyJudgmentsNow : mêmes pauses et reprises ; seules les apps en pause « périmètre » (et celles relues « dehors ») sont lues", async () => {
    const w = world(71);
    const apps = realApps(w, 2_450, NOW);
    w.add("radarSettings", { key: "global", reviewV: REVIEW_VERSION, reviewAt: Object.keys(JUDGE_REVIEW).length, discoveryCursor: 0, updatedAt: NOW });
    // Comme en prod : les apps en pause « périmètre » sont celles relues « dehors » (APP_REVIEW) ; les autres apps en
    // pause le sont pour une autre raison (essai, attente, à la main). Ici, deux apps relues « dehors » sont encore
    // actives (mises en pause), trois en pause « périmètre » ne sont plus relues « dehors » (remises en route), une
    // fusionnée n'est pas touchée.
    const dehors = Object.keys(APP_REVIEW).filter((k) => APP_REVIEW[k] === "dehors");
    for (const a of apps) if (a.pausedReason === "perimetre") a.pausedReason = "attente";
    const active = apps.filter((a) => a.status === "active");
    const paused = apps.filter((a) => a.status === "paused");
    dehors.forEach((slug, i) => Object.assign(i < 2 ? active[i] : paused[i], { slug, rivalOf: [], ...(i < 2 ? {} : { pausedReason: "perimetre" }) }));
    const remises = paused.slice(-3);
    for (const a of remises) a.pausedReason = "perimetre";
    paused.at(-4)!.pausedReason = "perimetre";
    paused.at(-4)!.mergedInto = active[5]._id;
    const perimetre = apps.filter((a) => a.status === "paused" && a.pausedReason === "perimetre");
    const first = ctxOf(w.tables);
    const out = (await run(applyJudgmentsNow, first.ctx, {})) as { perimeter: { paused: string[]; resumed: string[] } };
    expect(out.perimeter.paused).toEqual(dehors.slice(0, 2));
    expect(out.perimeter.resumed.sort()).toEqual(remises.map((a) => a.slug as string).sort());
    // Lues : les apps en pause « périmètre », celles des slugs relus, et la relecture de chaque app touchée.
    expect(first.mem.readsOf("radarApps")).toBeLessThanOrEqual(perimetre.length + 2 * dehors.length + 5);

    // Le passage suivant, le cas courant (tout est appliqué) : avant, il lisait toutes les apps en pause.
    const calm = ctxOf(w.tables);
    const again = (await run(applyJudgmentsNow, calm.ctx, {})) as { perimeter: { paused: string[]; resumed: string[] } };
    expect(again.perimeter).toEqual({ paused: [], resumed: [] });
    expect(calm.mem.writes().filter((x) => x.table === "radarApps")).toEqual([]);
    const old = await bytesOf(w.tables, (db) =>
      (
        db.query("radarApps").withIndex("by_status", (q: { eq: (f: string, v: unknown) => unknown }) => q.eq("status", "paused")) as {
          filter: (f: (q: { eq: (a: unknown, b: unknown) => unknown; field: (f: string) => unknown }) => unknown) => { collect: () => Promise<unknown> };
        }
      )
        .filter((q) => q.eq(q.field("pausedReason"), "perimetre"))
        .collect(),
    );
    const now = await bytesOf(w.tables, (db) =>
      (
        db.query("radarApps").withIndex("by_status_reason", (q: { eq: (f: string, v: unknown) => { eq: (f: string, v: unknown) => unknown } }) =>
          q.eq("status", "paused").eq("pausedReason", "perimetre"),
        ) as { collect: () => Promise<unknown> }
      ).collect(),
    );
    expect(now).toBeLessThan(old * 0.1);
    const after = calm.mem.readBytes();
    const bytesBefore = after - now + old;
    const nPaused = w.tables.radarApps.filter((a) => a.status === "paused").length;
    console.log(
      `[L6 applyJudgmentsNow] ${nPaused} apps en pause dont ${dehors.length} « périmètre » : ${kib(bytesBefore)} → ${kib(after)} par passage (×${(after / bytesBefore).toFixed(3)}) ; ` +
        `prod 0,9 Mio × ${Math.round((0.1 * 1024) / 0.9)} appels/j : −${(0.1 * (1 - after / bytesBefore)).toFixed(3)} Gio/j`,
    );
  });
});

// ─── L8 : le suivi d'office ne relit plus les mentions et sites non triés ───────────────────────────────────────

describe("L8 : le suivi d'office ne relit plus les 100 mentions et 100 sites les plus cités quand aucun n'est trié", () => {
  /** 300 mentions et 250 sites jamais regardés par le suivi d'office, de la taille de la prod ; `triaged` d'entre eux triés. */
  function candidatesWorld(seed: number, triaged: { kind: "mention" | "domain"; rank: number }[]) {
    const w = world(seed);
    const apps = realApps(w, 30, NOW);
    const r = w.r;
    const byKind: Record<string, MemoryDoc[]> = { mention: [], domain: [] };
    for (const [kind, n] of [
      ["mention", 300],
      ["domain", 250],
    ] as const) {
      for (let i = 0; i < n; i++) {
        const authorCount = Math.floor(1 + r() * 50);
        byKind[kind].push(
          w.add("radarAppCandidates", {
            key: kind === "mention" ? `@id${seed}${i}` : `site${i}.example.invalid`,
            kind,
            label: kind === "mention" ? `@marque${i}` : `site${i}.example.invalid`,
            authors: Array.from({ length: Math.min(authorCount, 50) }, (_, k) => `compte${k}`),
            authorCount,
            fromApps: apps.slice(0, 1 + (i % 5)).map((a) => a._id),
            examples: [0, 1, 2].map((k) => ({ handle: `compte${k}`, url: `https://www.tiktok.com/@compte${k}/video/${7_200_000 + i * 3 + k}` })),
            status: "new",
            firstSeenAt: NOW - 20 * DAY,
            lastSeenAt: NOW - DAY,
          }),
        );
      }
    }
    for (const t of triaged) {
      const sorted = [...byKind[t.kind]].sort((a, b) => (b.authorCount as number) - (a.authorCount as number) || b._creationTime - a._creationTime);
      sorted[t.rank].triage = { at: NOW - HOUR, kind: "app", name: `Marque${t.rank}` };
    }
    return w;
  }
  /** Ce que relisait le code d'avant pour les mentions et les sites : les 100 plus citées de chaque. */
  const oldReads = (tables: Record<string, MemoryDoc[]>) =>
    bytesOf(tables, async (db) => {
      for (const kind of ["mention", "domain"])
        await (
          db
            .query("radarAppCandidates")
            .withIndex("by_kind_status_auto", (q: { eq: (f: string, v: unknown) => { eq: (f: string, v: unknown) => { eq: (f: string, v: unknown) => unknown } } }) => q.eq("kind", kind).eq("status", "new").eq("autoAt", undefined)) as {
            order: (d: string) => { take: (n: number) => Promise<unknown> };
          }
        )
          .order("desc")
          .take(100);
    });

  it("aucun trié : rien de lu, rien à juger, le passage n'écrit rien — comme avant ; octets par passage", async () => {
    const w = candidatesWorld(81, []);
    const j = ctxOf(w.tables);
    expect(await run(autoToJudge, j.ctx, {})).toEqual([]);
    expect(j.mem.readsOf("radarAppCandidates")).toBe(0);
    const f = ctxOf(w.tables);
    expect(await run(autoFollow, f.ctx, { now: NOW, verdicts: [] })).toMatchObject({ followed: 0, kept: 0 });
    expect(f.mem.writes()).toEqual([]);
    const old = await oldReads(w.tables);
    // Un passage : autoToJudge puis autoFollow, chacun relisait les 200.
    const perCall = old;
    console.log(
      `[L8 autoFollow] sans trié en attente : ${kib(f.mem.readBytes() + perCall)} → ${kib(f.mem.readBytes())} par appel, autoToJudge ${kib(j.mem.readBytes() + perCall)} → ${kib(j.mem.readBytes())} ; ` +
        `si c'est le cas de tous les passages (non vérifié), ~${Math.round((0.18 * 1024) / 1.3)} passages/j : −${gibPerDay(2 * perCall, Math.round((0.18 * 1024) / 1.3)).toFixed(3)} Gio/j`,
    );
  });

  it("des triés en attente (dans les 100 plus citées ou au-delà) : les mêmes candidates qu'avant, dans le même ordre", async () => {
    const w = candidatesWorld(82, [
      { kind: "mention", rank: 3 },
      { kind: "mention", rank: 40 },
      { kind: "mention", rank: 150 },
      { kind: "domain", rank: 99 },
      { kind: "domain", rank: 100 },
    ]);
    const out = (await run(autoToJudge, ctxOf(w.tables).ctx, {})) as { id: string }[];
    const top = (kind: string) =>
      w.tables.radarAppCandidates
        .filter((c) => c.kind === kind)
        .sort((a, b) => (b.authorCount as number) - (a.authorCount as number) || b._creationTime - a._creationTime)
        .slice(0, 100)
        .filter((c) => c.triage !== undefined);
    expect(out.map((x) => x.id)).toEqual([...top("mention"), ...top("domain")].map((c) => c._id));
    expect(out).toHaveLength(3);
    // Un seul trié, hors des 100 plus citées : il fait relire les 100, qui n'en gardent aucun (comme avant).
    const loin = candidatesWorld(83, [{ kind: "domain", rank: 200 }]);
    expect(await run(autoToJudge, ctxOf(loin.tables).ctx, {})).toEqual([]);
  });
});

// ─── L9a : un format n'est plus récrit quand son résumé ne change pas ─────────────────────────────────────────────

describe("L9a : shareFormat ne récrit plus un format inchangé", () => {
  const HOOK = "pov tu oublies encore ton plan";
  /**
   * Un compte et ses 10 vidéos récentes, au hook et au son partagés : le hook par 5 vidéos d'autres comptes, le son par
   * FORMAT_MAX_MEMBERS + 10 vidéos plus vues (les siennes sont hors des 40 plus vues : son format ne change pas).
   */
  function formatWorld(seed: number) {
    const s = accountWorld(seed, false);
    for (let k = 0; k < FORMAT_MAX_MEMBERS + 10; k++) {
      const acc = realAccount(s.w, 100 + k, s.app._id, NOW);
      realVideo(s.w, acc, `${7_300_000 + k}`, NOW - (k % 12) * DAY, NOW, {
        views: 50_000 + k * 1_000,
        musicId: "5001",
        ...(k < 5 ? { hook: HOOK, hookKey: hookTemplate(HOOK) } : {}),
      });
    }
    return s;
  }

  it("relu sans changement : aucun format écrit ; vues changées : écrit comme avant ; octets écrits par relevé", async () => {
    const s = formatWorld(91);
    const recent = s.videos.slice(0, 10);
    const args = (bump: number) => ({
      accountId: s.acc._id,
      videos: recent.map((x) => scraped(s.acc, x.videoId as string, x.publishedAt as number, (x.views as number) + bump, { hook: HOOK, musicId: "5001", musicTitle: "son tendance" })),
      now: NOW,
      apps: s.apps.map((a) => appLite(a as never)),
    });
    // Un premier relevé range ses vidéos et crée les deux formats.
    await run(applyAccountRead, ctxOf(s.w.tables).ctx, args(0));
    const hook = s.w.tables.radarFormats.find((f) => f.kind === "hook")!;
    const sound = s.w.tables.radarFormats.find((f) => f.kind === "sound")!;
    expect((hook.members as unknown[]).length).toBe(15);
    expect((sound.members as unknown[]).length).toBe(FORMAT_MAX_MEMBERS);
    expect((sound.members as { accountId: string }[]).some((m) => m.accountId === s.acc._id)).toBe(false);
    // Les clés d'un document relu ne sont pas forcément dans l'ordre où elles ont été écrites.
    hook.members = (hook.members as Record<string, unknown>[]).map((m) => Object.fromEntries(Object.entries(m).reverse()));
    const snapshot = clone(s.w.tables.radarFormats);

    const same = ctxOf(s.w.tables);
    await run(applyAccountRead, same.ctx, args(0));
    expect(same.mem.writes().filter((x) => x.table === "radarFormats")).toEqual([]);
    expect(clone(s.w.tables.radarFormats)).toEqual(snapshot);

    const moved = ctxOf(s.w.tables);
    await run(applyAccountRead, moved.ctx, args(7));
    // Le format du hook (ses membres) change à chaque vidéo ; celui du son, non : ses vidéos restent hors des 40 plus vues.
    expect(moved.mem.writes().filter((x) => x.table === "radarFormats").map((x) => x.id)).toEqual(recent.map(() => hook._id));
    const m0 = (s.w.tables.radarFormats.find((f) => f._id === hook._id)!.members as { videoId: string; views: number }[]).find((m) => m.videoId === recent[0].videoId);
    expect(m0?.views).toBe((recent[0].views as number) + 7);

    // Octets écrits dans radarFormats par le relevé inchangé : avant, chaque vidéo récrivait ses deux formats.
    const perVideo = docBytes(hook) + docBytes(sound);
    console.log(
      `[L9a shareFormat] relevé de 10 vidéos inchangées : ${kib(recent.length * perVideo)} écrits → 0 ; vues changées : le son (${kib(docBytes(sound))}, ${FORMAT_MAX_MEMBERS} membres plus vus) n'est plus récrit, ` +
        `${kib(recent.length * docBytes(sound))} de moins ; part des relevés concernés en prod : non mesurée`,
    );
  });
});

export { MIB };
