/**
 * Mesure détaillée (admin › Détail, maquette validée le 04/12/2026 ; les règles sans base sont dans mesureMath.ts).
 *
 * - `page` (interne) : un événement de page reçu par POST /e (convex/ab.ts), gardé dans le parcours de son visiteur et
 *   dans le fil.
 * - `lier` : à l'inscription, le compte tout juste créé est rattaché au parcours du navigateur qui l'a créé
 *   (src/auth.js, enrollAb). Un compte d'avant, ou déjà rattaché, ne change pas.
 * - `action` : une action dans l'app (src/app/mesure.js), comptée sur le compte connecté.
 * - `detail` et `personne` : les lectures de l'admin, réservées aux adresses d'ADMIN_EMAILS (null pour tout autre
 *   compte). Lignes brutes : la page compte, comme admin › Mesure.
 */
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { liveUserId } from "./session";
import { ENROLL_WINDOW_MS, VISITOR_RE } from "./abMath";
import { TEST, isAdmin } from "./admin";
import { formuleOf, hasAccess } from "./whop";
import { applyAction, applyPage, cleanProps, type ParcoursDoc, type UsageDoc } from "./mesureMath";

const DAY = 86_400_000;
const propsV = v.record(v.string(), v.union(v.string(), v.number(), v.boolean()));

/** Sans les champs absents : Convex refuse `undefined` dans un document. */
function defined<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, x]) => x !== undefined)) as T;
}

const parcoursOf = (ctx: QueryCtx, visiteur: string) => ctx.db.query("parcours").withIndex("by_v", (q) => q.eq("v", visiteur)).first();

export const page = internalMutation({
  args: { e: v.string(), v: v.string(), b: v.union(v.literal("A"), v.literal("B"), v.null()), f: v.boolean(), p: propsV, robot: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    const cur = await parcoursOf(ctx, a.v);
    let kept: ParcoursDoc | null = null;
    if (cur) {
      const { _id, _creationTime, u, ...rest } = cur;
      kept = rest;
    }
    const next = applyPage(kept, { event: a.e, visitor: a.v, bras: a.b, forced: a.f, props: a.p, robot: a.robot === true }, Date.now());
    if (cur) await ctx.db.replace(cur._id, defined({ ...next, u: cur.u }));
    else await ctx.db.insert("parcours", defined(next));
    await ctx.db.insert("traces", defined({ v: a.v, e: a.e, p: Object.keys(a.p).length ? a.p : undefined }));
  },
});

/** Rattache un compte tout juste créé au parcours de son navigateur (une fois). Rend true s'il vient de l'être. */
async function link(ctx: MutationCtx, userId: Id<"users">, visiteur: string): Promise<boolean> {
  if (!VISITOR_RE.test(visiteur)) return false;
  const user = await ctx.db.get(userId);
  if (!user || Date.now() - user._creationTime > ENROLL_WINDOW_MS) return false;
  const p = await parcoursOf(ctx, visiteur);
  if (!p || p.u) return false;
  if (await ctx.db.query("parcours").withIndex("by_u", (q) => q.eq("u", userId)).first()) return false;
  await ctx.db.patch(p._id, { u: userId });
  await ctx.db.insert("traces", { v: visiteur, u: userId, e: "inscription" });
  return true;
}

export const lier = mutation({
  args: { visiteur: v.string() },
  handler: async (ctx, { visiteur }) => {
    const userId = await liveUserId(ctx);
    return userId === null ? false : link(ctx, userId, visiteur);
  },
});

export const action = mutation({
  args: { e: v.string(), p: v.optional(v.any()), v: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const userId = await liveUserId(ctx);
    if (userId === null) return;
    const props = cleanProps(a.p);
    if (!props) return;
    const cur = await ctx.db.query("usages").withIndex("by_u", (q) => q.eq("u", userId)).first();
    const kept: UsageDoc | null = cur ? { jours: cur.jours, dernier: cur.dernier, n: cur.n, premiere: cur.premiere, verrous: cur.verrous } : null;
    const next = applyAction(kept, a.e, props, Date.now());
    if (!next) return;
    if (cur) await ctx.db.replace(cur._id, defined({ u: userId, ...next }));
    else await ctx.db.insert("usages", defined({ u: userId, ...next }));
    const visiteur = typeof a.v === "string" && VISITOR_RE.test(a.v) ? a.v : undefined;
    await ctx.db.insert("traces", defined({ u: userId, v: visiteur, e: a.e, p: Object.keys(props).length ? props : undefined }));
  },
});

/** Ce que l'admin › Détail lit d'un coup. */
export const detail = query({
  args: {},
  handler: async (ctx) => {
    if (!(await isAdmin(ctx))) return null;
    const now = Date.now();
    const users = (await ctx.db.query("users").collect()).map((u) => ({
      id: u._id as string, t: u._creationTime, email: u.email ?? "", test: TEST.test(u.email ?? ""),
      bras: u.abOnboarding ?? null, force: u.abForce === true, visiteur: u.abVisiteur ?? null,
    }));
    const tous = await ctx.db.query("parcours").collect();
    // Les robots (convex/abMath.ts, estRobot) : hors de tous les calculs ; seuls ceux tirés au sort sont comptés, pour
    // la page A/B (bras, langue, appareil, et l'arrivée pour la période choisie).
    const robots = tous.filter((p) => p.robot === true && p.b && p.x !== undefined && !p.f)
      .map((p) => ({ b: p.b ?? null, langue: p.langue ?? null, appareil: p.appareil ?? null, t0: p.t0 }));
    const parcours = tous.filter((p) => p.robot !== true).map((p) => ({
      v: p.v, t0: p.t0, dernier: p.dernier, u: (p.u as string | undefined) ?? null, b: p.b ?? null, f: p.f === true, x: p.x ?? null,
      langue: p.langue ?? null, appareil: p.appareil ?? null, origine: p.origine ?? null, page: p.page ?? null,
      ecrans: p.ecrans ?? null, reponses: p.reponses ?? null, paywall: p.paywall ?? null, payer: p.payer ?? null,
    }));
    const usages = (await ctx.db.query("usages").collect()).map((x) => ({
      u: x.u as string, jours: x.jours, dernier: x.dernier, n: x.n, premiere: x.premiere ?? null, verrous: x.verrous ?? null,
    }));
    // Le premier clic sur payer de chaque compte : le premier lien de paiement Whop créé pour lui.
    const clics = new Map<string, number>();
    for (const c of await ctx.db.query("checkoutLinks").collect()) {
      const k = c.userId as string;
      clics.set(k, Math.min(clics.get(k) ?? Infinity, c.at));
    }
    const paiements = (await ctx.db.query("whopPayments").collect())
      .filter((p) => p.userId !== null && p.status === "paid")
      .map((p) => ({ u: p.userId as string, t: p.createdAt, total: Number(p.total ?? 0) || 0, devise: (p.currency ?? "eur").toLowerCase() }));
    const subs: Doc<"subscriptions">[] = await ctx.db.query("subscriptions").collect();
    const abonnes = subs.filter((s) => s.userId !== null).map((s) => ({ u: s.userId as string, actif: hasAccess(s), annuel: formuleOf(s) === "annuel", vie: formuleOf(s) === "vie", t: s._creationTime }));

    // Les abonnés, cette semaine : ce que chacun a fait dans l'app ces 7 derniers jours (fil brut, par compte). La page
    // en tire les médianes.
    const since = now - 7 * DAY;
    const semaine: { u: string; n: Record<string, number> }[] = [];
    for (const u of new Set(abonnes.filter((s) => s.actif).map((s) => s.u))) {
      const rows = await ctx.db.query("traces").withIndex("by_u", (q) => q.eq("u", u as Id<"users">).gte("_creationTime", since)).take(2000);
      const n: Record<string, number> = {};
      for (const r of rows) if ((r.t ?? r._creationTime) >= since) n[r.e] = (n[r.e] ?? 0) + 1; // pas un événement rattrapé
      semaine.push({ u, n });
    }
    return { now, users, parcours, robots, usages, clics: [...clics].map(([u, t]) => ({ u, t })), paiements, abonnes, semaine };
  },
});

/** Le parcours d'une personne, minute par minute : avant son compte (son navigateur) et après (son compte). */
export const personne = query({
  args: { u: v.id("users") },
  handler: async (ctx, { u }) => {
    if (!(await isAdmin(ctx))) return null;
    const user = await ctx.db.get(u);
    if (!user) return null;
    const p = (await ctx.db.query("parcours").withIndex("by_u", (q) => q.eq("u", u)).first())
      ?? (user.abVisiteur ? await parcoursOf(ctx, user.abVisiteur) : null);
    const avant = p ? await ctx.db.query("traces").withIndex("by_v", (q) => q.eq("v", p.v)).take(400) : [];
    const apres = await ctx.db.query("traces").withIndex("by_u", (q) => q.eq("u", u)).order("desc").take(400);
    const seen = new Set<string>();
    const traces = [...avant, ...apres]
      .filter((r) => (seen.has(r._id) ? false : (seen.add(r._id), true)))
      .map((r) => ({ t: r.t ?? r._creationTime, e: r.e, p: r.p ?? null })) // t : l'heure d'un événement rattrapé (convex/rattrapage.ts)
      .sort((a, b) => a.t - b.t);
    const google = (await ctx.db.query("authAccounts").withIndex("userIdAndProvider", (q) => q.eq("userId", u)).collect()).some((a) => a.provider === "google");
    return { traces, google, inscrit: user._creationTime };
  },
});
