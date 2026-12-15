/**
 * LE MIROIR DES MOTIFS DES APPS (radarAppRules, 14/12/2026, facture Convex). Les relevés de comptes lisaient les
 * motifs de TOUTES les apps à chaque passage (`appRules`, 149 fois par jour, 2,3 Mo par appel, 0,34 Gio par jour) en
 * relisant radarApps entière : fiche, réseau, recherches, hashtags… pour n'en garder que ~20 %. Le miroir n'a que ce
 * qu'ils lisent : une ligne par app (convex/radar/radarAppRulesSync, `ruleRowOf`).
 *
 * Tenu à jour par chaque mutation du Radar (convex/radar/functions.ts, `withAppMirror`), et RÉCONCILIÉ chaque jour
 * (`reconcile`, ci-dessous) : chaque app relue, sa ligne refaite si elle diffère, les lignes sans app effacées ; le
 * nombre de lignes corrigées est rangé (radarSettings.appRulesFixed) — hors du premier remplissage, il doit rester à 0.
 * Ses lecteurs ne le lisent qu'une fois déclaré complet (radarSettings.appRulesReady, posé à la fin de la première
 * réconciliation) ; avant, ils relisent radarApps comme avant.
 */
import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { internalMutation } from "./functions";
import { MIRROR_VERSION, mirrorReady, notePlaces, otherPlaceOf, placeOf, ruleRowOf, setPlaces, upsertRow } from "./radarAppRulesSync";
import type { AppLite } from "./radarSignals";

export { MIRROR_VERSION, mirrorReady };

/** Les lignes, dans l'ordre de leurs apps (création ; la première citée l'emporte, cf radarNetworkMath.findApp). */
export const byAppOrder = (a: Doc<"radarAppRules">, b: Doc<"radarAppRules">) => a.appAt - b.appAt || (a.appId < b.appId ? -1 : a.appId > b.appId ? 1 : 0);

/** Une ligne, telle que `appLite` rend son app. */
export const liteOfRow = (r: Doc<"radarAppRules">): AppLite => ({
  _id: r.appId,
  status: r.status,
  name: r.name,
  rivalOf: r.rivalOf,
  strong: r.strong,
  weak: r.weak,
  context: r.context,
  ...(r.not ? { not: r.not } : {}),
});

/** Une app, telle que `appLite` la rend (radarSignals), par sa ligne : ce module n'importe rien de radarSignals. */
export const liteOfApp = (a: Doc<"radarApps">): AppLite => liteOfRow(ruleRowOf(a) as Doc<"radarAppRules">);

/**
 * Les motifs de toutes les apps (ou des actives), lus dans le miroir : ce que rendait `appRules` en relisant radarApps.
 * Les actives par leur index (15/12/2026) : ~1 300 lignes sur ~2 500.
 */
export async function rulesFromMirror(ctx: QueryCtx, active?: boolean): Promise<AppLite[]> {
  const rows = active
    ? await ctx.db.query("radarAppRules").withIndex("by_status", (q) => q.eq("status", "active")).collect()
    : await ctx.db.query("radarAppRules").collect();
  return rows.sort(byAppOrder).map(liteOfRow);
}

/**
 * Les motifs des apps (toutes, ou les actives), dans l'ordre de leur création : lus dans le miroir dès qu'il est
 * complet, sinon dans radarApps comme avant (radarNetworks.appRules fait de même). Pour les lecteurs qui n'ont besoin
 * que des motifs, du nom, du statut et des projets concurrents d'une app (radarSources.dueTranscripts,
 * radarNaming.applyNamed, 15/12/2026).
 */
export async function appRulesOf(ctx: QueryCtx, active?: boolean): Promise<AppLite[]> {
  if (await mirrorReady(ctx.db)) return rulesFromMirror(ctx, active);
  const apps = active
    ? await ctx.db.query("radarApps").withIndex("by_status", (q) => q.eq("status", "active")).collect()
    : await ctx.db.query("radarApps").collect();
  return apps.map(liteOfApp);
}

/**
 * Les motifs (`strong`) des apps qui ne sont pas des doublons fondus, dans l'ordre de leur création : ce que le
 * contrôle des classements compare aux apps à contrôler (radarStore.dueStoreApps). Dans le miroir dès qu'une
 * réconciliation de sa version 2 est passée (il porte alors `merged`), sinon dans radarApps comme avant.
 */
export async function unmergedStrong(ctx: QueryCtx): Promise<{ strong: string[] }[]> {
  if (await mirrorReady(ctx.db, 2)) {
    const rows = (await ctx.db.query("radarAppRules").collect()).filter((r) => r.merged !== true).sort(byAppOrder);
    return rows.map((r) => ({ strong: r.strong }));
  }
  return (await ctx.db.query("radarApps").collect()).filter((a) => a.mergedInto === undefined).map((a) => ({ strong: a.strong }));
}

/**
 * Les lignes des apps qui ont des comptes, ou pas encore de compteur (radarSignals.trackedCounts) : ses deux plages
 * d'index, chacune dans l'ordre de ses apps comme sur radarApps (les compteurs absents sont posés dans cet ordre).
 */
export async function countedRows(ctx: QueryCtx): Promise<Doc<"radarAppRules">[]> {
  const none = await ctx.db.query("radarAppRules").withIndex("by_tracked_count", (q) => q.eq("trackedCount", undefined)).collect();
  const some = await ctx.db.query("radarAppRules").withIndex("by_tracked_count", (q) => q.gt("trackedCount", 0)).collect();
  return [...none.sort(byAppOrder), ...some.sort((a, b) => (a.trackedCount ?? 0) - (b.trackedCount ?? 0) || byAppOrder(a, b))];
}

// ─── La réconciliation (chaque jour, et à lancer une fois après le déploiement) ─

/** Apps relues par appel, puis lignes. */
const RECONCILE_APPS = 100;
const RECONCILE_ROWS = 200;

/**
 * `v` : la version des lignes que ce parcours tient de bout en bout (MIRROR_VERSION s'il a commencé sous ce code). Un
 * parcours commencé sous le code d'avant (déployé en route) n'en a pas : il finit en version 1, sans déclarer `merged`
 * tenu pour les apps qu'il a vues avant le déploiement.
 */
type Step = { phase: "apps" | "rows" | "done"; cursor: string | null; fixed: number; startedAt: number; v?: number };

/**
 * Un pas de la réconciliation : une page d'apps (chaque ligne refaite si elle diffère), puis une page de lignes (celles
 * dont l'app n'est plus, effacées), la suite planifiée tout de suite. À la fin, dans la même transaction : les apps
 * créées pendant le parcours, puis le miroir déclaré complet. Idempotente : relancée, elle ne réécrit que ce qui
 * diffère. Rend le pas suivant (`done` : fini).
 */
export async function reconcileStep(ctx: MutationCtx, step: Step): Promise<Step> {
  const db = ctx.db;
  if (step.phase === "apps") {
    const page = await db.query("radarApps").paginate({ cursor: step.cursor, numItems: RECONCILE_APPS });
    let fixed = step.fixed;
    for (const app of page.page) fixed += await upsertRow(db, app._id, app);
    return page.isDone ? { ...step, phase: "rows", cursor: null, fixed } : { ...step, cursor: page.continueCursor, fixed };
  }
  if (step.phase === "rows") {
    const page = await db.query("radarAppRules").paginate({ cursor: step.cursor, numItems: RECONCILE_ROWS });
    let fixed = step.fixed;
    for (const row of page.page) {
      if (await db.get(row.appId)) continue;
      await db.delete(row._id);
      await notePlaces(db, row, null);
      fixed++;
    }
    if (!page.isDone) return { ...step, cursor: page.continueCursor, fixed };
    // Les apps créées depuis le début du parcours (avant que le miroir soit complet, leur création ne l'écrit pas).
    const late = await db.query("radarApps").withIndex("by_creation_time", (q) => q.gte("_creationTime", step.startedAt)).collect();
    for (const app of late) fixed += await upsertRow(db, app._id, app);
    const s = await db.query("radarSettings").withIndex("by_key", (q) => q.eq("key", "global")).first();
    if (s) await db.patch(s._id, { appRulesReady: true, appRulesCheckedAt: Date.now(), appRulesFixed: fixed, appRulesV: step.v ?? 1 });
    // Le compte des places refait sur les lignes, dans cette transaction (une fois par jour, ~0,4 Mo) : son écart avec
    // le compte tenu ligne à ligne est rangé (radarPlaces.fixed), il doit rester à 0.
    if (s) {
      const rows = await countedRows(ctx);
      await setPlaces(db, rows.reduce((n, r) => n + placeOf(r), 0), rows.reduce((n, r) => n + otherPlaceOf(r), 0), Date.now());
    }
    return { ...step, phase: "done", cursor: null, fixed };
  }
  return step;
}

/**
 * La réconciliation, de bout en bout (chaque jour, convex/crons.ts ; une fois à la main après le déploiement, pour
 * remplir le miroir : `npx convex run radar/radarAppRules:reconcile '{}'`). Sans réglages du Radar (base vide), rien.
 */
export const reconcile = internalMutation({
  args: {
    phase: v.optional(v.union(v.literal("apps"), v.literal("rows"))),
    cursor: v.optional(v.union(v.string(), v.null())),
    fixed: v.optional(v.number()),
    startedAt: v.optional(v.number()),
    v: v.optional(v.number()),
  },
  handler: async (ctx, a): Promise<{ phase: Step["phase"]; fixed: number }> => {
    // Un parcours neuf (sans `phase`) tient la version de ce code ; une suite sans `v` vient d'un parcours d'avant.
    const step: Step = { phase: a.phase ?? "apps", cursor: a.cursor ?? null, fixed: a.fixed ?? 0, startedAt: a.startedAt ?? Date.now(), v: a.v ?? (a.phase === undefined ? MIRROR_VERSION : 1) };
    const next = await reconcileStep(ctx, step);
    if (next.phase !== "done") await ctx.scheduler.runAfter(0, internal.radar.radarAppRules.reconcile, { phase: next.phase, cursor: next.cursor, fixed: next.fixed, startedAt: next.startedAt, v: next.v });
    return { phase: next.phase, fixed: next.fixed };
  },
});
