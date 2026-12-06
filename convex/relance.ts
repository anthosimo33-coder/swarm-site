import { v } from "convex/values";
import { httpAction, internalAction, internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { isTestAddress, sendMail } from "./mail";
import { offerMail, parisHour, unsubscribePage, type Lang } from "./mailTemplates";
import { KOPYCAT, PLANS, hasAccess, isOfferPlan, offerPlan, paymentLink } from "./whop";
import type { Prix } from "./abMath";

/**
 * Les e-mails de relance (décision du fondateur, 06/12/2026) : un compte inscrit qui n'a pas payé reçoit, à partir de
 * J+1, trois e-mails pour son 1er mois de Kopycat Pro à -50 % (14,99 au lieu de 29,99, puis 29,99 par mois) :
 *   1. 24 h après l'inscription, entre 8 h et 21 h (Paris) : l'offre, ouverte 72 h ;
 *   2. 48 h après le 1er (il reste 24 h) ;
 *   3. le dernier jour, 6 h avant la fin (lastMailAt).
 * Les comptes d'avant la mise en ligne y entrent aussi (le curseur part de zéro). La relance s'arrête dès que le compte
 * paie, se désinscrit ou est fermé. La fin est réelle : passé `endsAt`, le lien de l'e-mail mène aux tarifs normaux.
 *
 * Le lien de l'e-mail (www.kopycat.io/offre/<clé>, réécrit par vercel.json vers ce backend) ouvre directement le paiement
 * Whop au tarif de l'offre (whop.PLANS.moitie), sans connexion : la clé suffit, et le paiement est relié au compte par
 * la donnée `kopycat_user`, comme dans l'app. Chaque e-mail porte un lien de désinscription (et l'en-tête
 * List-Unsubscribe) : un e-mail commercial l'exige.
 *
 * Arrêt d'urgence sans déploiement : variable RELANCE_OFF=1 sur le déploiement. Rien ne part tant que les tarifs de
 * l'offre n'existent pas chez Whop (whop.creerTarifsMoitie, puis leurs ids dans PLANS).
 */

const H = 3_600_000;
/** Le 1er e-mail : 24 h après l'inscription. */
export const ATTENTE = 24 * H;
/** L'offre est ouverte 72 h après le 1er e-mail. */
export const DUREE = 72 * H;
/** Le 2e e-mail : 48 h après le 1er. */
export const RAPPEL = 48 * H;
/** Le 3e e-mail : 6 h avant la fin. */
export const DERNIER = 6 * H;
/** Heures de Paris où un 1er e-mail peut partir : de 8 h à 21 h. */
export const FENETRE = [8, 21] as const;
const VERROU = 10 * 60_000;
const REESSAI = 30 * 60_000;
const PAR_PASSAGE = 40;
/** Resend : 2 requêtes par seconde au plus. */
const ESPACE_MS = 600;
/**
 * Au plus 60 e-mails d'offre par 24 h (RELANCE_MAX_JOUR pour changer) : le quota d'envoi de Resend est partagé avec les
 * e-mails du compte (code du mot de passe oublié, bienvenue), qu'une vague d'offres ne doit jamais bloquer. Au-delà,
 * les e-mails attendent leur tour (nouvel essai toutes les 30 min).
 */
const maxPerDay = () => Number(process.env.RELANCE_MAX_JOUR) || 60;

/** La fin de l'offre : 72 h après le 1er e-mail, à l'heure pleine suivante (« à 15 h » plutôt que « à 14 h 37 »). */
export const endOf = (start: number) => Math.ceil((start + DUREE) / H) * H;
/** Un 1er e-mail ne part qu'entre 8 h et 21 h, heure de Paris. */
export const inWindow = (now: number) => { const h = parisHour(now); return h >= FENETRE[0] && h < FENETRE[1]; };
/** Le prochain 8 h du matin, heure de Paris. */
export function nextMorning(now: number): number {
  let t = Math.ceil(now / H) * H;
  while (parisHour(t) !== FENETRE[0]) t += H;
  return t;
}
/**
 * Quand part le 3e e-mail : 6 h avant la fin. Si ça tombe avant 8 h (Paris), à 8 h s'il reste alors au moins 2 h ; sinon
 * la veille à 20 h (l'e-mail dit « demain à 9 h »).
 */
export function lastMailAt(endsAt: number): number {
  const at = endsAt - DERNIER;
  const h = parisHour(at);
  if (h >= FENETRE[0] && h < FENETRE[1]) return at;
  if (h >= FENETRE[1]) return at - (h - 20) * H;
  const morning = Math.floor(endsAt / H) * H - (parisHour(endsAt) - FENETRE[0]) * H;
  return endsAt - morning >= 2 * H ? morning : morning - 12 * H;
}

const hexOf = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
/** 32 octets au hasard, en hexadécimal : la clé des liens des e-mails (tirée dans l'action, comme users.newToken). */
function newToken(): string {
  const buf = new Uint8Array(32);
  crypto.getRandomValues(buf);
  return hexOf(buf.buffer);
}
const TOKEN = /^[0-9a-f]{64}$/;

/** Le site des liens des e-mails : www.kopycat.io ; RELANCE_LIENS sur le dev (son adresse .convex.site, pour essayer). */
const linkBase = () => (process.env.RELANCE_LIENS || KOPYCAT).replace(/\/+$/, "");
const offerUrl = (token: string) => `${linkBase()}/offre/${token}`;
const unsubUrl = (token: string) => `${linkBase()}/desinscription/${token}`;

/** Pourquoi ce compte ne reçoit pas (ou plus) l'offre ; null s'il la reçoit. */
async function blocker(ctx: { db: QueryCtx["db"] }, userId: Id<"users">): Promise<string | null> {
  const u = await ctx.db.get(userId);
  if (!u) return "compte fermé";
  if (!u.email || isTestAddress(u.email)) return "exclu";
  if (u.promoOptOut) return "désinscrit";
  // Pro posé à la main (l'équipe) ou refusé : jamais d'offre.
  if (u.pro === true || u.proManual !== undefined) return "abonné";
  // Une adhésion, même finie : ce compte a déjà payé, ce n'est pas la cible.
  if (await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).first()) return "abonné";
  return null;
}

/** Passe en revue les comptes créés il y a plus de 24 h, dans l'ordre, une fois chacun : ceux qui n'ont pas payé entrent. */
export const enroll = internalMutation({
  args: { now: v.number() },
  handler: async (ctx, { now }): Promise<{ vus: number; entres: number }> => {
    const cur = await ctx.db.query("relanceCurseur").first();
    const users = await ctx.db.query("users")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", cur?.at ?? 0).lte("_creationTime", now - ATTENTE)).take(100);
    let entres = 0;
    for (const u of users) {
      if (await ctx.db.query("relances").withIndex("by_user", (q) => q.eq("userId", u._id)).first()) continue;
      if (await blocker(ctx, u._id)) continue;
      await ctx.db.insert("relances", { userId: u._id, etat: "en_cours", step: 0, nextAt: now });
      entres++;
    }
    const last = users.at(-1)?._creationTime;
    if (last !== undefined) {
      if (cur) await ctx.db.patch(cur._id, { at: last });
      else await ctx.db.insert("relanceCurseur", { at: last });
    }
    return { vus: users.length, entres };
  },
});

/** Les relances dont un e-mail est dû. */
export const due = internalQuery({
  args: { now: v.number(), limit: v.number() },
  handler: async (ctx, { now, limit }) =>
    (await ctx.db.query("relances").withIndex("by_etat_next", (q) => q.eq("etat", "en_cours").lte("nextAt", now)).take(limit)).map((r) => r._id),
});

/** `prix` : le bras du test de prix du compte (convex/abMath.ts) ; « 19 » reçoit l'offre à 9,99 puis 19,99. */
type Job = { mail: 1 | 2 | 3; to: string; lang: Lang; token: string | null; endsAt: number; prix: Prix };

/**
 * Prend un e-mail dû (verrou de 10 min contre un double envoi) et dit lequel envoyer ; null s'il n'y a rien à envoyer.
 * Le compte est relu à chaque e-mail : payé, désinscrit ou fermé, la relance s'arrête.
 */
export const claim = internalMutation({
  args: { id: v.id("relances"), now: v.number() },
  handler: async (ctx, { id, now }): Promise<Job | null> => {
    const r = await ctx.db.get(id);
    if (!r || r.etat !== "en_cours" || r.nextAt > now) return null;
    if (r.claimAt && now - r.claimAt < VERROU) return null;
    const stop = async (fin: string) => { await ctx.db.patch(id, { etat: "fini", fin, claimAt: undefined }); return null; };
    const why = await blocker(ctx, r.userId);
    if (why) return await stop(why);
    const u = (await ctx.db.get(r.userId))!;
    const base = { to: u.email!, lang: (u.lang ?? "fr") as Lang, token: r.token ?? null, prix: (u.abPrix === "19" ? "19" : "29") as Prix };
    let job: Job;
    if (r.step === 0) {
      if (!inWindow(now)) { await ctx.db.patch(id, { nextAt: nextMorning(now) }); return null; }
      job = { ...base, mail: 1, endsAt: endOf(now) };
    } else {
      const endsAt = r.endsAt!;
      if (now >= endsAt - H || r.step >= 3) return await stop(r.step >= 3 ? "3 e-mails" : "offre finie");
      job = { ...base, mail: r.step === 1 && now < lastMailAt(endsAt) ? 2 : 3, endsAt };
    }
    await ctx.db.patch(id, { claimAt: now });
    return job;
  },
});

/** Un e-mail est parti : l'étape suivante est planifiée (ou la relance finie après le 3e). */
export const sent = internalMutation({
  args: { id: v.id("relances"), mail: v.union(v.literal(1), v.literal(2), v.literal(3)), at: v.number(), token: v.string(), endsAt: v.number() },
  handler: async (ctx, { id, mail, at, token, endsAt }) => {
    if (mail === 1) await ctx.db.patch(id, { step: 1, token, startAt: at, endsAt, nextAt: at + RAPPEL, claimAt: undefined });
    else if (mail === 2) await ctx.db.patch(id, { step: 2, nextAt: lastMailAt(endsAt), claimAt: undefined });
    else await ctx.db.patch(id, { step: 3, etat: "fini", fin: "3 e-mails", nextAt: endsAt, claimAt: undefined });
  },
});

/** L'envoi a échoué (Resend en panne, quota du jour) : nouvel essai dans 30 min. */
export const failed = internalMutation({
  args: { id: v.id("relances"), at: v.number() },
  handler: async (ctx, { id, at }) => {
    await ctx.db.patch(id, { claimAt: undefined, nextAt: at + REESSAI });
  },
});

/** Toutes les 10 minutes (convex/crons.ts) : les nouveaux comptes entrent, les e-mails dus partent. */
export const tick = internalAction({
  args: {},
  handler: async (ctx): Promise<string> => {
    if (process.env.RELANCE_OFF === "1") return "arrêtée (RELANCE_OFF=1)";
    const plans = { eur: offerPlan("eur"), usd: offerPlan("usd") };
    if (!plans.eur || !plans.usd) return "tarifs de l'offre pas encore créés chez Whop : rien n'est envoyé";
    const { entres } = await ctx.runMutation(internal.relance.enroll, { now: Date.now() });
    const ids: Id<"relances">[] = await ctx.runQuery(internal.relance.due, { now: Date.now(), limit: PAR_PASSAGE });
    let envoyes = 0, rates = 0, plafond = false;
    for (const id of ids) {
      const job: Job | null = await ctx.runMutation(internal.relance.claim, { id, now: Date.now() });
      if (!job) continue;
      if (!(await ctx.runMutation(internal.authLimits.hit, { key: "relance:e-mails", max: maxPerDay(), windowMs: 24 * H }))) {
        await ctx.runMutation(internal.relance.failed, { id, at: Date.now() });
        plafond = true;
        break;
      }
      const token = job.token ?? newToken();
      // Le tarif de l'offre suit le bras de prix du compte ; celui du bras « 19 » pas encore créé : l'e-mail attend.
      const plan = offerPlan(job.lang === "en" ? "usd" : "eur", job.prix);
      const at = Date.now();
      if (!plan) {
        console.error(`[relance] pas de tarif d'offre pour le bras ${job.prix} (${job.lang}) : e-mail ${job.mail} remis à plus tard`);
        await ctx.runMutation(internal.relance.failed, { id, at });
        rates++;
        continue;
      }
      try {
        const mail = offerMail({ step: job.mail, email: job.to, now: at, endsAt: job.endsAt, href: offerUrl(token), unsub: unsubUrl(token), offre: plan.initial!, normal: plan.price, lang: job.lang });
        await sendMail(job.to, mail, `offre-moitie-${job.mail}`, { "List-Unsubscribe": `<${unsubUrl(token)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });
        await ctx.runMutation(internal.relance.sent, { id, mail: job.mail, at, token, endsAt: job.endsAt });
        envoyes++;
      } catch (e) {
        console.error(`[relance] e-mail ${job.mail} non envoyé : ${String(e).slice(0, 300)}`);
        await ctx.runMutation(internal.relance.failed, { id, at });
        rates++;
      }
      await new Promise((res) => setTimeout(res, ESPACE_MS));
    }
    const note = `relance : ${entres} compte(s) entré(s), ${envoyes} e-mail(s) envoyé(s), ${rates} raté(s)${plafond ? `, plafond de ${maxPerDay()} par 24 h atteint` : ""}`;
    if (entres || envoyes || rates) console.log(note);
    return note;
  },
});

// ─── Les liens des e-mails ───

/** Le clic sur le lien de paiement : compté ; rend ce qu'il faut pour ouvrir le paiement (ou null : clé inconnue). */
export const click = internalMutation({
  args: { token: v.string(), now: v.number() },
  handler: async (ctx, { token, now }) => {
    const r = await ctx.db.query("relances").withIndex("by_token", (q) => q.eq("token", token)).first();
    const u = r && (await ctx.db.get(r.userId));
    if (!r || !u) return null;
    await ctx.db.patch(r._id, { clics: (r.clics ?? 0) + 1, dernierClic: now });
    const subs = await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", r.userId)).collect();
    return { userId: r.userId, lang: (u.lang ?? "fr") as Lang, pro: u.pro === true || subs.some(hasAccess), open: !!r.endsAt && now < r.endsAt, prix: (u.abPrix === "19" ? "19" : "29") as Prix };
  },
});

const tokenIn = (req: Request, prefix: string) => {
  const t = new URL(req.url).pathname.slice(prefix.length).replace(/\/+$/, "");
  return TOKEN.test(t) ? t : null;
};
const redirect = (url: string) => new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });

/**
 * GET /offre/<clé> : le paiement Whop au tarif de l'offre, si elle est encore ouverte. Finie : les tarifs normaux. Déjà
 * abonné : l'app. Clé inconnue, ou Whop qui ne répond pas : les tarifs (le site, jamais une page d'erreur).
 */
export const offre = httpAction(async (ctx, req) => {
  const token = tokenIn(req, "/offre/");
  const r = token ? await ctx.runMutation(internal.relance.click, { token, now: Date.now() }) : null;
  const pricing = `${KOPYCAT}${r?.lang === "en" ? "/en/pricing" : "/tarifs"}`;
  if (!r) return redirect(pricing);
  if (r.pro) return redirect(`${KOPYCAT}/app`);
  const plan = offerPlan(r.lang === "en" ? "usd" : "eur", r.prix);
  if (!r.open || !plan) return redirect(pricing);
  try {
    return redirect(await paymentLink(ctx, r.userId, plan, KOPYCAT, Date.now()));
  } catch (e) {
    console.error(`[relance] lien de paiement de l'offre : ${String(e).slice(0, 300)}`);
    return redirect(pricing);
  }
});

/** La personne derrière une clé, pour la page de désinscription. */
export const byToken = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const r = await ctx.db.query("relances").withIndex("by_token", (q) => q.eq("token", token)).first();
    const u = r && (await ctx.db.get(r.userId));
    return u ? { email: u.email ?? "", lang: (u.lang ?? "fr") as Lang, optedOut: !!u.promoOptOut } : null;
  },
});

/** Désinscrit des offres : plus aucun e-mail de relance, maintenant ni plus tard. */
export const unsubscribe = internalMutation({
  args: { token: v.string(), now: v.number() },
  handler: async (ctx, { token, now }) => {
    const r = await ctx.db.query("relances").withIndex("by_token", (q) => q.eq("token", token)).first();
    const u = r && (await ctx.db.get(r.userId));
    if (!r || !u) return null;
    if (!u.promoOptOut) await ctx.db.patch(u._id, { promoOptOut: now });
    if (r.etat === "en_cours") await ctx.db.patch(r._id, { etat: "fini", fin: "désinscrit", claimAt: undefined });
    return { email: u.email ?? "", lang: (u.lang ?? "fr") as Lang };
  },
});

const page = (html: string, status = 200) => new Response(html, {
  status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" },
});
const langOf = (req: Request): Lang => (/^fr/i.test(req.headers.get("accept-language") ?? "fr") ? "fr" : "en");

/**
 * /desinscription/<clé> : GET montre la page avec son bouton (un robot qui ouvre les liens d'un e-mail ne désinscrit
 * personne) ; POST désinscrit, que ce soit le bouton ou le désabonnement en un clic des messageries (RFC 8058).
 */
export const desinscription = httpAction(async (ctx, req) => {
  const token = tokenIn(req, "/desinscription/");
  if (req.method === "POST") {
    const r = token ? await ctx.runMutation(internal.relance.unsubscribe, { token, now: Date.now() }) : null;
    return r ? page(unsubscribePage("done", r.lang, r.email)) : page(unsubscribePage("unknown", langOf(req)), 404);
  }
  const r = token ? await ctx.runQuery(internal.relance.byToken, { token }) : null;
  if (!r) return page(unsubscribePage("unknown", langOf(req)), 404);
  return page(unsubscribePage(r.optedOut ? "done" : "ask", r.lang, r.email));
});

// ─── Le bilan (terminal) ───

/** Où en est la relance : `npx convex run relance:bilan` (lecture seule, sans adresse). */
export const bilan = internalQuery({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("relances").collect();
    const count = (f: (r: (typeof rows)[number]) => unknown) => rows.reduce<Record<string, number>>((m, r) => { const k = String(f(r)); m[k] = (m[k] ?? 0) + 1; return m; }, {});
    let payes = 0;
    for (const r of rows) {
      const subs = await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", r.userId)).collect();
      if (subs.some((s) => isOfferPlan(s.variantId))) payes++;
    }
    return {
      relances: rows.length, parEtat: count((r) => r.etat), emailsEnvoyes: count((r) => r.step), fins: count((r) => r.fin ?? "-"),
      cliqueurs: rows.filter((r) => (r.clics ?? 0) > 0).length, payesAuTarifDeLOffre: payes,
      tarifs: { eur: PLANS.moitie.id || null, usd: PLANS.moitieUsd.id || null, eur19: PLANS.moitie19.id || null, usd19: PLANS.moitie19Usd.id || null },
    };
  },
});
