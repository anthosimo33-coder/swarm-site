// La mesure de l'usage de l'app (admin › Détail › Activation, maquette validée le 04/12/2026 ; convex/mesure.ts).
//
// Chaque action utile part au serveur, comptée sur le compte connecté : la fiche d'une app ouverte, une vidéo, une
// recherche, une copie de site, un suivi, une alerte créée ; et, sans abonnement, le verrou de l'aperçu touché. Plus une
// « session » par chargement de l'app, pour savoir qui revient. Rien ne part d'un navigateur piloté (tests).
import { visitorId } from '../ab.js';

let send = null;

/** Branche l'envoi (src/app/main.js) : client Convex et fonction `mesure.action`. */
export function connectMesure(client, ref) {
  send = (e, p) => client.mutation(ref, { e, ...(p ? { p } : {}), v: visitorId() }).catch(() => {});
}

/** Une action de l'app. `p` : au plus 4 propriétés simples (convex/mesureMath.ts, cleanProps). */
export function act(e, p) {
  try {
    if (!send || navigator.webdriver) return;
  } catch {
    return;
  }
  send(e, p);
}

/** L'action d'un écran de l'app, d'après sa route (src/app/routes.js) ; null pour un écran de liste. */
export function actionOfRoute(routePath, params) {
  if (routePath === '/app/apps/:slug') return ['app', { slug: params.slug }];
  if (routePath === '/app/videos/:id') return ['video', { id: params.id }];
  if (routePath === '/app/formats/:id') return ['format', { id: params.id }];
  if (routePath === '/app/createurs/:handle') return ['createur', { handle: params.handle }];
  return null;
}

/** Le verrou d'un écran fermé sans abonnement, d'après son adresse. */
export function verrouOf(pathname) {
  const m = /^\/app\/([a-z]+)/.exec(pathname);
  const part = m ? m[1] : '';
  if (part === 'apps') return 'app';
  if (['formats', 'createurs', 'alertes', 'dossiers'].includes(part)) return part;
  return 'autre';
}

/**
 * Ce qu'un enregistrement ajoute (src/app/main.js, save) : un suivi (apps, créateurs, formats) ou une alerte. Rend
 * [action, propriétés] ou null (rien d'ajouté : un retrait, une lecture, un dossier). Fonction pure (banc).
 */
export function actionOfSave(key, prev, next) {
  if (key === 'follows' && next && typeof next === 'object') {
    for (const list of ['apps', 'creators', 'formats']) {
      const before = new Set(prev && Array.isArray(prev[list]) ? prev[list] : []);
      const added = (Array.isArray(next[list]) ? next[list] : []).find((x) => !before.has(x));
      if (added !== undefined) return ['suivi', { quoi: list, id: String(added).slice(0, 80) }];
    }
    return null;
  }
  if (key === 'alertRules' && Array.isArray(next)) {
    return next.length > (Array.isArray(prev) ? prev.length : 0) ? ['alerte', null] : null;
  }
  return null;
}

// La recherche (Palette, MPalette) annonce chaque fiche qu'on y ouvre (src/app/recent.js) : ce qui a été tapé part avec.
if (typeof window !== 'undefined') {
  window.addEventListener('kopycat:opened', (e) => {
    const d = e.detail || {};
    let q = '';
    try {
      const input = [...document.querySelectorAll('input[type="search"]')].find((x) => x.value);
      q = input ? input.value.trim().slice(0, 40) : '';
    } catch { /* pas de champ : la recherche part sans son texte */ }
    act('recherche', { kind: String(d.kind || ''), id: String(d.id || '').slice(0, 80), ...(q ? { q } : {}) });
  });
}
