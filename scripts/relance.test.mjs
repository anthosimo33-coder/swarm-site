// Les e-mails de relance du 1er mois à -50 % (convex/relance.ts, 06/12/2026) : qui entre, quand chaque e-mail part, ce
// qu'il dit, l'arrêt (payé, désinscrit, compte fermé), le lien de paiement et la page de désinscription. Les vraies
// fonctions sur une base en mémoire, avec un faux Whop et un faux Resend ; l'heure est fixée à chaque passage.
// Usage : node scripts/relance.test.mjs   (ou <dossier convex>, pour la contre-épreuve)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checker, load, memDb, quiet, root } from './test-kit.mjs';

const { ok, end } = checker();
const dir = path.resolve(process.argv[2] ?? path.join(root, 'convex'));
const entry = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-relance-')), 'entry.ts');
const MODS = ['relance', 'whop', 'users', 'session', 'authLimits', 'mail', 'mailTemplates'];
fs.writeFileSync(entry, MODS.map((m) => `export * as ${m} from ${JSON.stringify(path.join(dir, m + '.ts'))};`).join('\n'));
const mods = await load(entry, [[/^@convex-dev\/auth\/server$/, `
export const getAuthUserId = async (ctx) => ctx.__userId ?? null;
export const getAuthSessionId = async (ctx) => ctx.__sessionId ?? null;
export const modifyAccountCredentials = async () => {}, retrieveAccount = async () => null;`]]);
process.env.WHOP_API_KEY = 'test';
process.env.RESEND_API_KEY = 'test';
globalThis.setTimeout = (f) => { f(); return 0; }; // l'espacement des envois (Resend : 2 par seconde) ne ralentit pas le banc

// Les tarifs de l'offre, tels que creerTarifsMoitie les crée (leurs ids, rangés dans PLANS après création).
const { PLANS } = mods.whop;
PLANS.moitie.id = 'plan_moitie';
PLANS.moitieUsd.id = 'plan_moitie_usd';
// Le bras « 19 » du test de prix (convex/abMath.ts) : 9,99 puis 19,99, tels que creerTarifsPrix19 les crée.
PLANS.moitie19.id = 'plan_moitie19';
PLANS.moitie19Usd.id = 'plan_moitie19_usd';

// ─── Le faux Whop et le faux Resend ───
const PRODUCT = 'prod_WtWqNkTHQMRA9';
let net;
function resetNet() {
  net = {
    mails: [], checkouts: [], resendDown: false,
    variants: {
      plan_moitie: { id: 'plan_moitie', product: { id: PRODUCT }, billing_type: 'renewal', billing_period: 30, renewal_price: 29.99, initial_price: 14.99, trial_period_days: 30, currency: 'eur', visibility: 'hidden' },
      plan_moitie_usd: { id: 'plan_moitie_usd', product: { id: PRODUCT }, billing_type: 'renewal', billing_period: 30, renewal_price: 29.99, initial_price: 14.99, trial_period_days: 30, currency: 'usd', visibility: 'hidden' },
      plan_moitie19: { id: 'plan_moitie19', product: { id: PRODUCT }, billing_type: 'renewal', billing_period: 30, renewal_price: 19.99, initial_price: 9.99, trial_period_days: 30, currency: 'eur', visibility: 'hidden' },
      plan_moitie19_usd: { id: 'plan_moitie19_usd', product: { id: PRODUCT }, billing_type: 'renewal', billing_period: 30, renewal_price: 19.99, initial_price: 9.99, trial_period_days: 30, currency: 'usd', visibility: 'hidden' },
    },
  };
}
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url)), body = init.body ? JSON.parse(init.body) : null;
  if (u.host === 'api.resend.com') {
    if (net.resendDown) return new Response('quota', { status: 429 });
    net.mails.push(body);
    return json({ id: 're_' + net.mails.length });
  }
  const p = u.pathname.replace('/api/v1', '');
  let m;
  if ((m = p.match(/^\/variants\/([^/]+)$/))) return net.variants[m[1]] ? json(net.variants[m[1]]) : json({ error: 'introuvable' }, 404);
  if (p === '/checkout_configurations') { net.checkouts.push(body); return json({ purchase_url: `https://whop.com/checkout/${body.variant_id}/${net.checkouts.length}` }); }
  return json({ error: 'route inconnue ' + p }, 404);
};

// ─── Le monde : comptes et horloge ───
const H = 3_600_000;
const at = (s) => Date.parse(s);
const T0 = at('2026-12-07T10:00:00+01:00'); // lundi 7 décembre, 10 h à Paris
const withNow = async (t, f) => { const real = Date.now; Date.now = () => t; try { return await f(); } finally { Date.now = real; } };

function world() {
  const m = memDb();
  const call = (ref, a) => { const [mod, fn] = ref.__path.split('.'); const f = mods[mod]?.[fn]; if (!f) throw new Error('fonction inconnue ' + ref.__path); return f.handler(ctx, a); };
  const ctx = { db: m.db, runQuery: call, runMutation: call, runAction: call, scheduler: { runAfter: async () => null, runAt: async () => null } };
  const user = (email, created, extra = {}) => m.db.insert('users', { email, _creationTime: created, ...extra });
  const tick = (t) => withNow(t, () => quiet(() => mods.relance.tick.handler(ctx, {})));
  const row = async (userId) => (m.rows('relances').find((r) => r.userId === userId) ?? null);
  const http = (fn, t, url, method = 'GET', headers = {}) => withNow(t, () => quiet(() => mods.relance[fn](ctx, new Request(url, { method, headers }))));
  return { m, ctx, user, tick, row, http };
}
const mailsTo = (to) => net.mails.filter((x) => x.to[0] === to);
const tagOf = (x) => x.tags[0].value;

// ─── Qui entre, et le 1er e-mail ───
{
  resetNet();
  const w = world();
  const old = await w.user('ancien@mail.test', at('2026-11-12T09:00:00+01:00'));
  const fr = await w.user('jules@mail.test', T0 - 30 * H, { lang: 'fr' });
  const en = await w.user('sam@mail.test', T0 - 30 * H, { lang: 'en' });
  const recent = await w.user('recent@mail.test', T0 - 2 * H);
  const test = await w.user('essai@exemple.fr', T0 - 30 * H);
  const pro = await w.user('pro@mail.test', T0 - 30 * H, { pro: true, proManual: true });
  const payeur = await w.user('parti@mail.test', T0 - 30 * H);
  await w.m.db.insert('subscriptions', { userId: payeur, membershipId: 'mem_p', variantId: 'plan_ilOWoZwgoZGwK', status: 'canceled', periodDays: 30, price: '29.99', currency: 'eur', periodEnd: T0 - H, cancelAtPeriodEnd: false, manageUrl: null, updatedAt: 1 });
  const parti = await w.user('desinscrit@mail.test', T0 - 30 * H, { promoOptOut: T0 - 40 * H });

  await w.tick(T0);
  const sentTo = net.mails.map((x) => x.to[0]).sort();
  ok(JSON.stringify(sentTo) === JSON.stringify(['ancien@mail.test', 'jules@mail.test', 'sam@mail.test']),
    `J+1 : seuls les inscrits de plus de 24 h sans abonnement reçoivent l'offre, anciens comptes compris (${sentTo.join(', ')})`);
  ok(!(await w.row(recent)) && !(await w.row(test)) && !(await w.row(pro)) && !(await w.row(payeur)) && !(await w.row(parti)),
    'pas de relance pour un compte de moins de 24 h, de test, Pro, qui a déjà payé, ou désinscrit');

  const m1 = mailsTo('jules@mail.test')[0];
  const r1 = await w.row(fr);
  ok(tagOf(m1) === 'offre-moitie-1' && m1.subject === '-50 % pour lancer ton propre business', `e-mail 1 : objet (${m1.subject})`);
  ok(r1.endsAt === at('2026-12-10T10:00:00+01:00') && /jeudi 10 décembre à 10 h/.test(m1.html) && /14,99 €/.test(m1.html) && /29,99 €/.test(m1.html),
    'e-mail 1 : 14,99 € au lieu de 29,99 €, jusqu’au jeudi 10 décembre à 10 h (72 h, heure de Paris)');
  ok(/^[0-9a-f]{64}$/.test(r1.token) && m1.html.includes(`https://www.kopycat.io/offre/${r1.token}`) && m1.text.includes(`https://www.kopycat.io/offre/${r1.token}`),
    'e-mail 1 : le bouton mène à www.kopycat.io/offre/<clé du compte> (HTML et texte)');
  ok(m1.headers?.['List-Unsubscribe'] === `<https://www.kopycat.io/desinscription/${r1.token}>` && m1.headers?.['List-Unsubscribe-Post'] === 'List-Unsubscribe=One-Click'
    && m1.html.includes(`https://www.kopycat.io/desinscription/${r1.token}`) && /Ne plus recevoir nos offres/.test(m1.html),
    'e-mail 1 : lien de désinscription dans le pied et en-tête List-Unsubscribe en un clic');
  const e1 = mailsTo('sam@mail.test')[0];
  ok(e1.subject === '50% off to start your own thing' && /\$14\.99/.test(e1.html) && /\$29\.99/.test(e1.html) && /72 hours/.test(e1.html) && /Unsubscribe from offers/.test(e1.html),
    `anglais : prix en dollars, fin en heures (${e1.subject})`);

  // Rien de plus avant l'heure ; le 2e e-mail à +48 h ; le 3e le dernier jour à 8 h.
  await w.tick(T0 + H);
  ok(net.mails.length === 3, `rien d'autre avant l'heure (${net.mails.length} e-mails)`);
  await w.tick(T0 + 48 * H);
  const m2 = mailsTo('jules@mail.test')[1];
  ok(m2 && tagOf(m2) === 'offre-moitie-2' && m2.subject === 'Plus que 24 h pour ton mois à -50 %' && /demain à 10 h/.test(m2.html),
    `e-mail 2 à +48 h : « plus que 24 h », « demain à 10 h » (${m2?.subject})`);
  ok(mailsTo('sam@mail.test')[1]?.subject === '24 hours left for your first month at 50% off', 'anglais : e-mail 2 en heures');
  ok((await w.row(fr)).nextAt === at('2026-12-10T08:00:00+01:00'), 'fin à 10 h : le 3e e-mail part le jour même à 8 h (pas à 4 h du matin)');
  await w.tick(at('2026-12-10T07:50:00+01:00'));
  ok(mailsTo('jules@mail.test').length === 2, 'pas de 3e e-mail avant 8 h');
  await w.tick(at('2026-12-10T08:00:00+01:00'));
  const m3 = mailsTo('jules@mail.test')[2];
  ok(m3 && tagOf(m3) === 'offre-moitie-3' && m3.subject === 'Dernières heures pour ton mois à -50 %' && /Ton offre se termine aujourd’hui à 10 h/.test(m3.html),
    `e-mail 3 : « se termine aujourd’hui à 10 h » (${m3?.subject})`);
  const done = await w.row(fr);
  ok(done.etat === 'fini' && done.fin === '3 e-mails' && done.step === 3, 'après le 3e e-mail, la relance est finie');
  await w.tick(T0 + 10 * 24 * H);
  ok(mailsTo('jules@mail.test').length === 3, 'jamais de 4e e-mail, et jamais une 2e relance pour le même compte');
  // Le curseur perdu (ligne effacée à la main) : les comptes déjà relancés ne rentrent pas une 2e fois.
  const before = w.m.rows('relances').length;
  for (const c of w.m.rows('relanceCurseur').slice()) await w.m.db.delete(c._id);
  await w.tick(T0 + 11 * 24 * H);
  ok(mailsTo('jules@mail.test').length === 3 && w.m.rows('relances').length === before, `curseur perdu : toujours une seule relance par compte (${before} → ${w.m.rows('relances').length} relances)`);
}

// ─── L'heure : la nuit, rien ne part ; le 3e e-mail suit la fin de l'offre ───
{
  resetNet();
  const w = world();
  const u = await w.user('nuit@mail.test', at('2026-12-06T03:00:00+01:00'));
  await w.tick(at('2026-12-07T03:10:00+01:00'));
  ok(net.mails.length === 0 && (await w.row(u)).nextAt === at('2026-12-07T08:00:00+01:00'), 'à 3 h du matin, le 1er e-mail attend 8 h (heure de Paris)');
  await w.tick(at('2026-12-07T08:00:00+01:00'));
  ok(net.mails.length === 1, 'à 8 h, il part');
  const { lastMailAt, endOf } = mods.relance;
  ok(endOf(at('2026-12-07T14:37:00+01:00')) === at('2026-12-10T15:00:00+01:00'), 'fin de l’offre : 72 h, à l’heure pleine suivante');
  ok(lastMailAt(at('2026-12-10T15:00:00+01:00')) === at('2026-12-10T09:00:00+01:00'), '3e e-mail : 6 h avant une fin à 15 h');
  ok(lastMailAt(at('2026-12-10T09:00:00+01:00')) === at('2026-12-09T20:00:00+01:00'), '3e e-mail : la veille à 20 h pour une fin à 9 h (8 h laisserait moins de 2 h)');
  ok(lastMailAt(at('2026-12-10T21:00:00+01:00')) === at('2026-12-10T15:00:00+01:00'), '3e e-mail : 15 h pour une fin à 21 h');
  // Une fin à 9 h : le 3e e-mail, parti la veille, dit « demain à 9 h ».
  const m = mods.mailTemplates.offerMail({ step: 3, email: 'x@mail.test', now: at('2026-12-09T20:00:00+01:00'), endsAt: at('2026-12-10T09:00:00+01:00'), href: 'h', unsub: 'u', offre: 14.99, normal: 29.99 });
  ok(/Ton offre se termine demain à 9 h/.test(m.html), 'e-mail 3 parti la veille : « se termine demain à 9 h »');
}

// ─── L'arrêt : payé, désinscrit, compte fermé ───
{
  resetNet();
  const w = world();
  const a = await w.user('paye@mail.test', T0 - 30 * H);
  const b = await w.user('ferme@mail.test', T0 - 30 * H);
  await w.tick(T0);
  await w.m.db.insert('subscriptions', { userId: a, membershipId: 'mem_a', variantId: 'plan_moitie', status: 'trialing', periodDays: 30, price: '29.99', currency: 'eur', periodEnd: T0 + 30 * 24 * H, cancelAtPeriodEnd: false, manageUrl: null, updatedAt: 1 });
  await w.m.db.patch(a, { pro: true });
  await withNow(T0 + H, () => w.ctx.runMutation({ __path: 'users.eraseAccount' }, { userId: b }));
  ok(!(await w.row(b)), 'compte fermé : sa relance est effacée avec lui');
  await w.tick(T0 + 48 * H);
  ok(mailsTo('paye@mail.test').length === 1 && (await w.row(a)).etat === 'fini' && (await w.row(a)).fin === 'abonné', 'payé après le 1er e-mail : plus rien, relance finie « abonné »');
  // Réglages : l'essai payant de l'offre (le 1er mois, déjà payé) se montre « actif ».
  const sessionId = await w.m.db.insert('authSessions', { userId: a, expirationTime: Infinity });
  const mine = await mods.whop.mine.handler({ ...w.ctx, __userId: a, __sessionId: sessionId }, {});
  ok(mine?.sub?.status === 'active' && mine.sub.active === true, `Réglages : l'offre en cours se dit « active », pas « essai » (${mine?.sub?.status})`);
}

// ─── Le lien de paiement de l'e-mail ───
{
  resetNet();
  const w = world();
  const fr = await w.user('jules@mail.test', T0 - 30 * H, { lang: 'fr' });
  const en = await w.user('sam@mail.test', T0 - 30 * H, { lang: 'en' });
  await w.tick(T0);
  const tf = (await w.row(fr)).token, te = (await w.row(en)).token;
  let r = await w.http('offre', T0 + H, `https://useful-owl-794.eu-west-1.convex.site/offre/${tf}`);
  ok(r.status === 302 && r.headers.get('location') === 'https://whop.com/checkout/plan_moitie/1', `offre ouverte : le paiement Whop au tarif de l'offre (${r.headers.get('location')})`);
  ok(net.checkouts[0]?.variant_id === 'plan_moitie' && net.checkouts[0]?.metadata?.kopycat_user === fr && net.checkouts[0]?.redirect_url === 'https://www.kopycat.io/app?paiement=ok',
    'le paiement est relié au compte (kopycat_user) et revient dans l’app');
  ok((await w.row(fr)).clics === 1, 'le clic est compté');
  // Ventes fermées (arrêt de Kopycat, 28/12/2026) : même le lien déjà créé, encore resservi pendant 1 h, ne vend plus.
  process.env.VENTES_OFF = '1';
  r = await w.http('offre', T0 + H + 60_000, `https://useful-owl-794.eu-west-1.convex.site/offre/${tf}`);
  delete process.env.VENTES_OFF;
  ok(r.headers.get('location') === 'https://www.kopycat.io/tarifs' && net.checkouts.length === 1, `ventes fermées : le lien d'un e-mail n'ouvre plus le paiement (${r.headers.get('location')})`);
  r = await w.http('offre', T0 + 2 * H, `https://useful-owl-794.eu-west-1.convex.site/offre/${te}`);
  ok(r.headers.get('location') === 'https://whop.com/checkout/plan_moitie_usd/2', 'compte anglais : le tarif en dollars');
  r = await w.http('offre', T0 + 73 * H, `https://useful-owl-794.eu-west-1.convex.site/offre/${tf}`);
  ok(r.headers.get('location') === 'https://www.kopycat.io/tarifs', `offre finie : les tarifs normaux (${r.headers.get('location')})`);
  r = await w.http('offre', T0 + 73 * H, `https://useful-owl-794.eu-west-1.convex.site/offre/${te}`);
  ok(r.headers.get('location') === 'https://www.kopycat.io/en/pricing', 'offre finie, compte anglais : /en/pricing');
  r = await w.http('offre', T0 + H, `https://useful-owl-794.eu-west-1.convex.site/offre/${'0'.repeat(64)}`);
  ok(r.headers.get('location') === 'https://www.kopycat.io/tarifs', 'clé inconnue : les tarifs');
  net.variants.plan_moitie.trial_period_days = 0; // l'essai devenu gratuit chez Whop : plus le tarif annoncé
  r = await w.http('offre', T0 + 3 * H, `https://useful-owl-794.eu-west-1.convex.site/offre/${tf}`);
  ok(r.headers.get('location') === 'https://www.kopycat.io/tarifs' && net.checkouts.length === 2, 'tarif changé chez Whop (essai, prix d’entrée) : jamais vendu, les tarifs à la place');
  net.variants.plan_moitie.trial_period_days = 30;
  await w.m.db.patch(fr, { pro: true });
  r = await w.http('offre', T0 + 4 * H, `https://useful-owl-794.eu-west-1.convex.site/offre/${tf}`);
  ok(r.headers.get('location') === 'https://www.kopycat.io/app', 'déjà abonné : l’app, pas un 2e paiement');
}

// ─── La désinscription ───
{
  resetNet();
  const w = world();
  const u = await w.user('jules@mail.test', T0 - 30 * H);
  await w.tick(T0);
  const t = (await w.row(u)).token;
  const url = `https://useful-owl-794.eu-west-1.convex.site/desinscription/${t}`;
  let r = await w.http('desinscription', T0 + H, url);
  let html = await r.text();
  ok(r.status === 200 && /Ne plus recevoir nos offres/.test(html) && /jules@mail\.test/.test(html) && /<form method="post"/.test(html) && !(await w.m.db.get(u)).promoOptOut,
    'GET : la page demande confirmation, sans désinscrire (un robot qui ouvre les liens ne désinscrit personne)');
  r = await w.http('desinscription', T0 + H, url, 'POST', { 'content-type': 'application/x-www-form-urlencoded' });
  html = await r.text();
  ok(r.status === 200 && /C’est noté/.test(html) && (await w.m.db.get(u)).promoOptOut === T0 + H && (await w.row(u)).fin === 'désinscrit', 'POST : désinscrit, relance finie');
  await w.tick(T0 + 48 * H);
  ok(mailsTo('jules@mail.test').length === 1, 'désinscrit : plus aucun e-mail d’offre');
  r = await w.http('desinscription', T0 + 50 * H, url);
  ok(/C’est noté/.test(await r.text()), 'déjà désinscrit : la page le dit');
  r = await w.http('desinscription', T0 + H, `https://useful-owl-794.eu-west-1.convex.site/desinscription/${'0'.repeat(64)}`, 'GET', { 'accept-language': 'en-US' });
  ok(r.status === 404 && /This link no longer works/.test(await r.text()), 'clé inconnue : 404 « ce lien ne marche plus », dans la langue du navigateur');
}

// ─── Les garde-fous de l'envoi ───
{
  resetNet();
  const w = world();
  const u = await w.user('jules@mail.test', T0 - 30 * H);
  net.resendDown = true;
  await w.tick(T0);
  const r = await w.row(u);
  ok(r.step === 0 && r.nextAt === T0 + 30 * 60_000 && !r.claimAt && !r.token, 'Resend refuse (quota) : rien n’est compté envoyé, nouvel essai dans 30 min');
  net.resendDown = false;
  await w.tick(T0 + 30 * 60_000);
  ok(net.mails.length === 1 && (await w.row(u)).step === 1, 'le nouvel essai part');
  // Arrêt d'urgence, et tarifs pas encore créés : rien ne part.
  const v = await w.user('autre@mail.test', T0);
  process.env.RELANCE_OFF = '1';
  await w.tick(T0 + 25 * H);
  delete process.env.RELANCE_OFF;
  ok(net.mails.length === 1, 'RELANCE_OFF=1 : rien ne part');
  PLANS.moitie.id = '';
  await w.tick(T0 + 26 * H);
  ok(net.mails.length === 1 && !(await w.row(v)), 'tarifs de l’offre pas encore créés chez Whop : personne n’entre, rien ne part');
  PLANS.moitie.id = 'plan_moitie';
}

// ─── Le plafond par 24 h : le quota de Resend reste aux e-mails du compte ───
{
  resetNet();
  const w = world();
  process.env.RELANCE_MAX_JOUR = '2';
  for (const n of [1, 2, 3]) await w.user(`p${n}@mail.test`, T0 - 30 * H - n);
  await w.tick(T0);
  ok(net.mails.length === 2, `plafond : 2 e-mails d'offre par 24 h au plus (${net.mails.length})`);
  const waiting = w.m.rows('relances').find((r) => r.step === 0);
  ok(waiting && !waiting.claimAt && waiting.nextAt === T0 + 30 * 60_000, 'le 3e attend son tour (nouvel essai dans 30 min), sans verrou');
  await w.tick(T0 + 30 * 60_000);
  ok(net.mails.length === 2, 'toujours rien tant que les 24 h ne sont pas passées');
  await w.tick(T0 + 24 * H + 60_000);
  ok(net.mails.length === 3, 'le lendemain, il part');
  delete process.env.RELANCE_MAX_JOUR;
}

// ─── Le reste du site ne bouge pas : les e-mails du compte n'ont pas de lien de désinscription ───
{
  const welcome = mods.mailTemplates.welcomeMail('a@mail.test');
  ok(!/Ne plus recevoir nos offres/.test(welcome.html) && !/desinscription/.test(welcome.html), 'bienvenue : pas de lien de désinscription (e-mail du compte, pas une offre)');
}

// ─── Le test de prix (06/12) : le bras « 19 » reçoit l'offre à 9,99 puis 19,99, et paie ce tarif-là ───
{
  resetNet();
  const w = world();
  const a29 = await w.user('vingtneuf@mail.test', T0 - 30 * H, { lang: 'fr', abPrix: '29' });
  const a19 = await w.user('dixneuf@mail.test', T0 - 30 * H, { lang: 'fr', abPrix: '19' });
  const e19 = await w.user('nineteen@mail.test', T0 - 30 * H, { lang: 'en', abPrix: '19' });
  await w.tick(T0);
  const m29 = mailsTo('vingtneuf@mail.test')[0], m19 = mailsTo('dixneuf@mail.test')[0], n19 = mailsTo('nineteen@mail.test')[0];
  ok(m29 && /14,99 €/.test(m29.html) && /29,99 €/.test(m29.html) && !/19,99|9,99 €/.test(m29.html.replace(/29,99|14,99/g, '')), 'bras « 29 » : l’offre d’avant, 14,99 € puis 29,99 €');
  ok(m19 && /9,99 € au lieu de 19,99 €/.test(m19.html) && !/29,99|14,99/.test(m19.html) && /9,99 € au lieu de 19,99 €/.test(m19.text),
    `bras « 19 » : 9,99 € au lieu de 19,99 €, jamais 29,99 (${m19 ? (m19.html.match(/\d+,\d+ €/g) || []).join(' ') : 'aucun e-mail'})`);
  ok(n19 && /\$9\.99 instead of \$19\.99/.test(n19.html) && !/29\.99|14\.99/.test(n19.html), 'bras « 19 », en anglais : $9.99 instead of $19.99');
  let r = await w.http('offre', T0 + H, `https://useful-owl-794.eu-west-1.convex.site/offre/${(await w.row(a19)).token}`);
  ok(r.headers.get('location') === 'https://whop.com/checkout/plan_moitie19/1' && net.checkouts[0]?.metadata?.kopycat_user === a19, `bras « 19 » : le lien ouvre le tarif à 9,99 puis 19,99 (${r.headers.get('location')})`);
  r = await w.http('offre', T0 + H, `https://useful-owl-794.eu-west-1.convex.site/offre/${(await w.row(e19)).token}`);
  ok(r.headers.get('location') === 'https://whop.com/checkout/plan_moitie19_usd/2', 'bras « 19 », en anglais : le tarif en dollars');
  r = await w.http('offre', T0 + H, `https://useful-owl-794.eu-west-1.convex.site/offre/${(await w.row(a29)).token}`);
  ok(r.headers.get('location') === 'https://whop.com/checkout/plan_moitie/3', 'bras « 29 » : le tarif d’avant');
}
{
  // Le tarif du bras « 19 » pas encore créé : ses e-mails attendent (jamais l'offre à 14,99 vendue à un compte à 19,99),
  // ceux du bras « 29 » partent.
  resetNet();
  const w = world();
  PLANS.moitie19.id = '';
  try {
    const a19 = await w.user('dixneuf@mail.test', T0 - 30 * H, { abPrix: '19' });
    await w.user('vingtneuf@mail.test', T0 - 30 * H, { abPrix: '29' });
    await w.tick(T0);
    const r19 = await w.row(a19);
    ok(!mailsTo('dixneuf@mail.test').length && mailsTo('vingtneuf@mail.test').length === 1 && r19.step === 0 && r19.nextAt > T0,
      'tarif du bras « 19 » absent : son e-mail attend (remis à plus tard), le bras « 29 » reçoit le sien');
  } finally { PLANS.moitie19.id = 'plan_moitie19'; }
}

end();
