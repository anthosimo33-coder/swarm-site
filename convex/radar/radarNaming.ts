/**
 * RADAR — LES PETITS RÉSEAUX (règles et raisons : convex/radarNamingMath). Deux fois par jour, les tournures qui
 * nomment un produit (« le site c'est… ») sont cherchées dans tout TikTok, les plus récentes d'abord, sans seuil
 * de vues. Un site cité par de petits comptes entre dans les apps repérées ; une vidéo qui cite une app suivie
 * rattache son compte. Payé sur le poste « recherche » du budget (16 crédits par passage).
 *
 * Reste chez ScrapeCreators quand la découverte passe chez TikHub (20/11/2026) : au banc, le tri « plus récentes » de
 * TikHub rendait 1 vidéo contre 30 en FR. La part du jour du poste se partage en unités avec la découverte ; la coupure
 * et le solde sont ceux de ScrapeCreators (son palier), quel que soit le fournisseur de la découverte.
 */
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction, type MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { internalMutation, e2eMutation } from "./functions";
import { dayKeyParis } from "./dateFr";
import { attachAccount, noteCandidates, refreshAppNet, signalInput, todayCredits, type JobState, type RunResult, type TrackedCounter } from "./radarSignals";
import { appRulesOf } from "./radarAppRules";
import { allowance } from "./radarSignalsMath";
import { findApp } from "./radarNetworkMath";
import { isSmallAccount, mergeKnown, NAMING_PER_RUN, NAMING_QUERIES, namingText } from "./radarNamingMath";
import { scKeyPresent, scSearchRecent } from "./scrapeCreatorsApi";
import { jobBudget, NO_SPEND, PassBook } from "./radarProviders";
import type { Infer } from "convex/values";

type Video = Infer<typeof signalInput>;

/**
 * Ce que des vidéos trouvées par une tournure apportent : le compte d'une vidéo qui cite une app suivie rejoint
 * son réseau ; sinon, les sites qu'un PETIT compte cite (légende ou texte à l'écran) sont comptés parmi les apps
 * repérées. Le témoin du jour est tenu.
 */
async function applyNamedCore(ctx: MutationCtx, videos: readonly Video[], now: number): Promise<{ attached: number; small: number; known: number }> {
  // Les motifs des apps actives, dans l'ordre de leur création (la première citée l'emporte) : lus dans le miroir dès
  // qu'il est complet (15/12/2026, facture Convex : ~0,3 Mo au lieu de 1,9 Mo par appel), dans la même transaction.
  // Le témoin du jour range une app par son slug, que le miroir n'a pas : relu pour les seules apps retrouvées.
  const apps = await appRulesOf(ctx, true);
  const slugs = new Map<Id<"radarApps">, string>();
  const slugOf = async (id: Id<"radarApps">): Promise<string> => {
    let slug = slugs.get(id);
    if (slug === undefined) {
      slug = (await ctx.db.get(id))!.slug;
      slugs.set(id, slug);
    }
    return slug;
  };
  const counter: TrackedCounter = {};
  let attached = 0;
  let small = 0;
  const hits: { slug: string; author: string }[] = [];
  const grown = new Set<Id<"radarApps">>();
  for (const s of videos) {
    const text = namingText(s);
    const app = findApp(text, s.authorHandle, apps);
    if (app) {
      hits.push({ slug: await slugOf(app._id), author: s.authorHandle });
      if ((await attachAccount(ctx, app, s.authorHandle, s.authorFans, "caption", now, counter, s.lang, true)) === "added") {
        attached++;
        grown.add(app._id);
      }
      continue;
    }
    if (!isSmallAccount(s.authorFans)) continue;
    small++;
    // Les sites seulement : un compte mentionné par un petit compte est le plus souvent un ami.
    await noteCandidates(ctx, { caption: text, authorId: s.authorId, authorHandle: s.authorHandle, url: s.url, authorBio: s.authorBio }, now, apps);
  }
  // Le compteur de comptes des apps qui en ont gagné suit tout de suite à l'écran.
  for (const id of grown) await refreshAppNet(ctx, id, now);
  const day = dayKeyParis(now);
  const got = await ctx.db.query("radarNamingStats").withIndex("by_day", (q) => q.eq("day", day)).first();
  if (got) await ctx.db.patch(got._id, { videos: got.videos + videos.length, small: got.small + small, known: mergeKnown(got.known, hits) });
  else await ctx.db.insert("radarNamingStats", { day, videos: videos.length, small, known: mergeKnown([], hits) });
  return { attached, small, known: hits.length };
}

export const applyNamed = internalMutation({
  args: { videos: v.array(signalInput), now: v.number() },
  handler: (ctx, { videos, now }): Promise<{ attached: number; small: number; known: number }> => applyNamedCore(ctx, videos, now),
});

export const runNaming = internalAction({
  args: {},
  handler: async (ctx): Promise<RunResult> => {
    const now = Date.now();
    if (!scKeyPresent()) return { skipped: "no-key" };
    const st: JobState = await ctx.runQuery(internal.radar.radarSignals.jobState, { now });
    // Les unités du jour du poste « recherche » : crédits ScrapeCreators et appels TikHub de la découverte.
    const spent = todayCredits(st, "search");
    // Ce qui reste du jour sur le poste « recherche », au plus une page par tournure — jugé chez ScrapeCreators.
    const n = Math.min(NAMING_PER_RUN, allowance(st.budget, jobBudget(st), "search", spent, 1, "sc"));
    const book = new PassBook();
    let calls = 0;
    let errors = 0;
    let creditsRemaining: number | undefined;
    let lastError: string | undefined;
    for (const q of NAMING_QUERIES.slice(0, Math.max(0, n))) {
      const r = await scSearchRecent(q.query, q.region, q.lang);
      calls++;
      book.add({ ...NO_SPEND, sc: r.credits });
      if (!r.ok) {
        errors++;
        lastError = r.error;
        if (r.noCredits) break;
        continue;
      }
      if (r.creditsRemaining !== undefined) creditsRemaining = r.creditsRemaining;
      await ctx.runMutation(internal.radar.radarNaming.applyNamed, { videos: r.value, now });
    }
    await ctx.runMutation(internal.radar.radarSignals.recordRun, {
      poste: "search",
      credits: book.credits,
      calls,
      errors,
      now,
      ...(creditsRemaining !== undefined ? { creditsRemaining } : {}),
      ...(lastError ? { lastError } : {}),
    });
    return { calls, credits: book.credits, errors };
  },
});

/** e2e : ce que des vidéos trouvées par une tournure apportent (la vraie recherche ne tourne pas en e2e). */
export const e2eApplyNamed = e2eMutation({
  args: { videos: v.array(v.object({ videoId: v.string(), handle: v.string(), fans: v.number(), caption: v.string(), hook: v.optional(v.string()) })) },
  handler: async (ctx, { videos }): Promise<{ attached: number; small: number; known: number }> => {
    const now = Date.now();
    return applyNamedCore(
      ctx,
      videos.map((x) => ({
        videoId: x.videoId,
        url: `https://www.tiktok.com/@${x.handle}/video/${x.videoId}`,
        authorId: x.handle,
        authorHandle: x.handle,
        authorFans: x.fans,
        caption: x.caption,
        lang: "fr",
        publishedAt: now - 3_600_000,
        isAd: false,
        views: 320,
        likes: 4,
        comments: 0,
        shares: 0,
        saves: 0,
        ...(x.hook ? { hook: x.hook } : {}),
      })),
      now,
    );
  },
});

/** e2e : le témoin du jour (apps suivies retrouvées), puis l'efface pour les pseudos qui contiennent `marker`. */
export const e2eNamingStats = e2eMutation({
  args: { marker: v.string(), clear: v.optional(v.boolean()) },
  handler: async (ctx, { marker, clear }): Promise<{ slug: string; videos: number; authors: string[] }[]> => {
    const got = await ctx.db.query("radarNamingStats").withIndex("by_day", (q) => q.eq("day", dayKeyParis(Date.now()))).first();
    const mine = (got?.known ?? []).map((k) => ({ ...k, authors: k.authors.filter((a) => a.includes(marker)) })).filter((k) => k.authors.length > 0);
    if (clear && got) await ctx.db.patch(got._id, { known: got.known.map((k) => ({ ...k, authors: k.authors.filter((a) => !a.includes(marker)) })).filter((k) => k.authors.length > 0) });
    return mine;
  },
});
