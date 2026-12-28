import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { httpAction, internalMutation, internalQuery, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { takeHit } from "./authLimits";
import { backgroundOff } from "./background";
import { AI_BUDGET_USD, INFRA_RETRY_MS, infraFailure, KIT_TTL_MS, kitStale, MAX_ATTEMPTS, NONCE_MS, nextStep, PENDING_MS, REFRESH_MS, REQUESTS_PER_HOUR, retryIn } from "./kitMath";
import { kitOf, sourceOf } from "./kitSource";
import { liveUserId } from "./session";

/**
 * « Copier le site » (maquettes A + 2A du 02/12/2026) : le kit d'une app, préparé d'avance (convex/kitQueue.ts) et
 * refait avant ses 30 jours ; un clic sur une app sans kit le prépare tout de suite.
 *   get      ce que la fenêtre affiche (préparation, prêt, erreur) ; un compte sans abonnement ne voit que `available`
 *   request  le clic sur « Copier le site » : lance la préparation si le kit manque ou a vieilli (convex/kitBuild.ts)
 * Le prompt et la fiche de mesures s'écrivent dans l'app, dans la langue de l'abonné (src/app/copier/), à partir de
 * `measure` (la mesure de la page) et `inv` (la fonction de chaque section, rédigée par l'IA sans citer le site), rangés
 * dans `siteKitData` : la ligne `siteKits` reste légère, la file et le parcours des apps la lisent sans cesse.
 */

const dataOf = (ctx: QueryCtx, slug: string) => ctx.db.query("siteKitData").withIndex("by_slug", (q) => q.eq("slug", slug)).first();

export const get = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const userId = await liveUserId(ctx);
    if (!userId) return null;
    const src = await sourceOf(ctx, slug);
    const kit = await kitOf(ctx, slug);
    // Pas de bouton pour une app dont on sait qu'elle n'a pas de site (fiche App Store sans site de l'éditeur : 508 apps
    // le 03/12) ; la file la revoit chaque mois, et le bouton revient si un site apparaît.
    // Tâches de fond coupées (arrêt de Kopycat, 28/12/2026) : plus rien ne se prépare. Le bouton ne reste que pour un kit
    // déjà prêt, montré même périmé.
    const off = backgroundOff();
    const available = !!src && (!!src.site || !!src.storeId) && kit?.status !== "nosite" && (!off || kit?.status === "ready");
    if ((await ctx.db.get(userId))?.pro !== true) return { available, locked: true as const };
    // En file (pas encore préparé) ou périmé : la fenêtre le traite comme absent, le clic le prépare tout de suite.
    if (!kit || kit.status === "queued" || (!off && kitStale(kit, Date.now()))) return { available, status: "none" as const };
    const data = kit.status === "ready" ? await dataOf(ctx, slug) : null;
    return {
      available,
      status: kit.status,
      step: kit.step ?? null,
      site: kit.site ?? src?.site ?? null,
      sections: kit.sections ?? null,
      animations: kit.animations ?? null,
      error: kit.error ?? null,
      at: kit.at,
      // Ce qu'il faut à l'app pour écrire le prompt et la fiche : seulement quand le kit est prêt. Un kit d'avant
      // `siteKitData` garde sa mesure sur sa ligne.
      ...(kit.status === "ready"
        ? { measure: data?.measure ?? kit.measure ?? null, inv: data?.inv ?? kit.inv ?? null, pitch: src?.pitch ?? null, shots: kit.shots ?? 0,
            zip: kit.zip ? await ctx.storage.getUrl(kit.zip) : null }
        : {}),
    };
  },
});

export const request = mutation({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const userId = await liveUserId(ctx);
    if (!userId) throw new ConvexError("connexion");
    if ((await ctx.db.get(userId))?.pro !== true) throw new ConvexError("pro");
    const src = await sourceOf(ctx, slug);
    if (!src || (!src.site && !src.storeId)) throw new ConvexError("site");
    const kit = await kitOf(ctx, slug);
    if (backgroundOff()) {
      if (kit?.status === "ready") return { status: kit.status };
      throw new ConvexError("site");
    }
    const now = Date.now();
    const step = nextStep(kit, now);
    if (step !== "build") return { status: kit!.status };
    if (!(await takeHit(ctx, `kit:${userId}`, REQUESTS_PER_HOUR, 3600_000))) throw new ConvexError("limite");
    const fresh = { status: "pending" as const, step: "capture", startedAt: now, at: now, dueAt: now + PENDING_MS, error: undefined, building: undefined, by: userId };
    if (kit) await ctx.db.patch(kit._id, fresh);
    else await ctx.db.insert("siteKits", { slug, ...fresh });
    await ctx.scheduler.runAfter(0, internal.kitBuild.build, { slug });
    return { status: "pending" as const };
  },
});

// ─── pour la préparation (convex/kitBuild.ts) ───────────────────────────────────────────────

/** L'app à préparer, et ce qui reste de l'enveloppe IA des kits sur 30 jours glissants (registre `kitSpend`). */
export const source = internalQuery({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const src = await sourceOf(ctx, slug);
    const since = Date.now() - 30 * 24 * 3600_000;
    let spent = 0;
    for await (const s of ctx.db.query("kitSpend").withIndex("by_at", (q) => q.gte("at", since))) spent += s.costUsd;
    return src ? { ...src, aiLeftUsd: Math.max(0, AI_BUDGET_USD - spent) } : null;
  },
});

/** Une préparation en cours : un kit en préparation, ou un kit prêt refait en arrière-plan (`building`). */
const inFlight = (kit: Doc<"siteKits">) => kit.status === "pending" || !!kit.building;

export const progress = internalMutation({
  args: { slug: v.string(), step: v.string(), sections: v.optional(v.number()), animations: v.optional(v.number()), site: v.optional(v.string()), nonce: v.optional(v.string()) },
  handler: async (ctx, { slug, ...rest }) => {
    const kit = await kitOf(ctx, slug);
    if (!kit) return;
    if (kit.status === "pending") await ctx.db.patch(kit._id, { ...rest, at: Date.now() });
    // Kit prêt refait en arrière-plan : il reste affiché tel quel ; seuls le jeton et l'adresse de la capture changent.
    else if (kit.building) await ctx.db.patch(kit._id, { ...(rest.nonce ? { nonce: rest.nonce } : {}), ...(rest.site ? { site: rest.site } : {}) });
  },
});

async function spend(ctx: MutationCtx, slug: string, costUsd: number | undefined) {
  if (costUsd && costUsd > 0) await ctx.db.insert("kitSpend", { slug, costUsd, at: Date.now() });
}

export const done = internalMutation({
  args: {
    slug: v.string(), site: v.string(), measure: v.string(), inv: v.optional(v.string()), zip: v.id("_storage"),
    shots: v.number(), sections: v.number(), animations: v.number(), costUsd: v.number(), tookMs: v.number(),
    version: v.optional(v.number()),
  },
  handler: async (ctx, { slug, measure, inv, ...k }) => {
    await spend(ctx, slug, k.costUsd);
    const kit = await kitOf(ctx, slug);
    if (!kit) { await ctx.storage.delete(k.zip); return; }
    if (kit.zip && kit.zip !== k.zip) await ctx.storage.delete(kit.zip).catch(() => {});
    const data = await dataOf(ctx, slug);
    if (data) await ctx.db.replace(data._id, { slug, measure, ...(inv ? { inv } : {}) });
    else await ctx.db.insert("siteKitData", { slug, measure, ...(inv ? { inv } : {}) });
    const now = Date.now();
    await ctx.db.patch(kit._id, { ...k, status: "ready", step: undefined, error: undefined, detail: undefined, nonce: undefined, attempts: undefined,
      building: undefined, measure: undefined, inv: undefined, at: now, dueAt: now + REFRESH_MS });
    await ctx.scheduler.runAfter(0, internal.kitQueue.tick, {});
  },
});

export const fail = internalMutation({
  args: { slug: v.string(), status: v.union(v.literal("error"), v.literal("nosite")), error: v.string(), detail: v.optional(v.string()), site: v.optional(v.string()), costUsd: v.optional(v.number()) },
  handler: async (ctx, { slug, ...k }) => {
    await spend(ctx, slug, k.costUsd);
    const kit = await kitOf(ctx, slug);
    if (!kit) return;
    const now = Date.now();
    // Un échec de notre machine de capture ne compte pas parmi les essais : il repart dans 30 minutes.
    const infra = k.status === "error" && infraFailure(k.error, k.detail);
    const attempts = k.status !== "error" ? undefined : infra ? kit.attempts : (kit.attempts ?? 0) + 1;
    if (kit.building && kit.status === "ready" && !kitStale(kit, now)) {
      // Le kit refait en arrière-plan a échoué : l'ancien, encore valable, reste affiché. Nouvel essai selon retryIn, ou
      // à son expiration après 3 échecs (la file le refait alors comme un kit absent, le clic aussi).
      await ctx.db.patch(kit._id, { building: undefined, nonce: undefined, attempts, detail: k.detail,
        dueAt: infra ? now + INFRA_RETRY_MS : attempts !== undefined && attempts < MAX_ATTEMPTS ? now + retryIn(attempts) : kit.at + KIT_TTL_MS });
    } else {
      await ctx.db.patch(kit._id, { ...k, step: undefined, nonce: undefined, building: undefined, attempts,
        at: now, dueAt: now + (infra ? INFRA_RETRY_MS : attempts !== undefined ? retryIn(attempts) : KIT_TTL_MS) });
    }
    await ctx.scheduler.runAfter(0, internal.kitQueue.tick, {});
  },
});

/**
 * La capture (api/kit.js, sur Vercel) demande ici le droit d'ouvrir un site : il faut une préparation en cours de cette
 * app, lancée il y a moins de 10 minutes, avec ce jeton et cette adresse exactement. Le jeton ne sert qu'une fois.
 * Ainsi, aucun secret partagé : la fonction ne capture que ce que Convex a demandé.
 */
export const claim = internalMutation({
  args: { slug: v.string(), nonce: v.string(), url: v.string() },
  handler: async (ctx, { slug, nonce, url }): Promise<boolean> => {
    const kit = await kitOf(ctx, slug);
    if (!kit) return false;
    const since = kit.status === "pending" ? kit.startedAt : kit.building ?? 0;
    const ok = inFlight(kit) && !!kit.nonce && kit.nonce === nonce && kit.site === url && Date.now() - since < NONCE_MS;
    if (kit.nonce && kit.nonce === nonce) await ctx.db.patch(kit._id, { nonce: undefined });
    return ok;
  },
});

/** POST /kit/verify { slug, nonce, url } : 200 si la capture est permise, 403 sinon (convex/http.ts). */
export const verify = httpAction(async (ctx, req) => {
  let b: { slug?: unknown; nonce?: unknown; url?: unknown } = {};
  try { b = await req.json(); } catch { /* corps illisible : refusé ci-dessous */ }
  const ok = typeof b.slug === "string" && typeof b.nonce === "string" && b.nonce.length >= 20 && typeof b.url === "string"
    && (await ctx.runMutation(internal.kits.claim, { slug: b.slug, nonce: b.nonce, url: b.url }));
  return new Response(JSON.stringify({ ok }), { status: ok ? 200 : 403, headers: { "content-type": "application/json" } });
});
