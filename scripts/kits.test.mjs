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
const Q = await load(path.join(root, 'convex/kitQueue.ts'));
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
/** Préparations lancées (la file relancée à la fin de chacune n'en est pas une). */
const builds = (w) => w.scheduled.filter(([p]) => p === 'kitBuild.build').length;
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
  const row = w.m.rows('siteKits')[0];
  ok(row.measure === undefined && row.inv === undefined && w.m.rows('siteKitData').length === 1 && w.m.rows('siteKitData')[0].measure === '{"x":1}',
    'done : la mesure va dans siteKitData, la ligne du kit reste légère');
  ok(w.m.rows('kitSpend').length === 1 && w.m.rows('kitSpend')[0].costUsd === 0.004, 'done : la dépense IA entre au registre');
  ok(w.scheduled.some(([p]) => p === 'kitQueue.tick'), 'done : la file est relancée');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(builds(w) === 1, 'clic sur un kit prêt et frais : rien de relancé');
  // 31 jours plus tard : le kit est tenu pour absent, et le clic le refait.
  await w.m.db.patch(kit._id, { at: Date.now() - 31 * DAY });
  // Tâches de fond coupées (arrêt de Kopycat, 28/12/2026) : le kit prêt reste lisible même périmé, plus rien ne se prépare.
  process.env.SWARM_SYNC_OFF = '1';
  const vieux = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(vieux.available === true && vieux.status === 'ready' && !!vieux.measure, `kits coupés : un kit prêt reste affiché, même périmé (${vieux.status})`);
  ok((await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'ready' && builds(w) === 1, 'kits coupés : le clic sur un kit périmé ne le refait pas');
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'mobile' })).available === false, 'kits coupés : une app sans kit n’a plus le bouton');
  ok(await err(() => K.request.handler(w.ctx(w.pro), { slug: 'mobile' })) === 'site' && builds(w) === 1, 'kits coupés : aucune préparation lancée');
  delete process.env.SWARM_SYNC_OFF;
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'none', 'get : un kit de plus de 30 jours est absent');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(builds(w) === 2 && w.m.rows('siteKits')[0].status === 'pending', 'clic sur un kit périmé : refait');
  // Préparation perdue (plus de 6 minutes) : relancée.
  await w.m.db.patch(kit._id, { startedAt: Date.now() - M.PENDING_MS - 60_000 });
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(builds(w) === 3, `préparation perdue depuis ${M.PENDING_MS / 60_000 + 1} minutes : relancée`);
  // Échec : l'erreur se lit, et « Réessayer » relance.
  await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'error', error: 'delai', site: 'https://shortfy.io/' });
  const e = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(e.status === 'error' && e.error === 'delai' && e.step === null, 'get : l’erreur se lit, l’étape est effacée');
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(builds(w) === 4, 'Réessayer après une erreur : relancé');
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
  await w.m.db.insert('kitSpend', { slug: 'a', costUsd: 2.5, at: Date.now() });
  await w.m.db.insert('kitSpend', { slug: 'b', costUsd: 9, at: Date.now() - 40 * DAY });
  for (let i = 0; i < 50; i++) await w.m.db.insert('siteKits', { slug: `lourd${i}`, status: 'ready', costUsd: 1, measure: 'x'.repeat(150_000), startedAt: 0, at: Date.now() });
  const readBefore = w.m.read.siteKits ?? 0;
  const s1 = await K.source.handler(w.ctx(null), { slug: 'shortfy' });
  ok(Math.abs(s0.aiLeftUsd - M.AI_BUDGET_USD) < 1e-9 && Math.abs(s1.aiLeftUsd - (M.AI_BUDGET_USD - 2.5)) < 1e-9, `enveloppe IA : ce qui a été dépensé sur 30 jours seulement (${s0.aiLeftUsd} puis ${s1.aiLeftUsd})`);
  ok((w.m.read.siteKits ?? 0) === readBefore, `enveloppe IA : lue dans le registre, sans relire les kits (${(w.m.read.siteKits ?? 0) - readBefore} octets de kits lus)`);
  ok(s1.site === 'https://shortfy.io/' && s1.name === 'Shortfy', 'source : le site d’une app web');
  const mob = await K.source.handler(w.ctx(null), { slug: 'mobile' });
  ok(mob.site === null && mob.storeId === '123', 'source : une app de l’App Store donne son numéro de fiche');
}

// ─── une machine Vercel, plusieurs captures (server/kit/instance.mjs) ───
{
  const I = await import(path.join(root, 'server/kit/instance.mjs'));
  let n = 0;
  const path1 = I.once(async () => { n++; await new Promise((r) => setTimeout(r, 30)); return '/tmp/chromium'; });
  const got = await Promise.all([path1(), path1(), path1()]);
  ok(n === 1 && got.every((p) => p === '/tmp/chromium'), `once : Chromium décompressé une seule fois pour 3 captures en même temps (${n})`);
  let k = 0;
  const flaky = I.once(async () => { if (k++ === 0) throw new Error('raté'); return 'ok'; });
  ok((await err(() => flaky())) === 'raté' && (await flaky()) === 'ok', 'once : un échec n’est pas gardé, l’appel suivant refait');
  const one = I.serial(10_000);
  let running = 0, peak = 0;
  const task = () => one(async () => { running++; peak = Math.max(peak, running); await new Promise((r) => setTimeout(r, 20)); running--; return 'fait'; });
  const r3 = await Promise.all([task(), task(), task()]);
  ok(peak === 1 && r3.every((x) => x === 'fait'), `serial : une capture à la fois (${peak} au plus)`);
  const r4 = await Promise.all([one(async () => { throw new Error('casse'); }).catch((e) => e.message), one(async () => 'après')]);
  ok(r4[0] === 'casse' && r4[1] === 'après', 'serial : un échec ne bloque pas la file');
  const short = I.serial(15);
  const slow = short(() => new Promise((r) => setTimeout(() => r('long'), 40)));
  const late = await short(async () => 'jamais').catch((e) => e.message);
  ok((await slow) === 'long' && late === 'occupe', `serial : trop attendu, refusé « occupe » sans tourner (${late})`);
  const capped = I.serial(10_000, 20);
  const stuck = capped(() => new Promise(() => {})).catch((e) => e.message);
  const after = capped(async () => 'suivante');
  ok(/^Timeout/.test(await stuck) && (await after) === 'suivante', 'serial : une capture bloquée est lâchée, la suivante part');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-tmp-'));
  for (const n of ['playwright_chromiumdev_profile-abc', '.org.chromium.Chromium.x1', 'al2023', 'fonts']) fs.mkdirSync(path.join(d, n));
  for (const n of ['chromium', 'libvk_swiftshader.so', 'core', '.com.google.Chrome.y2']) fs.writeFileSync(path.join(d, n), 'x');
  fs.writeFileSync(path.join(d, 'playwright_chromiumdev_profile-abc', 'Cache'), 'x'.repeat(1000));
  const t = await I.cleanTmp(d, 0);
  const left = fs.readdirSync(d).sort();
  ok(t.removed === 4 && JSON.stringify(left) === JSON.stringify(['al2023', 'chromium', 'fonts', 'libvk_swiftshader.so']) && Number.isFinite(t.freeMb),
    `cleanTmp : profils, mémoire partagée et vidages effacés, Chromium et ses polices gardés (${left}, ${t.freeMb} Mo libres)`);
  fs.writeFileSync(path.join(d, 'core.chromium.40'), 'x');
  await I.cleanTmp(d, 0);
  ok(!fs.existsSync(path.join(d, 'core.chromium.40')) && fs.existsSync(path.join(d, 'chromium')), 'cleanTmp : les vidages mémoire « core.chromium.<pid> » sont effacés');
  const cp = await import('node:child_process');
  const wrapper = await I.withoutCore('/bin/sh', d);
  const limit = (cmd) => cp.execFileSync('/bin/sh', ['-c', `ulimit -c 1000 && ${cmd}`]).toString().trim();
  ok(limit(`"${wrapper}" -c 'ulimit -c'`) === '0' && limit('ulimit -c') === '1000' && !I.TMP_LEFTOVER.test(path.basename(wrapper)),
    `withoutCore : Chromium lancé sans vidage mémoire (ulimit -c 0 sous le lanceur, 1000 sans), lanceur gardé au nettoyage`);
  ok((await I.withoutCore('/bin/sh', path.join(d, 'absent'))) === '/bin/sh', 'withoutCore : sans dossier où écrire, Chromium lui-même');
  const low = await I.cleanTmp(d, 1e12);
  ok(low.top.length === 5 && low.top.every(([n, mb]) => typeof n === 'string' && Number.isFinite(mb)), 'cleanTmp : place basse, les plus gros contenus de /tmp sont nommés');
  fs.rmSync(d, { recursive: true, force: true });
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
  ok(builds(w) === 1 && w.m.rows('siteKits')[0].status === 'pending', 'clic sur un kit d’une capture plus ancienne : refait');
  await K.done.handler(w.ctx(null), { slug: 'shortfy', site: 'https://shortfy.io/', measure: '{}', zip: 'z2', shots: 1, sections: 1, animations: 0, costUsd: 0, tookMs: 1, version: M.CAPTURE_VERSION });
  ok((await w.m.db.get(id)).version === M.CAPTURE_VERSION && (await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'ready', 'done : la version est rangée, le kit refait est prêt');
}

// ─── préparation d'avance : la file (convex/kitQueue.ts) ───
{
  const w = await setup();
  for (let i = 0; i < 150; i++) await w.m.db.insert('radarApps', { slug: `app${i}.io`, name: `App ${i}` }); // un nom de domaine = un site
  const q = (f, a = {}) => Q[f].handler(w.ctx(null), a);
  await q('enqueue', { cursor: null });
  const queued = () => w.m.rows('siteKits').filter((k) => k.status === 'queued');
  const next = w.scheduled.find(([p]) => p === 'kitQueue.enqueue');
  ok(queued().length === 99 && next && next[1].cursor, `parcours : 100 apps par appel (99 avec un site, « sansfiche » sans), la suite planifiée (${queued().length}, ${JSON.stringify(next)})`);
  await q('enqueue', { cursor: next[1].cursor });
  const slugs = new Set(queued().map((k) => k.slug));
  ok(queued().length === 153 - 1 && slugs.has('shortfy') && slugs.has('mobile') && !slugs.has('sansfiche'),
    `parcours : en file les apps qui ont un site ou une fiche App Store, pas les autres (${queued().length})`);
  ok(w.scheduled.some(([p]) => p === 'kitQueue.tick'), 'parcours : la file est lancée');
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).status === 'none', 'get : un kit en file est absent pour la fenêtre (le clic le prépare tout de suite)');
  const before = w.scheduled.length;
  await q('enqueue', { cursor: null });
  ok(w.m.rows('siteKits').length === 152, 'parcours rejoué : aucun kit en double');
  // La file : 4 à la fois.
  await q('tick');
  const running = () => w.m.rows('siteKits').filter((k) => k.status === 'pending');
  const launched = w.scheduled.slice(before).filter(([p]) => p === 'kitBuild.build');
  ok(running().length === M.QUEUE_PARALLEL && launched.length === M.QUEUE_PARALLEL, `file : ${M.QUEUE_PARALLEL} préparations à la fois (${running().length}, ${launched.length} lancées)`);
  await q('tick');
  ok(running().length === M.QUEUE_PARALLEL, 'file pleine : rien de plus');
  const first = running()[0];
  await K.done.handler(w.ctx(null), { slug: first.slug, site: 'https://x.io/', measure: '{}', zip: 'z', shots: 1, sections: 1, animations: 0, costUsd: 0, tookMs: 1, version: M.CAPTURE_VERSION });
  await q('tick');
  ok(running().length === M.QUEUE_PARALLEL, 'une préparation finie : la suivante part');
  process.env.KIT_PARALLEL = '0';
  for (const k of running()) await K.fail.handler(w.ctx(null), { slug: k.slug, status: 'nosite', error: 'site' });
  await q('tick');
  ok(running().length === 0, 'KIT_PARALLEL=0 : la file s’arrête');
  delete process.env.KIT_PARALLEL;
  ok(M.queueParallel(undefined) === 4 && M.queueParallel('') === 4 && M.queueParallel('7') === 7 && M.queueParallel('99') === 20 && M.queueParallel('x') === 4 && M.queueParallel('-3') === 0, 'KIT_PARALLEL : 4 par défaut, de 0 à 20');
  // Préparation perdue (plus de 8 minutes) : relancée par la file.
  await q('tick');
  const lost = running()[0];
  await w.m.db.patch(lost._id, { startedAt: Date.now() - M.PENDING_MS - 1000, dueAt: Date.now() - 1000 });
  const n0 = builds(w);
  await q('tick');
  ok(builds(w) === n0 + 1 && w.scheduled.at(-1)[1].slug === lost.slug, 'file : une préparation perdue est relancée');
  ok((w.m.read.siteKitData ?? 0) === 0, `file et parcours : la mesure des kits n'est jamais relue (${w.m.read.siteKitData ?? 0} octets)`);
  // Travail de fond coupé (le dev) : rien.
  for (const k of running()) await K.fail.handler(w.ctx(null), { slug: k.slug, status: 'nosite', error: 'site' });
  ok(queued().length > 0 && running().length === 0, 'il reste des kits en file et de la place');
  process.env.SWARM_SYNC_OFF = '1';
  const n1 = w.scheduled.length, k1 = w.m.rows('siteKits').length;
  await q('enqueue', { cursor: null });
  await q('tick');
  ok(w.scheduled.length === n1 && w.m.rows('siteKits').length === k1, 'SWARM_SYNC_OFF : ni parcours ni file');
  delete process.env.SWARM_SYNC_OFF;
}

// ─── un kit prêt est refait en arrière-plan, l'ancien reste affiché ───
{
  const w = await setup();
  const now = Date.now();
  const id = await w.m.db.insert('siteKits', { slug: 'shortfy', status: 'ready', site: 'https://shortfy.io/', zip: 'z1', shots: 10, sections: 10, animations: 5,
    version: M.CAPTURE_VERSION, startedAt: now - 26 * DAY, at: now - 26 * DAY, dueAt: now - DAY });
  await w.m.db.insert('siteKitData', { slug: 'shortfy', measure: '{"ancien":1}' });
  await Q.tick.handler(w.ctx(null), {});
  const k = () => w.m.rows('siteKits').find((r) => r._id === id);
  ok(k().status === 'ready' && k().building && builds(w) === 1, 'à 25 jours : refait en arrière-plan, le kit reste prêt');
  const g = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(g.status === 'ready' && g.measure === '{"ancien":1}', 'pendant ce temps, l’abonné voit l’ancien kit, prêt');
  const N = 'n'.repeat(32);
  await K.progress.handler(w.ctx(null), { slug: 'shortfy', step: 'capture', site: 'https://shortfy.io/', nonce: N });
  await K.progress.handler(w.ctx(null), { slug: 'shortfy', step: 'decrire', sections: 3, animations: 1 });
  ok(k().sections === 10 && k().at === now - 26 * DAY && k().nonce === N, 'progression en arrière-plan : le kit affiché ne bouge pas, seul le jeton est posé');
  ok(await K.claim.handler(w.ctx(null), { slug: 'shortfy', nonce: N, url: 'https://shortfy.io/' }) === true, 'jeton d’un kit refait en arrière-plan : permis');
  await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'error', error: 'delai', site: 'https://shortfy.io/' });
  ok(k().status === 'ready' && !k().building && k().attempts === 1 && Math.abs(k().dueAt - Date.now() - M.retryIn(1)) < 60_000 && k().error === undefined,
    'échec en arrière-plan : l’ancien kit reste prêt, nouvel essai dans 2 h');
  const dueAfterFail = k().dueAt;
  await Q.enqueue.handler(w.ctx(null), { cursor: null });
  ok(k().dueAt === dueAfterFail, 'parcours : l’échéance d’un refait qui a échoué n’est pas avancée');
  await w.m.db.patch(id, { dueAt: Date.now() - 1 });
  await Q.tick.handler(w.ctx(null), {});
  await K.done.handler(w.ctx(null), { slug: 'shortfy', site: 'https://shortfy.io/', measure: '{"nouveau":1}', zip: 'z2', shots: 10, sections: 9, animations: 4, costUsd: 0.003, tookMs: 1, version: M.CAPTURE_VERSION });
  const g2 = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  ok(g2.measure === '{"nouveau":1}' && !k().building && !k().attempts && k().at > now - 60_000 && k().dueAt > Date.now() + M.REFRESH_MS - 60_000 && w.deleted.includes('z1'),
    'refait : le nouveau kit remplace l’ancien, prochaine fois dans 25 jours');
}

// ─── échecs, apps sans site, kits d'avant la file ───
{
  const w = await setup();
  await K.request.handler(w.ctx(w.pro), { slug: 'shortfy' });
  const k = () => w.m.rows('siteKits')[0];
  const expect = [2 * 3600_000, DAY, M.KIT_TTL_MS];
  for (let i = 1; i <= M.MAX_ATTEMPTS; i++) {
    await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'error', error: 'capture 502 capture', detail: 'page.goto: net::ERR_NAME_NOT_RESOLVED' });
    const wait = k().dueAt - Date.now();
    ok(k().attempts === i && Math.abs(wait - expect[i - 1]) < 60_000 && k().detail === 'page.goto: net::ERR_NAME_NOT_RESOLVED',
      `échec ${i} : nouvel essai ${['dans 2 h', 'le lendemain', 'dans un mois'][i - 1]}, le détail gardé`);
    await w.m.db.patch(k()._id, { status: 'pending', startedAt: Date.now() });
  }
  // Un échec rangé avec l'ancienne règle (le lendemain) est avancé à 2 h par le parcours.
  await w.m.db.patch(k()._id, { status: 'error', attempts: 1, at: Date.now() - 3 * 3600_000, dueAt: Date.now() + 21 * 3600_000 });
  await Q.enqueue.handler(w.ctx(null), { cursor: null });
  ok(k().dueAt < Date.now(), `parcours : un échec d’hier soir rangé « le lendemain » est avancé à 2 h, donc dû (${Math.round((k().dueAt - Date.now()) / 60_000)} min)`);
  await w.m.db.patch(k()._id, { status: 'pending', startedAt: Date.now() });
  await K.done.handler(w.ctx(null), { slug: 'shortfy', site: 'https://shortfy.io/', measure: '{}', zip: 'z', shots: 1, sections: 1, animations: 0, costUsd: 0, tookMs: 1, version: M.CAPTURE_VERSION });
  ok(k().detail === undefined && k().attempts === undefined, 'réussite : le détail et les échecs sont effacés');
  // Échec de notre machine de capture (disque plein, Chromium tombé) : il ne compte pas, et repart dans 30 minutes.
  await w.m.db.patch(k()._id, { status: 'pending', startedAt: Date.now(), attempts: 1 });
  await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'error', error: 'capture 502 capture', detail: "browserType.launch: ENOSPC: no space left on device, mkdtemp '/tmp/playwright'" });
  ok(k().attempts === 1 && Math.abs(k().dueAt - Date.now() - M.INFRA_RETRY_MS) < 60_000, `échec de la machine (ENOSPC) : pas compté, nouvel essai dans 30 min (${k().attempts})`);
  // Les échecs de ce soir, comptés avant cette règle : le parcours rend leurs essais et les avance.
  await w.m.db.patch(k()._id, { attempts: 2, detail: 'page.goto: Target page, context or browser has been closed', at: Date.now() - 3600_000, dueAt: Date.now() + 20 * 3600_000 });
  await Q.enqueue.handler(w.ctx(null), { cursor: null });
  ok(k().attempts === undefined && k().dueAt < Date.now(), 'parcours : un échec de la machine rend ses essais et repart');
  ok(M.infraFailure('capture 502 capture', undefined) && M.infraFailure('capture 503 occupe', undefined) && M.infraFailure('capture 502 capture', 'disque : 80 Mo libres dans /tmp')
    && M.infraFailure('capture 502 capture', 'page.goto: net::ERR_INSUFFICIENT_RESOURCES at https://x/') && !M.infraFailure('capture 502 capture', 'page.goto: net::ERR_NAME_NOT_RESOLVED')
    && !M.infraFailure('capture 502 delai', 'page.screenshot: Timeout 30000ms exceeded.') && !M.infraFailure('vide', undefined) && !M.infraFailure('capture 400 adresse', undefined),
    'infraFailure : la machine (disque, Chromium tombé, occupée), pas le site (nom introuvable, délai, page vide, adresse refusée)');
  await K.fail.handler(w.ctx(null), { slug: 'shortfy', status: 'nosite', error: 'site' });
  ok(k().attempts === undefined && Math.abs(k().dueAt - Date.now() - M.KIT_TTL_MS) < 60_000, 'app sans site : regardée de nouveau dans un mois');
  const g1 = await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' });
  const g2 = await K.get.handler(w.ctx(w.free), { slug: 'shortfy' });
  ok(g1.available === false && g2.available === false, `app sans site : pas de bouton, abonné ou non (${g1.available}, ${g2.available})`);
  await w.m.db.patch(k()._id, { status: 'ready', version: M.CAPTURE_VERSION, at: Date.now() });
  ok((await K.get.handler(w.ctx(w.pro), { slug: 'shortfy' })).available === true && (await K.get.handler(w.ctx(w.free), { slug: 'shortfy' })).available === true,
    'un site trouvé au passage suivant : le bouton revient');
  // Kits d'avant la file : une échéance posée au parcours ; un kit d'une capture plus ancienne, dû tout de suite.
  const w2 = await setup();
  const old = await w2.m.db.insert('siteKits', { slug: 'shortfy', status: 'ready', measure: '{"x":1}', zip: 'z', startedAt: 0, at: Date.now() - DAY });
  const vieux = await w2.m.db.insert('siteKits', { slug: 'mobile', status: 'ready', zip: 'z', version: M.CAPTURE_VERSION, startedAt: 0, at: Date.now() - DAY, dueAt: Date.now() + 20 * DAY });
  await w2.m.db.patch(vieux, { version: M.CAPTURE_VERSION - 1 });
  await Q.enqueue.handler(w2.ctx(null), { cursor: null });
  const r = (id) => w2.m.rows('siteKits').find((x) => x._id === id);
  ok(r(old).dueAt <= Date.now() && r(vieux).dueAt <= Date.now(), `parcours : échéance posée sur les kits d’avant la file (${r(old).dueAt - Date.now()} ms, ${r(vieux).dueAt - Date.now()} ms)`);
  const legacy = await K.get.handler(w2.ctx(w2.pro), { slug: 'shortfy' });
  ok(legacy.status === 'none', 'kit d’avant la version 2 : absent pour la fenêtre');
  await w2.m.db.patch(old, { version: M.CAPTURE_VERSION });
  ok((await K.get.handler(w2.ctx(w2.pro), { slug: 'shortfy' })).measure === '{"x":1}', 'kit d’avant siteKitData : sa mesure se lit encore sur sa ligne');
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
