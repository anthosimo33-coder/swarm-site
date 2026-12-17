/**
 * LE SUIVI D'OFFICE D'AVANT, FIGÉ (17/12/2026, facture Convex) : `autoFollowCore` (convex/radar/radarAuto.ts) tel qu'il
 * était sur main avant le miroir (00408c3, #148), recopié tel quel, pour le test côte à côte
 * (tests/radar/radar-suivi-miroir.test.ts). Il relisait toute la table radarApps (~1,1 Ko l'app) à la première app
 * repérée à regarder. Rien ici ne tourne en production ; ne pas le corriger : il sert de référence.
 */
import { ConvexError } from "convex/values";
import type { Doc } from "../../convex/_generated/dataModel";
import type { MutationCtx } from "../../convex/_generated/server";
import { ERR } from "../../convex/radar/errorCodes";
import { pickCandidates, TRIAL_NOTE } from "../../convex/radar/radarAuto";
import { AUTO_COMMON_NOTE, autoPlan, listFallback, listPatterns, listSearches, shadowNot, storeTwin, storeTwinKey, triageSearches } from "../../convex/radar/radarAutoMath";
import { adoptStoreTwin, followCandidateCore } from "../../convex/radar/radarNetworks";
import type { TrackedCounter } from "../../convex/radar/radarSignals";
import { alreadyFollowed } from "../../convex/radar/radarStoreMath";

const AUTO_MAX_FOLLOWS = 40;
type AutoRun = { followed: number; kept: number; attached: number };

export async function oldAutoFollowCore(ctx: MutationCtx, now: number, verdicts: ReadonlyMap<string, boolean>, only?: (key: string) => boolean): Promise<AutoRun> {
  let followed = 0;
  let kept = 0;
  let attached = 0;
  // Les apps suivies et le compteur des comptes, lus UNE fois pour tout le passage (cf radarNetworks.CreateOpts) — et
  // seulement à la première app repérée qui en a besoin (20/11/2026, facture Convex) : une app des classements qui peut
  // être une app suivie (radarAutoMath.storeTwinKey), ou une app qui n'est pas écartée d'emblée. Un passage sans rien à
  // regarder (file vide, ou que des « preuve insuffisante » hors classements) relisait les ~2 200 apps (1,96 Mo, 144
  // passages par jour) pour rien. Avant cette première lecture, le passage n'écrit que dans radarAppCandidates : elle
  // voit la table telle qu'au début du passage, comme avant (tests/radar/radar-lectures-leviers.test.ts).
  let shared: { followed: Doc<"radarApps">[]; counter: TrackedCounter } | null = null;
  const load = async () => ({ followed: (await ctx.db.query("radarApps").collect()).filter((a) => a.mergedInto === undefined), counter: {} });
  for (const c of await pickCandidates(ctx, only)) {
    if (followed >= AUTO_MAX_FOLLOWS) break;
    // Une app des classements qui EST une app déjà suivie (même nom, son hashtag dans les recherches) : ses comptes
    // prouvés la rejoignent, sans créer d'app ni lancer de recherche, quel que soit le garde qui l'aurait laissée
    // proposée (nom courant, preuve insuffisante, motif déjà pris : il porte sur une app à créer, cf radarAutoMath.storeTwin).
    // Sans hashtag ou sans nom, storeTwin ne rend rien quelles que soient les apps : elles ne sont pas lues pour elle.
    if (storeTwinKey(c)) {
      shared ??= await load();
      const twin = storeTwin(c, shared.followed);
      if (twin) {
        attached += await adoptStoreTwin(ctx, c, twin, now, shared.counter);
        await ctx.db.patch(c._id, { autoAt: now, autoNote: `même app que ${twin.name} : ses comptes l'ont rejointe` });
        continue;
      }
    }
    const plan = autoPlan(c);
    if ("skip" in plan) {
      await ctx.db.patch(c._id, { autoAt: now, autoNote: plan.skip });
      kept++;
      continue;
    }
    shared ??= await load();
    const apps = shared.followed;
    // Déjà suivie sous ce motif (liste de départ, ou suivie à l'écran entre-temps) : plus à proposer.
    if (alreadyFollowed(plan.patterns, apps)) {
      await ctx.db.patch(c._id, { status: "followed", autoAt: now, autoNote: "déjà suivie" });
      continue;
    }
    const common = verdicts.get(c._id);
    if (common === undefined) continue;
    // Une app d'une liste au nom courant (Simple, Glow) : sous « nomapp », sans les tournures qui le contiennent.
    const fallback = c.kind === "liste" && (common || listPatterns(c.label).length === 0) ? listFallback(c.label) : null;
    if (common && !fallback) {
      await ctx.db.patch(c._id, { autoAt: now, autoNote: AUTO_COMMON_NOTE });
      kept++;
      continue;
    }
    // Une app d'une liste dont le motif est dans celui d'une app suivie (« shelfapp » dans « bookshelfapp ») : elle
    // retire le nom et les motifs de l'autre avant de chercher (cf radarAutoMath.shadowNot) ; sinon, à la main.
    const unshadow = c.kind === "liste" ? (shadowNot(fallback ? fallback.patterns : plan.patterns, apps) ?? []) : [];
    try {
      // Une mention ou un site trié : le nom du produit dit par l'IA, ses motifs marqués (@, #), ses propres recherches.
      const r = c.triage
        ? await followCandidateCore(ctx, c, c.triage.name, [], plan.patterns, now, true, { ...shared, marks: true, searches: triageSearches(c, c.triage.name) })
        : fallback
          ? await followCandidateCore(ctx, c, c.label, [], fallback.patterns, now, true, { ...shared, searches: fallback.searches, not: [...fallback.not, ...unshadow] })
          : c.kind === "liste"
            ? await followCandidateCore(ctx, c, c.label, [], plan.patterns, now, true, { ...shared, searches: listSearches(c.label), ...(unshadow.length ? { not: unshadow } : {}) })
            : await followCandidateCore(ctx, c, c.label, [], plan.patterns, now, true, shared);
      // La nouvelle app compte pour les suivantes du passage (motif déjà pris, déjà suivie).
      const created = await ctx.db.get(r.appId);
      if (created) apps.push(created);
      if (plan.trial) await ctx.db.patch(r.appId, { trialSince: now });
      await ctx.db.patch(c._id, { autoAt: now, autoNote: plan.trial ? (fallback ? `${TRIAL_NOTE} (nom courant : sous « ${fallback.patterns[0]} »)` : TRIAL_NOTE) : "suivie d'office" });
      followed++;
      attached += r.attached;
    } catch (e) {
      // Le même nom qu'une app suivie : c'est elle. Un motif pris dans celui d'une autre : à trancher à la main.
      const code = e instanceof ConvexError ? (e.data as { code?: string } | undefined)?.code : undefined;
      if (code === undefined) throw e;
      if (code === ERR.RADAR_APP_ALREADY_FOLLOWED) await ctx.db.patch(c._id, { status: "followed", autoAt: now, autoNote: "déjà suivie" });
      else {
        await ctx.db.patch(c._id, { autoAt: now, autoNote: code === ERR.RADAR_APP_PATTERN_TAKEN ? "motif déjà pris par une autre app" : "à suivre à la main" });
        kept++;
      }
    }
  }
  return { followed, kept, attached };
}
