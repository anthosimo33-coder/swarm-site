// Coût Convex de la synchro (audit du 19/11 : F5, F12, F19, et la synchro qui tournait aussi sur le dev). Les vraies
// fonctions de convex/ (empaquetées par esbuild, Convex remplacé par des doublures), sur une base en mémoire.
//   1. Les lectures de fond (IA, carrousels, pays) ne relancent jamais la synchro : seul le cron de nuit la lance.
//   2. SWARM_SYNC_OFF=1 (le dev) : les tâches planifiées ne font rien ; une synchro lancée à la main passe.
//   3. La copie des miniatures a son propre rythme : une action qui manque de temps relance la suite elle-même.
//   4. Les empreintes et les clés des pages se lisent dans boardMeta (≈ 100 o par page), jamais dans boards (≈ 1,6 Ko).
//   5. (21/11) Une étape ne lit que les lignes d'état (carrousels, IA, genre, langues, images) de son groupe.
//   6. (14/12) Une nuit sur trois (une sur deux depuis le 21/11) : une nuit sautée ne lit rien ; rattrapage si la nuit
//      prévue a manqué.
//   7. (24/11) Radar : les apps de départ alignées sur le code une fois par heure, plus à chaque passage de relevés.
//   8. (14/12/2026) Synchro allégée : table des images lue une fois par passage (A4), par clé seulement les icônes (A10),
//      ménage des tables de suivi par les pages effacées et balayage complet hebdomadaire (A5), pages réécrites par leur
//      id sans être relues (A8).
// Usage : npm run test:sync   (ou node scripts/sync-cout.test.mjs <dossier convex>, pour la contre-épreuve)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "convex"));
const { build } = await import(path.join(root, "node_modules/esbuild/lib/main.js"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kopycat-sync-"));

// Doublures : fonctions Convex = leur définition ({ args, handler }) ; `internal.x.y` = { __path: "x.y" } ; copie d'image
// confiée au test (globalThis.__copyImage).
const STUB = `
export const internalAction = (c) => c, internalQuery = (c) => c, internalMutation = (c) => c;
export const action = (c) => c, query = (c) => c, mutation = (c) => c, httpAction = (f) => f;
const ref = (p) => new Proxy({}, { get: (_t, k) => (k === "__path" ? p.join(".") : ref([...p, String(k)])) });
export const internal = ref([]), api = ref([]);
export const appStoreHit = async () => null, appStoreLookup = async () => null, shrink = async () => null;
export const copyImage = (...a) => globalThis.__copyImage(...a);
`;
async function load(name) {
  const src = path.join(dir, `${name}.ts`);
  if (!fs.existsSync(src)) return null;
  const out = path.join(tmp, `${name}.mjs`);
  await build({
    entryPoints: [src], bundle: true, platform: "node", format: "esm", target: "node20", outfile: out, logLevel: "error",
    external: ["sharp", "heic-convert"], nodePaths: [path.join(root, "node_modules")],
    plugins: [{ name: "stubs", setup(b) {
      b.onResolve({ filter: /(_generated\/(server|api)|\/imageCopy)$/ }, () => ({ path: "stub", namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: STUB, loader: "js" }));
    } }],
  });
  return import(out);
}

let fail = 0;
const ok = (cond, msg) => { console.log((cond ? "OK   " : "ÉCHEC") + " " + msg); if (!cond) fail++; };
/** Les pages d'un export inventé (scripts/radar-fixture.mjs), avec les images rangées données (clé → adresse). */
const boardsOfAll = (fx, models, raw, media) => fx.boardsOf(models, raw, fx.syncOpts({ media }));
const quiet = async (f) => { const log = console.log, err = console.error; console.log = console.error = () => {}; try { return await f(); } finally { console.log = log; console.error = err; } };

/** Un contexte d'action : réponses par nom de fonction, et trace de ce qui est appelé et planifié. */
function actionCtx(answers) {
  const calls = [], scheduled = [];
  const answer = (r, a) => { const fn = r.__path.split(".").pop(); calls.push(fn); const x = answers[fn]; return typeof x === "function" ? x(a) : x ?? null; };
  return { calls, scheduled, ctx: {
    runQuery: async (r, a) => answer(r, a), runMutation: async (r, a) => answer(r, a), runAction: async (r, a) => answer(r, a),
    scheduler: { runAfter: async (_ms, r, a) => { scheduled.push([r.__path, a]); return null; } },
    storage: { store: async () => "s1", get: async () => null, delete: async () => {}, getUrl: async () => "https://x" },
  } };
}

// Page publique TikTok d'une vidéo : un carrousel de 2 photos créé en France.
const tiktokPage = `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify({ __DEFAULT_SCOPE__: { "webapp.video-detail": { statusCode: 0, itemInfo: { itemStruct: { id: "7000000000000000001", locationCreated: "FR", imagePost: { images: [{}, {}] } } } } } })}</script>`;
globalThis.fetch = async () => new Response(tiktokPage, { status: 200, headers: { "content-type": "text/html" } });
process.env.ANTHROPIC_API_KEY = "test";
process.env.CONVEX_SITE_URL = "https://test.convex.site";
process.env.JARVIA_EXPORT_SECRET = "test";

const ai = await load("radarAi"), slides = await load("radarSlides"), regions = await load("radarRegions"), sync = await load("radarSync");
const store = await load("radarStore");
// Toutes les questions « faut-il une synchro ? » répondent oui : avant le 20/11, c'est ce qui relançait la synchro.
const yes = { aiNeedSync: true, slidesNeedSync: true, regionsNeedSync: true, takeLease: true };
const relaunched = (s) => s.some(([p]) => p === "radarSync.run");
/**
 * La préparation entière (17/12/2026 : run, puis sa suite runPrep, chacune ses 7 min) : les fichiers rangés relisibles,
 * l'étape relue comme en base (getStage : la dernière enregistrée, rien une fois le passage clos).
 */
async function runPrepared(t, id = "run1") {
  const files = new Map(), store = t.ctx.storage.store, mut = t.ctx.runMutation, query = t.ctx.runQuery;
  let last = null, ended = false;
  // Un identifiant par fichier, même quand le contexte en rend toujours un seul (actionCtx : « s1 »).
  t.ctx.storage.store = async (b) => { let f = await store(b); if (files.has(f)) f = `${f}-${files.size}`; files.set(f, b); return f; };
  t.ctx.storage.get = async (f) => files.get(f) ?? null;
  t.ctx.runMutation = async (r, a) => { const fn = r.__path.split(".").pop(); if (fn === "setStage") last = a.stage; if (fn === "endRun") ended = true; return mut(r, a); };
  t.ctx.runQuery = async (r, a) => (r.__path.endsWith(".getStage") ? (ended ? null : last) : query(r, a));
  try { await quiet(() => sync.run.handler(t.ctx, {})); } catch { /* l'erreur remonte, comme en vrai */ }
  if (t.scheduled.some(([p]) => p === "radarSync.runPrep")) {
    try { await quiet(() => sync.runPrep.handler(t.ctx, { id })); } catch { /* idem */ }
  }
}

// ─── 1. Aucune relance de la synchro par les lectures de fond ─────────────────────────────────────────────────────
{
  let t = actionCtx({ ...yes, claimVideoAi: [] });
  await quiet(() => ai.fillVideos.handler(t.ctx, {}));
  ok(!relaunched(t.scheduled), "lecture IA des vidéos, file vide : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimVideoAi: ["7000000000000000001"], coverLookup: { url: null, handle: null }, aiLeft: false });
  await quiet(() => ai.fillVideos.handler(t.ctx, {}));
  ok(t.calls.includes("saveVideoAi") && !relaunched(t.scheduled), "lecture IA des vidéos, dernier lot : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimGender: [] });
  await quiet(() => ai.fillGender.handler(t.ctx, {}));
  ok(!relaunched(t.scheduled), "lecture IA du genre, file vide : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimGender: [{ handle: "x", ids: [] }], avatarLookup: { known: false, url: null }, aiLeft: false });
  await quiet(() => ai.fillGender.handler(t.ctx, {}));
  ok(t.calls.includes("saveGender") && !relaunched(t.scheduled), "lecture IA du genre, dernier lot : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimSlides: [] });
  await quiet(() => slides.fill.handler(t.ctx, {}));
  ok(!relaunched(t.scheduled), "carrousels, file vide : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimSlides: ["7000000000000000001"], slideLeft: false });
  await quiet(() => slides.fill.handler(t.ctx, {}));
  ok(t.calls.includes("saveSlides") && !relaunched(t.scheduled), "carrousels trouvés, plus rien à lire : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimRegions: [] });
  await quiet(() => regions.fill.handler(t.ctx, {}));
  ok(!relaunched(t.scheduled), "pays, file vide : ne relance pas la synchro");
  t = actionCtx({ ...yes, claimRegions: [{ handle: "x", ids: ["7000000000000000001"], tries: 0 }], regionBatch: [] });
  await quiet(() => regions.fill.handler(t.ctx, {}));
  ok(t.calls.includes("saveRegions") && !relaunched(t.scheduled), "pays trouvés, plus rien à lire : ne relance pas la synchro");
  // Le code tout entier : plus rien ne planifie radarSync.run (arrêt de Kopycat, 28/12/2026 ; avant, le seul crons.ts).
  const refs = fs.readdirSync(dir).filter((f) => f.endsWith(".ts")).filter((f) => /internal\.radarSync\.run\b/.test(fs.readFileSync(path.join(dir, f), "utf8")));
  ok(refs.length === 0, `aucun fichier ne lance la synchro (trouvé dans : ${refs.join(", ") || "aucun"})`);
}

// ─── 2. Le dev ne fait plus tourner la synchro ni les lectures de fond ───────────────────────────────────────────
{
  process.env.SWARM_SYNC_OFF = "1";
  const cron = [["synchro", () => sync.run], ["fiches App Store", () => sync.fillAppStores], ["lecture IA des vidéos", () => ai.fillVideos], ["lecture IA du genre", () => ai.fillGender], ["carrousels", () => slides.fill], ["pays", () => regions.fill]];
  for (const [label, fn] of cron) {
    const t = actionCtx({ ...yes, startRun: null, claimVideoAi: [], claimGender: [], claimSlides: [], claimRegions: [] });
    let threw = "";
    try { await quiet(() => fn().handler(t.ctx, {})); } catch (e) { threw = ` ; a tenté de travailler : ${String(e).slice(0, 60)}`; }
    ok(!threw && t.calls.length === 0 && t.scheduled.length === 0, `SWARM_SYNC_OFF=1 : ${label} planifiée ne fait rien (${t.calls.join(", ") || "aucun appel"}${threw})`);
  }
  const t = actionCtx({ startRun: null });
  await quiet(() => sync.run.handler(t.ctx, { manual: true }));
  ok(t.calls.includes("startRun"), "SWARM_SYNC_OFF=1 : la synchro lancée à la main passe");
  delete process.env.SWARM_SYNC_OFF;
  const p = actionCtx({ startRun: null });
  await quiet(() => sync.run.handler(p.ctx, {}));
  ok(p.calls.includes("startRun"), "sans SWARM_SYNC_OFF (prod) : le cron lance la synchro");
}

// ─── 3. La copie des miniatures se relance elle-même jusqu'au bout ───────────────────────────────────────────────
{
  const realNow = Date.now;
  let clock = 1_800_000_000_000;
  Date.now = () => clock;
  globalThis.__copyImage = async (_ctx, key) => { clock += 1_000; return { key, storageId: "s", url: "https://x/" + key }; }; // 1 s par image
  const items = Array.from({ length: 1000 }, (_, i) => ({ key: `v:${7000000000000000000 + i}`, src: `ttpage:x/${i}` }));
  const t = actionCtx({ takeLease: true });
  const r = await quiet(() => sync.copyMedia.handler(t.ctx, { items }));
  Date.now = realNow;
  const next = t.scheduled.find(([p]) => p === "radarSync.copyMedia");
  const rest = next?.[1]?.items ?? [];
  ok(r.copied > 0 && r.copied < 1000, `une action copie ce que son temps permet (${r.copied} sur 1 000)`);
  ok(!!next && r.copied + rest.length === 1000 && rest[0]?.key === items[r.copied].key, `le reste (${rest.length}) part dans l'action suivante, sans attendre la synchro du lendemain`);
  // La liste de la synchro (~9 000 par jour, plus que les 8 192 éléments d'une liste Convex) arrive dans un fichier.
  const big = Array.from({ length: 9000 }, (_, i) => ({ key: `v:${7100000000000000000 + i}`, src: `ttpage:x/${i}` }));
  let deleted = null, step = 0, done = 0, from = 0;
  for (; step < 100; step++) {
    clock = 1_800_000_000_000;
    Date.now = () => clock;
    const f = actionCtx({ takeLease: true });
    f.ctx.storage.get = async (id) => (id === "liste" && !deleted ? new Blob([JSON.stringify(big)]) : null);
    f.ctx.storage.delete = async (id) => { deleted = id; };
    const res = await quiet(() => sync.copyMedia.handler(f.ctx, { file: "liste", from }));
    Date.now = realNow;
    done += res.copied;
    const n = f.scheduled.find(([p]) => p === "radarSync.copyMedia");
    if (!n) break;
    from = n[1].from;
    if (n[1].file !== "liste" || from !== done) break;
  }
  ok(done === 9000 && deleted === "liste", `liste de 9 000 en fichier : copiée en entier en ${step + 1} actions, fichier effacé à la fin (${done} copiées)`);
  // 18/12/2026, une synchro toutes les deux semaines (une par semaine du 15 au 18/12) : la liste d'un passage (jusqu'à
  // MEDIA_PER_PASS, ~210 000) part en plusieurs fichiers, copiés à la suite par la même chaîne ; la lecture IA ne part
  // qu'à la fin du dernier.
  ok(sync.MEDIA_FILE_ITEMS === 30_000 && sync.MEDIA_PER_PASS === 210_000,
    `deux semaines d'images par passage (${sync.MEDIA_PER_PASS} : ~15 000 par nuit, les 105 000 d'avant suffisaient à une nuit sur sept), en fichiers de ${sync.MEDIA_FILE_ITEMS}`);
  // La langue d'une vidéo est rangée quelques minutes après le départ d'un passage : inconnue, elle est recalculée au
  // passage suivant (quatorze jours après ce départ ; le délai, posé à sept jours moins 6 h pour une synchro par semaine,
  // reste en deçà), pas un passage plus tard.
  ok(sync.LANG_RETRY_MS < 7 * 86_400_000 - 30 * 60_000 && sync.LANG_RETRY_MS > 6 * 86_400_000, `langue inconnue recalculée au passage suivant (${sync.LANG_RETRY_MS / 3_600_000} h)`);
  const parts = { a: big.slice(0, 4000), b: big.slice(4000, 7000), c: big.slice(7000) };
  const gone = new Set(), seen = [];
  let at = { file: "a", rest: ["b", "c"] }, copied = 0, ai = false, dropped = false;
  for (step = 0; step < 200 && at; step++) {
    clock = 1_800_000_000_000;
    Date.now = () => clock;
    const f = actionCtx({ takeLease: true, dropLease: () => { dropped = true; return null; } });
    f.ctx.storage.get = async (id) => (parts[id] && !gone.has(id) ? new Blob([JSON.stringify(parts[id])]) : null);
    f.ctx.storage.delete = async (id) => { gone.add(id); };
    const res = await quiet(() => sync.copyMedia.handler(f.ctx, at));
    Date.now = realNow;
    copied += res.copied;
    if (!seen.includes(at.file)) seen.push(at.file);
    ai ||= f.scheduled.some(([p]) => p === "radarAi.fillVideos");
    if (ai && at.rest?.length) break;
    at = f.scheduled.find(([p]) => p === "radarSync.copyMedia")?.[1] ?? null;
  }
  ok(copied === 9000 && seen.join() === "a,b,c" && [...gone].join() === "a,b,c" && ai && dropped,
    `liste en trois fichiers : copiée en entier, fichier après fichier (${seen.join(", ")}), chacun effacé, bail rendu et lecture IA lancée au dernier (${copied} copiées en ${step} actions)`);
}

// ─── 4. Empreintes et clés des pages sans relire les pages ──────────────────────────────────────────────────────
/** Une base Convex en mémoire, qui compte les octets lus par table. */
function memDb() {
  const tables = {}, read = {};
  let next = 1;
  const rows = (t) => (tables[t] ??= []);
  const count = (t, d) => { read[t] = (read[t] ?? 0) + JSON.stringify(d).length; return d; };
  const find = (id) => { const t = id.split("|")[0]; return [t, rows(t).findIndex((d) => d._id === id)]; };
  const query = (t) => {
    let conds = [], desc = false;
    const all = () => { const r = rows(t).filter((d) => conds.every((c) => c(d))); return desc ? r.slice().reverse() : r; };
    const api = {
      withIndex: (_i, f) => { const b = { eq: (k, x) => (conds.push((d) => d[k] === x), b), gt: (k, x) => (conds.push((d) => d[k] > x), b), lt: (k, x) => (conds.push((d) => d[k] < x), b) }; if (f) f(b); return api; },
      order: (o) => { desc = o === "desc"; return api; },
      first: async () => { const d = all()[0]; return d ? count(t, d) : null; },
      take: async (n) => all().slice(0, n).map((d) => count(t, d)),
      collect: async () => all().map((d) => count(t, d)),
      paginate: async ({ cursor, numItems }) => { const a = all(), i = Number(cursor || 0); return { page: a.slice(i, i + numItems).map((d) => count(t, d)), continueCursor: String(i + numItems), isDone: i + numItems >= a.length }; },
    };
    return api;
  };
  const db = {
    query, get: async (id) => { const [t, i] = find(id); return i < 0 ? null : count(t, rows(t)[i]); },
    insert: async (t, d) => { const _id = `${t}|${next++}`; rows(t).push({ _id, ...d }); return _id; },
    patch: async (id, p) => { const [t, i] = find(id); Object.assign(rows(t)[i], p); },
    delete: async (id) => { const [t, i] = find(id); rows(t).splice(i, 1); },
  };
  return { tables, read, ctx: { db, storage: { delete: async () => {} } } };
}
{
  const big = (n) => ({ videos: Array.from({ length: 400 }, (_, i) => ({ id: String(i), caption: "x".repeat(100) + n })) }); // ≈ 50 Ko
  const m = memDb();
  const items = ["app:a", "app:b", "creator:c"].map((key, i) => ({ key, hash: "h" + i, data: big(i) }));
  await store.saveBoards.handler(m.ctx, { items, now: 1 });
  for (const k of Object.keys(m.read)) delete m.read[k];
  const hashes = await store.boardHashes.handler(m.ctx, { keys: ["app:a", "app:b", "creator:c", "app:zz"] });
  ok(hashes.join() === "h0,h1,h2,", "boardHashes rend l'empreinte rangée de chaque page (null si absente)");
  const keys = [];
  for (let cursor = null, done = false; !done; ) { const p = await store.boardKeys.handler(m.ctx, { cursor }); keys.push(...p.keys); cursor = p.cursor; done = p.done; }
  ok(keys.sort().join() === "app:a,app:b,creator:c", "boardKeys rend toutes les clés");
  ok(!m.read.boards, `boardHashes et boardKeys ne lisent pas les pages (${m.read.boards ?? 0} o lus dans boards, ${m.read.boardMeta ?? 0} dans boardMeta)`);
  // Une page changée : réécrite, empreinte suivie ; une page inchangée : rien n'est écrit.
  const n = await store.saveBoards.handler(m.ctx, { items: [{ key: "app:a", hash: "h9", data: big(9) }, { key: "app:b", hash: "h1", data: big(1) }], now: 2 });
  ok(n === 1 && (await store.boardHashes.handler(m.ctx, { keys: ["app:a"] }))[0] === "h9", "une page changée est réécrite et son empreinte suit ; une page inchangée ne l'est pas");
  // Une page effacée : plus de clé ni d'empreinte.
  await store.dropBoards.handler(m.ctx, { keys: ["app:b"] });
  const after = await store.boardKeys.handler(m.ctx, { cursor: null });
  ok(!after.keys.includes("app:b") && (await store.boardHashes.handler(m.ctx, { keys: ["app:b"] }))[0] === null && !(m.tables.boards ?? []).some((d) => d.key === "app:b"), "dropBoards efface la page, sa clé et son empreinte");
  // Pages rangées avant boardMeta : la migration recopie leurs empreintes, sans toucher aux pages.
  const old = memDb();
  for (const [i, key] of ["app:a", "app:b"].entries()) await old.ctx.db.insert("boards", { key, data: big(i), hash: "h" + i, updatedAt: 5 });
  ok(typeof store.backfillBoardMeta?.handler === "function", "migration backfillBoardMeta présente");
  if (store.backfillBoardMeta) {
    for (let cursor = null, done = false; !done; ) { const p = await store.backfillBoardMeta.handler(old.ctx, { cursor }); cursor = p.cursor; done = p.done; }
    ok((await store.boardHashes.handler(old.ctx, { keys: ["app:a", "app:b"] })).join() === "h0,h1", "après la migration, les empreintes des anciennes pages sont lues dans boardMeta");
  }
  // Page rangée avant boardMeta, migration pas encore passée : même empreinte → la page n'est pas réécrite, l'empreinte est rangée.
  const pre = memDb();
  await pre.ctx.db.insert("boards", { key: "app:a", data: big(0), hash: "h0", updatedAt: 5 });
  const w = await store.saveBoards.handler(pre.ctx, { items: [{ key: "app:a", hash: "h0", data: big(0) }], now: 6 });
  ok(w === 0 && pre.tables.boards[0].updatedAt === 5 && (await store.boardHashes.handler(pre.ctx, { keys: ["app:a"] }))[0] === "h0", "sans empreinte rangée, une page inchangée n'est pas réécrite et son empreinte est rangée");
}

// ─── 14/12/2026 : une page qui change est réécrite par son id (boardMeta.boardId), sans être relue ───────────────────
// Convex compte la page relue par sa clé, puis encore celle que relit le patch (banc local, backend Convex : 1 094 Kio
// lus pour 482 Kio de pages réécrites ; 585 Kio par l'id). Le patch par l'id ne la compte plus qu'une fois.
{
  const big = (n) => ({ videos: Array.from({ length: 400 }, (_, i) => ({ id: String(i), caption: "x".repeat(100) + n })) }); // ≈ 50 Ko
  const m = memDb();
  const long = (c) => c.repeat(store.PART_CHARS * 2 + 5); // 3 morceaux
  await store.saveBoards.handler(m.ctx, { items: [{ key: "app:a", hash: "h0", data: big(0) }, { key: "apps", hash: "p0", text: long("x") }], now: 1 });
  const metaOf = (k) => m.tables.boardMeta.find((r) => r.key === k), rowOf = (k) => m.tables.boards.find((r) => r.key === k);
  ok(metaOf("app:a")?.boardId === rowOf("app:a")?._id && metaOf("apps")?.boardId === rowOf("apps")?._id && metaOf("apps")?.parts === 3 && !metaOf("app:a")?.parts,
    "A8 : boardMeta range l'id de chaque page écrite, et ses morceaux");
  for (const k of Object.keys(m.read)) delete m.read[k];
  // app:a change, apps redevient petite (ses morceaux partent), puis app:a passe en morceaux.
  const n = await store.saveBoards.handler(m.ctx, { items: [{ key: "app:a", hash: "h1", data: big(1) }, { key: "apps", hash: "p1", data: { petite: true } }], now: 2 });
  const sansRelire = !m.read.boards;
  await store.saveBoards.handler(m.ctx, { items: [{ key: "app:a", hash: "h2", text: long("y") }], now: 3 });
  const partsOf = (k) => (m.tables.boardParts ?? []).filter((r) => r.key === k).sort((a, b) => a.i - b.i);
  ok(n === 2 && sansRelire && !m.read.boards && m.tables.boards.length === 2,
    `A8 : une page qui change est réécrite sans relire boards (${m.read.boards ?? 0} o lus dans boards, ${m.tables.boards.length} pages)`);
  ok(JSON.stringify(rowOf("apps").data) === '{"petite":true}' && !rowOf("apps").parts && !partsOf("apps").length && !metaOf("apps").parts && rowOf("apps").hash === "p1"
    && rowOf("app:a").parts === 3 && partsOf("app:a").map((r) => r.text).join("") === long("y") && rowOf("app:a").data === null && metaOf("app:a").parts === 3 && metaOf("app:a").hash === "h2",
    "A8 : contenu, morceaux et empreinte justes après réécriture par l'id (page redevenue petite, page passée en morceaux)");
  // Ligne boardMeta d'avant (sans id) : la page est relue une fois, son id rangé ; la fois suivante, plus relue.
  const pre = memDb();
  await pre.ctx.db.insert("boards", { key: "app:b", data: big(0), hash: "h0", updatedAt: 5 });
  await pre.ctx.db.insert("boardMeta", { key: "app:b", hash: "h0" });
  await store.saveBoards.handler(pre.ctx, { items: [{ key: "app:b", hash: "h1", data: big(1) }], now: 6 });
  const lu1 = pre.read.boards ?? 0;
  delete pre.read.boards;
  await store.saveBoards.handler(pre.ctx, { items: [{ key: "app:b", hash: "h2", data: big(2) }], now: 7 });
  ok(lu1 > 0 && !pre.read.boards && pre.tables.boards.length === 1 && pre.tables.boardMeta[0].boardId === pre.tables.boards[0]._id && pre.tables.boards[0].hash === "h2",
    `A8 : sans id rangé (avant la migration), la page est relue une fois et son id rangé ; ensuite plus (${lu1} puis ${pre.read.boards ?? 0} o)`);
  // L'id rangé ne mène plus à rien (page effacée hors de dropBoards) : la page est réécrite, pas de passage en échec.
  const gone = memDb();
  const patch = gone.ctx.db.patch;
  gone.ctx.db.patch = async (id, p) => { if (!gone.tables[id.split("|")[0]]?.some((d) => d._id === id)) throw new Error(`Update on nonexistent document ID ${id}`); return patch(id, p); };
  await store.saveBoards.handler(gone.ctx, { items: [{ key: "app:c", hash: "h0", data: big(0) }], now: 1 });
  gone.tables.boards = [];
  let err = "";
  try { await store.saveBoards.handler(gone.ctx, { items: [{ key: "app:c", hash: "h1", data: big(1) }], now: 2 }); } catch (e) { err = String(e); }
  ok(!err && gone.tables.boards.length === 1 && gone.tables.boards[0].hash === "h1" && gone.tables.boardMeta[0].boardId === gone.tables.boards[0]._id,
    `A8 : un id rangé qui ne mène plus à aucune page : la page est recréée, son nouvel id rangé (${err || "sans erreur"})`);
  // La migration range aussi id et morceaux ; relancée, elle n'écrit rien.
  const mig = memDb();
  await mig.ctx.db.insert("boards", { key: "app:d", data: null, parts: 2, hash: "h0", updatedAt: 1 });
  await mig.ctx.db.insert("boardMeta", { key: "app:d", hash: "h0" });
  await mig.ctx.db.insert("boards", { key: "app:e", data: big(0), hash: "h1", updatedAt: 1 });
  const all = async () => { for (let cursor = null, done = false; !done; ) { const p = await store.backfillBoardMeta.handler(mig.ctx, { cursor }); cursor = p.cursor; done = p.done; } };
  await all();
  const byKey = (k) => mig.tables.boardMeta.find((r) => r.key === k);
  const ok1 = byKey("app:d")?.boardId === mig.tables.boards[0]._id && byKey("app:d")?.parts === 2 && byKey("app:e")?.boardId === mig.tables.boards[1]._id && byKey("app:e")?.hash === "h1";
  let writes = 0;
  const p2 = mig.ctx.db.patch, i2 = mig.ctx.db.insert;
  mig.ctx.db.patch = async (...a) => { writes++; return p2(...a); };
  mig.ctx.db.insert = async (...a) => { writes++; return i2(...a); };
  await all();
  ok(ok1 && writes === 0, `A8 : la migration range l'id et les morceaux de chaque page, et relancée n'écrit rien (${writes} écritures)`);
}

// ─── Q7 (audit du 19/11) : une grosse page rangée en morceaux ne coupe jamais un émoji en deux ───
{
  const m = memDb();
  const text = "a".repeat(store.PART_CHARS - 1) + "😀" + "b".repeat(10) + "é".repeat(store.PART_CHARS) + "🎉";
  await store.saveBoards.handler(m.ctx, { items: [{ key: "apps", hash: "h", text }], now: 1 });
  const parts = (m.tables.boardParts ?? []).slice().sort((p, q) => p.i - q.i);
  const whole = parts.map((p) => p.text).join("");
  ok(parts.length >= 2 && parts.every((p) => p.text.isWellFormed()), `Q7 : chaque morceau est un texte valide, sans demi-émoji (${parts.map((p) => p.text.isWellFormed()).join(", ")})`);
  ok(whole === text && (m.tables.boards ?? [])[0]?.parts === parts.length, "Q7 : les morceaux recollés redonnent la page, et leur nombre est rangé");
}

// ─── F2 (audit du 19/11) : plus personne ne lit « hidden » (boards.get, F14) : plus personne ne l'écrit ───
{
  const m = memDb();
  await store.markMiss.handler(m.ctx, { key: "v:7000000000000000001" });
  await store.markMisses.handler(m.ctx, { keys: ["v:7000000000000000002", "a:compte"] });
  await store.saveMedia.handler({ ...m.ctx, storage: { delete: async () => {} } }, { items: [{ key: "v:7000000000000000001", storageId: "s1", url: "https://x" }] });
  ok(!(m.tables.hidden ?? []).length && !m.read.hidden, `F2 : copie et échecs de miniatures n'écrivent ni ne lisent plus le document unique hidden (${(m.tables.hidden ?? []).length} écrit, ${m.read.hidden ?? 0} o lus)`);
  ok((m.tables.mediaMiss ?? []).some((x) => x.key === "v:7000000000000000002") && !(m.tables.mediaMiss ?? []).some((x) => x.key === "v:7000000000000000001"), "F2 : les échecs restent notés dans mediaMiss (seule source de « introuvable »)");
  const readers = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "schema.ts" && /query\("hidden"\)/.test(fs.readFileSync(path.join(dir, f), "utf8")));
  ok(!readers.length, `F2 : aucun module ne lit ni n'écrit hidden (${readers.join(", ") || "aucun"})`);
}

// ─── Q16 (audit du 19/11) : « pas encore de miniature » chez TikTok n'est pas un échec : la vidéo n'est pas cachée ───
{
  const t = actionCtx({ takeLease: true });
  globalThis.__copyImage = async (_ctx, _key, _src, report) => { report.blank = true; return null; };
  await quiet(() => sync.copyMedia.handler(t.ctx, { items: [{ key: "v:7000000000000000009", src: "ttpage:x/7000000000000000009" }] }));
  ok(!t.calls.includes("markMisses"), `Q16 : une vidéo TikTok sans miniature encore n'est pas notée introuvable (${t.calls.join(", ") || "aucun appel"})`);
  globalThis.__copyImage = async (_ctx, _key, _src, report) => { report.gone = true; return null; };
  const g = actionCtx({ takeLease: true });
  await quiet(() => sync.copyMedia.handler(g.ctx, { items: [{ key: "v:7000000000000000010", src: "ttpage:x/7000000000000000010" }] }));
  ok(g.calls.includes("markMisses"), "Q16 : une vidéo que TikTok dit disparue l'est toujours");
}

// ─── F24 (audit du 19/11) : une seule chaîne de lecture de pages TikTok à la fois, la copie des miniatures d'abord ───
{
  const leases = (t) => t.answers.filter(([fn]) => fn === "takeLease").map(([, a]) => a);
  const ctxL = (answers) => { const t = actionCtx(answers); t.answers = []; const run = t.ctx.runMutation; t.ctx.runMutation = async (r, a) => { t.answers.push([r.__path.split(".").pop(), a]); return run(r, a); }; return t; };
  // Pays : un bail, et rien de lu s'il est refusé (synchro en cours, ou une autre chaîne de pages TikTok).
  let t = ctxL({ takeLease: false, claimRegions: [{ handle: "x", ids: ["7000000000000000001"], tries: 0 }], regionBatch: [] });
  await quiet(() => regions.fill.handler(t.ctx, {}));
  ok(leases(t).length === 1 && !t.calls.includes("claimRegions") && !t.calls.includes("saveRegions"), `pays : bail refusé, rien n'est lu (${t.calls.join(", ")})`);
  t = ctxL({ takeLease: true, claimRegions: [{ handle: "x", ids: ["7000000000000000001"], tries: 0 }], regionBatch: [] });
  await quiet(() => regions.fill.handler(t.ctx, {}));
  ok(t.calls.includes("saveRegions") && t.calls.includes("dropLease"), "pays : bail pris, puis rendu en fin de chaîne");
  const sl = ctxL({ takeLease: false, claimSlides: ["7000000000000000001"] });
  await quiet(() => slides.fill.handler(sl.ctx, {}));
  const names = new Set([...leases(t), ...leases(sl)].map((a) => a.name));
  ok(names.size === 1 && leases(t).length > 0 && !sl.calls.includes("claimSlides"), `pays et carrousels : le même bail (${[...names].join(", ")})`);
  // Copie : le même bail, pris en priorité ; refusé (synchro en cours), la liste reprend plus tard sans rien copier.
  globalThis.__copyImage = async (_c, key) => ({ key, storageId: "s", url: "https://x/" + key });
  const c = ctxL({ takeLease: false });
  const r = await quiet(() => sync.copyMedia.handler(c.ctx, { items: [{ key: "v:7000000000000000001", src: "ttpage:x/1" }] }));
  const again = c.scheduled.find(([p]) => p === "radarSync.copyMedia");
  ok(leases(c)[0]?.name === [...names][0] && leases(c)[0]?.steal === true, `copie des miniatures : même bail, pris en priorité (${JSON.stringify(leases(c)[0] ?? null)})`);
  ok(r.copied === 0 && again?.[1]?.items?.length === 1, "copie des miniatures : bail refusé, rien de copié, la liste reprend plus tard");
  // Départs après la synchro : la copie tout de suite, les autres lectures plus tard.
  const all = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8"), src = all.slice(all.indexOf("export const runGlobal"));
  const after = (fn) => Number((src.match(new RegExp(`runAfter\\(([^,]+), internal\\.${fn},`)) ?? [])[1]?.replace(/_/g, "").replace(/\s/g, "").split("*").reduce((a, b) => a * Number(b), 1) ?? NaN);
  ok(after("radarSync.copyMedia") === 0 && ["radarRegions.fill", "radarSlides.fill", "radarAi.fillVideos", "radarAi.fillGender"].every((f) => after(f) > 0),
    `fin de synchro : la copie part seule, pays, carrousels et lecture IA plus tard (${["radarRegions.fill", "radarSlides.fill", "radarAi.fillVideos"].map((f) => `${f} ${after(f)} ms`).join(", ")})`);
}

// ─── Images rangées : copies simultanées (Q61), fichiers non matriciels (S30), relevé et réparation (Q67), icône
// toxique (S33), lot refusé (Q62) ───
{
  const FILES = { ok1: { contentType: "image/webp", size: 2000 }, ok2: { contentType: "image/webp", size: 2100 }, svg: { contentType: "image/svg+xml", size: 300 },
    heic: { contentType: "image/heic", size: 9000 }, png: { contentType: "image/png", size: 500 } };
  const withFiles = (m) => { const deleted = []; m.ctx.db.system = { get: async (id) => FILES[id] ?? null }; m.ctx.storage = { delete: async (id) => { deleted.push(id); } }; return deleted; };
  // Q61 : la seconde copie d'une miniature déjà rangée est effacée, la première gardée, et son adresse rendue.
  const m = memDb(), deleted = withFiles(m);
  await store.saveMedia.handler(m.ctx, { items: [{ key: "v:7000000000000000001", storageId: "ok1", url: "https://u/1" }] });
  const r = await store.saveMedia.handler(m.ctx, { items: [{ key: "v:7000000000000000001", storageId: "ok2", url: "https://u/2" }] });
  const row = (m.tables.media ?? []).find((x) => x.key === "v:7000000000000000001");
  ok(row?.storageId === "ok1" && deleted.join() === "ok2" && r?.[0]?.url === "https://u/1", `Q61 : copie simultanée, la première gardée, la seconde effacée, l'adresse gardée rendue (rangée ${row?.storageId}, effacés ${deleted.join() || "aucun"}, rendue ${r?.[0]?.url})`);
  // Une copie rangée inutilisable (HEIC, SVG) est remplacée.
  await m.ctx.db.insert("media", { key: "icon:svg", storageId: "svg", url: "https://u/svg", at: 1 });
  await store.saveMedia.handler(m.ctx, { items: [{ key: "icon:svg", storageId: "png", url: "https://u/png" }] });
  ok((m.tables.media ?? []).find((x) => x.key === "icon:svg")?.storageId === "png" && deleted.includes("svg"), "Q61 : une copie rangée inutilisable (SVG) est remplacée, son fichier effacé");
  // S30 : un fichier rangé non matriciel ne se sert jamais (mediaGet, /cover, /avatar).
  const s30 = memDb(); withFiles(s30);
  for (const [key, storageId] of [["icon:x", "svg"], ["v:7000000000000000002", "svg"], ["a:compte", "svg"], ["v:7000000000000000003", "heic"]]) await s30.ctx.db.insert("media", { key, storageId, url: "https://u/" + storageId, at: 1 });
  const g1 = await store.mediaGet.handler(s30.ctx, { key: "icon:x" }), g2 = await store.coverLookup.handler(s30.ctx, { id: "7000000000000000002" });
  const g3 = await store.avatarLookup.handler(s30.ctx, { handle: "compte" }), g4 = await store.mediaGet.handler(s30.ctx, { key: "v:7000000000000000003" });
  ok(g1?.url === null && !g1?.heic && g2?.url === null && g3?.url === null, `S30 : un SVG rangé ne se sert ni par mediaGet, ni par /cover, ni par /avatar (${[g1?.url, g2?.url, g3?.url].join(", ")})`);
  // Q67 : plus de conversion sur place (0 HEIC en prod le 20/11) : un HEIC rangé ne se sert pas, il est recopié.
  ok(g4?.url === null && !("heic" in (g4 ?? {})), `Q67 : un HEIC rangé ne se sert pas et n'est plus converti sur place (${JSON.stringify(g4)})`);
  ok(!/known\.heic|"image\/heic"/.test(fs.readFileSync(path.join(dir, "covers.ts"), "utf8")) && !/media\.heic/.test(fs.readFileSync(path.join(dir, "coverHttp.ts"), "utf8")),
    "Q67 : covers.ensure et /cover n'ont plus de branche HEIC");
  // Q67 / S30 : relevé des images et réparation sur demande.
  const audit = memDb(); withFiles(audit);
  for (const [key, storageId] of [["v:1", "ok1"], ["v:2", "heic"], ["icon:y", "svg"], ["v:3", "perdu"]]) await audit.ctx.db.insert("media", { key, storageId, url: "u", at: 1 });
  ok(typeof store.mediaAudit?.handler === "function", "Q67 : relevé des images rangées présent (mediaAudit)");
  if (store.mediaAudit) {
    const a = await store.mediaAudit.handler(audit.ctx, { cursor: null });
    ok(a.rows === 4 && a.heic === 1 && a.bad === 2 && a.unusable.sort().join() === "icon:y,v:2,v:3", `Q67 : relevé : 4 images, 1 HEIC, 2 non matricielles ou absentes (${JSON.stringify({ rows: a.rows, heic: a.heic, bad: a.bad })})`);
    const t = actionCtx({ mediaAudit: a });
    const rep = await quiet(() => sync.repairMedia.handler(t.ctx, {}));
    ok(rep.dropped === 0 && !t.calls.includes("dropMedia"), "Q67 : repairMedia sans apply ne fait que compter");
    const t2 = actionCtx({ mediaAudit: a });
    const rep2 = await quiet(() => sync.repairMedia.handler(t2.ctx, { apply: true }));
    ok(rep2.dropped === 3 && t2.calls.includes("dropMedia"), "Q67 : repairMedia apply efface les HEIC, SVG et fichiers absents");
  }
  ok(!fs.readdirSync(dir).filter((f) => f.endsWith(".ts")).some((f) => /heicPage|repairHeic\b/.test(fs.readFileSync(path.join(dir, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""))), "Q67 : repairHeic et heicPage (jamais appelées) retirées");
  // S33 : une icône de site tiers est notée « en échec » avant d'être lue ; une icône de l'App Store, non.
  const order = [];
  globalThis.__copyImage = async (_c, key) => { order.push("copie " + key); return null; };
  const c = actionCtx({ takeLease: true });
  const mm = c.ctx.runMutation;
  c.ctx.runMutation = async (r2, a2) => { if (r2.__path.endsWith("markMisses")) order.push("note " + a2.keys.join("+")); return mm(r2, a2); };
  await quiet(() => sync.copyMedia.handler(c.ctx, { items: [{ key: "icon:site", src: "site:exemple.com" }, { key: "icon:store", src: "itunesid:123" }, { key: "icon:art", src: "https://is1-ssl.mzstatic.com/a.png" }] }));
  ok(order[0] === "note icon:site" && order.indexOf("copie icon:site") > 0, `S33 : l'icône d'un site tiers est notée avant d'être lue, pas celles de l'App Store (${order.join(" ; ")})`);
  const models = await load("radarModels");
  const raw = { apps: [{ id: "a1", slug: "theick", name: "The Ick", status: "active", trackedCount: 0, mergedInto: null, createdAt: 0 }], tracked: [], trackedVideos: [], formats: [], signals: [] };
  const needWith = (missing) => [...models.buildBoards(raw, 1_800_000_000_000, () => null, () => null, { missing }).need.keys()];
  ok(needWith(() => false).includes("icon:theick") && !needWith((k) => k === "icon:theick").includes("icon:theick"), "S33 : une icône en échec récent n'est pas redemandée par la synchro");
  // 18/12/2026, une synchro toutes les deux semaines : l'échec est noté par la copie, dans les heures qui suivent un
  // passage (deux semaines d'images : ~36 h de copie). Le passage suivant (14 jours après son départ) le trouve encore
  // récent : la vidéo est cachée, l'image pas redemandée ; celui d'après (28 jours) la redemande. Avec les 8 jours de la
  // synchro hebdomadaire, l'échec n'était plus « récent » à aucun passage.
  {
    const passage = Date.parse("2026-12-17T01:30:00Z"), DAY = 86_400_000;
    for (const copieH of [1, 18, 40]) {
      const misses = new Map([["v:7000000000000000077", passage + copieH * 3_600_000]]);
      const hidden = (at) => sync.missingOf(misses, at)("v:7000000000000000077");
      ok(hidden(passage + 14 * DAY) && !hidden(passage + 28 * DAY),
        `miniature introuvable notée ${copieH} h après un passage : cachée au passage suivant, redemandée à celui d'après (${hidden(passage + 14 * DAY)}, ${hidden(passage + 28 * DAY)})`);
    }
  }
  // Q62 : un lot que saveMedia refuse : fichiers effacés, rien compté « copié », l'échec noté.
  globalThis.__copyImage = async (_c, key) => ({ key, storageId: "f-" + key, url: "https://x/" + key });
  const q = actionCtx({ takeLease: true, saveMedia: () => { throw new Error("conflit"); } });
  const gone = [];
  q.ctx.storage.delete = async (id) => { gone.push(id); };
  const realErr = console.error; let logged = "";
  const res = await quiet(async () => { console.error = (x) => { logged += x; }; try { return await sync.copyMedia.handler(q.ctx, { items: [{ key: "v:7000000000000000005", src: "https://p16.tiktokcdn.com/x.jpg" }] }); } finally { console.error = realErr; } });
  ok(res.copied === 0 && gone.includes("f-v:7000000000000000005"), `Q62 : lot refusé par saveMedia : fichier effacé, rien compté copié (${res.copied} copiées, effacés : ${gone.join() || "aucun"})`);
}

// ─── Préparation : fichiers d'étape (Q55), échéance (Q68), mémoire (Q70) ─────────────────────────────────────────
{
  const realFetch = globalThis.fetch, realNow = Date.now, realMem = process.memoryUsage;
  const exportPage = async () => new Response(JSON.stringify({ rows: [], cursor: "", done: true }), { status: 200, headers: { "content-type": "application/json" } });
  /** La préparation (run) sur un export vide : ce qu'elle range, efface, note et termine. */
  const prep = async ({ storeFails = 0, minutesPerExport = 0, heapMo = 100, mediaMinutes = 0 } = {}) => {
    let clock = 1_800_000_000_000, stored = 0;
    Date.now = () => clock;
    globalThis.fetch = async () => { clock += minutesPerExport * 60_000; return exportPage(); };
    process.memoryUsage = () => ({ rss: (heapMo + 80) * 1e6, heapUsed: heapMo * 1e6, external: 0, arrayBuffers: 0, heapTotal: 0 });
    const mediaPage = () => { clock += mediaMinutes * 60_000; return { items: [], cursor: "", done: true }; };
    const t = actionCtx({ startRun: "run1", staleStages: [], appStorePage: { items: [], cursor: "", done: true }, missPage: { items: [], cursor: "", done: true }, mediaPage });
    t.args = [];
    const mut = t.ctx.runMutation;
    t.ctx.runMutation = async (r, a) => { t.args.push([r.__path.split(".").pop(), a]); return mut(r, a); };
    const deleted = [];
    t.ctx.storage.store = async () => { stored++; if (storeFails && stored === storeFails) throw new Error("stockage indisponible"); return "f" + stored; };
    t.ctx.storage.delete = async (id) => { deleted.push(id); };
    await runPrepared(t);
    Date.now = realNow; globalThis.fetch = realFetch; process.memoryUsage = realMem;
    const stages = t.args.filter(([fn]) => fn === "setStage").map(([, a]) => a.stage);
    const end = t.args.find(([fn]) => fn === "endRun")?.[1];
    return { t, deleted, stages, end, noted: t.args.filter(([fn]) => fn === "stageAdd").flatMap(([, a]) => a.files) };
  };
  const q55 = await prep({ storeFails: 3 });
  ok(q55.deleted.sort().join() === "f1,f2", `Q55 : préparation qui échoue au 3e fichier : les 2 déjà rangés sont effacés (${q55.deleted.join() || "aucun"})`);
  const ok55 = await prep();
  ok(ok55.noted.length >= 5 && ok55.stages.length >= 2 && ok55.stages[0].globals && ok55.stages.at(-1).groups, `Q55 : l'étape est enregistrée avant les fichiers, chacun noté dès qu'il est rangé (${ok55.noted.length} notés, ${ok55.stages.length} enregistrements)`);
  const q68 = await prep({ minutesPerExport: 3 });
  ok(q68.end?.ok === false && /temps/.test(q68.end?.error ?? "") && !q68.stages.some((x) => x.groups && Array.isArray(x.groups) && x.outs && x.globals?.apps?.length), `Q68 : une préparation trop lente échoue proprement avant la coupure (${q68.end ? `${q68.end.ok} ${q68.end.error}` : "pas de fin notée"})`);
  // 17/12/2026 : la préparation d'un bloc a dépassé ses 7 min (export 269 s + clés des images 156 s, 456 s en tout). Ici
  // 2 min par lecture de l'export (apps, comptes, formats, signaux) et 3 min pour les clés des images : 11 min d'un bloc,
  // 6 puis 5 min en deux étapes.
  const q1712 = await prep({ minutesPerExport: 2, mediaMinutes: 3 });
  const suite = q1712.t.scheduled.map(([p, a]) => p.split(".").pop() + (a.i === undefined ? "" : a.i)).join();
  const fin1712 = q1712.stages.at(-1);
  ok(!q1712.end && suite === "runPrep,runGroup0" && fin1712?.globals?.mediaKeys?.length && fin1712.globals.formatCovers?.length && Array.isArray(fin1712.formatPages) && fin1712.groups,
    `17/12 : préparation en deux étapes, chacune sous ses 7 min ; la suite range clés des images et formats, puis lance le 1er groupe (${q1712.end ? q1712.end.error : "pas d'échec"} ; planifié : ${suite || "rien"})`);
  // (L'horloge du banc est commune : une phase y compte aussi le temps de celle menée en même temps.)
  const phases = ["exportComptes", "exportFormats", "lectureEtape", "exportSignaux", "clesImages", "pagesFormats"];
  ok(phases.every((k) => typeof fin1712?.timings?.[k] === "number") && fin1712.timings.clesImages >= 3 * 60_000 && fin1712.timings.exportSignaux >= 2 * 60_000,
    `17/12 : la durée de chaque phase, même menées en même temps (${JSON.stringify(fin1712?.timings ?? {})})`);
  // La suite a sa propre échéance : trop lente, elle échoue proprement, comme la première moitié (Q68).
  const lente = await prep({ mediaMinutes: 8 });
  ok(lente.end?.ok === false && /suite : temps écoulé/.test(lente.end?.error ?? "") && !lente.stages.some((x) => x.globals?.mediaKeys), `17/12 : suite trop lente : passage noté raté, rien de plus rangé dans l'étape (${lente.end ? lente.end.error : "pas de fin notée"})`);
  // Les durées de la préparation restent sur le passage allégé (17/12/2026) : la marge d'un passage réussi se lit.
  let leger = null;
  await store.stageCleaned.handler({ db: { get: async () => ({ stage: fin1712 }), patch: async (_id, x) => { leger = x.stage; } } }, { id: "run1" });
  ok(leger?.timings?.clesImages === fin1712?.timings?.clesImages && leger.groups === fin1712?.groups?.length && !leger.globals, `17/12 : passage allégé : durées de la préparation gardées, fichiers oubliés (${JSON.stringify(leger?.timings ?? null)})`);
  const first = await prep({ heapMo: 300 }), second = await prep({ heapMo: 50 });
  const heapOf = (r) => r.stages.at(-1)?.heapPrep;
  ok(heapOf(first) === 300 && heapOf(second) === 50 && second.stages.at(-1)?.rssPrep === 130, `Q70 : pic de tas remis à zéro à chaque étape, RSS noté (1er ${heapOf(first)}, 2e ${heapOf(second)} Mo, RSS ${second.stages.at(-1)?.rssPrep})`);
  const src = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  ok(/memStopMo/.test(src) && /rssMaxMo/.test(src), "Q70 : le seuil d'arrêt et le pic de RSS sont notés dans syncRuns.counts");
  // Écriture des pages : arrêtée à 6 min, pour laisser 3 min au reste de l'étape avant la coupure de 10 min.
  ok(typeof sync.writePages === "function", "Q68 : writePages éprouvable");
  if (sync.writePages) {
    let clock = 1_800_000_000_000;
    Date.now = () => (clock += 2_000); // 2 s par page
    const boards = new Map(Array.from({ length: 1000 }, (_, i) => [`video:${i}`, { i }]));
    const w = actionCtx({ boardHashes: (a) => a.keys.map(() => null), saveBoards: (a) => a.items.length });
    const start = clock;
    const res = await quiet(() => sync.writePages(w.ctx, boards, new Map(), 1, start));
    const minutes = (clock - start) / 60_000;
    Date.now = realNow;
    ok(res.stopped === "temps écoulé" && minutes <= 6.2, `Q68 : l'écriture des pages s'arrête à 6 min (${minutes.toFixed(1)} min, ${res.written} écrites)`);
  }
}

// ─── Q60 : une langue « inconnue » se recalcule ; Q56 : tables de suivi élaguées ; F30 : stockage relevé ──────────
{
  const now = 1_800_000_000_000, DAY = 86_400_000;
  ok(typeof sync.langKnown === "function", "Q60 : règle de la langue connue éprouvable");
  if (sync.langKnown) {
    const cases = [[["a", "", now - 8 * DAY], false], [["a", "", now - DAY], true], [["a", "fr", now - 90 * DAY], true], [["a", ""], true]];
    const bad = cases.filter(([row, want]) => sync.langKnown(row, now) !== want).map(([row]) => JSON.stringify(row));
    ok(!bad.length, `Q60 : langue inconnue depuis plus de 7 jours → recalculée ; connue, ou inconnue récente → gardée${bad.length ? ` ; faux pour ${bad.join(", ")}` : ""}`);
  }
  ok(typeof store.purgePage?.handler === "function", "Q56 : ménage des tables de suivi présent (purgePage)");
  if (store.purgePage) {
    const m = memDb();
    await m.ctx.db.insert("boardMeta", { key: "video:1", hash: "h" });
    await m.ctx.db.insert("boardMeta", { key: "app:y", hash: "h" });
    for (const [videoId, at] of [["1", now - 30 * DAY], ["2", now - 30 * DAY], ["3", now - DAY], ["6", 0]]) await m.ctx.db.insert("videoAi", { videoId, done: true, tries: 1, at });
    for (const [key, at] of [["v:4", now - 40 * DAY], ["v:5", now - 10 * DAY], ["a:parti", now - 40 * DAY], ["icon:y", now - 40 * DAY]]) await m.ctx.db.insert("mediaMiss", { key, at });
    for (const [startedAt, finishedAt] of [[now - 40 * DAY, now - 40 * DAY], [now - DAY, now - DAY], [now - 40 * DAY, undefined]]) await m.ctx.db.insert("syncRuns", { startedAt, ...(finishedAt ? { finishedAt } : {}) });
    for (const table of ["videoAi", "mediaMiss", "syncRuns"]) await store.purgePage.handler(m.ctx, { table, cursor: null, now });
    const left = (t, f) => (m.tables[t] ?? []).map(f).sort().join();
    ok(left("videoAi", (x) => x.videoId) === "1,3", `Q56 : lectures IA : gardées si la vidéo a sa page ou a été lue il y a moins de 7 jours (reste ${left("videoAi", (x) => x.videoId)})`);
    ok(left("mediaMiss", (x) => x.key) === "icon:y,v:5", `Q56 : échecs de copie : effacés après 30 jours sans page (reste ${left("mediaMiss", (x) => x.key)})`);
    ok((m.tables.syncRuns ?? []).length === 2, `Q56 : passages finis de plus de 30 jours effacés (reste ${(m.tables.syncRuns ?? []).length})`);
    // F30 : relevé du stockage, noté dans le compte rendu du passage.
    const t = actionCtx({ purgePage: { n: 0, dropped: 2, cursor: "", done: true }, mediaFilesPage: { ids: ["m1"], cursor: "", done: true },
      storagePage: { files: [["m1", 2000, "image/webp", Date.now() - 9 * DAY], ["o1", 1000, "image/webp", Date.now() - 9 * DAY], ["o2", 500, "image/webp", Date.now()], ["j1", 300, "application/json", Date.now() - DAY], ["g1", 200, "application/gzip", Date.now() - 2 * DAY]], cursor: "", done: true } });
    t.noted = null;
    const mut = t.ctx.runMutation;
    t.ctx.runMutation = async (r, a) => { if (r.__path.endsWith("noteCounts")) t.noted = a.extra; return mut(r, a); };
    await quiet(() => store.purgeTracking.handler(t.ctx, { runId: "run1" }));
    const st = t.noted?.storage;
    ok(st?.files === 5 && st.images === 3 && st.orphanImages === 1 && st.stageFiles === 2 && st.mediaRows === 1 && t.noted?.purged?.videoAi === 2,
      `F30 : stockage relevé dans syncRuns.counts : fichiers, images, images sans ligne media, fichiers d'étape, en clair ou compressés (${JSON.stringify(st ?? null)})`);
  }
  const g = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  ok(/runAfter\([^)]*internal\.radarStore\.purgeTracking/.test(g.slice(g.indexOf("export const runGlobal"))) && /dropLangs/.test(g), "Q56 : la fin de passage lance le ménage et efface les langues des comptes sortis de l'export");
}

// ─── Q69 : lecture IA, client borné, résultats rangés au fil de l'eau, erreurs passagères sans essai compté ─────────
{
  // Le SDK Anthropic remplacé : options du client relevées, réponses écrites par le test.
  const FAKE = `
class APIError extends Error { constructor(status, m) { super(m ?? "api " + status); this.status = status; } }
class RateLimitError extends APIError { constructor() { super(429, "trop d'appels"); } }
class APIConnectionError extends APIError { constructor() { super(undefined, "réseau"); } }
export default class Anthropic {
  constructor(o) { globalThis.__aiOpts = o; this.messages = { parse: (a) => globalThis.__aiParse(a) }; }
  static APIError = APIError; static RateLimitError = RateLimitError; static APIConnectionError = APIConnectionError;
}
globalThis.__sdk = { APIError, RateLimitError };
export const jsonSchemaOutputFormat = (x) => x;`;
  const out = path.join(tmp, "radarAi-q69.mjs");
  await build({
    entryPoints: [path.join(dir, "radarAi.ts")], bundle: true, platform: "node", format: "esm", target: "node20", outfile: out, logLevel: "error", nodePaths: [path.join(root, "node_modules")],
    plugins: [{ name: "stubs", setup(b) {
      b.onResolve({ filter: /^@anthropic-ai\/sdk/ }, () => ({ path: "sdk", namespace: "sdk" }));
      b.onLoad({ filter: /.*/, namespace: "sdk" }, () => ({ contents: FAKE, loader: "js" }));
      b.onResolve({ filter: /(_generated\/(server|api)|\/imageCopy)$/ }, () => ({ path: "stub", namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: STUB, loader: "js" }));
    } }],
  });
  const ai2 = await import(out);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(new Uint8Array(2000), { status: 200, headers: { "content-type": "image/jpeg" } });
  const ids = Array.from({ length: 30 }, (_, i) => String(7300000000000000000n + BigInt(i)));
  let calls = 0;
  globalThis.__aiParse = async () => {
    const i = calls++;
    if (i % 3 === 0) throw new globalThis.__sdk.RateLimitError();
    if (i % 3 === 1) throw new globalThis.__sdk.APIError(529);
    return { usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: "end_turn", parsed_output: { type: "autre", text: "x" } };
  };
  const t = actionCtx({ takeLease: true, claimVideoAi: ids, coverLookup: { url: "https://img.example/c.jpg", handle: null }, aiLeft: false });
  t.saves = [];
  const mut = t.ctx.runMutation;
  t.ctx.runMutation = async (r, a) => { if (r.__path.endsWith("saveVideoAi")) t.saves.push(a.items); return mut(r, a); };
  await quiet(() => ai2.fillVideos.handler(t.ctx, {}));
  globalThis.fetch = realFetch;
  const items = t.saves.flat();
  const retried = items.filter((x) => x.retry).length, okN = items.filter((x) => x.ok).length;
  ok(globalThis.__aiOpts?.timeout === 60_000 && globalThis.__aiOpts?.maxRetries === 1, `Q69 : client Anthropic à 60 s et une reprise (${JSON.stringify(globalThis.__aiOpts ?? {})})`);
  ok(t.saves.length >= 2 && t.saves.every((b) => b.length <= 25), `Q69 : résultats rangés par paquets de 25 au plus, au fil de l'eau (${t.saves.map((b) => b.length).join(" + ")})`);
  ok(items.length === 30 && retried === 20 && okN === 10, `Q69 : 429 et 529 repris sans essai compté (${retried} reprises, ${okN} lues, ${items.length - retried - okN} essais comptés)`);
}

// ─── F28 : la synchro écrit les adresses signées des miniatures et des photos, et marque la page ──────────────────
{
  process.env.COVER_SECRET = "secret-de-banc";
  const saved = [];
  const w = actionCtx({ boardHashes: (a) => a.keys.map(() => null), saveBoards: (a) => { saved.push(...a.items); return a.items.length; } });
  const page = { id: "7000000000000000001", handle: "auteur", fans: 12, cover: "https://p16.tiktokcdn.com/signee.jpg", videos: [{ id: "7000000000000000002", cover: null }] };
  const stats = { apps: 3, accounts: 9 };
  if (sync.writePages) await quiet(() => sync.writePages(w.ctx, new Map([["video:7000000000000000001", page], ["stats", stats]]), new Map(), 1, Date.now()));
  const v = saved.find((x) => x.key === "video:7000000000000000001")?.data, st = saved.find((x) => x.key === "stats")?.data;
  ok(/^https:\/\/test\.convex\.site\/cover\/7000000000000000001\?v=\d+&s=[0-9a-f]{24}$/.test(v?.cover ?? "") && /\/avatar\/auteur\?v=\d+&s=/.test(v?.avatar ?? "")
    && /\/cover\/7000000000000000002\?/.test(v?.videos?.[0]?.cover ?? "") && typeof v?._signed === "string",
    `F28 : la synchro écrit les adresses signées et marque la page (${v?.cover} ; ${v?._signed})`);
  ok(st && !("_signed" in st) && st.apps === 3, "F28 : une page sans image n'est pas marquée");
  delete process.env.COVER_SECRET;
}

// ─── 21/11 : une étape de la synchro ne lit que les lignes d'état de SES vidéos, comptes et images ─────────────────
// Avant, chaque étape (un groupe d'apps, puis l'étape globale : une dizaine par nuit) relisait en entier carrousels,
// lecture IA, genre, langues et images, pour n'en garder que les lignes de son groupe. Mêmes valeurs, lues par l'index.
{
  const NOW = 1_800_000_000_000, DAY = 86_400_000;
  const m = memDb();
  const add = (t, rows) => { for (const r of rows) m.tables[t] = [...(m.tables[t] ?? []), { _id: `${t}|${(m.tables[t]?.length ?? 0) + 1}`, ...r }]; };
  const autres = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // Le groupe : vidéos g1-g3, comptes ha/hb (acc1-acc3), app « app1 ». Le reste du Radar : 300 lignes par table.
  add("videoSlides", [{ videoId: "g1", slideshow: true, images: 3, tries: 1, at: 1 }, { videoId: "g2", slideshow: null, tries: 0, at: 0 }, ...autres(300, (i) => ({ videoId: `x${i}`, slideshow: false, tries: 1, at: 1 }))]);
  add("videoAi", [{ videoId: "g1", done: true, type: "demo", text: "il ment", tries: 1, at: 1 }, { videoId: "g2", done: false, tries: 0, at: 0 }, ...autres(300, (i) => ({ videoId: `x${i}`, done: true, type: "demo", text: "texte à l'écran ".repeat(4), tries: 1, at: 1 }))]);
  add("accountAi", [{ handle: "ha", done: true, gender: "femme", ids: [], tries: 1, at: 1, v: 2, self: 2, covers: 3 }, { handle: "hb", done: true, gender: "homme", ids: [], tries: 1, at: 1 }, ...autres(300, (i) => ({ handle: `h${i}`, done: true, gender: "femme", ids: ["1", "2"], tries: 1, at: 1, v: 2, self: 1, covers: 3 }))]);
  add("accountLangs", [{ accountId: "acc1", lang: "fr", at: NOW - DAY }, { accountId: "acc2", lang: null, at: NOW - 8 * DAY }, { accountId: "acc3", lang: null, at: NOW - DAY }, ...autres(300, (i) => ({ accountId: `a${i}`, lang: "es", at: NOW - DAY }))]);
  // Images : relevé de la préparation (v:g2 effacée depuis, v:g3 copiée depuis), et la table du moment.
  const urlOf = (k) => `https://x.convex.cloud/api/storage/${k.replace(/\W/g, "")}`;
  const releve = ["icon:app1", "v:g1", "v:g2", "a:ha", "v:z1", ...autres(300, (i) => `v:x${i}`)];
  add("media", ["icon:app1", "v:g1", "a:ha", "v:g3", "v:z1", ...autres(300, (i) => `v:x${i}`)].map((key) => ({ key, storageId: "s", url: urlOf(key), at: 1 })));
  const files = { f1: JSON.stringify(releve.slice(0, 150)), f2: JSON.stringify(releve.slice(150)) };
  const ctx = {
    runQuery: async (r, a) => store[r.__path.split(".").pop()].handler(m.ctx, a),
    storage: { get: async (id) => (files[id] ? new Blob([files[id]]) : null) },
  };
  const videos = new Set(["g1", "g2", "g3"]), handles = new Set(["ha", "hb"]), accounts = new Set(["acc1", "acc2", "acc3"]);
  const media = (k) => k.startsWith("icon:") || (k.startsWith("v:") && videos.has(k.slice(2))) || (k.startsWith("a:") && handles.has(k.slice(2)));
  const realNow = Date.now;
  Date.now = () => NOW;
  for (const k of Object.keys(m.read)) delete m.read[k];
  // `video`, `handle`, `account` : la forme d'avant (prédicats), pour la contre-épreuve sur l'ancien code.
  const st = await sync.loadStore(ctx, {
    videos, handles, accounts, media, mediaKeys: ["f1", "f2"], mediaOwn: ["icon:app1", "v:g1", "v:g2", "v:g3", "a:ha", "a:hb"],
    video: (x) => videos.has(x), handle: (h) => handles.has(h), account: (a) => accounts.has(a),
  });
  Date.now = realNow;
  const own = (t, k, ids) => m.tables[t].filter((r) => ids.has(r[k])).reduce((n, r) => n + JSON.stringify(r).length, 0);
  const ownMedia = m.tables.media.filter((r) => media(r.key)).reduce((n, r) => n + JSON.stringify(r).length, 0);
  const lus = (t) => m.read[t] ?? 0;
  ok(lus("videoSlides") <= own("videoSlides", "videoId", videos) && lus("videoAi") <= own("videoAi", "videoId", videos)
    && lus("accountAi") <= own("accountAi", "handle", handles) && lus("accountLangs") <= own("accountLangs", "accountId", accounts),
    `une étape ne lit que les carrousels, lectures IA, genres et langues de son groupe (${lus("videoSlides")}/${lus("videoAi")}/${lus("accountAi")}/${lus("accountLangs")} o lus)`);
  ok(lus("media") <= ownMedia, `une étape de groupe ne lit que ses images dans la table, l'existence des autres vient du relevé (${lus("media")} o lus, ${ownMedia} pour les siennes)`);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  ok(same([...st.slides], [["g1", 3]]) && same([...st.slideKnown].sort(), ["g1", "g2"]), "carrousels du groupe : photos de g1, g2 connue (pas encore lue)");
  ok(same([...st.ai], [["g1", { type: "demo", text: "il ment" }]]) && same([...st.aiKnown].sort(), ["g1", "g2"]), "lecture IA du groupe : g1 lue, g2 connue");
  ok(same([...st.genders].sort(), [["ha", "femme"], ["hb", "homme"]]) && same([...st.genderKnown], ["ha"]), "genre : lecture sur le contenu connue, ancienne lecture affichée mais à relire");
  ok(same([...st.langs].sort(), [["acc1", "fr"], ["acc3", null]]), "langues : connue, inconnue récente ; inconnue depuis plus de 7 jours à recalculer");
  // 14/12/2026 : une photo de profil (a:ha) n'est jamais écrite dans une page, seule sa présence compte : celle du relevé.
  ok(st.media["icon:app1"] === urlOf("icon:app1") && st.media["v:g1"] === urlOf("v:g1") && st.media["a:ha"] === "·" && st.media["v:g3"] === urlOf("v:g3")
    && !("v:g2" in st.media) && st.media["v:z1"] === "·" && st.media["v:x0"] === "·" && Object.keys(st.media).length === 305,
    "images : celles de l'étape à jour (copiée depuis le relevé : présente ; effacée depuis : absente), les autres présentes sans adresse");
  ok(sync.STORE_IDS_PER_CALL === store.STORE_IDS_MAX && sync.VIDEO_AI_IDS_PER_CALL === store.VIDEO_AI_IDS_MAX, "les paquets de la synchro tiennent sous les plafonds des lectures ciblées");
  // L'étape globale : aucun compte, donc ni genre ni langue à lire.
  for (const k of Object.keys(m.read)) delete m.read[k];
  await sync.loadStore(ctx, { videos, handles: new Set(), accounts: new Set(), media, video: (x) => videos.has(x), handle: () => false, account: () => false });
  ok(!lus("accountAi") && !lus("accountLangs"), `étape globale (aucun compte) : ni genre ni langue lus (${lus("accountAi")}/${lus("accountLangs")} o)`);
}

// ─── 14/12/2026 : une étape ne lit par leur clé que les images dont une page porte l'adresse (A10) ──────────────────
// Chaque groupe relisait toutes ses miniatures et photos de profil (radarStore.mediaFor, 0,13 Gio/jour en prod). Une page
// ne montre d'une miniature que /cover/<id> (signée), d'une photo de profil que /avatar/<pseudo> : seules les icônes
// (et une miniature d'id hors de la forme de /cover) y gardent l'adresse rangée. Le reste : sa présence, lue au relevé.
{
  const m = memDb();
  const V1 = "7000000000000000001", V2 = "7000000000000000002";
  const urlOf = (k) => `https://x.convex.cloud/api/storage/${k.replace(/\W/g, "")}`;
  const releve = ["icon:app1", "icon:partie", `v:${V1}`, "v:ig:ABCDE12", "v:g1", "a:ha", ...Array.from({ length: 50 }, (_, i) => `v:${7100000000000000000n + BigInt(i)}`)];
  // icon:partie : au relevé, effacée depuis (fillAppStores) ; v:V2 : copiée depuis (première vue de /cover).
  m.tables.media = [...releve.filter((k) => k !== "icon:partie"), `v:${V2}`].map((key) => ({ _id: `media|${key}`, key, storageId: "s", url: urlOf(key), at: 1 }));
  const files = { f1: JSON.stringify(releve) };
  const ctx = { runQuery: async (r, a) => store[r.__path.split(".").pop()].handler(m.ctx, a), storage: { get: async (id) => (files[id] ? new Blob([files[id]]) : null) } };
  const videos = new Set([V1, V2, "ig:ABCDE12", "g1"]);
  const st = await sync.loadStore(ctx, {
    videos, handles: new Set(["ha"]), accounts: new Set(), media: (k) => k.startsWith("icon:") || (k.startsWith("v:") && videos.has(k.slice(2))) || k === "a:ha",
    mediaKeys: ["f1"], mediaOwn: ["icon:app1", `v:${V1}`, `v:${V2}`, "v:ig:ABCDE12", "v:g1", "a:ha", "a:hb"],
  });
  const lues = m.tables.media.filter((r) => r.key === "icon:app1" || r.key === "v:g1").reduce((n, r) => n + JSON.stringify(r).length, 0);
  ok((m.read.media ?? 0) === lues, `A10 : seules l'icône et la miniature d'id hors /cover sont lues dans la table des images (${m.read.media ?? 0} o lus, ${lues} pour elles)`);
  ok(st.media["icon:app1"] === urlOf("icon:app1") && !("icon:partie" in st.media) && st.media["v:g1"] === urlOf("v:g1")
    && st.media[`v:${V1}`] === "·" && st.media["v:ig:ABCDE12"] === "·" && st.media["a:ha"] === "·" && !(`v:${V2}` in st.media) && !("a:hb" in st.media),
    "A10 : icônes à jour (effacée depuis : absente), miniatures /cover et photos présentes sans adresse, d'après le relevé");
  // Les pages : celles d'un export inventé, construites avec toutes les adresses rangées ou avec celles-là seulement,
  // signées (COVER_SECRET de test) comme la synchro les range : identiques. Sans signature, elles différeraient.
  const fx = await import("./radar-fixture.mjs");
  const models = await load("radarModels"), sign = await load("coverSign");
  const raw = fx.fixtureRaw();
  const media = (only) => new Proxy({}, { get: (_t, k) => (typeof k !== "string" ? undefined : !only || sync.mediaUrlShown(k) ? urlOf(k) : "·") });
  const pages = (only) => boardsOfAll(fx, models, raw, media(only));
  const before = process.env.COVER_SECRET;
  process.env.COVER_SECRET = "banc-de-test";
  const signe = (docs) => JSON.stringify([...docs].map(([k, d]) => [k, sign.signedPage(d, fx.SITE)]));
  const [tout, seules] = [pages(false), pages(true)];
  const memes = signe(tout) === signe(seules), brut = JSON.stringify([...tout]) !== JSON.stringify([...seules]);
  if (before === undefined) delete process.env.COVER_SECRET; else process.env.COVER_SECRET = before;
  ok(memes && brut && tout.size > 100, `A10 : pages signées identiques avec ou sans l'adresse des miniatures et des photos (${tout.size} pages ; non signées : ${brut ? "différentes" : "identiques"})`);
}

// ─── Radar déménagé (20/11) : avec RADAR_LOCAL=1, la synchro lit ses propres tables, plus l'export HTTP de Jarvia ──────
{
  const realFetch = globalThis.fetch;
  let exportCalls = 0;
  globalThis.fetch = async (url) => { if (String(url).includes("/swarm/export")) exportCalls++; return new Response(JSON.stringify({ rows: [], cursor: "", done: true }), { status: 200 }); };
  const read = async (local) => {
    if (local) process.env.RADAR_LOCAL = "1"; else delete process.env.RADAR_LOCAL;
    exportCalls = 0;
    const pages = [];
    const t = actionCtx({ startRun: "run1", staleStages: [], appStorePage: { items: [], cursor: "", done: true }, missPage: { items: [], cursor: "", done: true }, mediaPage: { items: [], cursor: "", done: true }, page: (a) => { pages.push(a.table + (a.apps ? `[${a.apps.join("|")}]` : "")); return { rows: a.table === "apps" ? [{ id: "a1", slug: "une", name: "Une", status: "active" }] : [], cursor: "", done: true }; } });
    await runPrepared(t);
    return { exportCalls, pages };
  };
  const local = await read(true), remote = await read(false);
  ok(local.exportCalls === 0 && local.pages[0] === "apps" && [...local.pages].sort().join() === "apps,formats,signals,tracked[a1]",
    `Radar local : la préparation lit les 4 tables sur place, les apps d'abord, les comptes par apps, aucun appel à l'export de Jarvia (${local.pages.join() || "rien"} ; ${local.exportCalls} appels HTTP)`);
  ok(remote.exportCalls === 4 && remote.pages.length === 0, `Sans RADAR_LOCAL : l'export de Jarvia, comme avant (${remote.exportCalls} appels HTTP)`);
  delete process.env.RADAR_LOCAL;
  globalThis.fetch = realFetch;
}

// ─── 01/12 : les fiches App Store cherchées à part, plus pendant la préparation ──────────────────────────────────────
// Le 30/11 et le 01/12, la préparation (3 minutes de recherche de fiches pour ~1 000 apps neuves, plus un export deux
// fois plus gros) dépassait STEP_DEADLINE_MS : « préparation : temps écoulé (fichiers d'étape) », Kopycat figé.
{
  process.env.RADAR_LOCAL = "1";
  const app = { id: "a1", slug: "appneuve", name: "App Neuve", status: "active", source: "manual", rivalOf: [] };
  const answers = { startRun: "run1", staleStages: [], appStorePage: { items: [], cursor: "", done: true }, missPage: { items: [], cursor: "", done: true }, page: (a) => ({ rows: a.table === "apps" ? [app] : [], cursor: "", done: true }) };
  const stages = [];
  const prep = actionCtx({ ...answers, mediaPage: { items: [["k1", "u1"]], cursor: "", done: true }, setStage: (a) => { stages.push(a.stage); return null; } });
  await runPrepared(prep);
  // Ce que la préparation range dans syncRuns : des noms de champ Convex (ASCII seulement ; le 01/12, « clés des
  // images » dans les temps de la préparation a fait tomber la synchro en prod, la base de test ne le voyait pas).
  const badKeys = [];
  const walk = (x, at) => { if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { if (!Array.isArray(x) && !/^[\x21-\x7E]+$/.test(k)) badKeys.push(`${at}.${k}`); walk(v, `${at}.${k}`); } };
  for (const st of stages) walk(st, "stage");
  const last = stages[stages.length - 1] ?? {};
  ok(stages.length >= 2 && last.timings && Object.keys(last.timings).length >= 6 && badKeys.length === 0,
    `étape rangée avec la durée de chaque phase, noms de champ ASCII (${stages.length} enregistrements, ${Object.keys(last.timings ?? {}).join(", ") || "aucune durée"}${badKeys.length ? ` ; refusés par Convex : ${badKeys.join(", ")}` : ""})`);
  // 02/12/2026 : l'étape est enregistrée avant l'export (les signaux y sont rangés pendant leur lecture, chaque fichier
  // noté : une coupure les laisse au ménage), et les signaux sont dans ses fichiers.
  const firstStage = prep.calls.indexOf("setStage"), firstPage = prep.calls.indexOf("page");
  ok(firstStage >= 0 && firstStage < firstPage && last.globals?.signals?.length === 1 && last.sizes?.signals === 0,
    `étape enregistrée avant l'export, signaux rangés dans ses fichiers (setStage n° ${firstStage}, 1re lecture n° ${firstPage}, ${last.globals?.signals?.length} fichier de signaux)`);
  // 02/12/2026 : les formats qui ont leur page, choisis une fois pour tous les groupes (ici, sans format : liste vide).
  ok(Array.isArray(last.formatPages) && prep.calls.includes("missPage"), `la préparation range les formats qui ont leur page, après lecture des images introuvables (${JSON.stringify(last.formatPages)})`);
  // 08/12/2026 : et ceux de l'étape globale, avec les miniatures de tous les formats montrables (citées à la fin du passage).
  ok(Array.isArray(last.globalFormats) && Array.isArray(last.globals?.formatCovers) && last.globals.formatCovers.length === 1,
    `la préparation range les formats de l'étape globale et les miniatures des formats montrables (${JSON.stringify(last.globalFormats)}, ${last.globals?.formatCovers?.length} fichier)`);
  ok(prep.calls.includes("page") && !prep.calls.includes("saveAppStore"), `la préparation lit les fiches rangées et n'en cherche plus aucune (${prep.calls.filter((c) => c === "saveAppStore").length} enregistrement)`);
  const fill = actionCtx(answers);
  const r = await quiet(() => sync.fillAppStores.handler(fill.ctx, {}));
  ok(fill.calls.includes("saveAppStore") && r.looked === 1 && !relaunched(fill.scheduled), `la recherche des fiches à part : l'app neuve cherchée et notée, sans relancer la synchro (${JSON.stringify(r)})`);
  delete process.env.RADAR_LOCAL;
}

// ─── 01/12 : la préparation plus rapide (comptes lus par apps en parallèle), fichiers d'étape écrits un à un (mémoire) ─
{
  const tick = () => new Promise((r) => setTimeout(r, 2));
  // 650 apps : 7 paquets (plus que les 4 lecteurs) ; les comptes de l'app n créés à la date 1000 − n (l'ordre de la table
  // est l'inverse des apps).
  const apps = Array.from({ length: 650 }, (_, i) => `app${i}`);
  let inFlight = 0, maxInFlight = 0;
  const asked = [];
  const src = async (table, _cursor, only) => {
    asked.push([table, only?.length ?? 0]);
    inFlight++; maxInFlight = Math.max(maxInFlight, inFlight); await tick(); inFlight--;
    return { rows: (only ?? []).map((id) => ({ id: `t-${id}`, handle: `h-${id}`, appId: id, status: "active", at: 1000 - Number(id.slice(3)) })), cursor: "", done: true };
  };
  const got = await sync.fetchTrackedByApps(src, { intern: (x) => x, now: 0 }, apps);
  ok(asked.length === 7 && asked.every(([t, n]) => t === "tracked" && n <= 100) && maxInFlight > 1 && maxInFlight <= 4,
    `comptes lus par paquets de 100 apps au plus, 4 à la fois au plus (${asked.length} lectures, ${maxInFlight} en même temps)`);
  ok(got.map((r) => r.appId).join() === [...apps].reverse().join() && got.every((r) => !("at" in r)),
    "comptes remis dans l'ordre de la table (date de création), la date retirée");
  let refused = "";
  try { await sync.fetchTrackedByApps(async () => ({ rows: [{ id: "t", handle: "h", appId: "app0" }], cursor: "", done: true }), { intern: (x) => x, now: 0 }, ["app0"]); } catch (e) { refused = String(e); }
  ok(refused.includes("date de création absente"), "un export sans date de création est refusé (l'ordre ne se devinerait pas)");

  // Fichiers d'étape : un à la fois (chaque fichier en cours tient son texte et sa copie en mémoire : préparation du 01/12
  // à 509 Mo sur 512 avec 4 à la fois), rendus dans l'ordre des lignes ; une note à la fois.
  let notesInFlight = 0, notesMax = 0, writing = 0, writingMax = 0;
  const noted = [];
  const ctx = { storage: { store: async (blob) => { writing++; writingMax = Math.max(writingMax, writing); const first = (await sync.storedJson(blob))[0]; await new Promise((r) => setTimeout(r, 10 - (first % 10))); writing--; return `f${first}`; } } };
  const rows = Array.from({ length: 95 }, (_, i) => i);
  const ids = await sync.stageWrite(ctx, rows, 10, async (id) => { notesInFlight++; notesMax = Math.max(notesMax, notesInFlight); await tick(); noted.push(id); notesInFlight--; });
  ok(ids.join() === Array.from({ length: 10 }, (_, i) => `f${i * 10}`).join() && writingMax === 1,
    `fichiers d'étape écrits un à un (${writingMax} à la fois), rendus dans l'ordre des lignes`);
  ok(noted.length === 10 && new Set(noted).size === 10 && notesMax === 1, `chaque fichier noté une fois, une note à la fois (${noted.length} notes, ${notesMax} en même temps)`);
  const empty = await sync.stageWrite(ctx, [], 10);
  ok(empty.length === 1, "une liste vide fait quand même un fichier");
}

// ─── 02/12 : l'écriture des pages ne passe le ramasse-miettes que si le tas a grossi de GC_GROWTH (writePages) ──────
// Après chaque envoi (#87), les groupes mettaient 1 à 1,5 min de plus à écrire ; jamais (avant #87), l'étape globale,
// qui n'écrit que ~150 pages dont plusieurs de plus d'1 Mo, montait de 80 Mo.
{
  const realST = globalThis.setTimeout;
  globalThis.setTimeout = (f, ms, ...a) => realST(f, 0, ...a); // la cadence d'écriture (3 Mo/s) : immédiate ici
  try {
    const w = actionCtx({ boardHashes: (a) => a.keys.map(() => null), saveBoards: (a) => a.items.length });
    // Des pages qui ne se coupent pas (une page vidéo part en deux documents depuis le 14/12/2026, convex/videoLive.ts).
    const petites = new Map(Array.from({ length: 4000 }, (_, i) => [`creator:${i}`, { i, t: "x".repeat(300) }]));
    const a = await quiet(() => sync.writePages(w.ctx, petites, new Map(), 1, Date.now()));
    const grosse = (i) => ({ rows: Array.from({ length: 7000 }, (_, j) => ({ i, j, t: "y".repeat(1300) })) }); // ~9 Mo
    const grosses = new Map(Array.from({ length: 8 }, (_, i) => [`apps:${i}`, grosse(i)]));
    const b = await quiet(() => sync.writePages(w.ctx, grosses, new Map(), 1, Date.now()));
    ok(a.written === 4000 && a.gcs <= 1 && b.written === 8 && b.gcs >= 1,
      `ramasse-miettes à l'écriture seulement quand le tas grossit (${a.gcs} pour 4 000 petites pages en 10 envois, ${b.gcs} pour 8 pages de 9 Mo)`);
  } finally { globalThis.setTimeout = realST; }
}

// ─── 02/12 : les signaux rangés au fil de leur lecture (fetchTableToStage) : mêmes fichiers que stageWrite ──────────
{
  const filesOf = async (n, pageSizes, per) => {
    const files = [];
    const ctx = { storage: { store: async (blob) => { files.push(JSON.stringify(await sync.storedJson(blob))); return `f${files.length}`; } } };
    const rows = Array.from({ length: n }, (_, i) => ({ videoId: `v${i}`, views: i }));
    let at = 0, p = 0;
    const src = async (table) => {
      const size = pageSizes[p++ % pageSizes.length];
      const page = rows.slice(at, at + size);
      at += page.length;
      return { rows: page, cursor: String(at), done: at >= rows.length, table };
    };
    const ids = [];
    const count = await sync.fetchTableToStage(ctx, src, "signals", { intern: (x) => x, now: 0 }, per, async () => {}, ids);
    const whole = [];
    const ref = { storage: { store: async (blob) => { whole.push(JSON.stringify(await sync.storedJson(blob))); return `r${whole.length}`; } } };
    await sync.stageWrite(ref, rows, per);
    return { same: files.length === whole.length && files.every((f, i) => f === whole[i]), count, ids: ids.length, files: files.length, whole: whole.length };
  };
  const cas = [await filesOf(4321, [500, 1000, 37], 2000), await filesOf(4000, [1000], 2000), await filesOf(0, [1000], 2000), await filesOf(7, [3], 2000)];
  ok(cas.every((c) => c.same && c.ids === c.files), `signaux rangés pendant la lecture : mêmes fichiers, dans le même ordre, que la table entière rangée d'un coup (${cas.map((c) => `${c.count} lignes → ${c.files}/${c.whole}`).join(" ; ")})`);
}

// ─── 02/12 : une étape coupée a STEP_RETRIES reprises, même sans page écrite (chacune part dans un processus neuf) ─────
{
  const step = async (n, written) => {
    const t = actionCtx({ stepRetry: n });
    let again = 0, error = "";
    try { await quiet(() => sync.retryStep(t.ctx, "run1", "groupe 11", { written, stopped: "mémoire pleine", left: 4738 - written }, async () => { again++; }, 475)); } catch (e) { error = String(e); }
    return { again, error };
  };
  const premier = await step(1, 0), second = await step(2, 0), troisieme = await step(3, 0), bout = await step(4, 0), avance = await step(2, 500);
  ok(premier.again === 1 && second.again === 1 && troisieme.again === 1 && !second.error, "rien écrit : reprises jusqu'à STEP_RETRIES (nuit du 02/12 : abandon dès la 2e)");
  ok(bout.again === 0 && bout.error.includes("abandon") && bout.error.includes("475 Mo au départ"), `au-delà de STEP_RETRIES : abandon, la mémoire au départ dans le message (${bout.error.slice(7, 110)})`);
  ok(avance.again === 1 && !avance.error, "des pages écrites : reprise");
}

// ─── 02/12 : ramasse-miettes des fichiers d'étape seulement quand les copies en attente pèsent ─────────────────────
ok(!sync.buffersHeavy({ arrayBuffers: 5e6, external: 10e6 }) && sync.buffersHeavy({ arrayBuffers: 57e6, external: 9e6 }),
  "fichiers d'étape : ramasse-miettes à 66 Mo de copies en attente (préparation du 01/12), pas à 15 Mo (il doublait la préparation)");

// ─── 02/12 : une étape ne travaille pas dans un processus usé (leaveUsedProcess) ─────────────────────────────────────
{
  const Mo = 1024 * 1024;
  const cles = [];
  const essai = async (rss, n = 1, memStop = 480 * Mo) => {
    const t = actionCtx({ stepRetry: (args) => { cles.push(args.step); return n; } });
    const waits = [], order = [];
    const left = await quiet(() => sync.leaveUsedProcess(t.ctx, "run1", "groupe 11", rss, async (ms) => { waits.push(ms); order.push("relance"); }, memStop, async (ms) => { order.push("tenu " + ms); }));
    return { left, waits, order, counted: t.calls.includes("stepRetry") };
  };
  const neuf = await essai(140), use = await essai(475), use8 = await essai(475, 8), epuise = await essai(475, 9), dev = await essai(475, 1, Infinity);
  ok(!neuf.left && !neuf.counted && !neuf.waits.length, "processus neuf (140 Mo au départ) : l'étape travaille, rien n'est compté");
  ok(use.left && use.counted && use.waits.join() === "0" && use.order.join() === "relance,tenu 20000",
    `processus usé (475 Mo au départ) : relancée tout de suite, puis ce processus tenu 20 s pour qu'elle parte ailleurs (${use.order.join(" → ")})`);
  ok(use8.left && !epuise.left && !epuise.waits.length, "8 replanifications au plus, ensuite elle travaille quand même");
  ok(!dev.left && !dev.counted, "sans seuil de mémoire (le dev) : rien à surveiller");
  // L'étape globale veut un processus plus frais (02/12 : partie de 283 Mo, elle a culminé à 494 pour un arrêt à 503).
  const seuil = async (rss, usedMb) => {
    const t = actionCtx({ stepRetry: 1 });
    return quiet(() => sync.leaveUsedProcess(t.ctx, "run1", "global", rss, async () => {}, 480 * Mo, async () => {}, usedMb));
  };
  const srcG = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  ok((await seuil(283, sync.GLOBAL_USED_RSS_MB)) && !(await seuil(283)) && !(await seuil(150, sync.GLOBAL_USED_RSS_MB))
    && /leaveUsedProcess\(ctx, id, "global",[^\n]*GLOBAL_USED_RSS_MB, GLOBAL_USED_WAITS\)\) return;/.test(srcG),
    `étape globale : relancée ailleurs dès ${sync.GLOBAL_USED_RSS_MB} Mo au départ (283 Mo : relancée ; un groupe à 283 Mo travaille)`);
  // 08/12 : l'étape globale ne travaille jamais dans un processus usé (07/12, 17 h 17 : 8 relances sans processus neuf, elle
  // a travaillé quand même, Convex l'a tuée à 19 h 07 et le passage est resté mort). Au-delà des 8 relances immédiates,
  // elle repart dans 10 min, GLOBAL_USED_WAITS fois au plus, puis le passage est abandonné proprement.
  const patiente = async (n) => {
    const t = actionCtx({ stepRetry: n });
    const waits = [], held = [];
    let error = "";
    const left = await quiet(async () => { try { return await sync.leaveUsedProcess(t.ctx, "run1", "global", 475, async (ms) => { waits.push(ms); }, 480 * Mo, async (ms) => { held.push(ms); }, sync.GLOBAL_USED_RSS_MB, sync.GLOBAL_USED_WAITS); } catch (e) { error = String(e); return null; } });
    return { left, waits, held, error };
  };
  const p8 = await patiente(8), p9 = await patiente(9), pDerniere = await patiente(8 + sync.GLOBAL_USED_WAITS), pTrop = await patiente(9 + sync.GLOBAL_USED_WAITS);
  ok(p8.left && p8.waits.join() === "0" && p8.held.join() === "20000", "étape globale : 8 relances immédiates, ce processus tenu 20 s, comme les autres étapes");
  ok(p9.left && p9.waits.join() === String(sync.USED_WAIT_MS) && !p9.held.length && pDerniere.left && pDerniere.waits.join() === String(sync.USED_WAIT_MS),
    `étape globale : au-delà, elle ne travaille pas dans le processus usé, elle repart dans ${sync.USED_WAIT_MS / 60_000} min (${sync.GLOBAL_USED_WAITS} fois au plus)`);
  ok(pTrop.left === null && /abandon/.test(pTrop.error) && !pTrop.waits.length, `étape globale : sans processus neuf après l'attente, le passage est abandonné (${pTrop.error.slice(7, 130)})`);
  ok(sync.USED_WAIT_MS < 12 * 60_000, "l'attente reste sous les 12 min de radarStore.runAlive : chaque départ rafraîchit le passage, il n'est pas cru mort");
  // Les noms d'étape deviennent des champs de stage.retries : Convex n'y accepte que l'ASCII (passage de contrôle du
  // 02/12 tombé sur « groupe 1 (processus usé) »). Toutes les clés passées à stepRetry, ici et dans le code.
  const src0 = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  const litterales = [...src0.matchAll(/stepRetry, \{ id, step: ([`"])([^`"]*)\1/g)].map((m) => m[2]);
  const nonAscii = [...cles, ...litterales].filter((k) => !/^[\x20-\x7e]*$/.test(k));
  ok(cles.length > 0 && litterales.length >= 1 && !nonAscii.length, `clés de reprise en ASCII (${[...new Set([...cles, ...litterales])].join(" | ")})${nonAscii.length ? " ; refusées par Convex : " + nonAscii.join(", ") : ""}`);
  const src = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  const etapes = ["export const runPrep", "export const runGroup", "export const runGroupRest", "export const runGlobal", "export const runPages", "export const runFinish"].map((k) => { const i = src.indexOf(k); return i < 0 ? "" : src.slice(i, i + 1600); });
  ok(etapes.every((e) => /leaveUsedProcess\(ctx, id,/.test(e) && /\)\) return;/.test(e)), "les six étapes (suite de la préparation, groupes, suite d'un groupe, globale, pages, fin) se replanifient au départ dans un processus usé");
}

// ─── 02/12 : une erreur passagère de Convex ne fait plus tomber le passage (retryTransient) ─────────────────────────
// Le passage de contrôle du 02/12 est tombé à son 23e et dernier groupe sur un 502 de Cloudflare à la lecture d'un
// fichier d'étape (« Transient error while running storage get url ») : tout était à refaire.
{
  const message = "Transient error while running storage get url: <!DOCTYPE html> Error code 502 The web server reported a bad gateway error.";
  ok(sync.isTransient(new Error(message)) && !sync.isTransient(new Error("étape : fichier rangé introuvable")) && !sync.isTransient("groupe 11 : mémoire pleine, abandon"),
    "erreur passagère reconnue (le 502 du 02/12), pas les autres");
  const groupe = async (n) => {
    const t = actionCtx({ stepRetry: n, getStage: { now: 1, groups: [["a1"]], fetch: [["a1"]], outs: [null], sizes: {}, globals: { apps: ["f1"], tracked: ["f2"], formats: ["f3"], signals: ["f4"], stores: ["f5"] } } });
    t.ctx.storage.get = async () => { throw new Error(message); };
    let error = "";
    await quiet(async () => { try { await sync.runGroup.handler(t.ctx, { id: "run1", i: 0 }); } catch (e) { error = String(e); } });
    return { error, ended: t.calls.includes("endRun"), again: t.scheduled.filter(([p, a]) => p === "radarSync.runGroup" && a.i === 0).length };
  };
  const une = await groupe(1), bout = await groupe(4);
  ok(!une.error && !une.ended && une.again === 1, `groupe : erreur passagère, repris, passage pas clos (${une.error.slice(0, 60) || "pas d'erreur"})`);
  ok(bout.error.includes("Transient") && bout.ended && bout.again === 0, "au-delà de STEP_RETRIES : le passage est noté raté");
  // L'erreur a pu tomber une fois l'étape notée : la reprise ne refait rien et ne relance pas la suite (jamais deux suites).
  const fait = actionCtx({ getStage: { now: 1, groups: [["a1"]], outs: ["o1"], globals: {} } });
  const glob = actionCtx({ getStage: { now: 1, outs: [], globalTail: "gt", globals: {} } });
  const pag = actionCtx({ getStage: { now: 1, outs: [], pagesTail: "pt", globals: {} } });
  for (const [h, x, a] of [[sync.runGroup, fait, { id: "run1", i: 0 }], [sync.runGlobal, glob, { id: "run1" }], [sync.runPages, pag, { id: "run1" }]])
    await quiet(async () => { try { await h.handler(x.ctx, a); } catch { /* refaite : elle échoue plus loin, vu ci-dessous */ } });
  ok([fait, glob, pag].every((x) => !x.scheduled.length && !x.calls.includes("beat")), "une étape déjà notée (groupe, globale, pages) ne refait rien");
  const suite = actionCtx({ getStage: { now: 1, groups: [["a1"]], outs: [null], globals: { mediaKeys: ["m1"] } } });
  if (sync.runPrep) await quiet(async () => { try { await sync.runPrep.handler(suite.ctx, { id: "run1" }); } catch { /* vu ci-dessous */ } });
  ok(typeof sync.runPrep?.handler === "function" && !suite.scheduled.length && !suite.calls.includes("beat"), "suite de la préparation déjà notée : elle ne refait rien et ne relance pas le 1er groupe");
  const src = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  const bornes = ["export const runPrep", "export const runGroup", "export const runGroupRest", "export const runGlobal", "export const runPages", "export const runFinish"];
  const etapes = bornes.map((k) => { const i = src.indexOf(k); return i < 0 ? "" : src.slice(i, src.indexOf("\nexport ", i + k.length)); });
  ok(etapes.every((e) => /retryTransient\(ctx, id, [^\n]*\)\) return;\n\s*await failRun\(ctx, id, e, st\);/.test(e)), "les six étapes reprennent sur erreur passagère avant de noter le passage raté");
}

// ─── 17/12/2026 : un groupe coupé range ses pages qui restent, sa suite (runGroupRest) les écrit sans le relire ──────
// Le passage hebdomadaire du 17/12 a vu chacun de ses groupes coupé à WRITE_DEADLINE_MS, puis repris en entier : export
// et fichiers de la préparation relus, lectures presque doublées. Passé 6 min, un groupe finit de calculer et de comparer
// ses pages, range celles qui changent, et sa suite les écrit : exactement ce que le groupe aurait envoyé à saveBoards.
{
  const { convexToJson } = await import("convex/values");
  const realNow = Date.now, realST = globalThis.setTimeout;
  const MIN = 60_000, T0 = 1_800_000_000_000;
  let clock = T0;
  Date.now = () => clock;
  globalThis.setTimeout = (f, ms, ...a) => realST(f, 0, ...a); // la cadence d'écriture (3 Mo/s) : immédiate ici
  try {
    ok(typeof sync.writeRest === "function" && typeof sync.runGroupRest?.handler === "function" && sync.SPILL_FILE_BYTES > 0, "17/12 : suite d'un groupe éprouvable (writeRest, runGroupRest)");
    // Des pages vidéo (deux documents ; la partie stable, lourde, ferme souvent un fichier), des fiches, une page en
    // morceaux (texte), et des valeurs que JSON ne garde pas (NaN, -0, Infinity, champs undefined) : rangées pour la
    // suite, elles repartent telles que Convex les aurait reçues.
    const pages = () => new Map(Array.from({ length: 1500 }, (_, i) => i % 3 === 0
      ? [`video:v${i}`, { id: `v${i}`, caption: "c".repeat(30_000 + (i % 7) * 400), views: i * 10, likes: i % 5 === 0 ? NaN : i, x: i % 11 === 0 ? -0 : 1.5, playlist: [`v${i + 3}`], updatedAt: 1 }]
      : i === 700 ? ["apps:big", { rows: Array.from({ length: 900 }, (_, j) => ({ j, t: "z".repeat(800) })) }]
      : [`creator:c${i}`, { handle: `c${i}`, bio: "b".repeat(4000 + (i % 5) * 300), max: i % 13 === 0 ? Infinity : i, gone: undefined, n: { a: undefined, b: [1, 2] } }]));
    // Les empreintes rangées : un document sur cinq n'a pas changé (ni envoyé, ni rangé pour la suite), parties stables
    // et vivantes mêlées.
    const hashes = {};
    const first = actionCtx({ boardHashes: (a) => a.keys.map(() => null), saveBoards: (a) => { for (const x of a.items) hashes[x.key] = x.hash; return a.items.length; } });
    await quiet(() => sync.writePages(first.ctx, pages(), new Map(), 1, T0));
    const same = new Set(Object.keys(hashes).filter((_k, j) => j % 5 === 1));
    const old = (a) => a.keys.map((k) => (same.has(k) ? hashes[k] : null));
    const writer = (onHashes, onSave) => {
      const saves = [], files = new Map();
      const t = actionCtx({ boardHashes: (a) => { onHashes?.(); return old(a); }, saveBoards: (a) => { saves.push(a.items); onSave?.(saves.length); return a.items.length; } });
      t.ctx.storage.store = async (b) => { const f = `f${files.size}`; files.set(f, b); return f; };
      t.ctx.storage.get = async (f) => files.get(f) ?? null;
      return { t, saves, files };
    };
    // Ce que reçoit Convex (convexToJson, comme runMutation) : clé → texte ; et le nombre de documents envoyés.
    const wire = (saves) => ({ docs: new Map(saves.flat().map((x) => [x.key, JSON.stringify(convexToJson(x))])), n: saves.flat().length });
    // Le groupe sans coupure : la référence.
    clock = T0;
    const ref = writer();
    const r = await quiet(() => sync.writePages(ref.t.ctx, pages(), new Map(), 1, T0));
    // Le même, coupé à 6 min 30 après deux lots : la suite de ses pages est rangée.
    clock = T0;
    let lots = 0;
    const cut = writer(() => { if (++lots === 2) clock = T0 + 6.5 * MIN; });
    const files = [];
    const spill = async (rows) => { files.push([await cut.t.ctx.storage.store(sync.packJson(rows)), rows]); };
    const s = await quiet(() => sync.writePages(cut.t.ctx, pages(), new Map(), 1, T0, spill));
    const writtenFirst = cut.saves.length;
    ok(!s.stopped && s.written > 0 && s.spilled > 0 && files.length >= 3 && s.written + s.spilled === r.written && s.keys.join() === r.keys.join(),
      `17/12 : passé 6 min, le groupe finit ses pages au lieu de s'arrêter : ${s.written} écrites, ${s.spilled} rangées en ${files.length} fichiers, toutes ses clés gardées (${s.stopped || "pas d'arrêt"})`);
    const bytesOf = (rows) => rows.reduce((n, x) => n + x[1], 0);
    const lastUnit = (rows) => bytesOf(rows.filter((x) => x[0] === rows.at(-1)[0]));
    ok(files.every(([, rows], j) => (j === files.length - 1 || bytesOf(rows) >= sync.SPILL_FILE_BYTES) && bytesOf(rows) - lastUnit(rows) < sync.SPILL_FILE_BYTES),
      `17/12 : fichiers de la suite d'environ ${sync.SPILL_FILE_BYTES / 1e6} Mo de pages, fermés à la première page qui les dépasse (${files.map(([, rows]) => (bytesOf(rows) / 1e6).toFixed(2)).join(" ; ")} Mo)`);
    const splitAt = files.slice(1).filter(([, rows], j) => rows[0][0] === files[j][1].at(-1)[0]).length;
    ok(!splitAt, `17/12 : jamais les deux documents d'une page vidéo dans deux fichiers de la suite (${splitAt} coupée${splitAt > 1 ? "s" : ""})`);
    // La suite : les fichiers relus, écrits tels quels.
    clock = T0;
    const w = await quiet(() => sync.writeRest(cut.t.ctx, files.map(([f]) => f), s.spilled, 1, T0, false));
    const a = wire(ref.saves), b = wire(cut.saves);
    const diff = [...a.docs].filter(([k, x]) => b.docs.get(k) !== x).map(([k]) => k);
    ok(!w.stopped && w.left === 0 && w.files === files.length && w.written === s.spilled && b.n === a.n && b.docs.size === a.docs.size && !diff.length,
      `17/12 : groupe coupé + sa suite = le groupe sans coupure : mêmes documents envoyés une fois chacun, octet pour octet tels que Convex les reçoit (${b.n}/${a.n} documents, ${diff.length} différent${diff.length > 1 ? "s" : ""}${diff.length ? " : " + diff.slice(0, 3).join(", ") : ""})`);
    const callOf = new Map();
    cut.saves.forEach((items, c) => { for (const x of items) callOf.set(x.key, c); });
    const apart = [...callOf].filter(([k, c]) => k.startsWith("video:") && callOf.has(`vivant:${k}`) && callOf.get(`vivant:${k}`) !== c);
    ok(cut.saves.length > writtenFirst && !apart.length, `17/12 : la suite envoie les deux documents d'une page vidéo dans la même mutation (${apart.length} séparés)`);
    // Au-delà de SPILL_DEADLINE_MS, la reprise entière d'avant ; sans `spill` (les autres étapes), l'arrêt à 6 min (Q68).
    clock = T0; lots = 0;
    const late = writer(() => { lots++; if (lots === 2) clock = T0 + 6.5 * MIN; if (lots === 4) clock = T0 + sync.SPILL_DEADLINE_MS + 30_000; });
    const lateFiles = [];
    const l = await quiet(() => sync.writePages(late.t.ctx, pages(), new Map(), 1, T0, async (rows) => { lateFiles.push(rows.length); }));
    ok(l.stopped === "temps écoulé" && l.left > l.spilled && l.written < r.written, `17/12 : rangement arrêté à ${sync.SPILL_DEADLINE_MS / MIN} min : « temps écoulé », la reprise entière (${l.written} écrites, ${l.left} pages non écrites dont ${l.spilled} rangées)`);
    clock = T0; lots = 0;
    const plain = writer(() => { if (++lots === 2) clock = T0 + 6.5 * MIN; });
    const p = await quiet(() => sync.writePages(plain.t.ctx, pages(), new Map(), 1, T0));
    ok(p.stopped === "temps écoulé" && !p.spilled && p.written === s.written, `17/12 : sans suite (étape globale, pages) : arrêt à 6 min comme avant (${p.written} écrites)`);
    // La suite coupée : entre deux fichiers ; les fichiers d'avant sont écrits en entier.
    clock = T0;
    const stop = writer(undefined, (n) => { if (n === 1) clock = T0 + 6.5 * MIN; });
    stop.t.ctx.storage.get = cut.t.ctx.storage.get;
    const ws = await quiet(() => sync.writeRest(stop.t.ctx, files.map(([f]) => f), s.spilled, 1, T0, false));
    ok(ws.stopped === "temps écoulé" && ws.files === 1 && ws.written === files[0][1].length && ws.left === s.spilled - files[0][1].length,
      `17/12 : suite coupée à 6 min entre deux fichiers : le premier écrit en entier (${ws.files} fichier, ${ws.written} écrites, ${ws.left} restent)`);
    // Reprise après une erreur passagère (`check`) : les pages déjà écrites sont sautées.
    clock = T0;
    const done1 = new Map(files[0][1].map((x) => [x[2].key, x[2].hash]));
    const chk = actionCtx({ boardHashes: (a) => a.keys.map((k) => done1.get(k) ?? null), saveBoards: (a) => a.items.length });
    chk.ctx.storage.get = cut.t.ctx.storage.get;
    const wc = await quiet(() => sync.writeRest(chk.ctx, files.map(([f]) => f), s.spilled, 1, T0, true));
    ok(!wc.stopped && wc.written === s.spilled - files[0][1].length, `17/12 : suite reprise après une erreur passagère : les pages déjà écrites sont sautées (${wc.written} écrites sur ${s.spilled})`);

    // L'étape runGroupRest : relit le fichier du groupe, y ajoute ce qu'elle a écrit, note le groupe fait, passe au suivant.
    const rest = files.map(([f]) => f);
    const groupFile = { out: { k: 1 }, markets: [], written: 7, videos: 3, refused: ["r0"], heap: 10, rss: 20 };
    const suite = async ({ i = 0, groups = 2, outs, args = {}, onSave, get } = {}) => {
      const deleted = [], saved = [], done = [];
      const t = actionCtx({
        getStage: { now: 1, groups: Array.from({ length: groups }, (_v, g) => [`a${g}`]), outs: outs ?? Array(groups).fill(null), globals: {} },
        stepRetry: 1, saveBoards: (a) => { saved.push(...a.items.map((x) => x.key)); onSave?.(); return a.items.length; },
        groupDone: (a) => { done.push(a); return null; },
      });
      const stored = new Map([...cut.files, ["o1", sync.packJson(groupFile)]]);
      t.ctx.storage.get = get ?? (async (f) => stored.get(f) ?? null);
      t.ctx.storage.store = async (blob) => { const f = `n${stored.size}`; stored.set(f, blob); return f; };
      t.ctx.storage.delete = async (f) => { deleted.push(f); };
      let error = "";
      clock = T0;
      await quiet(async () => { try { await sync.runGroupRest.handler(t.ctx, { id: "run1", i, out: "o1", tail: "t1", rest, rows: s.spilled, written: 5, refused: ["r1"], ...args }); } catch (e) { error = String(e); } });
      const file = done[0] ? await sync.storedJson(stored.get(done[0].out)) : null;
      return { t, deleted, saved, done: done[0], file, error };
    };
    const full = await suite();
    const restKeys = files.flatMap(([, rows]) => rows.map((x) => x[2].key));
    ok(full.done?.i === 0 && full.done.tail === "t1" && full.done.written === 7 + 5 + s.spilled && full.file?.written === full.done.written
      && JSON.stringify(full.file.refused) === '["r0","r1"]' && JSON.stringify(full.file.out) === '{"k":1}' && full.t.calls.indexOf("stageAdd") < full.t.calls.indexOf("groupDone"),
      `17/12 : suite finie : groupe noté fait avec tout ce qu'il a écrit (${full.done?.written} = 7 du groupe + 5 d'une suite d'avant + ${s.spilled}), pages écartées gardées`);
    ok(full.saved.join() === restKeys.join() && JSON.stringify(full.t.scheduled) === '[["radarSync.runGroup",{"id":"run1","i":1}]]'
      && ["o1", ...rest].every((f) => full.deleted.includes(f)), `17/12 : suite finie : ses pages écrites, le groupe suivant lancé, ses fichiers et le premier fichier du groupe effacés (${JSON.stringify(full.t.scheduled)})`);
    const lastGroup = await suite({ groups: 1 });
    ok(JSON.stringify(lastGroup.t.scheduled) === '[["radarSync.runGlobal",{"id":"run1"}]]', "17/12 : suite du dernier groupe : l'étape globale lancée");
    const already = await suite({ outs: ["o9", null] });
    ok(!already.t.scheduled.length && !already.saved.length && !already.t.calls.includes("beat") && !already.deleted.length, "17/12 : suite d'un groupe déjà noté (reprise après une erreur passagère) : elle ne refait rien");
    let saves = 0;
    const halted = await suite({ onSave: () => { if (++saves === 1) clock = T0 + 6.5 * MIN; } });
    const next = halted.t.scheduled[0]?.[1];
    ok(!halted.done && halted.t.calls.includes("stepRetry") && halted.t.scheduled.length === 1 && halted.t.scheduled[0][0] === "radarSync.runGroupRest"
      && next.rest.join() === rest.slice(1).join() && next.rows === s.spilled - files[0][1].length && next.written === 5 + files[0][1].length && next.refused.join() === "r1" && next.out === "o1" && !next.check
      && halted.deleted.join() === rest[0], `17/12 : suite coupée : reprise au fichier suivant, ce qui est écrit compté, seul le fichier écrit effacé (${JSON.stringify({ ...next, rest: next?.rest.length })} ; effacés ${halted.deleted.join()})`);
    const transient = await suite({ get: async (f) => { if (f === rest[1]) throw new Error("Transient error while running storage get url"); return f === "o1" ? sync.packJson(groupFile) : cut.files.get(f) ?? null; } });
    const again = transient.t.scheduled[0]?.[1];
    ok(!transient.error && !transient.t.calls.includes("endRun") && transient.t.scheduled.length === 1 && again?.check === true && again.rest.join() === rest.join() && again.written === 5 && !transient.deleted.length,
      `17/12 : erreur passagère pendant la suite : reprise de ses fichiers, pages déjà écrites sautées (check), rien d'effacé (${transient.error.slice(0, 60) || "pas d'erreur"})`);
    // Le groupe : passé 6 min il range (spill) ; coupé quand même, il efface ce qu'il a rangé avant sa reprise entière ; sinon
    // il lance sa suite au lieu de se noter fait.
    const src = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
    const grp = src.slice(src.indexOf("export const runGroup = "), src.indexOf("export const runGroupRest"));
    ok(/await writePages\(ctx, [^\n]*runStart, spill\);/.test(grp) && /if \(w\.stopped\) \{\n\s*await stageDrop\(ctx, mine\.splice\(0\)\);[^\n]*\n\s*await retryStep\(/.test(grp)
      && /if \(rest\.length\) \{[\s\S]{0,300}runAfter\(0, internal\.radarSync\.runGroupRest, \{ id, i, out: outId, tail: tailId, rest, rows: w\.spilled \}\);\n\s*mine\.length = 0;\n\s*return;\n\s*\}\n\s*await ctx\.runMutation\(internal\.radarStore\.groupDone/.test(grp),
      "17/12 : le groupe range ses pages pour sa suite ; coupé quand même, il les efface et reprend en entier ; sinon sa suite le note fait");
  } finally { Date.now = realNow; globalThis.setTimeout = realST; }
}

// ─── 01/12 : « mémoire pleine » jugée sur la mémoire rendue (Node la rend par un fil de fond, après le ramasse-miettes) ─
{
  const real = process.memoryUsage;
  const Mo = 1024 * 1024;
  const measure = async (seq) => {
    let k = 0, waited = 0;
    process.memoryUsage = () => ({ ...real(), rss: seq[Math.min(k++, seq.length - 1)] * Mo });
    try { return { rss: (await sync.rssAfterGc(480 * Mo, async (ms) => { waited += ms; })) / Mo, waited }; } finally { process.memoryUsage = real; }
  };
  const rendue = await measure([505, 410]), basse = await measure([300, 999]), pleine = await measure([505, 500]);
  ok(rendue.rss === 410 && rendue.waited > 0, `505 Mo juste après le ramasse-miettes, 410 une fois rendue : 410 retenu (${rendue.rss} Mo, ${rendue.waited} ms d'attente)`);
  ok(basse.rss === 300 && basse.waited === 0, "sous le seuil : mesurée une fois, sans attendre");
  ok(pleine.rss === 500, "toujours au-dessus une fois rendue : vraiment pleine");
}

// ─── 01/12 : la fin du passage dans sa propre action (runFinish), sur ce que l'étape globale et les groupes ont rangé ──
{
  const files = {
    gt: { keys: ["apps", "creators:ALL"], used: ["icon:a", "v:9", "v:k1", "v:k2"], need: [["icon:b", "itunesid:1"]], written: 2, refused: [], biggest: [500, "apps"], inParts: 0,
      heap: 120, rss: 300, accounts: ["acc1", "acc2", "acc3", "acc4"], newSlides: ["s1"], newAi: [], files: [{ videos: 10, written: 3, refused: [], heap: 200, rss: 400, biggest: [900, "app:a"], inParts: 1 }] },
    t1: { keys: ["app:a", "video:1"], used: ["v:1"], need: [["v:2", "https://x/2"]] },
    pt: { keys: ["creators:ALL:2"], written: 1, refused: [], biggest: [700, "creators:ALL"], inParts: 0, heap: 90, rss: 250 },
  };
  const droppedMedia = [], droppedBoards = [], calls = [];
  const t = actionCtx({
    getStage: { now: 1, sizes: { apps: 1, tracked: 1 }, globals: { apps: ["fa"] }, outs: ["o1"], tails: ["t1"], extra: ["gt", "pt"], globalTail: "gt", pagesTail: "pt" },
    // 7 images rangées, 2 que plus rien ne cite (le garde-fou refuse d'en effacer plus d'un tiers d'un coup).
    mediaPage: { items: [["icon:a", "u"], ["v:1", "u"], ["v:9", "u"], ["v:k1", "u"], ["v:k2", "u"], ["v:old", "u"], ["icon:z", "u"]], cursor: "", done: true },
    // Une page vidéo est rangée en deux documents (convex/videoLive.ts, 14/12/2026) : sa partie vivante part avec elle
    // (dropBoards), elle n'est ni une page produite, ni une page à effacer.
    boardKeys: { keys: ["apps", "creators:ALL", "creators:ALL:2", "app:a", "video:1", "video:parti", "vivant:video:1", "vivant:video:parti"], hashes: [], cursor: "", done: true },
    dropMedia: (a) => { droppedMedia.push(...a.keys); return null; },
    dropBoards: (a) => { droppedBoards.push(...a.keys); return []; },
    langPage: { items: [["acc1", "fr"], ["accParti", "en"]], cursor: "", done: true },
    purgeGone: { videoAi: 0, videoSlides: 0, mediaMiss: 0 },
  });
  t.ctx.storage.get = async (id) => (files[id] ? new Blob([JSON.stringify(files[id])]) : null);
  const mut = t.ctx.runMutation;
  t.ctx.runMutation = async (r, a) => { calls.push([r.__path.split(".").pop(), a]); return mut(r, a); };
  await quiet(() => sync.runFinish.handler(t.ctx, { id: "run1" }));
  const end = calls.find(([fn]) => fn === "endRun")?.[1];
  ok(end?.ok === true && end.counts.boards === 5 && end.counts.written === 6 && end.counts.writtenGlobal === 2 && end.counts.writtenPages === 1 && end.counts.trackedVideos === 10 && end.counts.boardsDropped === 1
    && end.counts.rssByStep?.pages === 250 && end.counts.rssByStep?.groupes === 400,
    `fin du passage : clos, pages comptées depuis les fichiers de l'étape globale, de l'étape des pages et des groupes (${JSON.stringify(end?.counts ?? null).slice(0, 160)})`);
  ok(droppedBoards.join() === "video:parti" && droppedMedia.sort().join() === "icon:z,v:old", `pages et images que plus rien ne cite : effacées (pages ${droppedBoards.join()}, images ${droppedMedia.join()})`);
  ok(end?.counts.heapMaxMo >= 200 && end.counts.rssMaxMo >= 400 && end.counts.biggestPage === "app:a" && end.counts.pagesInParts === 1, "pics de mémoire et plus grosse page : ceux de toutes les étapes");
  ok(calls.some(([fn, a]) => fn === "dropLangs" && a.ids.join() === "accParti") && calls.some(([fn]) => fn === "stageCleaned") && calls.some(([fn, a]) => fn === "saveSlideTodo" && a.ids.join() === "s1")
    && t.scheduled.some(([p]) => p === "radarSync.copyMedia"), "langues des comptes sortis effacées, fichiers d'étape effacés, carrousels à vérifier notés, copie des images lancée");
  const sans = actionCtx({ getStage: { now: 1, sizes: {}, globals: {}, outs: [], tails: [], pagesTail: "pt" } });
  const fins = [];
  const m2 = sans.ctx.runMutation;
  sans.ctx.runMutation = async (r, a) => { fins.push([r.__path.split(".").pop(), a]); return m2(r, a); };
  await quiet(async () => { try { await sync.runFinish.handler(sans.ctx, { id: "run1" }); } catch { /* remonte */ } });
  const ko = fins.find(([fn]) => fn === "endRun")?.[1];
  ok(ko?.ok === false && /n'a pas rangé son fichier/.test(ko.error ?? ""), "sans le fichier de l'étape globale : passage noté en échec, pas clos comme réussi");
  // 08/12/2026 : l'étape globale ne lit plus que les formats qu'elle montre ; les miniatures des reprises de tous les
  // formats montrables, rangées par la préparation (globals.formatCovers), restent citées : rien n'est effacé pour ça.
  const garde = [];
  const avec = actionCtx({
    getStage: { now: 1, sizes: {}, globals: { apps: ["fa"], formatCovers: ["fc"] }, outs: ["o1"], tails: ["t1"], extra: ["gt", "pt"], globalTail: "gt", pagesTail: "pt" },
    mediaPage: { items: [["icon:a", "u"], ["v:1", "u"], ["v:9", "u"], ["v:k1", "u"], ["v:k2", "u"], ["v:old", "u"], ["icon:z", "u"]], cursor: "", done: true },
    boardKeys: { keys: ["apps"], hashes: [], cursor: "", done: true },
    dropMedia: (a) => { garde.push(...a.keys); return null; }, dropBoards: () => [], langPage: { items: [], cursor: "", done: true },
  });
  avec.ctx.storage.get = async (id) => (id === "fc" ? new Blob([JSON.stringify(["v:old", "v:jamais-rangee"])]) : files[id] ? new Blob([JSON.stringify(files[id])]) : null);
  await quiet(() => sync.runFinish.handler(avec.ctx, { id: "run1" }));
  ok(garde.join() === "icon:z", `miniatures des formats montrables (formatCovers) : citées, gardées ; le reste effacé comme avant (effacées : ${garde.join() || "aucune"})`);
  const src = fs.readFileSync(path.join(dir, "radarSync.ts"), "utf8");
  const glob = src.slice(src.indexOf("export const runGlobal"), src.indexOf("type CreatorFields")), pages = src.slice(src.indexOf("export const runPages"), src.indexOf("type GlobalTail"));
  ok(/stageRead<RFormat>\(ctx, st\.globals\.formats, shownFormats \? \(f\) => shownFormats\.has\(f\.id\) : undefined\)/.test(glob) && /st\.globalFormats \? new Set\(st\.globalFormats\)/.test(glob),
    "étape globale : ne lit que les formats choisis par la préparation (st.globalFormats), tous pour un passage préparé avant");
  ok(/globalDone/.test(glob) && /runAfter\(0, internal\.radarSync\.runPages/.test(glob) && !/endRun|boardKeys|dropBoards|internal\.radarSync\.runFinish/.test(glob)
    && /pagesDone/.test(pages) && /runAfter\(0, internal\.radarSync\.runFinish/.test(pages) && !/endRun|boardKeys|dropBoards/.test(pages),
    "l'étape globale range son fichier et son plan puis lance l'étape des pages, qui lance la fin ; aucune ne fait le ménage");
}

// ─── 14/12/2026 : l'étape globale et la fin du passage ne relisent plus la table des images (A4) ─────────────────────
// Trois lectures entières de la table par passage (radarStore.mediaPage : préparation, étape globale, fin) : une seule
// reste, celle de la préparation, rangée dans un fichier d'étape (globals.mediaKeys) que les autres relisent.
{
  const files = {
    fa: [{ id: "a1", slug: "une", name: "Une", status: "active", trackedCount: 0, mergedInto: null, createdAt: 0 }], ft: [], ff: [], fs: [], fst: [{}],
    fm: ["icon:une", "icon:z", "v:7000000000000000001", "v:7000000000000000002", "v:7000000000000000003"],
    gt: { keys: ["apps"], used: ["icon:une", "v:7000000000000000001", "v:7000000000000000002", "v:7000000000000000003"], need: [], written: 1, refused: [], biggest: [500, "apps"], inParts: 0, heap: 1, rss: 1, accounts: [], newSlides: [], newAi: [], files: [] },
    pt: { keys: [], written: 0, refused: [], biggest: [0, ""], inParts: 0, heap: 1, rss: 1 },
  };
  const globals = (withKeys) => ({ apps: ["fa"], tracked: ["ft"], formats: ["ff"], signals: ["fs"], stores: ["fst"], ...(withKeys ? { mediaKeys: ["fm"] } : {}) });
  // Toute autre lecture paginée ou ciblée : vide.
  const vide = (answers) => new Proxy(answers, { get: (o, k) => (k in o ? o[k] : /Page$/.test(k) ? { items: [], cursor: "", done: true } : /For$/.test(k) ? [] : undefined) });
  const etape = async (h, getStage, more = {}) => {
    const t = actionCtx(vide({ getStage, boardHashes: (a) => a.keys.map(() => null), saveBoards: (a) => a.items.length, boardKeys: { keys: ["apps"], hashes: [], cursor: "", done: true },
      mediaPage: { items: files.fm.map((k) => [k, "u"]), cursor: "", done: true }, mediaFor: (a) => a.ids.filter((k) => files.fm.includes(k)).map((k) => [k, "u"]),
      langPage: { items: [], cursor: "", done: true }, dropMedia: (a) => { t.dropped = a.keys; return null; }, ...more }));
    t.ctx.storage.get = async (id) => (files[id] ? new Blob([JSON.stringify(files[id])]) : null);
    await quiet(async () => { try { await h.handler(t.ctx, { id: "run1" }); } catch (e) { t.error = String(e); } });
    return t;
  };
  const g1 = await etape(sync.runGlobal, { now: 1_800_000_000_000, outs: [], sizes: {}, globals: globals(true) });
  const g0 = await etape(sync.runGlobal, { now: 1_800_000_000_000, outs: [], sizes: {}, globals: globals(false) });
  ok(g1.calls.includes("globalDone") && !g1.calls.includes("mediaPage") && g1.calls.includes("mediaFor") && g0.calls.includes("mediaPage"),
    `A4 : l'étape globale lit le relevé de la préparation, plus la table des images (avec relevé : ${g1.calls.filter((c) => /^media/.test(c)).join(", ")} ; passage préparé avant : ${g0.calls.filter((c) => /^media/.test(c)).join(", ")}${g1.error ? " ; " + g1.error : ""})`);
  const fin = { now: 1, sizes: {}, outs: [], tails: [], extra: ["gt", "pt"], globalTail: "gt", pagesTail: "pt" };
  const f1 = await etape(sync.runFinish, { ...fin, globals: globals(true) });
  const f0 = await etape(sync.runFinish, { ...fin, globals: globals(false) });
  ok(f1.calls.includes("endRun") && !f1.calls.includes("mediaPage") && f1.dropped?.join() === "icon:z" && f0.calls.includes("mediaPage") && f0.dropped?.join() === "icon:z",
    `A4 : la fin du passage efface les images que plus rien ne cite d'après le relevé, sans relire la table (effacées : ${f1.dropped?.join() ?? "aucune"})`);
}

// ─── 14/12/2026 : le ménage des tables de suivi piloté par les pages effacées ; balayage complet une fois par semaine (A5)
// purgePage relisait après chaque passage videoAi, videoSlides et mediaMiss en entier (0,15 Gio/jour en prod, la
// lecture IA avec son texte). La fin du passage efface désormais les lignes des pages qu'elle efface, par leur index ;
// le balayage complet (et le relevé du stockage) ne passe plus que si le dernier date d'une semaine.
{
  const now = 1_800_000_000_000, DAY = 86_400_000;
  const m = memDb();
  await m.ctx.db.insert("boardMeta", { key: "video:revenue", hash: "h" });
  for (const [videoId, at] of [["parti", now - 30 * DAY], ["recent", now - DAY], ["revenue", now - 30 * DAY], ["autre", now - 30 * DAY]]) {
    await m.ctx.db.insert("videoAi", { videoId, done: true, tries: 1, at });
    await m.ctx.db.insert("videoSlides", { videoId, slideshow: false, tries: 1, at });
  }
  for (const [key, at] of [["v:parti", now - 40 * DAY], ["v:recent", now - 40 * DAY], ["a:compte", now - 40 * DAY], ["icon:app", now - 40 * DAY], ["a:jeune", now - DAY], ["v:autre", now - 40 * DAY]]) await m.ctx.db.insert("mediaMiss", { key, at });
  const r = await store.purgeGone.handler(m.ctx, { keys: ["video:parti", "video:recent", "video:revenue", "creator:compte", "creator:jeune", "app:app"], now });
  const left = (t, f) => (m.tables[t] ?? []).map(f).sort().join();
  ok(left("videoAi", (x) => x.videoId) === "autre,recent,revenue" && left("videoSlides", (x) => x.videoId) === "autre,recent,revenue"
    && left("mediaMiss", (x) => x.key) === "a:jeune,v:autre" && r.videoAi === 1 && r.videoSlides === 1 && r.mediaMiss === 4,
    `A5 : lignes des pages effacées, délai passé, page pas revenue : effacées par l'index (restent : ${left("videoAi", (x) => x.videoId)} | ${left("mediaMiss", (x) => x.key)} ; ${JSON.stringify(r)})`);
  // Ce que ce ménage laisse (ligne encore dans son délai, vidéo sans page) : le balayage complet suivant l'efface.
  await m.ctx.db.delete(m.tables.boardMeta[0]._id);
  for (const table of ["videoAi", "videoSlides", "mediaMiss"]) await store.purgePage.handler(m.ctx, { table, cursor: null, now: now + 8 * DAY });
  ok(!(m.tables.videoAi ?? []).length && !(m.tables.videoSlides ?? []).length && left("mediaMiss", (x) => x.key) === "a:jeune",
    `A5 : le balayage complet rattrape le reste une fois le délai passé : rien ne s'accumule (reste ${left("mediaMiss", (x) => x.key) || "rien"})`);
  // Le dernier balayage complet : le passage le plus récent dont le relevé du stockage est noté.
  const runs = memDb();
  for (const [startedAt, counts] of [[now - 10 * DAY, { storage: {} }], [now - 4 * DAY, { storage: {} }], [now - DAY, {}], [now, undefined]]) await runs.ctx.db.insert("syncRuns", { startedAt, ...(counts ? { counts } : {}) });
  const none = memDb();
  ok((await store.lastFullPurge.handler(runs.ctx, {})) === now - 4 * DAY && (await store.lastFullPurge.handler(none.ctx, {})) === null, "A5 : dernier balayage complet : le passage le plus récent au relevé du stockage noté, null sans");
  // La fin du passage : le ménage des pages effacées, et le balayage complet s'il date d'une semaine (à 6 h près).
  const pages = Array.from({ length: 8 }, (_, i) => `app:p${i}`);
  const files = {
    gt: { keys: ["apps", ...pages], used: [], need: [], written: 1, refused: [], biggest: [1, "apps"], inParts: 0, heap: 1, rss: 1, accounts: [], newSlides: [], newAi: [], files: [] },
    pt: { keys: [], written: 0, refused: [], biggest: [0, ""], inParts: 0, heap: 1, rss: 1 },
  };
  const fin = async (lastFull) => {
    const t = actionCtx({ getStage: { now, sizes: {}, globals: {}, outs: [], tails: [], extra: ["gt", "pt"], globalTail: "gt", pagesTail: "pt" },
      mediaPage: { items: [], cursor: "", done: true }, boardKeys: { keys: ["apps", ...pages, "video:1", "creator:c", "formats:x"], hashes: [], cursor: "", done: true },
      dropBoards: () => [], langPage: { items: [], cursor: "", done: true }, lastFullPurge: lastFull, purgeGone: (a) => { t.gone = a.keys; return { videoAi: 2, videoSlides: 1, mediaMiss: 0 }; } });
    t.ctx.storage.get = async (id) => (files[id] ? new Blob([JSON.stringify(files[id])]) : null);
    const mut = t.ctx.runMutation;
    t.ctx.runMutation = async (r, a) => { if (r.__path.endsWith("endRun")) t.counts = a.counts; return mut(r, a); };
    await quiet(() => sync.runFinish.handler(t.ctx, { id: "run1" }));
    return { gone: t.gone, full: t.scheduled.some(([p]) => p === "radarStore.purgeTracking"), counts: t.counts };
  };
  const tot = await fin(now - 3 * DAY), semaine = await fin(now - 7 * DAY + 5 * 3_600_000), jamais = await fin(null);
  ok(tot.gone?.join() === "video:1,creator:c" && tot.counts?.purgedGone?.videoAi === 2 && !tot.full && tot.counts?.purgeFull === false,
    `A5 : fin du passage : les lignes des pages vidéo et créateur effacées sont purgées, pas de balayage complet 3 jours après le dernier (${tot.gone?.join() ?? "rien"})`);
  ok(semaine.full && jamais.full && semaine.counts?.purgeFull === true, "A5 : balayage complet et relevé du stockage une semaine (à 6 h près) après le dernier, ou s'il n'y en a jamais eu");
}

// ─── 01/12 : l'étape globale découpée — créateurs allégés (lightenOut), pages écrites à part (runPages) ─────────────
{
  const models = await load("radarModels");
  const now = 1_800_000_000_000, DAY = 86_400_000;
  const row = (h, posts7d, median, daysAgo, extra = {}) => ({ handle: h, bio: "bio " + h, fans: 10, median, posts7d, days7: [1], lastPostAt: now - daysAgo * DAY, market: "FR",
    otherLang: null, kind: "ambassadeur", gender: null, app: { slug: "a", name: "A" }, best: [{ id: "v" + h }], ...extra });
  // Candidats à l'accueil : h1, h2, h7, h8 (5 vidéos, 900 : quatre ex aequo pour trois places), h3 (4), h4 (3), h5 (muet
  // depuis 9 jours), h6 (sans app).
  const out = { apps: [], lists: { "apps:FR": [{ slug: "a" }] }, accounts: {}, tracked: [], creators: [
    row("h4", 3, 100, 1), row("h1", 5, 900, 1), row("h5", 9, 999, 9), row("h2", 5, 900, 2), row("h3", 4, 50, 1), row("h6", 9, 999, 1, { app: null }), row("h7", 5, 900, 3), row("h8", 5, 900, 4),
  ].map((r, i) => ({ i, row: r })) };
  const next = sync.lightenOut(out, now, 10);
  const by = Object.fromEntries(out.creators.map((c) => [c.row.handle, c.row]));
  ok(next === 18 && out.creators.map((c) => c.row._k).join() === "10,11,12,13,14,15,16,17" && Object.keys(out.lists).length === 0,
    "créateurs numérotés dans l'ordre du groupe à partir du rang donné, listes par pays retirées");
  ok(["h1", "h2", "h7", "h8"].every((h) => by[h].best) && !by.h3.best && !by.h4.best && !by.h5.best && !by.h6.best,
    `meilleures vidéos gardées pour les premiers candidats à l'accueil, ex aequo compris (${Object.values(by).filter((r) => r.best).map((r) => r.handle).join(", ")})`);
  ok(Object.values(by).every((r) => !("bio" in r) && !("days7" in r) && !("kind" in r) && "lastPostAt" in r && "app" in r && "market" in r),
    "ligne allégée : sans bio ni détails de liste, avec ce que l'étape globale lit");
  // L'étape des pages : mêmes pages que buildBoards, d'après le plan et les fichiers des groupes.
  const full = (h, market, median) => ({ handle: h, market, median, posts7d: median > 50 ? 1 : 0, best: [] });
  const groupFiles = {
    o1: { out: { creators: [{ i: 0, row: full("c1", "FR", 10) }, { i: 1, row: full("c2", "US", 90) }], lists: { "apps:FR": [{ slug: "b", views30: 5, niche: "N" }, { slug: "z", views30: 99, niche: "N" }] } } },
    o2: { out: { creators: [{ i: 2, row: full("c3", "FR", 70) }], lists: { "apps:FR": [{ slug: "a", views30: 5, niche: "M" }] } } },
  };
  const plan = { markets: [["FR", "France", 2], ["US", "États-Unis", 1]], creators: [1, 2, 0], lists: { keys: [["apps:FR", "FR", null], ["apps:US", "US", null]], rank: ["a", "b"] } };
  const written = new Map();
  const p = actionCtx({ getStage: { now, outs: ["o1", "o2"], globalPlan: "plan" }, boardHashes: (a) => a.keys.map(() => null), saveBoards: (a) => { for (const it of a.items) written.set(it.key, it.data ?? JSON.parse(it.text)); return a.items.length; } });
  p.ctx.storage.get = async (id) => (id === "plan" ? new Blob([JSON.stringify(plan)]) : groupFiles[id] ? new Blob([JSON.stringify(groupFiles[id])]) : null);
  const pcalls = [];
  const pm = p.ctx.runMutation;
  p.ctx.runMutation = async (r, a) => { pcalls.push(r.__path.split(".").pop()); return pm(r, a); };
  await quiet(() => sync.runPages.handler(p.ctx, { id: "run1" }));
  const strip = (d) => JSON.parse(JSON.stringify(d));
  const want = new Map([...models.creatorListPages(now, "FR", [full("c3", "FR", 70), full("c1", "FR", 10)], plan.markets), ...models.creatorListPages(now, "US", [full("c2", "US", 90)], plan.markets),
    ...models.creatorListPages(now, "ALL", [full("c2", "US", 90), full("c3", "FR", 70), full("c1", "FR", 10)], plan.markets),
    ["apps:FR", models.appsListPage(now, "FR", null, [{ slug: "a", views30: 5, niche: "M" }, { slug: "b", views30: 5, niche: "N" }])], ["apps:US", models.appsListPage(now, "US", null, [])]]);
  const same = [...want].every(([k, d]) => JSON.stringify(strip(written.get(k))) === JSON.stringify(strip(d))) && written.size === want.size;
  ok(same, `étape des pages : créateurs dans l'ordre du plan par marché et en tout, listes d'apps dans l'ordre de la liste des apps (sans les apps hors liste) (${[...written.keys()].join(", ")})`);
  ok(pcalls.includes("pagesDone") && p.scheduled.some(([q]) => q === "radarSync.runFinish"), "étape des pages : son fichier noté, la fin du passage lancée");
}

// ─── 18/12 : une nuit sur quatorze (convex/syncCadence.ts ; une sur sept du 15 au 18/12, une sur trois du 14 au 15/12, une sur deux du 21/11 au 14/12) ─
{
  const H = 3_600_000;
  const D = 86_400_000;
  const realNow = Date.now;
  /** Le cron de 1 h 30 UTC ce jour-là, dernier passage réussi commencé `depuisH` heures plus tôt (null : aucun). */
  const nuit = async (jour, depuisH, args = {}) => {
    const at = Date.parse(`${jour}T01:30:00Z`);
    Date.now = () => at;
    const t = actionCtx({ lastOkStart: depuisH === null ? null : at - depuisH * H, startRun: null });
    try { return { r: await quiet(() => sync.run.handler(t.ctx, args)), calls: t.calls }; } finally { Date.now = realNow; }
  };
  const lance = (x) => x.calls.includes("startRun");
  ok(lance(await nuit("2026-12-17", 72)), "nuit du 16 au 17/12 (jeudi, jour 20804) : la synchro passe");
  const sept = await nuit("2026-12-24", 168);
  ok(!lance(sept) && sept.r?.skipped === 2, "nuit du 24/12, sept nuits après : plus de synchro (une toutes les deux semaines depuis le 18/12), rien n'est lu ni écrit");
  ok(lance(await nuit("2026-12-31", 336)), "nuit du 31/12, quatorze nuits après : la synchro passe");
  const saute1 = await nuit("2026-12-18", 24);
  ok(!lance(saute1) && saute1.r?.skipped === 2 && saute1.calls.join() === "lastOkStart", `nuit du 18/12, passage réussi la veille : rien n'est lu ni écrit (${saute1.calls.join(", ")})`);
  const saute13 = await nuit("2026-12-30", 312);
  ok(!lance(saute13) && saute13.r?.skipped === 2, "nuit du 30/12, dernier passage réussi il y a 312 h (treize nuits) : rien n'est lu ni écrit");
  ok(lance(await nuit("2027-01-01", 336)), "nuit du 01/01, celle du 31/12 a échoué (dernier passage réussi il y a 336 h) : rattrapage");
  ok(!lance(await nuit("2026-12-22", 12)), "nuit du 22/12 après une synchro lancée à la main le 21/12 à 13 h 30 : rien");
  ok(lance(await nuit("2026-12-18", null)), "nuit hors cadence sans aucun passage réussi connu : la synchro passe");
  ok(lance(await nuit("2026-12-18", 24, { manual: true })), "lancée à la main hors cadence : la synchro passe");
  // 400 nuits de suite, toutes réussies, à travers les fins de mois et d'année : exactement une nuit sur quatorze.
  const { nuitDeSynchro, prochaineSynchro, NUITS_PAR_SYNCHRO, RATTRAPAGE_MS } = await load("syncCadence");
  ok(NUITS_PAR_SYNCHRO === 14 && RATTRAPAGE_MS > 312 * H && RATTRAPAGE_MS < 336 * H, `une nuit sur quatorze ; rattrapage entre 312 h et 336 h (${RATTRAPAGE_MS / H} h)`);
  let dernier = null;
  const nuits = [];
  for (let i = 0; i < 400; i++) {
    const at = Date.parse("2026-12-17T01:30:00Z") + i * D;
    if (nuitDeSynchro(at, dernier)) { nuits.push(i); dernier = at; }
  }
  const ecarts = nuits.slice(1).map((n, i) => n - nuits[i]);
  ok(nuits[0] === 0 && ecarts.every((e) => e === 14), `400 nuits réussies : une synchro toutes les 14 nuits, sans à-coup aux changements de mois ou d'année (écarts ${[...new Set(ecarts)].join(", ")})`);
  // Une nuit prévue qui échoue : rattrapage dès la nuit suivante, puis la cadence reprend.
  dernier = Date.parse("2026-12-17T01:30:00Z");
  const passes = [];
  for (let i = 1; i <= 42; i++) {
    const at = Date.parse("2026-12-17T01:30:00Z") + i * D;
    if (!nuitDeSynchro(at, dernier)) continue;
    if (i === 14) continue; // la nuit du 31/12 échoue
    passes.push(i);
    dernier = at;
  }
  ok(passes.join() === "15,28,42", `nuit du 31/12 en échec : rattrapage le 01/01, puis 14/01 et 28/01 (${passes.join(", ")})`);
  // La prochaine synchro prévue (le regroupement des idées s'y cale) : 1 h 30 UTC d'une nuit de synchro, strictement après.
  const at = (x) => Date.parse(x);
  const suite = [["2026-12-15T12:00:00Z", "2026-12-17T01:30:00Z"], ["2026-12-17T01:29:59Z", "2026-12-17T01:30:00Z"], ["2026-12-17T01:30:00Z", "2026-12-31T01:30:00Z"],
    ["2026-12-30T23:00:00Z", "2026-12-31T01:30:00Z"], ["2026-12-31T02:00:00Z", "2027-01-14T01:30:00Z"]];
  const faux = suite.filter(([n, s]) => prochaineSynchro(at(n)) !== at(s));
  ok(!faux.length, `prochaine synchro prévue : un jeudi sur deux, 1 h 30 UTC, strictement après (${faux.map(([n]) => `${n} → ${new Date(prochaineSynchro(at(n))).toISOString()}`).join(" ; ") || "toutes justes"})`);
}

// ─── 18/12/2026 : la liste des images à copier est rangée au fil de l'eau, pendant la lecture des groupes ─────────────
// Deux semaines d'images (jusqu'à MEDIA_PER_PASS) tenues en mémoire jusqu'à la fin du passage, c'était ~100 Mo de tas de
// plus pour la fin (mesuré en local : 101 Mo pour 210 000 adresses de 350 caractères). Un fichier de MEDIA_FILE_ITEMS
// images part dès qu'il est plein : la fin n'en tient plus qu'un. Les fichiers sont ceux d'avant, à l'image près :
// icônes d'abord, puis le reste dans l'ordre (étape globale, puis chaque groupe), MEDIA_PER_PASS au plus.
{
  const N = sync.MEDIA_PER_PASS, F = sync.MEDIA_FILE_ITEMS;
  const groupe = (g, n) => Array.from({ length: n }, (_, i) => [`v:${g}${String(i).padStart(6, "0")}`, `https://x/${g}/${i}`]);
  const par = Math.ceil((N + F) / 3); // trois groupes qui, ensemble, dépassent le plafond d'un fichier
  const globalNeed = [["v:g1", "https://x/g1"], ["icon:a", "itunesid:1"], ["v:g2", "https://x/g2"], ["icon:b", "site:exemple.com"]];
  const files = {
    gt: { keys: [], used: [], need: globalNeed, written: 0, refused: [], biggest: [0, ""], inParts: 0, heap: 1, rss: 1, accounts: [], newSlides: [], newAi: [], files: [] },
    pt: { keys: [], written: 0, refused: [], biggest: [0, ""], inParts: 0, heap: 1, rss: 1 },
    q1: { keys: [], used: [], need: [...groupe("a", par), ["v:g1", "https://x/g1"]] }, // v:g1 : déjà demandée par l'étape globale
    q2: { keys: [], used: [], need: groupe("b", par) },
    q3: { keys: [], used: [], need: groupe("c", par) },
  };
  const fin = (extra = {}) => {
    const order = [], ranges = [], effaces = [], calls = [];
    const t = actionCtx({
      getStage: { now: 1, sizes: {}, globals: {}, outs: [], tails: ["q1", "q2", "q3"], extra: ["gt", "pt"], globalTail: "gt", pagesTail: "pt" },
      mediaPage: { items: [], cursor: "", done: true }, boardKeys: { keys: [], hashes: [], cursor: "", done: true },
      langPage: { items: [], cursor: "", done: true }, purgeGone: { videoAi: 0, videoSlides: 0, mediaMiss: 0 }, lastFullPurge: 1, ...extra,
    });
    t.ctx.storage.get = async (id) => { order.push(`lu ${id}`); return files[id] ? new Blob([JSON.stringify(files[id])]) : null; };
    t.ctx.storage.store = async (b) => { const id = `copie${ranges.length}`; ranges.push([id, b]); order.push("rangé"); return id; };
    t.ctx.storage.delete = async (id) => { effaces.push(id); };
    const mut = t.ctx.runMutation;
    t.ctx.runMutation = async (r, a) => { calls.push([r.__path.split(".").pop(), a]); return mut(r, a); };
    return { t, order, ranges, effaces, calls };
  };
  const a = fin();
  await quiet(() => sync.runFinish.handler(a.t.ctx, { id: "run1" }));
  const ordre = a.order.join(" ").replace(/(rangé ?)+/g, (m) => `rangé×${m.trim().split(" ").length} `).trim();
  ok(a.order.includes("rangé") && a.order.indexOf("rangé") < a.order.indexOf("lu q3"),
    `images à copier : un fichier plein est rangé pendant la lecture des listes des groupes, pas tout à la fin (${ordre})`);
  const lus = await Promise.all(a.ranges.map(([, b]) => sync.storedJson(b)));
  const cles = lus.flat().map((x) => x.key);
  const attendu = ["icon:a", "icon:b", "v:g1", "v:g2", ...[...files.q1.need.slice(0, par), ...files.q2.need, ...files.q3.need].map(([k]) => k)].slice(0, N);
  const srcOf = new Map([...globalNeed, ...files.q1.need, ...files.q2.need, ...files.q3.need]);
  const end = a.calls.find(([fn]) => fn === "endRun")?.[1];
  const copie = a.t.scheduled.find(([p]) => p === "radarSync.copyMedia")?.[1];
  ok(cles.length === N && cles.join() === attendu.join() && lus.slice(0, -1).every((f) => f.length === F) && lus.flat().every((x) => x.src === srcOf.get(x.key)),
    `les fichiers d'avant, à l'image près : icônes d'abord, puis l'étape globale et chaque groupe dans l'ordre, ${N} au plus, en fichiers de ${F} (${lus.map((f) => f.length).join(" + ")})`);
  ok(copie?.file === a.ranges[0]?.[0] && (copie.rest ?? []).join() === a.ranges.slice(1).map(([id]) => id).join() && end?.counts.mediaToCopy === N && end.counts.mediaMissing === 4 + 3 * par,
    `copie lancée sur ces fichiers, dans l'ordre ; compte rendu : ${end?.counts.mediaToCopy} à copier, ${end?.counts.mediaMissing} manquantes`);
  // Une fin qui échoue après avoir rangé des fichiers d'images : ils sont effacés (sinon perdus dans le stockage, et
  // rangés une seconde fois par la reprise).
  for (const [cas, erreur] of [["en échec", "lecture impossible"], ["reprise après une erreur passagère", "Transient error while running storage get url"]]) {
    const b = fin({ boardKeys: () => { throw new Error(erreur); }, stepRetry: 1 });
    await quiet(async () => { try { await sync.runFinish.handler(b.t.ctx, { id: "run1" }); } catch { /* remonte */ } });
    const repris = b.t.scheduled.some(([p]) => p === "radarSync.runFinish"), ko = b.calls.find(([fn]) => fn === "endRun")?.[1];
    ok(b.ranges.length > 0 && b.ranges.every(([id]) => b.effaces.includes(id)) && !b.t.scheduled.some(([p]) => p === "radarSync.copyMedia")
      && (erreur.startsWith("Transient") ? repris && !ko : ko?.ok === false && !repris),
      `fin du passage ${cas} après avoir rangé des fichiers d'images : ces fichiers effacés, aucune copie lancée (${b.ranges.length} rangés, ${b.ranges.filter(([id]) => b.effaces.includes(id)).length} effacés)`);
  }
}

// ─── 24/11 : les apps de départ alignées une fois par heure, plus à chaque passage de relevés ────────────────────────
{
  const radar = await load("radar/radarNetworks");
  const m = memDb();
  const realNow = Date.now;
  const H = 3_600_000;
  const at = (t, f) => { Date.now = () => t; return f().finally(() => { Date.now = realNow; }); };
  const lus = () => { const r = { ...m.read }; for (const k of Object.keys(m.read)) delete m.read[k]; return r; };
  const t0 = Date.parse("2026-11-24T10:00:00Z");
  await at(t0, () => quiet(() => radar.seedApps.handler(m.ctx, {})));
  const premier = lus();
  ok((m.tables.radarApps ?? []).length > 0 && premier.radarApps !== undefined, `premier passage : les apps de départ sont créées (${(m.tables.radarApps ?? []).length})`);
  await at(t0 + 10 * 60_000, () => quiet(() => radar.seedApps.handler(m.ctx, {})));
  const second = lus();
  ok(Object.keys(second).join() === "radarSettings", `10 min plus tard : seuls les réglages sont lus (${Object.keys(second).join(", ")})`);
  await at(t0 + 2 * H, () => quiet(() => radar.seedApps.handler(m.ctx, {})));
  ok(lus().radarApps !== undefined, "2 h plus tard : les apps de départ sont de nouveau alignées sur le code");
  await at(t0 + 2 * H + 60_000, () => quiet(() => radar.seedApps.handler(m.ctx, { force: true })));
  ok(lus().radarApps !== undefined, "force : alignées tout de suite, même dans l'heure");
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fail ? `${fail} échec(s)` : "tout passe");
process.exit(fail ? 1 : 0);
