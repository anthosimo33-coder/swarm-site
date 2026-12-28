// Le paiement intégré (08/12/2026, maquettes Pay-01…12 et PayD-01…09 du canevas « Kopycat — bras A et B revus ») :
// « Lancer mon idée » ouvre le paiement sur kopycat.io, en feuille sur téléphone et en fenêtre sur ordinateur, par-dessus
// l'écran en cours. Avant, la personne partait sur la page Whop : e-mail, carte, nom et adresse à retaper, en anglais,
// sans la garantie (19 clics sur payer, 0 tentative de paiement vue chez Whop, diagnostic du 08/12).
//
// Le formulaire est celui de Whop, monté dans la page : Whop Elements, l'élément Checkout (doc lue le 08/12/2026,
// @whop/elements 1.10.0, https://docs.whop.com/elements/latest/checkout/overview). Il est créé depuis la configuration
// Whop (ch_…) que le serveur prépare (convex/whop.ts, checkout) : le tarif du bras de prix et `kopycat_user` en metadata,
// exactement comme le lien de la page Whop, qui reste le repli. L'accès vient toujours du webhook, jamais de cette page.
// Ce que Whop ne permet pas (doc du 08/12) : cacher son bouton Payer ou son récapitulatif. D'où la garantie juste
// au-dessus du formulaire, et non entre la carte et le bouton.
//
// Ce que la feuille mesure (événement « caisse », convex/abMath.ts, MESURE_EVENTS) : ouvert, pret (formulaire affiché),
// garantie (lue), termine (payé), ferme (fermée sans payer, et à quelle étape), repli (envoyé sur la page Whop) et erreur.
import { h } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { $T, $lang, $p } from './runtime.js';

/** Le script de Whop Elements (doc du 08/12/2026). Autorisé par la politique de sécurité du site (vercel.json). */
export const WHOP_ELEMENTS_JS = 'https://cdn.whop.com/elements/amber/elements.js';
/** Au-delà, le formulaire qui ne s'est pas affiché laisse la place à la page Whop. */
const DELAI_MS = 20000;

let chargement = null;
/** Charge le script de Whop une fois pour toutes ; rend window.WhopElements. */
export function chargerWhop(delaiMs = 15000) {
  if (typeof window === 'undefined') return Promise.reject(new Error('pas de fenêtre'));
  if (window.WhopElements) return Promise.resolve(window.WhopElements);
  if (chargement) return chargement;
  chargement = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    const rate = (e) => { clearTimeout(t); chargement = null; s.remove(); reject(e); };
    const t = setTimeout(() => rate(new Error('script Whop trop lent')), delaiMs);
    s.src = WHOP_ELEMENTS_JS;
    s.async = true;
    s.setAttribute('data-whop-elements', '');
    s.onload = () => { clearTimeout(t); if (window.WhopElements) resolve(window.WhopElements); else rate(new Error('WhopElements absent')); };
    s.onerror = () => rate(new Error('script Whop refusé'));
    document.head.appendChild(s);
  });
  return chargement;
}

let instance = null;
const elements = (WhopElements) => instance || (instance = WhopElements());

/**
 * À l'affichage d'un paywall : le script de Whop arrive avant le clic, et son instance est créée (ses deux cadres de
 * service se chargent). Sans erreur si rien ne charge. Le formulaire, lui, ne se monte qu'au clic : Whop ne prend
 * l'e-mail de l'acheteur qu'au montage (essai du 08/12/2026 : `update` ne le change pas) et, quand cet e-mail a un
 * compte Whop, lui envoie aussitôt un code de connexion. Monté d'avance, il en enverrait un à chaque paywall affiché.
 */
export function prechargerPaiement() {
  chargerWhop().then((W) => { elements(W); }, () => { /* le clic réessaiera, puis la page Whop */ });
}

/** Une préparation gardée sert au clic pendant 10 min (le serveur resert le même lien 1 h, convex/whop.ts). */
const PREPARATION_MS = 10 * 60 * 1000;
const preparations = new Map();
/**
 * La préparation du serveur (convex/whop.ts, checkout) pour une clé (compte, formule, devise) : lancée à l'affichage du
 * paywall, reprise au clic. Mesuré le 08/12/2026 : 6,6 s entre le clic et le formulaire sur téléphone, quand le serveur,
 * le script et le formulaire partaient l'un après l'autre au clic. Une préparation ratée n'est pas gardée : le clic la
 * relance, et c'est lui qui montre l'erreur.
 */
export function preparer(cle, lancer) {
  const deja = preparations.get(cle);
  if (deja && Date.now() - deja.a < PREPARATION_MS) return deja.promesse;
  const entree = { a: Date.now(), promesse: lancer() };
  preparations.set(cle, entree);
  entree.promesse.catch(() => { if (preparations.get(cle) === entree) preparations.delete(cle); });
  return entree.promesse;
}

/** Le thème du formulaire Whop : sombre, accent bleu, comme le paywall D. */
const APPARENCE = {
  theme: { appearance: 'dark', accentColor: 'blue', grayColor: 'slate' },
  variables: { '--radius': '12px' },
  classes: {
    'whop-Checkout': { background: 'transparent', padding: '0' },
    'whop-CheckoutLayout': { padding: '0', gap: '12px' },
    'whop-CheckoutCollection': { background: 'transparent', padding: '0' },
    // Le prix est déjà en tête de la feuille : le récapitulatif de Whop le répéterait.
    'whop-CheckoutSummary': { display: 'none' },
    'whop-CheckoutDetails': { display: 'none' },
    // Moins à faire défiler avant « Payer » (08/12/2026) : l'achat au nom d'une entreprise (case et numéro de TVA), les
    // intitulés « E-mail » et « Informations de la carte » (l'adresse du compte et les cases de la carte se lisent
    // seules). Le champ e-mail reste : c'est sous lui que Whop propose la connexion à un compte Whop.
    'whop-CheckoutCompanyPurchase': { display: 'none' },
    'whop-EmailLabel': { display: 'none' },
    'whop-CardLabel': { display: 'none' },
    // Le bloc carte et les champs prennent le bleu nuit de la feuille, pas le gris de Whop.
    'whop-PaymentMethods': { background: 'transparent' },
    'whop-PaymentMethod': { background: '#111B31', borderColor: 'rgba(255,255,255,0.10)' },
    'whop-PaymentMethodSelected': { background: '#111B31', borderColor: 'rgba(255,255,255,0.14)' },
    'whop-PaymentMethodSeparated': { background: '#111B31', borderColor: 'rgba(255,255,255,0.10)' },
    'whop-PaymentMethodRow': { background: 'transparent' },
    'whop-PaymentMethodRowSelected': { background: 'transparent' },
    'whop-PaymentDetailRegion': { background: 'transparent' },
    'whop-EmailInput': { background: '#0A1222', borderColor: 'rgba(255,255,255,0.12)' },
    'whop-CardFieldInput': { background: '#0A1222', borderColor: 'rgba(255,255,255,0.12)' },
    'whop-AddressGroup': { background: '#0A1222', borderColor: 'rgba(255,255,255,0.12)' },
    'whop-AddressFieldInput': { background: '#0A1222' },
    'whop-AddressFieldSelect': { background: '#0A1222' },
    'whop-CheckoutPayButton': { background: '#3D85F0', color: '#FFFFFF', borderRadius: '16px', minHeight: '56px', fontSize: '18px', fontWeight: '600' },
  },
};

/** Un prix écrit à la française sur le site français, à l'anglaise sur le site anglais. */
export function prixTexte(montant, devise) {
  try {
    return new Intl.NumberFormat($lang() === 'en' ? 'en-US' : 'fr-FR', { style: 'currency', currency: (devise || 'eur').toUpperCase() }).format(montant);
  } catch {
    return String(montant);
  }
}

const svg = (w, children, extra = {}) => h('svg', { width: w, height: w, viewBox: '0 0 24 24', 'aria-hidden': 'true', ...extra }, children);
const BOUCLIER = svg(18, [
  h('path', { d: 'M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6z', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linejoin': 'round' }),
  h('path', { d: 'M8.8 12.2l2.2 2.2 4.3-4.4', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
]);
const CHEVRON = (ouvert) => svg(14, h('path', { d: ouvert ? 'M6 15l6-6 6 6' : 'M9 6l6 6-6 6', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), { class: 'pay-chev' });
const CROIX = svg(16, h('path', { d: 'M6 6l12 12M18 6L6 18', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round' }));
const FLECHE = svg(18, h('path', { d: 'M5 12h14M13 6l6 6-6 6', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
const COCHE = svg(26, h('path', { d: 'M5 12.5l4.5 4.5L19 7.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

/**
 * La feuille de paiement. Props :
 * - formule : 'mensuel' ou 'vie' (le plan à vie, 09/12/2026 ; 'annuel' : une page d'avant) ; mobile : feuille (téléphone) ou fenêtre (ordinateur) ;
 * - email : celui du compte, prérempli et verrouillé dans le formulaire Whop ;
 * - prepare() : la promesse du serveur (convex/whop.ts, checkout) → { url, conf, price, currency, days, once }, souvent déjà
 *   lancée à l'affichage du paywall (preparer) ;
 * - onClose(), onDejaPro() (le serveur refuse : compte déjà Pro), onPaye(completion) ;
 * - mesurer(etape, props) : l'événement « caisse » ;
 * - fermeture (facultatif) : une réf que la feuille remplit avec sa fermeture, le temps qu'elle est ouverte. Sur /plan,
 *   le geste retour du téléphone ferme la feuille par là, comme sa croix (même mesure « ferme »).
 */
export function Paiement(p) {
  const [etat, setEtat] = useState('charge'); // charge, pret, repli, erreur, paye
  const [info, setInfo] = useState(null);
  const [garantie, setGarantie] = useState(false);
  const [essai, setEssai] = useState(0);
  const zone = useRef(null);
  const boite = useRef(null);
  const t0 = useRef(Date.now());
  const etatRef = useRef('charge');
  const infoRef = useRef(null);
  const props = useRef(p);
  props.current = p;
  const mesure = (etape, extra = {}) => {
    const m = props.current.mesurer;
    if (m) m(etape, { formule: props.current.formule, ms: Date.now() - t0.current, ...extra });
  };
  const passe = (e) => { etatRef.current = e; setEtat(e); };
  const fermer = () => {
    if (etatRef.current === 'paye') return;
    mesure('ferme', { apres: etatRef.current });
    props.current.onClose();
  };

  useEffect(() => {
    mesure('ouvert');
    const onKey = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', onKey);
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (boite.current) boite.current.focus({ preventScroll: true });
    if (props.current.fermeture) props.current.fermeture.current = fermer;
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = avant;
      if (props.current.fermeture) props.current.fermeture.current = null;
    };
  }, []);

  useEffect(() => {
    let fini = false;
    let poignee = null;
    passe('charge');
    const delai = setTimeout(() => {
      if (fini || etatRef.current !== 'charge') return;
      mesure(infoRef.current ? 'repli' : 'erreur', { raison: 'delai' });
      passe(infoRef.current ? 'repli' : 'erreur');
    }, DELAI_MS);
    const repli = (raison) => { if (fini) return; mesure('repli', { raison: String(raison || 'erreur').slice(0, 40) }); passe('repli'); };
    props.current.prepare().then((r) => {
      if (fini) return;
      infoRef.current = r;
      setInfo(r);
      // En développement seulement (paiement-essai.html) : un tarif monté sans configuration, pour voir le formulaire.
      const cible = r && r.conf ? { checkoutConfiguration: r.conf } : import.meta.env.DEV && r && r.essaiPlan ? { plan: r.essaiPlan } : null;
      if (!cible) { repli('sans_conf'); return; }
      chargerWhop().then((WhopElements) => {
        if (fini) return;
        poignee = elements(WhopElements).checkout.create({
          ...cible,
          appearance: APPARENCE,
          locale: $lang(),
          onComplete: (c) => {
            if (fini || !c || c.result !== 'payment') return;
            mesure('termine');
            passe('paye');
            if (props.current.onPaye) props.current.onPaye(c);
          },
        });
        const el = poignee.create('checkout', {
          buyerEmail: props.current.email || '',
          lockBuyerEmail: !!props.current.email,
          onReady: () => { if (!fini && etatRef.current === 'charge') { mesure('pret'); passe('pret'); } },
          onError: (e) => repli((e && e.code) || 'element'),
        });
        el.mount(zone.current);
      }, () => repli('script'));
    }, (e) => {
      if (fini) return;
      const code = e && e.data && e.data.code;
      if (code === 'DEJA_ABONNE') { props.current.onDejaPro(); return; }
      if (code === 'VENTES_FERMEES') { mesure('erreur', { raison: code }); passe('clos'); return; }
      mesure('erreur', { raison: String(code || 'serveur').slice(0, 40) });
      passe('erreur');
    });
    return () => {
      fini = true;
      clearTimeout(delai);
      try { if (poignee) poignee.destroy(); } catch { /* déjà détruit */ }
    };
  }, [essai]);

  // Le plan à vie (09/12/2026) : payé une fois. Le tarif rendu par le serveur fait foi (`once`), la formule sert d'ici là.
  const vie = info ? info.once === true : p.formule === 'vie';
  const annuel = !vie && (info ? info.days >= 360 : p.formule === 'annuel');
  const titre = vie ? $T('Kopycat Pro, à vie', 'Kopycat Pro, lifetime') : annuel ? $T('Kopycat Pro, annuel', 'Kopycat Pro, yearly') : $T('Kopycat Pro, mensuel', 'Kopycat Pro, monthly');
  const suite = vie ? $T('payés une seule fois', 'paid once') : annuel ? $T('aujourd’hui, pour 12 mois', 'today, for 12 months') : $T('aujourd’hui, puis chaque mois', 'today, then every month');
  const enTete = h('div', { class: 'pay-hd' },
    h('div', { class: 'pay-hd-t' },
      h('p', { class: 'pay-nom', id: 'pay-titre' }, titre),
      etat === 'clos' ? null : h('p', { class: 'pay-prix' },
        info ? h('strong', null, prixTexte(info.price, info.currency)) : h('span', { class: 'pay-sk pay-sk-prix', 'aria-hidden': 'true' }),
        h('span', null, suite))),
    h('button', { type: 'button', class: 'pay-x', 'aria-label': $T('Fermer', 'Close'), onClick: fermer, disabled: etat === 'paye' }, CROIX));
  const garantieBloc = h('div', { class: 'pay-gar' + (garantie ? ' is-open' : '') },
    h('button', { type: 'button', class: 'pay-gar-b', 'aria-expanded': garantie ? 'true' : 'false', 'aria-controls': 'pay-gar-txt',
      onClick: () => { if (!garantie) mesure('garantie'); setGarantie(!garantie); } },
      h('span', { class: 'pay-gar-i' }, BOUCLIER),
      h('span', { class: 'pay-gar-l' },
        $T('Tu n’as fait aucune vente au bout de 30 jours ? ', 'No sales after 30 days? '),
        h('b', null, $T('Nous te remboursons et t’envoyons 100 €', 'We refund you and send you $100'))),
      CHEVRON(garantie)),
    garantie ? h('div', { class: 'pay-gar-txt', id: 'pay-gar-txt' },
      h('p', null, $T('Poste au moins 2 vidéos par jour pendant 30 jours. Si aucun client n’a payé ce que tu as lancé, envoie-nous tes liens : on les vérifie, puis on te rembourse tout, même le plan à vie, et on te vire 100 € en plus sous 14 jours.',
        'Post at least 2 videos a day for 30 days. If no customer has paid for what you launched, send us your links: we check them, then refund everything, even the lifetime plan, and send you $100 on top within 14 days.')),
      h('a', { href: $p('/cgv#garantie'), target: '_blank', rel: 'noopener' }, $T('Conditions complètes dans les CGV', 'Full terms in the Terms of Sale'))) : null);

  let corps;
  if (etat === 'repli') {
    corps = h('div', { class: 'pay-repli' },
      h('p', { class: 'pay-repli-t' }, $T('Le paiement ne s’ouvre pas ici.', 'Checkout won’t open here.')),
      h('p', null, $T('Ouvre-le sur la page de Whop : même formule, même garantie.', 'Open it on Whop’s page: same plan, same guarantee.')),
      info && info.url ? h('a', { class: 'pay-cta', href: info.url, onClick: () => mesure('repli', { raison: 'clic' }) }, $T('Payer sur la page Whop', 'Pay on Whop'), FLECHE) : null);
  } else if (etat === 'clos') {
    corps = h('div', { class: 'pay-repli', role: 'alert' },
      h('p', { class: 'pay-repli-t' }, $T('Kopycat n’accepte plus de nouveaux abonnés.', 'Kopycat is no longer taking new subscribers.')));
  } else if (etat === 'erreur') {
    corps = h('div', { class: 'pay-repli', role: 'alert' },
      h('p', { class: 'pay-repli-t' }, $T('Le paiement n’a pas pu s’ouvrir.', 'Checkout couldn’t open.')),
      h('p', null, $T('Vérifie ta connexion, puis réessaie.', 'Check your connection, then try again.')),
      h('button', { type: 'button', class: 'pay-cta', onClick: () => { t0.current = Date.now(); setEssai((n) => n + 1); } }, $T('Réessayer', 'Try again')));
  } else {
    corps = h('div', { class: 'pay-whop' + (etat === 'charge' ? ' is-charge' : ''), 'aria-busy': etat === 'charge' ? 'true' : 'false' },
      h('div', { class: 'pay-zone', ref: zone }),
      etat === 'charge' ? h('div', { class: 'pay-sq', 'aria-hidden': 'true' },
        h('span', { class: 'pay-sk pay-sk-wallet' }), h('span', { class: 'pay-sk' }), h('span', { class: 'pay-sk' }),
        h('span', { class: 'pay-sk-row' }, h('span', { class: 'pay-sk' }), h('span', { class: 'pay-sk' })), h('span', { class: 'pay-sk pay-sk-btn' })) : null,
      etat === 'paye' ? h('div', { class: 'pay-ok', role: 'status' },
        h('span', { class: 'pay-ok-i' }, COCHE),
        h('p', null, $T('Paiement reçu. On ouvre ton accès…', 'Payment received. Unlocking your access…'))) : null);
  }

  return h('div', { class: 'pay-ov' + (p.mobile ? ' is-m' : ' is-d'), onClick: (e) => { if (e.target === e.currentTarget) fermer(); } },
    h('div', { class: p.mobile ? 'pay-sh' : 'pay-md', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pay-titre', tabIndex: -1, ref: boite },
      p.mobile ? h('span', { class: 'pay-grab', 'aria-hidden': 'true' }) : null,
      enTete,
      etat === 'clos' ? null : garantieBloc,
      corps));
}
