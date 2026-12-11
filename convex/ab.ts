/**
 * Le test A/B de l'onboarding avant le paywall (26/11/2026) : le bras écrit sur le compte, et la mesure envoyée à PostHog.
 *
 * - `enroll` : à l'inscription, la page envoie le bras tiré dans le navigateur (src/ab.js) ; il est écrit sur le compte
 *   s'il vient d'être créé (moins de 30 min), une seule fois, et l'événement `inscription` part avec l'identifiant anonyme
 *   du navigateur rattaché au compte. Un compte d'avant, ou de test, reste hors du test.
 * - `events` (POST /e sur convex.site) : les événements des pages (onboarding_vu, paywall_vu…), relayés à PostHog, et
 *   gardés avec `arrivee` dans la mesure détaillée (convex/mesure.ts). Aucun script PostHog ni cookie dans les pages ;
 *   la clé reste ici.
 * - `capture` : l'envoi à PostHog. Sans POSTHOG_KEY dans l'environnement du déploiement, rien ne part.
 * Le paiement (`paiement`) part de convex/whop.ts, à la réception du paiement.
 */
import { v } from "convex/values";
import { httpAction, internalAction, internalQuery, mutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { liveUserId } from "./session";
import { ENROLL_WINDOW_MS, PAGE_EVENTS, PRIX_DEBUT, TEST_PRIX, VISITOR_RE, batchBody, estRobot, isPrix, isTestEmail, parsePageEvent, prixProps, testProps, type Prix } from "./abMath";
import type { Doc } from "./_generated/dataModel";

const HOST = () => (process.env.POSTHOG_HOST || "https://eu.i.posthog.com").replace(/\/+$/, "");

export const capture = internalAction({
  args: {
    events: v.array(v.object({ event: v.string(), distinctId: v.string(), properties: v.any(), alias: v.optional(v.string()) })),
  },
  handler: async (_ctx, { events }) => {
    const key = process.env.POSTHOG_KEY;
    if (!key || !events.length) return "PostHog : pas de clé, rien d'envoyé";
    const res = await fetch(`${HOST()}/batch/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(batchBody(key, events)) });
    if (!res.ok) throw new Error(`PostHog ${res.status} : ${(await res.text()).slice(0, 200)}`);
    return `PostHog : ${events.length} événement(s)`;
  },
});

/**
 * À l'inscription : les bras tirés dans ce navigateur (onboarding `bras`, prix `prix`) s'écrivent sur le compte s'il vient
 * d'être créé, chacun une seule fois et indépendamment de l'autre. `bras` est facultatif depuis le test de prix (06/12) :
 * un visiteur peut n'avoir que le bras du prix (il n'est pas passé par /inscription ni /plan avant de créer son compte).
 */
export const enroll = mutation({
  args: {
    bras: v.optional(v.union(v.literal("A"), v.literal("B"))), visiteur: v.string(), force: v.optional(v.boolean()),
    prix: v.optional(v.union(v.literal("19"), v.literal("29"))), prixForce: v.optional(v.boolean()),
  },
  handler: async (ctx, { bras, visiteur, force, prix, prixForce }) => {
    const userId = await liveUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get(userId);
    if (user === null) return null;
    const fresh = Date.now() - user._creationTime <= ENROLL_WINDOW_MS && !isTestEmail(user.email) && VISITOR_RE.test(visiteur);
    const patch: Partial<Doc<"users">> = {};
    if (fresh && bras && !user.abOnboarding) Object.assign(patch, { abOnboarding: bras, abVisiteur: visiteur }, force ? { abForce: true } : {});
    if (fresh && prix && !user.abPrix) Object.assign(patch, { abPrix: prix }, prixForce ? { abPrixForce: true } : {}, user.abVisiteur ? {} : { abVisiteur: visiteur });
    if (Object.keys(patch).length) {
      await ctx.db.patch(userId, patch);
      const b = user.abOnboarding ?? patch.abOnboarding;
      const px = user.abPrix ?? patch.abPrix;
      await ctx.scheduler.runAfter(0, internal.ab.capture, {
        events: [{ event: "inscription", distinctId: userId, alias: visiteur, properties: {
          ...(b ? testProps(b, (user.abForce ?? patch.abForce) === true) : {}), ...(px ? prixProps(px, (user.abPrixForce ?? patch.abPrixForce) === true) : {}),
        } }],
      });
    }
    return user.abOnboarding ?? patch.abOnboarding ?? null;
  },
});

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

export const events = httpAction(async (ctx, request) => {
  const e = parsePageEvent(await request.text());
  if (e) {
    // Un robot (estRobot, d'après le User-Agent lu ici et jamais gardé) : gardé dans la mesure détaillée, marqué, et hors du
    // test ; rien ne part à PostHog.
    const robot = estRobot(request.headers.get("user-agent"));
    // Les événements du test partent aussi à PostHog, avec leur bras ; un paywall ou un clic sur payer sans bras (abMath,
    // HORS_TEST_EVENTS) part sans `test` ni `bras`. Tous sont gardés dans la mesure détaillée (convex/mesure.ts).
    if (PAGE_EVENTS.has(e.event) && !robot) {
      await ctx.scheduler.runAfter(0, internal.ab.capture, {
        events: [{ event: e.event, distinctId: e.user ?? e.visitor, properties: { ...e.props, ...(e.bras ? testProps(e.bras, e.forced) : {}) } }],
      });
    }
    try {
      await ctx.runMutation(internal.mesure.page, { e: e.event, v: e.visitor, b: e.bras, f: e.forced, p: e.props, robot });
    } catch (err) {
      console.error("mesure.page", String(err).slice(0, 200));
    }
  }
  // Même réponse que l'événement soit gardé ou non : la page n'en fait rien.
  return new Response(null, { status: 204, headers: CORS });
});

export const eventsPreflight = httpAction(async () => new Response(null, { status: 204, headers: CORS }));

/**
 * Le bilan du test de prix (lecture seule), par bras : les visiteurs tirés (parcours, hors robots et bras imposés), ceux
 * d'entre eux qui ont créé un compte, les comptes du bras (hors comptes de test et bras imposés), ceux qui ont payé et ce
 * qu'ils ont payé, par devise ; puis les mêmes comptes croisés avec le bras de l'onboarding. Usage (prod) :
 * scripts/convex-prod.sh run ab:bilanPrix '{}'.
 */
export const bilanPrix = internalQuery({
  args: {},
  handler: async (ctx) => {
    const parcours = await ctx.db.query("parcours").collect();
    // Venu avant l'ouverture (PRIX_DEBUT) : son navigateur, et le compte relié à ce navigateur (abVisiteur) ou à l'un de ses
    // parcours (u), sortent du bilan ; comptés à part.
    const avantV = new Set(parcours.filter((p) => p.t0 < PRIX_DEBUT).map((p) => p.v));
    const avantU = new Set(parcours.filter((p) => p.t0 < PRIX_DEBUT && p.u).map((p) => p.u));
    const avant = (u: Doc<"users">) => avantU.has(u._id) || (!!u.abVisiteur && avantV.has(u.abVisiteur));
    const tires = (await ctx.db.query("users").collect()).filter((u) => isPrix(u.abPrix) && u.abPrixForce !== true && !isTestEmail(u.email));
    const users = tires.filter((u) => !avant(u));
    const paid = (await ctx.db.query("whopPayments").collect()).filter((p) => p.status === "paid" && p.userId);
    const bras = (px: Prix) => {
      const tous = parcours.filter((p) => p.px === px && p.pf !== true && p.robot !== true);
      const vis = tous.filter((p) => p.t0 >= PRIX_DEBUT);
      const comptes = users.filter((u) => u.abPrix === px);
      const payeurs = comptes.filter((u) => paid.some((p) => p.userId === u._id));
      const revenu: Record<string, number> = {};
      for (const p of paid) if (comptes.some((u) => u._id === p.userId)) {
        const d = (p.currency ?? "eur").toLowerCase();
        revenu[d] = Math.round(((revenu[d] ?? 0) + (Number(p.total) || 0)) * 100) / 100;
      }
      const onboarding = Object.fromEntries((["A", "B"] as const).map((b) => {
        const c = comptes.filter((u) => u.abOnboarding === b && u.abForce !== true);
        return [b, { comptes: c.length, payeurs: c.filter((u) => payeurs.includes(u)).length }];
      }));
      const avantOuverture = { visiteurs: tous.length - vis.length, comptes: tires.filter((u) => u.abPrix === px && avant(u)).length };
      return { visiteurs: vis.length, visiteursInscrits: vis.filter((p) => p.u).length, comptes: comptes.length, payeurs: payeurs.length, revenu, onboarding, avantOuverture };
    };
    return { test: TEST_PRIX, depuis: new Date(PRIX_DEBUT).toISOString(), "19": bras("19"), "29": bras("29") };
  },
});
