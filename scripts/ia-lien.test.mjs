// Lecture IA des miniatures (14/12/2026) : les images partent à Claude par leur adresse, et la lecture attend la copie de
// la synchro au lieu d'aller chercher chez TikTok. Les vraies fonctions de convex/ (radarAi, radarStore, radarSync),
// empaquetées par esbuild, Convex remplacé par des doublures ; le vrai SDK Anthropic, dont la requête est captée par un
// fetch piégé : aucun appel réseau (toute adresse autre que l'API est refusée, et relevée).
//   1. Image envoyée par son adresse : la requête de l'API ne contient aucun base64, l'action ne télécharge rien.
//   2. Image trop petite (< 500 octets, taille lue dans _storage) ou dans un format que Claude ne lit pas : pas envoyée.
//   3. 400 media_download_failed (Anthropic n'a pas pu télécharger l'image) : reprise plus tard, aucun essai compté.
//   4. coverFor n'appelle plus covers.ensure : miniature pas encore rangée = attente, sans essai ni silence compté, reprise
//      au passage suivant ; au-delà de AI_WAIT_MAX_MS, un silence de TikTok (rien ne reste bloqué) ; copie notée en échec
//      (mediaMiss) = un essai.
//   5. Genre : même règle, et la photo de profil n'est pas demandée pendant l'attente.
//   6. La lecture IA est lancée par le dernier maillon de copyMedia, plus à +10 min de la fin de synchro.
// Usage : npm run test:ia   (ou node scripts/ia-lien.test.mjs <dossier convex>, pour la contre-épreuve)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "convex"));
const { build } = await import(path.join(root, "node_modules/esbuild/lib/main.js"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kopycat-ia-"));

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
  const out = path.join(tmp, `${name}.mjs`);
  await build({
    entryPoints: [path.join(dir, `${name}.ts`)], bundle: true, platform: "node", format: "esm", target: "node20", outfile: out, logLevel: "error",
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
const quiet = async (f) => { const log = console.log, err = console.error; console.log = console.error = () => {}; try { return await f(); } finally { console.log = log; console.error = err; } };

// ─── Le réseau : seule l'API Anthropic répond (doublure) ; toute autre adresse est refusée et relevée ─────────────────
const wire = [], elsewhere = [];
let reply = () => message({ type: "autre", text: "" });
function message(out) {
  return new Response(JSON.stringify({ id: "msg_test", type: "message", role: "assistant", model: "claude-haiku-5-5", content: [{ type: "text", text: JSON.stringify(out) }],
    stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 10, output_tokens: 5 } }), { status: 200, headers: { "content-type": "application/json", "request-id": "req_test" } });
}
const apiError = (status, type, code) => new Response(JSON.stringify({ type: "error", error: { type, message: "doublure", ...(code ? { details: { error_code: code } } : {}) }, request_id: "req_test" }),
  { status, headers: { "content-type": "application/json", "request-id": "req_test" } });
globalThis.fetch = async (input, init = {}) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.startsWith("https://api.anthropic.com/")) { elsewhere.push(url); throw new Error(`réseau interdit dans le test : ${url}`); }
  const raw = typeof init.body === "string" ? init.body : init.body ? await new Response(init.body).text() : input instanceof Request ? await input.text() : "";
  const body = JSON.parse(raw);
  wire.push({ url, raw, body });
  return reply(body);
};
process.env.ANTHROPIC_API_KEY = "test";
process.env.CONVEX_SITE_URL = "https://test.convex.site";
delete process.env.SWARM_SYNC_OFF;
delete process.env.SWARM_KINDS_LIMIT;

const ai = await load("radarAi"), store = await load("radarStore"), sync = await load("radarSync"), bg = await load("background");
// Valeurs du code (celles d'avant le 14/12 pour la contre-épreuve sur un dossier qui ne les a pas).
const WAIT_MAX = bg.AI_WAIT_MAX_MS ?? 4 * 86_400_000, WAIT = bg.AI_WAIT_MS ?? 2 * 3_600_000, RETRY = 6 * 3_600_000;

/** Un contexte d'action : réponses par nom de fonction, et trace de ce qui est appelé (avec arguments) et planifié. */
function actionCtx(answers) {
  const calls = [], args = [], scheduled = [], saves = [];
  const answer = (r, a) => {
    const fn = r.__path.split(".").pop(); calls.push(fn); args.push([r.__path, a]);
    if (fn === "saveVideoAi" || fn === "saveGender") saves.push(...a.items);
    const x = answers[fn]; return typeof x === "function" ? x(a) : x ?? null;
  };
  return { calls, args, scheduled, saves, ctx: {
    runQuery: async (r, a) => answer(r, a), runMutation: async (r, a) => answer(r, a), runAction: async (r, a) => answer(r, a),
    scheduler: { runAfter: async (ms, r, a) => { scheduled.push([r.__path, a, ms]); return null; } },
    storage: { store: async () => "s1", get: async () => null, delete: async () => {}, getUrl: async () => "https://x" },
  } };
}
const fresh = () => { wire.length = 0; elsewhere.length = 0; reply = () => message({ type: "autre", text: "" }); };
/** L'adresse publique d'un fichier du stockage Convex (fictive). */
const STORED = "https://stockage-test.convex.cloud/api/storage/00000000-0000-4000-8000-000000000001";
const V1 = "7400000000000000001", V2 = "7400000000000000002";

/** Une base Convex en mémoire (index lus comme des filtres), avec _creationTime et la table système _storage. */
function memDb(files = {}, clock = () => Date.now()) {
  const tables = {};
  let next = 1;
  const rows = (t) => (tables[t] ??= []);
  const find = (id) => { const t = id.split("|")[0]; return [t, rows(t).findIndex((d) => d._id === id)]; };
  const query = (t) => {
    const conds = [];
    const all = () => rows(t).filter((d) => conds.every((c) => c(d)));
    const api = {
      withIndex: (_i, f) => { const b = { eq: (k, x) => (conds.push((d) => d[k] === x), b), gt: (k, x) => (conds.push((d) => d[k] > x), b), lt: (k, x) => (conds.push((d) => d[k] < x), b) }; if (f) f(b); return api; },
      order: () => api,
      first: async () => all()[0] ?? null,
      take: async (n) => all().slice(0, n),
      collect: async () => all(),
    };
    return api;
  };
  const db = {
    query, get: async (id) => { const [t, i] = find(id); return i < 0 ? null : rows(t)[i]; },
    insert: async (t, d) => { const _id = `${t}|${next++}`; rows(t).push({ _creationTime: clock(), ...d, _id }); return _id; },
    patch: async (id, p) => { const [t, i] = find(id); Object.assign(rows(t)[i], p); },
    delete: async (id) => { const [t, i] = find(id); rows(t).splice(i, 1); },
    system: { get: async (id) => files[id] ?? null },
  };
  return { tables, ctx: { db, storage: { delete: async () => {} } } };
}

// ─── 1. Image envoyée par son adresse, sans base64 ───────────────────────────────────────────────────────────────
{
  fresh();
  reply = () => message({ type: "demo_ecran", text: "Texte à l'écran" });
  const t = actionCtx({ takeLease: true, claimVideoAi: [V1], coverLookup: { url: STORED, handle: null, size: 24_000, type: "image/webp" }, aiLeft: false });
  await quiet(() => ai.fillVideos.handler(t.ctx, {}));
  const sent = wire[0]?.body?.messages?.[0]?.content ?? [];
  const img = sent.find((b) => b.type === "image");
  ok(wire.length === 1 && img?.source?.type === "url" && img.source.url === STORED && Object.keys(img.source).sort().join() === "type,url",
    `vidéo : l'image part à Claude par son adresse de stockage (${JSON.stringify(img ?? null)})`);
  ok(wire.length === 1 && !/base64/i.test(wire[0].raw) && !/"data"\s*:/.test(wire[0].raw) && !/"media_type"\s*:/.test(wire[0].raw),
    `vidéo : aucun base64 dans la requête envoyée à l'API (${wire.length ? wire[0].raw.length + " octets" : "aucune requête"})`);
  ok(elsewhere.length === 0, `vidéo : l'action ne télécharge pas l'image elle-même (${elsewhere.join(", ") || "aucun téléchargement"})`);
  const saved = t.saves.find((x) => x.videoId === V1);
  ok(saved?.ok === true && saved.type === "demo_ecran" && saved.text === "Texte à l'écran", `vidéo : lecture rangée comme avant (${JSON.stringify(saved ?? null)})`);
}

// ─── 2. Image trop petite (taille lue dans _storage) ou format que Claude ne lit pas : pas envoyée, un essai ──────────
{
  // La taille vient du fichier rangé (_storage), par coverLookup : rien n'est téléchargé pour la connaître.
  const m = memDb({ petit: { contentType: "image/webp", size: 300 }, grand: { contentType: "image/webp", size: 24_000 } });
  await m.ctx.db.insert("media", { key: `v:${V1}`, storageId: "petit", url: STORED + "-petit", at: 1 });
  await m.ctx.db.insert("media", { key: `v:${V2}`, storageId: "grand", url: STORED, at: 1 });
  const small = await store.coverLookup.handler(m.ctx, { id: V1 }), big = await store.coverLookup.handler(m.ctx, { id: V2 });
  ok(small?.url === STORED + "-petit" && small.size === 300 && small.type === "image/webp" && big?.size === 24_000,
    `coverLookup rend la taille et le type du fichier rangé, lus dans _storage (${JSON.stringify(small)})`);
  const a = memDb({ ph: { contentType: "image/png", size: 120 } });
  await a.ctx.db.insert("media", { key: "a:compte-test", storageId: "ph", url: STORED + "-photo", at: 1 });
  const av = await store.avatarLookup.handler(a.ctx, { handle: "compte-test" });
  ok(av?.known === true && av.url === STORED + "-photo" && av.size === 120 && av.type === "image/png", `avatarLookup aussi (${JSON.stringify(av)})`);
  for (const [label, found] of [["300 octets", small], ["format AVIF", { url: STORED, handle: null, size: 24_000, type: "image/avif" }]]) {
    fresh();
    const t = actionCtx({ takeLease: true, claimVideoAi: [V1], coverLookup: found, aiLeft: false });
    await quiet(() => ai.fillVideos.handler(t.ctx, {}));
    const saved = t.saves.find((x) => x.videoId === V1);
    ok(wire.length === 0 && elsewhere.length === 0 && saved?.ok === false && !saved.retry && !saved.wait && !saved.unshown && !saved.gone,
      `image ${label} : pas envoyée à Claude, un essai compté, comme avant (${wire.length} appel(s) à l'API, ${JSON.stringify(saved ?? null)})`);
  }
}

// ─── 3. Anthropic n'a pas pu télécharger l'image (400) : reprise plus tard, pas un échec définitif ───────────────────
{
  const cases = [
    ["400 media_download_failed", () => apiError(400, "invalid_request_error", "media_download_failed"), true],
    ["400 organization_url_fetch_disabled", () => apiError(400, "invalid_request_error", "organization_url_fetch_disabled"), true],
    ["400 sans code (requête invalide)", () => apiError(400, "invalid_request_error", null), false],
  ];
  for (const [label, r, retry] of cases) {
    fresh();
    reply = r;
    const t = actionCtx({ takeLease: true, claimVideoAi: [V1], coverLookup: { url: STORED, handle: null, size: 24_000, type: "image/jpeg" }, aiLeft: false });
    await quiet(() => ai.fillVideos.handler(t.ctx, {}));
    const saved = t.saves.find((x) => x.videoId === V1);
    ok(wire.length === 1 && saved?.ok === false && !!saved.retry === retry,
      `${label} : ${retry ? "reprise sans essai compté" : "un essai compté (ce n'est pas une image injoignable)"} (${JSON.stringify(saved ?? null)})`);
  }
  // Et la file : la reprise ne compte pas d'essai (un silence), comme une erreur passagère.
  const m = memDb();
  const now = 1_900_000_000_000;
  await m.ctx.db.insert("videoAi", { videoId: V1, done: false, tries: 0, at: now, _creationTime: now - 1000 });
  await store.saveVideoAi.handler(m.ctx, { items: [{ videoId: V1, ok: false, retry: true }], now });
  const row = m.tables.videoAi[0];
  ok(row.tries === 0 && row.quiet === 1, `400 sur l'image : la vidéo reste en file sans essai compté (tries ${row.tries}, silences ${row.quiet})`);
  // Genre : même règle.
  fresh();
  reply = () => apiError(400, "invalid_request_error", "media_download_failed");
  const g = actionCtx({ takeLease: true, claimGender: [{ handle: "compte-test", ids: [V1], since: Date.now() }], coverLookup: { url: STORED, handle: null, size: 24_000, type: "image/jpeg" },
    avatarLookup: { known: true, url: STORED + "-photo", size: 9_000, type: "image/webp" }, aiLeft: false });
  await quiet(() => ai.fillGender.handler(g.ctx, {}));
  const gs = g.saves.find((x) => x.handle === "compte-test");
  ok(wire.length === 1 && gs?.retry === true && !gs.ok, `genre, 400 media_download_failed : reprise sans essai compté (${JSON.stringify(gs ?? null)})`);
}

// ─── 4. Miniature pas encore rangée : plus de covers.ensure, attente sans essai, reprise au passage suivant ───────────
{
  fresh();
  const t = actionCtx({ takeLease: true, claimVideoAi: [V1], coverLookup: { url: null, handle: "compte-test", miss: false }, aiLeft: false,
    ensure: { url: STORED, gone: false } });
  await quiet(() => ai.fillVideos.handler(t.ctx, {}));
  const saved = t.saves.find((x) => x.videoId === V1);
  ok(!t.calls.includes("ensure") && !t.args.some(([p]) => p === "covers.ensure"), `coverFor n'appelle plus covers.ensure (appels : ${[...new Set(t.calls)].join(", ")})`);
  ok(wire.length === 0 && elsewhere.length === 0, "miniature pas encore rangée : ni API, ni TikTok, ni téléchargement");
  ok(saved?.wait === true && !saved.retry && !saved.ok && !saved.gone && !saved.unshown, `miniature pas encore rangée : rendue « en attente », pas en échec ni en silence (${JSON.stringify(saved ?? null)})`);
  // Dans la file : aucun essai ni silence compté ; reprise dans AI_WAIT_MS (2 h), pas dans 6 h ; ni la chaîne en cours ni
  // la tâche du quart d'heure ne la revoient pendant la copie (une relecture de page et une écriture par vidéo et par passage).
  const now = 1_900_000_000_000;
  const m = memDb({}, () => now);
  await m.ctx.db.insert("videoAi", { videoId: V1, done: false, tries: 0, at: now });
  await store.saveVideoAi.handler(m.ctx, { items: [{ videoId: V1, ok: false, wait: true }], now });
  const row = m.tables.videoAi[0];
  ok(row.tries === 0 && !row.quiet, `en file : aucun essai ni silence compté (tries ${row.tries}, silences ${row.quiet ?? 0})`);
  const soon = await store.claimVideoAi.handler(m.ctx, { limit: 10, now: now + 1000, max: null });
  const left = await store.aiLeft.handler(m.ctx, { table: "videoAi", now: now + 1000 });
  ok(soon.length === 0 && left === false, `la chaîne en cours ne la reprend pas aussitôt (réservée : ${soon.length}, il en reste : ${left})`);
  const quart = await store.claimVideoAi.handler(m.ctx, { limit: 10, now: now + 15 * 60_000 + 1000, max: null });
  ok(quart.length === 0 && WAIT >= 2 * 3_600_000, `la tâche du quart d'heure suivante ne la revoit pas pendant la copie (réservée : ${quart.length}, attente ${Math.round(WAIT / 60_000)} min)`);
  const later = await store.claimVideoAi.handler(m.ctx, { limit: 10, now: now + WAIT + 1000, max: null });
  ok(later.join() === V1 && WAIT < RETRY, `reprise ${Math.round(WAIT / 60_000)} min plus tard, avant les 6 h d'un silence de TikTok`);
  // Copie notée en échec (mediaMiss, TikTok l'a dite disparue ou sans miniature) : un essai, pas d'attente.
  fresh();
  const x = actionCtx({ takeLease: true, claimVideoAi: [V1], coverLookup: { url: null, handle: "compte-test", miss: true }, aiLeft: false, ensure: { url: null, gone: false, blank: true } });
  await quiet(() => ai.fillVideos.handler(x.ctx, {}));
  const xs = x.saves.find((y) => y.videoId === V1);
  ok(xs?.ok === false && !xs.wait && !xs.retry && !x.calls.includes("ensure"), `copie notée en échec : un essai compté, pas d'attente (${JSON.stringify(xs ?? null)})`);
  const mm = memDb();
  await mm.ctx.db.insert("boards", { key: `video:${V1}`, data: { handle: "compte-test" } });
  const pending = await store.coverLookup.handler(mm.ctx, { id: V1 });
  await mm.ctx.db.insert("mediaMiss", { key: `v:${V1}`, at: 1 });
  const missed = await store.coverLookup.handler(mm.ctx, { id: V1 });
  const gone = await store.coverLookup.handler(mm.ctx, { id: V2 });
  ok(pending.url === null && pending.handle === "compte-test" && pending.miss === false && missed.miss === true && gone.handle === null,
    `coverLookup distingue « pas encore rangée », « copie en échec » et « plus montrée » (${JSON.stringify([pending, missed, gone])})`);
  // Rien ne reste bloqué : une miniature toujours absente au-delà de AI_WAIT_MAX_MS compte comme un silence de TikTok
  // (un essai au 6e), et la vidéo finit abandonnée (3 essais) au lieu d'être reprise pour toujours.
  const o = memDb();
  await o.ctx.db.insert("videoAi", { videoId: V1, done: false, tries: 0, at: 0, _creationTime: now - WAIT_MAX - 1000 });
  let passes = 0;
  for (let k = 0; k < 40; k++) {
    const at = now + k * RETRY + k;
    const ids = await store.claimVideoAi.handler(o.ctx, { limit: 10, now: at, max: null });
    if (!ids.length) break;
    passes++;
    await store.saveVideoAi.handler(o.ctx, { items: [{ videoId: V1, ok: false, wait: true }], now: at });
  }
  const orow = o.tables.videoAi[0];
  ok(orow.tries === 3 && passes === 18, `miniature jamais rangée : comptée comme un silence au-delà de ${Math.round(WAIT_MAX / 86_400_000)} j, abandonnée après ${passes} reprises (tries ${orow.tries})`);
  // 18/12/2026, une synchro toutes les deux semaines : une miniature que la copie d'un passage n'a pas rangée l'est à
  // celle du passage suivant, quatorze nuits plus tard, après ~5 h de synchro et ~36 h de copie. Entrée en file à la fin
  // d'une copie, elle attend toujours, sans essai compté, 15 j 18 h plus tard : rien ne se perd entre deux synchros.
  const { NUITS_PAR_SYNCHRO } = await load("syncCadence");
  const w = memDb();
  await w.ctx.db.insert("videoAi", { videoId: V1, done: false, tries: 0, at: now, _creationTime: now - 14 * 86_400_000 - 42 * 3_600_000 });
  await store.saveVideoAi.handler(w.ctx, { items: [{ videoId: V1, ok: false, wait: true }], now });
  const wrow = w.tables.videoAi[0];
  ok(WAIT_MAX >= (NUITS_PAR_SYNCHRO + 2) * 86_400_000 && wrow.tries === 0 && !wrow.quiet,
    `une nuit sur ${NUITS_PAR_SYNCHRO} : attente des miniatures ${Math.round(WAIT_MAX / 86_400_000)} j, une vidéo en file depuis 15 j 18 h attend encore la copie (tries ${wrow.tries}, silences ${wrow.quiet ?? 0})`);
}

// ─── 5. Genre : un compte attend ses miniatures pas encore rangées, sans essai ni photo de profil demandée ───────────
{
  fresh();
  const covers = { [V1]: { url: STORED, handle: null, size: 24_000, type: "image/webp" }, [V2]: { url: null, handle: "compte-test", miss: false } };
  const answers = (since) => ({ takeLease: true, claimGender: [{ handle: "compte-test", ids: [V1, V2], since }], coverLookup: (a) => covers[a.id],
    avatarLookup: { known: true, url: STORED + "-photo", size: 9_000, type: "image/webp" }, aiLeft: false, ensure: { url: STORED, gone: false } });
  const t = actionCtx(answers(Date.now() - 60_000));
  await quiet(() => ai.fillGender.handler(t.ctx, {}));
  const saved = t.saves.find((x) => x.handle === "compte-test");
  ok(saved?.wait === true && !saved.ok && !saved.retry && wire.length === 0, `genre, une miniature pas encore rangée : le compte attend, sans essai ni appel à l'API (${JSON.stringify(saved ?? null)})`);
  ok(!t.calls.includes("ensure") && !t.calls.includes("avatarLookup") && !t.calls.includes("ensureAvatar"), `genre en attente : ni covers.ensure, ni photo de profil demandée (${[...new Set(t.calls)].join(", ")})`);
  // Entré dans la file depuis plus de AI_WAIT_MAX_MS : lu sur les miniatures rangées, toutes par leur adresse.
  fresh();
  reply = () => message({ covers: [true], gender: "femme" });
  const o = actionCtx(answers(Date.now() - WAIT_MAX - 60_000));
  await quiet(() => ai.fillGender.handler(o.ctx, {}));
  const os_ = o.saves.find((x) => x.handle === "compte-test");
  const imgs = (wire[0]?.body?.messages?.[0]?.content ?? []).filter((b) => b.type === "image");
  ok(os_?.ok === true && os_.covers === 1 && !o.calls.includes("ensure"), `genre, au-delà de l'attente : lu sur les miniatures rangées (${JSON.stringify(os_ ?? null)})`);
  ok(imgs.length === 2 && imgs.every((b) => b.source?.type === "url") && !/base64/i.test(wire[0]?.raw ?? "base64") && elsewhere.length === 0,
    `genre : photo de profil et miniatures envoyées par leur adresse, sans base64 (${imgs.map((b) => b.source?.type).join(", ")})`);
  // Photo de profil copiée à l'instant (covers.ensureAvatar, inchangé) : taille relue dans _storage ; minuscule, pas envoyée.
  fresh();
  let looks = 0;
  const p = actionCtx({ takeLease: true, claimGender: [{ handle: "compte-test", ids: [V1], since: Date.now() }], coverLookup: covers[V1],
    avatarLookup: () => (looks++ ? { known: true, url: STORED + "-photo", size: 120, type: "image/png" } : { known: true, url: null }),
    ensureAvatar: { url: STORED + "-photo", gone: false }, aiLeft: false });
  reply = () => message({ covers: [true], gender: "femme" });
  await quiet(() => ai.fillGender.handler(p.ctx, {}));
  const pimgs = (wire[0]?.body?.messages?.[0]?.content ?? []).filter((b) => b.type === "image");
  ok(p.calls.includes("ensureAvatar") && looks === 2 && pimgs.length === 1 && pimgs[0].source?.url === STORED && elsewhere.length === 0,
    `photo de profil copiée à l'instant : taille relue dans _storage, 120 octets, pas envoyée (${looks} lecture(s), ${pimgs.map((b) => b.source?.url).join(", ")})`);
  // La file : claimGender rend la date d'entrée ; l'attente ne compte ni essai ni silence.
  const now = 1_900_000_000_000;
  const m = memDb({}, () => now - 5000);
  await m.ctx.db.insert("accountAi", { handle: "compte-test", done: false, ids: [V1], tries: 0, at: 0, v: 3 });
  const claimed = await store.claimGender.handler(m.ctx, { limit: 10, now, max: null });
  ok(claimed[0]?.since === now - 5000, `claimGender rend l'entrée dans la file (${JSON.stringify(claimed[0] ?? null)})`);
  await store.saveGender.handler(m.ctx, { items: [{ handle: "compte-test", ok: false, wait: true }], now });
  const row = m.tables.accountAi[0];
  const again = await store.claimGender.handler(m.ctx, { limit: 10, now: now + WAIT + 1000, max: null });
  ok(row.tries === 0 && !row.quiet && again.length === 1, `genre en file : aucun essai ni silence compté, repris au passage suivant (tries ${row.tries}, silences ${row.quiet ?? 0})`);
}

// ─── 6. La lecture IA part à la fin de la copie, plus à +10 min de la fin de synchro ─────────────────────────────────
{
  const ai0 = (s) => ["radarAi.fillVideos", "radarAi.fillGender"].every((f) => s.some(([p, , ms]) => p === f && ms === 0));
  const anyAi = (s) => s.some(([p]) => p.startsWith("radarAi."));
  // Dernier maillon : liste copiée en entier.
  globalThis.__copyImage = async (_c, key) => ({ key, storageId: "s", url: "https://x/" + key });
  const last = actionCtx({ takeLease: true });
  await quiet(() => sync.copyMedia.handler(last.ctx, { items: [{ key: `v:${V1}`, src: `ttpage:compte-test/${V1}` }] }));
  ok(ai0(last.scheduled) && !last.scheduled.some(([p]) => p === "radarSync.copyMedia"), `dernier maillon de copyMedia : lecture IA des vidéos et du genre lancée aussitôt (${last.scheduled.map(([p, , ms]) => `${p} ${ms} ms`).join(", ")})`);
  // Maillon intermédiaire (le temps de l'action est épuisé) : la copie continue, pas encore de lecture IA.
  const realNow = Date.now;
  let clock = 1_900_000_000_000;
  Date.now = () => clock;
  globalThis.__copyImage = async (_c, key) => { clock += 60_000; return { key, storageId: "s", url: "https://x/" + key }; };
  const mid = actionCtx({ takeLease: true });
  const items = Array.from({ length: 40 }, (_, i) => ({ key: `v:${7400000000000000100n + BigInt(i)}`, src: `ttpage:compte-test/${i}` }));
  await quiet(() => sync.copyMedia.handler(mid.ctx, { items }));
  Date.now = realNow;
  ok(mid.scheduled.some(([p]) => p === "radarSync.copyMedia") && !anyAi(mid.scheduled), `maillon intermédiaire : la copie continue, pas de lecture IA (${mid.scheduled.map(([p]) => p).join(", ")})`);
  // Bail refusé (synchro en cours) : la copie reprend plus tard, pas de lecture IA.
  const refused = actionCtx({ takeLease: false });
  await quiet(() => sync.copyMedia.handler(refused.ctx, { items: items.slice(0, 1) }));
  ok(!anyAi(refused.scheduled), "copie refusée (synchro en cours) : pas de lecture IA");

  // Fin de synchro (runFinish) : avec des images à copier, la lecture IA n'est plus planifiée à +10 min ; sans rien à
  // copier, elle part comme avant.
  const finish = async (need) => {
    const files = {
      gt: { keys: ["apps"], used: ["icon:a"], need, written: 1, refused: [], biggest: [500, "apps"], inParts: 0, heap: 100, rss: 200, accounts: [], newSlides: [], newAi: [V1],
        files: [{ videos: 1, written: 1, refused: [], heap: 100, rss: 200, biggest: [500, "apps"], inParts: 0 }] },
      pt: { keys: [], written: 0, refused: [], biggest: [0, ""], inParts: 0, heap: 50, rss: 100 },
    };
    const t = actionCtx({
      getStage: { now: 1, sizes: {}, globals: { apps: ["fa"] }, outs: [], tails: [], extra: ["gt", "pt"], globalTail: "gt", pagesTail: "pt" },
      mediaPage: { items: [["icon:a", "u"]], cursor: "", done: true }, boardKeys: { keys: ["apps"], hashes: [], cursor: "", done: true },
      dropMedia: () => null, dropBoards: () => [], langPage: { items: [], cursor: "", done: true },
    });
    t.ctx.storage.get = async (id) => (files[id] ? new Blob([JSON.stringify(files[id])]) : null);
    await quiet(() => sync.runFinish.handler(t.ctx, { id: "run1" }));
    return t;
  };
  const withCopy = await finish([[`v:${V1}`, `ttpage:compte-test/${V1}`]]);
  ok(withCopy.scheduled.some(([p]) => p === "radarSync.copyMedia") && !anyAi(withCopy.scheduled),
    `fin de synchro avec des images à copier : copie lancée, lecture IA laissée au dernier maillon de la copie (${withCopy.scheduled.map(([p, , ms]) => `${p} ${ms} ms`).join(", ")})`);
  const noCopy = await finish([]);
  ok(!noCopy.scheduled.some(([p]) => p === "radarSync.copyMedia") && ["radarAi.fillVideos", "radarAi.fillGender"].every((f) => noCopy.scheduled.some(([p]) => p === f)),
    `fin de synchro sans rien à copier : lecture IA planifiée comme avant (${noCopy.scheduled.map(([p, , ms]) => `${p} ${ms} ms`).join(", ")})`);
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fail ? `${fail} échec(s)` : "tout passe");
process.exit(fail ? 1 : 0);
