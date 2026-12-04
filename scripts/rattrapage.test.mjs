// Le rattrapage de la mesure détaillée depuis PostHog (convex/rattrapage.ts, rattrapageMath.ts ; 04/12/2026).
//   node scripts/rattrapage.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { checker, load, memDb, root } from './test-kit.mjs';

const { ok, end } = checker();
const R = await load(path.join(root, 'convex/rattrapage.ts'));
const M = await load(path.join(root, 'convex/rattrapageMath.ts'));
const { applyPage } = await load(path.join(root, 'convex/mesureMath.ts'));

const V1 = '11111111-1111-4111-8111-111111111111';
const V2 = '22222222-2222-4222-8222-222222222222';
const V3 = '33333333-3333-4333-8333-333333333333';
const T = Date.UTC(2026, 10, 28, 10, 0, 0);
const MIN = 60_000;
// Une ligne telle que HogQL la rend : event, distinct_id, ms, bras, force, langue, appareil, ecran, question, reponse, formule.
let uuid = 0;
const row = (event, distinct, t, bras, o = {}) => [event, distinct, t, bras, o.force ?? null, o.langue ?? 'fr', o.appareil ?? null, o.ecran ?? null, o.question ?? null, o.reponse ?? null, o.formule ?? null, `u-${String(++uuid).padStart(6, '0')}`];

// ─── Les règles pures ───
{
  const l = M.lireLigne(row('onboarding_vu', V1, T, 'B', { ecran: 'niche', force: 'true' }));
  ok(l && l.event === 'onboarding_vu' && l.distinct === V1 && l.t === T && l.bras === 'B' && l.forced === true && l.props.ecran === 'niche' && l.props.langue === 'fr' && !('appareil' in l.props),
    `une ligne HogQL se lit (bras, forcé, propriétés présentes seulement) (${JSON.stringify(l)})`);
  ok(M.lireLigne(['x']) === null && M.lireLigne(row('ab_exposition', '', T, 'A')) === null && M.lireLigne(row('ab_exposition', V1, 'pas une date', 'A')) === null, 'une ligne illisible est écartée');
  ok(M.lireLigne(row('ab_exposition', V1, String(T), 'C')).bras === null, 'un bras inconnu se lit null (puis écarté au rejeu)');

  const q = M.requeteEvenements(M.LANCEMENT, T, 5000);
  const qx = M.requeteEvenements(T, T + 1, 10, ['0193a1b2-aaaa-7bbb-8ccc-0123456789ab', "x'); DROP --"]);
  ok(qx.includes("NOT IN ('0193a1b2-aaaa-7bbb-8ccc-0123456789ab', 'xDROP--')"), `les événements déjà lus à la même milliseconde sont exclus, uuid nettoyés (${qx.slice(qx.indexOf('NOT IN'), qx.indexOf('ORDER'))})`);
  ok(q.includes(`>= ${M.LANCEMENT}`) && q.includes(`< ${T}`) && q.includes('LIMIT 5000') && !q.includes('OFFSET') && q.includes("'ab_exposition'") && q.includes("'paiement_commence'") && !q.includes("'inscription'") && /toString\(uuid\) FROM/.test(q),
    'la requête : du lancement au début de la mesure, par pages sans OFFSET (refusé par PostHog), uuid en dernière colonne');
  ok(M.LANCEMENT === Date.UTC(2026, 10, 27), 'le lancement : le 27/11/2026');

  // Rejeu : dans l'ordre du temps, un compte (événement envoyé depuis l'app) ramené à son visiteur.
  const USER = 'k17abcdefghijklmnopqrstu';
  const lignes = [
    row('paywall_vu', USER, T + 9 * MIN, 'A'),
    row('ab_exposition', V1, T, 'A'),
    row('ab_exposition', V2, T + MIN, 'B'),
    row('onboarding_vu', V2, T + 2 * MIN, 'B', { ecran: 'bienvenue' }),
    row('onboarding_reponse', V2, T + 3 * MIN, 'B', { question: 'objectif', reponse: 'revenu' }),
    row('ab_exposition', 'k99inconnuinconnuinconnu', T, 'A'),
    row('onboarding_vu', V3, T, null, { ecran: 'bienvenue' }),
  ].map(M.lireLigne);
  const { parVisiteur, sansVisiteur, sansBras } = M.rejouer(lignes, (d) => (d === USER ? V1 : null));
  const a = parVisiteur.get(V1), b = parVisiteur.get(V2);
  ok(a && a.doc.x === T && a.doc.paywall === T + 9 * MIN && a.doc.b === 'A' && a.traces.map((t) => t.e).join(',') === 'ab_exposition,paywall_vu',
    'l\'événement envoyé depuis l\'app (id du compte) rejoint le parcours de son navigateur, dans l\'ordre');
  ok(b && b.doc.ecrans.bienvenue === MIN && b.doc.reponses.objectif === 'revenu' && b.doc.t0 === T + MIN && b.traces.every((t) => typeof t.t === 'number'),
    'onboarding : écran vu (délai depuis le premier événement), réponse, et chaque trace garde son heure');
  ok(sansVisiteur === 1 && sansBras === 1 && !parVisiteur.has(V3), `sans visiteur connu ou sans bras : écartés et comptés (${sansVisiteur}, ${sansBras})`);
}

// ─── Fusionner = avoir tout rejoué dans l'ordre ───
{
  // Un visiteur tiré avant la mesure, revenu après : sa vie coupée en deux, à chaque endroit possible.
  const evs = [
    ['ab_exposition', {}, 0], ['onboarding_vu', { ecran: 'bienvenue' }, 1], ['onboarding_reponse', { question: 'niche', reponse: 'sante' }, 2],
    ['onboarding_vu', { ecran: 'niche' }, 3], ['onboarding_reponse', { question: 'niche', reponse: 'finance' }, 5], ['onboarding_vu', { ecran: 'objectif' }, 8],
    ['paywall_vu', {}, 9], ['onboarding_vu', { ecran: 'niche' }, 11], ['paiement_commence', { formule: 'mensuel' }, 12],
  ].map(([e, p, m]) => ({ e, p: { langue: 'fr', ...p }, t: T + m * MIN }));
  const run = (list, start) => list.reduce((d, x) => applyPage(d, { event: x.e, visitor: V1, bras: 'B', forced: false, props: x.p }, x.t), start);
  const canon = (o) => JSON.stringify(o, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));
  let identiques = 0;
  for (let k = 1; k < evs.length; k++) {
    const tout = run(evs, null), fus = M.fusionner(run(evs.slice(0, k), null), run(evs.slice(k), null));
    if (canon(fus) === canon(tout)) identiques++;
    else console.log('  coupe', k, canon(fus), canon(tout));
  }
  ok(identiques === evs.length - 1, `fusionner(avant, après) = tout rejouer, à chacune des ${evs.length - 1} coupes (${identiques})`);

  const avant = run(evs.slice(0, 3), null);
  const apres = { ...run([{ e: 'arrivee', p: { langue: 'en', appareil: 'telephone', origine: 'tiktok', page: '/plan' }, t: T + 600 * MIN }], null) };
  const f = M.fusionner(avant, apres);
  ok(f.origine === undefined && f.page === undefined, 'la provenance d\'un retour est retirée : l\'arrivée réelle est d\'avant la mesure, non vue');
  ok(f.langue === 'fr' && f.appareil === 'telephone' && f.t0 === T && f.dernier === T + 600 * MIN && f.x === T, 'langue du premier passage, appareil connu seulement depuis, t0 et tirage d\'avant');
  const force = M.fusionner(avant, applyPage(null, { event: 'ab_exposition', visitor: V1, bras: 'A', forced: true, props: {} }, T + 700 * MIN));
  ok(force.b === 'A' && force.f === true && force.x === T, 'un bras imposé ensuite (?bras=) remplace le tiré et sort le visiteur de l\'analyse');
  const robot = M.fusionner(avant, applyPage(null, { event: 'arrivee', visitor: V1, bras: null, forced: false, props: {}, robot: true }, T + 700 * MIN));
  ok(robot.robot === true && f.robot === undefined, 'un robot repéré depuis la mesure le reste après la fusion ; personne d\'autre n\'est marqué');
}

// ─── L'écriture (base en mémoire) ───
const world = () => {
  const m = memDb();
  const ctx = { db: m.db };
  return { m, ctx, write: (lots, quand = 5) => R.ecrire.handler(ctx, { lots, quand }) };
};
{
  const w = world();
  const doc = { v: V1, t0: T, dernier: T + MIN, n: 2, b: 'A', x: T };
  const r1 = await w.write([{ v: V1, doc, u: 'users|9', traces: [{ e: 'ab_exposition', p: { langue: 'fr' }, t: T }, { e: 'inscription', t: T + MIN }] }]);
  const p = w.m.rows('parcours')[0];
  ok(r1.nouveaux === 1 && p.r === 5 && p.x === T && p.u === 'users|9' && r1.comptesRelies === 1, `un visiteur d'avant : nouveau parcours, marqué rattrapé, relié à son compte (${JSON.stringify(r1)})`);
  ok(w.m.rows('traces').length === 2 && w.m.rows('traces').every((t) => t.v === V1 && typeof t.t === 'number' && t.u === undefined),
    'ses traces gardent l\'heure de l\'événement (t) et ne portent pas le compte (hors « cette semaine » des abonnés)');
  const r2 = await w.write([{ v: V1, doc, traces: [{ e: 'ab_exposition', t: T }] }]);
  ok(r2.dejaRattrapes === 1 && w.m.rows('parcours').length === 1 && w.m.rows('traces').length === 2, 'relancer ne double rien');

  // Revenu après le début de la mesure : son parcours actuel est fusionné, son compte gardé.
  await w.m.db.insert('parcours', { v: V2, t0: T + 900 * MIN, dernier: T + 905 * MIN, n: 3, b: 'B', origine: 'google', page: '/plan', u: 'users|7', ecrans: { prix: 4 * MIN } });
  const r3 = await w.write([{ v: V2, doc: { v: V2, t0: T, dernier: T + 2 * MIN, n: 2, b: 'B', x: T, ecrans: { bienvenue: MIN } }, u: 'users|8', traces: [] }]);
  const q = w.m.rows('parcours').find((d) => d.v === V2);
  ok(r3.fusionnes === 1 && q.x === T && q.t0 === T && q.n === 5 && q.u === 'users|7' && q.origine === undefined && q.ecrans.bienvenue === MIN && q.ecrans.prix === 4 * MIN + 900 * MIN && q.r === 5,
    `un visiteur revenu depuis : fusionné (tirage d'avant, écrans recalés, compte gardé, provenance retirée) (${JSON.stringify(q)})`);

  // Un compte déjà relié à un autre parcours ne l'est pas deux fois.
  const r4 = await w.write([{ v: V3, doc: { v: V3, t0: T, dernier: T, n: 1, b: 'A', x: T }, u: 'users|9', traces: [] }]);
  ok(r4.nouveaux === 1 && r4.comptesRelies === 0 && w.m.rows('parcours').find((d) => d.v === V3).u === undefined, 'un compte déjà relié ailleurs ne l\'est pas une seconde fois');
}

// ─── L'action, avec un faux PostHog ───
{
  const w = world();
  const DEBUT = Date.UTC(2026, 11, 4, 12, 0, 0);
  // Le début de la mesure : la première trace gardée par Convex.
  w.m.rows('traces').push({ _id: 'traces|0', _creationTime: DEBUT, v: V3, e: 'arrivee' });
  w.m.rows('users').push({ _id: 'users|1', _creationTime: T + 5 * MIN, email: 'a@exemple.fr', abOnboarding: 'A', abVisiteur: V1 });
  w.m.rows('users').push({ _id: 'users|2', _creationTime: DEBUT + 10 * MIN, email: 'b@exemple.fr', abOnboarding: 'B', abVisiteur: V2 });
  const ROWS = [
    row('ab_exposition', V1, T, 'A'), row('paywall_vu', 'users|1', T + 6 * MIN, 'A'), row('paiement_commence', 'users|1', T + 7 * MIN, 'A', { formule: 'mensuel' }),
    row('ab_exposition', V2, T + MIN, 'B'), row('onboarding_vu', V2, T + 2 * MIN, 'B', { ecran: 'bienvenue' }),
    row('onboarding_reponse', V2, T + 2 * MIN, 'B', { question: 'niche', reponse: 'sante' }), row('onboarding_vu', V2, T + 2 * MIN, 'B', { ecran: 'niche' }),
    row('ab_exposition', V3, T + 3 * MIN, 'B', { force: 'true' }),
  ];
  const appels = [];
  const fetchAvant = globalThis.fetch;
  // Le faux PostHog pagine comme le vrai : sur l'heure, avec une limite (ici 2 lignes par page, pour en faire plusieurs).
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    const q = body.query.query;
    appels.push({ url, auth: init.headers.Authorization, q });
    if (/OFFSET/.test(q)) return { ok: false, status: 400, text: async () => '{"detail":"OFFSET is not supported"}' };
    const depuis = Number(/>= (\d+)/.exec(q)?.[1] ?? 0), fin = Number(/< (\d+)/.exec(q)?.[1] ?? Infinity), lim = Number(/LIMIT (\d+)/.exec(q)?.[1] ?? 1e9);
    const exclus = new Set([.../NOT IN \(([^)]*)\)/.exec(q)?.[1].matchAll(/'([^']*)'/g) ?? []].map((m) => m[1]));
    const results = /GROUP BY/.test(q) ? [['ab_exposition', 'A', 0, 1, 1]]
      : ROWS.filter((r) => r[2] >= depuis && r[2] < fin && !exclus.has(r[11])).sort((a, b) => a[2] - b[2] || a[11].localeCompare(b[11])).slice(0, lim);
    return { ok: true, status: 200, text: async () => JSON.stringify({ results }) };
  };
  const call = async (ref, args) => {
    const [mod, fn] = ref.__path.split('.');
    if (mod !== 'rattrapage') throw new Error(`inattendu : ${ref.__path}`);
    return R[fn].handler(actx, args);
  };
  const actx = { db: w.m.db, runQuery: call, runMutation: call };
  delete process.env.POSTHOG_LECTURE;
  let err = '';
  try { await R.rattraper.handler(actx, { ecrire: false, page: 2 }); } catch (e) { err = String(e); }
  ok(/POSTHOG_LECTURE absente/.test(err) && !appels.length, 'sans clé : arrêt net, aucun appel');
  process.env.POSTHOG_LECTURE = 'phx_cle_de_test';
  const sec = await R.rattraper.handler(actx, { ecrire: false, page: 2 });
  ok(sec.ecrit === null && w.m.rows('parcours').length === 0 && w.m.rows('traces').length === 1, 'à blanc : tout calculé, rien d\'écrit');
  ok(appels.every((a) => a.url === 'https://eu.posthog.com/api/projects/370480/query/' && a.auth === 'Bearer phx_cle_de_test') && appels[0].q.includes(`< ${DEBUT}`),
    'requête au projet Kopycat (EU), clé en en-tête, jusqu\'au début de la mesure');
  ok(sec.evenements === 8 && sec.visiteurs === 3 && appels.length >= 5 && sec.bilan.A.tires === 1 && sec.bilan.A.paywall === 1 && sec.bilan.A.payer === 1 && sec.bilan.A.comptes === 1 && sec.bilan.B.tires === 1 && sec.bilan.B.onboarding === 1,
    `par pages de 2 (trois événements à la même milliseconde à cheval) : les 8 lus une fois chacun ; le bilan par bras (${sec.evenements} événements, ${appels.length} appels, ${JSON.stringify(sec.bilan)})`);
  ok(!JSON.stringify(sec).includes('phx_') && !JSON.stringify(sec).includes(V1) && !JSON.stringify(sec).includes('@'), 'le bilan ne rend ni la clé, ni un identifiant, ni un e-mail');
  const vrai = await R.rattraper.handler(actx, { ecrire: true, page: 2 });
  const p1 = w.m.rows('parcours').find((d) => d.v === V1);
  ok(vrai.ecrit.nouveaux === 3 && p1.u === 'users|1' && p1.payer === T + 7 * MIN, `pour de vrai : 3 parcours, le compte d'avant relié (${JSON.stringify(vrai.ecrit)})`);
  const tr1 = w.m.rows('traces').filter((t) => t.v === V1).map((t) => t.e);
  ok(tr1.includes('inscription') && !w.m.rows('traces').some((t) => t.v === V2 && t.e === 'inscription'),
    'la trace d\'inscription d\'un compte d\'avant la mesure est ajoutée ; pas pour un compte créé depuis (déjà gardée en direct)');
  const encore = await R.rattraper.handler(actx, { ecrire: true, page: 2 });
  ok(encore.ecrit.dejaRattrapes === 3 && encore.ecrit.nouveaux === 0 && w.m.rows('parcours').length === 3, 'relancé : rien de doublé');
  globalThis.fetch = fetchAvant;
}

// ─── La page lit l'heure d'un événement rattrapé ───
{
  const src = fs.readFileSync(path.join(root, 'convex/mesure.ts'), 'utf8');
  ok(/t: r\.t \?\? r\._creationTime/.test(src), 'le parcours d\'une personne place un événement rattrapé à son heure');
  ok(/\(r\.t \?\? r\._creationTime\) >= since/.test(src), '« cette semaine » ne compte pas un événement rattrapé');
}

end();
