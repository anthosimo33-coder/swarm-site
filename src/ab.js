// Le test A/B de l'onboarding avant le paywall (26/11/2026, convex/ab.ts).
//
// A : le parcours d'avant (/inscription, puis l'aperçu et les formules). B : l'onboarding /plan (maquette B1), qui demande
// le compte au milieu, puis son paywall. Le bras est tiré à l'arrivée sur le parcours (la première visite de /inscription ou
// de /plan), une fois pour toutes dans ce navigateur, puis écrit sur le compte à l'inscription (ab.enroll) : la même
// personne garde le même bras, et l'app le relit sur son compte depuis n'importe quel appareil.
//
// ?bras=A ou ?bras=B impose le bras (essais) ; ses événements portent « force » et sortent de l'analyse. Un navigateur
// piloté (tests) reste en A sans rien envoyer, sauf bras imposé.
//
// L'interrupteur : le tirage ne tourne qu'avec VITE_AB_ONBOARDING=1 au build (Vercel). Sans lui, tout le monde reste en A
// (le parcours d'avant) et seul ?bras= ouvre /plan : le site peut partir avant le backend et la clé PostHog.
//
// La mesure : chaque événement part à convex.site/e (déjà permis par la CSP), qui le relaie à PostHog et le garde pour
// l'admin › Détail (convex/mesure.ts). Aucun cookie, aucun script PostHog dans la page ; trois clés du stockage local : le
// bras, un identifiant anonyme tiré au hasard, et « arrivée déjà comptée ».

import { getLang } from './i18n.js';

const ARM = 'kc.ab.onboarding';
const FORCED = 'kc.ab.force';
const VISITOR = 'kc.visiteur';
const PRIX = 'kc.ab.prix';
const PRIX_FORCE = 'kc.ab.prix.force';

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage refusé : le bras se retire à chaque visite */ } };
const robot = () => typeof navigator !== 'undefined' && navigator.webdriver === true;

/**
 * Le bras, sans effet de bord (testé par scripts/ab.test.mjs). `stored` : le bras gardé ; `forced` : ?bras= ;
 * `random` : un tirage dans [0, 1[. Rend { arm, fresh (à garder et à annoncer), forced }.
 */
export function decideArm({ stored, forced, random, robot: isRobot = false }) {
  const f = typeof forced === 'string' ? forced.toUpperCase() : null;
  if (f === 'A' || f === 'B') return { arm: f, fresh: stored !== f, forced: true };
  if (stored === 'A' || stored === 'B') return { arm: stored, fresh: false, forced: false };
  if (isRobot) return { arm: 'A', fresh: false, forced: false };
  return { arm: random() < 0.5 ? 'A' : 'B', fresh: true, forced: false };
}

const uuid = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** L'identifiant anonyme de ce navigateur (tiré au premier besoin). */
export function visitorId() {
  let id = read(VISITOR);
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) { id = uuid(); write(VISITOR, id); }
  return id;
}

export const currentArm = () => { const a = read(ARM); return a === 'A' || a === 'B' ? a : null; };
export const isForced = () => read(FORCED) === '1';

/** Une session Convex Auth est gardée dans ce navigateur : la personne a déjà un compte, elle reste hors du tirage. */
export function signedIn() {
  try { return Object.keys(localStorage).some((k) => k.startsWith('__convexAuthJWT')); } catch { return false; }
}

// ─── Le test de prix (06/12/2026, convex/abMath.ts TEST_PRIX) ───
// « 19 » : le mensuel à 19,99 et l'annuel à 239,88 ; « 29 » : 29,99 et 359,88, les prix d'avant. Tiré à la première page vue
// du site, indépendamment du bras de l'onboarding, une fois pour toutes dans ce navigateur, puis écrit sur le compte à
// l'inscription (ab.enroll) : c'est le compte que le serveur lit pour choisir le tarif Whop, jamais la page. Un navigateur
// qui garde déjà une session (un compte d'avant le test) n'est pas tiré : il voit 29,99, comme son compte paie. ?prix=19 ou
// ?prix=29 impose le bras (essais, hors analyse), gardé d'une page à l'autre.
//
// L'interrupteur : PRIX_ON. Éteint, plus aucun tirage et le bras gardé n'est plus lu (tout le monde voit 29,99), sauf bras
// imposé. Ne l'allumer qu'une fois les six tarifs Whop du bras « 19 » créés et rangés (convex/whop.ts) et le backend déployé.
export const PRIX_ON = true;

/**
 * Le bras de prix, sans effet de bord (testé par scripts/ab.test.mjs). `stored` : le bras gardé ; `forced` : ?prix= ;
 * `storedForced` : le bras gardé avait été imposé ; `signedIn` : une session est gardée. Rend { prix, fresh, forced }.
 */
export function decidePrix({ stored, forced, storedForced = false, random, robot: isRobot = false, signedIn: session = false, on = PRIX_ON }) {
  if (forced === '19' || forced === '29') return { prix: forced, fresh: stored !== forced || !storedForced, forced: true };
  if ((stored === '19' || stored === '29') && (on || storedForced)) return { prix: stored, fresh: false, forced: storedForced };
  if (!on || isRobot || session) return { prix: '29', fresh: false, forced: false };
  return { prix: random() < 0.5 ? '29' : '19', fresh: true, forced: false };
}

/** Le bras de prix gardé dans ce navigateur, s'il compte (tirage ouvert ou bras imposé) ; null sinon. */
export function currentPrix() {
  const px = read(PRIX);
  return (px === '19' || px === '29') && (PRIX_ON || read(PRIX_FORCE) === '1') ? px : null;
}
export const isPrixForced = () => read(PRIX_FORCE) === '1';

const ENV = import.meta.env || {}; // hors de Vite (tests) : vide
const ON = ENV.VITE_AB_ONBOARDING === '1';
const SITE = (ENV.VITE_CONVEX_SITE_URL || (ENV.VITE_CONVEX_URL || '').replace(/\.convex\.cloud\/?$/, '.convex.site')).replace(/\/+$/, '');

/** Le type d'appareil, pour la mesure : « telephone » (écran tactile ou navigateur mobile) ou « ordinateur ». */
export function appareil() {
  try {
    if (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return 'telephone';
    return window.matchMedia('(pointer: coarse)').matches ? 'telephone' : 'ordinateur';
  } catch {
    return 'ordinateur';
  }
}

/**
 * D'où vient un visiteur (mesure détaillée, convex/mesureMath.ts) : le navigateur intégré de TikTok ou d'Instagram (qui
 * n'envoient souvent aucune page d'origine), la recherche Google, un autre site, ou rien (accès direct). Sans effet de
 * bord (testé par scripts/mesure.test.mjs). Rend { origine, hote } ; `hote` : le site d'origine, sans son chemin.
 */
export function origineDe({ referrer = '', ua = '', search = '', host = '' }) {
  const utm = (new URLSearchParams(search).get('utm_source') || '').toLowerCase();
  let hote = '';
  try { hote = referrer ? new URL(referrer).hostname.replace(/^www\./, '').toLowerCase() : ''; } catch { hote = ''; }
  const own = host.replace(/^www\./, '').toLowerCase();
  if (hote && own && (hote === own || hote.endsWith('.' + own))) hote = ''; // une page du site vers une autre
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua) || utm.includes('tiktok') || /(^|\.)tiktok\.com$/.test(hote)) return { origine: 'tiktok', hote };
  if (/Instagram/i.test(ua) || utm.includes('instagram') || /(^|\.)instagram\.com$/.test(hote)) return { origine: 'instagram', hote };
  if (/(^|\.)google\.[a-z.]+$/.test(hote) || utm === 'google') return { origine: 'google', hote };
  if (hote) return { origine: 'autre', hote: hote.slice(0, 60) };
  return { origine: 'direct', hote: '' };
}

/** Les événements qui partent sans bras (la mesure détaillée seulement, pas PostHog) : convex/abMath.ts, MESURE_EVENTS. */
const SANS_BRAS = new Set(['arrivee', 'prix_exposition', 'caisse']);
/** Les événements du test qui partent aussi d'un compte sans bras, sans `test` ni `bras` : convex/abMath.ts, HORS_TEST_EVENTS. */
const HORS_TEST = new Set(['paywall_vu', 'paiement_commence']);
/** Un événement part-il sans bras ? (testé par scripts/ab.test.mjs) */
export const partSansBras = (event) => SANS_BRAS.has(event) || HORS_TEST.has(event);

/**
 * Envoie un événement. Ceux du test (ab_exposition, onboarding_vu…) : `arm` et `user` (id du compte) sont ceux du compte
 * connecté quand la page les connaît (l'app), sinon le bras de ce navigateur ; hors du test (aucun bras), rien ne part.
 * `arrivee` part même sans bras.
 */
export function track(event, props = {}, { arm = currentArm(), user = null, forced = isForced(), prix = currentPrix(), prixForced = isPrixForced() } = {}) {
  const hasArm = arm === 'A' || arm === 'B';
  if ((!hasArm && !partSansBras(event)) || !SITE.includes('.convex.site') || (robot() && !forced)) return;
  // La langue de la page (« fr » ou « en ») part avec chaque événement : les anglophones entrent dans le test (décision du
  // 01/12/2026), l'analyse peut les séparer. L'appareil aussi (mesure détaillée). convex/abMath.ts accepte 8 propriétés.
  const body = JSON.stringify({ e: event, v: visitorId(), ...(hasArm ? { b: arm } : {}), ...(user ? { u: user } : {}), ...(forced ? { f: true } : {}), p: { ...props, langue: getLang(), appareil: appareil(), ...(prix === '19' || prix === '29' ? { prix } : {}), ...(prix && prixForced ? { prix_force: true } : {}) } });
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(`${SITE}/e`, new Blob([body], { type: 'text/plain' }))) return;
  } catch { /* repli ci-dessous */ }
  fetch(`${SITE}/e`, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => {});
}

/**
 * La première page vue par ce navigateur (mesure détaillée, admin › Détail › Provenance) : son origine et la page, une
 * fois pour toutes. Une personne déjà connectée n'est pas une nouvelle visite : rien ne part.
 */
export function arrivee() {
  prixArm(); // le bras de prix tiré avant : l'arrivée le porte
  try {
    if (signedIn() || read(ARRIVEE)) return;
    const { origine, hote } = origineDe({ referrer: document.referrer, ua: navigator.userAgent, search: location.search, host: location.hostname });
    track('arrivee', { origine, page: location.pathname.slice(0, 40), ...(hote ? { hote } : {}) }, { arm: currentArm() });
    write(ARRIVEE, '1');
  } catch { /* stockage ou adresse illisibles : pas d'arrivée comptée */ }
}
const ARRIVEE = 'kc.arrivee';

/** Le bras de ce navigateur, tiré et annoncé (ab_exposition) à la première arrivée sur le parcours. */
export function armFor(search = typeof location !== 'undefined' ? location.search : '') {
  // Interrupteur éteint ou navigateur piloté : pas de nouveau tirage (A), sauf bras imposé, gardé d'une page à l'autre
  // (le retour de Google n'a plus ?bras= dans l'adresse).
  const r = decideArm({ stored: ON || isForced() ? currentArm() : null, forced: new URLSearchParams(search).get('bras'), random: Math.random, robot: robot() || !ON });
  if (r.fresh) {
    write(ARM, r.arm);
    if (r.forced) write(FORCED, '1');
    track('ab_exposition', {}, { arm: r.arm, forced: r.forced });
  }
  return r.arm;
}

/**
 * Le bras de prix de ce navigateur (« 19 » ou « 29 »), tiré à la première page vue et annoncé (prix_exposition, gardé
 * dans la mesure détaillée seulement). Les pages qui montrent un prix le passent en prop `prix` (design/Tarifs…).
 */
export function prixArm(search = typeof location !== 'undefined' ? location.search : '') {
  const r = decidePrix({ stored: read(PRIX), forced: new URLSearchParams(search).get('prix'), storedForced: read(PRIX_FORCE) === '1', random: Math.random, robot: robot(), signedIn: signedIn() });
  if (r.fresh) {
    write(PRIX, r.prix);
    if (r.forced) write(PRIX_FORCE, '1');
    track('prix_exposition', {}, { prix: r.prix, prixForced: r.forced });
  }
  return r.prix;
}

// La progression de l'onboarding B, gardée dans ce navigateur : un rechargement ou le retour de Google reprend au même écran.
const PLAN = 'kc.plan';
export const readPlan = () => { try { const v = JSON.parse(read(PLAN) || 'null'); return v && typeof v === 'object' ? v : null; } catch { return null; } };
export const savePlan = (state) => write(PLAN, JSON.stringify(state));

// Une progression gardée au-delà de l'inscription (les apps, la signature, le paywall) suppose un compte connecté. Sans
// lui (déconnecté dans l'app, session expirée), le paywall s'affichait et son bouton ouvrait un paiement impossible (vu
// en prod le 08/12/2026). Elle reprend donc à l'inscription, où l'adresse retrouve le compte (code par e-mail), réponses
// gardées ; la signature est à refaire, sinon son écran resterait sur « Signé. On prépare ton plan. » sans passer au
// paywall. null : rien à changer (testé par scripts/plan-sans-compte.test.mjs).
const APRES_COMPTE = ['app', 'engagement', 'paywall'];
export const repriseSansCompte = (saved) =>
  saved && APRES_COMPTE.includes(saved.step) ? { ...saved, step: 'inscription', signed: false } : null;
