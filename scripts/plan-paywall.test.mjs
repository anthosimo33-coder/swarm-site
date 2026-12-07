// /plan, bras B : le paywall D (07/12/2026), sur ordinateur (Plan, des onglets et des fenêtres) comme sur téléphone
// (PlanMobile, un carrousel et des feuilles). La vraie logique des pages générées :
//   1. les cartes montrent les vues par mois et l'argent estimé, jamais le nombre de comptes (« on vend de l'argent ») ;
//   2. sur ordinateur, un onglet met son app en grand ;
//   3. chaque étape de la frise ouvre sa fenêtre, Échap la ferme ;
//   4. en France, Deengo d'abord ; le titre et la frise suivent les réponses (blocage, visage) ;
//   5. « Plus tard » à la place de la barre d'avancement.
// Usage : node scripts/plan-paywall.test.mjs
import path from 'node:path';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { checker, root } from './test-kit.mjs';

const { ok, end } = checker();
const social = { niche: 'social', visage: 'sans', blocage: 'idee', marche: 'tout', amountIdx: 4 };
const page = (Page, props) => {
  const p = new Page(props);
  p.setState = (s, cb) => { p.state = { ...p.state, ...(typeof s === 'function' ? s(p.state) : s) }; if (cb) cb(); };
  return p;
};

for (const f of ['Plan', 'PlanMobile']) {
  const { default: Page } = await import(path.join(root, `src/pages/${f}.js`));
  const html = renderToString(h(Page, { ecran: 'paywall', saved: social }));
  ok(/67\s?M/.test(html) && /170 à 240\s?k€ estimés/.test(html) && /de vues par mois, soit/.test(html) && !/comptes la poussent/.test(html),
    `${f} : la carte montre les vues et l'argent estimé de Wing AI, jamais les comptes`);
  ok(html.includes('Plus tard') && !html.includes('role="progressbar"') && html.includes('Lancer mon idée'),
    `${f} : « Plus tard » à la place de la barre d'avancement, et « Lancer mon idée »`);

  const p = page(Page, { ecran: 'paywall', saved: social });
  const v0 = p.renderVals();
  v0.openPlan();
  const v1 = p.renderVals();
  v1.sheetKey({ key: 'Escape', preventDefault() {} });
  const v2 = p.renderVals();
  ok(v1.v.pw.open && v1.v.pw.isPlan && !v2.v.pw.open, `${f} : « Chaque jour » ouvre « Ton plan », Échap la ferme`);
  v2.openGarantie();
  ok(p.renderVals().v.pw.isGar, `${f} : « Jour 30 » ouvre la garantie`);

  const fr = page(Page, { ecran: 'paywall', saved: { ...social, marche: 'fr', visage: 'face', blocage: 'lache' } }).renderVals().v.pw;
  ok(fr.apps[0].nom === 'Deengo' && fr.titre === 'Tes 30 jours, déjà écrits.' && fr.e2 === 'Tu postes 3 vidéos, face caméra' && fr.e1 === 'Tu montes ton site, à ton nom',
    `${f} : en France, Deengo d'abord ; « J'abandonne vite » et face caméra changent le titre et la frise (${fr.apps[0].nom}, « ${fr.titre} », « ${fr.e2} »)`);
}

// Sur ordinateur, un onglet par app : celui qu'on touche met son app en grand.
{
  const { default: Page } = await import(path.join(root, 'src/pages/Plan.js'));
  const p = page(Page, { ecran: 'paywall', saved: social });
  const before = p.renderVals().v.pw;
  before.apps[1].pick();
  const after = p.renderVals().v.pw;
  ok(before.cur.nom === 'Wing AI' && after.cur.nom === 'Rizz App' && after.apps[1].sel && !after.apps[0].sel && /120 à 170\s?k€/.test(after.cur.argent),
    `Plan : l'onglet Rizz App met Rizz App en grand (${before.cur.nom} → ${after.cur.nom}, ${after.cur.argent})`);
  const side = page(Page, { ecran: 'paywall', saved: { ...social, niche: 'side' } }).renderVals().v.pw;
  ok(side.n === 2 && side.apps.length === 2, `Plan : Side hustle n'a que 2 apps, donc 2 onglets (${side.n})`);
}

end();
