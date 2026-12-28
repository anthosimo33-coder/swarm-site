import { ConvexError, v } from "convex/values";
import { liveUserId, liveUserIdInAction } from "./session";
import { backgroundOff, salesOff } from "./background";
import { internal } from "./_generated/api";
import { prixProps, testProps, type Prix } from "./abMath";
import type { Id } from "./_generated/dataModel";
import {
  action,
  httpAction,
  internalAction,
  internalMutation,
  internalQuery,
  query,
  type ActionCtx,
  type MutationCtx,
} from "./_generated/server";

/**
 * Paiement Whop (19/11). Lu dans la doc Whop (API v1) le 19/11 :
 * - un lien de paiement = POST /checkout_configurations { account_id, variant_id, metadata, redirect_url } → purchase_url ;
 *   la donnée `metadata` est recopiée sur l'adhésion (membership) et les paiements : c'est elle qui relie l'achat au
 *   compte Kopycat (`kopycat_user`), l'adhésion ne portant pas l'e-mail de l'acheteur ;
 * - « plan » s'appelle « variant » dans l'API (id plan_…) ; GET /variants pour les lister ;
 * - résilier en fin de période = POST /memberships/{id}/cancel { cancel_at_period_end: true } (SANS ce champ, l'accès
 *   est coupé tout de suite) ; reprendre = PATCH /memberships/{id} { cancel_at_period_end: false } ;
 * - webhooks signés selon Standard Webhooks (webhook-id, webhook-timestamp, webhook-signature « v1,<base64> »).
 * L'accès vient du webhook (ou de la relecture de l'adhésion), jamais de la page de retour.
 */
const API = "https://api.whop.com/api/v1";
const ACCOUNT = "biz_iv3yoN0Wnx23qG";
const PRODUCT = "prod_WtWqNkTHQMRA9";
/** Statuts d'adhésion qui donnent accès à Kopycat Pro. past_due : Whop relance la carte 5 jours avant d'annuler. */
export const ACCESS = new Set(["active", "trialing", "past_due"]);
/**
 * Un statut donne-t-il l'accès, pour ce tarif ? En plus d'ACCESS, « completed » au plan à vie : d'après la doc Whop (API
 * v1, adhésions, lue le 09/12/2026), c'est le statut d'un achat unique qui garde l'accès (« One-time purchase that keeps
 * access »). Sur un autre tarif, « completed » n'ouvre rien.
 */
export const grantsAccess = (status: string, variantId?: string | null) => ACCESS.has(status) || (status === "completed" && isLifetimePlan(variantId));
/** Une adhésion rangée donne-t-elle l'accès ? Son statut, sauf accès coupé pour remboursement ou litige (audit S10). */
export const hasAccess = (s: { status: string; revokedAt?: number; variantId?: string | null }) => grantsAccess(s.status, s.variantId) && !s.revokedAt;

type Json = Record<string, any>;

async function whopApi(path: string, init: { method?: string; body?: Json } = {}): Promise<any> {
  const key = process.env.WHOP_API_KEY;
  if (!key) throw new Error("WHOP_API_KEY absente");
  const res = await fetch(API + path, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(15_000), // audit Q27 : une API Whop qui traîne ne bloque plus le webhook jusqu'à la coupure
  });
  const text = await res.text();
  let body: any = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* réponse non JSON */
  }
  if (!res.ok) throw new Error(`Whop ${res.status} ${init.method ?? "GET"} ${path} : ${String(typeof body === "string" ? body : JSON.stringify(body)).slice(0, 300)}`);
  return body;
}

/** Une date Whop (ISO 8601 ou secondes Unix) en millisecondes ; null si absente. */
function toMs(x: unknown): number | null {
  if (x === null || x === undefined || x === "") return null;
  if (typeof x === "number") return x < 1e12 ? x * 1000 : x;
  const n = Number(x);
  if (Number.isFinite(n)) return n < 1e12 ? n * 1000 : n;
  const t = Date.parse(String(x));
  return Number.isFinite(t) ? t : null;
}
const money = (m: any): string | null => (m && typeof m === "object" ? (m.amount != null ? String(m.amount) : null) : m != null ? String(m) : null);
const moneyCurrency = (m: any, fallback: any): string | null => (m && typeof m === "object" && m.currency ? String(m.currency) : fallback ? String(fallback) : null);

// ─── Les tarifs (variants) du produit Kopycat Pro ───

type Variant = { id: string; title?: string | null; billing_period?: number | null; billing_type?: string; visibility?: string; renewal_price?: number; initial_price?: number; trial_period_days?: number | null; expiration_days?: number | null; currency?: string; tax_type?: string; product?: { id?: string } };

/**
 * Black Friday (audit du 19/11, Q1 ; décision du 20/11) : l'annuel à 179,88 € jusqu'au 30/11 à minuit (Paris), puis au
 * prix normal, 359,88 € (12 × 29,99 €). La date est la même que celle des canevas (bfLeft dans design/…) ; le tarif
 * Whop est choisi ici, par la date du serveur, jamais d'après le client. Avant, le premier tarif annuel visible était
 * pris : l'annuel serait resté vendu 179,88 € après la fin annoncée.
 */
export const BF_END = Date.parse("2026-12-01T00:00:00+01:00");
/** Les tarifs en dollars (site anglais, 01/12/2026) : mêmes chiffres qu'en euros. */
export const USD_PRICES = { mensuel: { price: 29.99, days: 30 }, annuel: { price: 359.88, days: 365 } } as const;

/**
 * Les tarifs Whop de Kopycat Pro, fixés (audit Q26) : jamais choisis par une recherche (« le premier tarif visible
 * d'au moins 360 jours » pouvait vendre n'importe quel prix). Chacun est relu chez Whop avant de servir, et refusé si
 * son produit, son prix, sa période ou sa devise ont changé. L'annuel à 359,88 € a été créé le 20/11 (creerAnnuelNormal),
 * masqué : la liste publique des tarifs ne le montre pas, d'où les ids fixés.
 */
export const PLANS = {
  mensuel: { id: "plan_ilOWoZwgoZGwK", price: 29.99, days: 30, currency: "eur" },
  annuelBlackFriday: { id: "plan_ZxcFeAaIiBMk1", price: 179.88, days: 365, currency: "eur" },
  annuel: { id: "plan_e3kvvjsKXFANv", price: 359.88, days: 365, currency: "eur" },
  // Le site anglais (décision du 01/12/2026) : les mêmes chiffres en dollars, créés le 01/12 par creerTarifsDollar
  // (masqués, taxe incluse et prix initial recopiés des tarifs en euros, relus après création).
  mensuelUsd: { id: "plan_dufL2sMMZiLe9", price: USD_PRICES.mensuel.price, days: USD_PRICES.mensuel.days, currency: "usd" },
  annuelUsd: { id: "plan_1PNPDY6FCTWuU", price: USD_PRICES.annuel.price, days: USD_PRICES.annuel.days, currency: "usd" },
  // L'offre des e-mails de relance (décision du fondateur, 06/12/2026, convex/relance.ts) : le 1er mois à -50 %, puis le
  // mensuel au prix normal. Chez Whop, un essai PAYANT : 30 jours d'essai, `initial_price` 14,99 (seul dû pendant l'essai,
  // d'après la doc des variants), puis 29,99 tous les 30 jours. Masqués, vendus seulement par le lien des e-mails. Créés
  // par creerTarifsMoitie le 06/12/2026 (relus : masqués, taxe incluse, 14,99 puis 29,99, essai 30 j). Sans id, la relance
  // n'envoie rien (relance.tick). Page Whop vue le 06/12 : « €14.99, then €29.99 per month starting <date> ».
  moitie: { id: "plan_QlMjVQu2Z7jra", price: 29.99, days: 30, currency: "eur", initial: 14.99, trialDays: 30 },
  moitieUsd: { id: "plan_seUZQv4mNvvho", price: USD_PRICES.mensuel.price, days: 30, currency: "usd", initial: 14.99, trialDays: 30 },
  // Le bras « 19 » du test de prix (décision du fondateur, 06/12/2026, convex/abMath.ts TEST_PRIX) : le mensuel à 19,99,
  // l'annuel à 239,88 (12 mois au prix du mensuel, comme 359,88 = 12 × 29,99), la relance à 9,99 puis 19,99. Masqués,
  // vendus seulement aux comptes du bras (planFor, offerPlan). Créés le 06/12/2026 par creerTarifsPrix19 et relus ok ; un id
  // vidé ici, et un compte du bras ne peut plus payer (TARIF_INDISPONIBLE) au lieu de payer 29,99.
  mensuel19: { id: "plan_fVcQD6lt31Iy8", price: 19.99, days: 30, currency: "eur" },
  annuel19: { id: "plan_9fOZuMvONF1Ji", price: 239.88, days: 365, currency: "eur" },
  mensuel19Usd: { id: "plan_r9eDDhACaX57Y", price: 19.99, days: 30, currency: "usd" },
  annuel19Usd: { id: "plan_NVuiBUgNyktVW", price: 239.88, days: 365, currency: "usd" },
  moitie19: { id: "plan_Zis8G0nKqoxYi", price: 19.99, days: 30, currency: "eur", initial: 9.99, trialDays: 30 },
  moitie19Usd: { id: "plan_ITaNxkzNXpqEY", price: 19.99, days: 30, currency: "usd", initial: 9.99, trialDays: 30 },
  // L'annuel à -40 % (décision du fondateur, 07/12/2026) : 12 mois à 17,99 € (215,88 €) dans le bras « 29 », 12 mois à
  // 11,99 € (143,88 €) dans le bras « 19 », en euros et en dollars. Masqués, recopiés des annuels actuels par
  // creerTarifsAnnuelMoins40 le 07/12/2026 et relus ok. Vendus par planFor à partir d'ANNUEL_MOINS40_DEPUIS, dans les deux bras du test A/B.
  annuelMoins40: { id: "plan_5u7sahwX5U7Mq", price: 215.88, days: 365, currency: "eur" },
  annuelMoins40Usd: { id: "plan_ufJ8p9dGcxV96", price: 215.88, days: 365, currency: "usd" },
  annuel19Moins40: { id: "plan_wKT3yQeXLuSCB", price: 143.88, days: 365, currency: "eur" },
  annuel19Moins40Usd: { id: "plan_ezsksCkt0cIBJ", price: 143.88, days: 365, currency: "usd" },
  // Le plan à vie (décision du fondateur, 09/12/2026) : il remplace l'annuel. 49 € ou 59 $, payés une fois, l'accès sans
  // fin ; le même prix dans les deux bras du test de prix. Chez Whop, un tarif « one_time » sans date d'expiration : le
  // prix est dans `initial_price`, sans période ni prix de renouvellement (Whop y met 0). Masqués, créés par
  // creerTarifsAVie le 09/12/2026 et relus ok.
  vie: { id: "plan_TOG2vPAocMiOJ", price: 49, days: 0, currency: "eur", once: true },
  vieUsd: { id: "plan_BruIgkpsx0WdR", price: 59, days: 0, currency: "usd", once: true },
} satisfies Record<string, Plan>;
export type Devise = "eur" | "usd";
/**
 * Un tarif fixé. `initial` et `trialDays` : relus aussi chez Whop quand ils sont donnés (l'offre du 1er mois). `once` : un
 * paiement unique, l'accès à vie (`days` vaut alors 0, il n'y a pas de période).
 */
export type Plan = { id: string; price: number; days: number; currency: Devise; initial?: number; trialDays?: number; once?: true };
export const KNOWN_PLANS: ReadonlyMap<string, Plan> = new Map(Object.values(PLANS as Record<string, Plan>).filter((p) => p.id).map((p) => [p.id, p]));
/**
 * Le tarif de l'offre du 1er mois à -50 %, dans la devise et le bras de prix du compte (convex/abMath.ts : « 19 » →
 * 9,99 puis 19,99) ; null tant qu'il n'est pas créé chez Whop.
 */
export const offerPlan = (devise: Devise, prix: Prix = "29"): Plan | null => {
  const p: Plan = prix === "19" ? (devise === "usd" ? PLANS.moitie19Usd : PLANS.moitie19) : devise === "usd" ? PLANS.moitieUsd : PLANS.moitie;
  return p.id ? p : null;
};
/** Une adhésion à l'offre (les deux bras du test de prix) : pendant son essai payant (le 1er mois, déjà payé), elle est montrée « active ». */
export const isOfferPlan = (variantId: string | null | undefined) =>
  !!variantId && [PLANS.moitie, PLANS.moitieUsd, PLANS.moitie19, PLANS.moitie19Usd].some((p: Plan) => !!p.id && p.id === variantId);
/** Une adhésion au plan à vie (payé une fois, rien à renouveler ni à résilier). */
export function isLifetimePlan(variantId: string | null | undefined): boolean {
  return !!variantId && [PLANS.vie, PLANS.vieUsd].some((p: Plan) => !!p.id && p.id === variantId);
}
/** La formule d'une adhésion rangée : le plan à vie se lit sur son tarif, l'annuel sur sa période. */
export const formuleOf = (s: { variantId?: string | null; periodDays?: number | null }): "vie" | "annuel" | "mensuel" =>
  isLifetimePlan(s.variantId) ? "vie" : (s.periodDays ?? 0) >= 360 ? "annuel" : "mensuel";
export type Formule = "mensuel" | "annuel" | "vie";
export const PRICES = { mensuel: PLANS.mensuel.price, annuelBlackFriday: PLANS.annuelBlackFriday.price, annuel: PLANS.annuel.price };
/**
 * Le tarif d'une formule à cette date, dans la devise de la page (le dollar n'a pas eu de Black Friday) et le bras de prix
 * du compte (convex/abMath.ts ; absent : « 29 », les tarifs d'avant le test).
 */
/** Depuis quand l'annuel se vend à -40 % (même date que les écrans : design/…/Formules, Plan, Tarifs, Reglages, `m40`). */
export const ANNUEL_MOINS40_DEPUIS = Date.parse("2026-12-07T00:00:00+01:00");
/**
 * « vie » : le plan à vie (09/12/2026), le même dans les deux bras du test de prix. « annuel » ne se vend plus depuis les
 * écrans ; il reste servi à une page restée ouverte d'avant, au prix qu'elle affiche.
 */
export const planFor = (formule: Formule, now: number, devise: Devise = "eur", prix: Prix = "29"): Plan =>
  formule === "vie" ? (devise === "usd" ? PLANS.vieUsd : PLANS.vie)
  : formule === "annuel" && now >= ANNUEL_MOINS40_DEPUIS
    ? (prix === "19" ? (devise === "usd" ? PLANS.annuel19Moins40Usd : PLANS.annuel19Moins40) : devise === "usd" ? PLANS.annuelMoins40Usd : PLANS.annuelMoins40)
    : prix === "19" ? (devise === "usd" ? (formule === "mensuel" ? PLANS.mensuel19Usd : PLANS.annuel19Usd) : formule === "mensuel" ? PLANS.mensuel19 : PLANS.annuel19)
    : devise === "usd" ? (formule === "mensuel" ? PLANS.mensuelUsd : PLANS.annuelUsd)
    : formule === "mensuel" ? PLANS.mensuel : now < BF_END ? PLANS.annuelBlackFriday : PLANS.annuel;
export const priceFor = (formule: Formule, now: number, devise: Devise = "eur", prix: Prix = "29") => planFor(formule, now, devise, prix).price;
const cents = (x: unknown) => Math.round(Number(x) * 100);

/** Les tarifs du produit, masqués compris (par account_id : la liste par product_ids seul ne rend que les visibles). */
async function listVariants(): Promise<Variant[]> {
  const pick = (b: any): Variant[] => (Array.isArray(b) ? b : Array.isArray(b?.data) ? b.data : []);
  return pick(await whopApi(`/variants?account_id=${ACCOUNT}&product_ids=${PRODUCT}&first=100`)).filter((x) => !x.product?.id || x.product.id === PRODUCT);
}

/** Le tarif `plan` relu chez Whop ; null s'il n'existe pas, est archivé, ou ne correspond plus (produit, prix, période, devise). */
async function checkedVariant(plan: Plan): Promise<Variant | null> {
  if (!plan.id) return null; // pas encore créé chez Whop (les tarifs du test de prix avant creerTarifsPrix19)
  let x: Variant & { product_id?: string };
  try {
    x = await whopApi(`/variants/${plan.id}`);
  } catch (e) {
    if (/Whop 404/.test(String(e))) return null;
    throw e;
  }
  const product = x.product?.id ?? x.product_id ?? null;
  // L'offre du 1er mois : son prix d'entrée et la durée de son essai payant sont relus aussi (un essai devenu gratuit, ou
  // un prix d'entrée changé, vendrait autre chose que ce que disent les e-mails).
  const offer = plan.initial === undefined || (cents(x.initial_price) === cents(plan.initial) && (x.trial_period_days ?? 0) === plan.trialDays);
  // Le plan à vie : un paiement unique (« one_time »), son prix dans `initial_price`, sans expiration (sinon l'accès
  // finirait, ce que l'écran ne dit pas).
  const terms = plan.once
    ? x.billing_type === "one_time" && cents(x.initial_price) === cents(plan.price) && (x.expiration_days ?? null) === null
    : (x.billing_type ?? "renewal") === "renewal" && cents(x.renewal_price) === cents(plan.price) && Math.abs((x.billing_period ?? 0) - plan.days) <= 1 && offer;
  const fine = (!product || product === PRODUCT) && x.visibility !== "archived" && String(x.currency ?? "eur").toLowerCase() === plan.currency && terms;
  if (!fine) console.error(`[whop] tarif ${plan.id} ne correspond plus : ${JSON.stringify({ product, type: x.billing_type ?? null, prix: x.renewal_price, initial: x.initial_price ?? null, essai: x.trial_period_days ?? null, expiration: x.expiration_days ?? null, jours: x.billing_period, devise: x.currency, visibilite: x.visibility })}`);
  return fine ? x : null;
}

/**
 * A créé sur Whop, le 20/11, l'annuel au prix normal (PLANS.annuel), masqué, et planifié finBlackFriday. Gardé pour
 * le diagnostic : rend le tarif existant. Sans `apply`, rend ce qui serait envoyé s'il manquait.
 */
export const creerAnnuelNormal = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (ctx, { apply }): Promise<Json> => {
    const existing = await checkedVariant(PLANS.annuel);
    if (existing) return { deja: existing.id, visibilite: existing.visibility ?? null };
    const bf = await checkedVariant(PLANS.annuelBlackFriday);
    if (!bf) throw new Error("tarif annuel Black Friday introuvable : rien à copier");
    const initial = cents(bf.initial_price) === cents(bf.renewal_price) ? PRICES.annuel : bf.initial_price ?? 0;
    const body: Json = {
      account_id: ACCOUNT, product_id: PRODUCT, billing_type: "renewal", billing_period: 365, renewal_price: PRICES.annuel,
      initial_price: initial, currency: bf.currency ?? "eur", visibility: "hidden",
      ...(bf.tax_type ? { tax_type: bf.tax_type } : {}), ...(bf.title ? { title: bf.title } : {}),
    };
    if (!apply) return { envoi: body, copieDe: { id: bf.id, renewal_price: bf.renewal_price, initial_price: bf.initial_price ?? null, tax_type: bf.tax_type ?? null, title: bf.title ?? null } };
    const created = await whopApi("/variants", { method: "POST", body });
    if (Date.now() < BF_END) await ctx.scheduler.runAt(BF_END, internal.whop.finBlackFriday, {});
    return { cree: created?.id ?? null, aRanger: "PLANS.annuel dans convex/whop.ts", bascule: Date.now() < BF_END ? new Date(BF_END).toISOString() : "date passée : lancer whop:finBlackFriday" };
  },
});

/**
 * Le site anglais (décision du fondateur, 01/12/2026) : Kopycat Pro en dollars, aux mêmes chiffres qu'en euros (29,99 $
 * par mois, 359,88 $ par an), la devise suivant la langue de la page. Les deux tarifs n'existent pas encore chez Whop.
 */
export const USD_PLANS = USD_PRICES;

/**
 * Crée chez Whop les deux tarifs en dollars, masqués (vendus seulement par l'app, comme les autres : audit Q29), en
 * recopiant le type de taxe et le titre des tarifs en euros. Sans `apply`, rend ce qui serait envoyé. Ne crée jamais deux
 * fois : un tarif en dollars au bon prix et à la bonne période, non archivé, est rendu tel quel. Chaque tarif créé est
 * RELU chez Whop (un champ inconnu de l'API est accepté puis ignoré sans erreur) : son id n'est à ranger dans PLANS que
 * si la relecture dit `ok`. Usage : `npx convex run --prod whop:creerTarifsDollar` puis `'{"apply":true}'`.
 */
export const creerTarifsDollar = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (_ctx, { apply }): Promise<Json> => {
    const all = await listVariants();
    const usd = (f: keyof typeof USD_PLANS) => all.find((x) => String(x.currency ?? "").toLowerCase() === "usd" && x.visibility !== "archived"
      && cents(x.renewal_price) === cents(USD_PLANS[f].price) && Math.abs((x.billing_period ?? 0) - USD_PLANS[f].days) <= 1);
    const model = { mensuel: await checkedVariant(PLANS.mensuel), annuel: await checkedVariant(PLANS.annuel) };
    const out: Record<string, Json> = {};
    for (const f of ["mensuel", "annuel"] as const) {
      const found = usd(f);
      if (found) { out[f] = { deja: found.id, visibilite: found.visibility ?? null, taxe: found.tax_type ?? null }; continue; }
      const from = model[f];
      if (!from) throw new Error(`tarif ${f} en euros introuvable : rien à recopier`);
      // Le prix initial suit la règle du tarif recopié (comme creerAnnuelNormal) : égal à son prix, il devient le prix en
      // dollars ; sinon (0 : pas de frais d'entrée), il est recopié tel quel.
      const initial = cents(from.initial_price) === cents(from.renewal_price) ? USD_PLANS[f].price : from.initial_price ?? 0;
      const body: Json = {
        account_id: ACCOUNT, product_id: PRODUCT, billing_type: "renewal", billing_period: USD_PLANS[f].days,
        renewal_price: USD_PLANS[f].price, initial_price: initial, currency: "usd", visibility: "hidden",
        ...(from.tax_type ? { tax_type: from.tax_type } : {}), ...(from.title ? { title: from.title } : {}),
      };
      if (!apply) { out[f] = { envoi: body, copieDe: { id: from.id, renewal_price: from.renewal_price ?? null, initial_price: from.initial_price ?? null, tax_type: from.tax_type ?? null, title: from.title ?? null } }; continue; }
      const created = await whopApi("/variants", { method: "POST", body });
      const id = typeof created?.id === "string" ? created.id : null;
      const back: Variant | null = id ? await whopApi(`/variants/${id}`) : null;
      const ok = !!back && String(back.currency ?? "").toLowerCase() === "usd" && cents(back.renewal_price) === cents(USD_PLANS[f].price)
        && cents(back.initial_price) === cents(initial) && Math.abs((back.billing_period ?? 0) - USD_PLANS[f].days) <= 1 && back.visibility === "hidden";
      out[f] = { cree: id, ok, relu: back ? { prix: back.renewal_price, initial: back.initial_price ?? null, devise: back.currency ?? null, jours: back.billing_period ?? null, visibilite: back.visibility ?? null, taxe: back.tax_type ?? null } : null };
    }
    return out;
  },
});

/**
 * Crée chez Whop les deux tarifs de l'offre des e-mails de relance (PLANS.moitie, PLANS.moitieUsd) : masqués, mensuels,
 * 29,99 tous les 30 jours après un essai PAYANT de 30 jours à 14,99. Type de taxe et titre recopiés du mensuel de la même
 * devise. Sans `apply`, rend ce qui serait envoyé. Ne crée jamais deux fois : un tarif non archivé aux mêmes prix, période
 * et essai est rendu tel quel. Chaque tarif créé est RELU (un champ inconnu de l'API est accepté puis ignoré) : son id ne
 * se range dans PLANS que si la relecture dit `ok`. Usage (prod) : scripts/convex-prod.sh run whop:creerTarifsMoitie.
 */
export const creerTarifsMoitie = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (_ctx, { apply }): Promise<Json> => {
    const all = await listVariants();
    const out: Record<string, Json> = {};
    for (const [nom, plan, model] of [["moitie", PLANS.moitie, PLANS.mensuel], ["moitieUsd", PLANS.moitieUsd, PLANS.mensuelUsd]] as const) {
      const same = (x: Variant) => String(x.currency ?? "").toLowerCase() === plan.currency && x.visibility !== "archived" && (x.billing_type ?? "renewal") === "renewal"
        && cents(x.renewal_price) === cents(plan.price) && cents(x.initial_price) === cents(plan.initial) && (x.trial_period_days ?? 0) === plan.trialDays
        && Math.abs((x.billing_period ?? 0) - plan.days) <= 1;
      const found = all.find(same);
      if (found) { out[nom] = { deja: found.id, visibilite: found.visibility ?? null }; continue; }
      const from = await checkedVariant(model);
      if (!from) throw new Error(`tarif mensuel ${model.currency} introuvable : rien à recopier`);
      const body: Json = {
        account_id: ACCOUNT, product_id: PRODUCT, billing_type: "renewal", billing_period: plan.days, renewal_price: plan.price,
        initial_price: plan.initial, trial_period_days: plan.trialDays, currency: plan.currency, visibility: "hidden",
        ...(from.tax_type ? { tax_type: from.tax_type } : {}), ...(from.title ? { title: from.title } : {}),
      };
      if (!apply) { out[nom] = { envoi: body, copieDe: { id: from.id, tax_type: from.tax_type ?? null, title: from.title ?? null } }; continue; }
      const created = await whopApi("/variants", { method: "POST", body });
      const id = typeof created?.id === "string" ? created.id : null;
      const back: Variant | null = id ? await whopApi(`/variants/${id}`) : null;
      out[nom] = { cree: id, ok: !!back && same(back) && back.visibility === "hidden", relu: back ? { prix: back.renewal_price ?? null, initial: back.initial_price ?? null, essai: back.trial_period_days ?? null, devise: back.currency ?? null, jours: back.billing_period ?? null, visibilite: back.visibility ?? null, taxe: back.tax_type ?? null } : null };
    }
    return out;
  },
});

/**
 * Crée chez Whop les six tarifs du bras « 19 » du test de prix (PLANS.mensuel19, annuel19, mensuel19Usd, annuel19Usd,
 * moitie19, moitie19Usd), chacun recopié du tarif du bras « 29 » qui lui répond (même devise, même période) : type de taxe,
 * titre, et le prix d'entrée de la même façon (égal au prix si le modèle l'a égal au sien ; l'offre : 9,99 et l'essai payant
 * de 30 jours). Masqués. Sans `apply`, rend ce qui serait envoyé. Ne crée jamais deux fois : un tarif non archivé aux mêmes
 * devise, prix, prix d'entrée, essai et période est rendu tel quel. Chaque tarif créé est RELU : son id ne se range dans
 * PLANS que si la relecture dit `ok`. Usage (prod) : scripts/convex-prod.sh run whop:creerTarifsPrix19 '{"apply":true}'.
 */
export const creerTarifsPrix19 = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (_ctx, { apply }): Promise<Json> => copierTarifs([
    ["mensuel19", PLANS.mensuel19, PLANS.mensuel], ["annuel19", PLANS.annuel19, PLANS.annuel],
    ["mensuel19Usd", PLANS.mensuel19Usd, PLANS.mensuelUsd], ["annuel19Usd", PLANS.annuel19Usd, PLANS.annuelUsd],
    ["moitie19", PLANS.moitie19, PLANS.moitie], ["moitie19Usd", PLANS.moitie19Usd, PLANS.moitieUsd],
  ], !!apply),
});

/**
 * Crée chez Whop les quatre annuels à -40 % (PLANS.annuelMoins40, annuelMoins40Usd, annuel19Moins40, annuel19Moins40Usd),
 * chacun recopié de l'annuel actuel de même bras et même devise, comme creerTarifsPrix19 : masqués, taxe et titre
 * recopiés, jamais créés deux fois, relus après création. Usage (prod) : à blanc, puis '{"apply":true}'.
 */
export const creerTarifsAnnuelMoins40 = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (_ctx, { apply }): Promise<Json> => copierTarifs([
    ["annuelMoins40", PLANS.annuelMoins40, PLANS.annuel], ["annuelMoins40Usd", PLANS.annuelMoins40Usd, PLANS.annuelUsd],
    ["annuel19Moins40", PLANS.annuel19Moins40, PLANS.annuel19], ["annuel19Moins40Usd", PLANS.annuel19Moins40Usd, PLANS.annuel19Usd],
  ], !!apply),
});

/** Le cœur des deux actions ci-dessus : chaque tarif `plan` est recopié de son modèle chez Whop (voir creerTarifsPrix19). */
async function copierTarifs(liste: ReadonlyArray<readonly [string, Plan, Plan]>, apply: boolean): Promise<Json> {
  const all = await listVariants();
  const out: Record<string, Json> = {};
  for (const [nom, plan, model] of liste) {
    const from = await checkedVariant(model);
    if (!from) throw new Error(`${nom} : le tarif modèle ${model.id} est introuvable ou ne correspond plus, rien à recopier`);
    const p: Plan = plan;
    const initial = p.initial ?? (cents(from.initial_price) === cents(from.renewal_price) ? p.price : Number(from.initial_price ?? 0));
    const trial = p.trialDays ?? 0;
    const same = (x: Variant) => String(x.currency ?? "").toLowerCase() === p.currency && x.visibility !== "archived" && (x.billing_type ?? "renewal") === "renewal"
      && cents(x.renewal_price) === cents(p.price) && cents(x.initial_price) === cents(initial) && (x.trial_period_days ?? 0) === trial
      && Math.abs((x.billing_period ?? 0) - p.days) <= 1;
    const found = all.find(same);
    if (found) { out[nom] = { deja: found.id, visibilite: found.visibility ?? null }; continue; }
    const body: Json = {
      account_id: ACCOUNT, product_id: PRODUCT, billing_type: "renewal", billing_period: p.days, renewal_price: p.price,
      initial_price: initial, ...(trial ? { trial_period_days: trial } : {}), currency: p.currency, visibility: "hidden",
      ...(from.tax_type ? { tax_type: from.tax_type } : {}), ...(from.title ? { title: from.title } : {}),
    };
    if (!apply) { out[nom] = { envoi: body, copieDe: { id: from.id, initial: from.initial_price ?? null, tax_type: from.tax_type ?? null, title: from.title ?? null } }; continue; }
    const created = await whopApi("/variants", { method: "POST", body });
    const id = typeof created?.id === "string" ? created.id : null;
    const back: Variant | null = id ? await whopApi(`/variants/${id}`) : null;
    out[nom] = { cree: id, ok: !!back && same(back) && back.visibility === "hidden", relu: back ? { prix: back.renewal_price ?? null, initial: back.initial_price ?? null, essai: back.trial_period_days ?? null, devise: back.currency ?? null, jours: back.billing_period ?? null, visibilite: back.visibility ?? null, taxe: back.tax_type ?? null } : null };
  }
  return out;
}

/**
 * Crée chez Whop les deux plans à vie (PLANS.vie 49 €, PLANS.vieUsd 59 $, décision du fondateur du 09/12/2026) : un paiement
 * unique (« one_time »), sans période ni expiration, masqués. Le type de taxe est recopié de l'annuel −40 % de même devise
 * (en euros, la TVA comprise dans les 49 €) ; le titre, celui que la page Whop affiche, est posé ici. Sans `apply`, rend ce
 * qui serait envoyé. Ne crée jamais deux fois : un tarif unique non archivé, au même prix, dans la même devise et sans
 * expiration est rendu tel quel. Chaque tarif créé est RELU : son id ne se range dans PLANS que si la relecture dit `ok`.
 * Usage (prod) : `npx convex run --prod whop:creerTarifsAVie`, puis `npx convex run --prod whop:creerTarifsAVie '{"apply":true}'`.
 */
export const creerTarifsAVie = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (_ctx, { apply }): Promise<Json> => {
    const all = await listVariants();
    const out: Record<string, Json> = {};
    const liste = [["vie", PLANS.vie, PLANS.annuelMoins40, "Kopycat Pro à vie"], ["vieUsd", PLANS.vieUsd, PLANS.annuelMoins40Usd, "Kopycat Pro Lifetime"]] as const;
    for (const [nom, plan, model, titre] of liste) {
      const p: Plan = plan;
      const same = (x: Variant) => String(x.currency ?? "").toLowerCase() === p.currency && x.visibility !== "archived" && x.billing_type === "one_time"
        && cents(x.initial_price) === cents(p.price) && (x.expiration_days ?? null) === null;
      const found = all.find(same);
      if (found) { out[nom] = { deja: found.id, visibilite: found.visibility ?? null, taxe: found.tax_type ?? null, titre: found.title ?? null }; continue; }
      const from = await checkedVariant(model);
      if (!from) throw new Error(`${nom} : le tarif modèle ${model.id} est introuvable ou ne correspond plus, rien à recopier`);
      // `override_tax_type` est le nom du champ dans la doc v1 (lue le 09/12) ; `tax_type`, celui envoyé jusqu'ici. Un
      // champ inconnu est accepté puis ignoré : la relecture vérifie que la taxe est bien celle du modèle.
      const body: Json = {
        account_id: ACCOUNT, product_id: PRODUCT, billing_type: "one_time", initial_price: p.price, currency: p.currency, visibility: "hidden", title: titre,
        ...(from.tax_type ? { tax_type: from.tax_type, override_tax_type: from.tax_type } : {}),
      };
      if (!apply) { out[nom] = { envoi: body, copieDe: { id: from.id, tax_type: from.tax_type ?? null, title: from.title ?? null } }; continue; }
      const created = await whopApi("/variants", { method: "POST", body });
      const id = typeof created?.id === "string" ? created.id : null;
      const back: Variant | null = id ? await whopApi(`/variants/${id}`) : null;
      const ok = !!back && same(back) && back.visibility === "hidden" && (back.tax_type ?? null) === (from.tax_type ?? null);
      out[nom] = { cree: id, ok, relu: back ? { type: back.billing_type ?? null, initial: back.initial_price ?? null, renouvellement: back.renewal_price ?? null, jours: back.billing_period ?? null, expiration: back.expiration_days ?? null, devise: back.currency ?? null, visibilite: back.visibility ?? null, taxe: back.tax_type ?? null, titre: back.title ?? null } : null };
    }
    return out;
  },
});

/** Masque un tarif sur Whop s'il ne l'est pas encore ; rend ce qui a changé. */
async function hide(plan: Plan): Promise<string | null> {
  const x: Variant = await whopApi(`/variants/${plan.id}`);
  if (x.visibility === "hidden" || x.visibility === "archived") return null;
  await whopApi(`/variants/${plan.id}`, { method: "PATCH", body: { visibility: "hidden" } });
  return `${plan.id} (${plan.price} €) masqué`;
}

/**
 * Minuit le 1/12 (Paris) : l'annuel Black Friday est masqué sur Whop. L'annuel au prix normal reste masqué : tous les
 * tarifs ne se vendent que par l'app (décision du 20/11, audit Q29), qui les choisit par leur id.
 */
export const finBlackFriday = internalAction({
  args: {},
  handler: async (): Promise<string[]> => {
    if (Date.now() < BF_END) return ["Black Friday pas fini : rien à faire"];
    const done = [await hide(PLANS.annuelBlackFriday)].filter((x): x is string => !!x);
    console.log(`[whop] fin du Black Friday : ${done.join(", ") || "rien à changer"}`);
    return done;
  },
});

/**
 * Audit Q29 (décision du 20/11) : les tarifs de Kopycat Pro ne se vendent que par l'app. Visibles, ils s'achetaient
 * aussi sur la page Whop du produit, sans compte Kopycat relié. Masqués, ils restent vendables par le lien de paiement de
 * l'app. Lancer une fois : `npx convex run --prod whop:masquerTarifs`.
 */
export const masquerTarifs = internalAction({
  args: {},
  handler: async (): Promise<string[]> => {
    const done: string[] = [];
    // Les tarifs créés seulement (KNOWN_PLANS) : ceux de l'offre n'ont pas d'id avant creerTarifsMoitie.
    for (const plan of KNOWN_PLANS.values()) { const r = await hide(plan); if (r) done.push(r); }
    console.log(`[whop] tarifs masqués : ${done.join(", ") || "rien à changer"}`);
    return done;
  },
});

/**
 * Diagnostic avant masquerTarifs : un lien de paiement pour un tarif masqué (l'annuel à 359,88 €). Rend seulement s'il
 * a été créé et si sa page répond, jamais l'adresse. metadata « essai » : un achat par ce lien serait listé sans compte.
 */
export const essaiTarifMasque = internalAction({
  args: {},
  handler: async (): Promise<Json> => {
    const x = await checkedVariant(PLANS.annuel);
    const conf = await whopApi("/checkout_configurations", { method: "POST", body: { account_id: ACCOUNT, variant_id: PLANS.annuel.id, metadata: { kopycat_user: "essai" } } });
    const url = typeof conf?.purchase_url === "string" ? conf.purchase_url : null;
    const page = url ? await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15_000) }).then((r) => r.status, (e) => String(e)) : null;
    return { tarif: PLANS.annuel.id, visibilite: x?.visibility ?? null, lienCree: !!url, pageDuLien: page };
  },
});

/** Diagnostic (terminal) : les tarifs vus par l'API, sans secret. `npx convex run whop:tarifs [--prod]`. */
export const tarifs = internalAction({
  args: {},
  handler: async () =>
    (await listVariants()).map((x) => ({ id: x.id, prix: x.renewal_price, initial: x.initial_price ?? null, devise: x.currency, jours: x.billing_period, visibilite: x.visibility, taxe: x.tax_type, titre: x.title ?? null })),
});

// ─── Payer : le lien de paiement Whop, relié au compte ───

const LINK_REUSE_MS = 3_600_000;
const LINKS_PER_HOUR = 10;

/**
 * Le lien de paiement créé il y a moins d'1 h pour ce compte et cette clé (tarif et site de retour), ou null. `conf` : sa
 * configuration Whop (ch_…), que le paiement intégré monte (src/paiement.js) ; absente sur un lien d'avant le 08/12/2026.
 */
export const linkFor = internalQuery({
  args: { userId: v.id("users"), key: v.string(), now: v.number() },
  handler: async (ctx, { userId, key, now }): Promise<{ url: string; conf: string | null } | null> => {
    const row = await ctx.db.query("checkoutLinks").withIndex("by_user_key", (q) => q.eq("userId", userId).eq("key", key)).first();
    return row && now - row.at < LINK_REUSE_MS ? { url: row.url, conf: row.conf ?? null } : null;
  },
});
export const saveLink = internalMutation({
  args: { userId: v.id("users"), key: v.string(), url: v.string(), now: v.number(), conf: v.optional(v.string()) },
  handler: async (ctx, { userId, key, url, now, conf }) => {
    const row = await ctx.db.query("checkoutLinks").withIndex("by_user_key", (q) => q.eq("userId", userId).eq("key", key)).first();
    if (row) await ctx.db.replace(row._id, { userId, key, url, at: now, ...(conf ? { conf } : {}) });
    else await ctx.db.insert("checkoutLinks", { userId, key, url, at: now, ...(conf ? { conf } : {}) });
  },
});

/** Le site de Kopycat. kopycat.io (sans www) y renvoie en 308. */
export const KOPYCAT = "https://www.kopycat.io";

/**
 * L'adresse où Whop renvoie après paiement (audit S6) : seulement le site de Kopycat. Avant, tout hôte https passait :
 * un vrai lien Whop de Kopycat pouvait renvoyer la personne qui paie vers une page d'hameçonnage. En prod : kopycat.io
 * (avec ou sans www), SITE_URL et le domaine Vercel du site. Sur le dev (SWARM_DEV_ORIGINS=1) : aussi localhost et les
 * préversions de CE projet Vercel. Toute autre origine : www.kopycat.io.
 *
 * Jusqu'au 04/12/2026, www.kopycat.io n'était pas dans la liste : SITE_URL vaut en prod le domaine Vercel (posé à
 * l'installation, et Convex Auth s'en sert aussi), donc chaque paiement lancé depuis kopycat.io revenait sur
 * swarm-site-one.vercel.app. La session (localStorage) n'existe pas sur cette autre origine : il fallait se reconnecter.
 */
export function returnSite(origin: string): string {
  const site = (process.env.SITE_URL || "").replace(/\/+$/, "");
  if (origin === KOPYCAT || origin === "https://kopycat.io" || origin === "https://swarm-site-one.vercel.app" || (site && origin === site)) return origin;
  if (process.env.SWARM_DEV_ORIGINS === "1"
    && (/^http:\/\/localhost(:\d{2,5})?$/.test(origin) || /^https:\/\/swarm-site-[a-z0-9-]+-anthosimo33-coders-projects\.vercel\.app$/.test(origin))) return origin;
  return KOPYCAT;
}

/**
 * Déjà Pro ? `users.pro` (paiement reçu, ou posé à la main) ou une adhésion qui donne accès (audit du 19/11, S3 : un
 * compte Pro pouvait repayer, deux adhésions prélevées dont une seule visible et résiliable dans Réglages).
 */
/** Le compte est-il déjà Pro (ou payé) ? null : il n'existe plus (fermé pendant qu'une session tournait, audit S27). */
export const alreadyPro = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }): Promise<boolean | null> => {
    const user = await ctx.db.get(userId);
    if (user === null) return null;
    if (user.pro === true) return true;
    return (await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).collect()).some(hasAccess);
  },
});

/** Le bras de prix d'un compte (convex/abMath.ts, TEST_PRIX) : « 29 » pour un compte d'avant le test. */
export const prixOf = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }): Promise<Prix> => ((await ctx.db.get(userId))?.abPrix === "19" ? "19" : "29"),
});

/**
 * Prépare le paiement de la formule choisie : le lien de la page Whop (`url`) et sa configuration (`conf`, ch_…), que le
 * paiement intégré monte sur kopycat.io (src/paiement.js, 08/12/2026) ; la page Whop reste le repli. Rend aussi le tarif
 * vendu (prix, devise, période), relu chez Whop : la feuille de paiement l'affiche tel quel. Pas d'écran d'accord avant
 * le paiement (choix de l'user, 19/11) : la renonciation au délai de rétractation au paiement est dans les CGV.
 * Refusé à un compte déjà Pro (ConvexError DEJA_ABONNE) : le site l'envoie vers Réglages › Formule (src/app/main.js).
 * Ne voit que les adhésions déjà reçues par webhook : deux paiements ouverts avant le premier webhook restent possibles.
 */
export const checkout = action({
  // devise : celle de la page (src/app/main.js : le dollar sur le site anglais) ; absente, l'euro.
  args: { formule: v.union(v.literal("mensuel"), v.literal("annuel"), v.literal("vie")), origin: v.string(), devise: v.optional(v.union(v.literal("eur"), v.literal("usd"))) },
  handler: async (ctx, { formule, origin, devise = "eur" }): Promise<{ url: string; conf: string | null; price: number; currency: Devise; days: number; once: boolean }> => {
    const userId = await liveUserIdInAction(ctx);
    if (userId === null) throw new Error("Non connecté");
    const pro: boolean | null = await ctx.runQuery(internal.whop.alreadyPro, { userId });
    // Audit S27 : un compte effacé ne crée plus de lien de paiement (payé, il aurait donné accès à personne).
    if (pro === null) throw new Error("Non connecté");
    if (pro) throw new ConvexError({ code: "DEJA_ABONNE" });
    const now = Date.now();
    // Le test de prix : le tarif du bras écrit sur le compte, jamais celui que la page dirait.
    const prix: Prix = await ctx.runQuery(internal.whop.prixOf, { userId });
    const plan = planFor(formule, now, devise, prix);
    const { url, conf } = await paymentSession(ctx, userId, plan, returnSite(origin), now);
    return { url, conf, price: plan.price, currency: plan.currency, days: plan.days, once: plan.once === true };
  },
});

/**
 * Le lien de paiement Whop d'un compte pour un tarif fixé (l'app : `checkout` ; les e-mails de relance : convex/relance.ts).
 * Audit F6 : chaque appel créait un objet chez Whop, sans limite. Le même lien est resservi pendant 1 h (même compte, même
 * tarif, donc jamais un lien Black Friday après la fin, même site de retour) ; au-delà de 10 liens neufs par heure,
 * TROP_DE_DEMANDES. Le tarif est relu chez Whop : changé ou introuvable, TARIF_INDISPONIBLE (audit Q14 / Q26).
 */
export async function paymentLink(ctx: ActionCtx, userId: Id<"users">, plan: Plan, site: string, now: number): Promise<string> {
  return (await paymentSession(ctx, userId, plan, site, now, false)).url;
}

/**
 * Le plan à vie se paie par carte seulement (décision du fondateur, 09/12/2026). Pour un paiement unique, Whop propose par
 * défaut aussi Bancontact, le virement (accès ouvert des jours plus tard) et la crypto ; l'abonnement mensuel, la carte
 * seule. `include_platform_defaults: false` : seuls les moyens de `enabled` sont proposés (doc Whop, checkout
 * configurations). Apple Pay et Google Pay restent : ils paient par carte.
 */
export const CARTE_SEULE = { enabled: ["card", "apple_pay", "google_pay"], disabled: [] as string[], include_platform_defaults: false };
/** Le corps d'une configuration de paiement Whop (ch_…) pour ce tarif. */
export const checkoutBody = (plan: Plan, variantId: string, userKey: string, site: string): Json => ({
  account_id: ACCOUNT, variant_id: variantId, metadata: { kopycat_user: userKey }, redirect_url: `${site}/app?paiement=ok`,
  ...(plan.once ? { payment_method_configuration: CARTE_SEULE } : {}),
});

/**
 * Diagnostic : une configuration de paiement du plan à vie, sans compte (metadata « essai »), pour voir le formulaire que
 * Whop monte avec elle. Rend son id et les moyens de paiement que Whop dit appliquer, jamais de secret.
 * `npx convex run --prod whop:essaiCaisseAVie` (ou `'{"usd":true}'`).
 */
export const essaiCaisseAVie = internalAction({
  args: { usd: v.optional(v.boolean()) },
  handler: async (_ctx, { usd }): Promise<Json> => {
    const plan = usd ? PLANS.vieUsd : PLANS.vie;
    const variant = await checkedVariant(plan);
    if (!variant) throw new Error(`tarif à vie ${plan.id} introuvable ou modifié chez Whop`);
    const conf = await whopApi("/checkout_configurations", { method: "POST", body: checkoutBody(plan, variant.id, "essai", "https://www.kopycat.io") });
    return { conf: typeof conf?.id === "string" ? conf.id : null, demandes: conf?.payment_method_configuration ?? null, appliques: conf?.effective_payment_method_configuration ?? null };
  },
});

/**
 * Comme paymentLink, avec la configuration Whop (ch_…) du lien. `withConf` : un lien resservi sans configuration (créé
 * avant le 08/12/2026) est refait, pour que le paiement intégré puisse le monter. `conf` reste null si Whop n'en rend pas :
 * la page passe alors par la page Whop.
 */
export async function paymentSession(ctx: ActionCtx, userId: Id<"users">, plan: Plan, site: string, now: number, withConf = true): Promise<{ url: string; conf: string | null }> {
  // Avant le lien déjà créé : resservi, il vendrait encore.
  if (salesOff()) throw new ConvexError({ code: "VENTES_FERMEES" });
  const key = `${plan.id}|${site}`;
  const reuse: { url: string; conf: string | null } | null = await ctx.runQuery(internal.whop.linkFor, { userId, key, now });
  if (reuse && (reuse.conf || !withConf)) return reuse;
  if (!(await ctx.runMutation(internal.authLimits.hit, { key: `checkout:${userId}`, max: LINKS_PER_HOUR, windowMs: 3_600_000 }))) {
    throw new ConvexError({ code: "TROP_DE_DEMANDES" });
  }
  const variant = await checkedVariant(plan);
  if (!variant) throw new ConvexError({ code: "TARIF_INDISPONIBLE" });
  const conf = await whopApi("/checkout_configurations", { method: "POST", body: checkoutBody(plan, variant.id, userId, site) });
  if (typeof conf?.purchase_url !== "string") throw new Error("Whop n'a pas rendu de lien de paiement");
  const id = typeof conf.id === "string" && /^ch_[A-Za-z0-9]+$/.test(conf.id) ? conf.id : null;
  await ctx.runMutation(internal.whop.saveLink, { userId, key, url: conf.purchase_url, now, ...(id ? { conf: id } : {}) });
  return { url: conf.purchase_url, conf: id };
}

// ─── L'état de l'abonnement, tenu à jour par les webhooks ───

export const activeSub = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const subs = await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).collect();
    return subs.filter(hasAccess).sort((a, b) => (b.periodEnd ?? 0) - (a.periodEnd ?? 0))[0] ?? null;
  },
});

/** Toutes les adhésions du compte qui donnent accès à Pro (il peut y en avoir plusieurs : audit S3). */
export const accessSubs = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) =>
    (await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).collect()).filter(hasAccess),
});

/**
 * Fermeture du compte (audit du 19/11, S2) : chaque adhésion qui donne accès est résiliée chez Whop TOUT DE SUITE (POST
 * /memberships/{id}/cancel sans cancel_at_period_end : l'accès disparaît de toute façon avec le compte), puis relue chez
 * Whop. Lève si Whop ne répond pas, ou si une adhésion reste prélevée (accès et renouvellement prévu) : le compte n'est
 * alors pas effacé, sinon la personne paierait sans compte. Rend le nombre d'adhésions résiliées.
 */
export async function cancelAllNow(ctx: ActionCtx, userId: Id<"users">): Promise<number> {
  const subs: { membershipId: string }[] = await ctx.runQuery(internal.whop.accessSubs, { userId });
  for (const s of subs) {
    try {
      await whopApi(`/memberships/${s.membershipId}/cancel`, { method: "POST" });
    } catch (e) {
      // Déjà résiliée chez Whop (instantané périmé) : la relecture le dira ; sinon la vérification plus bas refuse.
      console.error(`[whop] résiliation de ${s.membershipId} : ${String(e).slice(0, 300)}`);
    }
    await syncMembership(ctx, s.membershipId, null); // lève si Whop ne répond pas
  }
  // Le plan à vie n'est plus jamais prélevé : son accès restant (statut « completed ») ne retient pas la fermeture.
  const left: { membershipId: string; cancelAtPeriodEnd: boolean }[] = (await ctx.runQuery(internal.whop.accessSubs, { userId }))
    .filter((s: { cancelAtPeriodEnd: boolean; variantId: string | null }) => !s.cancelAtPeriodEnd && !isLifetimePlan(s.variantId));
  if (left.length) throw new Error(`adhésion encore prélevée chez Whop : ${left.map((s) => s.membershipId).join(", ")}`);
  return subs.length;
}

/**
 * Recalcule `users.pro` : la main de l'exploitant d'abord (proManual, users:setPro), sinon les adhésions. Avant (audit Q5),
 * seules les adhésions comptaient : un Pro posé à la main disparaissait au premier événement Whop, et une révocation à
 * la main était rouverte par le suivant.
 */
export async function recomputePro(ctx: MutationCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  if (!user) return false;
  const subs = await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).collect();
  const pro = user.proManual ?? subs.some(hasAccess);
  if ((user.pro === true) !== pro) await ctx.db.patch(userId, { pro: pro || undefined });
  return pro;
}

/** Enregistre l'état d'une adhésion Whop et recalcule l'accès du compte. Rend une note pour le journal. */
export const saveMembership = internalMutation({
  args: {
    membershipId: v.string(),
    userKey: v.union(v.string(), v.null()),
    variantId: v.union(v.string(), v.null()),
    productId: v.optional(v.union(v.string(), v.null())),
    status: v.string(),
    periodDays: v.union(v.number(), v.null()),
    price: v.union(v.string(), v.null()),
    currency: v.union(v.string(), v.null()),
    periodEnd: v.union(v.number(), v.null()),
    cancelAtPeriodEnd: v.boolean(),
    manageUrl: v.union(v.string(), v.null()),
    whopUpdatedAt: v.optional(v.union(v.number(), v.null())),
  },
  handler: async (ctx, a): Promise<string> => {
    // Audit Q26 : seule une adhésion au produit Kopycat Pro, à l'un de ses tarifs, donne l'accès. Un champ absent (forme
    // de l'adhésion v1 non vérifiée sur un achat réel) ne refuse rien ; un champ présent et étranger, si.
    if ((a.productId && a.productId !== PRODUCT) || (a.variantId && !KNOWN_PLANS.has(a.variantId))) {
      console.error(`[whop] adhésion ${a.membershipId} : produit ou tarif étranger (${a.productId ?? "?"}, ${a.variantId ?? "?"}), ignorée`);
      return `adhésion ${a.membershipId} : produit ou tarif étranger, ignorée`;
    }
    const old = await ctx.db.query("subscriptions").withIndex("by_membership", (q) => q.eq("membershipId", a.membershipId)).first();
    // Audit S9 : un instantané plus ancien que celui rangé (relecture lente, renvoi tardif) n'écrase rien.
    if (old?.whopUpdatedAt && a.whopUpdatedAt && a.whopUpdatedAt < old.whopUpdatedAt) {
      return `adhésion ${a.membershipId} : instantané du ${new Date(a.whopUpdatedAt).toISOString()} plus ancien que le rangé, ignoré`;
    }
    const fromKey = a.userKey ? ctx.db.normalizeId("users", a.userKey) : null;
    const userId = (fromKey && (await ctx.db.get(fromKey)) ? fromKey : null) ?? old?.userId ?? null;
    const row = {
      userId, membershipId: a.membershipId, variantId: a.variantId ?? old?.variantId ?? null, status: a.status,
      periodDays: a.periodDays ?? old?.periodDays ?? null, price: a.price ?? old?.price ?? null, currency: a.currency ?? old?.currency ?? null,
      periodEnd: a.periodEnd ?? old?.periodEnd ?? null, cancelAtPeriodEnd: a.cancelAtPeriodEnd, manageUrl: a.manageUrl ?? old?.manageUrl ?? null,
      updatedAt: Date.now(), ...(a.whopUpdatedAt ? { whopUpdatedAt: a.whopUpdatedAt } : {}),
    };
    const before = old?.userId ?? null; // lu avant l'écriture
    if (old) await ctx.db.patch(old._id, row);
    else await ctx.db.insert("subscriptions", row);
    // Audit Q34 (19/11) : l'adhésion passée à un autre compte (metadata.kopycat_user changé chez Whop) ; l'ancien
    // titulaire gardait Pro sans adhésion. Son accès est recalculé.
    if (before && before !== userId) await recomputePro(ctx, before);
    // Audit Q73 : un paiement arrivé avant son adhésion, sans metadata, était rangé sans compte et n'apparaissait jamais
    // dans Réglages. Les paiements de cette adhésion encore sans compte lui sont rattachés.
    if (userId) await attachPayments(ctx, a.membershipId, userId);
    // Achat sans compte relié (fait hors de l'app, audit Q29) : gardé, listé par whop:sansCompte, rattaché à la main.
    if (userId === null) {
      console.error(`[whop] adhésion ${a.membershipId} sans compte Kopycat : à rattacher (npx convex run whop:rattacher)`);
      return `adhésion ${a.membershipId} ${a.status} sans compte Kopycat (pas de kopycat_user) : gardée, à rattacher`;
    }
    const pro = await recomputePro(ctx, userId);
    return `adhésion ${a.membershipId} ${a.status}${a.cancelAtPeriodEnd ? " (résiliée en fin de période)" : ""} → pro ${pro}`;
  },
});

/** Les adhésions sans compte Kopycat relié (audit Q29). `npx convex run --prod whop:sansCompte`. */
export const sansCompte = internalQuery({
  args: {},
  handler: async (ctx) =>
    (await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", null)).collect())
      .map((s) => ({ membershipId: s.membershipId, status: s.status, variantId: s.variantId, price: s.price, updatedAt: s.updatedAt })),
});

/**
 * Rattache une adhésion (et ses paiements) au compte de cet e-mail, puis recalcule son accès.
 * `npx convex run --prod whop:rattacher '{"membershipId":"mem_…","email":"…"}'`. Refuse si l'e-mail désigne 0 ou 2 comptes.
 */
export const rattacher = internalMutation({
  args: { membershipId: v.string(), email: v.string() },
  handler: async (ctx, { membershipId, email }) => {
    const users = await ctx.db.query("users").withIndex("email", (q) => q.eq("email", email.trim().toLowerCase())).take(2);
    if (users.length !== 1) return { ok: false, raison: users.length ? "plusieurs comptes avec cet e-mail" : "aucun compte avec cet e-mail" };
    const sub = await ctx.db.query("subscriptions").withIndex("by_membership", (q) => q.eq("membershipId", membershipId)).first();
    if (!sub) return { ok: false, raison: "adhésion inconnue" };
    if (sub.userId && sub.userId !== users[0]._id) return { ok: false, raison: "adhésion déjà reliée à un autre compte" };
    await ctx.db.patch(sub._id, { userId: users[0]._id, updatedAt: Date.now() });
    await attachPayments(ctx, membershipId, users[0]._id);
    return { ok: true, pro: await recomputePro(ctx, users[0]._id) };
  },
});

/**
 * Rattache au compte les paiements d'une adhésion encore sans compte (Q29, Q73). Un paiement payé ainsi rattaché peut être
 * le premier du compte : les e-mails du premier paiement partent alors (paidMailsOnce).
 */
async function attachPayments(ctx: MutationCtx, membershipId: string, userId: Id<"users">) {
  const paid: string[] = [];
  for (const p of await ctx.db.query("whopPayments").withIndex("by_user", (q) => q.eq("userId", null)).collect()) {
    if (p.membershipId !== membershipId) continue;
    await ctx.db.patch(p._id, { userId });
    if (p.status === "paid") paid.push(p.paymentId);
  }
  if (paid.length) await paidMailsOnce(ctx, userId, paid);
}

/** Les statuts d'un paiement qui a été encaissé (un remboursé ou un litigieux l'a été). */
const CASHED = new Set(["paid", "refunded", "disputed"]);
/** Le second e-mail part une minute après le premier, pour arriver après lui dans la boîte. */
export const US_METHOD_DELAY_MS = 60_000;

/**
 * Les e-mails promis par le paywall D de /plan (07/12/2026) au premier paiement d'un compte : le pas à pas du site de
 * vente (dans sa langue), puis, pour un compte en français, la méthode pour poster aux États-Unis. `fresh` : les paiements
 * qui viennent d'être encaissés ou rattachés au compte. Rien ne part si le compte avait déjà un autre paiement encaissé
 * (un abonné d'avant, qui renouvelle), ni deux fois (`paidMailsAt`, posé dans la même transaction que la planification).
 */
export async function paidMailsOnce(ctx: MutationCtx, userId: Id<"users">, fresh: string[]) {
  const user = await ctx.db.get(userId);
  if (!user?.email || user.paidMailsAt) return;
  const cashed = (await ctx.db.query("whopPayments").withIndex("by_user", (q) => q.eq("userId", userId)).collect()).filter((p) => CASHED.has(p.status));
  if (!cashed.some((p) => fresh.includes(p.paymentId)) || cashed.some((p) => !fresh.includes(p.paymentId))) return;
  await ctx.db.patch(userId, { paidMailsAt: Date.now() });
  const lang = user.lang ?? "fr";
  await ctx.scheduler.runAfter(0, internal.mail.sendSalesSite, { to: user.email, lang });
  if (lang === "fr") await ctx.scheduler.runAfter(US_METHOD_DELAY_MS, internal.mail.sendUsMethod, { to: user.email });
}

/**
 * Un statut de paiement ne recule pas (audit Q35, 19/11) : un payment.succeeded rejoué après un remboursement remettait
 * « paid », et le reçu affichait « Payé » au lieu de « Remboursé ». refunded et disputed ne cèdent qu'entre eux ; paid ne
 * redevient pas pending ni failed.
 */
const PAYMENT_RANK: Record<string, number> = { pending: 0, failed: 1, paid: 2, refunded: 3, disputed: 3 };
export const nextPaymentStatus = (before: string | null | undefined, incoming: string) =>
  before && (PAYMENT_RANK[before] ?? -1) > (PAYMENT_RANK[incoming] ?? -1) ? before : incoming;

export const savePayment = internalMutation({
  args: { paymentId: v.string(), userKey: v.union(v.string(), v.null()), membershipId: v.union(v.string(), v.null()), total: v.union(v.string(), v.null()), currency: v.union(v.string(), v.null()), status: v.string(), createdAt: v.number() },
  handler: async (ctx, a) => {
    const old = await ctx.db.query("whopPayments").withIndex("by_payment", (q) => q.eq("paymentId", a.paymentId)).first();
    let userId: Id<"users"> | null = a.userKey ? ctx.db.normalizeId("users", a.userKey) : null;
    if (userId && !(await ctx.db.get(userId))) userId = null;
    if (!userId && a.membershipId) userId = (await ctx.db.query("subscriptions").withIndex("by_membership", (q) => q.eq("membershipId", a.membershipId!)).first())?.userId ?? null;
    const row = { paymentId: a.paymentId, userId: userId ?? old?.userId ?? null, membershipId: a.membershipId ?? old?.membershipId ?? null, total: a.total ?? old?.total ?? null, currency: a.currency ?? old?.currency ?? null, status: nextPaymentStatus(old?.status, a.status), createdAt: old?.createdAt ?? a.createdAt };
    // Les e-mails du premier paiement : à son passage à « payé », ou quand un paiement déjà payé trouve enfin son compte.
    // Décidé avant l'écriture, sur l'état d'avant.
    const nowPaid = row.status === "paid" && row.userId !== null && (old?.status !== "paid" || !old?.userId);
    if (old) await ctx.db.patch(old._id, row);
    else await ctx.db.insert("whopPayments", row);
    if (nowPaid && row.userId) await paidMailsOnce(ctx, row.userId, [a.paymentId]);
    // Tests A/B (convex/ab.ts, onboarding et prix) : le premier passage d'un paiement à « payé » part à PostHog, avec les
    // bras du compte. Un compte hors des deux tests (aucun bras) n'envoie rien.
    if (row.status === "paid" && old?.status !== "paid" && row.userId) {
      const user = await ctx.db.get(row.userId);
      if (user?.abOnboarding || user?.abPrix) {
        await ctx.scheduler.runAfter(0, internal.ab.capture, {
          events: [{ event: "paiement", distinctId: row.userId, properties: {
            ...(user.abOnboarding ? testProps(user.abOnboarding, user.abForce === true) : {}),
            ...(user.abPrix ? prixProps(user.abPrix, user.abPrixForce === true) : {}), montant: row.total, devise: row.currency,
          } }],
        });
      }
    }
  },
});

export const markPayment = internalMutation({
  args: { paymentId: v.string(), status: v.string() },
  handler: async (ctx, { paymentId, status }): Promise<{ membershipId: string | null; total: string | null }> => {
    const row = await ctx.db.query("whopPayments").withIndex("by_payment", (q) => q.eq("paymentId", paymentId)).first();
    if (row) await ctx.db.patch(row._id, { status });
    else await ctx.db.insert("whopPayments", { paymentId, userId: null, membershipId: null, total: null, currency: null, status, createdAt: Date.now() });
    return { membershipId: row?.membershipId ?? null, total: row?.total ?? null };
  },
});

/** Coupe l'accès d'une adhésion (remboursement total, litige : audit S10) ; un événement ultérieur ne le rouvre pas. */
export const revoke = internalMutation({
  args: { membershipId: v.string(), reason: v.string() },
  handler: async (ctx, { membershipId, reason }) => {
    const sub = await ctx.db.query("subscriptions").withIndex("by_membership", (q) => q.eq("membershipId", membershipId)).first();
    if (!sub) return `adhésion ${membershipId} inconnue, rien à couper (${reason})`;
    if (!sub.revokedAt) await ctx.db.patch(sub._id, { revokedAt: Date.now() });
    const pro = sub.userId ? await recomputePro(ctx, sub.userId) : false;
    return `adhésion ${membershipId} : accès coupé (${reason}) → pro ${pro}`;
  },
});

/** L'adhésion rangée, ou null. */
export const subByMembership = internalQuery({
  args: { membershipId: v.string() },
  handler: async (ctx, { membershipId }) => ctx.db.query("subscriptions").withIndex("by_membership", (q) => q.eq("membershipId", membershipId)).first(),
});

/**
 * Relit l'adhésion chez Whop (source de vérité). Si Whop ne répond pas, la charge de l'événement ne sert que si elle
 * retire l'accès, ou si l'adhésion n'est pas encore rangée (une première activation n'est pas perdue). Sinon l'erreur
 * remonte : réponse 500, Whop renvoie. Avant (audit S9), un vieux went_valid rejoué pendant une panne rouvrait l'accès.
 */
async function syncMembership(ctx: ActionCtx, membershipId: string, fallback: Json | null): Promise<string> {
  let m: Json | null = fallback;
  try {
    m = await whopApi(`/memberships/${membershipId}`);
  } catch (e) {
    if (!m) throw e;
    const known = await ctx.runQuery(internal.whop.subByMembership, { membershipId });
    if (known && grantsAccess(String(m.status ?? ""), known.variantId)) throw e;
  }
  if (!m) return `adhésion ${membershipId} introuvable`;
  // Audit Q28 : la période et le prix se lisent sur l'adhésion s'ils y sont, sinon sur le tarif fixé (PLANS). Avant,
  // une adhésion annuelle sans ces champs s'affichait « mensuel », sans prix, avec une période de 30 jours.
  const variantId: string | null = m.variant_id ?? m.plan_id ?? m.plan?.id ?? m.variant?.id ?? null;
  const plan = variantId ? KNOWN_PLANS.get(variantId) : undefined;
  if (typeof m.billing_period_days !== "number" || m.renewal_price == null) {
    console.log(`[whop] adhésion ${membershipId} sans période ou prix ; champs : ${Object.keys(m).join(", ")}`);
  }
  return await ctx.runMutation(internal.whop.saveMembership, {
    membershipId,
    userKey: m.metadata?.kopycat_user ? String(m.metadata.kopycat_user) : null,
    variantId,
    productId: m.product_id ?? m.product?.id ?? null,
    status: String(m.status ?? "unresolved"),
    // Le plan à vie : rien ne se renouvelle, `renewal_price` peut valoir 0 ; son prix et sa devise sont ceux du tarif fixé.
    periodDays: plan?.once ? 0 : typeof m.billing_period_days === "number" ? m.billing_period_days : plan?.days ?? null,
    price: plan?.once ? plan.price.toFixed(2) : money(m.renewal_price) ?? (plan ? plan.price.toFixed(2) : null),
    currency: plan?.once ? plan.currency : moneyCurrency(m.renewal_price, m.currency) ?? (plan ? plan.currency : null),
    periodEnd: toMs(m.current_period_end ?? m.renewal_period_end ?? m.expires_at),
    cancelAtPeriodEnd: m.cancel_at_period_end === true,
    manageUrl: typeof m.manage_url === "string" ? m.manage_url : null,
    whopUpdatedAt: toMs(m.updated_at),
  });
}

/** Les adhésions rangées avec accès, à relire chez Whop (500 au plus). */
export const toReconcile = internalQuery({
  args: {},
  handler: async (ctx) =>
    (await ctx.db.query("subscriptions").order("desc").take(2000)).filter(hasAccess).slice(0, 500).map((s) => s.membershipId),
});

/**
 * Réconciliation quotidienne (audit S9, Q27) : chaque adhésion rangée avec accès est relue chez Whop. Une adhésion
 * terminée n'émet plus d'événement : sans cette relecture, un état faux (événement perdu, instantané périmé) restait
 * Pro à vie. Cron dans convex/crons.ts.
 */
export const reconcile = internalAction({
  args: {},
  handler: async (ctx): Promise<string[]> => {
    if (!process.env.WHOP_API_KEY || backgroundOff()) return [];
    const ids: string[] = await ctx.runQuery(internal.whop.toReconcile, {});
    const notes: string[] = [];
    for (const id of ids) {
      try { notes.push(await syncMembership(ctx, id, null)); } catch (e) { notes.push(`${id} : ${String(e).slice(0, 200)}`); }
    }
    console.log(`[whop] réconciliation : ${notes.join(" ; ") || "aucune adhésion avec accès"}`);
    return notes;
  },
});

// ─── Le webhook : https://<déploiement>.convex.site/whop/webhook ───

/**
 * Prend un événement à traiter (audit Q27) : « go » s'il est neuf (ou si un traitement est resté coupé plus de 5 min),
 * « busy » s'il est en cours de traitement (Whop doit le renvoyer plus tard, pas recevoir 200), « done » s'il est traité.
 */
export const claimEvent = internalMutation({
  args: { eventId: v.string(), type: v.string() },
  handler: async (ctx, { eventId, type }): Promise<"go" | "busy" | "done"> => {
    const now = Date.now();
    const row = await ctx.db.query("whopEvents").withIndex("by_event", (q) => q.eq("eventId", eventId)).first();
    if (!row) {
      await ctx.db.insert("whopEvents", { eventId, type, at: now, state: "processing" });
      return "go";
    }
    if (row.state !== "processing") return "done";
    if (now - row.at < 5 * 60_000) return "busy";
    await ctx.db.patch(row._id, { at: now });
    return "go";
  },
});
export const noteEvent = internalMutation({
  args: { eventId: v.string(), note: v.string(), release: v.boolean() },
  handler: async (ctx, { eventId, note, release }) => {
    const row = await ctx.db.query("whopEvents").withIndex("by_event", (q) => q.eq("eventId", eventId)).first();
    if (!row) return;
    // Échec : l'événement est rendu, pour que le renvoi de Whop soit traité.
    if (release) await ctx.db.delete(row._id);
    else await ctx.db.patch(row._id, { note, state: "done" });
  },
});

const enc = new TextEncoder();
const b64 = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
/** Les clés possibles : le secret tel quel (doc Whop : « ne retire pas le préfixe ») ou sa partie base64 (norme). */
function keyCandidates(secret: string): Uint8Array[] {
  const keys = [enc.encode(secret)];
  const rest = secret.replace(/^(whsec_|ws_)/, "");
  try {
    keys.push(Uint8Array.from(atob(rest), (c) => c.charCodeAt(0)));
  } catch {
    /* pas du base64 */
  }
  return keys;
}
function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export async function verifySignature(secret: string, id: string, ts: string, body: string, header: string): Promise<boolean> {
  // « v1,<signature> », séparées par des espaces ; une autre version n'est pas comprise, donc refusée (audit Q41).
  const sent = header.split(" ").map((p) => p.split(",")).filter(([version, sig]) => version === "v1" && !!sig).map(([, sig]) => sig);
  const msg = enc.encode(`${id}.${ts}.${body}`);
  for (const k of keyCandidates(secret)) {
    const key = await crypto.subtle.importKey("raw", k as unknown as ArrayBuffer, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const mine = b64(await crypto.subtle.sign("HMAC", key, msg as unknown as ArrayBuffer));
    if (sent.some((s) => sameText(s, mine))) return true;
  }
  return false;
}

async function handleEvent(ctx: ActionCtx, event: Json): Promise<string> {
  const type = String(event.type ?? "");
  const d: Json = event.data ?? {};
  if (type.startsWith("membership.")) {
    if (!d.id) return "adhésion sans id";
    return await syncMembership(ctx, String(d.id), d);
  }
  if (type.startsWith("payment.")) {
    if (!d.id) return "paiement sans id";
    const status = type === "payment.succeeded" ? "paid" : type === "payment.failed" ? "failed" : String(d.status ?? type.split(".")[1]);
    const membershipId = d.membership_id ?? d.membership?.id ?? null;
    await ctx.runMutation(internal.whop.savePayment, {
      paymentId: String(d.id), userKey: d.metadata?.kopycat_user ? String(d.metadata.kopycat_user) : null,
      membershipId: membershipId ? String(membershipId) : null, total: money(d.total ?? d.final_amount ?? d.amount),
      currency: moneyCurrency(d.total, d.currency), status, createdAt: toMs(d.created_at) ?? Date.now(),
    });
    // Un paiement réussi rattrape une activation dont l'événement se serait perdu. Un échec de la relecture remonte
    // (réponse 500, Whop renvoie) : avant, il était avalé et l'événement marqué traité (audit Q27).
    return membershipId ? `paiement ${d.id} ${status} ; ` + (await syncMembership(ctx, String(membershipId), null)) : `paiement ${d.id} ${status}`;
  }
  if (type.startsWith("refund.") || type.startsWith("dispute.")) {
    // Audit S10 : un remboursement total ou un litige coupe l'accès tout de suite, même si Whop laisse l'adhésion active.
    // L'adhésion se retrouve par le paiement rangé (la charge d'un remboursement ne la porte pas), sinon chez Whop.
    const dispute = type.startsWith("dispute.");
    if (!dispute && String(d.status ?? "succeeded") !== "succeeded") return `${type} ${d.id ?? "?"} : ${d.status}, rien à faire encore`;
    const paymentId = d.payment_id ?? d.payment?.id ?? null;
    const paid: { membershipId: string | null; total: string | null } | null = paymentId
      ? await ctx.runMutation(internal.whop.markPayment, { paymentId: String(paymentId), status: dispute ? "disputed" : "refunded" }) : null;
    let membershipId: string | null = d.membership_id ?? d.membership?.id ?? paid?.membershipId ?? null;
    let total = paid?.total ?? null;
    if (paymentId && (!membershipId || total === null)) {
      const p: Json = await whopApi(`/payments/${paymentId}`);
      membershipId ??= p.membership_id ?? p.membership?.id ?? null;
      total ??= money(p.total ?? p.final_amount ?? p.amount);
    }
    // Montant du remboursement inconnu : tenu pour total (garder l'accès après un remboursement total serait pire).
    const amount = money(d.amount ?? d.total);
    if (!dispute && amount !== null && total !== null && cents(amount) < cents(total)) return `remboursement partiel ${d.id ?? "?"} (${amount} sur ${total}) : accès gardé`;
    if (!membershipId) return `${type} ${paymentId ?? "?"} : adhésion introuvable`;
    await whopApi(`/memberships/${membershipId}/cancel`, { method: "POST" }).catch((e) => {
      if (!/Whop (404|409|422)/.test(String(e))) throw e; // déjà résiliée chez Whop : rien de plus à faire
    });
    const cut: string = await ctx.runMutation(internal.whop.revoke, { membershipId: String(membershipId), reason: dispute ? "litige" : "remboursement" });
    return `${cut} ; ${await syncMembership(ctx, String(membershipId), null)}`;
  }
  return `ignoré : ${type}`;
}

export const webhook = httpAction(async (ctx, req) => {
  const secret = process.env.WHOP_WEBHOOK_SECRET;
  if (!secret) return new Response("webhook non configuré", { status: 500 });
  const id = req.headers.get("webhook-id");
  const ts = req.headers.get("webhook-timestamp");
  const sig = req.headers.get("webhook-signature");
  const body = await req.text();
  if (!id || !ts || !sig) return new Response("signature absente", { status: 400 });
  if (!Number.isFinite(Number(ts)) || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return new Response("horodatage hors délai", { status: 400 });
  if (!(await verifySignature(secret, id, ts, body, sig))) return new Response("signature invalide", { status: 401 });
  let event: Json;
  try {
    event = JSON.parse(body);
  } catch {
    return new Response("corps illisible", { status: 400 });
  }
  const claim: "go" | "busy" | "done" = await ctx.runMutation(internal.whop.claimEvent, { eventId: id, type: String(event.type ?? "") });
  if (claim === "done") return new Response("déjà traité", { status: 200 });
  if (claim === "busy") return new Response("en cours de traitement, à renvoyer", { status: 409 });
  try {
    const note = await handleEvent(ctx, event);
    await ctx.runMutation(internal.whop.noteEvent, { eventId: id, note: note.slice(0, 500), release: false });
    console.log(`[whop] ${event.type} : ${note}`);
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error(`[whop] ${event.type} : échec`, String(e).slice(0, 500));
    await ctx.runMutation(internal.whop.noteEvent, { eventId: id, note: String(e).slice(0, 500), release: true });
    return new Response("échec, à renvoyer", { status: 500 });
  }
});

// ─── Retour de Whop sans webhook (audit Q6) ───

/**
 * « Vérifier mon paiement » : relit chez Whop les adhésions du produit reliées à la personne connectée (metadata
 * kopycat_user) et les range, comme le ferait le webhook. Recours quand le webhook n'arrive pas (secret mal réglé, panne).
 * 6 vérifications par 10 min au plus. Rend si l'accès est ouvert et combien d'adhésions ont été trouvées.
 * Hypothèse : GET /memberships accepte account_id et product_ids (doc v1, non essayé sur un achat réel).
 */
export const verifierPaiement = action({
  args: {},
  handler: async (ctx): Promise<{ pro: boolean; trouvees: number }> => {
    const userId = await liveUserIdInAction(ctx);
    if (userId === null) throw new Error("Non connecté");
    if (!(await ctx.runMutation(internal.authLimits.hit, { key: `verif:${userId}`, max: 6, windowMs: 600_000 }))) throw new ConvexError({ code: "TROP_DE_DEMANDES" });
    const body = await whopApi(`/memberships?account_id=${ACCOUNT}&product_ids=${PRODUCT}&first=100`);
    const list: Json[] = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
    const mine = list.filter((m) => String(m.metadata?.kopycat_user ?? "") === userId && m.id);
    for (const m of mine) await syncMembership(ctx, String(m.id), m);
    return { pro: (await ctx.runQuery(internal.whop.alreadyPro, { userId })) === true, trouvees: mine.length };
  },
});

// ─── Réglages › Formule et facturation ───

/** L'abonnement de la personne connectée et ses paiements (Réglages). */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await liveUserId(ctx);
    if (userId === null) return null;
    const subs = (await ctx.db.query("subscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).collect())
      .sort((a, b) => Number(hasAccess(b)) - Number(hasAccess(a)) || (b.periodEnd ?? 0) - (a.periodEnd ?? 0));
    const s = subs[0];
    const payments = (await ctx.db.query("whopPayments").withIndex("by_user", (q) => q.eq("userId", userId)).collect())
      .filter((p) => p.status !== "failed").sort((a, b) => b.createdAt - a.createdAt).slice(0, 24);
    return {
      // L'offre du 1er mois à -50 % est un essai PAYANT chez Whop : ce mois-là est payé, Réglages le dit « Actif ».
      // Le plan à vie a chez Whop le statut « completed » (achat unique) : Réglages le dit « Actif » tant qu'il donne l'accès.
      sub: s ? { formule: formuleOf(s), status: (s.status === "trialing" && isOfferPlan(s.variantId)) || (s.status === "completed" && hasAccess(s)) ? "active" : s.status, active: hasAccess(s), price: s.price, currency: s.currency, periodEnd: s.periodEnd, cancelAtPeriodEnd: s.cancelAtPeriodEnd, manageUrl: s.manageUrl } : null,
      payments: payments.map((p) => ({ id: p.paymentId, total: p.total, currency: p.currency, status: p.status, at: p.createdAt })),
    };
  },
});

/** Résilier (fin de période) ou reprendre l'abonnement en cours. L'état revient aussi par le webhook. */
export const setCancel = action({
  args: { cancel: v.boolean(), reason: v.optional(v.string()) },
  handler: async (ctx, { cancel, reason }): Promise<string> => {
    const userId = await liveUserIdInAction(ctx);
    if (userId === null) throw new Error("Non connecté");
    const sub = await ctx.runQuery(internal.whop.activeSub, { userId });
    if (!sub) throw new Error("Aucun abonnement en cours");
    // Le plan à vie est payé une fois : rien à résilier (Réglages n'en montre pas le bouton).
    if (isLifetimePlan(sub.variantId)) throw new ConvexError({ code: "A_VIE" });
    // cancel_at_period_end: true est indispensable : sans lui, Whop coupe l'accès tout de suite.
    if (cancel) await whopApi(`/memberships/${sub.membershipId}/cancel`, { method: "POST", body: { cancel_at_period_end: true, ...(reason ? { reason: reason.slice(0, 200) } : {}) } });
    else await whopApi(`/memberships/${sub.membershipId}`, { method: "PATCH", body: { cancel_at_period_end: false } });
    return await syncMembership(ctx, sub.membershipId, null);
  },
});
