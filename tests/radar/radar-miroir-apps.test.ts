import fs from "node:fs";
import path from "node:path";
import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withAppMirror } from "../../convex/radar/functions";
import { reconcile, reconcileStep } from "../../convex/radar/radarAppRules";
import { ruleRowOf } from "../../convex/radar/radarAppRulesSync";
import { e2eAppliedBefore } from "../../convex/radar/radarJudge";
import { appRules, refreshAppNets } from "../../convex/radar/radarNetworks";
import { appLite, trackedCounts } from "../../convex/radar/radarSignals";
import { memoryDb, type MemoryDb, type MemoryDoc } from "./convex-memory-db";
import { DAY, gibPerDay, realAccount, realApps, world, type World } from "./monde-facture";

/**
 * LEVIER L3 DE LA FACTURE CONVEX (14/12/2026) : le MIROIR des motifs des apps (radarAppRules). `appRules` relisait
 * toute la table radarApps à chaque passage de relevés (149 fois par jour, 2,3 Mio par appel, 0,34 Gio par jour) pour
 * n'en garder que les motifs ; le compteur des places (`trackedCounts`) relisait ~800 apps entières à chaque compte
 * rattaché. Le miroir n'a que ce qu'ils lisent.
 *
 * Ce qu'on prouve ici :
 *  1. AUCUN ÉCRIVAIN OUBLIÉ : toutes les mutations de convex/radar passent par le constructeur qui tient le miroir
 *     (convex/radar/functions.ts), et chaque forme d'écriture d'une app y est reportée ;
 *  2. la réconciliation remplit le miroir, le répare (ligne fausse, en trop, en double, manquante) et ne réécrit rien
 *     quand il est juste ;
 *  3. `appRules` et `trackedCounts` rendent EXACTEMENT ce qu'ils rendaient en relisant radarApps, pour bien moins
 *     d'octets (mesurés sur un monde à la taille de la prod, tests/radar/monde-facture.ts).
 */

const ROOT = path.join(__dirname, "../..");
const NOW = Date.parse("2026-12-14T12:00:00Z");
const APPS = 2_450;

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const run = (f: unknown, ctx: unknown, args: unknown) => (f as Handler)._handler(ctx, args);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
});

function ctxOf(tables: Record<string, MemoryDoc[]>, clock = false) {
  const mem = memoryDb(tables, { limit: null, clock });
  const scheduled: { fn: string; args: unknown }[] = [];
  const ctx = { db: mem.db, scheduler: { runAfter: async (_ms: number, ref: unknown, args: unknown) => void scheduled.push({ fn: getFunctionName(ref as never), args }) } };
  return { mem, ctx, scheduled };
}

/** Le miroir tel qu'il devrait être (une ligne par app, dans l'ordre des apps) et tel qu'il est. */
function mirrorState(tables: Record<string, MemoryDoc[]>) {
  const want = (tables.radarApps ?? []).map((a) => ruleRowOf(a as never)).sort((x, y) => x.appAt - y.appAt);
  const got = (tables.radarAppRules ?? [])
    .map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== "_id" && k !== "_creationTime")))
    .sort((x, y) => (x.appAt as number) - (y.appAt as number));
  return { want: JSON.parse(JSON.stringify(want)) as unknown, got: JSON.parse(JSON.stringify(got)) as unknown };
}

/** Un monde à la taille de la prod, réglages du Radar compris. */
function prodWorld(seed = 3): World {
  const w = world(seed);
  realApps(w, APPS, NOW);
  w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
  return w;
}

/** La réconciliation jouée jusqu'au bout. */
async function reconcileAll(ctx: { db: unknown }): Promise<number> {
  let step = { phase: "apps" as "apps" | "rows" | "done", cursor: null as string | null, fixed: 0, startedAt: NOW };
  const c = withAppMirror(ctx as never) as never;
  while (step.phase !== "done") step = await reconcileStep(c, step);
  return step.fixed;
}

// ─── 1. Aucun écrivain oublié ──────────────────────────────────────────────────

describe("miroir des apps : aucun écrivain oublié", () => {
  const files = (dir: string): string[] =>
    fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "_generated" ? [] : files(`${dir}/${e.name}`)) : e.name.endsWith(".ts") ? [`${dir}/${e.name}`] : []));
  const rawBuilder = /import\s*\{[^}]*\b(internalMutation|mutation)\b[^}]*\}\s*from\s*"(\.\.\/|\.\/)+_generated\/server"/s;

  it("dans convex/radar, aucune mutation n'est construite sans le miroir (seul functions.ts importe le constructeur de Convex)", () => {
    const raw = files("convex/radar").filter((f) => !f.endsWith("/functions.ts") && rawBuilder.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
    expect(raw).toEqual([]);
  });

  it("hors de convex/radar, une mutation qui touche radarApps est relue et listée ici (kitQueue : lit les apps, n'en écrit aucune)", () => {
    const touching = files("convex")
      .filter((f) => !f.startsWith("convex/radar/"))
      .filter((f) => {
        const src = fs.readFileSync(path.join(ROOT, f), "utf8");
        return rawBuilder.test(src) && src.includes("radarApps");
      });
    expect(touching).toEqual(["convex/kitQueue.ts"]);
    const kit = fs.readFileSync(path.join(ROOT, "convex/kitQueue.ts"), "utf8");
    expect(kit).not.toMatch(/insert\("radarApps"|\.patch\(app\b|\.replace\(app\b|\.delete\(app\b/);
  });

  it("chaque forme d'écriture d'une app (insert, patch à 2 et 3 arguments, replace, delete) est reportée dans la même mutation", async () => {
    const w = world(11);
    const apps = realApps(w, 30, NOW);
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    const { mem, ctx } = ctxOf(w.tables);
    await reconcileAll(ctx);
    expect(mirrorState(w.tables).got).toEqual(mirrorState(w.tables).want);
    const db = withAppMirror(ctx as never).db as unknown as {
      insert: (t: string, v: Record<string, unknown>) => Promise<string>;
      patch: (...a: unknown[]) => Promise<void>;
      replace: (id: string, v: Record<string, unknown>) => Promise<void>;
      delete: (id: string) => Promise<void>;
    };
    const steps: [string, () => Promise<unknown>][] = [
      ["statut", () => db.patch(apps[0]._id, { status: "paused", pausedReason: "perimetre" })],
      ["motifs, forme à 3 arguments", () => db.patch("radarApps", apps[1]._id, { strong: ["neuf"], not: ["pas neuf"] })],
      ["motif retiré", () => db.patch(apps[1]._id, { not: undefined })],
      ["compteur", () => db.patch(apps[2]._id, { trackedCount: 41 })],
      ["compteur retiré", () => db.patch(apps[2]._id, { trackedCount: undefined })],
      ["réseau : hors sujet", () => db.patch(apps[3]._id, { net: { accounts: 9, active: 2, offTopic: 7, posts7d: 0, at: NOW } })],
      ["réseau sans hors sujet", () => db.patch(apps[3]._id, { net: { accounts: 9, active: 9, posts7d: 0, at: NOW } })],
      ["création", () => db.insert("radarApps", { slug: "neuve", name: "Neuve", rivalOf: [], strong: ["neuve"], weak: [], context: [], searches: [], status: "active", source: "manual", createdAt: NOW })],
      ["remplacement", () => db.replace(apps[4]._id, { ...Object.fromEntries(Object.entries(apps[4]).filter(([k]) => !k.startsWith("_"))), name: "Renommée", rivalOf: ["projet-b"] })],
      ["effacement", () => db.delete(apps[5]._id)],
    ];
    for (const [what, write] of steps) {
      await write();
      const s = mirrorState(w.tables);
      expect(s.got, what).toEqual(s.want);
    }
    // Un patch qui ne touche aucun champ recopié ne lit même pas le miroir.
    mem.resetReads();
    await db.patch(apps[6]._id, { networkSearchedAt: NOW, tagCounts: [] });
    expect(mem.readsOf("radarAppRules")).toBe(0);
  });

  it("les mutations du Radar elles-mêmes tiennent le miroir (internalMutation, e2eMutation)", async () => {
    const w = world(12);
    const apps = realApps(w, 20, NOW);
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    // Trois comptes « hors sujet » sous la première app : son résumé de réseau change, et ses comptes hors sujet avec lui.
    for (let i = 0; i < 3; i++) realAccount(w, i, apps[0]._id, NOW, { status: "paused", pausedReason: "offTopic" });
    const { ctx } = ctxOf(w.tables);
    await reconcileAll(ctx);
    await run(refreshAppNets, ctx, {});
    await run(e2eAppliedBefore, ctx, { pausedApp: apps[7].slug });
    expect((w.tables.radarApps.find((a) => a._id === apps[0]._id)?.net as { offTopic?: number }).offTopic).toBe(3);
    expect(w.tables.radarApps.find((a) => a._id === apps[7]._id)?.status).toBe("paused");
    const s = mirrorState(w.tables);
    expect(s.got).toEqual(s.want);
  });
});

// ─── 2. La réconciliation ─────────────────────────────────────────────────────

describe("miroir des apps : la réconciliation", () => {
  it("remplit le miroir vide, le déclare complet, et repasse sans rien écrire", { timeout: 60_000 }, async () => {
    const w = prodWorld();
    const { mem, ctx } = ctxOf(w.tables);
    const fixed = await reconcileAll(ctx);
    expect(fixed).toBe(APPS);
    const s = mirrorState(w.tables);
    expect(s.got).toEqual(s.want);
    expect(w.tables.radarSettings[0].appRulesReady).toBe(true);
    const before = mem.writes().length;
    expect(await reconcileAll(ctx)).toBe(0);
    // Seuls les réglages (fin de la réconciliation) sont réécrits.
    expect(mem.writes().slice(before).map((x) => x.table)).toEqual(["radarSettings"]);
  });

  it("répare une ligne fausse, en trop, en double ou manquante, et compte chaque correction", { timeout: 60_000 }, async () => {
    const w = prodWorld(4);
    const { ctx } = ctxOf(w.tables);
    await reconcileAll(ctx);
    const rows = w.tables.radarAppRules;
    // Fausse (un écrivain hors du Radar), en double, manquante, sans app.
    rows[0].strong = ["faux"];
    w.add("radarAppRules", { ...Object.fromEntries(Object.entries(rows[1]).filter(([k]) => !k.startsWith("_"))) });
    rows.splice(2, 1);
    w.add("radarAppRules", { ...Object.fromEntries(Object.entries(rows[3]).filter(([k]) => !k.startsWith("_"))), appId: "radarApps_disparue" });
    // Les réglages gardent la dernière réconciliation : 4 corrections.
    const { ctx: ctx2 } = ctxOf(w.tables);
    expect(await reconcileAll(ctx2)).toBe(4);
    const s = mirrorState(w.tables);
    expect(s.got).toEqual(s.want);
    expect(w.tables.radarSettings[0].appRulesFixed).toBe(4);
  });

  it("la tâche s'enchaîne d'elle-même jusqu'au bout, et prend les apps créées pendant son parcours", async () => {
    const w = world(5);
    realApps(w, 250, NOW);
    w.add("radarSettings", { key: "global", discoveryCursor: 0, updatedAt: NOW });
    // Le monde existe avant la réconciliation ; ce qui est créé ensuite est daté de l'heure (`clock`).
    for (const docs of Object.values(w.tables)) for (const d of docs) d._creationTime += NOW - 1_000_000;
    const { mem, ctx, scheduled } = ctxOf(w.tables, true);
    const raw = mem.db as { insert: (t: string, v: Record<string, unknown>) => Promise<string> };
    let args: Record<string, unknown> = {};
    for (let i = 0; i < 20; i++) {
      const r = (await run(reconcile, ctx, args)) as { phase: string };
      // Des apps créées entre deux pas (pendant les apps, puis pendant les lignes), par la base brute : le miroir n'est
      // pas encore complet, leur création ne l'écrit pas.
      if (i === 0 || i === 3) {
        vi.setSystemTime(NOW + i + 1);
        await raw.insert("radarApps", { slug: `tard${i}`, name: `Tard${i}`, rivalOf: [], strong: [`tard${i}`], weak: [], context: [], searches: [], status: "active", source: "manual", createdAt: NOW });
      }
      if (r.phase === "done") break;
      const next = scheduled.at(-1)!;
      expect(next.fn).toBe("radar/radarAppRules:reconcile");
      args = next.args as Record<string, unknown>;
    }
    expect(w.tables.radarSettings[0].appRulesReady).toBe(true);
    expect(w.tables.radarApps.length).toBe(252);
    const s = mirrorState(w.tables);
    expect(s.got).toEqual(s.want);
  });
});

// ─── 3. Les lecteurs : même sortie, moins d'octets ──────────────────────────────

/**
 * Les lignes du miroir dans un autre ordre que celui des apps, comme après des réparations (une ligne effacée puis
 * recréée passe à la fin) : leurs lecteurs les rangent dans l'ordre des apps.
 */
function shuffleRows(tables: Record<string, MemoryDoc[]>) {
  const rows = tables.radarAppRules;
  const times = rows.map((r) => r._creationTime).reverse();
  rows.forEach((r, i) => (r._creationTime = times[i]));
}

async function measure<T>(tables: Record<string, MemoryDoc[]>, f: (ctx: { db: unknown; scheduler: unknown }, mem: MemoryDb) => Promise<T>) {
  const { mem, ctx } = ctxOf(tables);
  const out = await f(ctx, mem);
  return { out: JSON.parse(JSON.stringify(out)) as unknown, bytes: mem.readBytes(), appsRead: mem.readsOf("radarApps"), mem };
}

describe("miroir des apps : appRules et trackedCounts (L3)", () => {
  it("appRules : la même liste (ordre de création, toutes ou les actives), ~4 fois moins d'octets", { timeout: 60_000 }, async () => {
    const w = prodWorld(6);
    const before = await measure(w.tables, (ctx) => run(appRules, ctx, {}));
    const beforeActive = await measure(w.tables, (ctx) => run(appRules, ctx, { active: true }));
    // Le code d'avant relisait toute la table ; c'est ce que rend encore un miroir pas déclaré complet.
    expect(before.out).toEqual(JSON.parse(JSON.stringify(w.tables.radarApps.map((a) => appLite(a as never)))));
    expect(before.appsRead).toBe(APPS);
    await reconcileAll(ctxOf(w.tables).ctx);
    shuffleRows(w.tables);
    const after = await measure(w.tables, (ctx) => run(appRules, ctx, {}));
    const afterActive = await measure(w.tables, (ctx) => run(appRules, ctx, { active: true }));
    expect(after.out).toEqual(before.out);
    expect(afterActive.out).toEqual(beforeActive.out);
    expect(after.appsRead).toBe(0);
    expect(after.bytes).toBeLessThan(before.bytes * 0.3);
    const prodPerCall = 2.3 * 2 ** 20;
    console.log(
      `[L3 appRules] ${APPS} apps : ${(before.bytes / 2 ** 20).toFixed(2)} Mio → ${(after.bytes / 2 ** 20).toFixed(2)} Mio par appel (×${(after.bytes / before.bytes).toFixed(3)}) ; ` +
        `prod 2,3 Mio × 149 appels/j : −${gibPerDay(prodPerCall * (1 - after.bytes / before.bytes), 149).toFixed(3)} Gio/j`,
    );
  });

  it("trackedCounts : les mêmes places, le même compteur posé aux apps qui n'en ont pas, moins d'octets", { timeout: 60_000 }, async () => {
    const w = prodWorld(8);
    // Des comptes sous les apps sans compteur : il est compté puis posé.
    const sans = w.tables.radarApps.filter((a) => a.trackedCount === undefined).slice(0, 5);
    sans.forEach((a, i) => realAccount(w, i, a._id, NOW));
    const snapshot = JSON.stringify(w.tables);
    const counts = (c: Awaited<ReturnType<typeof trackedCounts>>) => ({ ...c, byApp: [...c.byApp].sort(), rows: [...c.rows].sort() });
    const before = await measure(w.tables, async (ctx) => counts(await trackedCounts(withAppMirror(ctx as never) as never)));
    const beforeWrites = before.mem.writes();
    // Le même monde, miroir rempli.
    const w2 = JSON.parse(snapshot) as Record<string, MemoryDoc[]>;
    await reconcileAll(ctxOf(w2).ctx);
    shuffleRows(w2);
    // Le calcul complet sur les lignes du miroir : la réconciliation a posé le compte des places (radarPlaces), retiré
    // ici. Le compte des places a ses preuves à lui (tests/radar/radar-recherches-bornees.test.ts).
    delete w2.radarPlaces;
    const after = await measure(w2, async (ctx) => counts(await trackedCounts(withAppMirror(ctx as never) as never)));
    expect(after.out).toEqual(before.out);
    // Les mêmes compteurs posés, dans le même ordre (les lignes du miroir suivent).
    expect(after.mem.writes().filter((x) => x.table === "radarApps")).toEqual(beforeWrites.filter((x) => x.table === "radarApps"));
    expect(mirrorState(w2).got).toEqual(mirrorState(w2).want);
    expect(after.appsRead).toBe(0);
    expect(after.bytes).toBeLessThan(before.bytes * 0.4);
    console.log(`[L3 trackedCounts] ${(before.bytes / 2 ** 10).toFixed(0)} Kio → ${(after.bytes / 2 ** 10).toFixed(0)} Kio par appel (×${(after.bytes / before.bytes).toFixed(3)})`);
  });
});

export { DAY };
