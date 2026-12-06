/**
 * La mesure détaillée (admin › Détail, maquette validée le 04/12/2026), sans base ni réseau. Testé par
 * scripts/mesure.test.mjs ; la page de l'admin (src/admin/detailMath.js) relit les mêmes règles.
 *
 * Deux résumés tenus à chaque événement, que l'admin lit d'un coup (une ligne par visiteur, une par compte), et un fil
 * brut, lu seulement pour le parcours d'une personne (convex/mesure.ts) :
 * - `parcours` : un visiteur, c'est-à-dire l'identifiant anonyme de son navigateur (src/ab.js). Son arrivée (origine,
 *   appareil, langue, page), son bras du test A/B et l'heure du tirage, les écrans de l'onboarding B vus (délai depuis l'arrivée), ses
 *   réponses, le paywall vu, le clic sur payer ; et le compte créé depuis ce navigateur (posé à l'inscription).
 * - `usages` : un compte. Sa première action utile dans l'app, ses jours d'activité (jours de Paris), ses compteurs
 *   d'actions, et les verrous de l'aperçu qu'il a touchés.
 */
import { isPrix, type Bras, type Prix } from "./abMath";

/** D'où vient un visiteur, lu par la page à son arrivée (src/ab.js, origineDe). */
export const ORIGINES = new Set(["tiktok", "instagram", "google", "direct", "autre"]);
export const APPAREILS = new Set(["telephone", "ordinateur"]);

/** Les actions de l'app (mesure.action). `session` : l'app ouverte (une fois par chargement), pour savoir qui revient. */
export const ACTIONS = new Set(["session", "app", "video", "format", "createur", "recherche", "copie", "suivi", "alerte", "verrou"]);
/** Une action utile : ce qui compte pour « activé » et pour « leur première action ». */
export const UTILES = new Set(["app", "video", "recherche", "copie", "suivi"]);

const KEY_RE = /^[a-z_]{1,24}$/;
/** Combien de clés au plus dans les écrans vus et les réponses d'un visiteur (14 écrans, 7 questions aujourd'hui). */
const MAX_KEYS = 24;
/** Combien de jours d'activité gardés par compte : assez pour J+30, la page ne lit pas plus loin. */
export const MAX_JOURS = 60;

export type Props = Record<string, string | number | boolean>;

export type ParcoursDoc = {
  v: string;
  t0: number;
  dernier: number;
  n: number;
  b?: Bras;
  f?: boolean;
  /** L'heure du tirage au sort (ab_exposition) : le visiteur est entré dans le test pendant la mesure. */
  x?: number;
  langue?: string;
  appareil?: string;
  origine?: string;
  page?: string;
  ecrans?: Record<string, number>;
  reponses?: Record<string, string>;
  paywall?: number;
  payer?: number;
  /** Un robot (convex/abMath.ts, estRobot) : il le reste, hors du test et de l'admin. */
  robot?: boolean;
  /** Le bras du test de prix (convex/abMath.ts, TEST_PRIX) ; `pf` : imposé par ?prix=, hors de l'analyse. */
  px?: Prix;
  pf?: boolean;
};

/**
 * Un événement de page (POST /e) appliqué au parcours de son visiteur. `cur` : le parcours gardé, ou null (premier
 * événement de ce navigateur : il devient l'arrivée). Rend le parcours complet, sans `_id` ni `u`.
 */
export function applyPage(
  cur: ParcoursDoc | null,
  e: { event: string; visitor: string; bras: Bras | null; forced: boolean; props: Props; robot?: boolean },
  now: number,
): ParcoursDoc {
  const d: ParcoursDoc = cur ? { ...cur } : { v: e.visitor, t0: now, dernier: now, n: 0 };
  d.dernier = Math.max(d.dernier, now);
  d.n = Math.min(d.n + 1, 1_000_000);
  // Le bras : celui du tirage, gardé. Un bras imposé (?bras=, essais) le remplace et sort le visiteur de l'analyse.
  if (e.bras && (!d.b || e.forced)) d.b = e.bras;
  if (e.forced) d.f = true;
  if (e.robot) d.robot = true;
  const p = e.props;
  // Le bras du test de prix (convex/abMath.ts, TEST_PRIX), porté par chaque événement de la page : celui du tirage, gardé ;
  // un bras imposé (?prix=) le remplace et sort le visiteur de l'analyse du prix.
  if (isPrix(p.prix) && (!d.px || p.prix_force === true)) d.px = p.prix;
  if (p.prix_force === true) d.pf = true;
  if (!d.langue && (p.langue === "fr" || p.langue === "en")) d.langue = p.langue;
  if (!d.appareil && typeof p.appareil === "string" && APPAREILS.has(p.appareil)) d.appareil = p.appareil;
  if (e.event === "arrivee") {
    if (!d.origine && typeof p.origine === "string" && ORIGINES.has(p.origine)) d.origine = p.origine;
    if (!d.page && typeof p.page === "string") d.page = p.page.slice(0, 40);
  }
  if (e.event === "onboarding_vu" && typeof p.ecran === "string" && KEY_RE.test(p.ecran)) {
    const ec = { ...(d.ecrans ?? {}) };
    if (ec[p.ecran] === undefined && Object.keys(ec).length < MAX_KEYS) ec[p.ecran] = Math.max(0, now - d.t0);
    d.ecrans = ec;
  }
  if (e.event === "onboarding_reponse" && typeof p.question === "string" && KEY_RE.test(p.question) && p.reponse !== undefined) {
    const r = { ...(d.reponses ?? {}) };
    if (r[p.question] !== undefined || Object.keys(r).length < MAX_KEYS) r[p.question] = String(p.reponse).slice(0, 40);
    d.reponses = r;
  }
  if (e.event === "ab_exposition" && d.x === undefined) d.x = now;
  if (e.event === "paywall_vu" && d.paywall === undefined) d.paywall = now;
  if (e.event === "paiement_commence" && d.payer === undefined) d.payer = now;
  return d;
}

/**
 * Le jour de Paris d'un instant : le nombre de jours depuis le 01/01/1970 à l'heure de Paris (heure d'été du dernier
 * dimanche de mars au dernier dimanche d'octobre, à 1 h UTC). « Revenu le lendemain » = actif le jour J+1 de Paris.
 */
export function jourParis(t: number): number {
  const y = new Date(t).getUTCFullYear();
  const lastSunday = (month: number) => {
    const last = new Date(Date.UTC(y, month + 1, 0));
    return Date.UTC(y, month + 1, 0 - last.getUTCDay(), 1);
  };
  const off = t >= lastSunday(2) && t < lastSunday(9) ? 2 : 1;
  return Math.floor((t + off * 3_600_000) / 86_400_000);
}

export type UsageDoc = {
  jours: number[];
  dernier: number;
  n: Record<string, number>;
  premiere?: { e: string; t: number };
  verrous?: Record<string, number>;
};

/** Une action de l'app appliquée à l'usage de son compte. Rend null pour une action inconnue. */
export function applyAction(cur: UsageDoc | null, e: string, props: Props, now: number): UsageDoc | null {
  if (!ACTIONS.has(e)) return null;
  const d: UsageDoc = cur ? { ...cur, jours: [...cur.jours], n: { ...cur.n } } : { jours: [], dernier: now, n: {} };
  d.dernier = Math.max(d.dernier, now);
  const day = jourParis(now);
  if (!d.jours.includes(day) && d.jours.length < MAX_JOURS) d.jours.push(day);
  d.n[e] = Math.min((d.n[e] ?? 0) + 1, 1_000_000);
  if (!d.premiere && UTILES.has(e)) d.premiere = { e, t: now };
  if (e === "verrou") {
    const quoi = typeof props.quoi === "string" && KEY_RE.test(props.quoi) ? props.quoi : "autre";
    const v = { ...(d.verrous ?? {}) };
    if (v[quoi] !== undefined || Object.keys(v).length < MAX_KEYS) v[quoi] = Math.min((v[quoi] ?? 0) + 1, 1_000_000);
    d.verrous = v;
  }
  return d;
}

/**
 * Ce qu'une action de l'app peut porter (mesure.action) : au plus 4 propriétés simples et courtes. Rend null sinon.
 * `q` (la recherche tapée) est coupée à 40 caractères.
 */
export function cleanProps(p: unknown): Props | null {
  if (p === undefined || p === null) return {};
  if (typeof p !== "object" || Array.isArray(p)) return null;
  const out: Props = {};
  const entries = Object.entries(p as Record<string, unknown>);
  if (entries.length > 4) return null;
  for (const [k, val] of entries) {
    if (!KEY_RE.test(k)) return null;
    if (typeof val === "string") out[k] = val.slice(0, k === "q" ? 40 : 80);
    else if (typeof val === "number" && Number.isFinite(val)) out[k] = val;
    else if (typeof val === "boolean") out[k] = val;
    else return null;
  }
  return out;
}
