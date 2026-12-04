import Connexion from './pages/Connexion.js';
import { mountAuthPage } from './auth.js';
import { arrivee } from './ab.js';
import './styles/ds/tokens.css';
import './styles/ds/bundle.css';
import './styles/cx.css';

arrivee(); // admin › Détail › Provenance
mountAuthPage(Connexion);
