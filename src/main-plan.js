// L'onboarding B du test A/B (26/11/2026) : /plan, maquette B1 retenue par le fondateur (design/Plan.dc.html pour
// l'ordinateur, design/PlanMobile.dc.html pour le téléphone). 5 questions et le plan, sans compte ; l'inscription au milieu
// (version C : la feuille sur l'app floutée) ; puis l'app à copier, la signature, et le paywall, dont le bouton ouvre le
// paiement intégré par-dessus (src/paiement.js, comme les formules de l'app).
//
// Arrivée sur /plan :
// - une personne déjà connectée est un compte d'avant : elle va dans l'app, sauf si sa progression ici a dépassé
//   l'inscription (elle vient de créer son compte, ou revient de Google) ;
// - sinon le bras est tiré (src/ab.js) ; en A, la personne repart vers l'inscription d'avant.
import { h, Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useConvexAuth, useQuery } from 'convex/react';
import { api } from '../convex/_generated/api.js';
import { client, enrollAb, mount, useAuthBridge } from './auth.js';
import { armFor, arrivee, prixArm, readPlan, repriseSansCompte, savePlan, signedIn, track } from './ab.js';
import { MOBILE_QUERY, $lang, $p } from './runtime.js';
import { Paiement, prechargerPaiement, preparer } from './paiement.js';
import './styles/ds/tokens.css';
import './styles/ds/bundle.css';
import './styles/pl.css';
import './styles/plm.css';
import './styles/pay.css';
import { demarrerReplay, identifier, masquer } from './replay.js';
import { creerRetour } from './plan-retour.js';

const AFTER_SIGNUP = ['inscription', 'app', 'engagement', 'paywall'];
const firstName = (name) => (typeof name === 'string' && name.trim() ? name.trim().split(/\s+/)[0].slice(0, 24) : '');

// La version de l'écran (téléphone sous 860 px, sinon ordinateur). Chargée AVANT de monter la page : jusque-là, le
// pré-rendu de plan.html (scripts/prerender.mjs) reste à l'écran ; puis il est remplacé dans la même tâche, sans écran vide.
const MQ = window.matchMedia(MOBILE_QUERY);
const loadPage = () => (MQ.matches ? import('./pages/PlanMobile.js') : import('./pages/Plan.js')).then((m) => m.default);

function PlanHost({ first, calme, nav }) {
  const auth = useAuthBridge();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const viewer = useQuery(api.users.viewer, isAuthenticated ? {} : 'skip');
  if (viewer) { masquer(viewer.name, viewer.email); identifier(viewer.id); } // replays (src/replay.js), avant le rendu
  const [Page, setPage] = useState(() => first);
  const enrolled = useRef(false);
  // La feuille de paiement ouverte sur le paywall : sa formule, ou null. Elle a son entrée d'historique : le geste retour
  // la ferme par sa propre fermeture (`fermeture`, même mesure « ferme » que sa croix) au lieu de quitter le paywall.
  const [caisse, setCaisse] = useState(null);
  const fermeture = useRef(null);
  const saved = readPlan();
  // Le paywall à l'écran : à l'arrivée (progression gardée), ou quand la page y passe (son « paywall_vu »). Avant le
  // 08/12/2026, seul le premier cas préchargeait : la page ne prévient pas l'hôte d'un changement d'écran, et rien ne
  // partait sur le parcours normal. Le paiement s'y prépare alors en entier, sauf le formulaire (src/paiement.js) : le
  // script de Whop et, pour les deux formules, la configuration que le serveur crée chez Whop.
  const [surPaywall, setSurPaywall] = useState(() => !!(saved && saved.step === 'paywall'));
  const devise = $lang() === 'en' ? 'usd' : 'eur';
  const preparerCaisse = (formule) => preparer(`${viewer ? viewer.id : ''}|${formule}|${devise}`,
    () => client.action(api.whop.checkout, { formule, origin: window.location.origin, devise }));
  useEffect(() => {
    if (!surPaywall) return;
    prechargerPaiement();
    if (viewer) { preparerCaisse('mensuel'); preparerCaisse('annuel'); }
  }, [surPaywall, viewer ? viewer.id : null]);

  // L'écran bascule (rotation, fenêtre) : l'autre version, qui reprend la progression gardée.
  useEffect(() => {
    const swap = () => loadPage().then((P) => setPage(() => P));
    MQ.addEventListener('change', swap);
    return () => MQ.removeEventListener('change', swap);
  }, []);

  // Compte d'avant : dans l'app. Compte tout juste créé : le bras s'écrit dessus (une fois). La page n'attend pas
  // cette vérification pour s'afficher (audit du 27/11 : 2 à 3 s d'écran noir).
  useEffect(() => {
    if (isLoading || !isAuthenticated) return;
    const saved = readPlan();
    if (!enrolled.current && saved && AFTER_SIGNUP.includes(saved.step)) {
      enrolled.current = true;
      enrollAb();
    } else if (!enrolled.current) {
      window.location.replace('/app');
    }
  }, [isLoading, isAuthenticated]);

  // Sans compte, le paiement ne peut pas s'ouvrir : une progression qui a passé l'inscription y revient (src/ab.js),
  // l'entrée d'historique aussi (src/plan-retour.js), et la page repart (nouvelle clé). Sans session dès l'arrivée, c'est
  // fait avant d'afficher la page (plus bas) ; ici, la session gardée qui ne tient plus (expirée), et le bouton Payer
  // atteint malgré tout (le geste retour rouvre les écrans d'avant).
  // « Sans compte » = plus de jeton gardé (signedIn) : Convex Auth l'efface quand la session ne se rafraîchit plus. Pas
  // `!isAuthenticated` seul : Convex le repasse à faux le temps de remettre un jeton rafraîchi (convex/react,
  // ConvexAuthState), et une personne connectée serait renvoyée à l'inscription en plein paywall.
  const [reprise, setReprise] = useState(0);
  const reprendre = () => {
    const r = repriseSansCompte(readPlan());
    if (!r) return false;
    savePlan(r);
    nav.reprendre('inscription');
    setCaisse(null);
    setReprise((k) => k + 1);
    return true;
  };
  useEffect(() => {
    if (isLoading || isAuthenticated || signedIn()) return;
    reprendre();
  }, [isLoading, isAuthenticated]);

  const formuleDe = (formule) => (formule === 'annuel' ? 'annuel' : 'mensuel');
  const page = h(Page, {
    key: reprise,
    calme,
    // Le test de prix (src/ab.js) : le prix du paywall de fin est celui du bras de ce navigateur, écrit sur le compte.
    prix: prixArm(),
    // L'historique du navigateur (src/plan-retour.js) : le geste retour ramène à l'écran d'avant du quiz.
    nav,
    auth,
    authed: isAuthenticated,
    user: viewer ? { prenom: firstName(viewer.name) } : null,
    saved,
    save: savePlan,
    track: (event, props) => { if (event === 'paywall_vu') setSurPaywall(true); track(event, props); },
    // Le départ vers le paiement (avant, l'app l'envoyait à l'arrivée sur /app/payer/…), puis la feuille.
    onPay: (formule) => {
      if (!isAuthenticated && !signedIn() && reprendre()) return;
      track('paiement_commence', { formule: formuleDe(formule) }, { user: viewer ? viewer.id : null });
      setCaisse(formuleDe(formule));
      nav.ouvrir('caisse', () => (fermeture.current ? fermeture.current() : setCaisse(null)));
    },
    onLater: () => window.location.assign('/app'),
  });
  // Payé : l'app attend l'accès (webhook), comme au retour de la page Whop. Déjà Pro : l'app mène à Réglages › Formule.
  const caisseEl = caisse
    ? h(Paiement, {
        key: `caisse-${caisse}`,
        formule: caisse,
        mobile: MQ.matches,
        email: viewer ? viewer.email || '' : '',
        prepare: () => preparerCaisse(caisse),
        fermeture,
        onClose: () => { nav.fermer(); setCaisse(null); },
        onDejaPro: () => window.location.assign('/app/payer/' + caisse),
        onPaye: () => setTimeout(() => window.location.assign('/app?paiement=ok'), 1600),
        mesurer: (etape, props) => track('caisse', { etape, ...props }, { user: viewer ? viewer.id : null }),
      })
    : null;
  return h(Fragment, null, page, caisseEl);
}

arrivee(); // admin › Détail › Provenance : avant le tirage, l'origine de la première page vue
if (signedIn() && !(readPlan() && AFTER_SIGNUP.includes(readPlan().step))) {
  window.location.replace('/app');
} else if (!signedIn() && armFor() === 'A') {
  window.location.replace($p('/inscription') + window.location.search);
} else {
  // Sans session, une progression qui a passé l'inscription reprend à l'inscription (src/ab.js) : le paywall ne
  // s'affiche plus à quelqu'un qui ne peut pas payer.
  // s'affiche plus à quelqu'un qui ne peut pas payer. L'entrée d'historique suit (un rechargement la garde).
  const nav = creerRetour(window);
  if (!signedIn()) { const r = repriseSansCompte(readPlan()); if (r) { savePlan(r); nav.reprendre('inscription'); } }
  loadPage().then((first) => {
    const el = document.getElementById('app');
    // Le pré-rendu montre l'accueil : si la page reprend à l'accueil, elle le garde sans rejouer son entrée.
    const saved = readPlan();
    const calme = !!el.querySelector('.prerender-d, .prerender-m') && (!saved || !saved.step || saved.step === 'accueil');
    el.replaceChildren();
    mount(h(PlanHost, { first, calme, nav }));
  });
}
// Les replays de PostHog (src/replay.js), après le chargement de la page.
demarrerReplay();
