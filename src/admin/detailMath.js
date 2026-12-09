// Admin › Détail (maquette validée le 04/12/2026) : les calculs, sans DOM ni réseau (testés par scripts/mesure.test.mjs).
// Les lignes brutes viennent de convex/mesure.ts (detail, personne) ; les règles de la mesure, de convex/mesureMath.ts.
//
// Définitions :
// - un visiteur du test = un navigateur tiré au sort (bras A ou B) pendant la mesure, hors bras imposé (?bras=), hors
//   comptes de test et hors robots (convex/abMath.ts, estRobot : retirés des parcours par convex/mesure.ts, comptés à
//   part dans `robots`, depuis le 04/12/2026). Un ancien visiteur qui revient, ou un compte d'avant qui voit le paywall, a aussi un parcours (et
//   son bras) : sans tirage pendant la mesure (`x`), il n'entre pas dans le test ;
// - un visiteur de Provenance = un navigateur arrivé sur le site public pendant la mesure (son origine est lue à
//   l'arrivée ; un compte déjà connecté n'en a pas) ;
// - inscrit = un compte créé depuis ce navigateur ; payé = au moins un paiement reçu sur ce compte ;
// - activé = une action utile (ouvrir une app, regarder une vidéo, chercher, copier un site, suivre) dans les 24 h
//   après l'inscription ; « revenu le lendemain » = actif le jour suivant l'inscription, en jours de Paris ;
// - les chances = la probabilité que B fasse mieux que A, tirée de 20 000 simulations (loi bêta, a priori uniforme ;
//   pour le revenu, le montant moyen par payé rééchantillonné) ;
// - visiteurs nécessaires = de quoi voir un taux de paiement doubler, à 5 % de risque et 80 % de puissance ;
// - la période = depuis un jalon (JALONS, le dernier par défaut) ou depuis le début : un visiteur compte si son arrivée
//   (t0) est après, un inscrit si son inscription l'est.
import { UTILES, jourParis } from '../../convex/mesureMath.ts';

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
/** Les paiements en dollars (site anglais) ramenés en euros pour comparer les bras : un ordre de grandeur, pas la compta. */
export const USD_EUR = 0.86;
export const SEUIL = 0.95;
export const DEVANT = 0.8;

const nf = new Intl.NumberFormat('fr-FR');
const eurF = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
export const num = (n) => nf.format(n);
export const money = (n) => eurF.format(n);
export const pct0 = (x) => (x === null || !isFinite(x) ? '—' : Math.round(x * 100) + ' %');
export const pct1 = (x) => (x === null || !isFinite(x) ? '—' : (x * 100).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %');
export function pts(d) {
  const a = Math.abs(d * 100);
  return (d >= 0 ? '+' : '−') + a.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + (a >= 2 ? ' pts' : ' pt');
}
const TZ = { timeZone: 'Europe/Paris' };
export const dd = (t) => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', ...TZ });
export const hm = (t) => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', ...TZ });
/** Le jour de Paris n° `d` (jourParis) en « jj/mm ». */
export const ddJour = (d) => new Date(d * DAY + 12 * HOUR).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
/** Un instant en « jj/mm 16 h 25 », heure de Paris. */
export const ddh = (t) => { const [H, M] = hm(t).split(':'); return `${dd(t)} ${Number(H)} h ${M}`; };

// ─── Les jalons : un changement des bras mis en ligne (heure de Paris). Avant le dernier, les bras ne se comparent pas
// avec après : la période par défaut de Détail part de lui, et la courbe du test A/B les marque. Un de plus : une ligne
// (court : son libellé sur la courbe).
export const JALONS = [
  { t: Date.parse('2026-12-07T16:25:00+01:00'), label: 'Bras A et B refaits (#111 à #115)', court: 'bras refaits' },
  // Le site en ligne à 17 h 23 min 03, le serveur à 17 h 23 min 24 : la période part après les deux.
  { t: Date.parse('2026-12-07T17:23:30+01:00'), label: 'Annuel à −40 % (#119)', court: 'annuel −40 %' },
];
export const DEPUIS = JALONS.length ? Math.max(...JALONS.map((j) => j.t)) : null;
/** Le choix de période, en haut de Détail : depuis le dernier jalon (par défaut), ou depuis le début (null). */
export const PERIODES = [...(DEPUIS === null ? [] : [[DEPUIS, `Depuis le ${ddh(DEPUIS)}`]]), [null, 'Depuis le début']];
/** Dans la période qui part de `depuis` (null : depuis le début). */
const apres = (t, depuis) => !depuis || t >= depuis;

/** Une durée lisible : « 40 s », « 2 min », « 1 min 10 », « 3 h 05 », « 4 j ». */
export function duree(ms) {
  if (ms === null || ms === undefined || !isFinite(ms)) return '—';
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60), r = s % 60;
  if (m < 60) return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`;
  const h = Math.floor(m / 60), mm = m % 60;
  if (h < 48) return mm ? `${h} h ${String(mm).padStart(2, '0')}` : `${h} h`;
  return `${Math.round(h / 24)} j`;
}

export function median(xs) {
  const a = xs.filter((x) => x !== null && x !== undefined && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

export function ago(t, now) {
  if (!t) return '—';
  const m = Math.round((now - t) / 60000);
  if (m < 1) return 'à l’instant';
  if (m < 60) return `il y a ${m} min`;
  if (jourParis(t) === jourParis(now)) return `il y a ${Math.round(m / 60)} h`;
  if (jourParis(t) === jourParis(now) - 1) return 'hier';
  return 'le ' + dd(t);
}

export const maskEmail = (email) => {
  const [local, domain] = String(email || '').split('@');
  return domain ? `${(local || '?').charAt(0)}•••@${domain}` : '—';
};

// ─── Les chances : simulations (générateur à graine, résultats stables d'un affichage à l'autre) ───
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normal(r) {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}
function gamma(k, r) {
  if (k < 1) return gamma(k + 1, r) * Math.pow(r() || 1e-12, 1 / k);
  const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x, v;
    do { x = normal(r); v = 1 + c * x; } while (v <= 0);
    v = v * v * v;
    const u = r();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}
const beta = (a, b, r) => { const x = gamma(a, r); return x / (x + gamma(b, r)); };

/** La probabilité que le taux de B dépasse celui de A (sa succès sur na en A, sb sur nb en B) ; null sans visiteur. */
export function chance(sa, na, sb, nb, draws = 20000, seed = 7) {
  if (!(na > 0) || !(nb > 0)) return null;
  const r = rng(seed);
  let w = 0;
  for (let i = 0; i < draws; i++) if (beta(1 + sb, 1 + nb - sb, r) > beta(1 + sa, 1 + na - sa, r)) w++;
  return w / draws;
}

/**
 * La probabilité que B rapporte plus par visiteur : taux de paiement (loi bêta) × montant moyen par payé
 * (rééchantillonné ; sans payé dans un bras, les montants des deux bras). null sans visiteur.
 */
export function chanceRevenu(a, b, draws = 20000, seed = 11) {
  if (!(a.vis > 0) || !(b.vis > 0)) return null;
  const pool = [...a.montants, ...b.montants];
  const r = rng(seed);
  const mean = (xs) => {
    if (!xs.length) return 1;
    let s = 0;
    for (let i = 0; i < xs.length; i++) s += xs[Math.floor(r() * xs.length)];
    return s / xs.length;
  };
  let w = 0;
  for (let i = 0; i < draws; i++) {
    const ra = beta(1 + a.pay, 1 + a.vis - a.pay, r) * mean(a.montants.length ? a.montants : pool);
    const rb = beta(1 + b.pay, 1 + b.vis - b.pay, r) * mean(b.montants.length ? b.montants : pool);
    if (rb > ra) w++;
  }
  return w / draws;
}

/** Les visiteurs (deux bras) pour voir doubler un taux de paiement p0, à 5 % de risque et 80 % de puissance ; null si p0 = 0. */
export function visiteursNecessaires(pay, vis) {
  if (!(pay > 0) || !(vis > 0)) return null;
  const p1 = pay / vis, p2 = Math.min(0.99, 2 * p1);
  const n = ((1.959964 + 0.841621) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (p2 - p1) ** 2;
  const total = 2 * n;
  const step = total < 1000 ? 50 : total < 10000 ? 100 : 1000;
  return Math.ceil(total / step) * step;
}

// ─── Les lignes brutes, reliées ───
export const eurOf = (p) => (p.devise === 'usd' ? p.total * USD_EUR : p.total);

export function relier(data, hideTests) {
  const byId = new Map(data.users.map((u) => [u.id, u]));
  const ok = (u) => !!u && !(hideTests && u.test);
  const byVisitor = new Map();
  for (const u of data.users) if (u.visiteur) byVisitor.set(u.visiteur, u);
  const userOf = (p) => (p.u && byId.get(p.u)) || byVisitor.get(p.v) || null;
  const parcoursOf = new Map();
  for (const p of data.parcours) if (p.u && byId.has(p.u)) parcoursOf.set(p.u, p);
  for (const p of data.parcours) { const u = byVisitor.get(p.v); if (u && !parcoursOf.has(u.id)) parcoursOf.set(u.id, p); }
  const clic = new Map(data.clics.map((c) => [c.u, c.t]));
  const pays = new Map();
  for (const p of data.paiements) { if (!pays.has(p.u)) pays.set(p.u, []); pays.get(p.u).push(p); }
  for (const l of pays.values()) l.sort((x, y) => x.t - y.t);
  const sub = new Map();
  for (const s of data.abonnes) {
    const cur = sub.get(s.u);
    if (!cur || (s.actif && !cur.actif) || (s.actif === cur.actif && s.t > cur.t)) sub.set(s.u, s);
  }
  const usage = new Map(data.usages.map((x) => [x.u, x]));
  const revenu = (id) => (pays.get(id) || []).reduce((s, p) => s + eurOf(p), 0);
  const firstPay = (id) => { const l = pays.get(id); return l && l.length ? l[0].t : null; };
  const t0s = data.parcours.map((p) => p.t0);
  const debut = t0s.length ? Math.min(...t0s) : null;
  return { byId, ok, userOf, parcoursOf, clic, pays, sub, usage, revenu, firstPay, debut };
}

// ─── Test A/B ───
const ARMS = ['A', 'B'];
const LANGUES = [['fr', 'Français'], ['en', 'Anglais']];
const APPAREILS = [['telephone', 'Téléphone'], ['ordinateur', 'Ordinateur']];

function armStats(ps, R, X) {
  const mine = ps.filter((p) => p.b === X);
  const s = { vis: mine.length, insc: 0, ins: 0, pw: 0, clic: 0, pay: 0, rev: 0, montants: [], delais: { ins: [], clic: [], pay: [] }, jourMeme: 0 };
  for (const p of mine) {
    const u = R.userOf(p);
    if (X === 'A' || (p.ecrans && p.ecrans.inscription !== undefined) || u) s.insc++;
    if (!u) { if (p.paywall) s.pw++; continue; }
    s.ins++;
    s.delais.ins.push(u.t - p.t0);
    const c = R.clic.get(u.id) ?? p.payer ?? null;
    const fp = R.firstPay(u.id);
    if (p.paywall || c || fp) s.pw++;
    if (c || fp) s.clic++;
    if (c && c >= u.t) s.delais.clic.push(c - u.t);
    if (fp) {
      s.pay++;
      const r = R.revenu(u.id);
      s.rev += r;
      s.montants.push(r);
      if (c && fp >= c) s.delais.pay.push(fp - c);
      if (jourParis(fp) === jourParis(p.t0)) s.jourMeme++;
    }
  }
  return s;
}

export function computeAB(data, { hideTests = true, langue = null, appareil = null, depuis = null } = {}, now = data.now) {
  const R = relier(data, hideTests);
  const all = data.parcours.filter((p) => p.b && p.x && !p.f && apres(p.t0, depuis) && (() => { const u = R.userOf(p); return !u || R.ok(u); })());
  const ps = all.filter((p) => (!langue || p.langue === langue) && (!appareil || p.appareil === appareil));
  const [A, B] = ARMS.map((X) => armStats(ps, R, X));
  // Les robots tirés au sort, écartés du test : comptés par bras, sous les mêmes filtres et sur la même période (un
  // robot lu sans son arrivée, par un backend d'avant le 07/12/2026, reste compté).
  const rob = (data.robots || []).filter((r) => (r.t0 === undefined || apres(r.t0, depuis)) && (!langue || r.langue === langue) && (!appareil || r.appareil === appareil));
  const robots = { A: rob.filter((r) => r.b === 'A').length, B: rob.filter((r) => r.b === 'B').length };
  const nRob = robots.A + robots.B;
  // Le début : le jalon choisi, ou le premier visiteur.
  const debut = depuis ?? (all.length ? Math.min(...all.map((p) => p.t0)) : null);
  const jours = debut === null ? 0 : jourParis(now) - jourParis(debut) + 1;
  const ch = {
    ins: chance(A.ins, A.vis, B.ins, B.vis), pw: chance(A.pw, A.vis, B.pw, B.vis), clic: chance(A.clic, A.vis, B.clic, B.vis),
    pay: chance(A.pay, A.vis, B.pay, B.vis), rpv: chanceRevenu(A, B),
  };
  const total = A.vis + B.vis;
  const cible = visiteursNecessaires(A.pay + B.pay, total);
  const progres = cible ? Math.min(1, total / cible) : 0;
  const j = ch.rpv;
  const etat = j !== null && (j >= SEUIL || j <= 1 - SEUIL) && progres >= 1 ? 'verdict' : j !== null && (j >= DEVANT || j <= 1 - DEVANT) ? 'devant' : 'tot';
  const W = j !== null && j < 0.5 ? 'A' : 'B';
  const rpv = { A: A.vis ? A.rev / A.vis : 0, B: B.vis ? B.rev / B.vis : 0 };
  const L = W === 'A' ? 'B' : 'A';

  let titre, texte;
  if (etat === 'verdict') {
    titre = `${W} gagne`;
    texte = `${W} rapporte ${money(rpv[W])} par visiteur, ${L} ${money(rpv[L])}.`;
  } else if (etat === 'devant') {
    titre = `${W} devant, pas encore sûr`;
    texte = `${W} rapporte ${money(rpv[W])} par visiteur, ${L} ${money(rpv[L])}. `
      + (j >= SEUIL || j <= 1 - SEUIL ? 'Les chances passent 95 %, mais il manque encore des visiteurs pour trancher.' : 'On tranche à 95 %.');
  } else {
    titre = 'Trop tôt pour trancher';
    const pays = A.pay + B.pay;
    texte = pays === 0 ? 'Aucun payé pour l’instant : rien ne se dessine encore sur le revenu.'
      : A.pay === B.pay ? `${A.pay === 1 ? 'Un payé' : `${A.pay} payés`} de chaque côté : rien ne se dessine encore sur le revenu.`
      : `${A.pay} payé${A.pay > 1 ? 's' : ''} en A, ${B.pay} en B : rien ne se dessine encore sur le revenu.`;
    if (ch.ins !== null && (ch.ins >= DEVANT || ch.ins <= 1 - DEVANT)) {
      const lead = ch.ins >= 0.5 ? 'B' : 'A';
      const [x, y] = lead === 'A' ? [A.ins, B.ins] : [B.ins, A.ins];
      texte += ` Sur l’inscription, ${lead} mène nettement, ${x} inscrits contre ${y}.`;
    }
  }

  // Le rythme : les visiteurs des 7 derniers jours ; le jour où le seuil a été franchi, pour un test tranché.
  const recent = ps.filter((p) => p.t0 >= now - 7 * DAY).length / 7;
  let rythme;
  if (etat === 'verdict') {
    rythme = `Seuil de 95 % franchi le ${dd(franchi(ps, R, now) ?? now)}`;
  } else if (!cible) {
    rythme = 'Il faut un premier payé pour estimer le nombre de visiteurs nécessaires';
  } else if (total >= cible) {
    rythme = 'Assez de visiteurs : on attend que l’écart se confirme';
  } else if (recent <= 0) {
    rythme = 'Aucun visiteur ces 7 derniers jours';
  } else {
    const date = new Date(now + ((cible - total) / recent) * DAY).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...TZ });
    rythme = `À ce rythme, assez de visiteurs vers le ${date}`;
  }

  // Le tableau, étape par étape (taux rapportés aux visiteurs du bras).
  const row = (label, sub, a, b, c, o = {}) => {
    const m = !!o.money;
    const pa = A.vis ? a / A.vis : 0, pb = B.vis ? b / B.vis : 0;
    const mx = Math.max(a, b) || 1;
    const diff = m ? b - a : pb - pa;
    return {
      label, sub, juge: !!o.juge,
      a: m ? money(a) : num(a), b: m ? money(b) : num(b),
      ap: m || o.first ? '' : pct1(A.vis ? pa : null), bp: m || o.first ? '' : pct1(B.vis ? pb : null),
      aw: (m ? (a / mx) * 100 : pa * 100).toFixed(1) + '%', bw: (m ? (b / mx) * 100 : pb * 100).toFixed(1) + '%',
      d: o.noDelta || !A.vis || !B.vis ? '—' : m ? (diff >= 0 ? '+' : '−') + money(Math.abs(diff)) : pts(diff),
      dc: o.noDelta || !A.vis || !B.vis || Math.abs(diff) < 0.0005 ? '#9AA3B2' : diff > 0 ? '#5CD394' : '#FF8A8A',
      c: c === null || c === undefined ? null : Math.round(c * 100),
    };
  };
  const rows = [
    row('Visiteurs entrés dans le test', nRob ? `Tirés au sort, hors ${num(nRob)} robot${nRob > 1 ? 's' : ''} (A ${num(robots.A)}, B ${num(robots.B)})` : 'Tirés au sort à l’arrivée',
      A.vis, B.vis, null, { first: true, noDelta: true }),
    row('Ont vu l’écran d’inscription', 'En A, c’est le premier écran', A.insc, B.insc, null, { noDelta: true }),
    row('Inscrits', 'Compte créé', A.ins, B.ins, ch.ins),
    row('Ont vu le paywall', 'Formules ou aperçu', A.pw, B.pw, ch.pw),
    row('Ont cliqué sur payer', 'Lien Whop ouvert', A.clic, B.clic, ch.clic),
    row('Ont payé', 'Premier paiement reçu', A.pay, B.pay, ch.pay),
    row('Revenu encaissé', 'Toutes formules', A.rev, B.rev, null, { money: true }),
    row('Revenu par visiteur', 'Le juge du test', rpv.A, rpv.B, ch.rpv, { money: true, juge: true }),
  ];

  // La courbe : inscrits et payés cumulés, par jour, depuis le début de la période.
  const d0 = debut === null ? jourParis(now) : jourParis(debut);
  const n = Math.max(2, jourParis(now) - d0 + 1);
  const cumul = (X, kind) => {
    const counts = new Array(n).fill(0);
    for (const p of ps) {
      if (p.b !== X) continue;
      const u = R.userOf(p);
      if (!u) continue;
      const t = kind === 'ins' ? u.t : R.firstPay(u.id);
      if (t === null) continue;
      const i = Math.min(n - 1, Math.max(0, jourParis(t) - d0));
      counts[i]++;
    }
    let s = 0;
    return counts.map((c) => (s += c));
  };
  // Les jalons tombés après le premier jour de la courbe : un trait par jour, leurs libellés courts réunis.
  const jalons = [];
  for (const jl of JALONS) {
    const i = jourParis(jl.t) - d0;
    if (i <= 0 || i >= n) continue;
    const deja = jalons.find((x) => x.i === i);
    if (deja) { deja.label += ' · ' + jl.court; deja.titre += ' ; ' + jl.label; } else jalons.push({ i, label: `${ddJour(d0 + i)} · ${jl.court}`, titre: `${ddh(jl.t)} · ${jl.label}` });
  }
  const courbe = { jours: Array.from({ length: n }, (_, i) => ddJour(d0 + i)), insA: cumul('A', 'ins'), insB: cumul('B', 'ins'), payA: cumul('A', 'pay'), payB: cumul('B', 'pay'), jalons };

  const delais = [
    ['Arrivée → inscription', duree(median(A.delais.ins)), duree(median(B.delais.ins))],
    ['Inscription → clic sur payer', duree(median(A.delais.clic)), duree(median(B.delais.clic))],
    ['Clic sur payer → payé', duree(median(A.delais.pay)), duree(median(B.delais.pay))],
    ['Payés le jour de l’arrivée', A.pay ? `${A.jourMeme} sur ${A.pay}` : '—', B.pay ? `${B.jourMeme} sur ${B.pay}` : '—'],
  ];

  const seg = (titre, key, list) => ({
    titre,
    lignes: list.map(([k, nom]) => {
      const sub = all.filter((p) => p[key] === k);
      const [a, b] = ARMS.map((X) => armStats(sub, R, X));
      return { nom, v0: num(a.vis), v1: num(b.vis), i0: num(a.ins), i1: num(b.ins), p0: num(a.pay), p1: num(b.pay) };
    }),
  });

  return {
    vide: all.length === 0, debut, jours, etat, W, titre, texte, rythme,
    periode: debut === null ? 'Aucun visiteur mesuré pour l’instant' : `Depuis le ${depuis ? ddh(depuis) : dd(debut)} · ${jours} jour${jours > 1 ? 's' : ''}`,
    pill: etat === 'verdict' ? `Tranché · jour ${jours}` : `En cours · jour ${jours}`,
    pillDot: etat === 'verdict' ? '#5CD394' : '#4C9AFF',
    edge: etat === 'tot' ? 'rgba(255,255,255,0.09)' : W === 'B' ? (etat === 'verdict' ? 'rgba(76,154,255,0.45)' : 'rgba(76,154,255,0.30)') : (etat === 'verdict' ? 'rgba(201,209,220,0.45)' : 'rgba(201,209,220,0.30)'),
    juge: j === null ? null : Math.round(j * 100),
    progres: cible ? `${num(total)} sur ~${num(cible)}` : `${num(total)} visiteur${total > 1 ? 's' : ''}`,
    progresW: (progres * 100).toFixed(0) + '%',
    rows, courbe, delais, A, B, robots,
    segments: [seg('Par langue', 'langue', LANGUES), seg('Par appareil', 'appareil', APPAREILS)],
  };
}

/** Le jour où les chances ont franchi le seuil pour de bon (simulations allégées, un calcul par jour). */
function franchi(ps, R, now) {
  const d0 = Math.min(...ps.map((p) => jourParis(p.t0)));
  let last = null;
  for (let d = jourParis(now); d >= d0; d--) {
    const sub = ps.filter((p) => jourParis(p.t0) <= d);
    const [a, b] = ARMS.map((X) => armStats(sub, R, X));
    const c = chanceRevenu(a, b, 3000, 5);
    if (c === null || (c < SEUIL && c > 1 - SEUIL)) break;
    last = d;
  }
  return last === null ? null : last * DAY + 12 * HOUR;
}

// ─── Onboarding B ───
export const ECRANS = [
  ['accueil', 'Accueil', 'à l’accueil'], ['objectif', 'Objectif de revenu', 'à l’objectif de revenu'], ['niche', 'Niche', 'au choix de la niche'],
  ['temps', 'Temps par jour', 'au temps par jour'], ['visage', 'Visage', 'à la question du visage'], ['blocage', 'Ce qui bloque', 'à « ce qui bloque »'],
  ['preuve', 'La preuve', 'à la preuve'], ['calcul', 'Le calcul', 'pendant le calcul'], ['plan', 'Ton plan', 'sur leur plan'],
  ['manque', 'Ce qui te manque', 'à « ce qui te manque »'], ['inscription', 'Inscription', 'à l’écran d’inscription'], ['app', 'L’app à copier', 'à l’app à copier'],
  ['engagement', 'Engagement', 'à l’engagement'], ['paywall', 'Paywall', 'au paywall'],
];
const objectifTranche = (v) => { const n = Number(v); return n <= 1500 ? '500' : n <= 3000 ? '2000' : n <= 7500 ? '5000' : '10000'; };
export const QUESTIONS = [
  ['objectif', 'Objectif de revenu', [['500', '500 à 1 500 €'], ['2000', '2 000 à 3 000 €'], ['5000', '5 000 à 7 500 €'], ['10000', '10 000 € et plus']], objectifTranche],
  ['niche', 'Niche', [['side', 'Side hustle'], ['sante', 'Santé et physique'], ['etudes', 'Études'], ['social', 'Social et loisirs'], ['langues', 'Langues'], ['prod', 'Productivité'], ['tout', 'Toutes les niches']]],
  ['temps', 'Temps par jour', [['30', '30 min'], ['60', '1 h'], ['120', '2 h'], ['180', '3 h et plus']]],
  ['visage', 'Visage', [['face', 'Face caméra'], ['sans', 'Sans montrer mon visage'], ['crea', 'Payer des créatrices']]],
  ['blocage', 'Ce qui bloque', [['idee', 'Pas trouvé d’idée'], ['poster', 'Ne sait pas quoi poster'], ['vues', 'Vidéos sans vues'], ['lache', 'Abandonne vite']]],
  ['engage', 'Poster chaque jour, 30 jours', [['oui', 'Oui'], ['pas encore', 'Pas encore']]],
  ['marche', 'Marché visé', [['fr', 'France'], ['us', 'États-Unis'], ['tout', 'Partout']]],
];
export const reponseLabel = (q, r) => {
  const Q = QUESTIONS.find((x) => x[0] === q);
  if (!Q) return String(r);
  if (q === 'objectif') return `${num(Number(r))} € par mois`;
  const o = Q[2].find((x) => x[0] === String(r));
  return o ? o[1] : String(r);
};

export function computeOnboarding(data, { hideTests = true, langue = null, depuis = null } = {}, now = data.now) {
  const R = relier(data, hideTests);
  const ps = data.parcours.filter((p) => p.b === 'B' && p.x && !p.f && apres(p.t0, depuis) && (!langue || p.langue === langue) && (() => { const u = R.userOf(p); return !u || R.ok(u); })());
  const N = ps.length;
  const idx = new Map(ECRANS.map(([k], i) => [k, i]));
  const INS = idx.get('inscription'), LAST = ECRANS.length - 1;
  const info = ps.map((p) => {
    const keys = Object.keys(p.ecrans || {}).filter((k) => idx.has(k));
    const u = R.userOf(p);
    let far = keys.length ? Math.max(...keys.map((k) => idx.get(k))) : 0;
    if (u && far < INS) far = INS; // inscrit par Google : revenu plus loin, ou pas encore
    return { p, u, far, paid: !!(u && R.firstPay(u.id)) };
  });
  const ecrans = ECRANS.map(([k, nom, ou], i) => {
    const vus = info.filter((x) => x.far >= i).length;
    // Partis ici : cet écran est le plus loin qu'ils aient vu, sans compte créé (inscription) ni paiement (paywall).
    const partis = info.filter((x) => x.far === i && !(i === INS && x.u) && !(i === LAST && x.paid)).length;
    const next = ECRANS[i + 1] && ECRANS[i + 1][0];
    const t = next ? median(info.map((x) => (x.p.ecrans && x.p.ecrans[k] !== undefined && x.p.ecrans[next] !== undefined ? x.p.ecrans[next] - x.p.ecrans[k] : null))) : null;
    return { k, n: i + 1, nom, ou, vus, partis, t: duree(t), p: N ? pct0(vus / N) : '—', w: N ? ((vus / N) * 100).toFixed(1) + '%' : '0%' };
  });
  const top = ecrans.reduce((m, e) => (e.partis > (m ? m.partis : 0) ? e : m), null);
  for (const e of ecrans) e.top = !!top && e === top && e.partis > 0;
  const ins = info.filter((x) => x.u).length;
  const vuIns = ecrans[INS].vus;
  const textes = {
    inscription: 'Ils ont répondu aux questions et vu leur plan, puis s’arrêtent au moment de créer le compte.',
    paywall: 'Ils ont un compte et ont vu les formules, sans payer.',
  };
  const questions = QUESTIONS.map(([k, titre, opts, map]) => {
    const rep = opts.map(([val, l]) => {
      const who = info.filter((x) => x.p.reponses && x.p.reponses[k] !== undefined && (map ? map(x.p.reponses[k]) : x.p.reponses[k]) === val);
      return { l, n: who.length, i: who.filter((x) => x.u).length };
    });
    const tot = rep.reduce((s, r) => s + r.n, 0);
    const mx = Math.max(1, ...rep.map((r) => r.n));
    return { titre, total: `${num(tot)} réponse${tot > 1 ? 's' : ''}`, rep: rep.map((r) => ({ ...r, w: ((r.n / mx) * 100).toFixed(0) + '%' })) };
  });
  const debut = depuis ?? (ps.length ? Math.min(...ps.map((p) => p.t0)) : null);
  return {
    vide: N === 0, N, debut,
    sous: `${num(N)} visiteur${N > 1 ? 's' : ''} du bras B${debut ? ` depuis le ${depuis ? ddh(depuis) : dd(debut)}` : ''} · ${ECRANS.length} écrans, l’inscription au ${INS + 1}e`,
    sousCourt: `${num(N)} visiteur${N > 1 ? 's' : ''} du bras B · l’inscription au ${INS + 1}e écran`,
    titre: N === 0 ? 'Aucun visiteur du bras B pour l’instant' : top && top.partis > 0 ? `${num(top.partis)} sur ${num(top.vus)} partent ${top.ou}` : 'Personne n’est parti en route',
    texte: N === 0 ? 'Les écrans se remplissent dès qu’un visiteur est tiré dans le bras B.' : top && top.partis > 0 ? textes[top.k] || 'C’est l’écran où le plus de visiteurs s’arrêtent.' : '',
    chiffres: [
      ['Ont fini les questions', `${num(ecrans[idx.get('manque')].vus)} sur ${num(N)}`],
      ['Inscrits, parmi ceux qui voient l’inscription', `${num(ins)} sur ${num(vuIns)}`],
      ['Temps médian jusqu’à l’inscription', duree(median(info.filter((x) => x.u).map((x) => x.u.t - x.p.t0)))],
    ],
    ecrans, questions,
  };
}

// ─── Activation ───
export const PREMIERES = [['app', 'Ouvre une app'], ['video', 'Regarde une vidéo'], ['recherche', 'Cherche une app'], ['copie', 'Copie un site'], ['suivi', 'Suit une app']];
export const VERROUS = {
  app: 'Une app au-delà du top 3', formats: 'Formats', createurs: 'Créateurs', alertes: 'Alertes', dossiers: 'Dossiers', recherche: 'Recherche',
  liste: 'La bande sous le top 3', promo: 'Le bandeau de promotion', apercu: 'L’aperçu', fiche: 'Une fiche', menu: 'Le menu du compte', autre: 'Ailleurs',
};

function activ(users, R, today) {
  const rows = users.map((u) => {
    const us = R.usage.get(u.id) || null;
    const d0 = jourParis(u.t);
    const jours = new Set(us ? us.jours : []);
    const pr = us && us.premiere ? us.premiere : null;
    return { u, us, d0, jours, pr, act: !!(pr && pr.t - u.t <= DAY), paid: !!R.firstPay(u.id) };
  });
  const back = (k) => { const reached = rows.filter((r) => r.d0 + k <= today); return { n: reached.length, x: reached.filter((r) => r.jours.has(r.d0 + k)).length }; };
  return { rows, N: rows.length, act: rows.filter((r) => r.act).length, delai: median(rows.filter((r) => r.pr).map((r) => r.pr.t - r.u.t)), j1: back(1), j7: back(7), paid: rows.filter((r) => r.paid).length };
}

export function computeActivation(data, { hideTests = true, bras = null, depuis = null } = {}, now = data.now) {
  const R = relier(data, hideTests);
  const today = jourParis(now);
  // Le début : le jalon choisi, jamais avant le début de la mesure (les inscrits d'avant n'ont pas d'usage noté).
  const debut = R.debut === null ? null : Math.max(R.debut, depuis || 0);
  const jalon = debut !== null && debut > R.debut;
  const after = data.users.filter((u) => R.ok(u) && debut !== null && u.t >= debut);
  const avant = data.users.filter((u) => R.ok(u) && (R.debut === null || u.t < R.debut)).length;
  const pop = after.filter((u) => !bras || u.bras === bras);
  const S = activ(pop, R, today);
  const rate = (x, n) => (n ? x / n : null);
  const kpis = S.N === 0
    ? [['Activés', '—', 'Une action utile dans les 24 h'], ['Délai jusqu’à la 1re action', '—', 'En médiane'], ['Revenus le lendemain', '—', 'Inscrits revenus à J+1'], ['Revenus à J+7', '—', 'Inscrits revenus à J+7']]
    : [
      ['Activés', pct0(rate(S.act, S.N)), `${num(S.act)} sur ${num(S.N)}, une action utile dans les 24 h`],
      ['Délai jusqu’à la 1re action', duree(S.delai), 'En médiane'],
      ['Revenus le lendemain', pct0(rate(S.j1.x, S.j1.n)), S.j1.n ? `${num(S.j1.x)} sur ${num(S.j1.n)}` : 'Personne n’a encore un jour'],
      ['Revenus à J+7', pct0(rate(S.j7.x, S.j7.n)), S.j7.n ? `${num(S.j7.x)} sur ${num(S.j7.n)} qui ont 7 jours` : 'Personne n’a encore 7 jours'],
    ];
  const groups = [...PREMIERES.map(([k, l]) => [k, l, S.rows.filter((r) => r.pr && r.pr.e === k)]), ['aucune', 'Aucune action', S.rows.filter((r) => !r.pr || !UTILES.has(r.pr.e))]];
  const mx = Math.max(1, ...groups.map((g) => g[2].length));
  const premiere = groups.map(([k, l, rs]) => ({ k, l, n: rs.length, p: pct0(rate(rs.length, S.N)), w: ((rs.length / mx) * 100).toFixed(0) + '%', pay: rs.filter((r) => r.paid).length }));
  const [SA, SB] = ['A', 'B'].map((X) => activ(after.filter((u) => u.bras === X), R, today));
  const parBras = {
    nA: SA.N, nB: SB.N,
    lignes: [
      ['Activés', pct0(rate(SA.act, SA.N)), pct0(rate(SB.act, SB.N))],
      ['Délai jusqu’à la 1re action', duree(SA.delai), duree(SB.delai)],
      ['Revenus le lendemain', pct0(rate(SA.j1.x, SA.j1.n)), pct0(rate(SB.j1.x, SB.j1.n))],
      ['Revenus à J+7', pct0(rate(SA.j7.x, SA.j7.n)), pct0(rate(SB.j7.x, SB.j7.n))],
      ['Ont payé', num(SA.paid), num(SB.paid)],
    ],
  };
  const V = new Map();
  for (const r of S.rows) {
    for (const [k, c] of Object.entries((r.us && r.us.verrous) || {})) {
      const v = V.get(k) || { clics: 0, pers: 0, pay: 0 };
      v.clics += c; v.pers += 1; if (r.paid) v.pay += 1;
      V.set(k, v);
    }
  }
  const vmx = Math.max(1, ...[...V.values()].map((v) => v.clics));
  const verrous = [...V].sort((a, b) => b[1].clics - a[1].clics).map(([k, v]) => ({ l: VERROUS[k] || k, ...v, w: ((v.clics / vmx) * 100).toFixed(0) + '%' }));
  // Qui revient, par semaine d'inscription (lundi de Paris), les 6 dernières.
  const lundi = (d) => d - ((d + 3) % 7);
  const weeks = new Map();
  for (const r of S.rows) { const w = lundi(r.d0); if (!weeks.has(w)) weeks.set(w, []); weeks.get(w).push(r); }
  const cohortes = [...weeks].sort((a, b) => a[0] - b[0]).slice(-6).map(([w, rs]) => ({
    l: `Semaine du ${ddJour(w)}`, n: rs.length,
    cells: [1, 7, 14, 30].map((k) => {
      const reached = rs.filter((r) => r.d0 + k <= today);
      return reached.length ? Math.round((reached.filter((r) => r.jours.has(r.d0 + k)).length / reached.length) * 100) : null;
    }),
  }));
  const subs = (data.semaine || []).filter((s) => R.ok(R.byId.get(s.u)));
  const med = (k) => { const m = median(subs.map((s) => s.n[k] || 0)); return m === null ? '—' : num(Math.round(m)); };
  const abonnes = [
    ['Actifs cette semaine', `${num(subs.filter((s) => Object.keys(s.n).length > 0).length)} sur ${num(subs.length)}`],
    ['Apps ouvertes', med('app')], ['Vidéos regardées', med('video')], ['Sites copiés', med('copie')], ['Alertes créées', med('alerte')],
  ];
  return {
    vide: after.length === 0, debut: debut ?? now, jalon, avant, N: S.N,
    sous: jalon ? `${num(S.N)} inscrit${S.N > 1 ? 's' : ''} depuis le ${ddh(debut)}`
      : S.N === 0 ? `Mesure lancée le ${dd(debut ?? now)} · aucun inscrit depuis` : `${num(S.N)} inscrit${S.N > 1 ? 's' : ''} depuis le ${dd(debut)}, début de la mesure`,
    kpis, premiere, parBras, verrous, cohortes, abonnes,
  };
}

// ─── Provenance ───
/** [clé, nom, nom court, couleur, nom dans une phrase]. La dernière : un parcours sans arrivée (Personnes seulement). */
export const ORIGINES = [
  ['tiktok', 'Appli TikTok', 'TikTok', '#4C9AFF', 'l’appli TikTok'], ['google', 'Recherche Google', 'Google', '#E6E9EF', 'la recherche Google'],
  ['direct', 'Accès direct', 'Direct', '#8A93A3', 'l’accès direct'], ['instagram', 'Appli Instagram', 'Instagram', '#5B616C', 'l’appli Instagram'],
  ['autre', 'Autres sites', 'Autres', '#343A46', 'les autres sites'], [null, 'Origine inconnue', 'Inconnue', '#23272F', 'une origine inconnue'],
];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const nomOrigine = (k) => (ORIGINES.find((o) => o[0] === k) || ORIGINES[ORIGINES.length - 1]);

export function computeProvenance(data, { hideTests = true, period = '30', depuis = null } = {}, now = data.now) {
  const R = relier(data, hideTests);
  const today = jourParis(now);
  const base = data.parcours.filter((p) => p.origine && !p.f && (() => { const u = R.userOf(p); return !u || R.ok(u); })());
  const mesure = base.length ? Math.min(...base.map((p) => jourParis(p.t0))) : today;
  // Jamais avant le premier jour mesuré : des colonnes vides diraient « personne », alors qu'on ne comptait pas. Avec
  // un jalon, rien avant son jour (et, ce jour-là, rien avant son heure).
  const first = depuis ? Math.max(mesure, jourParis(depuis)) : mesure;
  const from = Math.max(first, period === '7' ? today - 6 : period === '30' ? today - 29 : first);
  const ps = base.filter((p) => apres(p.t0, depuis) && jourParis(p.t0) >= from);
  const du = depuis && from === jourParis(depuis) ? `Depuis le ${ddh(depuis)}` : `Du ${ddJour(from)} au ${ddJour(today)}`;
  const stat = (sub) => {
    let ins = 0, pay = 0, rev = 0;
    for (const p of sub) { const u = R.userOf(p); if (!u) continue; ins++; if (R.firstPay(u.id)) { pay++; rev += R.revenu(u.id); } }
    return { vis: sub.length, ins, pay, rev, rpv: sub.length ? rev / sub.length : 0 };
  };
  const rows = ORIGINES.filter((o) => o[0] !== null).map(([k, l, court, c, def]) => ({ k, l, court, c, def, ...stat(ps.filter((p) => p.origine === k)) }));
  const total = ps.length;
  const vmx = Math.max(1, ...rows.map((r) => r.vis));
  const topVol = rows.reduce((m, r) => (r.vis > m.vis ? r : m), rows[0]);
  const payants = rows.filter((r) => r.pay > 0 && r.vis >= Math.max(10, total * 0.05));
  const best = payants.reduce((m, r) => (!m || r.rpv > m.rpv ? r : m), null);
  // Le meilleur : le plus gros revenu par visiteur, parmi les origines qui ont un payé et assez de visiteurs.
  let titre, texte = '';
  const taux = (r) => pct1(r.vis ? r.pay / r.vis : null);
  if (!total) titre = 'Aucun visiteur sur la période';
  else if (!best) titre = `${cap(topVol.def)} amène le plus de visiteurs : ${num(topVol.vis)} sur ${num(total)}`;
  else if (best === topVol || !topVol.rpv) {
    titre = `${cap(best.def)} : ${money(best.rpv)} par visiteur`;
    texte = best === topVol ? `${best.court} amène aussi le plus de monde, ${num(best.vis)} visiteurs sur ${num(total)}.` : `${topVol.court} amène le plus de monde, sans payé pour l’instant.`;
  } else {
    const k = best.rpv / topVol.rpv;
    titre = `${cap(best.def)} : ${money(best.rpv)} par visiteur` + (k >= 1.5 ? `, ${num(Math.round(k))} fois ${topVol.def}` : '');
    texte = `${topVol.court} amène le plus de monde, mais ${taux(best)} des visiteurs de ${best.court} paient, contre ${taux(topVol)}.`;
  }
  const origines = rows.map((r) => ({
    ...r, v: num(r.vis), i: num(r.ins), ip: pct0(r.vis ? r.ins / r.vis : null), p: num(r.pay), r: money(r.rev), rpvT: money(r.rpv),
    w: ((r.vis / vmx) * 100).toFixed(1) + '%', rc: best && r === best ? '#4C9AFF' : '#FFFFFF',
  }));
  const nJ = today - from + 1;
  const counts = Array.from({ length: nJ }, () => new Map());
  for (const p of ps) { const m = counts[jourParis(p.t0) - from]; m.set(p.origine, (m.get(p.origine) || 0) + 1); }
  const jmx = Math.max(1, ...counts.map((m) => [...m.values()].reduce((s, x) => s + x, 0)));
  // f : la part de la plus haute colonne (la page la met à l'échelle de son graphique).
  const jours = counts.map((m, i) => ({ d: ddJour(from + i), parts: rows.map((r) => ({ c: r.c, n: m.get(r.k) || 0, f: (m.get(r.k) || 0) / jmx })).filter((x) => x.n > 0) }));
  const at = (fr) => ddJour(from + Math.round(fr * (nJ - 1)));
  const ticks = { cinq: [0, 0.25, 0.5, 0.75, 1].map(at), trois: [0, 0.5, 1].map(at) };
  const seg = (titre, key, list) => ({ titre, lignes: list.map(([k, nom]) => { const s = stat(ps.filter((p) => p[key] === k)); return { nom, v: num(s.vis), i: num(s.ins), r: money(s.rpv) }; }) });
  return {
    vide: total === 0, total,
    sous: `${du} · ${num(total)} visiteur${total > 1 ? 's' : ''} · l’origine est lue à l’arrivée sur le site`,
    sousCourt: `${du} · ${num(total)} visiteur${total > 1 ? 's' : ''}`,
    titre, texte, origines, jours, ticks,
    segments: [seg('Par appareil', 'appareil', APPAREILS), seg('Par langue', 'langue', LANGUES)],
  };
}

// ─── Personnes ───
export function computePersonnes(data, { hideTests = true, filtre = 'tous', q = '', depuis = null } = {}, now = data.now) {
  const R = relier(data, hideTests);
  const query = q.trim().toLowerCase();
  const all = data.users.filter((u) => R.ok(u) && apres(u.t, depuis)).map((u) => {
    const p = R.parcoursOf.get(u.id) || null;
    const us = R.usage.get(u.id) || null;
    const fp = R.firstPay(u.id);
    const s = R.sub.get(u.id);
    const clic = R.clic.has(u.id) || !!(p && p.payer);
    const statut = fp ? 'paye' : clic ? 'clic' : 'insc';
    const mesure = R.debut !== null && u.t >= R.debut;
    const pr = us && us.premiere ? (PREMIERES.find((x) => x[0] === us.premiere.e) || [0, us.premiere.e])[1] : mesure ? 'Aucune action' : '—';
    return {
      id: u.id, email: u.email, mail: maskEmail(u.email), t: p ? Math.min(p.t0, u.t) : u.t, inscrit: u.t,
      bras: u.bras || (p && p.b) || '—', langue: p && p.langue ? (p.langue === 'en' ? 'Anglais' : 'Français') : '—',
      appareil: p && p.appareil ? (p.appareil === 'telephone' ? 'Téléphone' : 'Ordinateur') : '—',
      origine: p ? nomOrigine(p.origine || null)[2] : '—', origineLong: p ? nomOrigine(p.origine || null)[1] : '—',
      statut, court: statut === 'paye' ? 'Payé' : statut === 'clic' ? 'A cliqué sur payer' : 'Inscrit', statutL: statut === 'paye' ? `Payé${s ? (s.vie ? ' · à vie' : s.annuel ? ' · annuel' : ' · mensuel') : ''}` : statut === 'clic' ? 'A cliqué sur payer' : 'Inscrit',
      action: pr, vu: us ? ago(us.dernier, now) : '—', parcours: p, usage: us, revenu: R.revenu(u.id), firstPay: fp,
    };
  }).sort((a, b) => b.t - a.t || b.inscrit - a.inscrit);
  const lignes = all.filter((r) => (filtre === 'tous' || (filtre === 'payes' && r.statut === 'paye') || (filtre === 'clic' && r.statut === 'clic') || (filtre === 'inscrits' && r.statut === 'insc'))
    && (!query || r.email.toLowerCase().includes(query)));
  // Le début : le jalon choisi, ou celui de la mesure (« Depuis le début » montre aussi les inscrits d'avant).
  const debut = depuis ?? R.debut;
  const quand = depuis ? ddh(depuis) : debut === null ? '' : dd(debut);
  const n = debut === null ? null : all.filter((r) => r.inscrit >= debut).length;
  const payes = all.filter((r) => r.statut === 'paye' && (debut === null || r.inscrit >= debut)).length;
  return {
    lignes, total: all.length,
    sousCourt: debut === null ? `${num(all.length)} inscrits` : `${num(n)} inscrit${n > 1 ? 's' : ''} depuis le ${quand} · ${num(payes)} payé${payes > 1 ? 's' : ''}`,
    sous: debut === null ? `${num(all.length)} inscrits · une ligne ouvre le parcours de la personne`
      : `${num(n)} inscrit${n > 1 ? 's' : ''} depuis le ${quand} · une ligne ouvre le parcours de la personne`,
  };
}

// Les étapes du paiement intégré (src/paiement.js) ; `ms` : le temps depuis l'ouverture de la feuille.
const CAISSE = { ouvert: 'ouvre la feuille', pret: 'formulaire prêt', garantie: 'lit la garantie', termine: 'payé', ferme: 'ferme sans payer', repli: 'envoyé sur la page Whop', erreur: 'ne s’ouvre pas' };
const DITES = { objectif: 'Objectif', niche: 'Niche', temps: 'Temps', visage: 'Visage', blocage: 'Bloque sur', engage: 'Poster chaque jour 30 jours', marche: 'Marché' };
const JOURS = ['DIMANCHE', 'LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI'];

/** Le parcours d'une personne (ligne de Personnes + traces de mesure.personne), jour par jour. */
export function computeParcours(row, perso, data) {
  const R = relier(data, false);
  const ev = [];
  const s = R.sub.get(row.id);
  let inscription = false;
  for (const tr of perso.traces) {
    const p = tr.p || {};
    let t = null, k = null;
    switch (tr.e) {
      case 'arrivee': t = `Arrive sur ${p.page || 'le site'}${row.parcours && row.parcours.origine ? ` · ${row.origineLong}` : ''}`; k = 'key'; break;
      case 'ab_exposition': t = `Entre dans le test, bras ${row.bras}`; k = 'key'; break;
      case 'onboarding_reponse': t = `${DITES[p.question] || p.question} : ${reponseLabel(p.question, p.reponse)}${p.question === 'temps' ? ' par jour' : ''}`; break;
      case 'paywall_vu': t = p.ecran === 'formules' ? 'Voit les formules' : p.ecran === 'apercu' ? 'Voit l’aperçu et sa carte « Tout débloquer »' : 'Voit le paywall'; break;
      case 'paiement_commence': t = `Clique sur payer${p.formule ? `, ${p.formule}` : ''}`; break;
      case 'caisse': t = CAISSE[p.etape] ? `Paiement intégré : ${CAISSE[p.etape]}${p.ms ? ` (${Math.round(p.ms / 100) / 10} s)` : ''}` : null; break;
      case 'inscription': t = `Crée son compte, par ${perso.google ? 'Google' : 'e-mail'}`; k = 'key'; inscription = true; break;
      case 'session': t = 'Ouvre Kopycat'; break;
      case 'app': t = `Ouvre la fiche de ${p.slug}`; break;
      case 'video': t = 'Regarde une vidéo'; break;
      case 'format': t = 'Ouvre un format'; break;
      case 'createur': t = `Ouvre le compte @${p.handle}`; break;
      case 'recherche': t = p.q ? `Cherche « ${p.q} »` : 'Cherche dans Kopycat'; break;
      case 'copie': t = `Copie le site de ${p.slug}`; k = 'key'; break;
      case 'suivi': t = `Suit ${p.id}`; break;
      case 'alerte': t = 'Crée une alerte'; break;
      case 'verrou': t = `Touche un verrou : ${(VERROUS[p.quoi] || p.quoi || 'ailleurs').toLowerCase()}`; break;
      default: t = null;
    }
    if (t) ev.push({ t: tr.t, e: tr.e, txt: t, k });
  }
  if (!inscription) ev.push({ t: perso.inscrit, e: 'inscription', txt: `Crée son compte, par ${perso.google ? 'Google' : 'e-mail'}`, k: 'key' });
  for (const pay of R.pays.get(row.id) || []) {
    const devise = pay.devise === 'usd' ? `${pay.total.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} $` : money(pay.total);
    ev.push({ t: pay.t, e: 'paye', txt: `Paie ${devise}${s ? (s.vie ? ', à vie' : s.annuel ? ', annuel' : ', mensuel') : ''}`, k: 'pay' });
  }
  ev.sort((a, b) => a.t - b.t);
  // Les vidéos ou fiches enchaînées le même jour : une ligne (« Regarde 4 vidéos »). Les sessions suivantes : « Revient ».
  const out = [];
  let sessions = 0;
  for (const x of ev) {
    if (x.e === 'session') { sessions += 1; if (sessions > 1) x.txt = 'Revient'; }
    const prev = out[out.length - 1];
    if (prev && (x.e === 'video' || x.e === 'app') && prev.e === x.e && jourParis(prev.t) === jourParis(x.t)) {
      prev.n = (prev.n || 1) + 1;
      prev.txt = x.e === 'video' ? `Regarde ${prev.n} vidéos` : `Ouvre ${prev.n} fiches d’apps`;
      continue;
    }
    out.push({ ...x });
  }
  const jours = [];
  for (const x of out) {
    const d = jourParis(x.t);
    let j = jours[jours.length - 1];
    if (!j || j.d !== d) { j = { d, jour: `${JOURS[new Date(d * DAY + 12 * HOUR).getUTCDay()]} ${ddJour(d)}`, ev: [] }; jours.push(j); }
    j.ev.push({ h: hm(x.t), t: x.txt, k: x.k });
  }
  const p = row.parcours;
  return {
    jours,
    stats: [
      ['Arrivée → payé', p && row.firstPay ? duree(row.firstPay - p.t0) : '—'],
      ['Jours actifs', row.usage ? num(row.usage.jours.length) : '—'],
      ['Payé', row.revenu ? money(row.revenu) : '—'],
    ],
  };
}
