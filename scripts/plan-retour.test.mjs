// /plan : le geste retour du téléphone (08/12/2026, src/plan-retour.js). Les vraies pages générées (Plan, PlanMobile)
// et le vrai pilote d'historique, sur un historique de navigateur simulé (les traversées arrivent après coup, comme le
// popstate d'un navigateur), une horloge factice et des rendus groupés comme ceux de Preact :
//   1. le geste ramène écran par écran jusqu'à l'accueil du quiz, puis seulement sort de /plan ;
//   2. il suit exactement le chemin de la flèche du haut (`back`), et la flèche recule par l'historique (alignés) ;
//   3. le calcul est sauté en arrière et se rejoue en avançant ; l'inscription est sautée une fois le compte créé, et
//      la signature une fois signée (avant le 08/12/2026, le retour depuis le paywall restait bloqué sur « Signé. ») ;
//   4. une fiche ouverte du paywall et la feuille de paiement se ferment au retour, sans changer d'écran ;
//   5. une progression reprise ou rechargée, ou l'écran qui tourne, n'empile aucune entrée en double.
// Usage : node scripts/plan-retour.test.mjs
import path from 'node:path';
import { checker, root } from './test-kit.mjs';

const { ok, end } = checker();
const { creerRetour, lireEntree } = await import(path.join(root, 'src/plan-retour.js'));

// ── Horloge factice (les minuteries des pages : réponse à 380 ms, calcul, signature) ──
let now = 0;
let seq = 0;
const timers = new Map();
globalThis.setTimeout = (fn, ms = 0) => { const id = ++seq; timers.set(id, { at: now + ms, fn }); return id; };
globalThis.setInterval = (fn, ms = 0) => { const id = ++seq; timers.set(id, { at: now + ms, fn, every: Math.max(1, ms) }); return id; };
globalThis.clearTimeout = globalThis.clearInterval = (id) => { timers.delete(id); };
// Le formulaire de l'adresse (submit lit FormData sur le formulaire).
globalThis.FormData = class { constructor(f) { this.f = f; } get(k) { return this.f[k]; } };

// ── Historique de navigateur simulé : /plan derrière une page d'avant (TikTok, l'accueil) ──
function navigateur(etatInitial = null, avant = []) {
  const entrees = [...avant.map((state) => ({ state })), { state: etatInitial }];
  let i = entrees.length - 1;
  const ecoute = [];
  const file = [];
  const nb = { push: 0, replace: 0 };
  const copie = (s) => (s === null || s === undefined ? null : JSON.parse(JSON.stringify(s)));
  const history = {
    get state() { return entrees[i].state; },
    pushState(st) { nb.push++; entrees.splice(i + 1); entrees.push({ state: copie(st) }); i++; },
    replaceState(st) { nb.replace++; entrees[i] = { state: copie(st) }; },
    back() { file.push(-1); },
    go(d) { file.push(d); },
  };
  const nav = {
    win: { history, addEventListener: (t, f) => { if (t === 'popstate') ecoute.push(f); } },
    entrees, nb, sorti: false,
    get i() { return i; },
    // Le geste retour du téléphone (ou le bouton du navigateur) : une traversée, comme history.back().
    geste() { file.push(-1); },
    avancer() { file.push(1); },
    traverser() {
      let fait = false;
      while (file.length) {
        const j = i + file.shift();
        fait = true;
        if (j < avant.length) { nav.sorti = true; i = Math.max(0, j); file.length = 0; break; }
        if (j >= entrees.length) continue;
        i = j;
        ecoute.forEach((f) => f({ state: entrees[i].state }));
      }
      return fait;
    },
    rechargement() { ecoute.length = 0; }, // la page repart : son pilote d'avant n'écoute plus
  };
  return nav;
}

// ── Une page montée : setState groupé, componentDidUpdate après chaque rendu (comme Preact) ──
function monter(Page, props) {
  const p = new Page(props);
  p.props = props;
  let file = [];
  let rappels = [];
  p.setState = (s, cb) => { file.push(s); if (cb) rappels.push(cb); };
  p.rendre = (props2) => {
    let tours = 0;
    while ((file.length || props2) && tours++ < 50) {
      const prevProps = p.props;
      const prev = p.state;
      let st = { ...p.state };
      for (const s of file) st = { ...st, ...(typeof s === 'function' ? s(st) : s) };
      file = [];
      p.state = st;
      if (props2) { p.props = { ...p.props, ...props2 }; props2 = null; }
      const cbs = rappels;
      rappels = [];
      p.componentDidUpdate(prevProps, prev);
      cbs.forEach((f) => f());
    }
  };
  p.componentDidMount();
  p.rendre();
  return p;
}

// Laisse tout se faire : rendus, traversées d'historique (popstate), promesses, minuteries jusqu'à `ms`.
async function laisser(p, nav, ms = 0) {
  const fin = now + ms;
  for (let tour = 0; tour < 5000; tour++) {
    p.rendre();
    const bouge = nav.traverser();
    await Promise.resolve();
    p.rendre();
    if (bouge) continue;
    const t = [...timers.entries()].filter(([, x]) => x.at <= fin).sort((a, b) => a[1].at - b[1].at)[0];
    if (!t) break;
    const [id, x] = t;
    now = Math.max(now, x.at);
    if (x.every) x.at += x.every; else timers.delete(id);
    x.fn();
  }
  now = Math.max(now, fin);
  p.rendre();
}

const auth = { codeRequest: async () => null, codeVerify: async () => null, google: async () => null };
const geste = async (p, nav) => { nav.geste(); await laisser(p, nav); };
const fleche = async (p, nav) => { p.renderVals().back(); await laisser(p, nav); };

// Le parcours d'une personne, appui par appui, jusqu'à `fin` (inclus).
async function parcours(p, nav, fin) {
  const tap = async (f, ms = 0) => { f(); await laisser(p, nav, ms); };
  const rep = (k, v) => tap(() => p.answer(k, v), 400);
  const etapes = [
    ['objectif', () => tap(() => p.renderVals().next())],
    ['niche', () => tap(() => p.renderVals().next())],
    ['niche:r', () => rep('niche', 'sante')],
    ['temps', () => tap(() => p.renderVals().next())],
    ['temps:r', () => rep('time', 120)],
    ['visage', () => tap(() => p.renderVals().next())],
    ['visage:r', () => rep('visage', 'sans')],
    ['blocage', () => tap(() => p.renderVals().next())],
    ['blocage:r', () => rep('blocage', 'poster')],
    ['calcul', () => tap(() => p.renderVals().next())],
    ['inscription', async () => {
      for (let k = 0; k < 400 && p.state.step === 'calcul'; k++) {
        if (p.state.popup) p.renderVals().popYes();
        await laisser(p, nav, 100);
      }
    }],
    ['inscription:code', () => tap(() => p.submit({ preventDefault() {}, currentTarget: { email: 'toi@exemple.fr' } }))],
    ['app', async () => { p.onCode({ currentTarget: { value: '123456' } }); await laisser(p, nav); p.rendre({ authed: true }); await laisser(p, nav); }],
    ['engagement', () => tap(() => p.renderVals().next())],
    ['paywall', () => tap(() => p.holdKey({ key: 'Enter', preventDefault() {} }), 1000)],
    ['paywall#plan', () => tap(() => p.renderVals().openPlan())],
  ];
  for (const [cle, f] of etapes) {
    await f();
    if (p.cle() !== cle) throw new Error(`parcours : attendu ${cle}, on est sur ${p.cle()}`);
    if (cle === fin) return;
  }
}

const QUIZ = ['accueil', 'objectif', 'niche', 'niche:r', 'temps', 'temps:r', 'visage', 'visage:r', 'blocage', 'blocage:r'];
const retours = (depuis) => QUIZ.slice(0, QUIZ.indexOf(depuis)).reverse();

for (const f of ['PlanMobile', 'Plan']) {
  const { default: Page } = await import(path.join(root, `src/pages/${f}.js`));
  const neuf = (nav, props = {}) => {
    const n = creerRetour(nav.win);
    return { p: monter(Page, { auth, nav: n, ...props }), n };
  };

  // 1 + 3 + 4. Tout le parcours, puis le geste jusqu'à la sortie.
  {
    const nav = navigateur(null, [null]);
    const { p } = neuf(nav);
    await parcours(p, nav, 'paywall#plan');
    const pile = nav.entrees.slice(1).map((x) => lireEntree(x.state).e);
    ok(JSON.stringify(pile) === JSON.stringify([...QUIZ, 'inscription', 'app', 'engagement', 'paywall', 'paywall#plan']),
      `${f} : une entrée par écran, le calcul et le code remplacés par l'écran qui suit (${pile.join(' › ')})`);
    const vus = [];
    for (let k = 0; k < 20 && !nav.sorti; k++) { await geste(p, nav); if (!nav.sorti) vus.push(p.cle()); }
    const attendu = ['paywall', 'app', 'blocage:r', ...retours('blocage:r')];
    ok(JSON.stringify(vus) === JSON.stringify(attendu) && nav.sorti,
      `${f} : le geste ferme la fiche, puis recule écran par écran (inscription et calcul sautés une fois connecté, signature une fois signée) jusqu'à l'accueil, puis sort (${vus.join(' › ')}${nav.sorti ? ' › sortie' : ''})`);
  }

  // 2. Le geste suit la flèche d'avant (back, sans historique), cran par cran, depuis le code d'inscription.
  {
    const ref = monter(Page, { auth });
    const navRef = navigateur();
    await parcours(ref, navRef, 'inscription:code');
    const chemin = [];
    for (let k = 0; k < 20 && ref.cle() !== 'accueil'; k++) { ref.back(); await laisser(ref, navRef); chemin.push(ref.cle()); }

    const nav = navigateur(null, [null]);
    const { p } = neuf(nav);
    await parcours(p, nav, 'inscription:code');
    const parGeste = [];
    for (let k = 0; k < 20 && p.cle() !== 'accueil'; k++) { await geste(p, nav); parGeste.push(p.cle()); }
    ok(JSON.stringify(parGeste) === JSON.stringify(chemin) && chemin[0] === 'inscription' && chemin[1] === 'blocage:r',
      `${f} : le geste suit le chemin de la flèche : le code rend l'adresse, puis le calcul est sauté (${parGeste.join(' › ')})`);

    const nav2 = navigateur(null, [null]);
    const { p: q } = neuf(nav2);
    await parcours(q, nav2, 'inscription:code');
    const parFleche = [];
    for (let k = 0; k < 20 && q.cle() !== 'accueil'; k++) { await fleche(q, nav2); parFleche.push(q.cle()); }
    ok(JSON.stringify(parFleche) === JSON.stringify(chemin) && nav2.i === 1 && nav2.entrees.length - 1 === 12,
      `${f} : la flèche recule par l'historique : même chemin, et l'accueil est sur l'entrée d'arrivée (rang ${nav2.i - 1})`);
    await geste(q, nav2);
    ok(nav2.sorti, `${f} : sur l'accueil, après la flèche, le geste sort de /plan`);

    // Flèche et geste mêlés, puis on repart : pas d'entrée de trop ni de trou.
    const nav3 = navigateur(null, [null]);
    const { p: r } = neuf(nav3);
    await parcours(r, nav3, 'visage:r');
    await fleche(r, nav3); await geste(r, nav3); await fleche(r, nav3);
    const apres3 = r.cle();
    r.answer('time', 60); await laisser(r, nav3, 400);
    await geste(r, nav3);
    ok(apres3 === 'temps' && r.cle() === 'temps' && nav3.entrees.length - 1 === 6,
      `${f} : flèche, geste, flèche puis une réponse : le geste revient à la question (${apres3} → ${r.cle()}), ${nav3.entrees.length - 1} entrées`);
  }

  // 3. Le calcul se rejoue en avançant de nouveau.
  {
    const nav = navigateur(null, [null]);
    const { p } = neuf(nav);
    await parcours(p, nav, 'inscription');
    await geste(p, nav);
    const derriere = p.cle();
    p.renderVals().next();
    await laisser(p, nav, 300);
    ok(derriere === 'blocage:r' && p.state.step === 'calcul' && p.state.pct > 0 && p.state.pct < 10,
      `${f} : retour depuis l'inscription sur ${derriere}, puis le calcul repart de zéro (${p.state.pct} %)`);
  }

  // 4. Fiche du paywall fermée par sa croix : son entrée s'en va avec elle.
  {
    const nav = navigateur(null, [null]);
    const { p } = neuf(nav);
    await parcours(p, nav, 'paywall#plan');
    p.renderVals().closeSheet();
    await laisser(p, nav);
    const ferme = p.cle();
    await geste(p, nav);
    ok(ferme === 'paywall' && p.cle() === 'app', `${f} : la croix ferme la fiche (${ferme}), le geste suivant mène aux apps, la signature faite étant sautée (${p.cle()})`);
  }

  // 5. Progression reprise (nouvelle visite, retour de Google) : l'entrée d'arrivée, rien en double.
  {
    const saved = { step: 'visage', answered: { niche: true, temps: true }, niche: 'sante', time: 120 };
    const nav = navigateur(null, [null]);
    const { p } = neuf(nav, { saved });
    ok(nav.nb.push === 0 && nav.entrees.length === 2 && lireEntree(nav.entrees[1].state).e === 'visage',
      `${f} : reprise sur « visage » : l'entrée d'arrivée la porte, aucune entrée ajoutée`);
    await fleche(p, nav);
    ok(p.cle() === 'temps:r' && nav.entrees.length === 2 && lireEntree(nav.entrees[1].state).e === 'temps:r' && !nav.sorti,
      `${f} : sur l'entrée d'arrivée, la flèche recule seule et remplace l'entrée (${p.cle()})`);
    await geste(p, nav);
    ok(nav.sorti, `${f} : reprise : rien n'est fabriqué derrière, le geste sort`);
  }

  // 5. Rechargement : l'entrée revient avec son rang ; l'écran qui tourne (l'autre version) ne rempile rien.
  {
    const nav = navigateur(null, [null]);
    const { p, n } = neuf(nav);
    await parcours(p, nav, 'temps:r');
    const avant = nav.entrees.length;
    // Rotation : la page est remplacée par l'autre version dans la même page, avec la progression gardée.
    p.componentWillUnmount();
    const saved = { step: 'temps', answered: { niche: true, temps: true }, niche: 'sante', time: 120 };
    const q = monter(Page, { auth, nav: n, saved });
    await laisser(q, nav);
    ok(nav.entrees.length === avant && q.cle() === 'temps:r', `${f} : l'écran tourne : même entrée, même écran, rien en double (${nav.entrees.length - 1} entrées)`);
    // Rechargement : un nouveau pilote, l'entrée courante dit son rang.
    nav.rechargement();
    const n2 = creerRetour(nav.win);
    const r = monter(Page, { auth, nav: n2, saved });
    await laisser(r, nav);
    ok(nav.entrees.length === avant && nav.nb.push === avant - 2, `${f} : rechargement : aucune entrée ajoutée (${nav.entrees.length - 1})`);
    await geste(r, nav);
    ok(r.cle() === 'temps' && r.state.answered.niche && !r.state.answered.temps, `${f} : après le rechargement, le geste recule encore (${r.cle()})`);
    // Une entrée d'avant remise à la place d'une progression plus loin (retour depuis une autre page) : son écran fait foi.
    const nav2 = navigateur({ kopycatPlan: { e: 'niche:r', c: '', n: 3 } });
    const s = monter(Page, { auth, nav: creerRetour(nav2.win), saved: { step: 'visage', answered: { niche: true, temps: true }, niche: 'sante' } });
    await laisser(s, nav2);
    ok(s.cle() === 'niche:r' && !s.state.answered.temps && nav2.nb.push === 0, `${f} : une entrée « niche:r » remet la niche, réponse donnée, et rend « temps » (${s.cle()})`);
  }
}

// 4. La feuille de paiement de la page hôte (src/main-plan.js) : le geste la ferme, sa croix consomme son entrée.
{
  const { default: Page } = await import(path.join(root, 'src/pages/PlanMobile.js'));
  const nav = navigateur(null, [null]);
  const n = creerRetour(nav.win);
  const p = monter(Page, { auth, nav: n });
  await parcours(p, nav, 'paywall');
  let fermee = 0;
  n.ouvrir('caisse', () => { fermee++; });
  const pile = nav.entrees.length;
  await geste(p, nav);
  ok(fermee === 1 && p.cle() === 'paywall' && nav.entrees.length === pile, `Paiement : le geste ferme la feuille (${fermee} fois) et reste sur le paywall`);
  n.ouvrir('caisse', () => { fermee++; });
  n.fermer(); // sa croix : la page hôte la retire elle-même
  await laisser(p, nav);
  ok(fermee === 1 && p.cle() === 'paywall', `Paiement : la croix retire l'entrée sans rappeler la fermeture (${fermee})`);
  await geste(p, nav);
  ok(p.cle() === 'app', `Paiement : après la croix, le geste mène aux apps, la signature faite étant sautée (${p.cle()})`);
  nav.avancer();
  await laisser(p, nav);
  nav.avancer();
  await laisser(p, nav);
  ok(p.cle() === 'paywall' && fermee === 1, `Paiement : en avant, on retrouve le paywall sans rouvrir le paiement (${p.cle()})`);
}

// 6. La signature déjà faite (défaut du 08/12/2026 : l'écran restait sur « Signé. On prépare ton plan. » sans suite). Elle
// est sautée comme l'inscription une fois connecté : la flèche du paywall mène aux apps, l'appui des apps au paywall, une
// progression reprise sur la signature passe au paywall ; pas encore signée, elle reste à faire ; le canevas garde son
// état « signé ».
for (const f of ['PlanMobile', 'Plan']) {
  const { default: Page } = await import(path.join(root, `src/pages/${f}.js`));
  const saved = { niche: 'social', visage: 'sans', blocage: 'idee', marche: 'fr', answered: {}, signed: true };
  const sansPilote = navigateur();
  const p = monter(Page, { auth, authed: true, saved: { ...saved, step: 'paywall' } });
  await fleche(p, sansPilote);
  ok(p.cle() === 'app', `${f} : signé, la flèche du paywall mène aux apps (${p.cle()})`);
  const apps = monter(Page, { auth, authed: true, saved: { ...saved, step: 'app' } });
  apps.renderVals().next();
  await laisser(apps, sansPilote);
  ok(apps.cle() === 'paywall', `${f} : signé, l'appui des apps mène au paywall (${apps.cle()})`);
  const repris = monter(Page, { auth, authed: true, saved: { ...saved, step: 'engagement' } });
  ok(repris.cle() === 'paywall', `${f} : une progression reprise sur la signature déjà faite passe au paywall (${repris.cle()})`);
  const aFaire = monter(Page, { auth, authed: true, saved: { ...saved, step: 'engagement', signed: false } });
  ok(aFaire.cle() === 'engagement' && !aFaire.state.signed, `${f} : pas encore signée, la signature reste à faire (${aFaire.cle()})`);
  const canevas = monter(Page, { ecran: 'engagement', etat: 'signe' });
  ok(canevas.cle() === 'engagement' && canevas.state.signed, `${f} : le canevas garde l'état « signé » de la maquette (${canevas.cle()})`);
}

// L'état d'historique d'une autre page (ou abîmé) n'est pas une entrée du quiz.
ok(lireEntree(null) === null && lireEntree({ kopycatPlan: { e: 'accueil', n: -1 } }) === null && lireEntree({ autre: 1 }) === null
  && lireEntree({ kopycatPlan: { e: 'niche:r', n: 2 } }).c === '', 'lireEntree : seules les entrées du quiz sont lues');

end();
