import { defineConfig } from 'vite';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { EN_PUBLIC } from './scripts/en-public.mjs';

// L'anglais ouvert au public : scripts/en-public.mjs (toujours défini : app.html le lit, %VITE_EN_PUBLIC%, et Vite
// signalerait une variable absente).
process.env.VITE_EN_PUBLIC ??= EN_PUBLIC;

/**
 * En local, les adresses suivent vercel.json, lu ici : redirections, pages sans « .html » (cleanUrls), réécritures
 * (toute adresse /app/… sert app.html : l'app choisit l'écran elle-même). L'aperçu (`npm run preview`) sert aussi ses
 * en-têtes, CSP comprise, pour voir en local ce que la prod refusera ; `npm run dev` non (le rechargement à chaud de
 * Vite injecte des scripts que la CSP refuse).
 * Audit Q49 (19/11) : ce routage était recopié deux fois ici, et divergeait de vercel.json : une adresse avec un point
 * (/app/createurs/zinedine.gsbb) et /compte servaient la landing en local.
 */
const VERCEL = JSON.parse(readFileSync(resolve(import.meta.dirname, 'vercel.json'), 'utf8'));
/**
 * Un motif de vercel.json (« /app/:path* », « /assets/(.*) », « /(media|flags)/(.*) ») en expression régulière, comme
 * path-to-regexp : « (…) » est une expression telle quelle, « /:nom* » zéro ou plusieurs segments, « :nom » un segment.
 */
export const pattern = (source) => {
  let re = '';
  for (let i = 0; i < source.length;) {
    if (source[i] === '(') {
      let depth = 0, j = i;
      for (; j < source.length; j++) { if (source[j] === '(') depth++; else if (source[j] === ')' && --depth === 0) break; }
      re += source.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    const m = source.slice(i).match(/^\/:[A-Za-z_]\w*\*/) ?? source.slice(i).match(/^:[A-Za-z_]\w*/);
    if (m) { re += m[0].endsWith('*') ? '(?:/.*)?' : '[^/]+'; i += m[0].length; continue; }
    re += /[.+?^${}|[\]\\*]/.test(source[i]) ? '\\' + source[i] : source[i];
    i++;
  }
  return new RegExp(`^${re}$`);
};

/** Une condition `has` / `missing` de vercel.json (en-tête, cookie ou hôte) : présente, et si `value` est donnée, toute la
 * valeur lui correspond (expression régulière, comme Vercel et Next.js). L'hôte : kopycat.io sans www (fichier Apple Pay). */
const headerOf = (headers, key) => { for (const k of Object.keys(headers ?? {})) if (k.toLowerCase() === key.toLowerCase()) return headers[k]; return undefined; };
const cookieOf = (headers, key) => { const m = new RegExp(`(?:^|;\\s*)${key}=([^;]*)`).exec(headerOf(headers, 'cookie') ?? ''); return m ? m[1] : undefined; };
const holds = (headers, c) => {
  const v = c.type === 'header' ? headerOf(headers, c.key) : c.type === 'cookie' ? cookieOf(headers, c.key) : c.type === 'host' ? headerOf(headers, 'host')?.split(':')[0] : undefined;
  return v !== undefined && (c.value === undefined || new RegExp(`^(?:${c.value})$`).test(String(v)));
};
const applies = (r, headers) => (r.has ?? []).every((c) => holds(headers, c)) && (r.missing ?? []).every((c) => !holds(headers, c));

/**
 * Ce que Vercel fait d'une adresse : { redirect, status } pour une redirection, sinon { url } réécrite. `exists(chemin)`
 * dit si un fichier statique existe (servi avant toute réécriture, comme sur Vercel). `headers` : ceux de la requête, pour
 * les redirections conditionnelles (la langue : cookie kp_lang, en-tête accept-language).
 */
export function route(url, exists, headers = {}) {
  const [path, query = ''] = url.split(/\?(.*)/s);
  const q = query ? `?${query}` : '';
  for (const r of VERCEL.redirects ?? []) {
    const m = pattern(r.source).exec(path);
    // « $1 » : le groupe capturé par le motif (kopycat.io → www.kopycat.io/$1).
    if (m && applies(r, headers)) return { redirect: r.destination.replace(/\$(\d)/g, (x, n) => m[n] ?? '') + q, status: r.statusCode ?? (r.permanent ? 308 : 307) };
  }
  const clean = (p) => (VERCEL.cleanUrls && !/\.[a-z0-9]+$/i.test(p) && exists(`${p === '/' ? '/index' : p}.html`) ? `${p === '/' ? '/index' : p}.html` : null);
  if (exists(path) && !path.endsWith('/')) return { url };
  const direct = clean(path);
  if (direct) return { url: direct + q };
  for (const r of VERCEL.rewrites ?? []) {
    if (!pattern(r.source).test(path)) continue;
    // Vers le backend (les liens des e-mails de relance : /offre, /desinscription) : Vercel relaie la requête à cette
    // adresse, paramètres :x remplacés par leur segment. En local, le serveur de Vite n'y répond pas (404).
    if (/^https?:\/\//.test(r.destination)) {
      const seg = path.split('/');
      const params = Object.fromEntries(r.source.split('/').map((s, i) => [s, seg[i]]).filter(([s]) => s.startsWith(':')).map(([s, x]) => [s.slice(1), x]));
      return { url: r.destination.replace(/:([A-Za-z_]\w*)/g, (m, k) => params[k] ?? m) + q };
    }
    return { url: (clean(r.destination) ?? r.destination) + q };
  }
  return { url };
}
/** Les en-têtes que vercel.json pose sur un chemin (une règle plus bas l'emporte sur une même clé). */
export function headersOf(path) {
  const out = {};
  for (const rule of VERCEL.headers ?? []) if (pattern(rule.source).test(path)) for (const h of rule.headers) out[h.key] = h.value;
  return out;
}

const vercelRoutes = (withHeaders) => (server, roots) => {
  // Un fichier, pas un dossier : « /en » est la page en.html (cleanUrls), même si un dossier en/ existe à côté.
  const exists = (p) => !p.endsWith('/') && roots.some((r) => { const f = resolve(r, '.' + decodeURIComponent(p)); return existsSync(f) && statSync(f).isFile(); });
  server.middlewares.use((req, res, next) => {
    const r = route(req.url ?? '/', exists, req.headers);
    if (r.redirect) { res.statusCode = r.status; res.setHeader('Location', r.redirect); res.end(); return; }
    if (withHeaders) for (const [k, val] of Object.entries(headersOf((req.url ?? '/').split('?')[0]))) res.setHeader(k, val);
    req.url = r.url;
    next();
  });
};
const local = {
  name: 'vercel-routes',
  configureServer(server) { vercelRoutes(false)(server, [import.meta.dirname, resolve(import.meta.dirname, 'public')]); },
  configurePreviewServer(server) { vercelRoutes(true)(server, [resolve(import.meta.dirname, VERCEL.outputDirectory ?? 'dist')]); },
};

/**
 * Landing, tarifs et simulateur : chaque version (ordinateur, téléphone) est un morceau à part, chargé à la demande
 * (src/runtime.js, mountResponsive ; audit F23). Pour qu'il n'y ait pas d'aller-retour en plus, la page HTML le précharge dès le <head>,
 * celui de la version qui s'affichera seulement : <link rel="preload" as="script" media="…">, la condition de
 * MOBILE_QUERY ou son contraire. Pas de script en ligne (la CSP de vercel.json n'en permet aucun).
 */
const VARIANTS = {
  'index.html': ['src/pages/LP.js', 'src/pages/LPMobile.js'],
  'tarifs.html': ['src/pages/Tarifs.js', 'src/pages/TarifsMobile.js'],
  'simulateur.html': ['src/pages/Simulateur.js', 'src/pages/SimulateurMobile.js'],
  'plan.html': ['src/pages/Plan.js', 'src/pages/PlanMobile.js'],
  // Les mêmes pages en anglais (/en, /en/pricing) : les écrans sont les mêmes, la langue vient de la page HTML.
  'en.html': ['src/pages/LP.js', 'src/pages/LPMobile.js'],
  'pricing.html': ['src/pages/Tarifs.js', 'src/pages/TarifsMobile.js'],
  'calculator.html': ['src/pages/Simulateur.js', 'src/pages/SimulateurMobile.js'],
};
const variantPreload = {
  name: 'variant-preload',
  apply: 'build',
  async transformIndexHtml(html, ctx) {
    const pair = VARIANTS[ctx.filename.split('/').pop()];
    if (!pair || !ctx.bundle) return html;
    const { MOBILE_QUERY } = await import('./src/runtime.js');
    const media = [`not (${MOBILE_QUERY.split(', ').map((q) => `(${q})`).join(' or ')})`, MOBILE_QUERY];
    const chunk = (src) => Object.values(ctx.bundle).find((c) => c.type === 'chunk' && c.facadeModuleId === resolve(import.meta.dirname, src));
    const tags = pair.map((src, i) => {
      const c = chunk(src);
      if (!c) throw new Error(`variant-preload : pas de morceau à part pour ${src} (encore importé en statique ?)`);
      return { tag: 'link', attrs: { rel: 'preload', as: 'script', crossorigin: '', href: `/${c.fileName}`, media: media[i] }, injectTo: 'head' };
    });
    return { html, tags };
  },
};

/**
 * Le cadre de l'app (app.html, maquette 1A du 20/11) : les feuilles de style de la page passent dans le <body>, juste
 * avant l'app, après le cadre dessiné en styles en ligne. Dans le <head>, elles retenaient la première image tant
 * qu'elles n'étaient pas arrivées (mesuré en 3G, cache vide : écran noir 1,9 s) ; le cadre s'affiche maintenant dès que
 * la page arrive. Le code de l'app attend toujours ces feuilles avant de tourner (une feuille en attente retient les
 * scripts) : rien ne s'affiche sans ses styles.
 */
const frameFirst = {
  name: 'app-frame-first',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.filename.endsWith('/app.html')) return html;
      const sheets = [];
      const rest = html.replace(/\n?[ \t]*<link\b[^>]*\brel="stylesheet"[^>]*>/g, (tag) => { sheets.push(tag.trim()); return ''; });
      if (!sheets.length || !rest.includes('<div id="app">')) return html;
      return rest.replace('<div id="app">', `${sheets.join('\n    ')}\n    <div id="app">`);
    },
  },
};

export default defineConfig({
  plugins: [local, variantPreload, frameFirst],
  // Convex et Convex Auth sont écrits pour React : Preact les fait tourner via preact/compat.
  resolve: {
    alias: {
      react: 'preact/compat',
      'react-dom': 'preact/compat',
      'react/jsx-runtime': 'preact/jsx-runtime',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        tarifs: resolve(import.meta.dirname, 'tarifs.html'),
        simulateur: resolve(import.meta.dirname, 'simulateur.html'),
        connexion: resolve(import.meta.dirname, 'connexion.html'),
        inscription: resolve(import.meta.dirname, 'inscription.html'),
        plan: resolve(import.meta.dirname, 'plan.html'),
        motDePasse: resolve(import.meta.dirname, 'mot-de-passe-oublie.html'),
        adresse: resolve(import.meta.dirname, 'confirmer-adresse.html'),
        app: resolve(import.meta.dirname, 'app.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
        // Le site anglais (src/i18n.js) : mêmes écrans, langue portée par la page HTML (<html data-lang="en">).
        enMain: resolve(import.meta.dirname, 'en.html'),
        enPricing: resolve(import.meta.dirname, 'en/pricing.html'),
        enLogin: resolve(import.meta.dirname, 'en/login.html'),
        enSignup: resolve(import.meta.dirname, 'en/signup.html'),
        enForgotPassword: resolve(import.meta.dirname, 'en/forgot-password.html'),
        enConfirmEmail: resolve(import.meta.dirname, 'en/confirm-email.html'),
        enCalculator: resolve(import.meta.dirname, 'en/calculator.html'),
        enPlan: resolve(import.meta.dirname, 'en/plan.html'),
      },
    },
  },
});
