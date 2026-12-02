import { chmod, readdir, rm, stat, statfs, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// Une machine Vercel (Fluid compute) reçoit plusieurs captures à la fois. Le 02/12, avec 4 préparations en parallèle,
// 657 captures sur 700 ont échoué en moins d'une seconde : @sparticuz/chromium décompresse Chromium dans /tmp au premier
// appel et renvoie le fichier dès qu'il existe, si bien qu'une deuxième capture lançait un binaire à moitié écrit.
//   once(f)     f() une seule fois par machine, partagé par les appels en même temps ; refait si f échoue
//   cleanTmp()  /tmp vidé des restes de Chromium (profils, mémoire partagée, vidages) et sa place libre, en Mo. Le
//               02/12, après #95 : 117 « ENOSPC: no space left on device » et des Chromium tombés (« browser has been
//               closed ») ; avec --disable-dev-shm-usage, Chromium écrit sa mémoire partagée dans /tmp (512 Mo).
//               Après #96, le détail nommait le vrai coupable : des vidages mémoire « core.chromium.<pid> » de 300 Mo à
//               1,2 Go, laissés par les Chromium qui tombent (processus unique).
//   withoutCore(exe)  un lanceur qui démarre Chromium sans vidage mémoire (ulimit -c 0)
//   serial()    une file d'attente : une seule tâche à la fois (deux Chromium par capture, 2 Go par machine) ; une
//               tâche bloquée est lâchée au bout de `maxRunMs` (Error « Timeout ») pour que la suivante parte

export function once(f) {
  let p = null;
  return () => (p ??= Promise.resolve().then(f).catch((e) => { p = null; throw e; }));
}

/** Une tâche à la fois ; une tâche qui a attendu plus de `maxWaitMs` est refusée (Error « occupe ») sans tourner. */
export function serial(maxWaitMs, maxRunMs = Infinity) {
  let turn = Promise.resolve();
  return (task) => {
    const asked = Date.now();
    const run = turn.then(() => {
      const waited = Date.now() - asked;
      if (waited > maxWaitMs) throw new Error('occupe');
      if (!Number.isFinite(maxRunMs)) return task(waited);
      let timer;
      const stop = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`Timeout ${maxRunMs} ms`)), maxRunMs); });
      return Promise.race([task(waited), stop]).finally(() => clearTimeout(timer));
    });
    turn = run.catch(() => {});
    return run;
  };
}

/** Ce qu'une capture laisse dans /tmp et qu'on peut effacer entre deux captures (jamais Chromium lui-même ni ses polices). */
export const TMP_LEFTOVER = /^(playwright|\.org\.chromium\.|\.com\.google\.Chrome\.|core($|\.))/;

/** Un lanceur de Chromium sans vidage mémoire, écrit dans `dir` ; Chromium lui-même si l'écriture échoue. */
export async function withoutCore(exe, dir = os.tmpdir()) {
  const file = path.join(dir, 'chromium-sans-vidage.sh');
  try {
    await writeFile(file, `#!/bin/sh\nulimit -c 0\nexec "${exe.replace(/["\\$`]/g, '\\$&')}" "$@"\n`);
    await chmod(file, 0o755);
    return file;
  } catch {
    return exe;
  }
}

async function sizeMb(p) {
  try {
    const s = await stat(p);
    if (!s.isDirectory()) return s.size / 1e6;
    let t = 0;
    for (const e of await readdir(p)) t += await sizeMb(path.join(p, e));
    return t;
  } catch {
    return 0;
  }
}

/** Efface les restes de Chromium dans `dir` ; rend { removed, freeMb, top } (top : les plus gros, quand la place manque). */
export async function cleanTmp(dir = os.tmpdir(), lowMb = 150) {
  let removed = 0;
  try {
    for (const e of await readdir(dir)) {
      if (!TMP_LEFTOVER.test(e)) continue;
      await rm(path.join(dir, e), { recursive: true, force: true }).catch(() => {});
      removed++;
    }
  } catch { /* dossier illisible : on mesure quand même */ }
  let freeMb = null;
  try { const f = await statfs(dir); freeMb = Math.round((f.bavail * f.bsize) / 1e6); } catch { /* statfs absent */ }
  let top = [];
  if (freeMb !== null && freeMb < lowMb) {
    const entries = await readdir(dir).catch(() => []);
    top = (await Promise.all(entries.map(async (e) => [e, Math.round(await sizeMb(path.join(dir, e)))]))).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }
  return { removed, freeMb, top };
}
