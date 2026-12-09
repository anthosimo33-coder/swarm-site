// Le paiement plus rapide et l'écran de /plan qui tient dans la partie visible (08/12/2026) :
//   1. `preparer` (src/paiement.js) : la préparation lancée à l'affichage du paywall sert au clic ; ratée, elle n'est pas
//      gardée ; au-delà de 10 min, elle est refaite ;
//   2. /plan, téléphone : l'écran est collé aux bords de la fenêtre (position fixe), sans unité de hauteur d'écran, la page
//      ne défile pas, sauf sous 520 px de haut ;
//   3. les deux paywalls (/plan et l'app) préparent le paiement à l'affichage, et la feuille reprend cette préparation ;
//   4. le formulaire Whop resserré : sans l'achat au nom d'une entreprise ni les intitulés e-mail et carte.
// Usage : node scripts/paiement-rapide.test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { checker, root } from './test-kit.mjs';

const { ok, end } = checker();
const lire = (f) => readFileSync(path.join(root, f), 'utf8');
const { preparer } = await import(path.join(root, 'src/paiement.js'));

// 1. preparer
{
  let appels = 0;
  const lancer = () => { appels++; return Promise.resolve({ conf: 'ch_1' }); };
  const a = preparer('u1|mensuel|eur', lancer);
  const b = preparer('u1|mensuel|eur', lancer);
  ok(a === b && appels === 1, `la préparation lancée au paywall est reprise au clic (${appels} appel(s))`);
  preparer('u1|vie|eur', lancer);
  ok(appels === 2, `une autre formule a sa propre préparation (${appels})`);

  let essais = 0;
  const rate = () => { essais++; return Promise.reject(new Error('réseau')); };
  await preparer('u2|mensuel|eur', rate).catch(() => {});
  await preparer('u2|mensuel|eur', rate).catch(() => {});
  ok(essais === 2, `une préparation ratée n'est pas gardée : le clic la relance (${essais} essais)`);

  const vrai = Date.now;
  let n = 0;
  const compte = () => { n++; return Promise.resolve({}); };
  preparer('u3|mensuel|eur', compte);
  Date.now = () => vrai() + 9 * 60 * 1000;
  preparer('u3|mensuel|eur', compte);
  const avant = n;
  Date.now = () => vrai() + 11 * 60 * 1000;
  preparer('u3|mensuel|eur', compte);
  Date.now = vrai;
  ok(avant === 1 && n === 2, `gardée 10 min, refaite après (${avant} puis ${n})`);
}

// 2. /plan, téléphone
{
  const css = lire('src/styles/plm.css');
  const pm = (css.match(/^\.pm\{[^}]*\}/m) || [''])[0];
  ok(/position:fixed/.test(pm) && /inset:0/.test(pm), `.pm est collé aux bords de la fenêtre (${pm.slice(0, 60)}…)`);
  ok(!/\d+(s|d|l)?vh/.test(pm) && !/min-height/.test(pm), `.pm n'a plus de hauteur en unité d'écran ni de hauteur minimale (${pm.slice(0, 90)}…)`);
  ok(/@media \(max-width: 860px\), \(pointer: coarse\) and \(max-height: 500px\)\{html:has\(\.pm\),html:has\(\.pm\) body\{height:100%;overflow:hidden/.test(css),
    'sur téléphone, la page de /plan ne défile pas');
  ok(/@media \(max-height: 520px\)\{html:has\(\.pm\),html:has\(\.pm\) body\{height:auto;overflow:auto\}\.pm\{position:relative;inset:auto;min-height:520px\}\}/.test(css),
    'sous 520 px de haut, la page redevient défilable');
  const design = lire('design/PlanMobile.dc.html');
  ok(design.includes('.pm{position:fixed;inset:0;'), 'la règle vient du canevas (design/PlanMobile.dc.html), pas d’une retouche du fichier généré');
}

// 3. les paywalls préparent le paiement
{
  const plan = lire('src/main-plan.js');
  ok(/if \(event === 'paywall_vu'\) setSurPaywall\(true\)/.test(plan), '/plan : arriver sur le paywall (paywall_vu) lance la préparation, pas seulement un rechargement dessus');
  ok(/preparerCaisse\('mensuel'\); preparerCaisse\('vie'\)/.test(plan) && /prepare: \(\) => preparerCaisse\(caisse\)/.test(plan),
    '/plan : les deux formules (mensuel, à vie) se préparent au paywall, et la feuille reprend la préparation');
  const app = lire('src/app/main.js');
  ok(/if \(free && viewer\) \{ preparerCaisse\('mensuel'\); preparerCaisse\('vie'\); \}/.test(app) && /prepare: \(\) => preparerCaisse\(caisse\)/.test(app),
    'app : même préparation sur les formules et l’aperçu, sans abonnement seulement');
}

// 4. le formulaire Whop resserré
{
  const p = lire('src/paiement.js');
  for (const c of ['whop-CheckoutCompanyPurchase', 'whop-EmailLabel', 'whop-CardLabel']) {
    ok(new RegExp(`'${c}': \\{ display: 'none' \\}`).test(p), `${c} est masqué`);
  }
  ok(!/'whop-Email': \{ display: 'none' \}|'whop-EmailInput': \{ display: 'none' \}/.test(p), 'le champ e-mail reste (la connexion Whop s’y accroche)');
}

end();
