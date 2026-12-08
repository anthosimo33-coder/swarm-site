// /plan sans compte connecté (08/12/2026). Une progression gardée au-delà de l'inscription (les apps, la signature, le
// paywall) suppose un compte : sans lui, le paywall s'affichait et son bouton ouvrait un paiement impossible (« Le paiement
// n'a pas pu s'ouvrir »), vu en prod sur un navigateur déconnecté. Désormais :
//   1. `repriseSansCompte` (src/ab.js) ramène une telle progression à l'inscription, signature à refaire (sinon l'écran de
//      signature resterait sur « Signé. On prépare ton plan. ») ; elle laisse le reste tel quel ;
//   2. les deux pages (téléphone et ordinateur) reprennent alors à l'inscription, puis, connectées, passent aux apps et
//      redemandent la signature ;
//   3. l'entrée d'historique courante suit (src/plan-retour.js), sinon la page remontée retournerait au paywall ;
//   4. src/main-plan.js l'applique avant d'afficher la page quand le navigateur n'a pas de session, pendant la visite
//      quand la session gardée ne tient plus (expirée), et au bouton Payer sans compte : la page repart à l'inscription.
// Usage : node scripts/plan-sans-compte.test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { checker, load, root } from './test-kit.mjs';

const { ok, end } = checker();
const { repriseSansCompte } = await load(path.join(root, 'src/ab.js'));

// ─── 1. La reprise ───
{
  const garde = { step: 'paywall', answered: { niche: true }, niche: 'social', visage: 'sans', blocage: 'idee', marche: 'fr', signed: true };
  for (const step of ['app', 'engagement', 'paywall']) {
    const r = repriseSansCompte({ ...garde, step });
    ok(r && r.step === 'inscription' && r.signed === false && r.niche === 'social' && r.answered.niche === true && r.marche === 'fr',
      `progression à « ${step} » sans compte : reprise à l'inscription, signature à refaire, réponses gardées`);
  }
  for (const step of ['accueil', 'niche', 'calcul', 'inscription']) {
    ok(repriseSansCompte({ ...garde, step }) === null, `progression à « ${step} » : rien à changer`);
  }
  ok(repriseSansCompte(null) === null && repriseSansCompte({}) === null, 'pas de progression : rien à changer');
}

// ─── 2. Les pages reprennent à l'inscription, puis redemandent la signature ───
const page = (Page, props) => {
  const p = new Page(props);
  p.setState = (s, cb) => { p.state = { ...p.state, ...(typeof s === 'function' ? s(p.state) : s) }; if (cb) cb(); };
  return p;
};
for (const f of ['PlanMobile', 'Plan']) {
  const { default: Page } = await import(path.join(root, `src/pages/${f}.js`));
  const saved = repriseSansCompte({ step: 'paywall', answered: {}, niche: 'social', visage: 'sans', blocage: 'idee', marche: 'fr', signed: true });
  const p = page(Page, { saved, authed: false });
  ok(p.state.step === 'inscription' && !p.state.signed, `${f} : sans compte, la page reprend à l'inscription (${p.state.step})`);
  p.go('engagement');
  ok(p.state.step === 'engagement' && !p.state.signed && p.state.hold === 0,
    `${f} : la signature est à refaire, l'écran ne reste pas sur « Signé » (signé : ${p.state.signed}, appui : ${p.state.hold})`);
}

// ─── 3. L'entrée d'historique suit la reprise (src/plan-retour.js) ───
{
  const { creerRetour, lireEntree } = await import(path.join(root, 'src/plan-retour.js'));
  const fenetre = (state) => {
    const H = { state, replaceState(st) { H.state = JSON.parse(JSON.stringify(st)); }, pushState() { throw new Error('pas d\'entrée en plus'); } };
    return { history: H, addEventListener() {} };
  };
  // Un rechargement sur le paywall (5e écran) : l'entrée garde « paywall », que monter() remettrait.
  const w = fenetre({ autre: 1, kopycatPlan: { e: 'paywall', c: 'caisse', n: 5 } });
  const nav = creerRetour(w);
  nav.reprendre('inscription');
  const t = lireEntree(w.history.state);
  ok(t.e === 'inscription' && t.n === 5 && t.c === '' && w.history.state.autre === 1,
    `l'entrée courante porte l'inscription, au même rang, sans feuille (${JSON.stringify(t)})`);
  let montre = null;
  nav.monter({ cle: () => 'inscription', montrer: (c) => { montre = c; }, passe: () => false });
  ok(montre === null, 'la page remontée à l\'inscription n\'est pas renvoyée au paywall');
  const w0 = fenetre(null);
  creerRetour(w0).reprendre('inscription');
  ok(w0.history.state === null, 'arrivée sans entrée de /plan : rien à réécrire');
}

// ─── 4. Le branchement dans src/main-plan.js ───
{
  const src = readFileSync(path.join(root, 'src/main-plan.js'), 'utf8');
  ok(/import \{[^}]*\brepriseSansCompte\b[^}]*\} from '\.\/ab\.js'/.test(src), 'main-plan importe repriseSansCompte');
  const demarrage = src.slice(src.indexOf('arrivee();'));
  ok(/if \(!signedIn\(\)\) \{ const r = repriseSansCompte\(readPlan\(\)\); if \(r\) \{ savePlan\(r\); nav\.reprendre\('inscription'\); \} \}/.test(demarrage)
    && demarrage.indexOf('repriseSansCompte') < demarrage.indexOf('loadPage()') && /mount\(h\(PlanHost, \{[^}]*\bnav \}\)\)/.test(demarrage),
    'au chargement, sans session : progression et entrée d\'historique ramenées à l\'inscription AVANT d\'afficher la page, même pilote');
  ok(/const reprendre = \(\) => \{\s*const r = repriseSansCompte\(readPlan\(\)\);\s*if \(!r\) return false;\s*savePlan\(r\);\s*nav\.reprendre\('inscription'\);\s*setCaisse\(null\);\s*setReprise\(/.test(src),
    'la reprise en cours de visite : progression, historique, feuille fermée, page qui repart');
  ok(/if \(isLoading \|\| isAuthenticated \|\| signedIn\(\)\) return;\s*reprendre\(\);/.test(src),
    'session gardée qui ne tient plus (jeton effacé) : reprise ; jeton encore là (rafraîchissement en cours) : rien');
  ok(/onPay: \(formule\) => \{\s*if \(!isAuthenticated && !signedIn\(\) && reprendre\(\)\) return;\s*track\('paiement_commence'/.test(src),
    'le bouton Payer sans compte (ni jeton) ramène à l\'inscription au lieu d\'ouvrir un paiement impossible');
  ok(/h\(Page, \{\s*key: reprise,/.test(src), 'la page est remontée (clé) pour repartir de la progression reprise');
}

end();
