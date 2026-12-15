import type { GenericDatabaseReader, GenericDatabaseWriter } from "convex/server";
import type { DataModel, Doc, Id } from "../_generated/dataModel";

/**
 * LES LIBELLÉS DES IDÉES D'ACCROCHES (radarIdeaLabels, levier I1 de la facture Convex, 15/12/2026) : ce qui les tient à
 * jour à chaque écriture d'une idée. Appelé par les mutations du Radar elles-mêmes (convex/radar/functions.ts,
 * `withAppMirror`), comme le miroir des motifs des apps : aucune écriture de radarIdeas n'a à y penser. Ce module
 * n'importe rien du Radar (pas de cycle avec functions.ts).
 *
 * Chaque appel au modèle (radarIdeas.ideaWork, ~1 000 par jour) relisait jusqu'à 400 idées connues de son app, entières
 * (0,6 à 2,6 Ko : leurs 40 reprises, leurs 400 vidéos et comptes) pour n'en garder que le libellé et deux exemples. Une
 * ligne n'a que ce que l'appel lit : de quoi les ranger comme l'index de radarIdeas (app, dernière reprise, date de
 * création de l'idée) et comme `knownForPrompt` (comptes), et ce qui part au modèle (id, libellé, exemples).
 */

type Db = GenericDatabaseWriter<DataModel>;
export type LabelRow = Omit<Doc<"radarIdeaLabels">, "_id" | "_creationTime">;

/** La clé du miroir dans radarMirrors. */
export const IDEA_LABELS = "ideaLabels";

/** Les champs d'une idée que sa ligne recopie : une écriture qui n'en touche aucun ne lit pas le miroir. */
const MIRRORED = ["appId", "lastSeenAt", "accountCount", "label", "examples"] as const;
/** Les champs de la ligne (comparaison et écriture). */
const ROW_FIELDS = ["ideaId", "appId", "ideaAt", "lastSeenAt", "accountCount", "label", "examples"] as const;

/** La ligne d'une idée. */
export function labelRowOf(i: Doc<"radarIdeas">): LabelRow {
  return { ideaId: i._id, appId: i.appId, ideaAt: i._creationTime, lastSeenAt: i.lastSeenAt, accountCount: i.accountCount, label: i.label, examples: i.examples };
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Les champs de `want` qui diffèrent de la ligne. */
function diffOf(row: Partial<LabelRow>, want: Partial<LabelRow>): Partial<LabelRow> {
  const out: Record<string, unknown> = {};
  for (const k of ROW_FIELDS) if (k in want && !same(row[k], want[k])) out[k] = want[k];
  return out as Partial<LabelRow>;
}

export async function labelRowsOf(db: GenericDatabaseReader<DataModel>, ideaId: Id<"radarIdeas">): Promise<Doc<"radarIdeaLabels">[]> {
  return db.query("radarIdeaLabels").withIndex("by_idea", (q) => q.eq("ideaId", ideaId)).collect();
}

/** Le miroir est-il déclaré complet (radarMirrors « ideaLabels », posé à la fin de son remplissage) ? */
export async function labelsReady(db: GenericDatabaseReader<DataModel>): Promise<boolean> {
  const m = await db.query("radarMirrors").withIndex("by_key", (q) => q.eq("key", IDEA_LABELS)).first();
  return m?.ready === true;
}

/**
 * Aligne la ligne d'une idée sur l'idée telle qu'elle est (relue si on ne la donne pas) : créée s'il n'y en a pas,
 * retirée si l'idée n'est plus, un doublon effacé. Rend le nombre de lignes écrites (0 : déjà juste).
 */
export async function upsertLabel(db: Db, ideaId: Id<"radarIdeas">, idea?: Doc<"radarIdeas"> | null): Promise<number> {
  const i = idea === undefined ? await db.get(ideaId) : idea;
  const rows = await labelRowsOf(db, ideaId);
  let wrote = 0;
  for (const extra of i ? rows.slice(1) : rows) {
    await db.delete(extra._id);
    wrote++;
  }
  if (!i) return wrote;
  const want = labelRowOf(i);
  if (!rows[0]) {
    await db.insert("radarIdeaLabels", want);
    return wrote + 1;
  }
  const diff = diffOf(rows[0], want);
  if (Object.keys(diff).length) {
    await db.patch(rows[0]._id, diff);
    wrote++;
  }
  return wrote;
}

// ─── Les écritures d'une idée, vues par le miroir (functions.ts) ──────────────

/** Après la création d'une idée : sa ligne (l'idée neuve est relue pour sa date de création, ~0,3 Ko). */
export async function afterIdeaInsert(db: Db, ideaId: Id<"radarIdeas">): Promise<void> {
  await upsertLabel(db, ideaId);
}

/**
 * Après un `patch` d'une idée : sa ligne suit les champs touchés, sans relire l'idée. Pas de ligne : rien tant que le
 * miroir n'est pas rempli (le remplissage la créera, avec l'idée telle qu'elle est) ; après, elle est refaite.
 */
export async function afterIdeaPatch(db: Db, ideaId: Id<"radarIdeas">, value: Record<string, unknown>): Promise<void> {
  if (!MIRRORED.some((k) => k in value)) return;
  const [row] = await labelRowsOf(db, ideaId);
  if (!row) {
    if (await labelsReady(db)) await upsertLabel(db, ideaId);
    return;
  }
  const want: Partial<LabelRow> = {};
  for (const k of MIRRORED) if (k in value) (want as Record<string, unknown>)[k] = value[k];
  const diff = diffOf(row, want);
  if (Object.keys(diff).length) await db.patch(row._id, diff);
}

/** Après un `replace` d'une idée : sa ligne est refaite. */
export async function afterIdeaReplace(db: Db, ideaId: Id<"radarIdeas">): Promise<void> {
  await upsertLabel(db, ideaId);
}

/** Après l'effacement d'une idée : sa ligne part avec elle. */
export async function afterIdeaDelete(db: Db, ideaId: Id<"radarIdeas">): Promise<void> {
  for (const row of await labelRowsOf(db, ideaId)) await db.delete(row._id);
}
