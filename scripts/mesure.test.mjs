// La mesure détaillée (admin › Détail, maquette validée le 04/12/2026) : les règles du parcours et de l'usage
// (convex/mesureMath.ts), ce que /e accepte sans bras (convex/abMath.ts), l'origine lue à l'arrivée (src/ab.js), les
// actions de l'app (src/app/mesure.js), les fonctions Convex sur une base en mémoire (convex/mesure.ts) et les calculs de
// la page (src/admin/detailMath.js).
// Usage : node scripts/mesure.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checker, load, memDb, quiet, root } from './test-kit.mjs';

const { ok, end } = checker();
const dir = path.join(root, 'convex');
const entry = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-mesure-')), 'entry.ts');
fs.writeFileSync(entry, ['mesure', 'mesureMath', 'abMath'].map((m) => `export * as ${m} from ${JSON.stringify(path.join(dir, m + '.ts'))};`).join('\n'));
const mods = await load(entry, [
  [/^@convex-dev\/auth\/server$/, `
export const getAuthUserId = async (ctx) => ctx.__userId ?? null;
export const getAuthSessionId = async (ctx) => ctx.__sessionId ?? null;
export const modifyAccountCredentials = async () => {}, retrieveAccount = async () => null;`],
]);
const { applyPage, applyAction, cleanProps, jourParis, MAX_JOURS } = mods.mesureMath;
const { origineDe } = await load(path.join(root, 'src/ab.js'));
const { actionOfSave, actionOfRoute, verrouOf } = await load(path.join(root, 'src/app/mesure.js'));
const M = await load(path.join(root, 'src/admin/detailMath.js'));

const V = '3f2a8c1e-9b4d-4e7a-8f1c-2d3e4f5a6b7c';
const V2 = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const sp = (t) => String(t).replace(/\s/g, ' ');

// ─── Le parcours d'un visiteur ───
{
  const T = Date.UTC(2026, 11, 4, 20, 0);
  let p = applyPage(null, { event: 'arrivee', visitor: V, bras: null, forced: false, props: { origine: 'tiktok', page: '/plan', langue: 'fr', appareil: 'telephone' } }, T);
  ok(p.v === V && p.t0 === T && p.n === 1 && p.origine === 'tiktok' && p.page === '/plan' && p.langue === 'fr' && p.appareil === 'telephone' && p.b === undefined,
    'l\'arrivée ouvre le parcours : origine, page, langue, appareil, sans bras');
  p = applyPage(p, { event: 'ab_exposition', visitor: V, bras: 'B', forced: false, props: { langue: 'en', appareil: 'ordinateur' } }, T + 1000);
  ok(p.b === 'B' && p.x === T + 1000 && p.langue === 'fr' && p.appareil === 'telephone', 'le tirage pose le bras et son heure ; la première langue et le premier appareil restent');
  p = applyPage(p, { event: 'arrivee', visitor: V, bras: 'B', forced: false, props: { origine: 'google', page: '/' } }, T + 2000);
  ok(p.origine === 'tiktok' && p.page === '/plan' && p.t0 === T, 'une seconde arrivée ne change ni l\'origine ni la page');
  p = applyPage(p, { event: 'onboarding_vu', visitor: V, bras: 'B', forced: false, props: { ecran: 'niche' } }, T + 60_000);
  p = applyPage(p, { event: 'onboarding_vu', visitor: V, bras: 'B', forced: false, props: { ecran: 'niche' } }, T + 90_000);
  p = applyPage(p, { event: 'onboarding_vu', visitor: V, bras: 'B', forced: false, props: { ecran: 'Pas-Une-Clé' } }, T + 90_000);
  ok(p.ecrans.niche === 60_000 && Object.keys(p.ecrans).length === 1, 'un écran vu garde le délai de sa première vue ; une clé illisible est ignorée');
  p = applyPage(p, { event: 'onboarding_reponse', visitor: V, bras: 'B', forced: false, props: { question: 'niche', reponse: 'side' } }, T + 61_000);
  p = applyPage(p, { event: 'onboarding_reponse', visitor: V, bras: 'B', forced: false, props: { question: 'niche', reponse: 'sante' } }, T + 62_000);
  ok(p.reponses.niche === 'sante', 'une question reprise garde la dernière réponse');
  p = applyPage(p, { event: 'paywall_vu', visitor: V, bras: 'B', forced: false, props: {} }, T + 70_000);
  p = applyPage(p, { event: 'paywall_vu', visitor: V, bras: 'B', forced: false, props: {} }, T + 80_000);
  p = applyPage(p, { event: 'paiement_commence', visitor: V, bras: 'B', forced: false, props: {} }, T + 90_000);
  ok(p.paywall === T + 70_000 && p.payer === T + 90_000 && p.n === 11 && p.dernier === T + 90_000, 'paywall vu et clic sur payer : la première fois ; compteur et dernier passage tenus');
  p = applyPage(p, { event: 'onboarding_vu', visitor: V, bras: 'A', forced: false, props: { ecran: 'plan' } }, T + 100_000);
  ok(p.b === 'B' && !p.f, 'un autre bras non imposé ne remplace pas celui du tirage');
  p = applyPage(p, { event: 'onboarding_vu', visitor: V, bras: 'A', forced: true, props: { ecran: 'plan' } }, T + 110_000);
  ok(p.b === 'A' && p.f === true, 'un bras imposé (?bras=) remplace le tirage et sort le visiteur de l\'analyse');
  const q = applyPage(null, { event: 'arrivee', visitor: V2, bras: null, forced: false, props: { origine: 'pirate', page: 'x'.repeat(80) } }, T);
  ok(q.origine === undefined && q.page.length === 40, 'origine inconnue ignorée ; page coupée à 40 caractères');
  let r = applyPage(null, { event: 'ab_exposition', visitor: V2, bras: 'A', forced: false, props: {}, robot: true }, T);
  r = applyPage(r, { event: 'paywall_vu', visitor: V2, bras: 'A', forced: false, props: {} }, T + 1000);
  ok(r.robot === true && r.b === 'A' && r.x === T, 'un robot : marqué dès son premier événement, et il le reste');
  ok(!('robot' in applyPage(null, { event: 'arrivee', visitor: V2, bras: null, forced: false, props: {}, robot: false }, T)), 'une personne : aucune marque');
}

// ─── Les jours de Paris ───
{
  ok(jourParis(Date.UTC(2026, 11, 4, 22, 59)) === jourParis(Date.UTC(2026, 11, 4, 12, 0)) && jourParis(Date.UTC(2026, 11, 4, 23, 1)) === jourParis(Date.UTC(2026, 11, 4, 12, 0)) + 1,
    'en hiver, le jour de Paris change à 23 h UTC');
  ok(jourParis(Date.UTC(2026, 6, 1, 21, 59)) === jourParis(Date.UTC(2026, 6, 1, 12, 0)) && jourParis(Date.UTC(2026, 6, 1, 22, 1)) === jourParis(Date.UTC(2026, 6, 1, 12, 0)) + 1,
    'en été, à 22 h UTC');
  ok(jourParis(Date.UTC(2026, 2, 29, 0, 30)) === jourParis(Date.UTC(2026, 2, 28, 12, 0)) + 1 && jourParis(Date.UTC(2026, 9, 25, 0, 30)) === jourParis(Date.UTC(2026, 9, 24, 12, 0)) + 1,
    'les nuits du changement d\'heure (29/03, 25/10) tombent le bon jour');
}

// ─── L'usage d'un compte ───
{
  const T = Date.UTC(2026, 11, 4, 12, 0);
  ok(applyAction(null, 'pirater', {}, T) === null, 'action inconnue : rien');
  let u = applyAction(null, 'session', {}, T);
  ok(u.n.session === 1 && !u.premiere && u.jours.length === 1, 'ouvrir l\'app n\'est pas une action utile');
  u = applyAction(u, 'verrou', { quoi: 'apercu' }, T + MIN);
  u = applyAction(u, 'verrou', { quoi: 'apercu' }, T + 2 * MIN);
  u = applyAction(u, 'verrou', { quoi: 'Pas Une Clé' }, T + 3 * MIN);
  ok(u.verrous.apercu === 2 && u.verrous.autre === 1 && !u.premiere, 'les verrous sont comptés par endroit (illisible : « autre »), sans compter comme action utile');
  u = applyAction(u, 'video', {}, T + 4 * MIN);
  u = applyAction(u, 'app', {}, T + 5 * MIN);
  ok(u.premiere.e === 'video' && u.premiere.t === T + 4 * MIN, 'la première action utile est gardée');
  u = applyAction(u, 'app', {}, T + DAY);
  ok(u.jours.length === 2 && u.n.app === 2 && u.dernier === T + DAY, 'un jour de plus, un compteur de plus');
  let w = null;
  for (let i = 0; i < 80; i++) w = applyAction(w, 'session', {}, T + i * DAY);
  ok(w.jours.length === MAX_JOURS, `au plus ${MAX_JOURS} jours gardés`);
  ok(JSON.stringify(cleanProps({ q: 'x'.repeat(60), slug: 'y'.repeat(100), n: 3, ok: true })) === JSON.stringify({ q: 'x'.repeat(40), slug: 'y'.repeat(80), n: 3, ok: true }),
    'propriétés d\'une action : la recherche coupée à 40, le reste à 80');
  ok(cleanProps({ a: 1, b: 2, c: 3, d: 4, e: 5 }) === null && cleanProps({ a: { b: 1 } }) === null && cleanProps({ 'A-B': 1 }) === null && cleanProps([1]) === null && JSON.stringify(cleanProps(undefined)) === '{}',
    'plus de 4 propriétés, une valeur composée, une clé illisible : refusé');
}

// ─── /e accepte l'arrivée sans bras ───
{
  const { parsePageEvent } = mods.abMath;
  const a = parsePageEvent(JSON.stringify({ e: 'arrivee', v: V, p: { origine: 'google', page: '/' } }));
  ok(a && a.event === 'arrivee' && a.bras === null && a.props.origine === 'google', 'l\'arrivée est lue sans bras');
  ok(parsePageEvent(JSON.stringify({ e: 'arrivee', v: V, b: 'C' })) === null, 'l\'arrivée avec un bras inconnu : refusée');
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, p: { ecran: 'niche' } })) === null, 'un événement du test sans bras : toujours refusé');
}

// ─── L'origine lue à l'arrivée ───
{
  ok(origineDe({ ua: 'Mozilla/5.0 (iPhone) BytedanceWebview/d8a21c6', referrer: '', host: 'kopycat.app' }).origine === 'tiktok', 'le navigateur de l\'appli TikTok : TikTok');
  ok(origineDe({ search: '?utm_source=tiktok', host: 'kopycat.app' }).origine === 'tiktok', 'utm_source=tiktok : TikTok');
  ok(origineDe({ referrer: 'https://l.instagram.com/', host: 'kopycat.app' }).origine === 'instagram', 'un lien d\'Instagram : Instagram');
  ok(origineDe({ referrer: 'https://www.google.fr/', host: 'kopycat.app' }).origine === 'google', 'la recherche Google : Google');
  ok(origineDe({ referrer: 'https://kopycat.app/tarifs', host: 'kopycat.app' }).origine === 'direct', 'un lien du site lui-même : accès direct');
  const o = origineDe({ referrer: 'https://www.reddit.com/r/x', host: 'kopycat.app' });
  ok(o.origine === 'autre' && o.hote === 'reddit.com', 'un autre site : « autre », avec son nom');
}

// ─── Les actions de l'app ───
{
  ok(JSON.stringify(actionOfSave('follows', { apps: ['a'] }, { apps: ['a', 'b'] })) === JSON.stringify(['suivi', { quoi: 'apps', id: 'b' }]), 'suivre une app : « suivi »');
  ok(actionOfSave('follows', { apps: ['a', 'b'] }, { apps: ['a'] }) === null, 'ne plus suivre : rien');
  ok(JSON.stringify(actionOfSave('alertRules', [1], [1, 2])) === JSON.stringify(['alerte', null]) && actionOfSave('alertRules', [1, 2], [1]) === null, 'créer une alerte : « alerte » ; en retirer une : rien');
  ok(actionOfSave('folders', {}, { x: 1 }) === null, 'un dossier : rien');
  ok(JSON.stringify(actionOfRoute('/app/apps/:slug', { slug: 'cal-ai' })) === JSON.stringify(['app', { slug: 'cal-ai' }]) && actionOfRoute('/app/apps', {}) === null, 'la fiche d\'une app : « app » ; une liste : rien');
  ok(verrouOf('/app/apps/cal-ai') === 'app' && verrouOf('/app/formats') === 'formats' && verrouOf('/app/reglages') === 'autre', 'le verrou d\'un écran fermé, d\'après son adresse');
}

// ─── Les fonctions Convex ───
async function world({ email = 'lea@gmail.com', ageMs = MIN } = {}) {
  const m = memDb();
  const userId = await m.db.insert('users', { email });
  m.rows('users')[0]._creationTime = Date.now() - ageMs;
  const sessionId = await m.db.insert('authSessions', { userId, expirationTime: Infinity });
  return { m, userId, ctx: { db: m.db, __userId: userId, __sessionId: sessionId } };
}
const page = (ctx, e, v, b, p = {}, f = false, robot) => mods.mesure.page.handler(ctx, { e, v, b, f, p, ...(robot === undefined ? {} : { robot }) });
{
  const w = await world();
  await page(w.ctx, 'arrivee', V, null, { origine: 'google', page: '/' });
  await page(w.ctx, 'ab_exposition', V, 'B');
  ok(w.m.rows('parcours').length === 1 && w.m.rows('parcours')[0].b === 'B' && w.m.rows('parcours')[0].origine === 'google' && w.m.rows('traces').length === 2,
    'deux événements d\'un navigateur : un parcours, deux traces');
  ok(!('p' in w.m.rows('traces')[1]), 'une trace sans propriété n\'en porte pas (Convex refuse undefined)');
  ok((await mods.mesure.lier.handler(w.ctx, { visiteur: V })) === true && w.m.rows('parcours')[0].u === w.userId && w.m.rows('traces').at(-1).e === 'inscription',
    'à l\'inscription, le compte est rattaché à son parcours (trace « inscription »)');
  ok((await mods.mesure.lier.handler(w.ctx, { visiteur: V })) === false, 'une seconde fois : rien');
  await page(w.ctx, 'paywall_vu', V, 'B');
  ok(w.m.rows('parcours')[0].u === w.userId && w.m.rows('parcours')[0].paywall, 'un événement après l\'inscription garde le compte rattaché');
  ok((await mods.mesure.lier.handler(w.ctx, { visiteur: 'pas-un-uuid' })) === false, 'identifiant illisible : rien');
}
{
  const w = await world({ ageMs: 31 * MIN });
  await page(w.ctx, 'arrivee', V, null, { origine: 'direct', page: '/' });
  ok((await mods.mesure.lier.handler(w.ctx, { visiteur: V })) === false && !w.m.rows('parcours')[0].u, 'compte de plus de 30 min (compte d\'avant) : pas rattaché');
  w.ctx.__userId = null;
  ok((await mods.mesure.lier.handler(w.ctx, { visiteur: V })) === false, 'sans session : rien');
}
{
  const w = await world();
  await mods.mesure.action.handler(w.ctx, { e: 'session', v: V });
  await mods.mesure.action.handler(w.ctx, { e: 'app', p: { slug: 'cal-ai' }, v: V });
  await mods.mesure.action.handler(w.ctx, { e: 'recherche', p: { q: 'budget', a: 1, b: 2, c: 3, d: 4 } });
  await mods.mesure.action.handler(w.ctx, { e: 'pirater', p: {} });
  const u = w.m.rows('usages');
  ok(u.length === 1 && u[0].u === w.userId && u[0].n.session === 1 && u[0].n.app === 1 && !u[0].n.recherche && u[0].premiere.e === 'app', 'les actions s\'ajoutent à l\'usage du compte ; propriétés refusées ou action inconnue : rien');
  const tr = w.m.rows('traces');
  ok(tr.length === 2 && tr[1].u === w.userId && tr[1].v === V && tr[1].p.slug === 'cal-ai', 'chaque action laisse une trace, avec le compte et le navigateur');
  w.ctx.__userId = null;
  await mods.mesure.action.handler(w.ctx, { e: 'app', p: { slug: 'x' } });
  ok(w.m.rows('traces').length === 2, 'sans session : rien');
}
{
  const w = await world({ email: 'admin@kopycat.app' });
  const lea = await w.m.db.insert('users', { email: 'lea@gmail.com', abVisiteur: V });
  await w.m.db.insert('authAccounts', { userId: lea, provider: 'google', providerAccountId: 'g' });
  await w.m.db.insert('subscriptions', { userId: lea, membershipId: 'm1', status: 'active', periodDays: 30, cancelAtPeriodEnd: false });
  await w.m.db.insert('whopPayments', { paymentId: 'p1', userId: lea, total: '29.99', currency: 'eur', status: 'paid', createdAt: 5 });
  await w.m.db.insert('whopPayments', { paymentId: 'p2', userId: lea, total: '29.99', currency: 'eur', status: 'failed', createdAt: 6 });
  await w.m.db.insert('checkoutLinks', { userId: lea, key: 'k1', url: 'u', at: 9 });
  await w.m.db.insert('checkoutLinks', { userId: lea, key: 'k2', url: 'u', at: 4 });
  await page(w.ctx, 'arrivee', V, null, { origine: 'tiktok', page: '/plan' });
  await w.m.db.insert('traces', { u: lea, e: 'app', p: { slug: 'cal-ai' } });
  await w.m.db.insert('traces', { u: lea, e: 'app', p: { slug: 'sideshift' } });
  const old = await w.m.db.insert('traces', { u: lea, e: 'video' });
  w.m.rows('traces').find((r) => r._id === old)._creationTime = Date.now() - 8 * DAY;
  delete process.env.ADMIN_EMAILS;
  ok((await mods.mesure.detail.handler(w.ctx, {})) === null && (await mods.mesure.personne.handler(w.ctx, { u: lea })) === null, 'hors ADMIN_EMAILS : rien');
  process.env.ADMIN_EMAILS = 'autre@x.fr, admin@kopycat.app';
  await page(w.ctx, 'arrivee', V2, null, { origine: 'direct', page: '/inscription', langue: 'fr', appareil: 'ordinateur' }, false, true);
  await page(w.ctx, 'ab_exposition', V2, 'A', { langue: 'fr', appareil: 'ordinateur' }, false, true);
  ok(w.m.rows('parcours').find((p) => p.v === V2).robot === true && w.m.rows('traces').filter((t) => t.v === V2).length === 2, 'un robot : son parcours est gardé, marqué, avec ses traces');
  const d = await mods.mesure.detail.handler(w.ctx, {});
  ok(d.robots.length === 1 && d.robots[0].b === 'A' && d.robots[0].langue === 'fr' && d.robots[0].appareil === 'ordinateur' && typeof d.robots[0].t0 === 'number' && !d.parcours.some((p) => p.v === V2),
    'le détail retire le robot des parcours et le compte à part (bras, langue, appareil, arrivée)');
  ok(d.users.length === 2 && d.parcours.length === 1 && d.parcours[0].origine === 'tiktok' && d.parcours[0].x === null && d.users.find((u) => u.id === lea).visiteur === V,
    'le détail rend les comptes et les parcours');
  ok(d.paiements.length === 1 && d.paiements[0].total === 29.99 && d.clics.length === 1 && d.clics[0].t === 4 && d.abonnes[0].actif === true && d.abonnes[0].annuel === false,
    'paiements reçus seulement, premier clic sur payer, abonnement actif et mensuel');
  ok(d.semaine.length === 1 && d.semaine[0].n.app === 2 && !d.semaine[0].n.video, 'les abonnés, cette semaine : leurs actions des 7 derniers jours seulement');
  const pe = await mods.mesure.personne.handler(w.ctx, { u: lea });
  ok(pe.google === true && pe.traces.length === 4 && pe.traces[0].e === 'video' && pe.traces.some((t) => t.e === 'arrivee'),
    'le parcours d\'une personne : son navigateur (via le compte) et son compte, dans l\'ordre ; inscrite par Google');
}

// ─── Les chances ───
{
  const c0 = M.chance(10, 100, 10, 100);
  ok(Math.abs(c0 - 0.5) < 0.03, `même taux des deux côtés : ${Math.round(c0 * 100)} % (50 % attendu)`);
  ok(M.chance(5, 200, 30, 200) > 0.99 && M.chance(30, 200, 5, 200) < 0.01, 'un écart net : B sûr de gagner, ou sûr de perdre');
  ok(M.chance(0, 0, 1, 5) === null, 'sans visiteur : pas de chances');
  ok(M.chance(10, 100, 12, 100) === M.chance(10, 100, 12, 100), 'les simulations ont une graine : le même chiffre à chaque affichage');
  const r = M.chanceRevenu({ vis: 400, pay: 8, montants: Array(8).fill(30) }, { vis: 400, pay: 20, montants: Array(20).fill(30) });
  ok(r > 0.95, `revenu par visiteur, 8 payés contre 20 : B devant à ${Math.round(r * 100)} %`);
  ok(M.visiteursNecessaires(0, 100) === null && M.visiteursNecessaires(4, 200) === 2300, 'visiteurs nécessaires pour voir doubler 2 % de paiement : 2 300');
}

// ─── Les calculs de la page ───
const NOW = Date.UTC(2026, 11, 10, 12, 0);
const T0 = NOW - 5 * DAY;
function dataset() {
  const ecr = (keys) => Object.fromEntries(keys.map((k, i) => [k, i * 20_000]));
  const ALL = ['accueil', 'objectif', 'niche', 'temps', 'visage', 'blocage', 'preuve', 'calcul', 'plan', 'manque', 'inscription', 'app', 'engagement', 'paywall'];
  return {
    now: NOW,
    users: [
      { id: 'u1', t: T0 + MIN, email: 'lea@gmail.com', test: false, bras: 'A', force: false, visiteur: 'v1' },
      { id: 'u2', t: T0 + 2 * MIN, email: 'max@icloud.com', test: false, bras: 'B', force: false, visiteur: 'v2' },
      { id: 'u8', t: T0 + 3 * HOUR, email: 'z@exemple.fr', test: true, bras: 'B', force: false, visiteur: 'v8' },
      { id: 'u0', t: NOW - 30 * DAY, email: 'old@gmail.com', test: false, bras: null, force: false, visiteur: null },
    ],
    parcours: [
      { v: 'v1', t0: T0, u: 'u1', b: 'A', x: T0, f: false, langue: 'fr', appareil: 'telephone', origine: 'tiktok', page: '/', ecrans: null, reponses: null, paywall: T0 + 3 * MIN, payer: null },
      { v: 'v2', t0: T0, u: 'u2', b: 'B', x: T0, f: false, langue: 'fr', appareil: 'ordinateur', origine: 'google', page: '/plan', ecrans: ecr(ALL), reponses: { objectif: '3000', niche: 'side' }, paywall: T0 + 5 * MIN, payer: null },
      { v: 'v3', t0: T0 + DAY, u: null, b: 'B', x: T0 + DAY, f: false, langue: 'en', appareil: 'telephone', origine: 'tiktok', page: '/plan', ecrans: ecr(ALL.slice(0, 11)), reponses: { objectif: '20000' }, paywall: null, payer: null },
      { v: 'v4', t0: T0 + 2 * DAY, u: null, b: 'B', x: T0 + 2 * DAY, f: false, langue: 'fr', appareil: 'telephone', origine: 'instagram', page: '/plan', ecrans: ecr(ALL.slice(0, 2)), reponses: null, paywall: null, payer: null },
      { v: 'v5', t0: T0 + 3 * DAY, u: null, b: 'A', x: T0 + 3 * DAY, f: false, langue: 'fr', appareil: 'ordinateur', origine: 'direct', page: '/', ecrans: null, reponses: null, paywall: null, payer: null },
      { v: 'v6', t0: T0 + 3 * DAY, u: null, b: 'B', x: T0 + 3 * DAY, f: true, langue: 'fr', appareil: 'ordinateur', origine: 'direct', page: '/plan', ecrans: ecr(ALL.slice(0, 3)), reponses: null, paywall: null, payer: null },
      { v: 'v7', t0: T0 + 4 * DAY, u: null, b: 'A', x: null, f: false, langue: 'fr', appareil: 'telephone', origine: 'direct', page: '/', ecrans: null, reponses: null, paywall: null, payer: null },
      { v: 'v8', t0: T0 + 3 * HOUR, u: 'u8', b: 'B', x: T0 + 3 * HOUR, f: false, langue: 'fr', appareil: 'telephone', origine: 'tiktok', page: '/plan', ecrans: ecr(ALL), reponses: null, paywall: null, payer: null },
      { v: 'v9', t0: T0 + 4 * DAY, u: null, b: 'A', x: null, f: false, langue: 'fr', appareil: 'telephone', origine: null, page: null, ecrans: null, reponses: null, paywall: T0 + 4 * DAY, payer: null },
    ],
    usages: [
      { u: 'u1', jours: [jourParis(T0), jourParis(T0) + 1], dernier: T0 + DAY, n: { app: 3 }, premiere: { e: 'app', t: T0 + 30 * MIN }, verrous: { apercu: 2 } },
      { u: 'u2', jours: [jourParis(T0)], dernier: T0 + 2 * DAY, n: { copie: 1 }, premiere: { e: 'copie', t: T0 + 2 * DAY }, verrous: null },
    ],
    clics: [{ u: 'u1', t: T0 + 5 * MIN }, { u: 'u2', t: T0 + 10 * MIN }],
    paiements: [{ u: 'u1', t: T0 + 10 * MIN, total: 29.99, devise: 'eur' }, { u: 'u2', t: T0 + 20 * MIN, total: 34.99, devise: 'usd' }],
    abonnes: [{ u: 'u1', actif: true, annuel: false, t: T0 + 10 * MIN }, { u: 'u2', actif: true, annuel: true, t: T0 + 20 * MIN }],
    semaine: [{ u: 'u1', n: { app: 3, video: 1 } }, { u: 'u2', n: {} }],
  };
}
{
  const D = dataset();
  const ab = M.computeAB(D, { hideTests: true });
  ok(ab.A.vis === 2 && ab.B.vis === 3, 'test A/B : tirés pendant la mesure seulement (ni ancien visiteur, ni bras imposé, ni compte de test)');
  ok(ab.A.ins === 1 && ab.A.pay === 1 && ab.B.ins === 1 && ab.B.pay === 1 && Math.abs(ab.B.rev - 34.99 * M.USD_EUR) < 1e-9, 'inscrits, payés, revenu (dollars en euros)');
  ok(ab.A.insc === 2 && ab.B.insc === 2, 'l\'écran d\'inscription : tout le bras A, les B qui y sont arrivés');
  ok(ab.etat === 'tot' && ab.titre === 'Trop tôt pour trancher' && /Un payé de chaque côté/.test(ab.texte), 'un payé de chaque côté : trop tôt pour trancher');
  ok(ab.rows.length === 8 && ab.rows[7].juge && ab.rows[0].c === null && ab.rows[2].c !== null, 'huit étapes, le revenu par visiteur en juge');
  ok(ab.courbe.insA.at(-1) === 1 && ab.courbe.insB.at(-1) === 1 && ab.courbe.jours.length === 6, 'la courbe cumule les inscrits jour par jour');
  ok(M.computeAB(D, { hideTests: false }).B.vis === 4, 'avec les comptes de test : un visiteur B de plus');
  ok(M.computeAB(D, { hideTests: true, langue: 'en' }).B.vis === 1 && M.computeAB(D, { hideTests: true, appareil: 'ordinateur' }).A.vis === 1, 'filtres langue et appareil');
  ok(ab.robots.A === 0 && ab.robots.B === 0 && ab.rows[0].sub === 'Tirés au sort à l’arrivée', 'sans robot : la première ligne ne change pas');
  const DR = { ...D, robots: [{ b: 'A', langue: 'fr', appareil: 'ordinateur' }, { b: 'A', langue: 'en', appareil: 'ordinateur' }, { b: 'B', langue: 'fr', appareil: 'telephone' }] };
  const abR = M.computeAB(DR, { hideTests: true });
  ok(abR.A.vis === 2 && abR.B.vis === 3 && abR.robots.A === 2 && abR.robots.B === 1, 'les robots tirés au sort restent hors du test, comptés par bras');
  ok(sp(abR.rows[0].sub) === 'Tirés au sort, hors 3 robots (A 2, B 1)', `la première ligne dit combien de robots sont écartés (${abR.rows[0].sub})`);
  ok(sp(M.computeAB(DR, { hideTests: true, langue: 'en' }).rows[0].sub) === 'Tirés au sort, hors 1 robot (A 1, B 0)', 'sous les mêmes filtres que les visiteurs');

  const ob = M.computeOnboarding(D, { hideTests: true });
  const INS = M.ECRANS.findIndex((e) => e[0] === 'inscription');
  ok(ob.N === 3 && ob.ecrans[0].vus === 3 && ob.ecrans[INS].vus === 2 && ob.ecrans[INS].partis === 1 && ob.ecrans[1].partis === 1, 'onboarding : vus et partis écran par écran');
  ok(ob.ecrans.at(-1).partis === 0, 'au paywall, celui qui a payé n\'est pas parti');
  const obj = ob.questions.find((q) => q.titre === 'Objectif de revenu');
  ok(obj.rep[1].n === 1 && obj.rep[1].i === 1 && obj.rep[3].n === 1 && obj.rep[3].i === 0, 'les objectifs groupés par tranche, avec qui s\'inscrit');

  const ac = M.computeActivation(D, { hideTests: true });
  ok(!ac.vide && ac.N === 2 && ac.avant === 1 && /50 %/.test(ac.kpis[0][1]) && ac.kpis[2][2] === '1 sur 2', 'activation : 1 sur 2 activé en 24 h, 1 sur 2 revenu le lendemain, l\'inscrit d\'avant à part');
  ok(ac.verrous[0].clics === 2 && ac.verrous[0].pers === 1 && ac.verrous[0].pay === 1, 'le verrou de l\'aperçu : 2 clics, 1 personne, qui a payé');
  ok(ac.abonnes[0][1] === '1 sur 2' && ac.abonnes[1][1] === '2', 'les abonnés cette semaine : actifs, médiane des apps ouvertes');
  ok(M.computeActivation({ ...D, users: [D.users[3]] }, { hideTests: true }).vide, 'aucun inscrit depuis le début de la mesure : l\'écran « la mesure démarre »');

  const pr = M.computeProvenance(D, { hideTests: true, period: 'tout' });
  ok(pr.total === 6 && pr.origines.find((o) => o.k === 'tiktok').vis === 2 && pr.origines.find((o) => o.k === 'direct').vis === 2 && !pr.origines.some((o) => o.k === null),
    'provenance : les arrivées seulement (ni compte de test, ni parcours sans arrivée, ni bras imposé)');
  ok(sp(pr.titre) === 'L’appli TikTok amène le plus de visiteurs : 2 sur 6', 'trop peu de visiteurs par origine : on dit qui en amène le plus');

  const pe = M.computePersonnes(D, { hideTests: true });
  ok(pe.lignes.length === 3 && pe.lignes[0].id === 'u2' && pe.lignes[0].statut === 'paye' && pe.lignes[2].id === 'u0' && pe.lignes[2].action === '—', 'personnes : les plus récentes d\'abord, statut et première action');
  ok(M.computePersonnes(D, { hideTests: true, filtre: 'payes' }).lignes.length === 2 && M.computePersonnes(D, { hideTests: true, q: 'MAX@' }).lignes.length === 1, 'filtre « Payés » et recherche par e-mail');
  ok(pe.lignes[0].mail === 'm•••@icloud.com', 'l\'e-mail est masqué');

  const perso = {
    inscrit: T0 + 2 * MIN, google: false, traces: [
      { t: T0, e: 'arrivee', p: { page: '/plan' } },
      { t: T0 + 1000, e: 'onboarding_reponse', p: { question: 'temps', reponse: '60' } },
      { t: T0 + 3 * MIN, e: 'session', p: null },
      { t: T0 + 4 * MIN, e: 'video', p: null }, { t: T0 + 5 * MIN, e: 'video', p: null }, { t: T0 + 6 * MIN, e: 'video', p: null },
      { t: T0 + DAY, e: 'session', p: null },
      { t: T0 + DAY + MIN, e: 'recherche', p: { q: 'budget' } },
    ],
  };
  const P = M.computeParcours(pe.lignes[0], perso, D);
  const txt = P.jours.flatMap((j) => j.ev.map((e) => sp(e.t)));
  ok(P.jours.length === 2 && txt[0] === 'Arrive sur /plan · Recherche Google' && txt[1] === 'Temps : 1 h par jour' && txt[2] === 'Crée son compte, par e-mail', 'le parcours : arrivée, réponses, compte créé');
  ok(txt.includes('Regarde 3 vidéos') && txt.includes('Revient') && txt.includes('Cherche « budget »') && txt.some((t) => /^Paie 34,99 \$, annuel$/.test(t)), 'vidéos regroupées, retour, recherche, paiement');
}
{
  // Assez de visiteurs : la recherche Google rapporte 4 fois TikTok par visiteur.
  const users = [], parcours = [], paiements = [];
  const add = (i, origine, paid) => {
    const v = `w${i}`;
    parcours.push({ v, t0: NOW - DAY, u: paid ? `p${i}` : null, b: null, x: null, f: false, langue: 'fr', appareil: 'telephone', origine, page: '/', ecrans: null, reponses: null, paywall: null, payer: null });
    if (paid) { users.push({ id: `p${i}`, t: NOW - DAY + MIN, email: `p${i}@gmail.com`, test: false, bras: null, force: false, visiteur: v }); paiements.push({ u: `p${i}`, t: NOW - DAY + HOUR, total: 30, devise: 'eur' }); }
  };
  for (let i = 0; i < 40; i++) add(i, 'tiktok', i === 0);
  for (let i = 40; i < 60; i++) add(i, 'google', i < 42);
  const pr = M.computeProvenance({ now: NOW, users, parcours, usages: [], clics: [], paiements, abonnes: [], semaine: [] }, { hideTests: true, period: '7' });
  ok(sp(pr.titre) === 'La recherche Google : 3,00 € par visiteur, 4 fois l’appli TikTok' && pr.origines.find((o) => o.k === 'google').rc === '#4C9AFF', 'la meilleure origine par visiteur, comparée à celle qui amène le plus');
}

// ─── La période : depuis le dernier jalon (par défaut) ou depuis le début ───
{
  const J = M.DEPUIS;
  ok(J === Date.parse('2026-12-07T17:23:30+01:00') && M.PERIODES[0][0] === J && sp(M.PERIODES[0][1]) === 'Depuis le 07/12 17 h 23' && M.PERIODES.at(-1)[0] === null && M.PERIODES.at(-1)[1] === 'Depuis le début',
    'la période par défaut part du dernier jalon, l\'annuel à −40 % le 07/12 à 17 h 23 (Paris) ; puis « Depuis le début »');
  ok(M.JALONS.length === 2 && M.JALONS.some((j) => j.t === Date.parse('2026-12-07T16:25:00+01:00') && j.court === 'bras refaits'), 'le jalon des bras refaits (16 h 25) reste marqué');
  const parc = (v, t0, b, u, o = {}) => ({ v, t0, u, b, x: t0, f: false, langue: 'fr', appareil: 'telephone', origine: 'tiktok', page: b === 'A' ? '/' : '/plan', ecrans: b === 'B' ? { accueil: 0 } : null, reponses: null, paywall: null, payer: null, ...o });
  const D = {
    now: J + 2 * DAY,
    users: [
      { id: 'ua', t: J - 50 * MIN, email: 'avant@gmail.com', test: false, bras: 'A', force: false, visiteur: 'va' },
      { id: 'ub', t: J + 70 * MIN, email: 'apres@gmail.com', test: false, bras: 'B', force: false, visiteur: 'vb' },
    ],
    parcours: [
      parc('v0', J - 3 * DAY, 'B', null, { origine: 'direct' }),
      parc('va', J - HOUR, 'A', 'ua'),
      parc('vb', J + HOUR, 'B', 'ub', { origine: 'google', ecrans: { accueil: 0, inscription: 20_000 } }),
    ],
    robots: [{ b: 'A', langue: 'fr', appareil: 'telephone', t0: J - DAY }, { b: 'B', langue: 'fr', appareil: 'telephone', t0: J + MIN }, { b: 'B', langue: 'fr', appareil: 'telephone' }],
    usages: [], clics: [], paiements: [], abonnes: [], semaine: [],
  };
  const defaut = { hideTests: true, depuis: M.DEPUIS }, debut = { hideTests: true, depuis: null };
  const ab = M.computeAB(D, defaut), ab0 = M.computeAB(D, debut);
  ok(ab.A.vis === 0 && ab.B.vis === 1 && ab.A.ins === 0 && ab.B.ins === 1, 'test A/B, période par défaut : le visiteur arrivé avant le jalon (et son inscription) n\'y est pas');
  ok(ab0.A.vis === 1 && ab0.B.vis === 2 && ab0.A.ins === 1, '« Depuis le début » : il y est');
  ok(ab.robots.A === 0 && ab.robots.B === 2 && ab0.robots.A === 1, 'les robots suivent la période, d\'après leur arrivée (sans arrivée lue : comptés)');
  ok(sp(ab.periode) === 'Depuis le 07/12 17 h 23 · 3 jours' && sp(ab0.periode) === 'Depuis le 04/12 · 6 jours', `le texte de la période (${ab.periode} ; ${ab0.periode})`);
  ok(ab.courbe.jours[0] === '07/12' && ab.courbe.jalons.length === 0 && ab0.courbe.jalons.length === 1 && ab0.courbe.jalons[0].i === 3 && sp(ab0.courbe.jalons[0].label) === '07/12 · bras refaits · annuel −40 %',
    'la courbe part du jalon ; depuis le début, elle marque le 07/12 d\'un seul trait, les deux jalons du jour réunis');
  ok(M.computeOnboarding(D, defaut).N === 1 && M.computeOnboarding(D, debut).N === 2, 'onboarding B : la même période');
  const ac = M.computeActivation(D, defaut), ac0 = M.computeActivation(D, debut);
  ok(ac.N === 1 && ac.jalon && sp(ac.sous) === '1 inscrit depuis le 07/12 17 h 23' && ac0.N === 2 && !ac0.jalon, 'activation : un inscrit compte si son inscription est après le jalon');
  ok(M.computeProvenance(D, { ...defaut, period: 'tout' }).total === 1 && M.computeProvenance(D, { ...debut, period: 'tout' }).total === 3
    && sp(M.computeProvenance(D, { ...defaut, period: '30' }).sousCourt) === 'Depuis le 07/12 17 h 23 · 1 visiteur', 'provenance : la même période, dite dans le sous-titre');
  const pe = M.computePersonnes(D, defaut);
  ok(pe.lignes.length === 1 && pe.lignes[0].id === 'ub' && M.computePersonnes(D, debut).lignes.length === 2 && sp(pe.sousCourt) === '1 inscrit depuis le 07/12 17 h 23 · 0 payé', 'personnes : les inscrits de la période');
}

end();
