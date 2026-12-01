// Référencement (19/11) : écrit dist/robots.txt et dist/sitemap.xml après la construction du site.
// L'adresse vient de Vercel (VERCEL_PROJECT_PRODUCTION_URL = le domaine de production, qui suivra le futur domaine
// sans rien changer ici), sinon de SITE_URL, sinon de l'adresse Vercel actuelle.
import { writeFileSync, existsSync, readFileSync } from 'node:fs';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || (process.env.SITE_URL || '').replace(/^https?:\/\//, '') || 'swarm-site-one.vercel.app';
const site = `https://${host.replace(/\/+$/, '')}`;
// Les pages publiques ; l'app (/app), la connexion et le compte restent hors des moteurs.
const pages = [
  ['/', 'daily', '1.0'],
  ['/tarifs', 'weekly', '0.9'],
  ['/simulateur', 'monthly', '0.8'],
  ['/inscription', 'monthly', '0.6'],
  ['/cgv', 'yearly', '0.2'],
  ['/confidentialite', 'yearly', '0.2'],
  ['/mentions-legales', 'yearly', '0.2'],
];
// Le site anglais (ouvert le 01/12/2026) : chaque page publique a sa jumelle anglaise (src/i18n.js, PATHS), et chacune
// dit l'autre aux moteurs (hreflang) ; l'anglais sert aussi par défaut (x-default) à qui ne lit pas le français.
const TWINS = {
  '/': ['index.html', '/en', 'en.html'], '/tarifs': ['tarifs.html', '/en/pricing', 'en/pricing.html'],
  '/simulateur': ['simulateur.html', '/en/calculator', 'en/calculator.html'], '/inscription': ['inscription.html', '/en/signup', 'en/signup.html'],
  '/cgv': ['cgv.html', '/en/terms', 'en/terms.html'], '/confidentialite': ['confidentialite.html', '/en/privacy', 'en/privacy.html'],
  '/mentions-legales': ['mentions-legales.html', '/en/legal', 'en/legal.html'],
};
const url = (p) => `${site}${p === '/' ? '/' : p}`;
const alternates = (fr) => [['fr', url(fr)], ['en', url(TWINS[fr][1])], ['x-default', url(TWINS[fr][1])]];
const today = new Date().toISOString().slice(0, 10);
if (!existsSync('dist')) throw new Error('dist/ absent : lancer la construction (vite build) avant');
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /app\nDisallow: /admin\nDisallow: /compte\nDisallow: /connexion\nDisallow: /mot-de-passe-oublie\nDisallow: /confirmer-adresse\nDisallow: /en/login\nDisallow: /en/forgot-password\nDisallow: /en/confirm-email\n\nSitemap: ${site}/sitemap.xml\n`);
const links = (fr) => alternates(fr).map(([l, href]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`).join('');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages
  .flatMap(([p, freq, prio]) => [p, TWINS[p][1]].map((loc) => `  <url><loc>${url(loc)}</loc>${links(p)}<lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${prio}</priority></url>`))
  .join('\n')}\n</urlset>\n`);
// hreflang dans chaque page de la paire, avant </head>.
for (const [fr, [frFile, , enFile]] of Object.entries(TWINS)) {
  const tags = alternates(fr).map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}">`).join('\n    ');
  for (const file of [frFile, enFile]) {
    const f = `dist/${file}`;
    if (!existsSync(f)) continue;
    const html = readFileSync(f, 'utf8');
    if (!html.includes('</head>') || html.includes('hreflang=')) continue;
    writeFileSync(f, html.replace('</head>', `    ${tags}\n  </head>`));
  }
}
// Les réseaux exigent une adresse absolue pour l'image d'aperçu : /og.png devient ${site}/og.png, et chaque page
// publique reçoit son og:url.
for (const [file, path] of [['index.html', '/'], ['tarifs.html', '/tarifs'], ['simulateur.html', '/simulateur'], ['inscription.html', '/inscription'],
  ['en.html', '/en'], ['en/pricing.html', '/en/pricing'], ['en/signup.html', '/en/signup'], ['en/calculator.html', '/en/calculator']]) {
  const f = `dist/${file}`;
  if (!existsSync(f)) continue;
  const html = readFileSync(f, 'utf8').replaceAll('content="/og.png"', `content="${site}/og.png"`).replaceAll('content="/og-en.png"', `content="${site}/og-en.png"`)
    .replace('<meta property="og:type"', `<meta property="og:url" content="${site}${path}">\n    <meta property="og:type"`);
  writeFileSync(f, html);
}
console.log(`robots.txt, sitemap.xml et image d'aperçu écrits pour ${site}`);
