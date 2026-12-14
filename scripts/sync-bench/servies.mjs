// Les pages telles que l'app les reçoit, après un banc lancé avec BENCH_PAGES=1 (run.mjs) : les écritures gardées
// (pages-<étiquette>-xN.jsonl) rejouées dans les vrais radarStore.saveBoards et dropBoards d'une version de convex/, sur
// une base en mémoire, puis chaque page lue par le vrai boards.get de la même version (abonné, laissez-passer valable).
//   node scripts/sync-bench/servies.mjs <pages.jsonl> <dossier convex> <sortie.json> [passages à rejouer]
// Sortie : { clé: [empreinte de la page servie sans son heure, heure de la page (updatedAt)] }, pour comparer deux
// versions page pour page. Affiche aussi, par passage, les octets lus et écrits par saveBoards et dropBoards, comptés
// comme Convex les compte (banc du 14/12/2026 sur un backend Convex local : un patch relit l'ancien document et écrit
// le nouveau, un insert écrit, un effacement lit), par sorte de document. COVER_SECRET et CONVEX_SITE_URL : ceux du banc.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
const { build } = await import(path.join(root, "node_modules/esbuild/lib/main.js"));
const [PAGES, DIR, OUT, UPTO] = process.argv.slice(2);
process.env.CONVEX_SITE_URL ??= "https://blessed-hedgehog-69.convex.site"; // celle de run.mjs
process.env.COVER_SECRET ??= "banc-de-test";

const STUBS = {
  server: "export const internalAction = (c) => c, internalQuery = (c) => c, internalMutation = (c) => c, action = (c) => c, query = (c) => c, mutation = (c) => c, httpAction = (f) => f;",
  api: "const ref = (p) => new Proxy({}, { get: (_t, k) => (k === '__path' ? p.join('.') : ref([...p, String(k)])) }); export const internal = ref([]), api = ref([]);",
  session: "export const liveUserId = async (ctx) => ctx.userId ?? null;",
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "servies-"));
async function load(name) {
  const out = path.join(tmp, `${name}.mjs`);
  await build({
    entryPoints: [path.join(path.resolve(DIR), `${name}.ts`)], bundle: true, platform: "node", format: "esm", target: "node20", outfile: out, logLevel: "error",
    external: ["sharp", "heic-convert"], nodePaths: [path.join(root, "node_modules")],
    plugins: [{ name: "stubs", setup(b) {
      b.onResolve({ filter: /(_generated\/(server|api)|^\.\/session)$/ }, (a) => ({ path: a.path.split("/").pop(), namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, (a) => ({ contents: STUBS[a.path], loader: "js" }));
    } }],
  });
  return import(pathToFileURL(out).href);
}
const [store, boards, quota] = await Promise.all(["radarStore", "boards", "boardQuota"].map(load));
fs.rmSync(tmp, { recursive: true, force: true });

// ─── Base en mémoire, indexée par `key` ─────────────────────────────────────────────────────────────────────────────
const docs = new Map(), byKey = new Map(); // id → document ; table → clé → ids
let next = 1;
const io = { read: {}, write: {} };
const kind = (t, d) => (t === "boards" && typeof d?.key === "string" ? `boards:${d.key.split(":")[0]}` : t);
const size = (d) => Buffer.byteLength(JSON.stringify(d), "utf8");
const add = (k, t, n) => { io[k][t] = (io[k][t] ?? 0) + n; };
const counted = (t, d) => { add("read", kind(t, d), size(d)); return d; };
const tableOf = (id) => String(id).split("|")[0];
const idx = (t) => { let m = byKey.get(t); if (!m) byKey.set(t, (m = new Map())); return m; };
const index = (t, d, on) => { if (typeof d.key !== "string") return; const m = idx(t); let s = m.get(d.key); if (!s) m.set(d.key, (s = new Set())); if (on) s.add(d._id); else { s.delete(d._id); if (!s.size) m.delete(d.key); } };
const db = {
  query: (t) => {
    const conds = [];
    const all = () => {
      const key = conds.find(([k]) => k === "key");
      const ids = key ? [...(idx(t).get(key[1]) ?? [])] : [...docs.keys()].filter((id) => tableOf(id) === t);
      return ids.map((id) => docs.get(id)).filter((d) => conds.every(([k, x]) => d[k] === x)).sort((p, q) => (p.i ?? 0) - (q.i ?? 0));
    };
    const api = {
      withIndex: (_i, f) => { const b = { eq: (k, x) => (conds.push([k, x]), b) }; if (f) f(b); return api; },
      first: async () => { const d = all()[0]; return d ? counted(t, d) : null; },
      unique: async () => { const d = all()[0]; return d ? counted(t, d) : null; },
      collect: async () => all().map((d) => counted(t, d)),
      take: async (n) => all().slice(0, n).map((d) => counted(t, d)),
    };
    return api;
  },
  get: async (id) => { const d = docs.get(id); return d ? counted(tableOf(id), d) : null; },
  insert: async (t, d) => { const _id = `${t}|${next++}`; const doc = { _id, _creationTime: 0, ...d }; docs.set(_id, doc); index(t, doc, true); add("write", kind(t, doc), size(doc)); return _id; },
  patch: async (id, p) => {
    const d = docs.get(id);
    if (!d) throw new Error(`Update on nonexistent document ID ${id}`);
    add("read", kind(tableOf(id), d), size(d));
    index(tableOf(id), d, false);
    for (const [k, x] of Object.entries(p)) if (x === undefined) delete d[k]; else d[k] = x;
    index(tableOf(id), d, true);
    add("write", kind(tableOf(id), d), size(d));
  },
  delete: async (id) => { const d = docs.get(id); if (!d) return; add("read", kind(tableOf(id), d), size(d)); index(tableOf(id), d, false); docs.delete(id); },
};

// ─── Les écritures du banc, rejouées ────────────────────────────────────────────────────────────────────────────────
const mo = (n) => `${(n / 1e6).toFixed(1)} Mo`;
const report = (pass) => {
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const detail = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} ${mo(n)}`).join(", ");
  console.log(`[servies] passage ${pass} : écrit ${mo(sum(io.write))} (${detail(io.write)}) | lu ${mo(sum(io.read))} (${detail(io.read)})`);
  io.read = {}; io.write = {};
};
let pass = 0;
// Ligne par ligne sur « \n » seulement : readline coupe aussi sur U+2028 et U+2029, que JSON.stringify laisse tels quels.
async function* lines() {
  let rest = "";
  for await (const chunk of fs.createReadStream(PAGES, { encoding: "utf8" })) {
    const parts = (rest + chunk).split("\n");
    rest = parts.pop();
    yield* parts;
  }
  if (rest) yield rest;
}
for await (const line of lines()) {
  if (!line) continue;
  const [fn, a] = JSON.parse(line);
  if (fn === "passage") { if (pass) report(pass); if (UPTO && pass >= Number(UPTO)) { pass = -pass; break; } pass++; continue; }
  if (fn === "saveBoards") await store.saveBoards.handler({ db }, a);
  else if (fn === "dropBoards") { let rest = a.keys; while (rest.length) rest = await store.dropBoards.handler({ db }, { keys: rest }); }
}
if (pass > 0) report(pass);

// ─── Chaque page, servie ────────────────────────────────────────────────────────────────────────────────────────────
const userId = "users|abonne";
docs.set(userId, { _id: userId, pro: true });
const ctx = { userId, db };
const keys = [...idx("boards").keys()].sort();
const out = {};
let served = 0, nulls = 0;
for (const key of keys) {
  const pass = quota.passFor(userId, key, Date.now() + 3_600_000);
  const page = await boards.get.handler(ctx, { key, pass });
  if (page === null) { nulls++; continue; }
  served++;
  const { updatedAt, ...rest } = page && typeof page === "object" && !Array.isArray(page) ? page : { page };
  out[key] = [createHash("sha256").update(JSON.stringify(rest)).digest("hex").slice(0, 24), updatedAt ?? null];
}
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(`[servies] ${keys.length} documents dans boards, ${served} pages servies, ${nulls} clés sans page servie (parties vivantes, pages vides) → ${OUT}`);
