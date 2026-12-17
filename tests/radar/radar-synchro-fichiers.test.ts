import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import type { ActionCtx } from "../../convex/_generated/server";
import { packJson, stageRead, stageWrite, storedJson } from "../../convex/radarSync";
import { fixtureRaw } from "../../scripts/radar-fixture.mjs";

/**
 * FICHIERS RANGÉS DE LA SYNCHRO COMPRESSÉS (17/12/2026). Une action Node relit un fichier rangé en le téléchargeant, et
 * chaque octet relu est facturé (sortie de données de Convex) : chaque groupe relit tous les fichiers de la préparation,
 * deux fois quand il est coupé. Ils sont rangés en gzip. Ce qui ne doit pas changer : le JSON relu, au caractère près
 * (la synchro ne fait qu'en relire les valeurs, ses pages restent les mêmes octet pour octet), et la lecture des fichiers
 * rangés en clair avant (un passage préparé avant le déploiement le finit).
 */

type Blobs = Map<string, Blob>;
/** Un stockage en mémoire : les octets rangés, rendus tels quels (comme ctx.storage). */
function storage(files: Blobs = new Map()) {
  return {
    files,
    ctx: {
      storage: {
        store: async (b: Blob) => { const id = `f${files.size + 1}`; files.set(id, b); return id; },
        get: async (id: string) => files.get(id) ?? null,
      },
    } as unknown as ActionCtx,
  };
}
const bytesOf = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
/** Le fichier qu'écrivait la synchro avant (JSON en clair). */
const plain = (value: unknown) => new Blob([JSON.stringify(value)], { type: "application/json" });

/** Des lignes de fichiers d'étape : l'export inventé (aucun compte réel), table par table, et des textes difficiles. */
const raw = fixtureRaw() as Record<string, unknown[]>;
const tables: [string, unknown[], number][] = [
  ["apps", raw.apps, 4000], ["tracked", raw.tracked, 4000], ["formats", raw.formats, 1000], ["signals", raw.signals, 2000],
  ["trackedVideos", raw.trackedVideos, 50],
];
const hard = [
  "é à ç ß 中文 العربية", "emoji 👩‍👩‍👧 🇫🇷", "\u2028\u2029 séparateurs", "guillemets \" et \\ barre", "\ud83d seul (demi-paire)",
  "", "\u0000\u001f contrôle", "x".repeat(70_000),
].map((t, i) => ({ id: `h${i}`, t, n: i === 0 ? -0 : i * 1.5, big: 2 ** 53 + i, deep: { a: [null, true, { b: t }] } }));

describe("fichiers rangés de la synchro, compressés", () => {
  it("chaque fichier rangé redonne le JSON d'avant, au caractère près, et la même lecture (stageRead)", async () => {
    for (const [name, rows, per] of [...tables, ["textes difficiles", hard, 3] as [string, unknown[], number]]) {
      expect(rows.length, name).toBeGreaterThan(0);
      const s = storage();
      const ids = await stageWrite(s.ctx, rows, per);
      expect(ids.length, name).toBe(Math.max(1, Math.ceil(rows.length / per)));
      for (const [i, id] of ids.entries()) {
        const b = s.files.get(id)!;
        const bytes = await bytesOf(b);
        // Compressé : l'en-tête gzip, et dedans exactement le texte que la synchro rangeait.
        expect([bytes[0], bytes[1]], `${name} ${i}`).toEqual([0x1f, 0x8b]);
        expect(gunzipSync(bytes).toString("utf8"), `${name} ${i}`).toBe(JSON.stringify(rows.slice(i * per, i * per + per)));
      }
      // La lecture de l'étape : les valeurs qu'elle relisait du JSON en clair, dans le même ordre.
      const old = storage();
      const oldIds = await Promise.all(Array.from({ length: ids.length }, (_, i) => old.ctx.storage.store(plain(rows.slice(i * per, i * per + per)))));
      expect(await stageRead(s.ctx, ids), name).toEqual(await stageRead(old.ctx, oldIds as never));
      expect(JSON.stringify(await stageRead(s.ctx, ids)), name).toBe(JSON.stringify(JSON.parse(JSON.stringify(rows))));
      // Avec un filtre (les groupes ne gardent que leurs lignes) : les mêmes lignes gardées.
      const keep = (_r: unknown) => (_r as { id?: string }).id?.endsWith("1") ?? false;
      expect(await stageRead(s.ctx, ids, keep), name).toEqual(await stageRead(old.ctx, oldIds as never, keep));
    }
  });

  it("les fichiers rangés en clair avant le déploiement se lisent toujours, mêlés aux nouveaux", async () => {
    const rows = raw.tracked;
    const s = storage();
    const ids = [await s.ctx.storage.store(plain(rows.slice(0, 7))), ...(await stageWrite(s.ctx, rows.slice(7), 9)), await s.ctx.storage.store(plain([]))];
    expect(await stageRead(s.ctx, ids as never)).toEqual(JSON.parse(JSON.stringify(rows)));
    // Un fichier seul (fichier d'un groupe, de l'étape globale, liste de copie) : en clair ou compressé, la même valeur.
    const file = { out: { creators: raw.tracked.slice(0, 3), lists: {} }, markets: ["FR"], written: 4, videos: 9 };
    expect(await storedJson(plain(file))).toEqual(await storedJson(packJson(file)));
    expect(await storedJson(packJson(file))).toEqual(JSON.parse(JSON.stringify(file)));
    expect(await storedJson(plain(hard))).toEqual(JSON.parse(JSON.stringify(hard)));
  });

  it("des octets en moins à relire : plusieurs fois moins que le JSON en clair", async () => {
    const rows = [...raw.signals, ...raw.trackedVideos, ...raw.tracked, ...raw.formats];
    const s = storage();
    const ids = await stageWrite(s.ctx, rows, 4000);
    let packed = 0;
    for (const id of ids) packed += (await bytesOf(s.files.get(id)!)).length;
    const clear = new TextEncoder().encode(JSON.stringify(rows)).length;
    console.log(`[fichiers d'étape] export inventé : ${(clear / 1024).toFixed(0)} Kio en clair → ${(packed / 1024).toFixed(0)} Kio compressés (÷${(clear / packed).toFixed(1)})`);
    expect(clear / packed).toBeGreaterThan(3);
  });

  it("radarSync ne range ni ne relit plus aucun fichier en JSON en clair", () => {
    const src = fs.readFileSync(path.join(__dirname, "../../convex/radarSync.ts"), "utf8");
    // Chaque écriture passe par packJson, chaque lecture par storedJson (ou stageRead) : pas de Blob de JSON en clair, pas de
    // texte lu directement d'un fichier rangé.
    expect(src.match(/new Blob\(\[JSON\.stringify/g) ?? []).toEqual([]);
    expect(src.match(/await \w+\.text\(\)/g) ?? []).toEqual([]);
    const stores = src.match(/ctx\.storage\.store\(([^)]*)/g) ?? [];
    expect(stores.length).toBeGreaterThan(0);
    for (const s of stores) expect(s).toMatch(/ctx\.storage\.store\(packJson\(/);
  });
});
