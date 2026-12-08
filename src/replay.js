// Les replays de PostHog (04/12/2026, sans bandeau de consentement : choix du fondateur).
//
// Ce que la page enregistre : l'écran tel que la personne le voit (rrweb), pour le revoir dans PostHog › Replay. Rien de
// plus : ni clics automatiques ni sondages. Seul l'événement $pageview part (il sert à retrouver un replay par adresse).
// Les événements du test A/B et de la mesure partent toujours par Convex (src/ab.js).
//
// Pour rester au plus près de « pas de traceur » :
// - persistance « memory » : aucun cookie, rien dans le stockage local ni de session. Un replay = un chargement de page ;
//   ils se recollent par personne, car l'identifiant PostHog est celui de la mesure (`kc.visiteur`, src/ab.js), rattaché
//   au compte à l'inscription (convex/ab.ts).
// - tous les champs masqués (maskAllInputs) ; dans le texte de la page, toute adresse e-mail et le nom du compte
//   connecté sont remplacés par des points (`masquer`, appelé par l'app et /plan dès qu'ils connaissent le compte).
// - aucun script externe (CSP script-src 'self') : l'enregistreur est dans le bundle, chargé après la page.
// - Do Not Track respecté ; rien sur l'admin ni sur un navigateur piloté (tests).
//
// L'interrupteur : VITE_POSTHOG_KEY (clé publique phc_ du projet PostHog EU, .env.production). Sans elle, rien ne part.
// Côté PostHog, « Session replay » doit être allumé dans les réglages du projet.

import { visitorId } from './ab.js';

const ENV = import.meta.env || {}; // hors de Vite (tests) : vide
export const POSTHOG_HOST = 'https://eu.i.posthog.com';

const EMAIL = /[^\s@<>()[\]",;:]+@[^\s@<>()[\]",;:]+\.[a-z]{2,}/gi;
const caches = new Set();

/** Ajoute des textes à masquer dans les replays (nom, prénom, e-mail du compte). Ignore les vides et les trop courts.
 *  D'une adresse, le début aussi : un compte créé par code n'a pas de nom, et Réglages comme le menu du compte
 *  affichent alors `email.split('@')[0]` (vu en clair dans deux replays le 08/12/2026). */
export function masquer(...textes) {
  for (const t of textes) {
    if (typeof t !== 'string') continue;
    const s = t.trim();
    const local = s.includes('@') ? s.slice(0, s.indexOf('@')) : '';
    for (const part of [s, local, ...s.split(/\s+/)]) if (part.length >= 2) caches.add(part);
  }
}

const points = (s) => '•'.repeat(Math.min(s.length, 12));
const echappe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Le texte tel qu'il part dans le replay (testé par scripts/replay.test.mjs) : e-mails et textes masqués en points. */
export function masqueTexte(text) {
  if (typeof text !== 'string' || !text) return text;
  let out = text.replace(EMAIL, points);
  // Les plus longs d'abord (« Marie Dupont » avant « Marie »), en mots entiers : « Jo » ne touche pas « Journal ».
  for (const c of [...caches].sort((a, b) => b.length - a.length)) {
    if (out.toLowerCase().includes(c.toLowerCase())) out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${echappe(c)}(?![\\p{L}\\p{N}])`, 'giu'), points);
  }
  return out;
}

/** La configuration de PostHog (testée par scripts/replay.test.mjs). */
export function replayConfig(distinctID) {
  return {
    api_host: POSTHOG_HOST,
    ui_host: 'https://eu.posthog.com',
    persistence: 'memory',
    bootstrap: { distinctID },
    person_profiles: 'identified_only',
    autocapture: false,
    capture_pageview: 'history_change', // un $pageview par écran, y compris dans l'app
    capture_pageleave: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    capture_heatmaps: false,
    disable_surveys: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    respect_dnt: true,
    disable_session_recording: false,
    enable_recording_console_log: false, // le projet l'allume ; la console peut contenir des erreurs avec des données
    session_recording: {
      maskAllInputs: true,
      // Tout le texte passe par masqueTexte, qui ne change que les e-mails et les textes de `masquer`.
      maskTextSelector: '*',
      maskTextFn: masqueTexte,
    },
  };
}

/** Faut-il enregistrer cette page ? Pas sans clé, pas sur l'admin, pas pour un navigateur piloté ni avec Do Not Track. */
export function doitEnregistrer({ key, path, webdriver, dnt }) {
  if (!/^phc_[A-Za-z0-9]{20,}$/.test(key || '')) return false;
  if (/^\/admin(\/|\.html|$)/.test(path || '')) return false;
  if (webdriver === true) return false;
  if (dnt === '1' || dnt === 'yes') return false;
  return true;
}

let ph = null;
let compte = null;

/** Rattache les replays au compte (l'app, /plan) : utile quand la personne se connecte sur un autre appareil. */
export function identifier(userId) {
  if (typeof userId !== 'string' || !userId) return;
  compte = userId;
  if (ph) ph.identify(userId);
}

/** Démarre l'enregistrement, une fois la page chargée et au repos (le premier affichage n'attend rien). */
export function demarrerReplay() {
  try {
    if (!doitEnregistrer({ key: ENV.VITE_POSTHOG_KEY, path: location.pathname, webdriver: navigator.webdriver, dnt: navigator.doNotTrack || window.doNotTrack })) return;
  } catch {
    return;
  }
  const go = async () => {
    try {
      // L'enregistreur d'abord : il s'inscrit dans window.__PosthogExtensions__, que PostHog lit au démarrage du replay.
      // Les deux morceaux (~215 ko compressés) ne se chargent qu'une fois la page affichée et au repos. La version
      // « slim » de PostHog ne pèse pas moins : son paquet d'extensions est d'un seul bloc (essayé le 04/12).
      await import('posthog-js/dist/posthog-recorder');
      const { posthog } = await import('posthog-js/dist/module.no-external');
      posthog.init(ENV.VITE_POSTHOG_KEY, replayConfig(visitorId()));
      ph = posthog;
      if (compte) ph.identify(compte);
    } catch { /* PostHog injoignable ou bloqué : la page vit sans */ }
  };
  const idle = () => (window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 1500));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
