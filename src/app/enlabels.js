// Les libellés anglais des documents du Radar (site anglais, 01/12/2026). Un format d'idée d'accroche porte, à côté de
// son `label` français, un `labelEn` quand l'IA l'a écrit (convex/radarModels.ts, enLabel). En anglais, chaque objet qui
// a les deux montre l'anglais : `label` prend la valeur de `labelEn`. Les écrans n'en savent rien.
// Le document n'est jamais modifié : seuls les objets à changer, et leurs parents, sont recopiés. Un même document
// donne toujours le même résultat (mémorisé), pour que les écrans ne se recalculent pas à chaque rendu.

const done = new WeakMap();

/** Le document `x` avec ses libellés anglais (objets { label, labelEn } -> label = labelEn). */
export function enLabels(x) {
  if (!x || typeof x !== 'object') return x;
  const hit = done.get(x);
  if (hit) return hit;
  let out = x;
  if (Array.isArray(x)) {
    let copy = null;
    for (let i = 0; i < x.length; i++) {
      const w = enLabels(x[i]);
      if (w !== x[i]) (copy ??= x.slice())[i] = w;
    }
    out = copy ?? x;
  } else {
    let copy = null;
    for (const k of Object.keys(x)) {
      const w = enLabels(x[k]);
      if (w !== x[k]) (copy ??= { ...x })[k] = w;
    }
    if (typeof x.labelEn === 'string' && x.labelEn && x.label !== x.labelEn) (copy ??= { ...x }).label = x.labelEn;
    out = copy ?? x;
  }
  done.set(x, out);
  return out;
}
