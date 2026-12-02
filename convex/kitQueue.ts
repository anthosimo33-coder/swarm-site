import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import { backgroundOff } from "./background";
import { dueAt, infraFailure, kitStale, PENDING_MS, queueParallel } from "./kitMath";
import { kitOf, sourceOfApp } from "./kitSource";

/**
 * « Copier le site » préparé d'avance (02/12/2026, accord du fondateur : « ça doit être pré-fait, 3 s max ») : chaque app
 * du Radar qui a un site ou une fiche App Store (~1 821 sur 2 387) a son kit prêt avant qu'un abonné clique.
 *   enqueue  parcourt les apps (100 par appel, à la chaîne) et met en file celles qui n'ont pas de kit ; toutes les 3 h
 *   tick     lance les kits dus (`siteKits.dueAt`), KIT_PARALLEL à la fois (4 par défaut, 0 = arrêt) ; toutes les 5 min
 *            et à la fin de chaque préparation (convex/kits.ts:done, fail), pour garder la file pleine
 * Un kit prêt est refait en arrière-plan à 25 jours (`building`) : l'ancien reste affiché jusqu'au nouveau. Rien ne
 * tourne sur un déploiement au travail de fond coupé (SWARM_SYNC_OFF, le dev).
 */

const PAGE = 100;

export const enqueue = internalMutation({
  args: { cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, { cursor }) => {
    if (backgroundOff()) return;
    const now = Date.now();
    const page = await ctx.db.query("radarApps").paginate({ cursor, numItems: PAGE });
    let added = 0;
    for (const app of page.page) {
      const kit = await kitOf(ctx, app.slug);
      if (kit) {
        // Un kit d'avant la file n'a pas d'échéance. Une règle plus courte avance celle d'un échec (nouvel essai plus tôt)
        // ou d'un kit prêt mais périmé (capture plus ancienne) ; pas celle d'un kit prêt dont le refait a échoué, que
        // dueAt ne sait pas dater.
        const due = dueAt(kit);
        const sooner = due < (kit.dueAt ?? Infinity) && (kit.status === "error" || (kit.status === "ready" && !kit.building && kitStale(kit, now)));
        // Un échec de notre machine de capture rend les essais qu'il avait comptés (règle du 02/12).
        const giveBack = kit.status === "error" && !!kit.attempts && infraFailure(kit.error, kit.detail);
        if (kit.dueAt === undefined || sooner || giveBack) await ctx.db.patch(kit._id, { dueAt: due, ...(giveBack ? { attempts: undefined } : {}) });
        continue;
      }
      const src = await sourceOfApp(ctx, app);
      if (!src.site && !src.storeId) continue;
      await ctx.db.insert("siteKits", { slug: app.slug, status: "queued", startedAt: 0, at: now, dueAt: now });
      added++;
    }
    if (!page.isDone) await ctx.scheduler.runAfter(0, internal.kitQueue.enqueue, { cursor: page.continueCursor });
    if (added) await ctx.scheduler.runAfter(0, internal.kitQueue.tick, {});
  },
});

export const tick = internalMutation({
  args: {},
  handler: async (ctx): Promise<number> => {
    if (backgroundOff()) return 0;
    const now = Date.now();
    // En cours : les kits dont l'échéance tombe dans les 8 prochaines minutes et qui se préparent.
    const soon = await ctx.db.query("siteKits").withIndex("by_due", (q) => q.gt("dueAt", now).lte("dueAt", now + PENDING_MS)).take(200);
    const running = soon.filter((k) => k.status === "pending" || !!k.building).length;
    const room = queueParallel(process.env.KIT_PARALLEL) - running;
    if (room <= 0) return 0;
    const due = await ctx.db.query("siteKits").withIndex("by_due", (q) => q.gte("dueAt", 0).lte("dueAt", now)).take(room);
    for (const kit of due) {
      if (kit.status === "ready" && !kitStale(kit, now)) {
        // Refait en arrière-plan : le kit reste prêt et affiché pendant ce temps.
        await ctx.db.patch(kit._id, { building: now, nonce: undefined, dueAt: now + PENDING_MS });
      } else {
        await ctx.db.patch(kit._id, { status: "pending", step: "capture", startedAt: now, at: now, dueAt: now + PENDING_MS,
          error: undefined, nonce: undefined, building: undefined });
      }
      await ctx.scheduler.runAfter(0, internal.kitBuild.build, { slug: kit.slug });
    }
    return due.length;
  },
});
