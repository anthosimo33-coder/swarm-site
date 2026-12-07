// Les e-mails du premier paiement (07/12/2026) : le pas à pas du site de vente (français ou anglais) et la méthode pour
// poster aux États-Unis (français seulement), promis par le paywall D de /plan. Les gabarits (convex/mailTemplates.ts),
// l'envoi (convex/mail.ts) et le déclencheur (convex/whop.ts : savePayment, attachPayments, paidMailsOnce), avec les
// vraies fonctions, une base en mémoire, un faux Whop et un faux Resend.
// Usage : node scripts/mails-paiement.test.mjs   (ou <dossier convex>, pour la contre-épreuve)
import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checker, load, memDb, quiet, root } from './test-kit.mjs';

const { ok, end } = checker();
const dir = path.resolve(process.argv[2] ?? path.join(root, 'convex'));
const entry = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-mails-paiement-')), 'entry.ts');
const MODS = ['whop', 'mail', 'mailTemplates'];
fs.writeFileSync(entry, MODS.map((m) => `export * as ${m} from ${JSON.stringify(path.join(dir, m + '.ts'))};`).join('\n'));
const mods = await load(entry, [
  [/^@convex-dev\/auth\/server$/, `
export const getAuthUserId = async (ctx) => ctx.__userId ?? null;
export const getAuthSessionId = async (ctx) => ctx.__sessionId ?? null;
export const modifyAccountCredentials = async () => {}, retrieveAccount = async () => null;`],
]);
const T = mods.mailTemplates;
process.env.WHOP_API_KEY = 'test';
process.env.WHOP_WEBHOOK_SECRET = 'whsec_dGVzdA==';
process.env.RESEND_API_KEY = 're_test';

// ─── Faux Whop (adhésions et paiements) et faux Resend ───
const PRODUCT = 'prod_WtWqNkTHQMRA9', PLAN = 'plan_ilOWoZwgoZGwK';
let whop, resend;
const reset = () => { whop = { memberships: {}, payments: {} }; resend = []; };
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  if (u.hostname === 'api.resend.com') { resend.push(JSON.parse(init.body)); return json({ id: 'mail_' + resend.length }); }
  const p = u.pathname.replace('/api/v1', '');
  let m;
  if ((m = p.match(/^\/memberships\/([^/]+)(\/cancel)?$/))) { const mem = whop.memberships[m[1]]; return mem ? json(mem) : json({ error: 'introuvable' }, 404); }
  if ((m = p.match(/^\/payments\/([^/]+)$/))) { const pay = whop.payments[m[1]]; return pay ? json(pay) : json({ error: 'introuvable' }, 404); }
  return json({ error: 'route inconnue ' + p }, 404);
};

/** Un monde : une base, un compte, un contexte qui appelle les vraies fonctions, et les tâches planifiées. */
async function world({ email = 'thomas@exemple.fr', lang } = {}) {
  const m = memDb();
  const userId = await m.db.insert('users', { email, ...(lang ? { lang } : {}) });
  const scheduled = [];
  const call = (ref, a) => { const [mod, fn] = ref.__path.split('.'); const f = mods[mod]?.[fn]; if (!f) throw new Error('fonction inconnue ' + ref.__path); return f.handler(ctx, a); };
  const ctx = {
    db: m.db, runQuery: call, runMutation: call, runAction: call,
    scheduler: { runAfter: async (ms, ref, a) => { scheduled.push({ ms, fn: ref.__path, args: a }); }, runAt: async (t, ref, a) => { scheduled.push({ at: t, fn: ref.__path, args: a }); } },
  };
  const mails = () => scheduled.filter((s) => s.fn.startsWith('mail.'));
  return { m, ctx, userId, scheduled, mails, call };
}
async function deliver(w, id, event) {
  const ts = String(Math.floor(Date.now() / 1000)), body = JSON.stringify(event);
  const sig = 'v1,' + createHmac('sha256', Buffer.from('dGVzdA==', 'base64')).update(`${id}.${ts}.${body}`).digest('base64');
  const req = new Request('https://x.convex.site/whop/webhook', { method: 'POST', body, headers: { 'webhook-id': id, 'webhook-timestamp': ts, 'webhook-signature': sig } });
  const res = await quiet(() => mods.whop.webhook(w.ctx, req));
  return res.status;
}
const member = (w, id, user = w.userId) => { whop.memberships[id] = { id, status: 'active', product: { id: PRODUCT }, plan: { id: PLAN }, metadata: user ? { kopycat_user: user } : {}, cancel_at_period_end: false }; };
const paid = (w, evt, pay, mem, { meta = true, type = 'payment.succeeded' } = {}) =>
  deliver(w, evt, { type, data: { id: pay, membership_id: mem, ...(meta ? { metadata: { kopycat_user: w.userId } } : {}), total: 29.99, currency: 'eur' } });
const names = (w) => w.mails().map((s) => s.fn).join(', ') || 'aucun';

// ─── 1. Les gabarits ───
const fr = T.salesSiteMail('thomas@exemple.fr', 'fr'), en = T.salesSiteMail('jordan@example.com', 'en'), us = T.usMethodMail('thomas@exemple.fr');
const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&rsquo;|&quot;/g, '"');
const balanced = (h, tag) => (h.match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length === (h.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
ok(fr.subject === 'Ton site de vente, pas à pas' && en.subject === 'Your sales site, step by step' && us.subject === 'Poster aux États-Unis, depuis la France',
  `objets : « ${fr.subject} » · « ${en.subject} » · « ${us.subject} »`);
for (const [label, mail, steps, tools] of [
  ['pas à pas FR', fr, ['Tes comptes', 'Ta page, à ton nom', 'Ton app, sur Convex', 'Choisis qui encaisse', 'Mets-le en ligne', 'Mets l’adresse en bio'], ['vercel.com', 'convex.dev', 'claude.ai/download', 'whop.com', 'stripe.com', 'Claude Code']],
  ['pas à pas EN', en, ['Your accounts', 'Your page, under your name', 'Your app, on Convex', 'Pick who collects the money', 'Put it online', 'Put the address in your bio'], ['vercel.com', 'convex.dev', 'claude.ai/download', 'whop.com', 'stripe.com', 'Claude Code']],
  ['méthode US', us, ['Le proxy américain', 'Le téléphone, remis en anglais (US)', 'Le proxy dans le téléphone', 'Le compte iCloud américain', 'Ton IP, avant chaque session', 'Le compte, 3 jours avant la première vidéo'], ['nodemaven.com', 'ipfighter.com', 'NodeMaven']],
]) {
  const html = strip(mail.html).replace(/ /g, ' ');
  const missing = [...steps, ...tools].filter((x) => !html.includes(x) || !mail.text.replace(/ /g, ' ').includes(x));
  ok(missing.length === 0, `${label} : les 6 étapes et les outils, en HTML et en texte (manque : ${missing.join(' · ') || 'rien'})`);
  ok(steps.every((s, i) => mail.text.includes(`${i + 1}. `)), `${label} : le texte numérote les étapes 1 à 6`);
  ok(['table', 'td', 'tr', 'p', 'b', 'a', 'div'].every((t) => balanced(mail.html, t)), `${label} : balises équilibrées`);
  ok(!/\*\*/.test(mail.html + mail.text), `${label} : aucun astérisque de gras qui traîne`);
  ok(!/netlify|ipinfo|scamalytics|datacenter|\[PRIX\]|\[PRICE\]/i.test(mail.html + mail.text), `${label} : aucun outil qu’on n’utilise pas, aucun trou`);
  ok(!/créatrice/i.test(mail.html + mail.text), `${label} : « créateur », jamais « créatrice »`);
  ok(mail.html.includes('href="https://www.kopycat.io/app/apps"') && mail.text.includes('https://www.kopycat.io/app/apps'), `${label} : le bouton ouvre les apps de Kopycat`);
  ok(/<meta name="color-scheme" content="light only">/.test(mail.html), `${label} : fond blanc seulement`);
}
ok(fr.html.includes('Tu reçois cet e-mail parce que tu viens de passer à Kopycat Pro avec thomas@exemple.fr.') && en.html.includes('you just upgraded to Kopycat Pro with jordan@example.com.'),
  'la raison du pied : le passage à Kopycat Pro, avec l’adresse');
ok(fr.html.includes('Lancer mon idée') && en.html.includes('Launch my idea') && us.html.includes('Lancer mon idée'), 'le bouton : « Lancer mon idée » / « Launch my idea »');
const N = '\u202f'; // espace fine insécable
ok(fr.html.includes(`«${N}Copier le site${N}»`) && fr.text.includes(`«${N}Copier le site${N}»`) && us.text.includes(`Proxy${N}: Un proxy`)
  && fr.text.includes(`   Whop${N}: Le plus simple`) && fr.text.includes(`Lancer mon idée${N}: https://www.kopycat.io/app/apps`),
  'français : espaces fines dans les guillemets et devant les deux-points, en HTML et en texte');
ok(!/ :|\u202f/.test(en.html.replace(/<style[\s\S]*?<\/style>/g, '') + en.text) && en.html.includes('“Copy site”')
  && en.text.includes('   Whop: The easiest') && en.text.includes('Launch my idea: https://www.kopycat.io/app/apps'),
  'anglais : aucune espace avant les deux-points, « Copy site » comme dans l’app');
ok(us.html.includes('Date &amp; Time') && !us.html.includes('Date & Time'), 'le HTML échappe « & »');
ok(/<b style="[^"]*">nodemaven\.com<\/b>/.test(us.html) && /<b style="[^"]*">vercel\.com<\/b>/.test(fr.html), 'les adresses à taper sont en gras');
ok(/<td[^>]*background:#F3F3F5[^>]*>Fais la page d’accueil de mon app \[son nom\]/.test(fr.html), 'le prompt à recopier est dans un encadré');

// ─── 2. L'envoi : Resend reçoit le bon e-mail ; jamais d'envoi vers une adresse de test ───
{
  reset();
  const w = await world();
  await quiet(() => mods.mail.sendSalesSite.handler(w.ctx, { to: 'delivered@resend.dev', lang: 'en' }));
  await quiet(() => mods.mail.sendUsMethod.handler(w.ctx, { to: 'delivered@resend.dev' }));
  await quiet(() => mods.mail.sendSalesSite.handler(w.ctx, { to: 'thomas@exemple.fr', lang: 'fr' }));
  await quiet(() => mods.mail.sendUsMethod.handler(w.ctx, { to: 'jordan@example.com' }));
  ok(resend.length === 2, `Resend : 2 envois, ceux vers les adresses de test ne partent pas (${resend.length})`);
  ok(resend[0]?.subject === 'Your sales site, step by step' && resend[0]?.tags?.[0]?.value === 'pas-a-pas' && resend[0]?.to?.[0] === 'delivered@resend.dev',
    `pas à pas : objet anglais, étiquette « pas-a-pas » (${resend[0]?.subject} · ${resend[0]?.tags?.[0]?.value})`);
  ok(resend[1]?.subject === 'Poster aux États-Unis, depuis la France' && resend[1]?.tags?.[0]?.value === 'methode-us' && resend[1]?.reply_to === 'support@kopycat.io',
    `méthode US : objet, étiquette « methode-us », réponse au support (${resend[1]?.tags?.[0]?.value} · ${resend[1]?.reply_to})`);
  ok(resend.every((r) => r.html && r.text && r.from === 'Kopycat <compte@kopycat.io>'), 'chaque envoi a son HTML, son texte et l’expéditeur du compte');
}

// ─── 3. Le déclencheur : le premier paiement d'un compte ───
{
  // Un compte en français paie : le pas à pas tout de suite, la méthode US une minute après, une seule fois.
  reset();
  const w = await world();
  member(w, 'mem_1');
  ok(await paid(w, 'evt_1', 'pay_1', 'mem_1') === 200, 'le webhook du paiement répond 200');
  const [a, b] = w.mails();
  ok(w.mails().length === 2 && a.fn === 'mail.sendSalesSite' && a.ms === 0 && a.args.to === 'thomas@exemple.fr' && a.args.lang === 'fr'
    && b.fn === 'mail.sendUsMethod' && b.ms === 60_000 && b.args.to === 'thomas@exemple.fr',
    `français : pas à pas à 0 s, méthode US à 60 s (${w.mails().map((s) => `${s.fn}@${s.ms}`).join(', ')})`);
  ok(typeof w.m.rows('users')[0].paidMailsAt === 'number', 'le compte garde la date des e-mails (paidMailsAt)');
  await paid(w, 'evt_1b', 'pay_1', 'mem_1');
  ok(w.mails().length === 2, `le même paiement renvoyé par Whop (autre événement) : rien de plus (${names(w)})`);
  await paid(w, 'evt_2', 'pay_2', 'mem_1');
  ok(w.mails().length === 2, `le renouvellement du mois suivant : rien de plus (${names(w)})`);
}
{
  // Un compte en anglais : le pas à pas en anglais, pas de méthode US.
  reset();
  const w = await world({ email: 'jordan@example.com', lang: 'en' });
  member(w, 'mem_en');
  await paid(w, 'evt_en', 'pay_en', 'mem_en');
  ok(w.mails().length === 1 && w.mails()[0].fn === 'mail.sendSalesSite' && w.mails()[0].args.lang === 'en', `anglais : le pas à pas en anglais seulement (${names(w)})`);
}
{
  // Un compte sans langue (d'avant le site bilingue) : le français.
  reset();
  const w = await world({ lang: undefined });
  member(w, 'mem_x');
  await paid(w, 'evt_x', 'pay_x', 'mem_x');
  ok(w.mails().map((s) => s.fn).join() === 'mail.sendSalesSite,mail.sendUsMethod' && w.mails()[0].args.lang === 'fr', `sans langue : les deux, en français (${names(w)})`);
}
{
  // Un abonné d'avant (un paiement déjà encaissé, sans paidMailsAt) qui renouvelle : rien.
  reset();
  const w = await world();
  member(w, 'mem_old');
  await w.m.db.insert('whopPayments', { paymentId: 'pay_old', userId: w.userId, membershipId: 'mem_old', total: '29.99', currency: 'eur', status: 'paid', createdAt: Date.now() - 30 * 864e5 });
  await paid(w, 'evt_old', 'pay_new', 'mem_old');
  ok(w.mails().length === 0, `abonné d'avant qui renouvelle : aucun e-mail (${names(w)})`);
}
{
  // Un premier paiement remboursé, puis un nouveau : le nouveau n'est pas le premier.
  reset();
  const w = await world();
  member(w, 'mem_r');
  await w.m.db.insert('whopPayments', { paymentId: 'pay_r', userId: w.userId, membershipId: 'mem_r', total: '29.99', currency: 'eur', status: 'refunded', createdAt: Date.now() - 864e5 });
  await paid(w, 'evt_r', 'pay_r2', 'mem_r');
  ok(w.mails().length === 0, `après un paiement remboursé, un autre : aucun e-mail (${names(w)})`);
}
{
  // Échec, puis en attente, puis payé : les e-mails partent au passage à « payé », pas avant.
  reset();
  const w = await world();
  member(w, 'mem_f');
  await paid(w, 'evt_f1', 'pay_f', 'mem_f', { type: 'payment.failed' });
  await deliver(w, 'evt_f2', { type: 'payment.pending', data: { id: 'pay_f2', membership_id: 'mem_f', metadata: { kopycat_user: w.userId }, status: 'pending' } });
  ok(w.mails().length === 0, `paiement refusé ou en attente : aucun e-mail (${names(w)})`);
  await paid(w, 'evt_f3', 'pay_f2', 'mem_f');
  ok(w.mails().length === 2, `puis payé : les deux e-mails (${names(w)})`);
}
{
  // Audit Q73 : le paiement arrive avant son adhésion, sans metadata. Il est rangé sans compte, puis rattaché : les
  // e-mails partent au rattachement, une fois.
  reset();
  const w = await world();
  member(w, 'mem_q73');
  await w.call({ __path: 'whop.savePayment' }, { paymentId: 'pay_q73', userKey: null, membershipId: 'mem_q73', total: '29.99', currency: 'eur', status: 'paid', createdAt: Date.now() });
  ok(w.mails().length === 0 && w.m.rows('whopPayments')[0].userId === null, `paiement sans compte : rien encore (${names(w)})`);
  await deliver(w, 'evt_q73', { type: 'membership.went_valid', data: { id: 'mem_q73' } });
  ok(w.m.rows('whopPayments')[0].userId === w.userId && w.mails().length === 2, `l'adhésion le rattache au compte : les deux e-mails (${names(w)})`);
  await deliver(w, 'evt_q73b', { type: 'membership.went_valid', data: { id: 'mem_q73' } });
  ok(w.mails().length === 2, `adhésion renvoyée : rien de plus (${names(w)})`);
}
{
  // Un achat fait hors de l'app (aucun compte relié) puis rattaché à la main (whop:rattacher) : les e-mails partent alors.
  reset();
  const w = await world();
  member(w, 'mem_hors', null);
  await deliver(w, 'evt_h1', { type: 'membership.went_valid', data: { id: 'mem_hors' } });
  await deliver(w, 'evt_h2', { type: 'payment.succeeded', data: { id: 'pay_hors', membership_id: 'mem_hors', total: 29.99, currency: 'eur' } });
  ok(w.mails().length === 0, `achat sans compte Kopycat : aucun e-mail (${names(w)})`);
  const r = await w.call({ __path: 'whop.rattacher' }, { membershipId: 'mem_hors', email: 'thomas@exemple.fr' });
  ok(r.ok === true && w.mails().length === 2, `rattaché à la main : les deux e-mails (${names(w)})`);
}
{
  // Deux passages pour le même premier paiement (deux transactions qui se suivent) : les e-mails ne partent qu'une fois.
  reset();
  const w = await world();
  await w.m.db.insert('whopPayments', { paymentId: 'pay_d', userId: w.userId, membershipId: 'mem_d', total: '29.99', currency: 'eur', status: 'paid', createdAt: Date.now() });
  await mods.whop.paidMailsOnce(w.ctx, w.userId, ['pay_d']);
  await mods.whop.paidMailsOnce(w.ctx, w.userId, ['pay_d']);
  ok(w.mails().length === 2, `deux passages : une seule fois les deux e-mails (${names(w)})`);
}
{
  // Un compte sans adresse : rien ne part, rien n'est noté.
  reset();
  const w = await world();
  await w.m.db.patch(w.userId, { email: undefined });
  member(w, 'mem_s');
  await paid(w, 'evt_s', 'pay_s', 'mem_s');
  ok(w.mails().length === 0 && w.m.rows('users')[0].paidMailsAt === undefined, `compte sans adresse : rien (${names(w)})`);
}

end();
