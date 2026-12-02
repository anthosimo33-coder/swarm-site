// Capture locale du kit « Copier le site » avec le même module que la fonction Vercel (server/kit/capture.mjs).
// Usage : node scripts/kit-capture.mjs <https://…> [dossier-sortie]
// Le navigateur : Chromium de Playwright s'il est installé (PW_CHROMIUM=<chemin> pour en forcer un).
import { mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { captureKit } from '../server/kit/capture.mjs';
import { openable } from '../server/kit/guard.mjs';

const [, , url, out = path.join(os.tmpdir(), 'kit-capture')] = process.argv;
if (!url || !(await openable(url))) { console.error('adresse refusée :', url); process.exit(2); }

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
  return undefined;
}

mkdirSync(out, { recursive: true });
// Un navigateur par largeur, comme sur Vercel (server/kit/capture.mjs).
const exe = localChromium();
const launch = () => chromium.launch({ executablePath: exe });
const t0 = Date.now();
{
  const { spec, shots } = await captureKit(launch, url);
  writeFileSync(path.join(out, 'spec.json'), JSON.stringify(spec));
  for (const s of shots) writeFileSync(path.join(out, s.name), s.png);
  const d = spec.views.desktop, m = spec.views.mobile;
  console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s · ordinateur ${d.pageHeight} px, ${d.sections.length} sections, ${d.texts.length} textes · téléphone ${m.pageHeight} px · ${shots.length} fils de fer · ${spec.scrollReveals.length} apparitions · ${out}`);
}
