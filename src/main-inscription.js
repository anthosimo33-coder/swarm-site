import { mountAuthPage } from './auth.js';
import { armFor, arrivee, signedIn } from './ab.js';
import { $p } from './runtime.js';
import './styles/ds/tokens.css';
import './styles/ds/bundle.css';
import './styles/ins.css';
import { demarrerReplay } from './replay.js';

// Test A/B de l'onboarding (26/11/2026, src/ab.js) : à la première arrivée sur l'inscription, un visiteur sur deux part
// sur l'onboarding /plan (bras B), qui demande le compte au milieu. Une personne déjà connectée reste ici (la page
// l'emmène dans l'app). Le bras tiré reste le même aux visites suivantes.
arrivee(); // admin › Détail › Provenance : avant le tirage, l'origine de la première page vue
if (!signedIn() && armFor() === 'B') {
  window.location.replace($p('/plan') + window.location.search);
} else {
  import('./pages/Inscription.js').then((m) => mountAuthPage(m.default));
}
// Les replays de PostHog (src/replay.js), après le chargement de la page.
demarrerReplay();
