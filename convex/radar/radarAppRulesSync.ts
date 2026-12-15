import type { GenericDatabaseReader, GenericDatabaseWriter } from "convex/server";
import type { DataModel, Doc, Id } from "../_generated/dataModel";

/**
 * LE MIROIR DES MOTIFS DES APPS (radarAppRules, 14/12/2026) : ce qui le tient à jour à chaque écriture d'une app.
 * Appelé par les mutations du Radar elles-mêmes (convex/radar/functions.ts, `withAppMirror`) : aucune écriture de
 * radarApps n'a à y penser. Ce module n'importe rien du Radar (pas de cycle avec functions.ts).
 *
 * Une ligne recopie de son app : son ordre (`appAt`, sa date de création), ses motifs (radarSignals.appLite), son
 * compteur de comptes (`trackedCount`), ses comptes « hors sujet » (`net.offTopic`) et, depuis le 15/12/2026, si elle
 * est un doublon fondu (`merged`, de `mergedInto`). Rien d'autre : c'est ce qui la rend 5 fois plus légère que l'app.
 */

type Db = GenericDatabaseWriter<DataModel>;
export type RuleRow = Omit<Doc<"radarAppRules">, "_id" | "_creationTime">;

/** Les champs d'une app qui changent sa ligne : une écriture qui n'en touche aucun ne lit même pas le miroir. */
export const MIRRORED_FIELDS = ["status", "name", "rivalOf", "strong", "weak", "context", "not", "trackedCount", "net", "mergedInto"] as const;
/** Les champs de la ligne, dans l'ordre (comparaison et écriture). */
const ROW_FIELDS = ["appAt", "status", "name", "rivalOf", "strong", "weak", "context", "not", "trackedCount", "offTopic", "merged"] as const;
type RowField = (typeof ROW_FIELDS)[number];

/** La ligne d'une app. */
export function ruleRowOf(app: Doc<"radarApps">): RuleRow {
  return {
    appId: app._id,
    appAt: app._creationTime,
    status: app.status,
    name: app.name,
    rivalOf: app.rivalOf,
    strong: app.strong,
    weak: app.weak,
    context: app.context,
    ...(app.not !== undefined ? { not: app.not } : {}),
    ...(app.trackedCount !== undefined ? { trackedCount: app.trackedCount } : {}),
    ...(app.net?.offTopic !== undefined ? { offTopic: app.net.offTopic } : {}),
    // Version 2 (15/12/2026) : le doublon fondu, pour les lecteurs qui écartent les renvois (radarStore.dueStoreApps).
    ...(app.mergedInto !== undefined ? { merged: true as const } : {}),
  };
}

/** Ce qu'un `patch` d'une app change à sa ligne (une clé à `undefined` : le champ est retiré). */
export function rowPatchOf(value: Record<string, unknown>): Partial<Record<RowField, unknown>> {
  const out: Partial<Record<RowField, unknown>> = {};
  for (const k of ["status", "name", "rivalOf", "strong", "weak", "context", "not", "trackedCount"] as const) if (k in value) out[k] = value[k];
  if ("net" in value) out.offTopic = (value.net as { offTopic?: number } | undefined)?.offTopic;
  if ("mergedInto" in value) out.merged = value.mergedInto !== undefined ? true : undefined;
  return out;
}

export const touchesMirror = (value: unknown): boolean =>
  value !== null && typeof value === "object" && MIRRORED_FIELDS.some((k) => k in (value as Record<string, unknown>));

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Les champs de `want` qui diffèrent de la ligne (à `undefined` : à retirer). */
export function rowDiff(row: Partial<Record<RowField, unknown>>, want: Partial<Record<RowField, unknown>>): Partial<Record<RowField, unknown>> {
  const out: Partial<Record<RowField, unknown>> = {};
  for (const k of ROW_FIELDS) if (k in want && !same(row[k], want[k])) out[k] = want[k];
  return out;
}

/** Une ligne pleine comparée à ce qu'elle devrait être : chaque champ de la ligne est attendu (absent = à retirer). */
export function fullDiff(row: Partial<Record<RowField, unknown>>, want: RuleRow): Partial<Record<RowField, unknown>> {
  const full: Partial<Record<RowField, unknown>> = {};
  for (const k of ROW_FIELDS) full[k] = (want as Partial<Record<RowField, unknown>>)[k];
  return rowDiff(row, full);
}

export async function rowsOf(db: Db, appId: Id<"radarApps">): Promise<Doc<"radarAppRules">[]> {
  return db.query("radarAppRules").withIndex("by_app", (q) => q.eq("appId", appId)).collect();
}

// ─── Le compte des places (radarPlaces, 15/12/2026), tenu avec les lignes ─────

type PlaceRow = { trackedCount?: number; offTopic?: number; rivalOf?: readonly string[] };

/**
 * La place qu'une ligne prend : ses comptes moins ses comptes « hors sujet » (comme radarSignals.trackedCounts). Une
 * ligne sans compteur n'en prend aucune ici : le compteur des places compte ses comptes, puis le lui pose (et ce
 * `patch` passe par `notePlaces`).
 */
export const placeOf = (r: PlaceRow | null | undefined): number => (r && r.trackedCount !== undefined ? Math.max(0, r.trackedCount - (r.offTopic ?? 0)) : 0);
/** La même place, si l'app n'est concurrente d'aucun projet (le plafond des « autres »). */
export const otherPlaceOf = (r: PlaceRow | null | undefined): number => (r && (r.rivalOf ?? []).length === 0 ? placeOf(r) : 0);

export async function placesDoc(db: GenericDatabaseReader<DataModel>): Promise<Doc<"radarPlaces"> | null> {
  return db.query("radarPlaces").withIndex("by_key", (q) => q.eq("key", "global")).first();
}

/**
 * Une ligne du miroir passe de `before` à `after` (null : absente) : le compte des places suit, dans la même
 * transaction. Sans compte posé (premier calcul pas encore fait), rien : le premier calcul partira des lignes.
 */
export async function notePlaces(db: Db, before: PlaceRow | null, after: PlaceRow | null): Promise<void> {
  const dTotal = placeOf(after) - placeOf(before);
  const dOthers = otherPlaceOf(after) - otherPlaceOf(before);
  if (dTotal === 0 && dOthers === 0) return;
  const p = await placesDoc(db);
  if (p) await db.patch(p._id, { total: p.total + dTotal, others: p.others + dOthers });
}

/**
 * Pose le compte des places sur un calcul complet des lignes (fait dans la même transaction). Rend l'écart avec le
 * compte tenu jusque-là (0 : il était juste ; sans compte, 0). Juste, et juste à la fois d'avant : rien n'est écrit.
 */
export async function setPlaces(db: Db, total: number, others: number, now: number): Promise<number> {
  const p = await placesDoc(db);
  if (!p) {
    await db.insert("radarPlaces", { key: "global", total, others, at: now });
    return 0;
  }
  const fixed = Math.abs(p.total - total) + Math.abs(p.others - others);
  if (fixed === 0 && (p.fixed ?? 0) === 0) return 0;
  await db.patch(p._id, { total, others, at: now, fixed });
  return fixed;
}

/**
 * La version des lignes (15/12/2026) : 1, les motifs, le compteur et les comptes « hors sujet » ; 2, le doublon fondu
 * (`merged`) en plus. Une réconciliation finie la range (radarSettings.appRulesV) : toutes les lignes la tiennent alors.
 */
export const MIRROR_VERSION = 2;

/**
 * Le miroir est-il déclaré complet (radarSettings.appRulesReady, posé par la première réconciliation finie) ? `version` :
 * un lecteur d'un champ de la version 2 (`merged`) attend qu'une réconciliation de cette version soit passée — avant,
 * les lignes d'avant n'ont pas ce champ, et il relit radarApps comme avant.
 */
export async function mirrorReady(db: GenericDatabaseReader<DataModel>, version = 1): Promise<boolean> {
  const s = await db.query("radarSettings").withIndex("by_key", (q) => q.eq("key", "global")).first();
  return s?.appRulesReady === true && (s.appRulesV ?? 1) >= version;
}

/**
 * Aligne la ligne d'une app sur l'app telle qu'elle est (relue) : créée s'il n'y en a pas, retirée si l'app n'est plus,
 * un doublon effacé. Rend le nombre de lignes écrites (0 : déjà juste).
 */
export async function upsertRow(db: Db, appId: Id<"radarApps">, app?: Doc<"radarApps"> | null): Promise<number> {
  const a = app === undefined ? await db.get(appId) : app;
  const rows = await rowsOf(db, appId);
  let wrote = 0;
  for (const extra of a ? rows.slice(1) : rows) {
    await db.delete(extra._id);
    await notePlaces(db, extra, null);
    wrote++;
  }
  if (!a) return wrote;
  const want = ruleRowOf(a);
  if (!rows[0]) {
    await db.insert("radarAppRules", want);
    await notePlaces(db, null, want);
    return wrote + 1;
  }
  const diff = fullDiff(rows[0], want);
  if (Object.keys(diff).length) {
    await db.patch(rows[0]._id, diff as Partial<RuleRow>);
    await notePlaces(db, rows[0], { ...rows[0], ...diff } as PlaceRow);
    wrote++;
  }
  return wrote;
}

// ─── Les écritures d'une app, vues par le miroir (functions.ts) ───────────────

/**
 * Après un `patch` d'une app : sa ligne suit les champs touchés, sans relire l'app. Pas de ligne (miroir pas encore
 * rempli, ou app écrite hors des mutations du Radar) : rien — la réconciliation la crée, avec l'app telle qu'elle est.
 */
export async function afterAppPatch(db: Db, appId: Id<"radarApps">, value: Record<string, unknown>): Promise<void> {
  if (!touchesMirror(value)) return;
  const [row] = await rowsOf(db, appId);
  if (!row) return;
  const diff = rowDiff(row, rowPatchOf(value));
  if (!Object.keys(diff).length) return;
  await db.patch(row._id, diff as Partial<RuleRow>);
  await notePlaces(db, row, { ...row, ...diff } as PlaceRow);
}

/** Après la création d'une app : sa ligne, si le miroir est déjà complet (sinon la réconciliation en cours la prendra). */
export async function afterAppInsert(db: Db, appId: Id<"radarApps">): Promise<void> {
  if (await mirrorReady(db)) await upsertRow(db, appId);
}

/** Après un `replace` d'une app : sa ligne est refaite (si elle existe, ou si le miroir est complet). */
export async function afterAppReplace(db: Db, appId: Id<"radarApps">): Promise<void> {
  if ((await rowsOf(db, appId)).length > 0 || (await mirrorReady(db))) await upsertRow(db, appId);
}

/** Après l'effacement d'une app : sa ligne part avec elle. */
export async function afterAppDelete(db: Db, appId: Id<"radarApps">): Promise<void> {
  for (const row of await rowsOf(db, appId)) {
    await db.delete(row._id);
    await notePlaces(db, row, null);
  }
}
