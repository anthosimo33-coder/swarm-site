// vercel.json : en-têtes de sécurité (audit S26) et routage local identique à la prod (audit Q49).
// Usage : npm run test:vercel   [autre vercel.json]
// Les motifs sont lus comme Vercel les lit (path-to-regexp 6) ; le routage local est celui de vite.config.js (route).
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { pathToRegexp } = require('path-to-regexp');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const conf = JSON.parse(readFileSync(process.argv[2] || path.join(root, 'vercel.json'), 'utf8'));
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'OK   ' : 'ÉCHEC') + ' ' + msg); if (!cond) fail++; };

// ─── S26 : en-têtes de sécurité ──────────────────────────────────────────────────────────────────────────────────
/** Les en-têtes que Vercel pose sur ce chemin (la dernière règle qui correspond l'emporte sur une même clé). */
const headersOf = (p) => {
  const out = {};
  for (const rule of conf.headers ?? []) if (pathToRegexp(rule.source).test(p)) for (const h of rule.headers) out[h.key.toLowerCase()] = h.value;
  return out;
};
const PATHS = ['/', '/app', '/app/apps', '/app/compte', '/tarifs', '/simulateur', '/connexion', '/inscription', '/mot-de-passe-oublie', '/confirmer-adresse', '/admin', '/cgv', '/favicon.svg', '/assets/main-abc.js', '/media/film/swarm-film.mp4'];
const csp = (p) => Object.fromEntries((headersOf(p)['content-security-policy'] ?? '').split(';').map((d) => d.trim().split(/\s+/)).filter((d) => d[0]).map(([k, ...v]) => [k, v]));
for (const p of PATHS) {
  const h = headersOf(p), c = csp(p);
  const miss = [];
  if (!c['default-src']) miss.push('CSP');
  if (!(c['frame-ancestors'] ?? []).includes("'none'")) miss.push("frame-ancestors 'none'");
  if ((h['x-frame-options'] ?? '').toUpperCase() !== 'DENY') miss.push('X-Frame-Options');
  if (h['x-content-type-options'] !== 'nosniff') miss.push('nosniff');
  if (!h['referrer-policy']) miss.push('Referrer-Policy');
  if (!h['permissions-policy']) miss.push('Permissions-Policy');
  ok(!miss.length, `${p} : en-têtes de sécurité${miss.length ? ` absents : ${miss.join(', ')}` : ''}`);
}
{
  const c = csp('/app');
  const script = c['script-src'] ?? c['default-src'] ?? [];
  // Le paiement intégré (src/paiement.js, 08/12/2026) : Whop Elements et les portefeuilles qu'il charge (Apple Pay,
  // Google Pay, PayPal), liste de la doc Whop (« Content Security Policy »), plus t.whop.tw que le script de Whop charge.
  // Rien d'autre : ni 'unsafe-inline', ni joker.
  const PAIEMENT = ['https://cdn.whop.com', 'https://t.whop.tw', 'https://pay.google.com', 'https://applepay.cdn-apple.com', 'https://js.braintreegateway.com', 'https://assets.braintreegateway.com', 'https://www.paypal.com', 'https://c.paypal.com'];
  ok(script.includes("'self'") && script.every((x) => x === "'self'" || PAIEMENT.includes(x)), `scripts : ceux du site et ceux du paiement Whop, rien d'autre (script-src ${script.join(' ')})`);
  const pp = headersOf('/app')['permissions-policy'] ?? '';
  ok(/payment=\(self "https:\/\/cdn\.whop\.com"\)/.test(pp) && /camera=\(\)/.test(pp), `Permissions-Policy : le paiement pour le site et le cadre Whop seulement (Apple Pay, Google Pay) (${pp})`);
  ok((c['object-src'] ?? []).includes("'none'") && (c['base-uri'] ?? []).includes("'self'"), 'object-src none, base-uri self');
  // Ce que les pages chargent vraiment doit rester permis (sinon la prod casse) : relevé dans les sources.
  const allows = (dir, origin) => (c[dir] ?? c['default-src'] ?? []).some((s) => s === origin || (s.startsWith('https://*.') && origin.startsWith('https://') && origin.endsWith(s.slice('https://*'.length))) || (s.startsWith('wss://*.') && origin.startsWith('wss://') && origin.endsWith(s.slice('wss://*'.length))));
  const convex = (readFileSync(path.join(root, '.env.production'), 'utf8').match(/VITE_CONVEX_URL=(\S+)/) ?? [])[1];
  const site = convex?.replace('.convex.cloud', '.convex.site');
  const html = ['index.html', 'app.html', 'tarifs.html', 'simulateur.html', 'connexion.html', 'inscription.html', 'mot-de-passe-oublie.html', 'confirmer-adresse.html', 'admin.html'].map((f) => readFileSync(path.join(root, f), 'utf8')).join('\n');
  const replay = readFileSync(path.join(root, 'src/replay.js'), 'utf8');
  const pages = ['design/app/VideoA.dc.html', 'design/app/MVideo.dc.html', 'src/app/main.js'].map((f) => readFileSync(path.join(root, f), 'utf8')).join('\n');
  const paiement = readFileSync(path.join(root, 'src/paiement.js'), 'utf8');
  const need = [
    ['style-src', 'https://fonts.googleapis.com', /fonts\.googleapis\.com/.test(html)],
    ['font-src', 'https://fonts.gstatic.com', /fonts\.gstatic\.com/.test(html)],
    ['connect-src', convex, !!convex], ['connect-src', convex?.replace('https://', 'wss://'), !!convex],
    ['img-src', convex, !!convex], ['img-src', site, !!site], // copies rangées, /cover et /avatar
    ['frame-src', 'https://www.tiktok.com', /https:\/\/www\.tiktok\.com\/player/.test(pages)],
    ['frame-src', 'https://www.instagram.com', /https:\/\/www\.instagram\.com\/reel\/.*embed/.test(pages)],
    // Les replays (src/replay.js) : l'envoi à PostHog EU et sa configuration distante (servie par eu-assets).
    ['connect-src', 'https://eu.i.posthog.com', /eu\.i\.posthog\.com/.test(replay)],
    ['connect-src', 'https://eu-assets.i.posthog.com', /eu\.i\.posthog\.com/.test(replay)],
    // Le paiement intégré : le script de Whop Elements, ses cadres, son API ; PayPal (cadre et images).
    ['script-src', 'https://cdn.whop.com', /cdn\.whop\.com\/elements/.test(paiement)],
    ['frame-src', 'https://cdn.whop.com', /cdn\.whop\.com\/elements/.test(paiement)],
    ['connect-src', 'https://api.whop.com', /cdn\.whop\.com\/elements/.test(paiement)],
    ['frame-src', 'https://www.paypal.com', /cdn\.whop\.com\/elements/.test(paiement)],
    ['img-src', 'https://www.paypalobjects.com', /cdn\.whop\.com\/elements/.test(paiement)],
  ];
  const refused = need.filter(([, , used]) => used).filter(([dir, o]) => !allows(dir, o)).map(([dir, o]) => `${dir} ${o}`);
  ok(!refused.length, `la CSP permet ce que les pages chargent (polices, backend Convex en https et wss, images, lecteurs TikTok et Instagram, PostHog EU, paiement Whop)${refused.length ? ` ; refusé : ${refused.join(', ')}` : ''}`);
  // Aucun script en ligne dans les pages HTML (script-src 'self' les refuserait).
  const files = [...['index.html', 'app.html', 'tarifs.html', 'simulateur.html', 'connexion.html', 'inscription.html', 'mot-de-passe-oublie.html', 'confirmer-adresse.html', 'admin.html'].map((f) => path.join(root, f)),
    ...readdirSync(path.join(root, 'public')).filter((f) => f.endsWith('.html')).map((f) => path.join(root, 'public', f))];
  const inline = files.filter((f) => /<script(?![^>]*\bsrc=)(?![^>]*type="application\/(ld\+)?json")[^>]*>/i.test(readFileSync(f, 'utf8')) || / on[a-z]+="/i.test(readFileSync(f, 'utf8')));
  ok(!inline.length, `aucun script en ligne ni gestionnaire on…= dans les pages HTML${inline.length ? ` : ${inline.map((f) => path.relative(root, f)).join(', ')}` : ''}`);
}

// ─── Q49 : le routage local (vite.config.js) est celui de vercel.json ──────────────────────────────────────────
// Par le middleware du serveur de dev, tel que Vite l'appelle (fichiers réels du dépôt).
const viteConfig = (await import(pathToFileURL(path.join(root, 'vite.config.js')).href)).default;
const plugin = viteConfig.plugins.flat().find((x) => x && x.configureServer);
const mws = [];
plugin.configureServer({ middlewares: { use: (f) => mws.push(f) } });
const route = (url) => {
  const req = { url, headers: {} }, res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end() { this.ended = true; } };
  let i = 0;
  const next = () => { const f = mws[i++]; if (f) f(req, res, next); };
  next();
  return res.ended ? { redirect: res.headers.location, status: res.statusCode } : { url: req.url };
};
const APPLE_PAY = '/.well-known/apple-developer-merchantid-domain-association';
const APPLE_PAY_WHOP = 'https://whop.com/.well-known/apple-platform-integrator/apple-developer-merchantid-domain-association';
const CASES = [
  ['/app', { url: '/app.html' }], ['/app/apps', { url: '/app.html' }], ['/app/createurs/zinedine.gsbb', { url: '/app.html' }],
  ['/app/videos/7705929730054170541?x=1', { url: '/app.html?x=1' }], ['/app.html', { url: '/app.html' }],
  ['/tarifs', { url: '/tarifs.html' }], ['/tarifs?ref=lp', { url: '/tarifs.html?ref=lp' }], ['/simulateur?film=1', { url: '/simulateur.html?film=1' }], ['/cgv', { url: '/cgv.html' }], ['/admin', { url: '/admin.html' }],
  ['/compte', { redirect: '/app/compte', status: 307 }], ['/src/app/main.js', { url: '/src/app/main.js' }], ['/favicon.svg', { url: '/favicon.svg' }],
  // Les pages des deux langues, sans en-tête de langue ni cookie (un robot) : aucune redirection, chacune sa page.
  ['/', { url: '/index.html' }], ['/plan', { url: '/plan.html' }], ['/inscription', { url: '/inscription.html' }], ['/connexion', { url: '/connexion.html' }],
  ['/mot-de-passe-oublie', { url: '/mot-de-passe-oublie.html' }], ['/confidentialite', { url: '/confidentialite.html' }], ['/mentions-legales', { url: '/mentions-legales.html' }],
  ['/en', { url: '/en.html' }], ['/en/pricing', { url: '/en/pricing.html' }], ['/en/calculator', { url: '/en/calculator.html' }], ['/en/plan', { url: '/en/plan.html' }],
  ['/en/signup', { url: '/en/signup.html' }], ['/en/login', { url: '/en/login.html' }], ['/en/forgot-password', { url: '/en/forgot-password.html' }],
  ['/en/terms', { url: '/en/terms.html' }], ['/en/privacy', { url: '/en/privacy.html' }], ['/en/legal', { url: '/en/legal.html' }],
  // Les liens des e-mails de relance (convex/relance.ts) : relayés au backend Convex de la prod.
  ['/offre/ab12', { url: 'https://useful-owl-794.eu-west-1.convex.site/offre/ab12' }],
  ['/desinscription/ab12', { url: 'https://useful-owl-794.eu-west-1.convex.site/desinscription/ab12' }],
  // Apple Pay sur kopycat.io (paiement intégré) : le fichier de vérification du domaine est celui que Whop publie.
  [APPLE_PAY, { url: APPLE_PAY_WHOP }],
];
const wrong = CASES.filter(([u, want]) => JSON.stringify(route(u)) !== JSON.stringify(want)).map(([u, want]) => `${u} → ${JSON.stringify(route(u))} au lieu de ${JSON.stringify(want)}`);
ok(!wrong.length, `routage local = vercel.json (adresse à point, /compte, pages sans .html)${wrong.length ? ' :\n      ' + wrong.join('\n      ') : ''}`);
// La langue (ouverture du site anglais) : la première visite suit le navigateur, puis le choix gardé (cookie kp_lang).
{
  const go = (url, headers) => { const req = { url, headers }, res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end() { this.ended = true; } }; let i = 0; const next = () => { const f = mws[i++]; if (f) f(req, res, next); }; next(); return res.ended ? res.headers.location : null; };
  const EN = { 'accept-language': 'en-US,en;q=0.9' }, FR = { 'accept-language': 'fr-FR,fr;q=0.9,en;q=0.8' };
  const LANG_CASES = [
    ['navigateur anglais sur /', '/', EN, '/en'], ['navigateur anglais sur /tarifs, requête gardée', '/tarifs?ref=lp', EN, '/en/pricing?ref=lp'],
    ['navigateur espagnol sur /simulateur', '/simulateur', { 'accept-language': 'es-MX,es;q=0.9' }, '/en/calculator'],
    ['navigateur français : rien', '/tarifs', FR, null], ['navigateur « FR » en capitales : rien', '/', { 'accept-language': 'FR' }, null],
    ['sans en-tête (robot) : rien', '/tarifs', {}, null],
    ['choix gardé français, navigateur anglais : rien', '/tarifs', { ...EN, cookie: 'a=1; kp_lang=fr' }, null],
    ['choix gardé anglais, navigateur français : /en/pricing', '/tarifs', { ...FR, cookie: 'kp_lang=en' }, '/en/pricing'],
    ['choix gardé français sur une page anglaise : la française', '/en/pricing', { cookie: 'kp_lang=fr' }, '/tarifs'],
    ['navigateur français sur une page anglaise, sans choix : rien (lien explicite)', '/en/pricing', FR, null],
    ['lien de confirmation d’adresse : jamais redirigé', '/confirmer-adresse?t=abc', EN, null],
    ['l’app : jamais redirigée', '/app/apps', EN, null],
    ['lien d’offre d’un e-mail : jamais redirigé', '/offre/ab12', EN, null], ['lien de désinscription : jamais redirigé', '/desinscription/ab12', EN, null],
  ];
  const bad = LANG_CASES.filter(([, url, h, want]) => go(url, h) !== want).map(([what, url, h, want]) => `${what} : ${go(url, h)} au lieu de ${want}`);
  ok(!bad.length, `langue : la première visite suit le navigateur, le choix gardé passe avant, un robot n'est jamais redirigé${bad.length ? ' :\n      ' + bad.join('\n      ') : ''}`);
}
// Apple Pay (paiement intégré) : Whop fait vérifier le domaine kopycat.io, sans www, et Apple lit le fichier sans suivre
// de redirection. kopycat.io sert donc ce fichier lui-même et renvoie tout le reste vers www.kopycat.io (308), avant les
// redirections de langue. Prérequis côté Vercel : le domaine kopycat.io sert la production au lieu de rediriger.
{
  const at = (url, headers) => { const req = { url, headers }, res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end() { this.ended = true; } }; let i = 0; const next = () => { const f = mws[i++]; if (f) f(req, res, next); }; next(); return res.ended ? { redirect: res.headers.location, status: res.statusCode } : { url: req.url }; };
  const APEX = { host: 'kopycat.io' }, WWW = 'https://www.kopycat.io';
  const APEX_CASES = [
    ['kopycat.io/ : vers www', '/', APEX, { redirect: WWW + '/', status: 308 }],
    ['kopycat.io/tarifs?ref=lp : vers www, requête gardée', '/tarifs?ref=lp', APEX, { redirect: WWW + '/tarifs?ref=lp', status: 308 }],
    ['kopycat.io/app/apps : vers www', '/app/apps', APEX, { redirect: WWW + '/app/apps', status: 308 }],
    ['kopycat.io avec un port : vers www', '/plan', { host: 'kopycat.io:443' }, { redirect: WWW + '/plan', status: 308 }],
    ['kopycat.io, navigateur anglais : www d’abord, la langue ensuite', '/', { ...APEX, 'accept-language': 'en-US,en;q=0.9' }, { redirect: WWW + '/', status: 308 }],
    ['kopycat.io : le fichier Apple Pay servi sans redirection', APPLE_PAY, APEX, { url: APPLE_PAY_WHOP }],
    ['www.kopycat.io : aucune redirection d’hôte', '/tarifs', { host: 'www.kopycat.io', 'accept-language': 'fr-FR' }, { url: '/tarifs.html' }],
    ['www.kopycat.io : le fichier Apple Pay aussi', APPLE_PAY, { host: 'www.kopycat.io' }, { url: APPLE_PAY_WHOP }],
  ];
  const bad = APEX_CASES.filter(([, u, hd, want]) => JSON.stringify(at(u, hd)) !== JSON.stringify(want)).map(([what, u, hd, want]) => `${what} : ${JSON.stringify(at(u, hd))} au lieu de ${JSON.stringify(want)}`);
  ok(!bad.length, `kopycat.io sans www : tout vers www.kopycat.io, sauf le fichier Apple Pay${bad.length ? ' :\n      ' + bad.join('\n      ') : ''}`);
  // Le motif tel que Vercel le lit (path-to-regexp) : la première redirection, qui exclut le seul fichier Apple Pay.
  const apex = (conf.redirects ?? []).find((r) => (r.has ?? []).some((c) => c.type === 'host'));
  const re = apex && pathToRegexp(apex.source);
  ok(!!apex && apex === conf.redirects[0] && re.test('/') && re.test('/tarifs') && re.test('/.well-known/autre') && !re.test(APPLE_PAY) && apex.destination === WWW + '/$1' && apex.permanent === true,
    'Vercel : la redirection de kopycat.io passe la première, en 308, et seul le fichier Apple Pay y échappe');
}
// Une réécriture vers un backend ne vise que celui de la prod (.env.production) : jamais un autre déploiement.
{
  const convex = (readFileSync(path.join(root, '.env.production'), 'utf8').match(/VITE_CONVEX_URL=(\S+)/) ?? [])[1];
  // Même hôte que l'URL du client, région comprise : sans elle (useful-owl-794.convex.site), Convex répond 404 à tout.
  const site = convex?.replace('.convex.cloud', '.convex.site');
  // Seule autre réécriture externe permise : le fichier Apple Pay, vers l'adresse exacte que Whop publie.
  const ext = (conf.rewrites ?? []).filter((r) => /^https?:\/\//.test(r.destination) && !(r.source === APPLE_PAY && r.destination === APPLE_PAY_WHOP));
  ok(ext.length > 0 && ext.every((r) => r.destination.startsWith(site + '/')), `les réécritures vers le backend visent ${site} (${ext.map((r) => r.destination).join(', ')})`);
}
// Les redirections et réécritures de vercel.json sont toutes connues du test (une nouvelle doit y être ajoutée).
ok((conf.redirects ?? []).every((r) => CASES.some(([u]) => pathToRegexp(r.source).test(u.split('?')[0]))) && (conf.rewrites ?? []).every((r) => CASES.some(([u]) => pathToRegexp(r.source).test(u.split('?')[0]))),
  'chaque redirection et réécriture de vercel.json a son cas ici');
console.log(fail ? `${fail} échec(s)` : 'tout passe');
process.exit(fail ? 1 : 0);
