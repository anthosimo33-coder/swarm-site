import Connexion from './pages/Connexion.js';
import { mountAuthPage } from './auth.js';
import { arrivee } from './ab.js';
import './styles/ds/tokens.css';
import './styles/ds/bundle.css';
import './styles/cx.css';
import { demarrerReplay } from './replay.js';

arrivee(); // admin › Détail › Provenance
mountAuthPage(Connexion);
// Les replays de PostHog (src/replay.js), après le chargement de la page.
demarrerReplay();
