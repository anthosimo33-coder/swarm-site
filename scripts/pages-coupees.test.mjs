// Pages vidéo coupées en partie stable et partie vivante (14/12/2026, convex/videoLive.ts). Les vraies fonctions de
// convex/ (écriture radarSync.writePages, rangement radarStore.saveBoards/dropBoards, lecture boards.get), empaquetées
// par esbuild (Convex remplacé par des doublures), sur une base en mémoire, avec les pages d'un export inventé
// (scripts/radar-fixture.mjs). Ce qui est prouvé : la page servie est exactement celle qu'aurait servie une page rangée
// entière, y compris son heure (`updatedAt`), avant comme après la coupe ; seules les parties vivantes sont réécrites
// quand seuls les chiffres bougent ; les deux parties s'écrivent et s'effacent ensemble.
// Usage : npm run test:coupees   (ou node scripts/pages-coupees.test.mjs <dossier convex>, pour la contre-épreuve)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const { build } = require("esbuild");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "convex"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "coupees-"));

// Doublures : fonctions Convex = leur définition ; `internal.x.y` = { __path: "x.y" } ; session = ctx.userId.
const STUBS = {
  server: "export const internalAction = (c) => c, internalQuery = (c) => c, internalMutation = (c) => c, action = (c) => c, query = (c) => c, mutation = (c) => c, httpAction = (f) => f;",
  api: "const ref = (p) => new Proxy({}, { get: (_t, k) => (k === '__path' ? p.join('.') : ref([...p, String(k)])) }); export const internal = ref([]), api = ref([]);",
  imageCopy: "export const appStoreHit = async () => null, appStoreLookup = async () => null, copyImage = async () => null, shrink = async () => null;",
  session: "export const liveUserId = async (ctx) => ctx.userId ?? null;",
};
async function load(name) {
  const out = path.join(tmp, `${name}.mjs`);
  await build({
    entryPoints: [path.join(dir, `${name}.ts`)], bundle: true, platform: "node", format: "esm", target: "node20", outfile: out, logLevel: "error",
    external: ["sharp", "heic-convert"], nodePaths: [path.join(root, "node_modules")],
    plugins: [{ name: "stubs", setup(b) {
      b.onResolve({ filter: /(_generated\/(server|api)|\/imageCopy|^\.\/session)$/ }, (a) => ({ path: a.path.split("/").pop(), namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, (a) => ({ contents: STUBS[a.path], loader: "js" }));
    } }],
  });
  return import(pathToFileURL(out).href);
}

const SITE = "https://banc.convex.site";
process.env.CONVEX_SITE_URL = SITE;
process.env.COVER_SECRET = "banc-de-test"; // adresses signées, comme en prod (convex/coverSign.ts)
const fx = await import("./radar-fixture.mjs");
const [sync, store, boards, sign, quota, models] = await Promise.all(["radarSync", "radarStore", "boards", "coverSign", "boardQuota", "radarModels"].map(load));
fs.rmSync(tmp, { recursive: true, force: true });
// L'écriture cadencée (3 Mo/s) : immédiate ici.
const realTimeout = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...a) => realTimeout(f, ms > 20 ? 0 : ms, ...a);

let fail = 0;
const ok = (cond, msg) => { console.log((cond ? "OK   " : "ÉCHEC") + " " + msg); if (!cond) fail++; };
const quiet = async (f) => { const log = console.log; console.log = () => {}; try { return await f(); } finally { console.log = log; } };

/**
 * Base en mémoire, octets comptés comme Convex les compte (banc du 14/12/2026 sur un backend Convex local) : un
 * document lu (requête, get) ou effacé est lu ; un patch relit l'ancien et écrit le nouveau ; un insert écrit.
 */
function memDb() {
  const tables = {}, io = { read: {}, write: {} };
  const kind = (t, d) => (t === "boards" && typeof d?.key === "string" ? `${t}:${d.key.split(":")[0]}` : t); // boards:video, boards:vivant…
  let next = 1;
  const rows = (t) => (tables[t] ??= []);
  const size = (d) => JSON.stringify(d).length;
  const add = (k, t, n) => { io[k][t] = (io[k][t] ?? 0) + n; };
  const count = (t, d) => { add("read", kind(t, d), size(d)); return d; };
  const find = (id) => { const t = String(id).split("|")[0]; return [t, rows(t).findIndex((d) => d._id === id)]; };
  const query = (t) => {
    const conds = [];
    let desc = false;
    const all = () => { const r = rows(t).filter((d) => conds.every((c) => c(d))).sort((p, q) => (p.i ?? 0) - (q.i ?? 0)); return desc ? r.reverse() : r; };
    const api = {
      withIndex: (_i, f) => { const b = { eq: (k, x) => (conds.push((d) => d[k] === x), b) }; if (f) f(b); return api; },
      order: (o) => { desc = o === "desc"; return api; },
      first: async () => { const d = all()[0]; return d ? count(t, d) : null; },
      unique: async () => { const d = all()[0]; return d ? count(t, d) : null; },
      take: async (n) => all().slice(0, n).map((d) => count(t, d)),
      collect: async () => all().map((d) => count(t, d)),
      paginate: async ({ cursor, numItems }) => { const a = all(), i = Number(cursor || 0); return { page: a.slice(i, i + numItems).map((d) => count(t, d)), continueCursor: String(i + numItems), isDone: i + numItems >= a.length }; },
    };
    return api;
  };
  const db = {
    query,
    get: async (id) => { const [t, i] = find(id); return i < 0 ? null : count(t, rows(t)[i]); },
    insert: async (t, d) => { const _id = `${t}|${next++}`; rows(t).push({ _id, ...d }); add("write", kind(t, d), size(d)); return _id; },
    patch: async (id, p) => {
      const [t, i] = find(id);
      if (i < 0) throw new Error(`Update on nonexistent document ID ${id}`);
      add("read", kind(t, rows(t)[i]), size(rows(t)[i]));
      for (const [k, x] of Object.entries(p)) if (x === undefined) delete rows(t)[i][k]; else rows(t)[i][k] = x;
      add("write", kind(t, rows(t)[i]), size(rows(t)[i]));
    },
    delete: async (id) => { const [t, i] = find(id); if (i < 0) return; add("read", kind(t, rows(t)[i]), size(rows(t)[i])); rows(t).splice(i, 1); },
  };
  return { tables, io, db };
}

/**
 * Un passage d'écriture (radarSync.writePages) sur la base : les appels à saveBoards reçus, notés. `max` : au-delà de ce
 * nombre de documents, l'appel est refusé comme Convex refuse une valeur trop grosse (writePages coupe alors le lot).
 */
async function pass(m, docs, now, max = Infinity) {
  const calls = [];
  const handlers = { saveBoards: store.saveBoards, boardHashes: store.boardHashes };
  const run = async (r, a) => {
    const fn = r.__path.split(".").pop();
    if (fn === "saveBoards" && a.items.length > max) throw new Error(`Value is too large (${a.items.length} documents > maximum size 1 MiB)`);
    if (fn === "saveBoards") calls.push(a.items.map((x) => x.key));
    // Les arguments passent la frontière de Convex : un champ `undefined` n'arrive pas.
    return handlers[fn].handler({ db: m.db }, JSON.parse(JSON.stringify(a)));
  };
  const ctx = { runQuery: run, runMutation: run };
  const w = await quiet(() => sync.writePages(ctx, new Map(docs), new Map(), now, Date.now()));
  return { calls, keys: w.keys, written: w.written };
}

/** La page servie par boards.get à un abonné (laissez-passer valable), telle que l'app la reçoit. */
async function served(m, key) {
  const userId = "u1";
  const db = { ...m.db, get: async (id) => (id === userId ? { pro: true } : m.db.get(id)) };
  const pass = quota.passFor(userId, key, Date.now() + 3_600_000);
  return boards.get.handler({ userId, db }, { key, pass });
}

/** Ce qu'une page rangée entière aurait servi (avant la coupe) : la page signée, sans sa marque, à l'heure de sa dernière écriture. */
const expected = (d, updatedAt) => {
  const { _signed, ...rest } = sign.signedPage(d, SITE);
  return updatedAt === undefined || !("updatedAt" in rest) ? rest : { ...rest, updatedAt };
};
/** L'empreinte d'une page, sans son heure (comme radarSync.hashLen) : changée ou non d'un passage à l'autre. */
const sans = (d) => { const { updatedAt, ...r } = sign.signedPage(d, SITE); return JSON.stringify(r); };

// Les pages d'un export inventé, et le passage suivant : chiffres des vidéos changés (vues, relevés) pour une vidéo sur
// deux, rien d'autre.
const raw = fx.fixtureRaw();
const T1 = fx.NOW, T2 = fx.NOW + 3 * 86_400_000;
const pages1 = fx.boardsOf(models, raw, fx.syncOpts());
const raw2 = structuredClone(raw);
raw2.trackedVideos.forEach((v, i) => { if (i % 2) { v.views += 1000 + i; v.snapshots = [...v.snapshots, { at: T2 - 86_400_000, views: v.views }]; } });
const pages2 = fx.boardsOf(models, raw2, fx.syncOpts());
for (const d of pages2.values()) if (d && typeof d === "object" && "updatedAt" in d) d.updatedAt = T2;
// Et une page dont seule la partie stable change (une lecture IA arrivée entre deux passages) : sa légende.
const LIVE_FIELDS = ["views", "x", "likes", "comments", "shares", "saves", "snapshots", "fans", "normal", "playlist"];
const legende = [...pages2.keys()].find((k) => k.startsWith("video:") && LIVE_FIELDS.every((f) => JSON.stringify(pages1.get(k)[f]) === JSON.stringify(pages2.get(k)[f])));
pages2.get(legende).caption = "Légende relue";
const videoKeys = [...pages1.keys()].filter((k) => k.startsWith("video:"));
const live = (k) => `vivant:${k}`;

// ─── 1. Premier passage : chaque page vidéo rangée en deux documents, écrits dans le même appel ──────────────────────
const m = memDb();
const p1 = await pass(m, pages1, T1);
const row = (k) => (m.tables.boards ?? []).find((r) => r.key === k);
const coupees = videoKeys.filter((k) => row(k)?.data?._vivant === 1 && row(live(k)));
ok(videoKeys.length > 100 && coupees.length === videoKeys.length, `pages vidéo rangées en partie stable (marquée) et partie vivante (${coupees.length}/${videoKeys.length})`);
// Le passage rend ses pages (la fin du passage efface ce qui n'y est plus) : une clé par page, pas une de plus par vidéo.
ok(p1.keys.length === pages1.size && !p1.keys.some((k) => k.startsWith("vivant:")), `le passage cite ses pages, pas les parties vivantes (${p1.keys.length} clés pour ${pages1.size} pages)`);
const seules = p1.calls.flatMap((c) => c.filter((k) => k.startsWith("video:") && !c.includes(live(k))));
ok(p1.calls.length > 1 && !seules.length, `jamais une partie stable sans sa partie vivante dans un appel à saveBoards (${p1.calls.length} appels${seules.length ? ` ; seules : ${seules.slice(0, 3).join(", ")}` : ""})`);
// Un lot qui se ferme pile entre les deux parties : 399 petites pages, puis une page vidéo (BATCH_ITEMS = 400).
{
  // Un champ vivant `undefined` (jamais rangé) : absent de la page servie, comme avant, pas `null`.
  const page = { updatedAt: T1, id: "7000000000001", views: 1, x: undefined, caption: "c" };
  const bord = new Map([...Array.from({ length: 399 }, (_, i) => [`creator:z${i}`, { i }]), ["video:7000000000001", page]]);
  const mb = memDb();
  const b = await pass(mb, bord, T1);
  const at = b.calls.map((c) => [c.includes("video:7000000000001"), c.includes("vivant:video:7000000000001")]);
  ok(b.calls.flat().length === 401 && at.some(([x]) => x) && at.every(([x, y]) => x === y), `lot plein au milieu d'une page vidéo : ses deux parties dans le même appel (${b.calls.map((c) => c.length).join(" + ")} documents)`);
  const got = JSON.stringify(await served(mb, "video:7000000000001"));
  ok(got === JSON.stringify(expected(page, T1)), `champ vivant absent (undefined) : absent de la page servie (${got})`);
}
// Un lot refusé par Convex (valeur trop grosse) est coupé en deux, puis encore : jamais entre les deux parties d'une page.
{
  const sept = new Map(Array.from({ length: 7 }, (_, i) => [`video:700000000010${i}`, { id: `700000000010${i}`, views: i, caption: "c" }]));
  const r = await pass(memDb(), sept, T1, 5);
  const seulesR = r.calls.flatMap((c) => c.filter((k) => k.startsWith("video:") && !c.includes(live(k))));
  ok(r.calls.flat().length === 14 && r.calls.every((c) => c.length <= 5) && !seulesR.length, `lot refusé puis coupé : jamais entre les deux parties d'une page (${r.calls.map((c) => c.length).join(" + ")} documents${seulesR.length ? ` ; seules : ${seulesR.join(", ")}` : ""})`);
}
const vivantes = videoKeys.map((k) => row(live(k))?.data).filter(Boolean);
ok(vivantes.every((d) => Object.keys(d).every((f) => ["updatedAt", "views", "x", "likes", "comments", "shares", "saves", "snapshots", "fans", "normal", "playlist"].includes(f)))
  && videoKeys.every((k) => !("avatar" in (row(live(k))?.data ?? {})) && !("cover" in (row(live(k))?.data ?? {}))),
  "la partie vivante ne porte que les chiffres, la courbe, `x`, le compte et la suite de lecture ; aucune adresse d'image");

// ─── 2. La page servie : exactement celle d'une page rangée entière, pour toutes les pages ───────────────────────────
const differentes = async (pages, heure) => {
  const out = [];
  for (const [k, d] of pages) if (JSON.stringify(await served(m, k)) !== JSON.stringify(expected(d, heure(k)))) out.push(k);
  return out;
};
const d1 = await differentes(pages1, () => T1);
ok(!d1.length, `passage 1 : chaque page servie est identique à la page entière, champ pour champ et dans l'ordre (${pages1.size} pages${d1.length ? ` ; différentes : ${d1.slice(0, 3).join(", ")}` : ""})`);
ok((await served(m, live(videoKeys[0]))) === null, "la partie vivante ne se lit pas seule (boards.get rend null)");

// ─── 3. Passage suivant : seules les parties vivantes des pages dont les chiffres ont bougé sont réécrites ──────────
const before = { ...m.io.write };
const p2 = await pass(m, pages2, T2);
const sent = p2.calls.flat();
const changees = videoKeys.filter((k) => sans(pages1.get(k)) !== sans(pages2.get(k)));
const stablesEnvoyees = sent.filter((k) => k.startsWith("video:"));
ok(changees.length > 10 && stablesEnvoyees.join() === legende && changees.every((k) => k === legende || sent.includes(live(k))),
  `chiffres seuls changés : ${changees.length - 1} parties vivantes réécrites ; une seule partie stable, celle dont la légende change (${stablesEnvoyees.join(", ")})`);
ok(legende && !sent.includes(live(legende)), `légende seule changée : sa partie vivante n'est pas réécrite (${legende})`);
const ecrit = ["boards:video", "boards:vivant"].reduce((n, t) => n + (m.io.write[t] ?? 0) - (before[t] ?? 0), 0);
const entieres = changees.reduce((n, k) => n + JSON.stringify(sign.signedPage(pages2.get(k), SITE)).length, 0);
const stables = (m.io.write["boards:video"] ?? 0) - (before["boards:video"] ?? 0);
const uneStable = JSON.stringify(row(legende).data).length + 200;
ok(ecrit > 0 && stables > 0 && stables < uneStable && ecrit < entieres, `octets écrits pour les pages vidéo : ${ecrit} (dont ${stables} pour l'unique partie stable), ${entieres} si elles étaient réécrites entières`);
// L'heure servie : celle de la dernière écriture de la page entière, T2 si elle a changé, T1 sinon (y compris la page
// dont seule la partie stable a changé : sa partie vivante, elle, est restée à T1).
const d2 = await differentes(pages2, (k) => (sans(pages1.get(k)) === sans(pages2.get(k)) ? T1 : T2));
ok(!d2.length, `passage 2 : pages servies identiques, heure comprise (T2 si la page a changé, T1 sinon) (${d2.length ? d2.slice(0, 3).join(", ") : "toutes"})`);

// ─── 4. Transition : des pages rangées entières (code d'avant) servies telles quelles, puis coupées sans trou ───────
const t = memDb();
const entiere = [...pages1].map(([key, d]) => ({ key, hash: "avant-" + key, data: sign.signedPage(d, SITE) }));
for (let i = 0; i < entiere.length; i += 200) await store.saveBoards.handler({ db: t.db }, { items: entiere.slice(i, i + 200), now: T1 });
const servedT = async (k) => served(t, k);
const avant = [];
for (const [k, d] of pages1) if (JSON.stringify(await servedT(k)) !== JSON.stringify(expected(d, T1))) avant.push(k);
ok(!avant.length && !(t.tables.boards ?? []).some((r) => r.key.startsWith("vivant:")), `pages rangées entières (avant la coupe) : servies telles quelles (${avant.length ? avant.slice(0, 3).join(", ") : "toutes"})`);
await pass(t, pages2, T2);
const apres = [];
for (const [k, d] of pages2) if (JSON.stringify(await servedT(k)) !== JSON.stringify(expected(d, T2))) apres.push(k);
ok(!apres.length && videoKeys.every((k) => (t.tables.boards ?? []).find((r) => r.key === k)?.data?._vivant === 1),
  `passage suivant : toutes coupées, mêmes pages servies (heure du passage : la page change de forme) (${apres.length ? apres.slice(0, 3).join(", ") : "toutes"})`);

// ─── 5. Partie vivante absente (page en cours d'écriture ou d'effacement) : rien plutôt qu'une page sans chiffres ────
const k0 = videoKeys[0];
const liveRow = m.tables.boards.findIndex((r) => r.key === live(k0));
const gardee = m.tables.boards.splice(liveRow, 1)[0];
ok((await served(m, k0)) === null, "partie vivante absente : boards.get rend null, jamais une page aux chiffres vides");
m.tables.boards.push(gardee);

// ─── 6. Une page vidéo effacée part avec sa partie vivante (fin du passage, radarStore.dropBoards) ───────────────────
await store.dropBoards.handler({ db: m.db }, { keys: [k0] });
const restes = [...(m.tables.boards ?? []), ...(m.tables.boardMeta ?? [])].filter((r) => r.key === k0 || r.key === live(k0));
ok(!restes.length && (m.tables.boards ?? []).some((r) => r.key === live(videoKeys[1])), `page vidéo effacée : ses deux documents et leurs empreintes partent, rien d'autre (${restes.map((r) => r.key).join(", ") || "rien ne reste"})`);

// ─── 7. Pages signées avec une autre clé (COVER_SECRET changé) : re-signées à la lecture, comme une page entière ─────
{
  const r = memDb();
  process.env.COVER_SECRET = "ancienne-cle";
  await pass(r, pages1, T1);
  const old = new Map([...pages1].map(([k, d]) => [k, sign.signedPage(d, SITE)]));
  process.env.COVER_SECRET = "banc-de-test";
  const diff = [];
  for (const [k, full] of old) {
    // boards.ready sur la page entière d'avant : marque retirée, adresses signées de nouveau avec la clé en cours.
    const { _signed, ...rest } = full && typeof full === "object" ? full : {};
    const want = full && typeof full === "object" ? sign.signMedia(rest, SITE).data : full;
    if (JSON.stringify(await served(r, k)) !== JSON.stringify(want)) diff.push(k);
  }
  ok(!diff.length && /cover\//.test(JSON.stringify(await served(r, videoKeys[0]))), `clé de signature changée : pages coupées re-signées à la lecture, identiques aux pages entières re-signées (${diff.length ? diff.slice(0, 3).join(", ") : "toutes"})`);
}

globalThis.setTimeout = realTimeout;
console.log(fail ? `${fail} échec(s)` : "tout passe");
process.exit(fail ? 1 : 0);
