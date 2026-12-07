// Admin › Détail (/admin#detail), d'après la maquette « Mesure détaillée » validée le 04/12/2026 (9 écrans ordinateur,
// 6 téléphone) : le test A/B, l'onboarding B écran par écran, l'activation dans l'app, la provenance, les personnes et le
// parcours de chacune. Les lignes brutes sont lues une fois à l'ouverture (convex/mesure.ts, detail : pas d'abonnement
// temps réel, la lecture est lourde) ; les calculs sont dans detailMath.js.
import { h } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { useConvex } from 'convex/react';
import { api } from '../../convex/_generated/api.js';
import { DEPUIS, PERIODES, computeAB, computeActivation, computeOnboarding, computeParcours, computePersonnes, computeProvenance, dd, ddh, hm, num } from './detailMath.js';

const A_C = '#C9D1DC';
const B_C = '#4C9AFF';
const PAGES = [['ab', 'Test A/B'], ['onboarding', 'Onboarding B'], ['activation', 'Activation'], ['provenance', 'Provenance'], ['personnes', 'Personnes']];
const G = (cols) => ({ gridTemplateColumns: cols });

const svg = (d, s, extra = {}) => h('svg', { width: s, height: s, viewBox: '0 0 24 24', 'aria-hidden': 'true', ...extra },
  h('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
const LOCK = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z';
const SEARCH = 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20';
const CLOSE = 'M6 6l12 12M18 6L6 18';
const BACK = 'M15 5l-7 7 7 7';
const TARGET = 'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6';

// ─── Pièces ───
function Seg({ label, value, options, onChange, full }) {
  return h('div', { class: 'ad-seg' + (full ? ' dt-seg-full' : ''), role: 'tablist', 'aria-label': label },
    options.map(([k, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': value === k, class: value === k ? 'on' : '', onClick: () => onChange(k) }, l)));
}
const Head = ({ title, sub, children }) => h('div', { class: 'dt-head' }, h('div', null, h('h1', null, title), h('p', null, sub)), children);
const Bar = (w, c, hgt = 4) => h('span', { class: 'dt-bar', style: { height: hgt + 'px' } }, h('i', { style: { width: w, background: c } }));
const Key = (c, label) => h('span', null, h('i', { style: { background: c } }), label);
const Card = (cls, ...children) => h('section', { class: 'dt-card' + (cls ? ' ' + cls : '') }, ...children);
const Th = (cols, labels, cls = '') => h('div', { class: 'dt-cols ' + cls, style: G(cols) }, labels);
/** Une ligne de tableau. `first` : sans trait au-dessus (sous un en-tête qui en tient lieu, téléphone). */
const Tr = (cols, cls, ...children) => h('div', { class: 'dt-tr' + (cls ? ' ' + cls : ''), style: G(cols) }, ...children);
const right = (txt, cls = 'dt-th-r') => h('span', { class: cls }, txt);

// ─── Test A/B ───
function Jauge({ v }) {
  return h('div', { class: 'dt-jauge' },
    h('span', { class: 'dt-jauge-track' }), h('span', { class: 'dt-jauge-a' }), h('span', { class: 'dt-jauge-b' }), h('span', { class: 'dt-jauge-mid' }),
    v === null ? null : h('span', { class: 'dt-jauge-dot', style: { left: v + '%' } }));
}

function Courbe({ c, narrow }) {
  // Avec un jalon dans la période, une bande en haut porte son libellé, au-dessus de son trait.
  const jl = c.jalons;
  const W = narrow ? 340 : 760, x0 = narrow ? 24 : 36, yb = narrow ? 140 : 200, yt = jl.length ? (narrow ? 24 : 28) : (narrow ? 10 : 12), H = narrow ? 170 : 240;
  const n = c.jours.length;
  const raw = Math.max(1, ...c.insA, ...c.insB);
  const step = raw <= 10 ? 2 : raw <= 40 ? 10 : raw <= 100 ? 20 : raw <= 400 ? 50 : raw <= 1000 ? 100 : 500;
  const ymax = Math.ceil(raw / step) * step;
  const X = (i) => x0 + (i * (W - x0)) / (n - 1);
  const Y = (val) => yb - (val / ymax) * (yb - yt);
  const path = (arr) => arr.map((val, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(val).toFixed(1)).join(' ');
  const fs = narrow ? 10 : 11;
  const t = (x, y, txt, anchor = 'start', extra = {}) => h('text', { x, y, 'text-anchor': anchor, 'font-size': fs, fill: '#8A93A3', class: 'dt-svgt', ...extra }, txt);
  const yl = narrow ? 18 : 28;
  // Les dates de l'axe, chacune sous son point (et une seule fois), pour qu'un jalon tombe sous la sienne.
  const ticks = [...new Set((narrow ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((f) => Math.round(f * (n - 1))))];
  const la = c.insA[n - 1], lb = c.insB[n - 1];
  let ya = Y(la) - 10, yb2 = Y(lb) - 10;
  if (Math.abs(ya - yb2) < 16) [ya, yb2] = ya <= yb2 ? [ya, ya + 16] : [yb2 + 16, yb2];
  return h('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': narrow ? 'Inscrits cumulés par jour, A et B' : 'Inscrits et payés cumulés par jour, bras A et B', class: 'dt-courbe' },
    h('line', { x1: x0, x2: W, y1: yt, y2: yt, stroke: 'rgba(255,255,255,0.06)' }),
    h('line', { x1: x0, x2: W, y1: (yt + yb) / 2, y2: (yt + yb) / 2, stroke: 'rgba(255,255,255,0.06)' }),
    h('line', { x1: x0, x2: W, y1: yb, y2: yb, stroke: 'rgba(255,255,255,0.14)' }),
    t(yl, yt + 4, ymax, 'end'), t(yl, (yt + yb) / 2 + 4, ymax / 2, 'end'), t(yl, yb + 4, 0, 'end'),
    jl.map((j) => {
      const x = Math.min(X(j.i), W - 0.5);
      return h('g', null, h('title', null, j.titre),
        h('line', { x1: x, x2: x, y1: narrow ? 16 : 19, y2: yb, stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 1 }),
        t(x, narrow ? 11 : 13, j.label, x - x0 < 60 ? 'start' : W - x < 60 ? 'end' : 'middle'));
    }),
    narrow ? null : h('path', { d: path(c.payA), fill: 'none', stroke: A_C, 'stroke-width': 2, 'stroke-dasharray': '4 5', 'stroke-linecap': 'round' }),
    narrow ? null : h('path', { d: path(c.payB), fill: 'none', stroke: B_C, 'stroke-width': 2, 'stroke-dasharray': '4 5', 'stroke-linecap': 'round' }),
    h('path', { d: path(c.insA), fill: 'none', stroke: A_C, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
    h('path', { d: path(c.insB), fill: 'none', stroke: B_C, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
    narrow ? null : t(W - 4, Math.max(yt + 12, ya).toFixed(0), `A · ${la}`, 'end', { fill: A_C, 'font-size': 12, 'font-weight': 600 }),
    narrow ? null : t(W - 4, Math.max(yt + 12, yb2).toFixed(0), `B · ${lb}`, 'end', { fill: B_C, 'font-size': 12, 'font-weight': 600 }),
    ticks.map((i) => t(X(i), H - (narrow ? 8 : 14), c.jours[i], i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle')));
}

function AB({ data, hideTests, narrow, depuis, periode }) {
  const [langue, setLangue] = useState(null);
  const [appareil, setAppareil] = useState(null);
  const v = useMemo(() => computeAB(data, { hideTests, langue, appareil, depuis }), [data, hideTests, langue, appareil, depuis]);
  const segs = [
    periode,
    h(Seg, { label: 'Langue', value: langue, onChange: setLangue, full: narrow, options: [[null, 'Toutes langues'], ['fr', 'Français'], ['en', 'Anglais']] }),
    h(Seg, { label: 'Appareil', value: appareil, onChange: setAppareil, full: narrow, options: [[null, 'Tous appareils'], ['telephone', 'Téléphone'], ['ordinateur', 'Ordinateur']] }),
  ];
  const juge = v.juge === null ? '—' : v.juge + ' %';
  const hero = h('section', { class: 'dt-hero dt-split', style: { boxShadow: `inset 0 0 0 1px ${v.edge}` } },
    h('div', { class: 'dt-hero-l' },
      h('span', { class: 'dt-pill' }, h('i', { style: { background: v.pillDot } }), v.pill),
      h('h2', { class: 'dt-hero-t' }, v.titre),
      h('p', { class: 'dt-hero-p' }, v.texte)),
    h('div', { class: 'dt-hero-r' },
      h('div', { class: 'dt-gauge' },
        h('div', { class: 'dt-gauge-h' }, h('span', null, narrow ? 'Chances que B rapporte plus' : 'Chances que B rapporte plus par visiteur'), h('b', null, juge)),
        h(Jauge, { v: v.juge }),
        h('div', { class: 'dt-gauge-l' }, h('span', null, 'A gagne sous 5 %'), h('span', null, narrow ? 'B au-delà de 95 %' : 'B gagne au-delà de 95 %'))),
      h('div', { class: 'dt-prog' },
        h('div', { class: 'dt-prog-h' }, h('span', null, 'Visiteurs dans le test'), h('b', null, v.progres)),
        h('div', { class: 'dt-prog-bar' }, h('i', { style: { width: v.progresW } })),
        h('div', { class: 'dt-prog-r' }, v.rythme))));

  const COLS = 'minmax(0, 2.2fr) minmax(0, 1.6fr) minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.5fr)';
  const armCell = (val, p, w, c) => h('div', null,
    h('div', { class: 'dt-num' }, h('span', { class: 'dt-big' }, val), h('span', { class: 'dt-mut' }, p)),
    h('div', { style: { marginTop: '6px' } }, Bar(w, c)));
  const chanceCell = (c) => h('div', { class: 'dt-chance' },
    h('b', null, c === null ? '—' : c + ' %'),
    c === null ? null : h('span', { class: 'dt-chance-bar' }, h('span', { class: 'dt-chance-mid' }), h('span', { class: 'dt-chance-dot', style: { left: c + '%', background: c >= 50 ? B_C : A_C } })));
  const etapes = narrow
    ? Card('dt-pad-m',
      h('div', { class: 'dt-ctitle dt-ctitle-s' }, h('h2', null, 'Étape par étape'), h('span', { class: 'dt-ab-keys' }, h('b', { style: { color: A_C } }, 'A'), h('b', { style: { color: B_C } }, 'B'))),
      v.rows.map((r, i) => h('div', { class: 'dt-mstep' + (r.juge ? ' dt-juge' : '') + (i === 0 ? ' dt-first' : '') },
        h('div', { class: 'dt-mstep-h' }, h('span', null, r.label),
          h('span', null, h('b', { style: { color: r.dc } }, r.d === '—' ? '' : r.d), r.d !== '—' && r.c !== null ? ' · ' : '', r.c === null ? '' : `${r.c} % B mieux`)),
        h('div', { class: 'dt-mstep-g' },
          h('b', { style: { color: A_C } }, 'A'), Bar(r.aw, A_C, 6), h('span', { class: 'dt-r' }, h('b', null, r.a), h('span', { class: 'dt-mut' }, r.ap ? ' · ' + r.ap : '')),
          h('b', { style: { color: B_C } }, 'B'), Bar(r.bw, B_C, 6), h('span', { class: 'dt-r' }, h('b', null, r.b), h('span', { class: 'dt-mut' }, r.bp ? ' · ' + r.bp : ''))))))
    : Card('dt-pad-t',
      h('div', { class: 'dt-ctitle' }, h('h2', null, 'Étape par étape'), h('span', { class: 'dt-legend' }, Key(A_C, 'A · le parcours d’avant'), Key(B_C, 'B · l’onboarding'))),
      Th(COLS, ['ÉTAPE', 'A', 'B', 'ÉCART', 'CHANCES QUE B FASSE MIEUX'].map((x) => h('span', null, x)), 'dt-th dt-th-pad'),
      v.rows.map((r) => Tr(COLS, 'dt-tr-ab' + (r.juge ? ' dt-juge' : ''),
        h('div', null, h('div', { class: 'dt-lab' }, r.label), h('div', { class: 'dt-sub' }, r.sub)),
        armCell(r.a, r.ap, r.aw, A_C), armCell(r.b, r.bp, r.bw, B_C),
        h('span', { class: 'dt-delta', style: { color: r.dc } }, r.d),
        chanceCell(r.c))));

  const DC = narrow ? 'minmax(0, 1fr) 64px 64px' : 'minmax(0, 1fr) 76px 76px';
  const delais = Card(narrow ? 'dt-pad-m' : 'dt-pad',
    Th(DC, [h('h2', null, 'Délais, en médiane'), h('span', { class: 'dt-th-r dt-strong', style: { color: A_C } }, 'A'), h('span', { class: 'dt-th-r dt-strong', style: { color: B_C } }, 'B')], 'dt-chead'),
    v.delais.map(([l, a, b]) => Tr(DC, narrow ? 'dt-tr-48 dt-tr-s' : 'dt-tr-52', h('span', { class: 'dt-mut' }, l), h('b', { class: 'dt-tr-r' }, a), h('b', { class: 'dt-tr-r' }, b))));

  const SC = narrow ? 'minmax(0, 1fr) 64px 64px 56px' : 'minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))';
  const sep = narrow ? '/' : ' / ';
  const duo = (a, b) => h('span', { class: 'dt-tr-r' }, h('span', { style: { color: A_C } }, a), h('span', { style: { color: '#5B616C' } }, sep), h('span', { style: { color: B_C } }, b));
  const segments = v.segments.map((s) => Card(narrow ? 'dt-pad-m' : 'dt-pad-t',
    Th(SC, [h('h2', null, s.titre), right('Visiteurs'), right('Inscrits'), right('Payés')], 'dt-chead'),
    s.lignes.map((l) => Tr(SC, 'dt-tr-48', h('span', { class: 'dt-soft' }, l.nom), duo(l.v0, l.v1), duo(l.i0, l.i1), duo(l.p0, l.p1)))));

  const courbe = Card(narrow ? 'dt-pad-m dt-pad-b' : 'dt-pad',
    narrow ? h('h2', { class: 'dt-h2-m' }, 'Inscrits cumulés, par jour')
      : h('div', { class: 'dt-ctitle' }, h('h2', null, 'Inscrits et payés, cumulés par jour'), h('span', { class: 'dt-legend' }, h('span', null, 'Trait plein : inscrits'), h('span', null, 'Pointillé : payés'))),
    h(Courbe, { c: v.courbe, narrow }));

  return h('main', { class: 'dt-main' },
    h(Head, { title: narrow ? 'Test A/B · l’onboarding' : 'Test A/B · l’onboarding avant le paywall', sub: narrow ? `${v.periode} · B : /plan` : `${v.periode} · A : le parcours d’avant · B : l’onboarding /plan` },
      h('div', { class: 'dt-filters' }, segs)),
    hero, etapes,
    narrow ? [courbe, delais] : h('div', { class: 'dt-row-chart' }, courbe, delais),
    narrow ? segments : h('div', { class: 'dt-row-2' }, segments));
}

// ─── Onboarding B ───
function Onboarding({ data, hideTests, narrow, depuis, periode }) {
  const [langue, setLangue] = useState(null);
  const o = useMemo(() => computeOnboarding(data, { hideTests, langue, depuis }), [data, hideTests, langue, depuis]);
  const pc = (e) => (e.top ? '#FF8A8A' : e.partis >= 4 ? '#E6E9EF' : '#9AA3B2');
  const hero = h('section', { class: 'dt-hero dt-split dt-hero-c' },
    h('div', { class: 'dt-hero-l' },
      h('span', { class: 'dt-kicker' }, 'Le plus gros départ'),
      h('h2', { class: 'dt-hero-t' }, o.titre),
      o.texte ? h('p', { class: 'dt-hero-p' }, o.texte) : null),
    h('div', { class: 'dt-chiffres' }, o.chiffres.map(([l, val]) => h('div', null, h('span', null, l), h('b', null, val)))));
  const EC = narrow ? 'minmax(0, 1fr) 92px 44px' : '32px minmax(0, 1.4fr) minmax(0, 3fr) 110px 110px';
  const ecrans = narrow
    ? Card('dt-pad-m',
      Th(EC, [h('h2', null, 'Où ils partent'), right('L’ont vu', 'dt-th-r dt-th-s'), right('Partis', 'dt-th-r dt-th-s')], 'dt-chead'),
      o.ecrans.map((e) => Tr(EC, 'dt-tr-52 dt-tr-s' + (e.top ? ' dt-top' : ''),
        h('div', { style: { minWidth: 0 } }, h('div', { class: 'dt-lab-s' }, h('span', { class: 'dt-faint' }, e.n + '  '), e.nom), h('div', { style: { marginTop: '6px' } }, Bar(e.w, B_C))),
        h('span', { class: 'dt-tr-r' }, h('b', null, num(e.vus)), h('span', { class: 'dt-mut' }, ' · ' + e.p)),
        h('b', { class: 'dt-tr-r', style: { color: pc(e) } }, num(e.partis)))))
    : Card('dt-pad-t',
      h('div', { class: 'dt-ctitle' }, h('h2', null, 'Où ils partent'), h('span', { class: 'dt-note' }, `Sur ${num(o.N)} entré${o.N > 1 ? 's' : ''}`)),
      Th(EC, [h('span', null, 'N°'), h('span', null, 'ÉCRAN'), h('span', null, 'L’ONT VU'), right('PARTIS ICI'), right('TEMPS MÉDIAN')], 'dt-th dt-th-pad'),
      o.ecrans.map((e) => Tr(EC, 'dt-tr-48 dt-tr-pad' + (e.top ? ' dt-top' : ''),
        h('span', { class: 'dt-faint' }, e.n), h('b', null, e.nom),
        h('div', { class: 'dt-barline' }, Bar(e.w, B_C, 8), h('span', { class: 'dt-tr-r', style: { width: '88px' } }, h('b', null, num(e.vus)), h('span', { class: 'dt-mut' }, ' · ' + e.p))),
        h('b', { class: 'dt-tr-r', style: { color: pc(e) } }, num(e.partis)),
        h('span', { class: 'dt-tr-r dt-mut' }, e.t))));
  const QC = narrow ? 'minmax(0, 1fr) 40px 32px' : 'minmax(0, 1fr) 64px 56px';
  const questions = Card(narrow ? 'dt-pad-m dt-pad-b' : 'dt-pad',
    h('div', { class: 'dt-ctitle dt-ctitle-l' }, h('h2', null, narrow ? 'Ce qu’ils répondent' : 'Ce qu’ils répondent, et qui s’inscrit'), h('span', { class: 'dt-note' }, narrow ? 'Réponses · inscrits' : 'Ont répondu · inscrits')),
    h('div', { class: 'dt-questions' }, o.questions.map((q) => h('div', null,
      h('div', { class: 'dt-q-h' }, h('b', null, q.titre), h('span', null, q.total)),
      q.rep.map((r) => Tr(QC, narrow ? 'dt-tr-44 dt-tr-s' : 'dt-tr-40 dt-tr-s',
        h('div', { style: { minWidth: 0 } }, h('div', { class: 'dt-soft dt-ell' }, r.l), h('div', { style: { marginTop: '4px' } }, Bar(r.w, '#9AA3B2', 3))),
        h('span', { class: 'dt-tr-r dt-mut' }, num(r.n)),
        h('b', { class: 'dt-tr-r', style: { color: r.i > 0 ? B_C : '#8A93A3' } }, num(r.i))))))));
  return h('main', { class: 'dt-main' },
    h(Head, { title: 'Onboarding B, écran par écran', sub: narrow ? o.sousCourt : o.sous },
      h('div', { class: 'dt-filters' }, periode,
        h(Seg, { label: 'Langue', value: langue, onChange: setLangue, full: narrow, options: [[null, 'Toutes langues'], ['fr', 'Français'], ['en', 'Anglais']] }))),
    hero, ecrans, questions);
}

// ─── Activation ───
function Activation({ data, hideTests, narrow, depuis, periode }) {
  const [bras, setBras] = useState(null);
  const a = useMemo(() => computeActivation(data, { hideTests, bras, depuis }), [data, hideTests, bras, depuis]);
  const kpis = h('div', { class: 'dt-kpis' }, a.kpis.map(([l, val, s]) => h('div', { class: 'dt-kpi' },
    h('span', { class: 'dt-kpi-l' }, l), h('span', { class: 'dt-kpi-v', style: { color: a.vide ? '#5B616C' : '#FFFFFF' } }, val), h('span', { class: 'dt-kpi-s' }, s))));
  const head = h(Head, { title: 'Ce qu’ils font dans l’app', sub: a.sous },
    h('div', { class: 'dt-filters' }, periode,
      h(Seg, { label: 'Bras', value: bras, onChange: setBras, full: narrow, options: [[null, 'A et B'], ['A', 'Bras A'], ['B', 'Bras B']] })));
  if (a.vide) {
    const avant = a.avant === 0 ? '' : a.avant === 1 ? ' L’inscrit d’avant n’a laissé que son inscription et ses paiements.' : ` Les ${num(a.avant)} inscrits d’avant n’ont laissé que leur inscription et leurs paiements.`;
    return h('main', { class: 'dt-main' }, head, kpis,
      h('section', { class: 'dt-card dt-vide' },
        h('span', { class: 'dt-vide-ic' }, svg(TARGET, 26)),
        h('h2', null, a.jalon ? `Aucun inscrit depuis le ${ddh(a.debut)}` : `La mesure démarre le ${dd(a.debut)}`),
        h('p', null, a.jalon ? 'Les premiers chiffres arrivent avec le prochain inscrit.' : `Chaque action dans l’app est notée à partir de cette date.${avant} Les premiers chiffres arrivent avec le prochain inscrit.`)));
  }
  const PC = narrow ? 'minmax(0, 1fr) 84px 44px' : 'minmax(0, 1fr) 90px 90px';
  const premiere = Card(narrow ? 'dt-pad-m' : 'dt-pad-t',
    Th(PC, [h('h2', null, 'Leur première action'), right('Inscrits', narrow ? 'dt-th-r dt-th-s' : 'dt-th-r'), right(narrow ? 'Payé' : 'Ont payé', narrow ? 'dt-th-r dt-th-s' : 'dt-th-r')], 'dt-chead'),
    a.premiere.map((r) => Tr(PC, 'dt-tr-52' + (narrow ? ' dt-tr-s' : ''),
      h('div', null, h('div', { class: 'dt-soft' }, r.l), h('div', { style: { marginTop: '6px' } }, Bar(r.w, r.k === 'aucune' ? '#5B616C' : B_C))),
      h('span', { class: 'dt-tr-r' }, h('b', null, num(r.n)), h('span', { class: 'dt-mut' }, ' · ' + r.p)),
      h('b', { class: 'dt-tr-r', style: { color: r.pay ? B_C : '#8A93A3' } }, num(r.pay)))));
  const BC = narrow ? 'minmax(0, 1fr) 64px 64px' : 'minmax(0, 1fr) 80px 80px';
  const parBras = Card(narrow ? 'dt-pad-m' : 'dt-pad-t',
    Th(BC, [h('h2', null, 'Par bras'), h('span', { class: 'dt-th-r dt-strong', style: { color: A_C } }, `A · ${num(a.parBras.nA)}`), h('span', { class: 'dt-th-r dt-strong', style: { color: B_C } }, `B · ${num(a.parBras.nB)}`)], 'dt-chead'),
    a.parBras.lignes.map(([l, x, y]) => Tr(BC, (narrow ? 'dt-tr-48 dt-tr-s' : 'dt-tr-52'), h('span', { class: 'dt-mut' }, l), h('b', { class: 'dt-tr-r' }, x), h('b', { class: 'dt-tr-r' }, y))));
  const VC = narrow ? 'minmax(0, 1fr) 48px 56px' : 'minmax(0, 2fr) minmax(0, 2fr) 110px 110px 120px';
  const verrous = narrow
    ? Card('dt-pad-m',
      Th(VC, [h('h2', null, 'Le verrou qui fait payer'), right('Clics', 'dt-th-r dt-th-s'), right('Payé', 'dt-th-r dt-th-s')], 'dt-chead'),
      a.verrous.length === 0 ? h('p', { class: 'dt-rien' }, 'Aucun verrou touché pour l’instant.') : a.verrous.map((r) => Tr(VC, 'dt-tr-52 dt-tr-s',
        h('div', null, h('div', { class: 'dt-soft' }, r.l), h('div', { style: { marginTop: '6px' } }, Bar(r.w, B_C))),
        h('span', { class: 'dt-tr-r dt-mut' }, num(r.clics)), h('b', { class: 'dt-tr-r' }, num(r.pay)))))
    : Card('dt-pad-t',
      Th(VC, [h('h2', null, 'En aperçu, le verrou qui fait payer'), h('span'), right('Clics'), right('Personnes'), right('Ont payé après')], 'dt-chead'),
      a.verrous.length === 0 ? h('p', { class: 'dt-rien' }, 'Aucun verrou touché pour l’instant.') : a.verrous.map((r) => Tr(VC, 'dt-tr-52',
        h('span', { class: 'dt-lock' }, svg(LOCK, 16), r.l), Bar(r.w, B_C, 6),
        h('span', { class: 'dt-tr-r dt-mut' }, num(r.clics)), h('span', { class: 'dt-tr-r dt-mut' }, num(r.pers)), h('b', { class: 'dt-tr-r' }, num(r.pay)))));
  const cell = (x) => h('span', { class: 'dt-cell', style: x === null ? { background: 'rgba(255,255,255,0.02)', color: '#8A93A3' } : { background: `rgba(76,154,255,${(0.08 + (x / 100) * 1.2).toFixed(2)})`, color: '#FFFFFF' } }, x === null ? '' : x + ' %');
  const CC = narrow ? 'minmax(0, 1fr) repeat(4, 44px)' : 'minmax(0, 1.6fr) 72px repeat(4, minmax(0, 1fr))';
  const J = ['J+1', 'J+7', 'J+14', 'J+30'].map((x) => h('span', { class: 'dt-th-c' + (narrow ? ' dt-th-s' : '') }, x));
  const cohortes = Card(narrow ? 'dt-pad-m' : 'dt-pad-t',
    Th(CC, narrow ? [h('h2', null, 'Qui revient'), ...J] : [h('h2', null, 'Qui revient'), right('Inscrits'), ...J], 'dt-chead dt-gap8'),
    a.cohortes.map((r) => Tr(CC, 'dt-tr-48 dt-gap8' + (narrow ? ' dt-tr-xs' : ''),
      narrow ? h('span', { class: 'dt-soft' }, r.l, h('span', { class: 'dt-faint' }, ' · ' + num(r.n))) : h('span', { class: 'dt-soft' }, r.l),
      narrow ? null : h('span', { class: 'dt-tr-r dt-mut' }, num(r.n)),
      r.cells.map(cell))));
  const abonnes = Card(narrow ? 'dt-pad-m' : 'dt-pad-t',
    narrow ? h('h2', { class: 'dt-h2-m dt-h2-tight' }, 'Les abonnés, cette semaine') : h('div', { class: 'dt-ctitle dt-ctitle-s' }, h('h2', null, 'Les abonnés, cette semaine'), h('span', { class: 'dt-note dt-faint' }, 'Médiane par abonné')),
    a.abonnes.map(([l, val]) => h('div', { class: 'dt-kv' + (narrow ? ' dt-kv-s' : '') }, h('span', null, l), h('b', null, val))));
  return h('main', { class: 'dt-main' }, head, kpis,
    narrow ? [premiere, parBras] : h('div', { class: 'dt-split dt-row-75' }, premiere, parBras),
    verrous,
    narrow ? [cohortes, abonnes] : h('div', { class: 'dt-split dt-row-75' }, cohortes, abonnes));
}

// ─── Provenance ───
function Provenance({ data, hideTests, narrow, depuis, periode }) {
  const [period, setPeriod] = useState('30');
  const p = useMemo(() => computeProvenance(data, { hideTests, period, depuis }), [data, hideTests, period, depuis]);
  const head = h(Head, { title: 'D’où ils viennent', sub: narrow ? p.sousCourt : p.sous },
    h('div', { class: 'dt-filters' }, periode,
      h(Seg, { label: 'Jours', value: period, onChange: setPeriod, full: narrow, options: [['7', narrow ? '7 j' : '7 jours'], ['30', narrow ? '30 j' : '30 jours'], ['tout', 'Tout']] })));
  const legend = h('span', { class: 'dt-legend dt-legend-s' + (narrow ? ' dt-legend-wrap' : '') }, p.origines.map((o) => h('span', null, h('i', { style: { background: o.c } }), o.court)));
  const H = narrow ? 140 : 200;
  const barres = h('div', { class: 'dt-stack', style: { height: H + 'px', gap: narrow ? '3px' : '4px' } },
    p.jours.map((j) => h('div', { title: `${j.d} · ${num(j.parts.reduce((s, x) => s + x.n, 0))}` },
      j.parts.map((x) => h('i', { style: { background: x.c, height: Math.max(1, x.f * (H - 8)).toFixed(1) + 'px' } })))));
  const ticks = h('div', { class: 'dt-ticks' }, (narrow ? p.ticks.trois : p.ticks.cinq).map((t) => h('span', null, t)));
  if (narrow) {
    const OC = 'minmax(0, 1fr) 64px 44px 64px';
    const SC = 'minmax(0, 1fr) 64px 56px 64px';
    return h('main', { class: 'dt-main' }, head,
      h('section', { class: 'dt-hero dt-hero-m' }, h('h2', { class: 'dt-hero-t' }, p.titre), p.texte ? h('p', { class: 'dt-hero-p' }, p.texte) : null),
      Card('dt-pad-m',
        Th(OC, [h('h2', null, 'Par origine'), right('Visiteurs', 'dt-th-r dt-th-s'), right('Payés', 'dt-th-r dt-th-s'), right('€ / visit.', 'dt-th-r dt-th-s')], 'dt-chead'),
        p.origines.map((o) => Tr(OC, 'dt-tr-60 dt-tr-s',
          h('div', { style: { minWidth: 0 } }, h('div', { class: 'dt-orig dt-soft' }, h('i', { style: { background: o.c } }), o.l), h('div', { class: 'dt-orig-s' }, `${o.i} inscrits · ${o.r}`)),
          h('b', { class: 'dt-tr-r' }, o.v), h('span', { class: 'dt-tr-r dt-mut' }, o.p), h('b', { class: 'dt-tr-r', style: { color: o.rc } }, o.rpvT)))),
      Card('dt-pad-m dt-pad-b', h('h2', { class: 'dt-h2-m dt-h2-flat' }, 'Visiteurs par jour'), legend, barres, ticks),
      p.segments.map((s) => Card('dt-pad-m',
        Th(SC, [h('h2', null, s.titre), right('Visiteurs', 'dt-th-r dt-th-s'), right('Inscrits', 'dt-th-r dt-th-s'), right('€ / visit.', 'dt-th-r dt-th-s')], 'dt-chead'),
        s.lignes.map((l) => Tr(SC, 'dt-tr-48 dt-tr-s', h('span', { class: 'dt-soft' }, l.nom), h('b', { class: 'dt-tr-r' }, l.v), h('span', { class: 'dt-tr-r dt-mut' }, l.i), h('b', { class: 'dt-tr-r' }, l.r))))));
  }
  const OC = 'minmax(0, 1.6fr) minmax(0, 2fr) 96px 96px 120px 120px';
  const SC = 'minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))';
  return h('main', { class: 'dt-main' }, head,
    h('section', { class: 'dt-hero dt-hero-prov' },
      h('span', { class: 'dt-kicker' }, 'Ce qui rapporte le plus par visiteur'),
      h('h2', { class: 'dt-hero-t dt-prov-t' }, p.titre),
      Th(OC, [h('span', null, 'ORIGINE'), h('span', null, 'VISITEURS'), right('INSCRITS'), right('PAYÉS'), right('REVENU'), right('PAR VISITEUR')], 'dt-th dt-th-flat'),
      p.origines.map((o) => Tr(OC, 'dt-tr-56',
        h('b', { class: 'dt-orig' }, h('i', { style: { background: o.c } }), o.l),
        h('div', { class: 'dt-barline' }, Bar(o.w, o.c, 8), h('span', { class: 'dt-tr-r', style: { width: '44px' } }, o.v)),
        h('span', { class: 'dt-tr-r' }, h('b', null, o.i), h('span', { class: 'dt-mut' }, ' · ' + o.ip)),
        h('b', { class: 'dt-tr-r' }, o.p),
        h('span', { class: 'dt-tr-r dt-mut' }, o.r),
        h('span', { class: 'dt-tr-r dt-rpv', style: { color: o.rc } }, o.rpvT)))),
    h('div', { class: 'dt-split dt-row-75' },
      Card('dt-pad', h('div', { class: 'dt-ctitle dt-ctitle-l' }, h('h2', null, 'Visiteurs par jour, par origine'), legend), barres, ticks),
      Card('dt-pad-t', p.segments.map((s) => h('div', { class: 'dt-seg-block' },
        Th(SC, [h('h2', null, s.titre), right('Visiteurs'), right('Inscrits'), right('Par visiteur')], 'dt-chead'),
        s.lignes.map((l) => Tr(SC, 'dt-tr-48', h('span', { class: 'dt-soft' }, l.nom), h('span', { class: 'dt-tr-r dt-mut' }, l.v), h('span', { class: 'dt-tr-r dt-mut' }, l.i), h('b', { class: 'dt-tr-r' }, l.r))))))));
}

// ─── Personnes et parcours ───
const STATUTS = { paye: ['rgba(92,211,148,0.14)', '#5CD394'], clic: ['rgba(245,185,65,0.14)', '#F5B941'], insc: ['rgba(255,255,255,0.06)', '#9AA3B2'] };
const STATUTS_M = { ...STATUTS, insc: ['rgba(255,255,255,0.08)', '#C9D1DC'] };
const FILTRES = [['tous', 'Tous'], ['payes', 'Payés'], ['clic', 'Ont cliqué sur payer'], ['inscrits', 'Inscrits seulement']];
const PAS = 12;

function Parcours({ row, data, client, narrow, onClose }) {
  const [perso, setPerso] = useState(undefined);
  useEffect(() => {
    let on = true;
    setPerso(undefined);
    client.query(api.mesure.personne, { u: row.id }).then((x) => on && setPerso(x)).catch(() => on && setPerso(null));
    return () => { on = false; };
  }, [row.id]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const P = perso ? computeParcours(row, perso, data) : null;
  const pills = [
    row.bras !== '—' ? h('span', { class: 'dt-chip dt-chip-b' }, `Bras ${row.bras}`) : null,
    ...[row.langue, row.appareil, row.origineLong].filter((x) => x && x !== '—').map((x) => h('span', { class: 'dt-chip' }, x)),
  ];
  const body = [
    h('span', { class: 'dt-p-statut', style: { color: STATUTS[row.statut][1] } }, row.statutL),
    h(narrow ? 'h1' : 'h2', { class: 'dt-p-mail' }, row.mail),
    h('div', { class: 'dt-chips' }, pills),
    h('div', { class: 'dt-p-stats' }, (P ? P.stats : [['Arrivée → payé', '—'], ['Jours actifs', '—'], ['Payé', '—']]).map(([l, val]) => h('div', null, h('span', null, l), h('b', null, val)))),
    perso === undefined ? h('p', { class: 'dt-rien' }, 'Chargement du parcours…')
      : perso === null ? h('p', { class: 'dt-rien' }, 'Le parcours n’a pas pu être chargé.')
        : P.jours.map((j) => h('div', { class: 'dt-jour' },
          h('div', { class: 'dt-jour-t' }, j.jour),
          j.ev.map((e) => h('div', { class: 'dt-ev' },
            h('span', { class: 'dt-ev-h' }, e.h),
            h('span', { class: 'dt-ev-dot', style: { background: e.k === 'pay' ? '#5CD394' : e.k === 'key' ? B_C : '#5B616C' } }),
            h('span', { style: { color: e.k ? '#FFFFFF' : A_C, fontWeight: e.k ? 600 : 400 } }, e.t))))),
  ];
  if (narrow) {
    return h('div', { class: 'dt-full', role: 'dialog', 'aria-label': 'Parcours de la personne' },
      h('header', { class: 'dt-full-top' }, h('button', { type: 'button', class: 'dt-back', onClick: onClose }, svg(BACK, 18), 'Personnes')),
      h('main', { class: 'dt-full-main' }, body));
  }
  return [
    h('div', { class: 'dt-veil', onClick: onClose }),
    h('aside', { class: 'dt-panel', 'aria-label': 'Parcours de la personne' },
      h('button', { type: 'button', class: 'dt-close', 'aria-label': 'Fermer', onClick: onClose }, svg(CLOSE, 18)),
      body),
  ];
}

function Personnes({ data, hideTests, narrow, client, compact, depuis, periode }) {
  const [q, setQ] = useState('');
  const [filtre, setFiltre] = useState('tous');
  const [n, setN] = useState(PAS);
  const [open, setOpen] = useState(null);
  const P = useMemo(() => computePersonnes(data, { hideTests, filtre, q, depuis }), [data, hideTests, filtre, q, depuis]);
  useEffect(() => setN(PAS), [filtre, q, hideTests, depuis]);
  const shown = P.lignes.slice(0, n);
  const rest = P.lignes.length - shown.length;
  const row = open ? P.lignes.find((r) => r.id === open) || null : null;
  const search = h('label', { class: 'dt-search' + (narrow ? ' dt-search-m' : '') }, svg(SEARCH, 16),
    h('input', { type: 'search', placeholder: 'Chercher un e-mail', 'aria-label': 'Chercher un e-mail', value: q, onInput: (e) => setQ(e.currentTarget.value) }));
  const plus = rest > 0 ? h('button', { type: 'button', class: narrow ? 'dt-more-m' : 'dt-more', onClick: () => setN(P.lignes.length) }, `Voir ${rest > 1 ? `les ${num(rest)} autres` : 'l’autre'}`) : null;
  const aucun = P.lignes.length === 0 ? h('p', { class: 'dt-rien dt-rien-c' }, q ? 'Aucun e-mail ne correspond.' : 'Personne dans ce filtre.') : null;
  let liste;
  if (compact) {
    liste = h('div', { class: 'dt-cards' }, aucun, shown.map((r) => h('button', { type: 'button', class: 'dt-pcard', onClick: () => setOpen(r.id) },
      h('div', { class: 'dt-pcard-h' }, h('b', null, r.mail), h('span', { class: 'dt-statut', style: { background: STATUTS_M[r.statut][0], color: STATUTS_M[r.statut][1] } }, r.court)),
      h('div', { class: 'dt-pcard-m' }, h('b', { style: { color: r.bras === 'B' ? B_C : A_C } }, r.bras === '—' ? 'Hors test' : `Bras ${r.bras}`), ` · ${r.langue} · ${r.appareil} · ${r.origine}`),
      h('div', { class: 'dt-pcard-f' }, h('span', null, `${dd(r.t)} ${hm(r.t)} · ${r.action}`), h('span', null, r.vu)))), plus);
  } else {
    const C = '110px minmax(0, 1.6fr) 56px minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1.3fr) 120px';
    liste = Card('dt-pad-p',
      Th(C, ['ARRIVÉE', 'PERSONNE', 'BRAS', 'LANGUE · APPAREIL', 'ORIGINE', 'OÙ ELLE EN EST', '1RE ACTION'].map((x) => h('span', null, x)).concat(right('DERNIER PASSAGE')), 'dt-th dt-th-p'),
      aucun,
      shown.map((r, i) => h('button', { type: 'button', class: 'dt-tr dt-tr-56 dt-prow' + (i === 0 ? ' dt-first' : '') + (r.id === open ? ' dt-sel' : ''), style: G(C), onClick: () => setOpen(r.id) },
        h('span', { class: 'dt-mut' }, `${dd(r.t)} ${hm(r.t)}`),
        h('b', { class: 'dt-ell' }, r.mail),
        h('b', { style: { color: r.bras === 'B' ? B_C : A_C } }, r.bras),
        h('span', { class: 'dt-mut' }, r.langue === '—' ? '—' : `${r.langue} · ${r.appareil}`),
        h('span', { class: 'dt-mut' }, r.origine),
        h('span', null, h('span', { class: 'dt-statut', style: { background: STATUTS[r.statut][0], color: STATUTS[r.statut][1] } }, r.statutL)),
        h('span', { class: 'dt-soft' }, r.action),
        h('span', { class: 'dt-tr-r dt-faint' }, r.vu))),
      plus ? h('div', { class: 'dt-more-row' }, plus) : null);
  }
  return h('main', { class: 'dt-main' },
    h(Head, { title: 'Personnes', sub: narrow ? P.sousCourt : P.sous },
      narrow ? periode : h('div', { class: 'dt-filters dt-filters-c' }, periode, search, h(Seg, { label: 'Filtre', value: filtre, onChange: setFiltre, options: FILTRES }))),
    narrow ? [search, h('div', { class: 'dt-chipbar', role: 'tablist', 'aria-label': 'Statut' }, FILTRES.map(([k, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': filtre === k, class: filtre === k ? 'on' : '', onClick: () => setFiltre(k) }, l)))] : null,
    liste,
    row ? h(Parcours, { row, data, client, narrow, onClose: () => setOpen(null) }) : null);
}

// ─── La page ───
const PAGE_OF = { ab: AB, onboarding: Onboarding, activation: Activation, provenance: Provenance, personnes: Personnes };

export default function Detail({ hideTests, narrow }) {
  const client = useConvex();
  const [data, setData] = useState(undefined);
  const [page, setPageState] = useState(() => {
    const m = typeof location !== 'undefined' ? /^#detail\/(\w+)/.exec(location.hash) : null;
    return m && PAGE_OF[m[1]] ? m[1] : 'ab';
  });
  const [compact, setCompact] = useState(typeof window !== 'undefined' && window.innerWidth < 1100);
  useEffect(() => {
    let on = true;
    client.query(api.mesure.detail, {}).then((d) => on && setData(d)).catch(() => on && setData(null));
    const onR = () => setCompact(window.innerWidth < 1100);
    window.addEventListener('resize', onR);
    return () => { on = false; window.removeEventListener('resize', onR); };
  }, [client]);
  const setPage = (p) => {
    setPageState(p);
    history.replaceState(null, '', p === 'ab' ? '#detail' : '#detail/' + p);
    window.scrollTo(0, 0);
  };
  // La période, commune aux cinq pages : sur ordinateur, au bout des onglets ; plus étroit, en tête de chaque page.
  const [depuis, setDepuis] = useState(DEPUIS);
  const periode = h(Seg, { label: 'Période', value: depuis, onChange: setDepuis, full: narrow, options: PERIODES });
  return h('div', { class: 'dt' + (narrow ? ' dt-narrow' : '') },
    h('nav', { class: 'dt-nav', 'aria-label': 'Détail' }, h('div', { class: 'dt-nav-in' },
      PAGES.map(([k, l]) => h('button', { type: 'button', class: page === k ? 'on' : '', 'aria-current': page === k ? 'page' : undefined, onClick: () => setPage(k) }, l)),
      compact ? null : h('div', { style: { marginLeft: 'auto', alignSelf: 'center', flexShrink: 0 } }, periode))),
    data === undefined ? h('div', { class: 'dt-wait', 'aria-busy': 'true' }, 'Chargement du détail…')
      : data === null ? h('div', { class: 'dt-wait' }, 'Le détail n’a pas pu être chargé. Recharge la page.')
        : h(PAGE_OF[page], { data, hideTests, narrow, client, compact, depuis, periode: compact ? periode : null }));
}
