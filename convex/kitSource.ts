import type { Doc } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { siteUrl } from "./kitMath";
import { APP_STORE_ID, siteOf } from "./radarModels";

/**
 * « Copier le site » : l'app d'un kit et de quoi trouver son site, pour le clic (convex/kits.ts) comme pour la file de
 * préparation d'avance (convex/kitQueue.ts). Pas de fonction Convex ici.
 */

/** L'app et de quoi trouver son site : un site déclaré (apps web), sinon le numéro de sa fiche App Store. */
export async function sourceOfApp(ctx: QueryCtx, app: Doc<"radarApps">) {
  let storeId: string | null = APP_STORE_ID[app.slug] ?? app.store?.storeId ?? null;
  if (!storeId) {
    const s = await ctx.db.query("appStore").withIndex("by_slug", (q) => q.eq("slug", app.slug)).first();
    storeId = s?.url?.match(/\/id(\d+)/)?.[1] ?? null;
  }
  return { name: app.name, pitch: app.pitch ?? null, site: siteUrl(siteOf(app.slug)), storeId };
}

export async function sourceOf(ctx: QueryCtx, slug: string) {
  const app = await ctx.db.query("radarApps").withIndex("by_slug", (q) => q.eq("slug", slug)).first();
  return app ? sourceOfApp(ctx, app) : null;
}

/** Le kit d'une app : une ligne légère (la mesure, lourde, est dans `siteKitData`). */
export const kitOf = (ctx: QueryCtx, slug: string) => ctx.db.query("siteKits").withIndex("by_slug", (q) => q.eq("slug", slug)).first();
