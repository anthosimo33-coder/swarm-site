// Capture du kit « Copier le site » (server/kit/capture.mjs) dans un vrai Chromium, avec les réglages du serveur
// (@sparticuz/chromium : processus unique, rendu logiciel), sur une page témoin servie hors ligne.
// Ce qu'on vérifie : une page en `scroll-behavior: smooth` est mesurée tout en haut (en prod le 02/12, l'en-tête fixe de
// shortfy.io tombait à y = 417), les apparitions au défilement sont vues, chaque étape est chronométrée.
// Pas dans `npm run verify` : la CI n'installe pas de navigateur. En local : node scripts/kit-capture.test.mjs [autre capture.mjs]
// Le navigateur : Chromium de Playwright s'il est installé (PW_CHROMIUM=<chemin> pour en forcer un).
import { existsSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sparticuz from '@sparticuz/chromium';
import { chromium } from 'playwright-core';
import { checker, root } from './test-kit.mjs';
import { withoutCore } from '../server/kit/instance.mjs';

const { ok, end } = checker();
const { captureKit } = await import(path.resolve(process.argv[2] || path.join(root, 'server/kit/capture.mjs')));

function localChromium() {
  if (process.env.PW_CHROMIUM) return process.env.PW_CHROMIUM;
  const base = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  const dirs = existsSync(base) ? readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse() : [];
  for (const d of dirs) {
    for (const rel of ['chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-linux/chrome']) {
      const p = path.join(base, d, rel);
      if (existsSync(p)) return p;
    }
  }
  return null;
}
const exe = localChromium();
if (!exe) { console.error('test:kit-capture : aucun Chromium (npx playwright install chromium, ou PW_CHROMIUM=<chemin>)'); process.exit(1); }

const section = (i) => `<section${i % 2 ? ' class="alt"' : ''}><h2 class="r">Titre ${i}</h2><p class="r">Un paragraphe de démonstration pour la section ${i}.</p></section>`;
const PAGE = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  html { scroll-behavior: smooth } body { margin: 0; font: 16px/1.5 sans-serif }
  header { position: fixed; top: 0; left: 0; right: 0; height: 72px; background: #fff; box-shadow: 0 1px 4px #0002; z-index: 9 }
  section { height: 1200px; padding: 120px 40px; box-sizing: border-box } .alt { background: #eef }
  .r { opacity: 0; transform: translateY(30px); transition: opacity .6s, transform .6s } .r.in { opacity: 1; transform: none }
</style></head><body><header><b>Logo</b> <a href="#">Lien</a></header><main>${[1, 2, 3, 4, 5, 6, 7].map(section).join('')}</main>
<script>const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')));
document.querySelectorAll('.r').forEach((el) => io.observe(el));</script></body></html>`;

const URL = 'https://page-temoin.test/';
// Lancé comme sur Vercel : par le lanceur sans vidage mémoire (server/kit/instance.mjs, withoutCore).
const wrapped = await withoutCore(exe);
const launch = () => chromium.launch({ executablePath: wrapped, args: sparticuz.args, headless: true });
const onPage = (page) => page.route('**/*', (route) => (route.request().url() === URL
  ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PAGE })
  : route.abort()));

const { spec, shots, real } = await captureKit(launch, URL, { onPage });
for (const v of ['desktop', 'mobile']) {
  const view = spec.views[v];
  const fixed = view.sections.filter((s) => s.position === 'fixed');
  ok(fixed.length === 1 && fixed[0].box.y === 0, `${v} : l'en-tête fixe est mesuré en haut de la page (y = ${fixed.map((s) => s.box.y)})`);
  const t = spec.timings?.[v] ?? {};
  const steps = ['navigateur', 'chargement', 'reseau', 'defilement', 'polices', 'mesure', 'fil_de_fer', 'captures', ...(v === 'desktop' ? ['vue_reelle'] : [])];
  ok(steps.every((k) => Number.isFinite(t[k]) && t[k] >= 0), `${v} : chaque étape est chronométrée (${JSON.stringify(t)})`);
}
ok(spec.scrollReveals.length >= 7, `les titres et paragraphes qui apparaissent au défilement sont vus (${spec.scrollReveals.length})`);
ok(shots.length > 0 && real.length > 0, `fils de fer et vue réelle produits (${shots.length} + ${real.length})`);
end();
