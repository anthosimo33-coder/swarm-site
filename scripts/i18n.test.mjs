// Le site en deux langues (src/i18n.js, scripts/dc2preact.py, i18n/*.en.json) : choix de la langue, adresses, pluriels,
// catalogue, et rendu anglais des écrans traduits sans un mot de français. Une garde verte ne prouve pas qu'un écran est
// traduit : le rendu de chaque écran est relu ici, texte par texte, et le passage à l'œil reste obligatoire.
// Usage : node scripts/i18n.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { checker, root } from './test-kit.mjs';

const { ok, end } = checker();
const i18n = await import(path.join(root, 'src/i18n.js'));
const { browserLang, cookieLang, detectLang, localPath, setLang, $P, $T, fill, PATHS } = i18n;

// ─── La langue : celle de la page, sinon le choix gardé, sinon la PREMIÈRE langue du navigateur ───
ok(browserLang({ languages: ['fr-FR', 'en-US'] }) === 'fr', 'navigateur fr-FR d’abord : français');
ok(browserLang({ languages: ['fr-CA'] }) === 'fr', 'fr-CA : français');
ok(browserLang({ languages: ['fr'] }) === 'fr', 'fr : français');
ok(browserLang({ languages: ['en-US', 'fr-FR'] }) === 'en', 'anglais d’abord, français ensuite : anglais');
ok(browserLang({ languages: ['es-MX'] }) === 'en', 'une autre langue que le français : anglais');
ok(browserLang({ languages: ['fri'] }) === 'en', '« fri » n’est pas du français');
ok(browserLang({ language: 'fr-BE' }) === 'fr', 'sans navigator.languages : navigator.language');
ok(browserLang(undefined) === 'en', 'rien de connu : anglais');
ok(cookieLang('a=1; kp_lang=fr; b=2') === 'fr' && cookieLang('kp_lang=en') === 'en', 'le cookie kp_lang se lit');
ok(cookieLang('kp_lang=de') === null && cookieLang('xkp_lang=fr') === null, 'une valeur ou un nom inconnus ne comptent pas');
const doc = (lang, cookie = '') => ({ documentElement: { dataset: lang ? { lang } : {} }, cookie });
ok(detectLang(doc('fr', 'kp_lang=en'), { languages: ['en-US'] }) === 'fr', 'une page publique garde la langue de son adresse');
ok(detectLang(doc(null, 'kp_lang=fr'), { languages: ['en-US'] }) === 'fr', 'l’app : le choix gardé passe avant le navigateur');
ok(detectLang(doc(null), { languages: ['en-GB'] }) === 'en', 'l’app sans choix : le navigateur');
ok(detectLang(doc(null), { languages: ['en-GB'] }, false) === 'fr', 'anglais pas encore ouvert : l’app reste en français pour un navigateur anglais');
ok(detectLang(doc(null, 'kp_lang=en'), { languages: ['fr-FR'] }, false) === 'en', 'anglais pas encore ouvert : un choix gardé (essais) passe quand même');
ok(detectLang(doc('en'), { languages: ['fr-FR'] }, false) === 'en', 'une page anglaise reste anglaise, ouvert ou non');

// ─── Les adresses ───
ok(localPath('/tarifs', 'en') === '/en/pricing' && localPath('/en/pricing', 'fr') === '/tarifs', '/tarifs ⇄ /en/pricing');
ok(localPath('/', 'en') === '/en' && localPath('/en', 'fr') === '/', '/ ⇄ /en');
ok(localPath('/#faq', 'en') === '/en#faq' && localPath('/en#faq', 'fr') === '/#faq', 'l’ancre suit');
ok(localPath('/inscription?q=sport', 'en') === '/en/signup?q=sport', 'la requête suit');
ok(localPath('/mentions-legales#contact', 'en') === '/en/legal#contact', 'les pages légales ont leur adresse anglaise');
ok(localPath('/app/apps', 'en') === '/app/apps' && localPath('#produit', 'en') === '#produit', 'l’app et les ancres seules ne changent pas');
ok(localPath('https://www.tiktok.com/@x', 'en') === 'https://www.tiktok.com/@x' && localPath('//cdn.x/y', 'en') === '//cdn.x/y', 'un autre site ne change pas');
ok(localPath('/tarifs', 'fr') === '/tarifs' && localPath('/en/pricing', 'en') === '/en/pricing', 'une adresse déjà dans la bonne langue ne change pas');
// Chaque adresse anglaise a sa page, sauf celles des écrans encore à traduire (PR suivantes).
const PENDING = new Set();
for (const [fr, en] of Object.entries(PATHS)) {
  const file = (p) => [`${p === '/' ? 'index' : p.slice(1)}.html`, path.join('public', `${p.slice(1)}.html`)].some((f) => fs.existsSync(path.join(root, f)));
  ok(file(fr), `${fr} existe`);
  if (!PENDING.has(en)) ok(file(en), `${en} existe`);
}

// ─── Les phrases et les pluriels ───
setLang('en');
ok($T('Bonjour {n}', 'Hello {n}', { n: 3 }) === 'Hello 3', '$T en anglais, trou rempli');
ok(i18n.$num('1,3\u202fM') === '1.3M' && i18n.$num('12 k') === '12K' && i18n.$num('10 460') === '10,460' && i18n.$num('+12\u202f%') === '+12%' && i18n.$num('2,5×') === '2.5×',
  '$num : un nombre écrit à la française, à l’anglaise');
ok(i18n.$num('1,234×') === '1,234×', '$num : un nombre déjà à l’anglaise ne change pas');
ok($P('{n} vidéo', '{n} vidéos', '{n} video', '{n} videos', 1) === '1 video' && $P('{n} vidéo', '{n} vidéos', '{n} video', '{n} videos', 0) === '0 videos', 'anglais : 1 au singulier, 0 au pluriel');
setLang('fr');
ok(i18n.$num('1,3 M') === '1,3 M', '$num : rien ne change en français');
ok($P('{n} vidéo', '{n} vidéos', '{n} video', '{n} videos', 0) === '0 vidéo' && $P('{n} vidéo', '{n} vidéos', '{n} video', '{n} videos', 2) === '2 vidéos', 'français : 0 et 1 au singulier');
ok(fill('{a} et {b}', { a: 1 }) === '1 et {b}', 'un trou sans valeur reste visible (jamais « undefined »)');

// ─── Le catalogue ───
// Ce qui trahit du français. Une valeur identique à sa clé doit en plus être listée dans i18n/same.json (marques, sigles).
const FR_MARKS = /[àâçéèêëîïôûùüœ«»]|\b(le|la|les|des|du|un|une|et|ou|mon|ma|mes|ton|ta|tes|notre|votre|nos|vos|ce|cette|ces|pour|sur|avec|dans|est|au|aux|qui|que|ne|pas|sans|chaque|tous|toutes|tout|voir|vues|mois|comptes|abonnés|créateurs|tu|te|nous|vous)\b/i;
const SAME_OK = new Set(JSON.parse(fs.readFileSync(path.join(root, 'i18n/same.json'), 'utf8')));
const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
for (const file of fs.readdirSync(path.join(root, 'i18n')).filter((f) => f.endsWith('.en.json'))) {
  const cat = JSON.parse(fs.readFileSync(path.join(root, 'i18n', file), 'utf8'));
  const bad = { empty: [], holes: [], french: [], typo: [] };
  for (const [fr, v] of Object.entries(cat)) {
    for (const en of typeof v === 'string' ? [v] : Object.values(v)) {
      if (typeof en !== 'string' || !en.trim()) bad.empty.push(fr);
      else {
        if (holes(fr) !== holes(en)) bad.holes.push(fr);
        if ((FR_MARKS.test(en) || en === fr) && !SAME_OK.has(fr)) bad.french.push(en);
        if (/ [?!:;]|[«»]| /.test(en)) bad.typo.push(en);
      }
    }
  }
  ok(!bad.empty.length, `${file} : aucune traduction vide ${bad.empty.slice(0, 3).join(' ¦ ')}`);
  ok(!bad.holes.length, `${file} : mêmes trous {…} des deux côtés ${bad.holes.slice(0, 3).join(' ¦ ')}`);
  ok(!bad.french.length, `${file} : aucune valeur anglaise qui ressemble à du français, ni recopiée hors de i18n/same.json ${bad.french.slice(0, 3).join(' ¦ ')}`);
  ok(!bad.typo.length, `${file} : typographie américaine (pas d’espace avant ? ! : ;, pas de « ») ${bad.typo.slice(0, 3).join(' ¦ ')}`);
}

// ─── Le rendu anglais des écrans traduits : aucun texte français à l'écran ni dans les attributs lus ───
const { h } = await import(path.join(root, 'node_modules/preact/dist/preact.mjs'));
const { renderToString } = await import(path.join(root, 'node_modules/preact-render-to-string/dist/index.mjs'));
const conv = fs.readFileSync(path.join(root, 'scripts/dc2preact.py'), 'utf8');
const screens = JSON.parse('[' + /I18N_SCREENS = \{([^}]*)\}/.exec(conv)[1].replace(/'/g, '"') + ']');
const ALLOW = new Set(['Français']); // le nom de chaque langue s'écrit dans sa langue
const texts = (html) => [
  ...[...html.replace(/<style[\s\S]*?<\/style>/g, '').matchAll(/>([^<]+)</g)].map((m) => m[1]),
  ...[...html.matchAll(/\s(?:aria-label|placeholder|title|alt)="([^"]*)"/g)].map((m) => m[1]),
].map((s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim()).filter(Boolean);
setLang('en');
for (const name of screens.filter((n) => fs.existsSync(path.join(root, 'src/pages', n + '.js')))) {
  const Page = (await import(path.join(root, 'src/pages', name + '.js') + '?en')).default;
  const french = texts(renderToString(h(Page, { stats: null }))).filter((t) => FR_MARKS.test(t) && !ALLOW.has(t));
  ok(!french.length, `${name} en anglais : aucun texte français ${french.slice(0, 4).join(' ¦ ')}`);
}
setLang('fr');

// ─── Les pages HTML anglaises : même code que leur page française, langue, référencement ───
const SHELLS = { 'index.html': 'en.html', 'tarifs.html': 'en/pricing.html', 'connexion.html': 'en/login.html', 'inscription.html': 'en/signup.html',
  'mot-de-passe-oublie.html': 'en/forgot-password.html', 'confirmer-adresse.html': 'en/confirm-email.html',
  'simulateur.html': 'en/calculator.html', 'plan.html': 'en/plan.html' };
const scripts = (s) => [...s.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1]).join(',');
for (const [fr, en] of Object.entries(SHELLS)) {
  const a = fs.readFileSync(path.join(root, fr), 'utf8'), b = fs.readFileSync(path.join(root, en), 'utf8');
  ok(a.includes('<html lang="fr" data-lang="fr">'), `${fr} porte sa langue (data-lang="fr")`);
  ok(b.includes('<html lang="en" data-lang="en">'), `${en} porte sa langue (data-lang="en")`);
  ok(scripts(a) === scripts(b), `${en} charge le même code que ${fr}`);
  const meta = [...b.matchAll(/<(?:title)>([^<]*)<|content="([^"]*)"/g)].map((m) => m[1] || m[2]);
  ok(!meta.some((m) => FR_MARKS.test(m)) && !b.includes('fr_FR'), `${en} : titre et descriptions en anglais`);
  ok(b.includes('<meta name="robots" content="noindex">'), `${en} hors des moteurs tant que l’anglais n’est pas ouvert`);
}

// ─── Les phrases écrites à la main ($T('français', 'anglais') dans src/) ───
for (const file of ['src/auth.js', 'src/app/main.js', 'src/app/drag.js', 'src/app/skeleton.js', 'src/app/tabbar.js']) {
  const src = fs.readFileSync(path.join(root, file), 'utf8');
  const pairs = [...src.matchAll(/\$T\(\s*'((?:[^'\\]|\\.)*)',\s*'((?:[^'\\]|\\.)*)'/g)];
  ok(pairs.length > 4 && pairs.every((m) => !FR_MARKS.test(m[2])), `${file} : ${pairs.length} phrases, l’anglais sans français`);
}
end();
