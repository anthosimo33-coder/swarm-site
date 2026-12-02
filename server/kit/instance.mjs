// Une machine Vercel (Fluid compute) reçoit plusieurs captures à la fois. Le 02/12, avec 4 préparations en parallèle,
// 657 captures sur 700 ont échoué en moins d'une seconde : @sparticuz/chromium décompresse Chromium dans /tmp au premier
// appel et renvoie le fichier dès qu'il existe, si bien qu'une deuxième capture lançait un binaire à moitié écrit.
//   once(f)     f() une seule fois par machine, partagé par les appels en même temps ; refait si f échoue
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
