// Chaque image citée dans le code doit exister dans public/media.
//
// scripts/check.mjs ne voit que les images du premier rendu de chaque page. Les vignettes qui n'apparaissent qu'après un
// choix (onboarding /plan : la réaction à « Sans montrer mon visage ») lui échappent : le 01/12 (#79), neuf vignettes
// encore citées par /plan ont été supprimées comme inutiles, et sont restées en 404 en prod jusqu'au 07/12.
// Ce test lit donc le texte des sources, pas leur rendu : les chemins écrits en entier (« /media/plan/v-….jpg »), et ceux
// construits par concaténation d'une constante (const M = "/media/plan/v-" puis M + "….jpg").
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const IMG = /\/media\/[A-Za-z0-9_\/.-]+?\.(?:jpe?g|png|webp|svg|gif|mp4)\b/g;

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(js|ts|tsx|jsx|mjs|html)$/.test(name)) files.push(p);
  }
};
walk(join(root, 'src'));
walk(join(root, 'design'));

/** Les chemins d'images cités par un texte : écrits en entier, ou `CONST + "suite"` quand CONST vaut "/media/…". */
export function mediaRefs(text) {
  const refs = new Set(text.match(IMG) ?? []);
  for (const [, name, base] of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*["'](\/media\/[^"']*)["']/g)) {
    const re = new RegExp(`(?<![\\w$.])${name.replace(/\$/g, '\\$')}\\s*\\+\\s*["']([^"']+)["']`, 'g');
    for (const [, tail] of text.matchAll(re)) if (/\.(?:jpe?g|png|webp|svg|gif|mp4)$/.test(tail)) refs.add(base + tail);
  }
  return refs;
}

// Le lecteur lui-même : un chemin construit doit être vu, sinon ce test ne prouve rien.
const sample = mediaRefs('const M = "/media/plan/v-";\nconst a = { src: M + "123.jpg" }; const b = "/media/app/x.png";');
if (!sample.has('/media/plan/v-123.jpg') || !sample.has('/media/app/x.png')) {
  console.error('mediaRefs ne lit plus les chemins construits :', [...sample]);
  process.exit(1);
}

const missing = [];
let count = 0;
for (const f of files) {
  for (const ref of mediaRefs(readFileSync(f, 'utf8'))) {
    count++;
    if (!existsSync(join(root, 'public', ref))) missing.push(`${relative(root, f)} → ${ref}`);
  }
}
if (missing.length) {
  console.error(`${missing.length} image(s) citée(s) mais absente(s) de public/ :\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log(`media : ${count} références d'images, toutes présentes dans public/`);
