/**
 * LES LIBELLÉS DES IDÉES D'ACCROCHES (radarIdeaLabels, levier I1 de la facture Convex, 15/12/2026) : leur remplissage.
 * Ce qui les tient à jour à chaque écriture d'une idée : convex/radar/radarIdeaLabelsSync. Leur lecteur :
 * radarIdeas.ideaWork, qui relit radarIdeas comme avant tant que le miroir n'est pas déclaré complet.
 */
import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { MutationCtx } from "../_generated/server";
import { internalMutation } from "./functions";
import { IDEA_LABELS, upsertLabel } from "./radarIdeaLabelsSync";

/** Idées relues par pas, puis lignes. */
const FILL_IDEAS = 100;
const FILL_ROWS = 200;

type Step = { phase: "ideas" | "rows" | "done"; cursor: string | null; fixed: number };

/**
 * Un pas du remplissage : une page d'idées (chaque ligne créée ou refaite si elle diffère), puis une page de lignes (celles
 * dont l'idée n'est plus, effacées). Une idée créée pendant le parcours a déjà sa ligne (radarIdeaLabelsSync.afterIdeaInsert).
 * À la fin, le miroir est déclaré complet, avec le nombre de lignes corrigées. Idempotent : relancé, il ne réécrit que ce
 * qui diffère (0 une fois rempli : c'est la vérification que les écritures le tiennent juste).
 */
export async function fillStep(ctx: MutationCtx, step: Step): Promise<Step> {
  const db = ctx.db;
  if (step.phase === "ideas") {
    const page = await db.query("radarIdeas").paginate({ cursor: step.cursor, numItems: FILL_IDEAS });
    let fixed = step.fixed;
    for (const idea of page.page) fixed += await upsertLabel(db, idea._id, idea);
    return page.isDone ? { phase: "rows", cursor: null, fixed } : { ...step, cursor: page.continueCursor, fixed };
  }
  if (step.phase === "rows") {
    const page = await db.query("radarIdeaLabels").paginate({ cursor: step.cursor, numItems: FILL_ROWS });
    let fixed = step.fixed;
    for (const row of page.page) {
      if (await db.get(row.ideaId)) continue;
      await db.delete(row._id);
      fixed++;
    }
    if (!page.isDone) return { ...step, cursor: page.continueCursor, fixed };
    const m = await db.query("radarMirrors").withIndex("by_key", (q) => q.eq("key", IDEA_LABELS)).first();
    const state = { ready: true, at: Date.now(), fixed };
    if (m) await db.patch(m._id, state);
    else await db.insert("radarMirrors", { key: IDEA_LABELS, ...state });
    return { phase: "done", cursor: null, fixed };
  }
  return step;
}

/**
 * Le remplissage, de bout en bout : à lancer une fois après le déploiement (`npx convex run radar/radarIdeaLabels:fill
 * '{}'`), relançable pour vérifier (rend `fixed` : 0 attendu). Chaque pas planifie le suivant tout de suite.
 *
 * À RELANCER aussi après un retour arrière suivi d'un nouveau déploiement : le code d'avant écrit les idées sans tenir
 * leurs libellés, et le miroir reste déclaré complet. Tant qu'il n'est pas relancé, l'appel au modèle peut voir des
 * libellés d'avant le retour arrière (et pas les idées nées pendant) ; relancé, il les corrige et en rend le nombre.
 */
export const fill = internalMutation({
  args: { phase: v.optional(v.union(v.literal("ideas"), v.literal("rows"))), cursor: v.optional(v.union(v.string(), v.null())), fixed: v.optional(v.number()) },
  handler: async (ctx, a): Promise<{ phase: Step["phase"]; fixed: number }> => {
    const next = await fillStep(ctx, { phase: a.phase ?? "ideas", cursor: a.cursor ?? null, fixed: a.fixed ?? 0 });
    if (next.phase !== "done") await ctx.scheduler.runAfter(0, internal.radar.radarIdeaLabels.fill, { phase: next.phase, cursor: next.cursor, fixed: next.fixed });
    return { phase: next.phase, fixed: next.fixed };
  },
});
