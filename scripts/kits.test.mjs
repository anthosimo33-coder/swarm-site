// « Copier le site » (convex/kits.ts, kitMath.ts, server/kit/guard.mjs, src/app/copier/prompt.js) : accès, préparation
// unique, cache de 30 jours, limite de clics, enveloppe IA, fiche de mesures et prompt dans les deux langues, garde
// d'adresse. Les vraies fonctions, empaquetées par esbuild, sur une base en mémoire.
// Usage : npm run test:kits   [autre convex/kits.ts]
import path from 'node:path';
import { checker, load, memDb, root } from './test-kit.mjs';

const { ok, end } = checker();
const kitsFile = path.resolve(process.argv[2] || path.join(root, 'convex/kits.ts'));
const K = await load(kitsFile, [[/(^|\/)session$/, 'export const liveUserId = async (ctx) => ctx.userId ?? null;']]);
const M = await load(path.join(root, 'convex/kitMath.ts'));
const G = await import(path.join(root, 'server/kit/guard.mjs'));
const P = await load(path.join(root, 'src/app/copier/prompt.js'));

const DAY = 24 * 3600_000;
function world() {
  const m = memDb();
  const scheduled = [];
  const deleted = [];
  const ctx = (userId) => ({ userId, db: m.db, scheduler: { runAfter: async (ms, ref, args) => { scheduled.push([ref.__path, args]); } },
    storage: { getUrl: async (id) => `https://kit.test/${id}`, delete: async (id) => { deleted.push(id); } } });
  return { m, scheduled, deleted, ctx };
}
async function setup() {
  const w = world();
  const pro = await w.m.db.insert('users', { email: 'pro@ex.fr', pro: true });
  const free = await w.m.db.insert('users', { email: 'free@ex.fr' });
  await w.m.db.insert('radarApps', { slug: 'shortfy', name: 'Shortfy', pitch: 'Un outil qui fabrique des vidéos courtes.' }); // app web (APP_SITE)
  await w.m.db.insert('radarApps', { slug: 'sansfiche', name: 'Sans fiche' }); // ni site ni App Store
  await w.m.db.insert('radarApps', { slug: 'mobile', name: 'Mobile', store: { storeId: '123', artist: 'x', genre: 'y', released: 'z' } });
  return { ...w, pro, free };
}
const err = async (f) => { try { await f(); return null; } catch (e) { return e?.data ?? e?.message ?? String(e); } };

// ─── accès et disponibilité ───
{
  const w = await setup();
  ok(await K.get.handler(w.ctx(null), { slug: 'shortfy' }) === null, 'get : sans session, rien');
  const free = await K.get.handler(w.ctx(w.free), { slug: 'shortfy' });
  ok(free?.available === true && free?.locked === true && free.measure === undefined && free.status === undefined, `get : sans abonnement, seulement « disponible » et « verrouillé » (${JSON.stringify(free)})`);
  ok((await K.get.handler(w.ctx(w.free), { slug: 'sansfiche' }))?.available === false, 'get : une app sans site ni fiche App Store n’a pas le bouton');
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'mobile' }))?.available === true, 'get : une app de l’App Store a le bouton (son site sera lu sur sa fiche)');
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'inconnue' }))?.available === false, 'get : une app inconnue n’a pas le bouton');
  ok(await err(() => K.request.handler(w.ctx(null), { slug: 'shortfy' })) === 'connexion', 'request : sans session, refusé');
  ok(await err(() => K.request.handler(w.ctx(w.free), { slug: 'shortfy' })) === 'pro', 'request : sans abonnement, refusé');
  ok(await err(() => K.request.handler(w.ctx(w.pro), { slug: 'sansfiche' })) === 'site', 'request : sans site, refusé');
  ok(w.scheduled.length === 0 && w.m.rows('siteKits').length === 0, 'aucune préparation lancée par un refus');
}

// ─── une seule préparation, puis le cache ───
{
  const w = await setup();
  const r1 = await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  const kit = w.m.rows('siteKits')[0];
  ok(r1.status === 'pending' && kit?.status === 'pending' && kit.step === 'capture' && kit.by === w.pro, 'premier clic : kit en préparation');
  ok(w.scheduled.length === 1 && w.scheduled[0][0] === 'kitBuild.build' && w.scheduled[0][1].slug === 'shortfy', `premier clic : la préparation est lancée (${JSON.stringify(w.scheduled)})`);
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(w.scheduled.length === 1 && w.m.rows('siteKits').length === 1, 'deuxième clic pendant la préparation : rien de relancé');
  const pend = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(pend.status === 'pending' && pend.measure === undefined && pend.site === 'https://shortfy.io/', `get : préparation, sans mesure, avec l’adresse (${pend.site})`);
  // Fin de préparation : le zip d'avant est effacé, le kit passe prêt.
  await w.m.db.patch(kit._id, { zip: 'ancien' });
  await K.done.handler(w.ctx(null), { slug: 'shortfy', site: 'https://shortfy.io/', measure: '{"x":1}', inv: '{"sections":[]}', zip: 'nouveau', shots: 10, sections: 10, animations: 5, costUsd: 0.004, tookMs: 20000, version: M.CAPTURE_VERSION });
  ok(w.deleted.includes('ancien') && !w.deleted.includes('nouveau'), `done : l’ancien zip est effacé, pas le nouveau (${w.deleted})`);
  const ready = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(ready.status === 'ready' && ready.measure === '{"x":1}' && ready.zip === 'https://kit.test/nouveau' && ready.shots === 10 && ready.pitch, 'get : prêt, avec la mesure, le zip et la description du produit');
  ok(ready.step === null && ready.error === null, 'get : prêt, plus d’étape ni d’erreur');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(w.scheduled.length === 1, 'clic sur un kit prêt et frais : rien de relancé');
  // 31 jours plus tard : le kit est tenu pour absent, et le clic le refait.
  await w.m.db.patch(kit._id, { at: Date.now() - 31 * DAY });
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'none', 'get : un kit de plus de 30 jours est absent');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(w.scheduled.length === 2 && w.m.rows('siteKits')[0].status === 'pending', 'clic sur un kit périmé : refait');
  // Préparation perdue (plus de 6 minutes) : relancée.
  await w.m.db.patch(kit._id, { startedAt: Date.now() - 7 * 60_000 });
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(w.scheduled.length === 3, 'préparation perdue depuis 7 minutes : relancée');
  // Échec : l'erreur se lit, et « Réessayer » relance.
  await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'error', error: 'delai', site: 'https://shortfy.io/' });
  const e = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(e.status === 'error' && e.error === 'delai' && e.step === null, 'get : l’erreur se lit, l’étape est effacée');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(w.scheduled.length === 4, 'Réessayer après une erreur : relancé');
}

// ─── jeton de capture à usage unique ───
{
  const w = await setup();
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  const N = 'n'.repeat(32);
  await K.progress.handler(w.ctx(null), { slug: 'shortfy', step: 'capture', site: 'https://shortfy.io/', nonce: N });
  const c = (nonce, url = 'https://shortfy.io/', slug = 'shortfy') => K.claim.handler(w.ctx(null), { slug, nonce, url });
  ok(await c('x'.repeat(32)) === false, 'jeton faux : refusé');
  ok(w.m.rows('siteKits')[0].nonce === N, 'un jeton faux n’use pas le bon');
  ok(await c(N, 'https://autre.io/') === false, 'bon jeton, autre adresse : refusé');
  await K.progress.handler(w.ctx(null), { slug: 'shortfy', step: 'capture', site: 'https://shortfy.io/', nonce: N });
  ok(await c(N, 'https://shortfy.io/', 'autre') === false, 'bon jeton, autre app : refusé');
  ok(await c(N) === true, 'bon jeton, bonne adresse : permis');
  ok(await c(N) === false && !w.m.rows('siteKits')[0].nonce, 'le jeton ne sert qu’une fois');
  await K.progress.handler(w.ctx(null), { slug: 'shortfy', step: 'capture', site: 'https://shortfy.io/', nonce: N });
  await w.m.db.patch(w.m.rows('siteKits')[0]._id, { startedAt: Date.now() - M.NONCE_MS - 1000 });
  ok(await c(N) === false, 'jeton de plus de 10 minutes : refusé');
  await w.m.db.patch(w.m.rows('siteKits')[0]._id, { startedAt: Date.now(), nonce: N });
  await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'error', error: 'capture' });
  ok(!w.m.rows('siteKits')[0].nonce && await c(N) === false, 'une préparation finie (échec) efface son jeton');
}

// ─── limite de clics et enveloppe IA ───
{
  const w = await setup();
  let refused = null;
  for (let i = 0; i < 25 && !refused; i++) {
    const r = await err(() => K.request.handler(w.ctx(w.pro), { slug: 'shortfy' }));
    if (r) refused = [i, r];
    const kit = w.m.rows('siteKits')[0];
    await w.m.db.patch(kit._id, { status: 'error' });
  }
  ok(refused && refused[0] === M.REQUESTS_PER_HOUR && refused[1] === 'limite', `au-delà de ${M.REQUESTS_PER_HOUR} préparations par heure, refusé (${JSON.stringify(refused)})`);
  const s0 = await K.source.handler(w.ctx(null), { slug: 'shortfy' });
  await w.m.db.insert('siteKits', { slug: 'a', status: 'ready', costUsd: 2.5, startedAt: Date.now(), at: Date.now() });
  await w.m.db.insert('siteKits', { slug: 'b', status: 'ready', costUsd: 9, startedAt: 0, at: Date.now() - 40 * DAY });
  const s1 = await K.source.handler(w.ctx(null), { slug: 'shortfy' });
  ok(Math.abs(s0.aiLeftUsd - M.AI_BUDGET_USD) < 1e-9 && Math.abs(s1.aiLeftUsd - (M.AI_BUDGET_USD - 2.5)) < 1e-9, `enveloppe IA : ce qui a été dépensé sur 30 jours seulement (${s0.aiLeftUsd} puis ${s1.aiLeftUsd})`);
  ok(s1.site === 'https://shortfy.io/' && s1.name === 'Shortfy', 'source : le site d’une app web');
  const mob = await K.source.handler(w.ctx(null), { slug: 'mobile' });
  ok(mob.site === null && mob.storeId === '123', 'source : une app de l’App Store donne son numéro de fiche');
}

// ─── calculs purs ───
ok(M.siteUrl('shortfy.io') === 'https://shortfy.io/' && M.siteUrl('https://cheatlove.io/apple-icon-180.png') === 'https://cheatlove.io/' && M.siteUrl(null) === null && M.siteUrl('x y') === null, 'siteUrl : domaine, icône du site, rien');
ok(M.sellerSite('http://mybearapp.com') === 'https://mybearapp.com/' && M.sellerSite('https://www.artmaster.com/artie') === 'https://www.artmaster.com/artie' && M.sellerSite('') === null && M.sellerSite('ftp://x.com') === null, 'sellerSite : https, chemin gardé, rien sinon');
const now = 1e12;
ok(M.nextStep(null, now) === 'build' && M.nextStep({ status: 'ready', at: now - DAY, startedAt: 0, version: M.CAPTURE_VERSION }, now) === 'keep' && M.nextStep({ status: 'ready', at: now - 31 * DAY, startedAt: 0 }, now) === 'build'
  && M.nextStep({ status: 'pending', at: now, startedAt: now - 60_000 }, now) === 'wait' && M.nextStep({ status: 'pending', at: now, startedAt: now - 10 * 60_000 }, now) === 'build'
  && M.nextStep({ status: 'error', at: now, startedAt: now }, now) === 'build', 'nextStep : garder, attendre, refaire');

// ─── version de la capture : un kit fait par une capture plus ancienne se refait au prochain clic ───
{
  const C = await import(path.join(root, 'server/kit/capture.mjs'));
  ok(C.CAPTURE_VERSION === M.CAPTURE_VERSION && M.CAPTURE_VERSION >= 2, `version : la capture et Convex disent la même (${C.CAPTURE_VERSION} / ${M.CAPTURE_VERSION})`);
  ok(M.nextStep({ status: 'ready', at: now - DAY, startedAt: 0 }, now) === 'build' && M.nextStep({ status: 'ready', at: now - DAY, startedAt: 0, version: M.CAPTURE_VERSION - 1 }, now) === 'build',
    'nextStep : un kit frais mais d’une capture plus ancienne (ou sans version) est refait');
  const w = await setup();
  const id = await w.m.db.insert('siteKits', { slug: 'shortfy', status: 'ready', site: 'https://shortfy.io/', measure: '{}', zip: 'z1', startedAt: Date.now(), at: Date.now(), version: M.CAPTURE_VERSION - 1 });
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'none', 'get : un kit d’une capture plus ancienne est absent');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(w.scheduled.length === 1 && w.m.rows('siteKits')[0].status === 'pending', 'clic sur un kit d’une capture plus ancienne : refait');
  await K.done.handler(w.ctx(null), { slug: 'shortfy', site: 'https://shortfy.io/', measure: '{}', zip: 'z2', shots: 1, sections: 1, animations: 0, costUsd: 0, tookMs: 1, version: M.CAPTURE_VERSION });
  ok((await w.m.db.get(id)).version === M.CAPTURE_VERSION && (await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'ready', 'done : la version est rangée, le kit refait est prêt');
}

// ─── fiche de mesures et prompt ───
const font = { family: 'Inter', size: '16px', weight: '400', lineHeight: '24px', letterSpacing: null, color: 'rgb(19, 19, 19)', align: 'start', transform: null, gradientText: null };
const view = (h) => ({ viewport: { w: 1440, h: 900 }, pageHeight: h, body: { bg: 'rgb(247, 247, 247)', bgImage: 'none', font }, fonts: ['Inter 400 normal'], breakpoints: ['(max-width: 809px)'],
  keyframes: [{ name: 'k', css: '@keyframes k { 0% { opacity: 0; } 100% { opacity: 1; } }' }],
  sections: [{ tag: 'header', box: { x: 0, y: 0, w: 1440, h: 80 } }, { tag: 'section', box: { x: 0, y: 80, w: 1440, h: 600 }, bg: 'rgba(0, 0, 0, 0.5)' }],
  blocks: [{ tag: 'a', box: { x: 10, y: 20, w: 120, h: 44 }, bg: 'rgb(0, 167, 253)', radius: '10px' }],
  texts: [{ tag: 'h1', role: 'h1', box: { x: 100, y: 200, w: 500, h: 140 }, chars: 38, words: 7, lines: 2, font: { ...font, size: '64px', weight: '600' } }],
  media: [{ kind: 'video', box: { x: 200, y: 400, w: 960, h: 540 }, ratio: 1.778, duration: 12 }] });
const spec = { url: 'https://exemple.io/', capturedAt: '2026-12-02T10:00:00Z', views: { desktop: view(680), mobile: view(1200) }, scrollReveals: [] };
const inv = { produit: { fr: 'Un outil de vidéos.', en: 'A video tool.' }, sections: [{ n: 2, nom: { fr: 'Héros', en: 'Hero' }, fonction: { fr: 'Titre et vidéo.', en: 'Headline and video.' } }] };
const fr = M.specMarkdown(spec, inv, 'fr'), en = M.specMarkdown(spec, inv, 'en');
ok(fr.startsWith('# Fiche de mesures — https://exemple.io/') && fr.includes('— Héros') && fr.includes('Fonction : Titre et vidéo.') && fr.includes('#000000 à 50 %') && fr.includes('Le produit (des faits, pas des textes à reprendre) : Un outil de vidéos.'), 'fiche FR : en-tête, fonction des sections, couleurs à la française');
ok(en.startsWith('# Measurement sheet — https://exemple.io/') && en.includes('— Hero') && en.includes('Role: Headline and video.') && en.includes('#000000 at 50%') && !/Fiche|Fonction|marges|ligne\(s\)/.test(en), 'fiche EN : tout en anglais');
ok(M.specMarkdown(spec, null, 'fr').includes('### S2 — y 80 → 680 (hauteur 600 px, largeur 1440 px)\n\n- Section'), 'fiche sans description IA : les sections restent complètes');
const kit = { status: 'ready', site: 'https://exemple.io/', measure: JSON.stringify(spec), inv: JSON.stringify(inv), pitch: 'Un pitch.', shots: 7 };
const pFr = P.buildPrompt(kit, { name: 'Exemple' }, { ui: 'fr', site: 'fr', tool: 'web' });
const pEn = P.buildPrompt(kit, { name: 'Exemple' }, { ui: 'en', site: 'en', tool: 'code' });
ok(pFr.startsWith('# Reconstruis le site de Exemple') && pFr.includes('(https://exemple.io/)') && pFr.includes('Langue du site : français.') && pFr.includes('Les 7 images jointes') && pFr.includes('Un outil de vidéos.') && pFr.includes('# Fiche de mesures'), 'prompt FR pour claude.ai : app, adresse, langue, images jointes, faits, fiche');
ok(pEn.startsWith("# Rebuild Exemple's website") && pEn.includes('Site language: American English.') && pEn.includes('folder where I unzipped') && pEn.includes("(you're in Claude Code: do it)") && pEn.includes('# Measurement sheet'), 'prompt EN pour Claude Code : dossier du zip, vérification au navigateur, fiche anglaise');
ok(P.buildPrompt(kit, { name: 'Exemple' }, { ui: 'fr', site: 'en' }).includes('Langue du site : anglais américain.'), 'prompt FR pour un site en anglais');
ok(![pFr, pEn].some((p) => /undefined|null|\[object Object\]|NaN/.test(p)), 'prompts : aucune valeur manquante écrite');
ok(P.buildPrompt({ ...kit, inv: null }, { name: 'X' }, { ui: 'fr' }).includes('Un pitch.') && !P.buildPrompt({ ...kit, inv: null, pitch: null }, { name: 'X' }, { ui: 'en' }).includes('What X is'), 'faits : la description du Radar en secours, rien si on ne sait pas');

// ─── garde d'adresse ───
ok(G.plausibleUrl('https://shortfy.io/') && !G.plausibleUrl('http://shortfy.io/') && !G.plausibleUrl('https://127.0.0.1/') && !G.plausibleUrl('https://localhost/') && !G.plausibleUrl('https://intranet.corp/') && !G.plausibleUrl('https://a:b@x.io/') && !G.plausibleUrl('https://x.io:8443/'), 'garde : https public seulement');
ok(G.privateIp('10.0.0.1') && G.privateIp('169.254.169.254') && G.privateIp('::1') && G.privateIp('fd00::1') && G.privateIp('::ffff:192.168.1.1') && !G.privateIp('104.21.3.4'), 'garde : adresses privées reconnues');
ok(await G.openable('https://ok.io/', async () => [{ address: '104.21.3.4' }]) && !(await G.openable('https://piege.io/', async () => [{ address: '104.21.3.4' }, { address: '10.0.0.5' }])), 'garde : un hôte qui résout vers une adresse privée est refusé');
end();
