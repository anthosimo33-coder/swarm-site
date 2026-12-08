// Les liens de paiement de l'app (/app/payer/<formule>), et l'achat à reprendre après la connexion (08/12/2026).
//
// Un lien de paiement suivi sans être connecté (bouton des tarifs, favori) mène à la connexion ; l'achat est noté dans
// l'onglet (src/app/main.js, `kopycat.suite`) et reprend une fois le compte connu. Au chargement de l'app, l'effet de
// route remplace l'adresse /app/payer/… par l'accueil et garde la formule dans `pay`, souvent avant que la session ait
// fini de charger : la garde ne trouvait plus l'adresse et ne notait rien. Elle lit donc aussi la formule gardée.
// Sans DOM : testé par scripts/app.test.mjs.

export const PAY = '/app/payer/';

/** L'adresse de paiement à reprendre après la connexion : celle encore affichée, sinon celle de la formule gardée. */
export function achatAReprendre(pathname, pay) {
  if (typeof pathname === 'string' && pathname.startsWith(PAY)) return pathname;
  return pay ? PAY + pay : null;
}
