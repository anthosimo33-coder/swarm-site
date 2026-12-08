// Le geste retour sur /plan (08/12/2026). Les replays PostHog du 08/12 montrent des personnes qui, au milieu du quiz,
// font le geste retour du téléphone : les écrans ne passant pas par l'historique, elles sortaient du quiz (vers l'accueil,
// ou TikTok et Instagram, d'où vient le trafic).
//
// Chaque écran du quiz a donc son entrée d'historique, à la même adresse : { kopycatPlan: { e, c, n } }, où `e` est l'écran
// (la clé que donne la page, ex. « niche:r » = la question niche, réponse donnée ; « paywall#plan » = la fiche « Ton plan »
// ouverte), `c` la feuille de la page hôte ouverte par-dessus (le paiement intégré, « caisse ») et `n` le rang de l'entrée
// depuis l'arrivée sur /plan (0).
// - Avancer (un appui) ajoute une entrée. Un passage automatique qui ne doit pas laisser d'écran derrière lui (le calcul ;
//   l'inscription, une fois le compte créé) remplace l'entrée courante : la flèche du haut saute aussi ces écrans.
// - Le geste retour (popstate) remet l'écran de l'entrée d'arrivée : il ne recule pas « d'un cran », il montre l'écran
//   enregistré, ce qui tient aussi après un rechargement (l'entrée revient avec la page) et pour un saut de plusieurs crans.
// - La flèche du haut, la croix d'une fiche et « Modifier » (l'adresse du code) reculent par l'historique, comme le geste :
//   les deux restent alignés. Sur l'entrée d'arrivée (n = 0), il n'y a rien derrière : la page recule seule et remplace
//   l'entrée ; le geste, lui, sort de /plan.
// - Une progression reprise (retour de Google, nouvelle visite) part de son écran : aucune entrée n'est fabriquée derrière,
//   Chrome et Safari ignorant au geste retour les entrées ajoutées sans geste de la personne. Un rechargement garde les
//   entrées déjà là (l'état de l'entrée courante dit son rang) : rien n'est empilé en double.
// Aucun $pageview de plus : l'adresse ne change pas (src/replay.js, capture_pageview « history_change » suit le chemin).

const CLE = 'kopycatPlan';

/** L'entrée de /plan portée par un état d'historique, ou null (une entrée d'une autre page, ou d'avant ce module). */
export function lireEntree(state) {
  const t = state && typeof state === 'object' ? state[CLE] : null;
  if (!t || typeof t !== 'object' || typeof t.e !== 'string' || !Number.isInteger(t.n) || t.n < 0) return null;
  return { e: t.e, c: typeof t.c === 'string' ? t.c : '', n: t.n };
}

/**
 * Le pilote d'historique de /plan, un par page chargée (src/main-plan.js). La page du quiz s'y branche :
 *   monter(page) / demonter(page), page = { cle(), montrer(cle), passe(cle, sens) } ;
 *   ecran(cle, remplace) à chaque rendu ; retour() pour la flèche (vrai : l'historique recule, popstate suivra ; faux :
 *   rien derrière, à la page de reculer seule).
 * La page hôte y branche sa feuille : ouvrir(nom, fermer) l'empile, et le geste retour appelle fermer() ; quand la
 * feuille se ferme d'elle-même, la page hôte appelle fermer() du pilote (qui n'appelle pas le sien).
 */
export function creerRetour(win) {
  const H = win.history;
  let n = 0; // le rang de l'entrée courante
  let e = ''; // l'écran qu'elle porte
  let c = ''; // la feuille de la page hôte qu'elle porte
  let page = null;
  let couche = null; // { nom, fermer } : la feuille de la page hôte ouverte

  const ecrire = (mode) => {
    const st = H.state && typeof H.state === 'object' ? H.state : {};
    try {
      H[mode]({ ...st, [CLE]: { e, c, n } }, '');
    } catch { /* historique refusé (navigateur intégré capricieux) : le quiz marche comme avant */ }
  };

  win.addEventListener('popstate', (ev) => {
    const t = lireEntree(ev.state);
    if (!t) return;
    const sens = t.n < n ? -1 : t.n > n ? 1 : 0;
    n = t.n;
    e = t.e;
    c = t.c;
    // La feuille de la page hôte se ferme quand on quitte son entrée.
    if (couche && couche.nom !== c) {
      const f = couche.fermer;
      couche = null;
      f();
    }
    // En avant sur une feuille déjà fermée : on ne rouvre pas un paiement, on reste où l'on était.
    if (c && !couche) {
      if (sens > 0) { H.back(); return; }
      c = '';
      ecrire('replaceState');
    }
    if (!page) return;
    // Un écran que la flèche saute (le calcul en arrière, l'inscription une fois connecté) : on passe à l'entrée d'avant.
    if (sens < 0 && page.passe(e, sens)) { H.back(); return; }
    if (e !== page.cle()) page.montrer(e);
  });

  return {
    monter(p) {
      page = p;
      const t = lireEntree(H.state);
      const ici = p.cle();
      if (!t) {
        // Arrivée sur /plan (ou reprise d'une progression gardée) : l'entrée d'arrivée, rien derrière.
        n = 0; e = ici; c = '';
        ecrire('replaceState');
        return;
      }
      // Rechargement, retour depuis une autre page, ou rotation de l'écran (l'autre version de la page) : l'entrée est
      // déjà là, avec son rang ; son écran fait foi.
      n = t.n; e = t.e; c = t.c;
      if (c && !(couche && couche.nom === c)) { c = couche ? couche.nom : ''; ecrire('replaceState'); }
      if (e !== ici) p.montrer(e);
    },
    demonter(p) {
      if (page === p) page = null;
    },
    // La page hôte ramène la progression à un autre écran (sans compte : l'inscription, src/main-plan.js) : l'entrée
    // courante le porte désormais, sinon la page qui (re)monte serait remise sur l'écran d'avant (« son écran fait foi »).
    // Sans entrée de /plan (arrivée), rien à réécrire : monter() la créera depuis l'écran de la page.
    reprendre(cle) {
      const t = lireEntree(H.state);
      if (!t) return;
      n = t.n; e = cle; c = ''; couche = null;
      ecrire('replaceState');
    },
    ecran(cle, remplace) {
      if (cle === e) return;
      e = cle;
      if (!remplace) { n += 1; c = couche ? couche.nom : ''; }
      ecrire(remplace ? 'replaceState' : 'pushState');
    },
    retour() {
      if (n <= 0) return false;
      H.back();
      return true;
    },
    ouvrir(nom, fermer) {
      if (couche && couche.nom === nom) { couche.fermer = fermer; return; }
      couche = { nom, fermer };
      c = nom;
      n += 1;
      ecrire('pushState');
    },
    // La feuille se ferme d'elle-même (sa croix, Échap) : la page hôte la retire aussitôt, son entrée s'en va.
    fermer() {
      if (!couche) return;
      const surSonEntree = n > 0 && c === couche.nom;
      couche = null;
      if (surSonEntree) H.back();
      else { c = ''; ecrire('replaceState'); }
    },
  };
}
