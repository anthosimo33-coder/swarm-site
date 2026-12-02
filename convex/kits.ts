import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { httpAction, internalMutation, internalQuery, mutation, query, type QueryCtx } from "./_generated/server";
import { takeHit } from "./authLimits";
import { AI_BUDGET_USD, KIT_TTL_MS, NONCE_MS, nextStep, REQUESTS_PER_HOUR, siteUrl } from "./kitMath";
import { APP_STORE_ID, siteOf } from "./radarModels";
import { liveUserId } from "./session";

/**
 * « Copier le site » (maquettes A + 2A du 02/12/2026) : le kit d'une app, préparé une fois puis gardé 30 jours.
 *   get      ce que la fenêtre affiche (préparation, prêt, erreur) ; un compte sans abonnement ne voit que `available`
 *   request  le clic sur « Copier le site » : lance la préparation si le kit manque ou a vieilli (convex/kitBuild.ts)
 * Le prompt et la fiche de mesures s'écrivent dans l'app, dans la langue de l'abonné (src/app/copier/), à partir de
 * `measure` (la mesure de la page) et `inv` (la fonction de chaque section, rédigée par l'IA sans citer le site).
 */

/** L'app et de quoi trouver son site : un site déclaré (apps web), sinon le numéro de sa fiche App Store. */
async function sourceOf(ctx: QueryCtx, slug: string) {
  const app = await ctx.db.query("radarApps").withIndex("by_slug", (q) => q.eq("slug", slug)).first();
  if (!app) return null;
  let storeId: string | null = APP_STORE_ID[slug] ?? app.store?.storeId ?? null;
  if (!storeId) {
    const s = await ctx.db.query("appStore").withIndex("by_slug", (q) => q.eq("slug", slug)).first();
    storeId = s?.url?.match(/\/id(\d+)/)?.[1] ?? null;
  }
  return { name: app.name, pitch: app.pitch ?? null, site: siteUrl(siteOf(slug)), storeId };
}

const kitOf = (ctx: QueryCtx, slug: string) => ctx.db.query("siteKits").withIndex("by_slug", (q) => q.eq("slug", slug)).first();

export const get = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const userId = await liveUserId(ctx);
    if (!userId) return null;
    const src = await sourceOf(ctx, slug);
    const available = !!src && (!!src.site || !!src.storeId);
    if ((await ctx.db.get(userId))?.pro !== true) return { available, locked: true as const };
    const kit = await kitOf(ctx, slug);
    if (!kit || (kit.status === "ready" && Date.now() - kit.at >= KIT_TTL_MS)) return { available, status: "none" as const };
    return {
      available,
      status: kit.status,
      step: kit.step ?? null,
      site: kit.site ?? src?.site ?? null,
      sections: kit.sections ?? null,
      animations: kit.animations ?? null,
      error: kit.error ?? null,
      at: kit.at,
      // Ce qu'il faut à l'app pour écrire le prompt et la fiche : seulement quand le kit est prêt.
      ...(kit.status === "ready"
        ? { measure: kit.measure ?? null, inv: kit.inv ?? null, pitch: src?.pitch ?? null, shots: kit.shots ?? 0,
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
    const now = Date.now();
    const step = nextStep(kit, now);
    if (step !== "build") return { status: kit!.status };
    if (!(await takeHit(ctx, `kit:${userId}`, REQUESTS_PER_HOUR, 3600_000))) throw new ConvexError("limite");
    const fresh = { status: "pending" as const, step: "capture", startedAt: now, at: now, error: undefined, by: userId };
    if (kit) await ctx.db.patch(kit._id, fresh);
    else await ctx.db.insert("siteKits", { slug, ...fresh });
    await ctx.scheduler.runAfter(0, internal.kitBuild.build, { slug });
    return { status: "pending" as const };
  },
});

// ─── pour la préparation (convex/kitBuild.ts) ───────────────────────────────────────────────

/** L'app à préparer, et ce qui reste de l'enveloppe IA des kits sur 30 jours glissants. */
export const source = internalQuery({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const src = await sourceOf(ctx, slug);
    const since = Date.now() - 30 * 24 * 3600_000;
    let spent = 0;
    for await (const k of ctx.db.query("siteKits")) if (k.at >= since) spent += k.costUsd ?? 0;
    return src ? { ...src, aiLeftUsd: Math.max(0, AI_BUDGET_USD - spent) } : null;
  },
});

export const progress = internalMutation({
  args: { slug: v.string(), step: v.string(), sections: v.optional(v.number()), animations: v.optional(v.number()), site: v.optional(v.string()), nonce: v.optional(v.string()) },
  handler: async (ctx, { slug, ...rest }) => {
    const kit = await kitOf(ctx, slug);
    if (kit && kit.status === "pending") await ctx.db.patch(kit._id, { ...rest, at: Date.now() });
  },
});

export const done = internalMutation({
  args: {
    slug: v.string(), site: v.string(), measure: v.string(), inv: v.optional(v.string()), zip: v.id("_storage"),
    shots: v.number(), sections: v.number(), animations: v.number(), costUsd: v.number(), tookMs: v.number(),
  },
  handler: async (ctx, { slug, ...k }) => {
    const kit = await kitOf(ctx, slug);
    if (!kit) { await ctx.storage.delete(k.zip); return; }
    if (kit.zip && kit.zip !== k.zip) await ctx.storage.delete(kit.zip).catch(() => {});
    await ctx.db.patch(kit._id, { ...k, status: "ready", step: undefined, error: undefined, nonce: undefined, at: Date.now() });
  },
});

export const fail = internalMutation({
  args: { slug: v.string(), status: v.union(v.literal("error"), v.literal("nosite")), error: v.string(), site: v.optional(v.string()), costUsd: v.optional(v.number()) },
  handler: async (ctx, { slug, ...k }) => {
    const kit = await kitOf(ctx, slug);
    if (kit) await ctx.db.patch(kit._id, { ...k, step: undefined, nonce: undefined, at: Date.now() });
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
    const ok = !!kit && kit.status === "pending" && !!kit.nonce && kit.nonce === nonce && kit.site === url && Date.now() - kit.startedAt < NONCE_MS;
    if (kit && kit.nonce && kit.nonce === nonce) await ctx.db.patch(kit._id, { nonce: undefined });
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
