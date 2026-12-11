// Le test de prix (06/12/2026) : le mensuel à 19,99 contre 29,99, l'annuel à 239,88 contre 359,88. Le tirage dans le
// navigateur (src/ab.js), ce que /e et le parcours en gardent (convex/abMath.ts, mesureMath.ts), le bras écrit sur le
// compte (convex/ab.ts), le tarif Whop choisi par le bras DU COMPTE au paiement et la création des six tarifs du bras
// « 19 » (convex/whop.ts), le bilan, et les prix affichés par chaque écran (bras « 19 », « 29 », maquette, pré-rendu).
// La relance du bras « 19 » (9,99 puis 19,99) est dans scripts/relance.test.mjs.
// Le plan à vie (09/12/2026) remplace l'annuel sur les écrans : 49 € / 59 $ payés une fois, le même dans les deux bras
// (section 4 ter, 5 bis, 7) ; son accès, sa résiliation impossible : scripts/whop.test.mjs.
// Usage : node scripts/prix.test.mjs   (ou <dossier convex>, pour la contre-épreuve du serveur)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { checker, load, memDb, quiet, root } from './test-kit.mjs';

const { ok, end } = checker();
const dir = path.resolve(process.argv[2] ?? path.join(root, 'convex'));
const entry = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-prix-')), 'entry.ts');
fs.writeFileSync(entry, ['ab', 'abMath', 'mesureMath', 'whop', 'session', 'authLimits'].map((m) => `export * as ${m} from ${JSON.stringify(path.join(dir, m + '.ts'))};`).join('\n'));
const mods = await load(entry, [[/^@convex-dev\/auth\/server$/, `
export const getAuthUserId = async (ctx) => ctx.__userId ?? null;
export const getAuthSessionId = async (ctx) => ctx.__sessionId ?? null;
export const modifyAccountCredentials = async () => {}, retrieveAccount = async () => null;`]]);
const { decidePrix } = await load(path.join(root, 'src/ab.js'));
const V = '3f2a8c1e-9b4d-4e7a-8f1c-2d3e4f5a6b7c';
const DEC06 = Date.parse('2026-12-06T15:00:00+01:00'), DEC08 = Date.parse('2026-12-08T12:00:00+01:00');
const realNow = Date.now;
const withNow = async (t, f) => { Date.now = () => t; try { return await f(); } finally { Date.now = realNow; } };

// ─── 1. Le tirage : moitié-moitié, stable, imposable ; jamais pour un robot ni un compte d'avant ───
{
  let r = decidePrix({ stored: null, forced: null, random: () => 0.49 });
  ok(r.prix === '29' && r.fresh && !r.forced, 'premier passage, tirage < 0,5 : « 29 », à garder et annoncer');
  r = decidePrix({ stored: null, forced: null, random: () => 0.5 });
  ok(r.prix === '19' && r.fresh, 'premier passage, tirage ≥ 0,5 : « 19 »');
  r = decidePrix({ stored: '19', forced: null, random: () => 0.1 });
  ok(r.prix === '19' && !r.fresh, 'un bras déjà tiré reste le même');
  r = decidePrix({ stored: null, forced: null, random: () => 0.9, robot: true });
  ok(r.prix === '29' && !r.fresh, 'un navigateur piloté : 29,99, sans tirage');
  r = decidePrix({ stored: null, forced: null, random: () => 0.9, signedIn: true });
  ok(r.prix === '29' && !r.fresh, 'une session déjà gardée (compte d’avant le test) : 29,99, sans tirage');
  r = decidePrix({ stored: '29', forced: '19', random: () => 0 });
  ok(r.prix === '19' && r.forced && r.fresh, '?prix=19 impose « 19 », marqué imposé');
  r = decidePrix({ stored: '19', forced: '19', storedForced: true, random: () => 0 });
  ok(r.prix === '19' && r.forced && !r.fresh, '?prix=19 déjà imposé : rien de nouveau');
  r = decidePrix({ stored: null, forced: '15', random: () => 0.9 });
  ok(r.prix === '19' && !r.forced, '?prix= inconnu : ignoré, tirage normal');
  r = decidePrix({ stored: '19', forced: null, random: () => 0.9, on: false });
  ok(r.prix === '29' && !r.fresh, 'interrupteur éteint : le bras gardé n’est plus lu, 29,99 pour tous');
  r = decidePrix({ stored: '19', forced: null, storedForced: true, random: () => 0.9, on: false });
  ok(r.prix === '19' && r.forced, 'interrupteur éteint : un bras imposé reste (essais)');
  let seed = 11, n19 = 0;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 20000; i++) if (decidePrix({ stored: null, random: rnd }).prix === '19') n19++;
  ok(Math.abs(n19 / 20000 - 0.5) < 0.02, `20 000 tirages : ${(n19 / 200).toFixed(1)} % en « 19 » (50 % attendu)`);
  const ab = fs.readFileSync(path.join(root, 'src/ab.js'), 'utf8');
  ok(/export const PRIX_ON = true;/.test(ab), 'le tirage est ouvert (PRIX_ON)');
}

// ─── 2. Ce que /e et le parcours gardent du bras ───
{
  const { parsePageEvent, batchBody, prixProps } = mods.abMath;
  const e = parsePageEvent(JSON.stringify({ e: 'prix_exposition', v: V, p: { prix: '19', langue: 'fr', appareil: 'telephone' } }));
  ok(e && e.bras === null && e.props.prix === '19', '« prix_exposition » est accepté sans bras d’onboarding');
  // Depuis le 11/12/2026, paywall_vu et paiement_commence partent aussi sans bras (abMath, HORS_TEST_EVENTS) : l'exemple est
  // un événement du parcours du test lui-même.
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, p: { prix: '19' } })) === null, 'un événement du test d’onboarding sans son bras reste refusé');
  const body = batchBody('phc', [{ event: 'paiement', distinctId: 'u1', properties: { ...prixProps('19', false), montant: '19.99' } }]);
  ok(body.batch[0].properties.prix === '19' && body.batch[0].properties.test_prix === 'prix-mensuel-19-vs-29' && body.batch[0].properties.$set.bras_prix === '19' && !('bras_onboarding' in body.batch[0].properties.$set),
    'PostHog : le test de prix, son bras, et « bras_prix » posé sur la personne');
  const { applyPage } = mods.mesureMath;
  let d = applyPage(null, { event: 'prix_exposition', visitor: V, bras: null, forced: false, props: { prix: '19' } }, 1000);
  d = applyPage(d, { event: 'arrivee', visitor: V, bras: null, forced: false, props: { prix: '29' } }, 2000);
  ok(d.px === '19' && !d.pf, 'le parcours garde le bras du tirage (un autre bras qui passe ne le remplace pas)');
  d = applyPage(d, { event: 'arrivee', visitor: V, bras: null, forced: false, props: { prix: '29', prix_force: true } }, 3000);
  ok(d.px === '29' && d.pf === true, 'un bras imposé (?prix=) le remplace et sort le visiteur de l’analyse');
}

// ─── 3. Le bras écrit sur le compte à l'inscription ───
async function world({ email = 'lea@gmail.com', ageMs = 60_000, extra = {} } = {}) {
  const m = memDb();
  const userId = await m.db.insert('users', { email, ...extra });
  m.rows('users')[0]._creationTime = Date.now() - ageMs;
  const sessionId = await m.db.insert('authSessions', { userId, expirationTime: Infinity });
  const scheduled = [];
  const ctx = { db: m.db, __userId: userId, __sessionId: sessionId, scheduler: { runAfter: async (ms, ref, a) => { scheduled.push([ms, ref.__path, a]); } } };
  return { m, ctx, userId, scheduled, u: () => m.rows('users')[0] };
}
{
  let w = await world();
  await mods.ab.enroll.handler(w.ctx, { visiteur: V, prix: '19' });
  ok(w.u().abPrix === '19' && !w.u().abOnboarding && w.u().abVisiteur === V && !w.u().abPrixForce, 'compte tout neuf, bras de prix seul : « 19 » écrit sur le compte');
  const ev = w.scheduled[0]?.[2]?.events?.[0];
  ok(w.scheduled.length === 1 && ev?.event === 'inscription' && ev.properties.prix === '19' && ev.properties.test_prix && !('bras' in ev.properties) && ev.alias === V,
    '« inscription » part avec le bras de prix seulement');
  await mods.ab.enroll.handler(w.ctx, { visiteur: V, prix: '29', bras: 'A' });
  ok(w.u().abPrix === '19' && w.u().abOnboarding === 'A' && w.scheduled.length === 2, 'un second appel ne change pas le bras de prix (le bras d’onboarding, absent, s’écrit)');
  w = await world();
  const r = await mods.ab.enroll.handler(w.ctx, { visiteur: V, bras: 'B', prix: '29' });
  const ev2 = w.scheduled[0]?.[2]?.events?.[0];
  ok(r === 'B' && w.u().abOnboarding === 'B' && w.u().abPrix === '29' && w.scheduled.length === 1 && ev2.properties.bras === 'B' && ev2.properties.prix === '29',
    'les deux bras d’un coup : un seul « inscription », qui porte les deux');
  w = await world({ ageMs: 31 * 60_000 });
  await mods.ab.enroll.handler(w.ctx, { visiteur: V, prix: '19' });
  ok(!w.u().abPrix && !w.scheduled.length, 'compte de plus de 30 min (compte d’avant) : hors du test, il paiera 29,99');
  w = await world({ email: 'x@exemple.fr' });
  await mods.ab.enroll.handler(w.ctx, { visiteur: V, prix: '19' });
  ok(!w.u().abPrix, 'compte de test : hors du test');
  w = await world();
  await mods.ab.enroll.handler(w.ctx, { visiteur: V, prix: '19', prixForce: true });
  ok(w.u().abPrix === '19' && w.u().abPrixForce === true && w.scheduled[0][2].events[0].properties.prix_force === true, 'bras imposé (?prix=) : « abPrixForce », événement marqué');
  w = await world();
  await mods.ab.enroll.handler(w.ctx, { visiteur: 'pas-un-uuid', prix: '19' });
  ok(!w.u().abPrix, 'identifiant de navigateur invalide : rien');
}

// ─── 4. Les six tarifs du bras « 19 », créés chez Whop (faux Whop) ───
process.env.WHOP_API_KEY = 'test';
const { PLANS } = mods.whop;
const PRODUCT = 'prod_WtWqNkTHQMRA9';
let variants, calls;
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, init = {}) => {
  const method = init.method ?? 'GET', body = init.body ? JSON.parse(init.body) : null;
  calls.push({ method, url: String(url), body });
  if (/\/variants\?/.test(url)) return json({ data: variants });
  if (/\/variants$/.test(url) && method === 'POST') {
    const k = body.billing_type === 'one_time'
      ? VIES.find((k) => PLANS[k].currency === body.currency && PLANS[k].price === body.initial_price)
      : [...KEYS, ...KEYS40].find((k) => { const p = PLANS[k]; return p.currency === body.currency && p.price === body.renewal_price && p.days === body.billing_period && (p.trialDays ?? 0) === (body.trial_period_days ?? 0); });
    const v = { id: k && PLANS[k].id ? PLANS[k].id : `plan_cree${variants.length}`, product: { id: PRODUCT }, ...body }; variants.push(v); return json(v);
  }
  const m = String(url).match(/\/variants\/([^/?]*)$/);
  if (m) { const v = variants.find((x) => x.id === m[1]); return v ? json(v) : json({ error: 'introuvable' }, 404); }
  if (/\/checkout_configurations$/.test(url)) return json({ purchase_url: 'https://whop.com/checkout/' + body.variant_id });
  return json({ error: '?' }, 404);
};
const model = (id, price, days, currency, extra = {}) => ({ id, product: { id: PRODUCT }, billing_type: 'renewal', billing_period: days, renewal_price: price, initial_price: price, currency, visibility: 'hidden', tax_type: 'inclusive', title: 'Kopycat Pro', ...extra });
variants = [
  model(PLANS.mensuel.id, 29.99, 30, 'eur'), model(PLANS.annuel.id, 359.88, 365, 'eur'),
  model(PLANS.mensuelUsd.id, 29.99, 30, 'usd'), model(PLANS.annuelUsd.id, 359.88, 365, 'usd'),
  model(PLANS.moitie.id, 29.99, 30, 'eur', { initial_price: 14.99, trial_period_days: 30 }), model(PLANS.moitieUsd.id, 29.99, 30, 'usd', { initial_price: 14.99, trial_period_days: 30 }),
];
calls = [];
const KEYS = ['mensuel19', 'annuel19', 'mensuel19Usd', 'annuel19Usd', 'moitie19', 'moitie19Usd'];
const KEYS40 = ['annuelMoins40', 'annuelMoins40Usd', 'annuel19Moins40', 'annuel19Moins40Usd'];
const VIES = ['vie', 'vieUsd'];
const DEC09 = Date.parse('2026-12-09T18:00:00+01:00');
{
  const CREES = { mensuel19: 'plan_fVcQD6lt31Iy8', annuel19: 'plan_9fOZuMvONF1Ji', mensuel19Usd: 'plan_r9eDDhACaX57Y',
    annuel19Usd: 'plan_NVuiBUgNyktVW', moitie19: 'plan_Zis8G0nKqoxYi', moitie19Usd: 'plan_ITaNxkzNXpqEY' }; // créés chez Whop le 06/12/2026, relus ok
  ok(KEYS.every((k) => PLANS[k]?.id === CREES[k]), `les six tarifs du bras « 19 » portent les ids créés chez Whop le 06/12 (${KEYS.map((k) => PLANS[k]?.id ?? 'absent').join(', ')})`);
  const dry = await mods.whop.creerTarifsPrix19.handler({}, {});
  const want = { mensuel19: [19.99, 19.99, 30, 'eur', 0], annuel19: [239.88, 239.88, 365, 'eur', 0], mensuel19Usd: [19.99, 19.99, 30, 'usd', 0],
    annuel19Usd: [239.88, 239.88, 365, 'usd', 0], moitie19: [19.99, 9.99, 30, 'eur', 30], moitie19Usd: [19.99, 9.99, 30, 'usd', 30] };
  const bad = KEYS.filter((k) => { const e = dry[k]?.envoi; const [p, i, d, c, t] = want[k];
    return !e || e.renewal_price !== p || e.initial_price !== i || e.billing_period !== d || e.currency !== c || (e.trial_period_days ?? 0) !== t || e.visibility !== 'hidden' || e.tax_type !== 'inclusive' || e.title !== 'Kopycat Pro' || e.product_id !== PRODUCT; });
  ok(!calls.some((c) => c.method === 'POST') && !bad.length, `sans apply : rien de créé ; les six envois aux bons prix, masqués, taxe et titre recopiés${bad.length ? ' — faux : ' + bad.join(', ') + ' ' + JSON.stringify(dry[bad[0]]) : ''}`);
  const made = await mods.whop.creerTarifsPrix19.handler({}, { apply: true });
  const again = await mods.whop.creerTarifsPrix19.handler({}, { apply: true });
  ok(KEYS.every((k) => made[k]?.ok === true && made[k]?.cree === PLANS[k].id) && calls.filter((c) => c.method === 'POST').length === 6 && KEYS.every((k) => again[k]?.deja === made[k].cree),
    'apply : six tarifs créés et relus ok, chacun reconnu à son prix ; relancé, aucun de plus');
  variants.find((x) => x.id === PLANS.mensuel19.id).visibility = 'hidden';
  calls = [];
  const throwsModel = await quiet(() => mods.whop.creerTarifsPrix19.handler({}, {}).then(() => 'rien', (e) => String(e)));
  ok(!/introuvable/.test(throwsModel), 'les tarifs déjà là : rendus tels quels');
}

// ─── 4 bis. Les quatre annuels à -40 % (décision du 07/12/2026), créés chez Whop (faux Whop) ───
{
  ok(Math.abs(PLANS.annuelMoins40.price / PLANS.annuel.price - 0.6) < 0.005 && Math.abs(PLANS.annuel19Moins40.price / PLANS.annuel19.price - 0.6) < 0.005
    && PLANS.annuelMoins40.price === 215.88 && PLANS.annuel19Moins40.price === 143.88 && PLANS.annuelMoins40Usd.price === 215.88 && PLANS.annuel19Moins40Usd.price === 143.88,
    'annuels -40 % : 215,88 (12 × 17,99) et 143,88 (12 × 11,99), 60 % de l’annuel de leur bras, en euros comme en dollars');
  calls = [];
  const dry = await mods.whop.creerTarifsAnnuelMoins40.handler({}, {});
  const want = { annuelMoins40: [215.88, 'eur'], annuelMoins40Usd: [215.88, 'usd'], annuel19Moins40: [143.88, 'eur'], annuel19Moins40Usd: [143.88, 'usd'] };
  const bad = KEYS40.filter((k) => { const e = dry[k]?.envoi; const [p, c] = want[k];
    return !e || e.renewal_price !== p || e.initial_price !== p || e.billing_period !== 365 || e.currency !== c || e.trial_period_days || e.visibility !== 'hidden' || e.tax_type !== 'inclusive' || e.title !== 'Kopycat Pro' || e.product_id !== PRODUCT; });
  ok(!calls.some((c) => c.method === 'POST') && !bad.length, `annuels -40 %, sans apply : rien de créé ; les quatre envois sur 365 jours, masqués, taxe et titre recopiés${bad.length ? ' — faux : ' + bad.join(', ') + ' ' + JSON.stringify(dry[bad[0]]) : ''}`);
  const made = await mods.whop.creerTarifsAnnuelMoins40.handler({}, { apply: true });
  const again = await mods.whop.creerTarifsAnnuelMoins40.handler({}, { apply: true });
  ok(KEYS40.every((k) => made[k]?.ok === true && !!made[k]?.cree) && calls.filter((c) => c.method === 'POST').length === 4 && KEYS40.every((k) => again[k]?.deja === made[k].cree),
    'annuels -40 %, apply : quatre tarifs créés et relus ok ; relancé, aucun de plus');
  const d29 = await withNow(DEC06, () => mods.whop.planFor('annuel', DEC06, 'eur', '29')), d19 = await withNow(DEC06, () => mods.whop.planFor('annuel', DEC06, 'eur', '19'));
  ok(d29.id === PLANS.annuel.id && d19.id === PLANS.annuel19.id, 'le 6/12, avant l’annuel à -40 % : planFor rend 359,88 et 239,88');
  const pf = (f, d, p) => mods.whop.planFor(f, DEC08, d, p);
  ok(pf('annuel', 'eur', '29') === PLANS.annuelMoins40 && pf('annuel', 'usd', '29') === PLANS.annuelMoins40Usd && pf('annuel', 'eur', '19') === PLANS.annuel19Moins40
    && pf('annuel', 'usd', '19') === PLANS.annuel19Moins40Usd && pf('mensuel', 'eur', '29') === PLANS.mensuel && pf('mensuel', 'eur', '19') === PLANS.mensuel19,
    'le 8/12 : l’annuel part à -40 % (215,88 ; 143,88 au bras « 19 », euros et dollars), le mensuel ne bouge pas');
  ok(mods.whop.ANNUEL_MOINS40_DEPUIS === Date.parse('2026-12-07T00:00:00+01:00'), 'l’annuel à -40 % se vend depuis le 07/12/2026 à minuit, heure de Paris');
  const vides = KEYS40.filter((k) => !/^plan_\w+$/.test(PLANS[k].id));
  ok(!vides.length, `les quatre annuels à -40 % ont leur tarif Whop${vides.length ? ' — sans id : ' + vides.join(', ') : ''}`);
}

// ─── 4 ter. Le plan à vie (décision du 09/12/2026) : 49 € et 59 $ payés une fois, créés chez Whop (faux Whop) ───
{
  const { vie, vieUsd } = PLANS;
  ok(vie.price === 49 && vie.currency === 'eur' && vie.once === true && vieUsd.price === 59 && vieUsd.currency === 'usd' && vieUsd.once === true,
    'plan à vie : 49 € et 59 $, payés une fois');
  const pf = (d, p) => mods.whop.planFor('vie', DEC09, d, p);
  ok(pf('eur', '19') === vie && pf('eur', '29') === vie && pf('usd', '19') === vieUsd && pf('usd', '29') === vieUsd, 'planFor : le même plan à vie dans les deux bras du test de prix');
  ok(vie.id === 'plan_TOG2vPAocMiOJ' && vieUsd.id === 'plan_BruIgkpsx0WdR', `les deux plans à vie portent les ids créés chez Whop le 09/12, relus ok (${vie.id || 'sans id'}, ${vieUsd.id || 'sans id'})`);
  calls = [];
  const dry = await mods.whop.creerTarifsAVie.handler({}, {});
  const want = { vie: [49, 'eur', 'Kopycat Pro à vie'], vieUsd: [59, 'usd', 'Kopycat Pro Lifetime'] };
  const bad = VIES.filter((k) => { const e = dry[k]?.envoi; const [p, c, t] = want[k];
    return !e || e.billing_type !== 'one_time' || e.initial_price !== p || e.currency !== c || 'renewal_price' in e || 'billing_period' in e || 'expiration_days' in e
      || e.visibility !== 'hidden' || e.tax_type !== 'inclusive' || e.override_tax_type !== 'inclusive' || e.title !== t || e.product_id !== PRODUCT; });
  ok(!calls.some((c) => c.method === 'POST') && !bad.length, `plan à vie, sans apply : rien de créé ; deux paiements uniques, masqués, la taxe de l’annuel recopiée${bad.length ? ' — faux : ' + bad.join(', ') + ' ' + JSON.stringify(dry[bad[0]]) : ''}`);
  const made = await mods.whop.creerTarifsAVie.handler({}, { apply: true });
  const again = await mods.whop.creerTarifsAVie.handler({}, { apply: true });
  ok(VIES.every((k) => made[k]?.ok === true && !!made[k]?.cree && again[k]?.deja === made[k].cree) && calls.filter((c) => c.method === 'POST').length === 2,
    `plan à vie, apply : deux tarifs créés et relus ok ; relancé, aucun de plus (${JSON.stringify(made)})`);
  // La contre-épreuve sur un serveur sans ids : le reste du banc tourne sur ceux que le faux Whop vient de créer.
  for (const k of VIES) if (!PLANS[k].id) PLANS[k].id = made[k].cree;
}

// ─── 5. Au paiement : le tarif du bras DU COMPTE, jamais un autre ───
async function pay(prix, formule, devise) {
  const m = memDb();
  const userId = await m.db.insert('users', { email: 'a@gmail.com', ...(prix ? { abPrix: prix } : {}) });
  const sessionId = await m.db.insert('authSessions', { userId, expirationTime: Infinity });
  const call = (ref, a) => { const [mod, fn] = ref.__path.split('.'); return mods[mod][fn].handler({ db: m.db }, a); };
  try { return (await withNow(DEC06, () => mods.whop.checkout.handler({ __userId: userId, __sessionId: sessionId, runQuery: call, runMutation: call }, { formule, origin: 'https://www.kopycat.io', ...(devise ? { devise } : {}) }))).url.split('/').pop(); }
  catch (e) { return e?.data?.code ?? String(e?.message ?? e); }
}
{
  const got = {
    '19 mensuel': await pay('19', 'mensuel'), '19 annuel': await pay('19', 'annuel'), '19 mensuel usd': await pay('19', 'mensuel', 'usd'), '19 annuel usd': await pay('19', 'annuel', 'usd'),
    '29 mensuel': await pay('29', 'mensuel'), '29 annuel': await pay('29', 'annuel'), 'sans bras mensuel': await pay(null, 'mensuel'), 'sans bras annuel usd': await pay(null, 'annuel', 'usd'),
  };
  const want = {
    '19 mensuel': PLANS.mensuel19.id, '19 annuel': PLANS.annuel19.id, '19 mensuel usd': PLANS.mensuel19Usd.id, '19 annuel usd': PLANS.annuel19Usd.id,
    '29 mensuel': PLANS.mensuel.id, '29 annuel': PLANS.annuel.id, 'sans bras mensuel': PLANS.mensuel.id, 'sans bras annuel usd': PLANS.annuelUsd.id,
  };
  const bad = Object.keys(want).filter((k) => got[k] !== want[k]);
  ok(!bad.length, `chaque bras paie son tarif ; un compte sans bras paie 29,99${bad.length ? ' — faux : ' + bad.map((k) => `${k} → ${got[k]}`).join(', ') : ''}`);
  const keep = PLANS.mensuel19.id;
  PLANS.mensuel19.id = '';
  calls = [];
  const r = await quiet(() => pay('19', 'mensuel'));
  PLANS.mensuel19.id = keep;
  ok(r === 'TARIF_INDISPONIBLE' && !calls.some((c) => /checkout_configurations/.test(c.url)), `tarif du bras « 19 » absent : refusé, jamais vendu au tarif à 29,99 (${r})`);
  variants.find((x) => x.id === PLANS.mensuel19.id).renewal_price = 29.99;
  const changed = await quiet(() => pay('19', 'mensuel'));
  variants.find((x) => x.id === PLANS.mensuel19.id).renewal_price = 19.99;
  ok(changed === 'TARIF_INDISPONIBLE', 'tarif du bras « 19 » modifié chez Whop (29,99) : refusé');
}

// ─── 5 bis. Le plan à vie au paiement : le même tarif quel que soit le bras ; refusé s'il change chez Whop ───
{
  const got = [await pay('19', 'vie'), await pay('29', 'vie'), await pay(null, 'vie'), await pay('19', 'vie', 'usd'), await pay('29', 'vie', 'usd')];
  const want = [PLANS.vie.id, PLANS.vie.id, PLANS.vie.id, PLANS.vieUsd.id, PLANS.vieUsd.id];
  ok(JSON.stringify(got) === JSON.stringify(want), `plan à vie : 49 € ou 59 $ dans les deux bras, et sans bras (${got.join(', ')})`);
  const lv = variants.find((x) => x.id === PLANS.vie.id);
  lv.expiration_days = 365; const exp = await quiet(() => pay('29', 'vie')); lv.expiration_days = null;
  lv.billing_type = 'renewal'; const ren = await quiet(() => pay('29', 'vie')); lv.billing_type = 'one_time';
  lv.initial_price = 29.99; const autre = await quiet(() => pay('29', 'vie')); lv.initial_price = 49;
  ok(exp === 'TARIF_INDISPONIBLE' && ren === 'TARIF_INDISPONIBLE' && autre === 'TARIF_INDISPONIBLE', `plan à vie modifié chez Whop (expiration, abonnement, prix) : refusé (${exp}, ${ren}, ${autre})`);
  ok(await pay('29', 'vie') === PLANS.vie.id, 'plan à vie rétabli : vendu de nouveau');
  // Carte seule (décision du 09/12/2026) : la configuration Whop du plan à vie ne propose que la carte (et Apple Pay, Google
  // Pay) ; celle du mensuel garde les réglages par défaut de Whop.
  calls = [];
  await pay('19', 'vie'); await pay('29', 'vie', 'usd'); await pay('29', 'mensuel');
  const confs = calls.filter((c) => /checkout_configurations$/.test(c.url) && c.method === 'POST').map((c) => c.body);
  const pmc = (id) => JSON.stringify(confs.find((b) => b.variant_id === id)?.payment_method_configuration ?? null);
  const carte = JSON.stringify({ enabled: ['card', 'apple_pay', 'google_pay'], disabled: [], include_platform_defaults: false });
  ok(confs.length === 3 && pmc(PLANS.vie.id) === carte && pmc(PLANS.vieUsd.id) === carte && pmc(PLANS.mensuel.id) === 'null',
    `plan à vie : la caisse Whop ne propose que la carte (sans Bancontact, virement ni crypto) ; le mensuel garde ses réglages (${pmc(PLANS.vie.id)} | ${pmc(PLANS.mensuel.id)})`);
}

// ─── 6. Le paiement part à PostHog avec le bras de prix ; le bilan ───
{
  const m = memDb();
  // Le premier paiement planifie aussi ses e-mails (banc : scripts/mails-paiement.test.mjs) : seuls les envois à PostHog comptent ici.
  const scheduled = [];
  const ctx = { db: m.db, scheduler: { runAfter: async (ms, ref, a) => { if (ref.__path === 'ab.capture') scheduled.push(a); } } };
  const u19 = await m.db.insert('users', { email: 'a@gmail.com', abPrix: '19', abOnboarding: 'B' });
  const u29 = await m.db.insert('users', { email: 'b@gmail.com', abPrix: '29' });
  await m.db.insert('users', { email: 'c@gmail.com', abPrix: '19' });
  await m.db.insert('users', { email: 'd@gmail.com', abPrix: '19', abPrixForce: true });
  await m.db.insert('users', { email: 'e@exemple.fr', abPrix: '29' });
  await m.db.insert('users', { email: 'f@gmail.com' });
  await mods.whop.savePayment.handler(ctx, { paymentId: 'pay_1', userKey: u19, membershipId: null, total: '19.99', currency: 'eur', status: 'paid', createdAt: DEC06 });
  const ev = scheduled[0]?.events?.[0];
  ok(ev?.event === 'paiement' && ev.properties.prix === '19' && ev.properties.bras === 'B' && ev.properties.montant === '19.99', `« paiement » part avec le bras de prix et celui de l'onboarding (${JSON.stringify(ev?.properties ?? null)})`);
  await mods.whop.savePayment.handler(ctx, { paymentId: 'pay_2', userKey: u29, membershipId: null, total: '29.99', currency: 'eur', status: 'paid', createdAt: DEC06 });
  ok(scheduled[1]?.events?.[0]?.properties?.prix === '29' && !('bras' in scheduled[1].events[0].properties), 'un compte au seul bras de prix : l’événement part aussi');
  // Venus avant l'ouverture (17 h 45 le 06/12, Paris) puis tirés à leur visite suivante : hors du bilan, eux et leur compte
  // (relié par le navigateur qui l'a ouvert, abVisiteur, ou par un parcours, u). Leur paiement ne compte pas.
  const AVANT = Date.parse('2026-12-06T17:44:00+01:00'), APRES = Date.parse('2026-12-06T17:46:00+01:00');
  const g19 = await m.db.insert('users', { email: 'g@gmail.com', abPrix: '19', abVisiteur: 'v8' });
  const h29 = await m.db.insert('users', { email: 'h@gmail.com', abPrix: '29' });
  await mods.whop.savePayment.handler(ctx, { paymentId: 'pay_3', userKey: g19, membershipId: null, total: '19.99', currency: 'eur', status: 'paid', createdAt: DEC06 });
  for (const [v, px, u, pf, robot, t0 = APRES] of [['v1', '19', u19], ['v2', '19'], ['v3', '29', u29], ['v4', '29'], ['v5', '19', undefined, true], ['v6', '29', undefined, false, true],
    ['v7', '19', undefined, false, false, AVANT], ['v8', '19', undefined, false, false, AVANT], ['v9', '29', h29, false, false, AVANT]]) {
    await m.db.insert('parcours', { v, t0, dernier: t0, n: 1, px, ...(u ? { u } : {}), ...(pf ? { pf } : {}), ...(robot ? { robot } : {}) });
  }
  const b = await mods.ab.bilanPrix.handler(ctx, {});
  ok(b['19'].comptes === 2 && b['19'].payeurs === 1 && b['19'].revenu.eur === 19.99 && b['29'].comptes === 1 && b['29'].payeurs === 1 && b['29'].revenu.eur === 29.99,
    `bilan : comptes et payeurs par bras, hors comptes de test et bras imposés (${JSON.stringify({ '19': b['19'], '29': b['29'] })})`);
  ok(b['19'].visiteurs === 2 && b['19'].visiteursInscrits === 1 && b['29'].visiteurs === 2 && b['29'].visiteursInscrits === 1 && b['19'].onboarding.B.payeurs === 1,
    'bilan : visiteurs tirés par bras (hors robots et bras imposés), et croisé avec l’onboarding');
  const av = (x) => JSON.stringify(x?.avantOuverture ?? null);
  ok(b.depuis === '2026-12-06T16:45:00.000Z' && av(b['19']) === '{"visiteurs":2,"comptes":1}' && av(b['29']) === '{"visiteurs":1,"comptes":1}',
    `bilan : les visiteurs venus avant l’ouverture (17 h 45) et leurs comptes sont comptés à part, leurs paiements hors du revenu (${b.depuis} ${av(b['19'])} ${av(b['29'])})`);
  // Une adhésion n'ouvre Pro qu'à un tarif connu (audit Q26) : les six du bras « 19 » en sont.
  const sansPro = [];
  for (const k of KEYS) {
    const userId = await m.db.insert('users', { email: `${k.toLowerCase()}@gmail.com`, abPrix: '19' });
    const p = PLANS[k];
    await quiet(() => mods.whop.saveMembership.handler(ctx, { membershipId: `mem_${k}`, userKey: userId, variantId: p.id, productId: PRODUCT, status: 'active',
      periodDays: p.days, price: p.price.toFixed(2), currency: p.currency, periodEnd: DEC06 + 30 * 864e5, cancelAtPeriodEnd: false, manageUrl: null }));
    if ((await m.db.get(userId)).pro !== true) sansPro.push(k);
  }
  ok(!sansPro.length, `une adhésion à l’un des six tarifs du bras « 19 » donne Pro${sansPro.length ? ' — sans Pro : ' + sansPro.join(', ') : ''}`);
}

// ─── 7. Les écrans : chaque prix affiché suit le bras ───
const { setLang } = await import(pathToFileURL(path.join(root, 'src/i18n.js')).href);
const strip = (html) => html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/&nbsp;| | /g, ' ');
// Le simulateur montre ses prix sur ses derniers écrans (8 et 9) et dans sa fenêtre de paiement : rendu à chacun de ses
// neuf écrans, fenêtre ouverte, par une sous-classe qui part de son état initial.
async function render(file, props, lang = 'fr', at0 = DEC06, st = null) {
  setLang(lang);
  const { default: Page } = await import(pathToFileURL(path.join(root, file)).href + `?${lang}`);
  const at = (st) => class extends Page { constructor(p) { super(p); this.state = { ...this.state, ...st }; } };
  const views = /Simulateur/.test(file) ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => at({ step, paywallOpen: true })) : [st ? at(st) : Page];
  Date.now = () => at0;
  try { return views.map((V) => strip(renderToString(h(V, props)))).join('\n'); } finally { Date.now = realNow; setLang('fr'); }
}
// Le prix d'un abonnement (pas ceux des apps que montrent le simulateur et l'onboarding) : un nombre suivi de « € », ou
// « $ » puis un nombre, dans un texte de formule.
// Lu sur le texte sans balises : « $ » ou « € » peuvent être dans leur propre balise (SimulateurMobile).
const amounts = (html) => (html.replace(/<[^>]+>/g, '').match(/(\$\s?\d+\.\d\d|\d+,\d\d\s?€)/g) || []).map((x) => x.replace(/\s/g, ''));
const MOIS = { bill: 'm', plan: 'mensuel' };
const vieState = (f) => (/Reglages/.test(f) ? { bill: 'v' } : /Tarifs/.test(f) ? { bill: 'y' } : { plan: 'vie' });
const SCREENS = [
  ['src/pages/Tarifs.js', {}], ['src/pages/TarifsMobile.js', {}],
  ['src/pages/Simulateur.js', { paywall: true }], ['src/pages/SimulateurMobile.js', { paywall: true }],
  ['src/pages/Plan.js', { ecran: 'paywall', etat: 'question', montant: 7500 }], ['src/pages/PlanMobile.js', { ecran: 'paywall', etat: 'question', montant: 7500 }],
  ['src/app/pages/Formules.js', { checkout: {} }], ['src/app/pages/MFormules.js', { checkout: {} }],
  ['src/app/pages/Reglages.js', { user: { email: 'a@gmail.com', pro: false, initiale: 'A' }, section: 'abo', abo: null, checkout: {} }],
];
for (const [file, props] of SCREENS) {
  const n = path.basename(file, '.js');
  // À l'arrivée, puis sur le mensuel : Réglages ouvre sur le plan à vie, sans prix mensuel à l'arrivée.
  const both = async (pp) => (await render(file, pp)) + (await render(file, pp, 'fr', DEC06, MOIS));
  const a19 = amounts(await both({ ...props, prix: '19' })), a29 = amounts(await both({ ...props, prix: '29' })), a0 = amounts(await both(props));
  const wrong19 = a19.filter((x) => /^(29,99|359,88)/.test(x)), wrong29 = a29.filter((x) => /^(19,99|239,88)/.test(x));
  ok(a19.some((x) => x.startsWith('19,99')) && !wrong19.length && a29.some((x) => x.startsWith('29,99')) && !wrong29.length && JSON.stringify(a0) === JSON.stringify(a29),
    `${n} : « 19 » montre 19,99, jamais 29,99 ou 359,88 ; « 29 » et la maquette, 29,99 (${[...new Set(a19)].join(' ')} | ${[...new Set(a29)].join(' ')})`);
}
// Le plan à vie (09/12/2026) : chaque écran qui vendait l'annuel vend le plan à vie, 49 € une fois, le même dans les deux
// bras ; plus aucun prix annuel (359,88, 239,88, 215,88, 143,88, ni leur prix par mois), plus de « −40 % ».
for (const [file, props] of SCREENS.filter(([f]) => /Tarifs|Formules|Reglages|Plan/.test(f))) {
  const n = path.basename(file, '.js');
  const page = async (p) => (await render(file, { ...props, prix: p }, 'fr', DEC09)) + (await render(file, { ...props, prix: p }, 'fr', DEC09, vieState(file)));
  const h19 = await page('19'), h29 = await page('29');
  const VIEUX = /359,88|239,88|215,88|143,88|17,99|11,99|−40\s?%|−50\s?%/;
  const reste = [...new Set([...(h19.match(new RegExp(VIEUX, 'g')) || []), ...(h29.match(new RegExp(VIEUX, 'g')) || [])])];
  ok(/49\s?€/.test(h19) && /49\s?€/.test(h29) && /une fois/.test(h19) && /une fois/.test(h29) && !reste.length,
    `${n} : le plan à vie, 49 € une fois, dans les deux bras ; plus aucun prix annuel${reste.length ? ' — reste : ' + reste.join(' ') : ''}`);
}
{
  const en = await render('src/app/pages/Formules.js', { checkout: {}, prix: '29' }, 'en', DEC09, { plan: 'vie' });
  ok(/\$59/.test(en) && /once/.test(en) && !/215\.88|17\.99|359\.88|\$49/.test(en), 'Formules en anglais : Lifetime $59 once, plus aucun annuel');
}
{
  const en = amounts(await render('src/pages/Tarifs.js', { prix: '19' }, 'en'));
  ok(en.includes('$19.99') && !en.some((x) => /29\.99|359\.88/.test(x)), `Tarifs en anglais, « 19 » : $19.99 (${[...new Set(en)].join(' ')})`);
  const enR = amounts(await render('src/app/pages/Reglages.js', { ...SCREENS[8][1], prix: '19' }, 'en', DEC06, MOIS));
  ok(enR.includes('$19.99') && !enR.some((x) => /29\.99/.test(x)), `Réglages en anglais, « 19 » : $19.99 (${[...new Set(enR)].join(' ')})`);
}
// Le pré-rendu (prix: null) : les prix sont dans le HTML mais cachés, pour qu'un visiteur « 19 » ne voie jamais 29,99 passer.
for (const file of ['src/pages/Tarifs.js', 'src/pages/TarifsMobile.js', 'src/pages/Simulateur.js', 'src/pages/SimulateurMobile.js']) {
  const html = await render(file, { prix: null, paywall: true });
  const shown = [...html.matchAll(/<(span|p)\b([^>]*)>([^<]*(?:29,99|359,88)[^<]*)</g)].filter((m) => !/visibility:\s*hidden/.test(m[2])).map((m) => m[3].trim());
  ok(/29,99/.test(html) && !shown.length, `${path.basename(file, '.js')}, pré-rendu : prix cachés jusqu’au JS${shown.length ? ' — visibles : ' + shown.join(' / ') : ''}`);
}
const pre = fs.readFileSync(path.join(root, 'scripts/prerender.mjs'), 'utf8');
ok(/\{ stats: null, prix: null, \.\.\.props \}/.test(pre), 'scripts/prerender.mjs rend les pages avec `prix: null`');

// ─── 8. Les pages passent le bras, l'app passe celui du compte, l'inscription l'écrit ───
{
  const src = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  ok(/const prix = prixArm\(\);/.test(src('src/main-tarifs.js')) && /\(\) => \(\{ stats, prix \}\)/.test(src('src/main-tarifs.js')), '/tarifs : le bras du navigateur');
  ok(/const prix = prixArm\(\);/.test(src('src/main-simulateur.js')) && /\(\) => \(\{ paywall, prix \}\)/.test(src('src/main-simulateur.js')), '/simulateur : le bras du navigateur');
  ok(/prix: prixArm\(\),/.test(src('src/main-plan.js')), '/plan : le bras du navigateur');
  const app = src('src/app/main.js');
  ok(/const prix = viewer && viewer\.prix === '19' \? '19' : '29';/.test(app) && (app.match(/checkout: CHECKOUT, (total, )?prix \}/g) || []).length === 2 && /settingsProps = \{\n    prix,/.test(app),
    'l’app : Aperçu, Formules et Réglages reçoivent le bras du compte');
  ok(/prix: user\.abPrix \?\? null/.test(src('convex/users.ts')), 'le compte (viewer) dit son bras');
  ok(/\.\.\.\(prix \? \{ prix \} : \{\}\)/.test(src('src/auth.js')), 'l’inscription écrit le bras de prix sur le compte');
  ok(/\.\.\.\(prix === '19' \|\| prix === '29' \? \{ prix \} : \{\}\)/.test(src('src/ab.js')) && /export function arrivee\(\) \{\n  prixArm\(\);/.test(src('src/ab.js')), 'chaque événement de page porte le bras de prix ; l’arrivée le tire d’abord');
  const cgv = src('public/cgv.html'), terms = src('public/en/terms.html');
  ok(/19,99 € TTC par mois/.test(cgv) && /tirée au hasard/.test(cgv) && /le plan à vie est au même prix pour tous/.test(cgv)
    && /€19\.99 per month/.test(terms) && /the lifetime plan is the same price for everyone/.test(terms),
    'CGV et Terms : le test de prix, tiré au hasard, porte sur le mensuel ; le plan à vie au même prix pour tous');
  ok(/Kopycat Pro à vie : 49 € TTC, payés une seule fois/.test(cgv) && /59 \$ US une seule fois/.test(cgv) && /Kopycat Pro lifetime: €49, taxes included, paid once/.test(terms) && /\$59 paid once/.test(terms)
    && !/359,88|239,88|215,88|143,88/.test(cgv) && !/359\.88|239\.88|215\.88|143\.88/.test(terms)
    && /Un abonnement annuel déjà souscrit garde le prix/.test(cgv) && /A yearly subscription already taken keeps the price/.test(terms)
    && /tant que JARVIA STUDIO exploite le service Kopycat/.test(cgv) && /for as long as JARVIA STUDIO operates the Kopycat service/.test(terms),
    'CGV et Terms : le plan à vie à 49 € (59 $), sans limite tant que le service existe ; plus aucun prix annuel ; un annuel déjà pris garde son prix');
}

end();
