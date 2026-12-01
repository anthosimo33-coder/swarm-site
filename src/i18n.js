// Les deux langues du site : le français (la source, celle des maquettes du canevas) et l'anglais américain.
//
// Où se décide la langue :
//  - une page publique la porte dans son adresse : /tarifs en français, /en/pricing en anglais. Sa page HTML le dit par
//    <html data-lang="…"> ; la redirection de la première visite (vercel.json) choisit l'adresse d'après le navigateur ;
//  - l'app (/app), qui n'a qu'une adresse, lit le choix gardé (cookie kp_lang), sinon la première langue du navigateur.
// Le choix fait à la main se garde dans le cookie kp_lang : la redirection de vercel.json le lit aussi.
//
// Les textes : chaque maquette reste en français ; scripts/dc2preact.py écrit dans l'écran généré les deux versions de
// chaque phrase ($T), lues dans le catalogue i18n/*.en.json. Rien à charger au moment d'afficher.

export const LANGS = ['fr', 'en'];
export const COOKIE = 'kp_lang';
const LOCALES = { fr: 'fr-FR', en: 'en-US' };

let lang = 'fr';
// Les valeurs venues des DONNÉES qui ont un nom anglais : les niches du Radar (convex/radar/radarFicheMath.ts, rangées
// en base par leur nom français). Lues par $tr à l'affichage ; la clé reste le nom français.
let data = {
  'Séduction IA': 'AI Rizz', 'Jalousie et ex': 'Exes & Jealousy', 'Couple': 'Couples', 'Rencontres': 'Dating',
  'Études': 'Study', 'Langues': 'Languages', 'Santé et physique': 'Health & Fitness', 'Bien-être mental': 'Mental Wellness',
  'Beauté IA': 'AI Beauty', 'Foi': 'Faith', 'Side hustle': 'Side Hustles', 'Finance': 'Finance', 'Productivité': 'Productivity',
  'Création de contenu': 'Content Creation', 'Social et loisirs': 'Social & Entertainment', 'Autres': 'Other',
  'Toutes les niches': 'All niches',
};

export const getLang = () => lang;
export const setLang = (l) => { lang = l === 'en' ? 'en' : 'fr'; };
/** La locale des nombres et des dates (Intl) : fr-FR ou en-US. */
export const $loc = () => LOCALES[lang];
/** La langue de la page, pour un écran qui choisit ses données (marché par défaut, fiche App Store du pays). */
export const $lang = () => lang;

/**
 * Un nombre déjà écrit à la française dans des données figées (« 1,3 k », « 10 460 », « 4,5 », « 9,99 », « 12 % ») : sa
 * version anglaise sur le site anglais (« 1.3K », « 10,460 », « 4.5 », « 9.99 », « 12% »). Toute autre valeur ne change pas.
 */
export function $num(s) {
  if (lang !== 'en' || typeof s !== 'string') return s;
  return s
    .replace(/(\d)[ \u00a0\u202f](?=\d{3}\b)/g, '$1,')
    .replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2')
    .replace(/(\d)[ \u00a0\u202f]?k\b/g, '$1K')
    .replace(/(\d)[ \u00a0\u202f]M\b/g, '$1M')
    .replace(/(\d)[ \u00a0\u202f]%/g, '$1%');
}

/** La langue du navigateur : français si sa PREMIÈRE langue est le français (fr, fr-FR, fr-CA…), anglais sinon. */
export function browserLang(nav) {
  const first = (nav?.languages?.[0] || nav?.language || '').toLowerCase();
  return /^fr\b/.test(first) ? 'fr' : 'en';
}

/** Le choix gardé dans le cookie, ou null. */
export function cookieLang(cookie = '') {
  const m = /(?:^|;\s*)kp_lang=(fr|en)\b/.exec(cookie);
  return m ? m[1] : null;
}

/**
 * La langue de la page : celle que porte son HTML (pages publiques), sinon le choix gardé, sinon le navigateur.
 * `open` : l'anglais est ouvert au public (VITE_EN_PUBLIC=1 au build). Avant, l'app reste en français pour tout le monde,
 * sauf un choix gardé (cookie kp_lang=en, pour les essais). `doc` et `nav` en paramètres pour les tests.
 */
export function detectLang(doc, nav, open = true) {
  const fixed = doc?.documentElement?.dataset?.lang;
  if (fixed === 'fr' || fixed === 'en') return fixed;
  return cookieLang(doc?.cookie || '') ?? (open ? browserLang(nav) : 'fr');
}

/** Garde le choix d'une langue (1 an), pour ce site et la redirection de vercel.json. */
export function rememberLang(l, doc = globalThis.document) {
  if (!doc || !LANGS.includes(l)) return;
  doc.cookie = `${COOKIE}=${l}; Path=/; Max-Age=31536000; SameSite=Lax${globalThis.location?.protocol === 'https:' ? '; Secure' : ''}`;
}

/** Remplit {nom} avec vars[nom] (rien si la valeur manque : la marque reste visible plutôt qu'un « undefined »). */
export function fill(s, vars) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined || vars[k] === null ? m : String(vars[k])));
}

/** Une phrase traduite par le convertisseur : la version de la langue de la page, ses {trous} remplis. */
export const $T = (fr, en, vars) => fill(lang === 'en' ? en : fr, vars);

/**
 * Un pluriel : `count` choisit la forme. Français : 0 et 1 au singulier ; anglais : 1 seul au singulier.
 * {n} vaut `count` si `vars` ne le donne pas (le nombre formaté, souvent).
 */
export function $P(frOne, frMany, enOne, enMany, count, vars) {
  const n = Number(count);
  const one = lang === 'en' ? n === 1 : Math.abs(n) < 2;
  const s = lang === 'en' ? (one ? enOne : enMany) : (one ? frOne : frMany);
  return fill(s, { n: count, ...vars });
}

/**
 * Une valeur venue des DONNÉES (nom de niche, de marché) : sa version anglaise si le dictionnaire des données la connaît.
 * Les phrases des maquettes, elles, sont traduites à la génération ($T) ; ceci ne sert qu'aux valeurs calculées.
 */
export const $tr = (s, vars) => fill(lang === 'en' && typeof s === 'string' ? data[s] ?? s : s, vars);
export const registerData = (dict) => { data = { ...data, ...dict }; };

// Les adresses publiques et leur version anglaise. L'app (/app/…) et les fichiers n'ont qu'une adresse.
export const PATHS = {
  '/': '/en',
  '/tarifs': '/en/pricing',
  '/simulateur': '/en/calculator',
  '/plan': '/en/plan',
  '/inscription': '/en/signup',
  '/connexion': '/en/login',
  '/mot-de-passe-oublie': '/en/forgot-password',
  '/confirmer-adresse': '/en/confirm-email',
  '/cgv': '/en/terms',
  '/confidentialite': '/en/privacy',
  '/mentions-legales': '/en/legal',
};
const FR_OF = Object.fromEntries(Object.entries(PATHS).map(([fr, en]) => [en, fr]));

// Une adresse de fichier (« /tarifs.html », « /index.html » : serveur local, ancien lien) se lit comme son adresse propre.
const clean = (p) => (p === '/index.html' ? '/' : p.replace(/\.html$/, ''));
const split = (href) => {
  const m = /^([^?#]*)([?#].*)?$/.exec(href);
  return [clean(m[1] || '/'), m[2] || ''];
};

/** L'adresse `href` (française) dans la langue `to` ; une adresse inconnue (app, ancre, site externe) ne change pas. */
export function localPath(href, to = lang) {
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return href;
  const [path, rest] = split(href);
  if (to === 'en') return PATHS[path] ? PATHS[path] + rest : href;
  return FR_OF[path] ? FR_OF[path] + rest : href;
}

/** Une adresse du site dans la langue de la page (liens des écrans générés, redirections du code). */
export const $p = (href) => localPath(href, lang);

/** L'adresse de cette page dans l'autre langue (le sélecteur de langue). */
export const otherPath = (pathname, search = '', hash = '') => localPath(pathname, lang === 'en' ? 'fr' : 'en') + search + hash;

/** L'anglais ouvert au public (scripts/en-public.mjs : VITE_EN_PUBLIC au build ; dans Node, pour le pré-rendu, process.env). */
const OPEN = (import.meta.env?.VITE_EN_PUBLIC ?? globalThis.process?.env?.VITE_EN_PUBLIC) === '1';

/**
 * Le sélecteur de langue se montre (maquettes « Langue · A », validées le 01/12/2026) : une fois l'anglais ouvert au
 * public, ou sur une page anglaise, ou quand un choix est déjà gardé (essais avant l'ouverture). Hors navigateur (pré-rendu,
 * tests) : seulement sur une page anglaise, pour que le français pré-rendu reste celui d'avant.
 */
export const langOn = () => OPEN || lang === 'en' || (typeof document !== 'undefined' && cookieLang(document.cookie || '') !== null);

/**
 * Choisir une langue (le sélecteur) : le choix est gardé (cookie kp_lang), puis la même page s'ouvre dans cette langue
 * (/tarifs -> /en/pricing). Une page sans autre adresse (l'app) se recharge : la langue se relit au chargement.
 */
export function goLang(l, doc = globalThis.document, loc = globalThis.location) {
  if (!LANGS.includes(l)) return;
  rememberLang(l, doc);
  if (!loc) return;
  const fixed = doc?.documentElement?.dataset?.lang;
  if (fixed && fixed !== l) loc.assign(localPath(loc.pathname, l) + loc.search + loc.hash);
  else loc.reload();
}

// La langue de la page, fixée dès le chargement de ce module : avant tout module qui lit $T au chargement (les noms des
// onglets de src/app/tabbar.js, src/app/skeleton.js), quel que soit l'ordre des imports. L'anglais n'est proposé
// d'office (langue du navigateur) qu'une fois ouvert au public : VITE_EN_PUBLIC=1 au build. Hors navigateur (tests,
// pré-rendu), la langue se fixe à la main (setLang).
if (typeof document !== 'undefined') {
  setLang(detectLang(document, typeof navigator !== 'undefined' ? navigator : undefined, OPEN));
  document.documentElement.lang = lang;
}
