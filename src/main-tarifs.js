import { mountResponsive } from './runtime.js';
// Les deux feuilles restent chargées d'office : le pré-rendu (scripts/prerender.mjs) montre l'une ou l'autre avant le JS.
import './styles/tf.css';
import './styles/tfm.css';

import { countVisit, fetchStats } from './stats.js';
import { arrivee, prixArm } from './ab.js';
import { demarrerReplay } from './replay.js';

// Une seule version chargée (audit F23), l'autre si l'écran bascule. La page s'affiche avec les chiffres du dernier
// relevé connu, puis avec ceux du Radar ; le pré-rendu du build (audit F9) reste jusqu'au premier rendu.
let stats = null;
// Le test de prix (src/ab.js) : le bras de ce navigateur choisit les prix affichés (le paiement, lui, suit le compte).
const prix = prixArm();
const redraw = mountResponsive(document.getElementById('app'), {
  desktop: () => import('./pages/Tarifs.js'),
  mobile: () => import('./pages/TarifsMobile.js'),
}, () => ({ stats, prix }));
fetchStats().then((s) => { stats = s; redraw(); });
countVisit();
// La première page vue par ce navigateur, avec son origine (admin › Détail › Provenance).
arrivee();
// Les replays de PostHog (src/replay.js), après le chargement de la page.
demarrerReplay();
