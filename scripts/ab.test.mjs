// Le test A/B de l'onboarding avant le paywall (26/11/2026) : le tirage du bras (src/ab.js), ce que /e accepte d'une page
// et ce qui part à PostHog (convex/abMath.ts), le bras écrit sur le compte à l'inscription (convex/ab.ts), l'événement
// « paiement » du webhook Whop (convex/whop.ts). Vraies fonctions, base en mémoire, faux PostHog.
// Usage : node scripts/ab.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checker, load, memDb, root } from './test-kit.mjs';

const { ok, end } = checker();
const dir = path.join(root, 'convex');
const entry = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-ab-')), 'entry.ts');
fs.writeFileSync(entry, ['ab', 'abMath', 'whop', 'session'].map((m) => `export * as ${m} from ${JSON.stringify(path.join(dir, m + '.ts'))};`).join('\n'));
const mods = await load(entry, [
  [/^@convex-dev\/auth\/server$/, `
export const getAuthUserId = async (ctx) => ctx.__userId ?? null;
export const getAuthSessionId = async (ctx) => ctx.__sessionId ?? null;
export const modifyAccountCredentials = async () => {}, retrieveAccount = async () => null;`],
]);
const { decideArm, partSansBras } = await load(path.join(root, 'src/ab.js'));

// ─── Le tirage : stable, imposable, moitié-moitié, jamais pour un robot ───
{
  let r = decideArm({ stored: 'B', forced: null, random: () => 0.1 });
  ok(r.arm === 'B' && !r.fresh, 'un bras déjà tiré reste le même (rien de nouveau à annoncer)');
  r = decideArm({ stored: null, forced: null, random: () => 0.49 });
  ok(r.arm === 'A' && r.fresh && !r.forced, 'premier passage, tirage < 0,5 : A, à garder et annoncer');
  r = decideArm({ stored: null, forced: null, random: () => 0.5 });
  ok(r.arm === 'B' && r.fresh, 'premier passage, tirage ≥ 0,5 : B');
  r = decideArm({ stored: 'A', forced: 'b', random: () => 0 });
  ok(r.arm === 'B' && r.forced && r.fresh, '?bras=b impose B (même sur un A déjà tiré), marqué « imposé »');
  r = decideArm({ stored: 'B', forced: 'B', random: () => 0 });
  ok(r.arm === 'B' && r.forced && !r.fresh, '?bras=B sur un B déjà tiré : rien de nouveau');
  r = decideArm({ stored: null, forced: 'X', random: () => 0.9 });
  ok(r.arm === 'B' && !r.forced, '?bras= inconnu : ignoré, tirage normal');
  r = decideArm({ stored: null, forced: null, random: () => 0.9, robot: true });
  ok(r.arm === 'A' && !r.fresh, 'un navigateur piloté reste en A, sans rien garder ni annoncer');
  let seed = 7, b = 0;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 20000; i++) if (decideArm({ stored: null, random: rnd }).arm === 'B') b++;
  ok(Math.abs(b / 20000 - 0.5) < 0.02, `20 000 tirages : ${(b / 200).toFixed(1)} % en B (50 % attendu)`);
}

// ─── Ce que /e accepte d'une page ───
{
  const { parsePageEvent, batchBody, testProps } = mods.abMath;
  const V = '3f2a8c1e-9b4d-4e7a-8f1c-2d3e4f5a6b7c';
  const okEv = parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, b: 'B', p: { etape: 3, ecran: 'niche' } }));
  ok(okEv && okEv.event === 'onboarding_vu' && okEv.bras === 'B' && okEv.props.ecran === 'niche' && okEv.user === null && !okEv.forced, 'un événement de page valide est lu');
  ok(parsePageEvent(JSON.stringify({ e: 'paiement', v: V, b: 'A' })) === null, '« paiement » ne vient jamais d\'une page (serveur seulement)');
  ok(parsePageEvent(JSON.stringify({ e: 'inscription', v: V, b: 'A' })) === null, '« inscription » non plus');
  // La feuille de paiement intégré (src/paiement.js) : « caisse », sans bras exigé, jusqu'à 8 propriétés avec celles de track().
  const caisse = parsePageEvent(JSON.stringify({ e: 'caisse', v: V, p: { etape: 'repli', formule: 'mensuel', ms: 20000, raison: 'delai', langue: 'fr', appareil: 'mobile', prix: '29', prix_force: true } }));
  ok(caisse && caisse.event === 'caisse' && caisse.props.etape === 'repli' && caisse.props.raison === 'delai', '« caisse » (étape du paiement intégré) est lu, même sans bras');
  // Un compte sans bras d'onboarding (créé depuis /connexion, 11/12/2026) : son paywall et son clic sur payer sont lus, au
  // nom du compte, avec le bras du prix ; les événements propres au parcours du test exigent toujours un bras.
  const pwSans = parsePageEvent(JSON.stringify({ e: 'paywall_vu', v: V, u: 'k57abcdefghijklmnopqrstuvw', p: { ecran: 'formules', langue: 'fr', appareil: 'telephone', prix: '19' } }));
  ok(pwSans && pwSans.bras === null && pwSans.user === 'k57abcdefghijklmnopqrstuvw' && pwSans.props.prix === '19', '« paywall_vu » sans bras (compte hors du test) : lu');
  const pcSans = parsePageEvent(JSON.stringify({ e: 'paiement_commence', v: V, u: 'k57abcdefghijklmnopqrstuvw', f: true, p: { formule: 'mensuel', langue: 'fr', appareil: 'ordinateur', prix: '29' } }));
  ok(pcSans && pcSans.bras === null && pcSans.props.formule === 'mensuel', '« paiement_commence » sans bras : lu');
  ok(['onboarding_vu', 'onboarding_reponse', 'ab_exposition'].every((e) => parsePageEvent(JSON.stringify({ e, v: V, p: { ecran: 'niche' } })) === null),
    'onboarding_vu, onboarding_reponse, ab_exposition sans bras : toujours refusés');
  ok(partSansBras('paywall_vu') && partSansBras('paiement_commence') && partSansBras('caisse') && !partSansBras('onboarding_vu') && !partSansBras('ab_exposition'),
    'la page envoie paywall_vu et paiement_commence sans bras, jamais les événements du parcours du test');
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: 'pas-un-uuid', b: 'A' })) === null, 'identifiant qui n\'est pas un UUID : refusé');
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, b: 'C' })) === null, 'bras inconnu : refusé');
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, b: 'A', p: { ecran: 'x'.repeat(81) } })) === null, 'propriété trop longue : refusée');
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, b: 'A', p: { ecran: { a: 1 } } })) === null, 'propriété qui n\'est pas une valeur simple : refusée');
  ok(parsePageEvent(JSON.stringify({ e: 'onboarding_vu', v: V, b: 'A', p: Object.fromEntries([...'abcdefghi'].map((k) => [k, 1])) })) === null, 'plus de 8 propriétés : refusé');
  ok(parsePageEvent('{pas du json') === null && parsePageEvent('x'.repeat(3000)) === null, 'texte illisible ou trop long : refusé');
  const withUser = parsePageEvent(JSON.stringify({ e: 'paywall_vu', v: V, b: 'A', u: 'k57abcdefghijklmnopqrstuvw', f: true, p: { ecran: 'formules' } }));
  ok(withUser && withUser.user === 'k57abcdefghijklmnopqrstuvw' && withUser.forced, 'compte connecté et bras imposé : transmis');
  const body = batchBody('phc_test', [{ event: 'inscription', distinctId: 'u1', properties: testProps('B', false), alias: V }]);
  ok(body.api_key === 'phc_test' && body.batch[0].event === '$identify' && body.batch[0].properties.$anon_distinct_id === V && body.batch[1].event === 'inscription',
    'à l\'inscription : $identify rattache le navigateur au compte, puis l\'événement');
  ok(body.batch[1].properties.bras === 'B' && body.batch[1].properties.test === 'onboarding-avant-paywall' && body.batch[1].properties.$set.bras_onboarding === 'B' && !('force' in body.batch[1].properties),
    'chaque événement porte le test, le bras, et le bras posé sur la personne');
}

// ─── Le bras écrit sur le compte à l'inscription ───
async function world({ email = 'lea@gmail.com', ageMs = 60_000 } = {}) {
  const m = memDb();
  const userId = await m.db.insert('users', { email });
  m.rows('users')[0]._creationTime = Date.now() - ageMs;
  const sessionId = await m.db.insert('authSessions', { userId, expirationTime: Infinity });
  const scheduled = [];
  const ctx = { db: m.db, __userId: userId, __sessionId: sessionId, scheduler: { runAfter: async (ms, ref, a) => { scheduled.push([ms, ref.__path, a]); } } };
  return { m, ctx, userId, scheduled };
}
// Convex refuse, dans les arguments d'une fonction (planificateur compris), tout nom de champ en « $ » ou « _ ».
const convexSafe = (x) => (Array.isArray(x) ? x.every(convexSafe) : x && typeof x === 'object' ? Object.entries(x).every(([k, v]) => !/^[$_]/.test(k) && convexSafe(v)) : true);
const V = '3f2a8c1e-9b4d-4e7a-8f1c-2d3e4f5a6b7c';
{
  const w = await world();
  const r = await mods.ab.enroll.handler(w.ctx, { bras: 'B', visiteur: V });
  const u = w.m.rows('users')[0];
  ok(r === 'B' && u.abOnboarding === 'B' && u.abVisiteur === V && !u.abForce, 'compte créé il y a 1 min : le bras B est écrit sur le compte');
  ok(w.scheduled.length === 1 && w.scheduled[0][1] === 'ab.capture' && w.scheduled[0][2].events[0].event === 'inscription' && w.scheduled[0][2].events[0].alias === V,
    '« inscription » part à PostHog, avec le navigateur à rattacher');
  ok(convexSafe(w.scheduled[0][2]), 'les arguments planifiés passent la règle de Convex (aucun champ en « $ » ou « _ »)');
  const again = await mods.ab.enroll.handler(w.ctx, { bras: 'A', visiteur: V });
  ok(again === 'B' && w.m.rows('users')[0].abOnboarding === 'B' && w.scheduled.length === 1, 'un second appel ne change pas le bras et n\'envoie rien');
}
{
  const w = await world({ ageMs: 31 * 60_000 });
  const r = await mods.ab.enroll.handler(w.ctx, { bras: 'B', visiteur: V });
  ok(r === null && !w.m.rows('users')[0].abOnboarding && !w.scheduled.length, 'compte de plus de 30 min (compte d\'avant) : hors du test');
}
{
  const w = await world({ email: 'test@exemple.fr' });
  const r = await mods.ab.enroll.handler(w.ctx, { bras: 'A', visiteur: V });
  ok(r === null && !w.m.rows('users')[0].abOnboarding, 'compte de test (@exemple.fr) : hors du test');
}
{
  const w = await world();
  const r = await mods.ab.enroll.handler(w.ctx, { bras: 'A', visiteur: V, force: true });
  ok(r === 'A' && w.m.rows('users')[0].abForce === true && w.scheduled[0][2].events[0].properties.force === true, 'bras imposé (?bras=) : écrit avec « abForce », événement marqué « force »');
}
{
  const w = await world();
  w.ctx.__userId = null;
  ok((await mods.ab.enroll.handler(w.ctx, { bras: 'B', visiteur: V })) === null, 'sans session : rien');
}

// ─── /e : relayé seulement s'il est valide, toujours 204 ───
{
  const scheduled = [];
  const ctx = { scheduler: { runAfter: async (ms, ref, a) => { scheduled.push(a); } }, runMutation: async () => {} };
  const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
  const send = (body) => mods.ab.events(ctx, new Request('https://x.convex.site/e', { method: 'POST', body, headers: { 'User-Agent': IPHONE } }));
  const r1 = await send(JSON.stringify({ e: 'paywall_vu', v: V, b: 'B', p: { ecran: 'plan' } }));
  const r2 = await send(JSON.stringify({ e: 'paiement', v: V, b: 'B' }));
  ok(r1.status === 204 && r2.status === 204 && r1.headers.get('Access-Control-Allow-Origin') === '*', '/e répond 204 dans tous les cas');
  ok(scheduled.length === 1 && scheduled[0].events[0].distinctId === V && scheduled[0].events[0].properties.ecran === 'plan', '/e ne relaie que l\'événement valide, au nom du navigateur');
  ok(convexSafe(scheduled[0]), '/e : arguments planifiés conformes à Convex');
  ok(scheduled[0].events[0].properties.test === 'onboarding-avant-paywall' && scheduled[0].events[0].properties.bras === 'B', 'avec un bras : il part avec le test et le bras');
  await send(JSON.stringify({ e: 'paiement_commence', v: V, u: 'k57abcdefghijklmnopqrstuvw', p: { formule: 'mensuel', langue: 'fr', appareil: 'telephone', prix: '19' } }));
  const sans = scheduled[1] && scheduled[1].events[0];
  ok(sans && sans.event === 'paiement_commence' && sans.distinctId === 'k57abcdefghijklmnopqrstuvw' && sans.properties.prix === '19' && sans.properties.formule === 'mensuel',
    '/e relaie le clic sur payer d\'un compte sans bras, au nom du compte');
  ok(sans && !('test' in sans.properties) && !('bras' in sans.properties), 'sans bras : ni « test » ni « bras », hors de l\'analyse du test');
  ok(convexSafe(scheduled[1]), '/e sans bras : arguments planifiés conformes à Convex');
  const avant = scheduled.length;
  await send(JSON.stringify({ e: 'onboarding_vu', v: V, p: { ecran: 'niche' } }));
  ok(scheduled.length === avant, '/e ne relaie pas un événement du parcours du test sans bras');
}

// ─── Les robots (04/12/2026) : repérés au User-Agent, gardés dans la mesure, jamais envoyés à PostHog ───
{
  const { estRobot } = mods.abMath;
  const PERSONNES = {
    'iPhone, Safari': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    'TikTok, iPhone': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_35.1.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/fr Region/FR isDarkMode/0 WKWebView/1 RevealType/Dialog BytedanceWebview/d8a21c6',
    'TikTok, Android': 'Mozilla/5.0 (Linux; Android 13; SM-A536B Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36 trill_330104 JsSdk/1.0 NetType/WIFI Channel/googleplay AppName/trill app_version/33.1.4 ByteLocale/fr ByteFullLocale/fr Region/FR Spark/1.4.6.3-bugfix AppVersion/33.1.4 BytedanceWebview/d8a21c6',
    'Instagram, iPhone': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.3.24.90 (iPhone14,5; iOS 17_4; fr_FR; fr; scale=3.00; 1170x2532; 593393467)',
    'Facebook, Android': 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A.240805.005; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/128.0.6613.127 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/480.0.0.42.83;]',
    'Snapchat, iPhone': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Snapchat/13.10.0.42 (like Safari/8618.3.11.10.5, panda)',
    'Chrome, Android': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    'Samsung Internet': 'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36',
    'téléphone CUBOT': 'Mozilla/5.0 (Linux; Android 11; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
    'Firefox, Mac': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0',
    'Edge, Windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  };
  const ROBOTS = {
    'Googlebot (rendu, téléphone)': 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Google-InspectionTool': 'Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)',
    'GoogleOther': 'GoogleOther',
    'bingbot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36',
    'Bytespider': 'Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)',
    'AhrefsBot': 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
    'aperçu iMessage': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0',
    'meta-externalagent': 'meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
    'Slackbot': 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
    'Discordbot': 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)',
    'TelegramBot': 'TelegramBot (like TwitterBot)',
    'aperçu WhatsApp': 'WhatsApp/2.23.20.0 A',
    'Applebot': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)',
    'GPTBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
    'Claude-User': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)',
    'HeadlessChrome': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
    'Lighthouse': 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse',
    'UptimeRobot': 'Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)',
    'curl': 'curl/8.7.1',
    'python-requests': 'python-requests/2.32.3',
    'sans User-Agent': '',
  };
  const fauxRobots = Object.entries(PERSONNES).filter(([, ua]) => estRobot(ua)).map(([k]) => k);
  ok(!fauxRobots.length, `les personnes, y compris dans TikTok, Instagram, Facebook ou Snapchat, ne sont jamais des robots${fauxRobots.length ? ` ; à tort : ${fauxRobots.join(', ')}` : ''}`);
  const rates = Object.entries(ROBOTS).filter(([, ua]) => !estRobot(ua)).map(([k]) => k);
  ok(!rates.length, `les ${Object.keys(ROBOTS).length} robots connus sont repérés${rates.length ? ` ; ratés : ${rates.join(', ')}` : ''}`);
  ok(estRobot(null) && estRobot(undefined) && estRobot('   '), 'sans User-Agent : un robot');

  const scheduled = [], pages = [];
  const ctx = { scheduler: { runAfter: async (ms, ref, a) => { scheduled.push(a); } }, runMutation: async (ref, a) => { pages.push(a); } };
  const send = (ua, body) => mods.ab.events(ctx, new Request('https://x.convex.site/e', { method: 'POST', body, headers: { 'User-Agent': ua } }));
  const r = await send(ROBOTS['Googlebot (rendu, téléphone)'], JSON.stringify({ e: 'ab_exposition', v: V, b: 'A', p: { langue: 'fr' } }));
  ok(r.status === 204 && scheduled.length === 0, 'un robot tiré au sort : rien ne part à PostHog, même réponse 204');
  ok(pages.length === 1 && pages[0].robot === true && pages[0].b === 'A' && pages[0].e === 'ab_exposition', 'il est gardé dans la mesure, marqué robot');
  await send(PERSONNES['TikTok, iPhone'], JSON.stringify({ e: 'ab_exposition', v: V, b: 'B', p: { langue: 'fr' } }));
  ok(scheduled.length === 1 && pages.length === 2 && pages[1].robot === false, 'une personne dans TikTok : envoyée à PostHog, gardée sans marque');
  ok(convexSafe(pages[0]) && convexSafe(pages[1]), '/e → mesure.page : arguments conformes à Convex');
}

// ─── PostHog : rien sans clé ; un envoi groupé avec la clé ───
{
  delete process.env.POSTHOG_KEY;
  const calls = [];
  globalThis.fetch = async (url, init) => { calls.push([String(url), JSON.parse(init.body)]); return new Response('{}', { status: 200 }); };
  const r0 = await mods.ab.capture.handler({}, { events: [{ event: 'onboarding_vu', distinctId: V, properties: {} }] });
  ok(!calls.length && /pas de clé/.test(r0), 'sans POSTHOG_KEY : rien ne part');
  process.env.POSTHOG_KEY = 'phc_test';
  await mods.ab.capture.handler({}, { events: [{ event: 'onboarding_vu', distinctId: V, properties: { bras: 'B' } }] });
  ok(calls.length === 1 && calls[0][0] === 'https://eu.i.posthog.com/batch/' && calls[0][1].api_key === 'phc_test' && calls[0][1].batch[0].distinct_id === V, 'avec la clé : un envoi groupé au serveur européen');
}

// ─── « paiement » : au premier passage d'un paiement à « payé », pour un compte du test ───
{
  const m = memDb();
  const inTest = await m.db.insert('users', { email: 'b@gmail.com', abOnboarding: 'B' });
  const outTest = await m.db.insert('users', { email: 'c@gmail.com' });
  // Le premier paiement planifie aussi ses e-mails (banc : scripts/mails-paiement.test.mjs) : seuls les envois à PostHog comptent ici.
  const scheduled = [];
  const ctx = { db: m.db, scheduler: { runAfter: async (ms, ref, a) => { if (ref.__path === 'ab.capture') scheduled.push([ref.__path, a]); } } };
  const pay = (paymentId, userKey, status) => mods.whop.savePayment.handler(ctx, { paymentId, userKey, membershipId: null, total: '29.99', currency: 'eur', status, createdAt: Date.now() });
  await pay('pay_1', inTest, 'paid');
  ok(scheduled.length === 1 && scheduled[0][0] === 'ab.capture' && scheduled[0][1].events[0].event === 'paiement' && scheduled[0][1].events[0].distinctId === inTest && scheduled[0][1].events[0].properties.bras === 'B' && scheduled[0][1].events[0].properties.montant === '29.99',
    'paiement payé d\'un compte du test : « paiement » part, avec le bras et le montant');
  ok(convexSafe(scheduled[0][1]), 'paiement : arguments planifiés conformes à Convex');
  await pay('pay_1', inTest, 'paid');
  ok(scheduled.length === 1, 'le même paiement rejoué ne repart pas');
  await pay('pay_2', outTest, 'paid');
  ok(scheduled.length === 1, 'un compte hors du test n\'envoie rien');
  await pay('pay_3', inTest, 'failed');
  ok(scheduled.length === 1, 'un paiement échoué n\'envoie rien');
}

end();
