// Les replays de PostHog (src/replay.js, 04/12/2026) : ce qui part, ce qui est masqué, où ça tourne.
//   node scripts/replay.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { checker, load, root } from './test-kit.mjs';

const { ok, end } = checker();
const R = await load(path.join(root, 'src/replay.js'));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// ─── Le masquage du texte ───
{
  const t = R.masqueTexte;
  ok(!/@/.test(t('Écris à marie.dupont@gmail.com pour la suite')), `une adresse e-mail dans le texte est masquée (${t('Écris à marie.dupont@gmail.com pour la suite')})`);
  ok(t('Débloque ton plan.') === 'Débloque ton plan.', 'un texte sans donnée personnelle passe tel quel');
  ok(t('') === '' && t(null) === null, 'texte vide ou absent : inchangé');
  R.masquer('Marie Dupont', 'marie.dupont@gmail.com', null, undefined, 'J');
  ok(!/Marie|Dupont/.test(t('Bonjour Marie Dupont')), `le nom du compte est masqué (${t('Bonjour Marie Dupont')})`);
  ok(!/Marie/i.test(t('Débloque ton plan, Marie.')) && t('Débloque ton plan, Marie.').startsWith('Débloque ton plan, '), `le prénom seul aussi, le reste de la phrase reste (${t('Débloque ton plan, Marie.')})`);
  ok(!/marie/i.test(t('MARIE')), 'sans tenir compte de la casse');
  ok(t('Mariette et Dupontel') === 'Mariette et Dupontel', `en mots entiers : « Marie » ne touche pas « Mariette » (${t('Mariette et Dupontel')})`);
  ok(t('Journal J+3') === 'Journal J+3', 'un texte d\'un caractère n\'est jamais masqué (« J » de J+3)');
  R.masquer('Jo');
  ok(t('Journal de Jo') === 'Journal de ••', `« Jo » masqué, « Journal » intact (${t('Journal de Jo')})`);
  // Un compte créé par code n'a pas de nom : Réglages et le menu du compte affichent le début de l'adresse
  // (`email.split('@')[0]`), vu en clair dans deux replays le 08/12.
  R.masquer(undefined, 'lea.martin42@exemple.fr');
  ok(!/lea\.martin42/i.test(t('lea.martin42')) && !/lea\.martin42/i.test(t('Compte de lea.martin42, Pro')), `le début de l'adresse, affiché seul, est masqué (${t('Compte de lea.martin42, Pro')})`);
  ok(t('Compte de lea, Pro') === 'Compte de lea, Pro', `en mots entiers : seul l'identifiant entier est masqué (${t('Compte de lea, Pro')})`);
}

// ─── La configuration : rien de stocké, rien d'externe, tous les champs masqués ───
{
  const c = R.replayConfig('3f1b9c2e-1d2a-4c3b-9a8f-0e1d2c3b4a59');
  ok(c.api_host === 'https://eu.i.posthog.com', `PostHog EU (${c.api_host})`);
  ok(c.persistence === 'memory', `aucun cookie ni stockage : persistance en mémoire (${c.persistence})`);
  ok(c.bootstrap && c.bootstrap.distinctID === '3f1b9c2e-1d2a-4c3b-9a8f-0e1d2c3b4a59', 'l\'identifiant PostHog est celui de la mesure (kc.visiteur)');
  ok(c.disable_external_dependency_loading === true, 'aucun script externe (CSP script-src self)');
  ok(c.autocapture === false && c.disable_surveys === true && c.capture_pageleave === false && c.capture_heatmaps === false && c.capture_dead_clicks === false, 'ni clics automatiques, ni sondages, ni cartes de chaleur');
  ok(c.respect_dnt === true, 'Do Not Track respecté');
  ok(c.enable_recording_console_log === false, 'la console n\'est pas enregistrée');
  const s = c.session_recording || {};
  ok(s.maskAllInputs === true, 'tous les champs sont masqués');
  ok(s.maskTextSelector === '*' && s.maskTextFn === R.masqueTexte, 'tout le texte passe par masqueTexte');
}

// ─── Où ça tourne ───
{
  const KEY = 'phc_' + 'a'.repeat(43);
  const d = (o) => R.doitEnregistrer({ key: KEY, path: '/plan', webdriver: false, dnt: null, ...o });
  ok(d({}) === true, 'une page publique, avec la clé : enregistrée');
  ok(d({ key: '' }) === false && d({ key: undefined }) === false && d({ key: 'phx_' + 'a'.repeat(43) }) === false, 'sans clé publique phc_ : rien (et jamais une clé personnelle phx_)');
  ok(d({ path: '/admin' }) === false && d({ path: '/admin.html' }) === false && d({ path: '/admin/x' }) === false, 'jamais l\'admin');
  ok(d({ path: '/administration-des-apps' }) === true, 'seul /admin est exclu, pas ce qui commence par « admin »');
  ok(d({ webdriver: true }) === false, 'jamais un navigateur piloté (tests)');
  ok(d({ dnt: '1' }) === false && d({ dnt: 'yes' }) === false && d({ dnt: '0' }) === true, 'Do Not Track');
}

// ─── Branché partout sauf l'admin ───
{
  const entries = ['src/main-lp.js', 'src/main-tarifs.js', 'src/main-connexion.js', 'src/main-inscription.js', 'src/main-plan.js', 'src/main-simulateur.js', 'src/main-mot-de-passe.js', 'src/main-adresse.js', 'src/app/main.js'];
  const sans = entries.filter((f) => !/demarrerReplay\(\);/.test(read(f)));
  ok(!sans.length, `chaque page publique et l'app démarrent les replays${sans.length ? ` ; manque : ${sans.join(', ')}` : ''}`);
  ok(!/replay/i.test(read('src/main-admin.js')), 'l\'admin ne les charge pas');
  // L'app masque le nom et l'e-mail AVANT de les rendre (toUser tourne dans le rendu, pas dans un effet).
  const app = read('src/app/main.js');
  const toUser = app.slice(app.indexOf('function toUser('), app.indexOf('function App('));
  ok(/masquer\(viewer\.name, email\)/.test(toUser) && toUser.indexOf('masquer(') < toUser.indexOf('return {'), 'l\'app masque le nom et l\'e-mail du compte avant de les afficher');
  ok(/masquer\(viewer\.name, viewer\.email\)/.test(read('src/main-plan.js')), '/plan aussi (« Débloque ton plan, {prénom} »)');
  const env = read('.env.production');
  ok(/^VITE_POSTHOG_KEY=phc_[A-Za-z0-9]{20,}$/m.test(env), 'la clé publique est posée pour le build (.env.production)');
}

end();
