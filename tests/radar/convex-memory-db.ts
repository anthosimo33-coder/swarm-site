import schema from "../../convex/schema";

/**
 * Base Convex EN MÉMOIRE pour les tests vitest d'une query réelle : elle suit
 * les index déclarés dans `convex/schema.ts` (un index absent du schéma, ou un
 * champ pris hors de l'ordre de l'index, est refusé comme par Convex) et COMPTE
 * les documents lus, avec la même limite que la production (32 000 par
 * exécution). C'est la limite qui a fait tomber l'outil MCP `scripts` le
 * 2026-11-08 : un test qui ne compte pas les lectures ne la voit jamais.
 *
 * Ordre de lecture : champs de l'index, puis `_creationTime`, comme Convex.
 * Documents comptés : tous ceux de la plage d'index parcourue (un `.filter`
 * ne réduit pas la lecture, il la trie seulement), au total et par table.
 *
 * Écritures (20/11/2026, leviers de la facture Convex) : `insert`, `patch`,
 * `replace`, `delete` s'appliquent à la base, sont relues par la suite (index
 * compris) et notées dans `writes()`, dans l'ordre. Un document déjà lu n'est
 * pas modifié par une écriture suivante (copie à l'écriture), comme en Convex
 * où une lecture rend un instantané. Les identifiants créés ne dépendent que de
 * cette base : deux exécutions qui écrivent pareil rendent les mêmes.
 *
 * Octets (14/12/2026, facture Convex : la bande passante de la base, ~0,30 $ le Gio) : chaque document lu compte sa
 * taille, chaque écriture celle du document écrit (le document entier après un `patch`, comme Convex le récrit).
 * La taille est celle de son JSON en UTF-8, `_id` et `_creationTime` compris : une estimation, pas le compte exact de
 * Convex (qui encode autrement et compte les index), mais la même mesure avant et après un changement.
 */

export const CONVEX_READ_LIMIT = 32_000;

export type MemoryDoc = Record<string, unknown> & { _id: string; _creationTime: number };

/** La taille d'un document, en octets : son JSON en UTF-8 (cf l'en-tête). */
export const docBytes = (d: unknown): number => Buffer.byteLength(JSON.stringify(d), "utf8");

/**
 * Une écriture notée. `value` est recopiée au moment de l'écriture ; un champ mis à `undefined` (retiré par un patch)
 * y est noté `UNDEFINED`, pour qu'une comparaison en JSON distingue « retiré » de « pas touché ».
 */
export type MemoryWrite = { op: "insert" | "patch" | "replace" | "delete"; table: string; id: string; value?: unknown };
export const UNDEFINED = "__undefined__";

type Op = "eq" | "gt" | "gte" | "lt" | "lte";
type RangeStep = { op: Op; field: string; value: unknown };

/** Ordre Convex des types : undefined < null < nombre < booléen < chaîne < reste. */
function rang(v: unknown): number {
  if (v === undefined) return 0;
  if (v === null) return 1;
  if (typeof v === "bigint") return 2;
  if (typeof v === "number") return 3;
  if (typeof v === "boolean") return 4;
  if (typeof v === "string") return 5;
  if (Array.isArray(v)) return 7;
  return 8;
}

function comparer(a: unknown, b: unknown): number {
  const ra = rang(a);
  const rb = rang(b);
  if (ra !== rb) return ra - rb;
  if (ra <= 1) return 0;
  if (typeof a === "number" || typeof a === "bigint") {
    return a < (b as number) ? -1 : a > (b as number) ? 1 : 0;
  }
  if (typeof a === "boolean") return Number(a) - Number(b);
  if (typeof a === "string") return a < (b as string) ? -1 : a > (b as string) ? 1 : 0;
  const ja = JSON.stringify(a);
  const jb = JSON.stringify(b);
  return ja < jb ? -1 : ja > jb ? 1 : 0;
}

function lire(doc: MemoryDoc, chemin: string): unknown {
  let cur: unknown = doc;
  for (const part of chemin.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

function champsDeLIndex(table: string, index: string): string[] {
  if (index === "by_creation_time") return ["_creationTime"];
  if (index === "by_id") return ["_id"];
  type AvecIndex = { " indexes"(): { indexDescriptor: string; fields: string[] }[] };
  const def = (schema.tables as unknown as Record<string, AvecIndex | undefined>)[table];
  if (!def) throw new Error(`Table inconnue du schéma : ${table}`);
  const found = def[" indexes"]().find((i) => i.indexDescriptor === index);
  if (!found) throw new Error(`Index absent du schéma : ${table}.${index}`);
  return [...found.fields, "_creationTime"];
}

export interface MemoryDb {
  /** À poser en `ctx.db`. */
  db: unknown;
  /** Documents lus depuis la création (ou le dernier `resetReads`). */
  reads(): number;
  /** Documents lus dans cette table depuis la création (ou le dernier `resetReads`). */
  readsOf(table: string): number;
  resetReads(): void;
  /** Octets lus (taille des documents lus) depuis la création, ou le dernier `resetReads`. */
  readBytes(): number;
  readBytesOf(table: string): number;
  /** Octets écrits (taille des documents écrits, entiers après un `patch`) depuis la création, ou le dernier `resetReads`. */
  writtenBytes(): number;
  writtenBytesOf(table: string): number;
  /** Écritures faites depuis la création, dans l'ordre. */
  writes(): MemoryWrite[];
  /**
   * Allers-retours vers la base depuis la création (ou le dernier `resetAllers`) :
   * la longueur de la chaîne d'attente, pas le nombre de lectures. Des lectures
   * lancées ensemble (`Promise.all`) partent au même aller ; une lecture lancée
   * après en avoir attendu une autre en coûte un de plus. C'est ce qui fait la
   * durée d'une query en production — 1 733 documents lus un par un ont pris
   * 13 à 15,8 s le 18/11/2026, pour 0,18 s de calcul.
   */
  allers(): number;
  resetAllers(): void;
}

/**
 * `limit` : nombre de lectures au-delà duquel la query échoue comme en
 * production. `null` = compter sans jamais échouer (mesurer l'ancien code).
 */
export function memoryDb(
  tables: Record<string, MemoryDoc[]>,
  opts: { limit?: number | null; clock?: boolean } = {},
): MemoryDb {
  const limit = opts.limit === undefined ? CONVEX_READ_LIMIT : opts.limit;
  let reads = 0;
  const parTable = new Map<string, number>();
  let octetsLus = 0;
  const octetsLusPar = new Map<string, number>();
  let octetsEcrits = 0;
  const octetsEcritsPar = new Map<string, number>();
  const pese = (docs: readonly MemoryDoc[], table: string) => {
    const n = docs.reduce((s, d) => s + docBytes(d), 0);
    octetsLus += n;
    octetsLusPar.set(table, (octetsLusPar.get(table) ?? 0) + n);
  };
  const ecrit = (doc: MemoryDoc | null, table: string) => {
    const n = doc ? docBytes(doc) : 0;
    octetsEcrits += n;
    octetsEcritsPar.set(table, (octetsEcritsPar.get(table) ?? 0) + n);
  };
  const lus = (n: number, table: string) => {
    reads += n;
    parTable.set(table, (parTable.get(table) ?? 0) + n);
    if (limit !== null && reads > limit) {
      throw new Error(
        `Too many documents read in a single function execution (limit: ${limit}).`,
      );
    }
  };

  // Une lecture attend la base, comme en production : elle n'est servie qu'à
  // l'aller suivant, quand tout ce qui pouvait partir dans le même élan
  // (microtâches comprises) est parti avec elle.
  let allers = 0;
  let enVol: (() => void)[] = [];
  const aller = <T>(servir: () => T): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      enVol.push(() => {
        try {
          resolve(servir());
        } catch (e) {
          reject(e);
        }
      });
      if (enVol.length === 1) {
        setImmediate(() => {
          const lot = enVol;
          enVol = [];
          allers += 1;
          for (const servirUne of lot) servirUne();
        });
      }
    });

  const parId = new Map<string, MemoryDoc>();
  const tableDe = new Map<string, string>();
  let derniere = 0;
  for (const [table, docs] of Object.entries(tables)) {
    for (const d of docs) {
      parId.set(d._id, d);
      tableDe.set(d._id, table);
      if (d._creationTime > derniere) derniere = d._creationTime;
    }
  }

  // Par (table, index) : documents triés, regroupés par valeur du 1er champ.
  const trie = new Map<string, { champs: string[]; groupes: Map<string, MemoryDoc[]>; tous: MemoryDoc[] }>();
  const indexe = (table: string, index: string) => {
    const cle = `${table}|${index}`;
    let t = trie.get(cle);
    if (!t) {
      const champs = champsDeLIndex(table, index);
      const tous = [...(tables[table] ?? [])].sort((a, b) => {
        for (const c of champs) {
          const r = comparer(lire(a, c), lire(b, c));
          if (r !== 0) return r;
        }
        return 0;
      });
      const groupes = new Map<string, MemoryDoc[]>();
      for (const d of tous) {
        const k = JSON.stringify(lire(d, champs[0]) ?? "__undefined__");
        const g = groupes.get(k);
        if (g) g.push(d);
        else groupes.set(k, [d]);
      }
      t = { champs, groupes, tous };
      trie.set(cle, t);
    }
    return t;
  };

  const plage = (table: string, index: string, steps: RangeStep[]): MemoryDoc[] => {
    const { champs, groupes, tous } = indexe(table, index);
    // Convex : égalités sur un PRÉFIXE de l'index, dans l'ordre, puis au plus
    // une borne basse et une borne haute sur le champ suivant.
    let i = 0;
    for (const s of steps) {
      if (s.op === "eq") {
        if (champs[i] !== s.field) {
          throw new Error(`${table}.${index} : eq("${s.field}") hors de l'ordre de l'index (${champs.join(", ")})`);
        }
        i += 1;
      } else if (champs[i] !== s.field) {
        throw new Error(`${table}.${index} : borne sur "${s.field}" hors de l'ordre de l'index (${champs.join(", ")})`);
      }
    }
    const premier = steps[0];
    const base =
      premier && premier.op === "eq"
        ? (groupes.get(JSON.stringify(premier.value ?? "__undefined__")) ?? [])
        : tous;
    return base.filter((d) =>
      steps.every((s) => {
        const r = comparer(lire(d, s.field), s.value);
        switch (s.op) {
          case "eq":
            return r === 0;
          case "gt":
            return r > 0;
          case "gte":
            return r >= 0;
          case "lt":
            return r < 0;
          default:
            return r <= 0;
        }
      }),
    );
  };

  const query = (table: string) => {
    let index = "by_creation_time";
    let steps: RangeStep[] = [];
    let desc = false;
    const filtres: ((d: MemoryDoc) => boolean)[] = [];
    const lignes = () => {
      const r = plage(table, index, steps);
      return desc ? [...r].reverse() : r;
    };
    const garde = (d: MemoryDoc) => filtres.every((f) => f(d));
    const q = {
      withIndex(nom: string, f?: (b: unknown) => unknown) {
        index = nom;
        steps = [];
        if (f) {
          const b: Record<Op, (field: string, value: unknown) => unknown> = {
            eq: (field, value) => (steps.push({ op: "eq", field, value }), b),
            gt: (field, value) => (steps.push({ op: "gt", field, value }), b),
            gte: (field, value) => (steps.push({ op: "gte", field, value }), b),
            lt: (field, value) => (steps.push({ op: "lt", field, value }), b),
            lte: (field, value) => (steps.push({ op: "lte", field, value }), b),
          };
          f(b);
        }
        champsDeLIndex(table, index);
        return q;
      },
      order(dir: "asc" | "desc") {
        desc = dir === "desc";
        return q;
      },
      filter(f: (b: unknown) => unknown) {
        filtres.push(filtreConvex(f));
        return q;
      },
      collect() {
        return aller(() => {
          const r = lignes();
          lus(r.length, table);
          pese(r, table);
          return r.filter(garde);
        });
      },
      take(n: number) {
        return aller(() => {
          const out: MemoryDoc[] = [];
          let vus = 0;
          const parcourus: MemoryDoc[] = [];
          for (const d of lignes()) {
            if (out.length >= n) break;
            vus += 1;
            parcourus.push(d);
            if (garde(d)) out.push(d);
          }
          lus(vus, table);
          pese(parcourus, table);
          return out;
        });
      },
      /**
       * Pagination Convex : le curseur est une position dans l'ordre de l'index.
       * Une page lit `numItems` documents (le `.filter` trie, il ne réduit pas
       * la lecture) ; `isDone` dès que la plage est épuisée.
       */
      paginate(opts: { cursor: string | null; numItems: number }) {
        return aller(() => {
          const tout = lignes();
          const debut = opts.cursor === null ? 0 : Number(opts.cursor);
          const fin = Math.min(tout.length, debut + opts.numItems);
          lus(fin - debut, table);
          pese(tout.slice(debut, fin), table);
          return {
            page: tout.slice(debut, fin).filter(garde),
            continueCursor: String(fin),
            isDone: fin >= tout.length,
          };
        });
      },
      async first() {
        return (await q.take(1))[0] ?? null;
      },
      async unique() {
        const r = await q.take(2);
        if (r.length > 1) throw new Error(`unique() : plusieurs documents dans ${table}.${index}`);
        return r[0] ?? null;
      },
      async *[Symbol.asyncIterator]() {
        for (const d of lignes()) {
          lus(1, table);
          pese([d], table);
          if (garde(d)) yield d;
        }
      },
    };
    return q;
  };

  // Les écritures passent par le même aller que les lectures : servies dans l'ordre du code, une lecture lancée avant
  // une écriture ne la voit pas.
  const journal: MemoryWrite[] = [];
  let crees = 0;
  /**
   * Les index déjà triés de cette table suivent l'écriture (sans tout retrier : une réconciliation de 2 450 apps prenait
   * 5 s) : `ancien` en sort, `nouveau` entre à sa place. Un document récrit (`enPlace`) à égalité avec un autre sur tous
   * les champs de l'index fait retrier l'index : le tri stable les range dans l'ordre de la table.
   */
  const suivre = (table: string, ancien: MemoryDoc | null, nouveau: MemoryDoc | null, enPlace: boolean) => {
    for (const [cle, t] of [...trie]) {
      if (!cle.startsWith(`${table}|`)) continue;
      const cmp = (a: MemoryDoc, b: MemoryDoc) => {
        for (const c of t.champs) {
          const r = comparer(lire(a, c), lire(b, c));
          if (r !== 0) return r;
        }
        return 0;
      };
      const groupe = (d: MemoryDoc) => JSON.stringify(lire(d, t.champs[0]) ?? "__undefined__");
      const borneHaute = (xs: MemoryDoc[], d: MemoryDoc) => {
        let lo = 0;
        let hi = xs.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (cmp(xs[mid], d) <= 0) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      if (ancien) {
        const i = t.tous.indexOf(ancien);
        if (i >= 0) t.tous.splice(i, 1);
        const g = t.groupes.get(groupe(ancien));
        const j = g ? g.indexOf(ancien) : -1;
        if (g && j >= 0) g.splice(j, 1);
      }
      if (!nouveau) continue;
      const pos = borneHaute(t.tous, nouveau);
      if (enPlace && pos > 0 && cmp(t.tous[pos - 1], nouveau) === 0) {
        trie.delete(cle);
        continue;
      }
      t.tous.splice(pos, 0, nouveau);
      const k = groupe(nouveau);
      const g = t.groupes.get(k) ?? [];
      if (!t.groupes.has(k)) t.groupes.set(k, g);
      g.splice(borneHaute(g, nouveau), 0, nouveau);
    }
  };
  const noter = (op: MemoryWrite["op"], table: string, id: string, value?: Record<string, unknown>) => {
    journal.push({ op, table, id, ...(value === undefined ? {} : { value: marquerUndefined(value) }) });
  };
  const sansUndefined = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const remplacer = (id: string, doc: MemoryDoc) => {
    const table = tableDe.get(id)!;
    const docs = tables[table]!;
    docs[docs.findIndex((d) => d._id === id)] = doc;
    parId.set(id, doc);
  };
  const present = (id: string, op: string): MemoryDoc => {
    const d = parId.get(id);
    if (!d) throw new Error(`${op} : document absent ${id}`);
    return d;
  };

  // Les deux formes de Convex : `(id, …)` et `(table, id, …)` (convex 1.31 et après).
  const sansTable = (a: unknown[], n: number): unknown[] => (a.length > n ? a.slice(1) : a);
  const db = {
    get(...a: unknown[]) {
      const [id] = sansTable(a, 1) as [string];
      return aller(() => {
        const d = parId.get(id) ?? null;
        if (d) {
          lus(1, tableDe.get(id)!);
          pese([d], tableDe.get(id)!);
        }
        return d;
      });
    },
    query,
    normalizeId(table: string, id: string): string | null {
      return tableDe.get(id) === table || id.startsWith(`${table}_`) ? id : null;
    },
    insert(table: string, value: Record<string, unknown>) {
      return aller(() => {
        crees += 1;
        // `clock` : datée de l'heure (Date.now()), comme en Convex ; sinon à la suite des documents du monde.
        derniere = opts.clock ? Math.max(derniere + 1, Date.now()) : derniere + 1;
        const id = `${table}_w${String(crees).padStart(5, "0")}`;
        const doc = { ...sansUndefined(value), _id: id, _creationTime: derniere } as MemoryDoc;
        (tables[table] ??= []).push(doc);
        parId.set(id, doc);
        tableDe.set(id, table);
        noter("insert", table, id, value);
        suivre(table, null, doc, false);
        ecrit(doc, table);
        return id;
      });
    },
    patch(...a: unknown[]) {
      const [id, value] = sansTable(a, 2) as [string, Record<string, unknown>];
      return aller(() => {
        const d = present(id, "patch");
        const nouveau = sansUndefined({ ...d, ...value, _id: d._id, _creationTime: d._creationTime }) as MemoryDoc;
        remplacer(id, nouveau);
        noter("patch", tableDe.get(id)!, id, value);
        suivre(tableDe.get(id)!, d, nouveau, true);
        ecrit(nouveau, tableDe.get(id)!);
      });
    },
    replace(...a: unknown[]) {
      const [id, value] = sansTable(a, 2) as [string, Record<string, unknown>];
      return aller(() => {
        const d = present(id, "replace");
        const nouveau = { ...sansUndefined(value), _id: d._id, _creationTime: d._creationTime } as MemoryDoc;
        remplacer(id, nouveau);
        noter("replace", tableDe.get(id)!, id, value);
        suivre(tableDe.get(id)!, d, nouveau, true);
        ecrit(nouveau, tableDe.get(id)!);
      });
    },
    delete(...a: unknown[]) {
      const [id] = sansTable(a, 1) as [string];
      return aller(() => {
        const d = present(id, "delete");
        const table = tableDe.get(id)!;
        suivre(table, d, null, false);
        const docs = tables[table]!;
        docs.splice(
          docs.findIndex((d) => d._id === id),
          1,
        );
        parId.delete(id);
        noter("delete", table, id);
      });
    },
  };

  return {
    db,
    reads: () => reads,
    readsOf: (table: string) => parTable.get(table) ?? 0,
    resetReads: () => {
      reads = 0;
      parTable.clear();
      octetsLus = 0;
      octetsLusPar.clear();
      octetsEcrits = 0;
      octetsEcritsPar.clear();
    },
    readBytes: () => octetsLus,
    readBytesOf: (table: string) => octetsLusPar.get(table) ?? 0,
    writtenBytes: () => octetsEcrits,
    writtenBytesOf: (table: string) => octetsEcritsPar.get(table) ?? 0,
    writes: () => journal,
    allers: () => allers,
    resetAllers: () => {
      allers = 0;
    },
  };
}

/** Le sous-ensemble du constructeur de `.filter` Convex : field, eq/neq, and/or/not, comparaisons. */
function filtreConvex(f: (b: unknown) => unknown): (d: MemoryDoc) => boolean {
  type Expr = (d: MemoryDoc) => unknown;
  const val = (x: unknown): Expr => (typeof x === "function" ? (x as Expr) : () => x);
  const b = {
    field: (chemin: string): Expr => (d) => lire(d, chemin),
    eq: (x: unknown, y: unknown): Expr => (d) => comparer(val(x)(d), val(y)(d)) === 0,
    neq: (x: unknown, y: unknown): Expr => (d) => comparer(val(x)(d), val(y)(d)) !== 0,
    lt: (x: unknown, y: unknown): Expr => (d) => comparer(val(x)(d), val(y)(d)) < 0,
    lte: (x: unknown, y: unknown): Expr => (d) => comparer(val(x)(d), val(y)(d)) <= 0,
    gt: (x: unknown, y: unknown): Expr => (d) => comparer(val(x)(d), val(y)(d)) > 0,
    gte: (x: unknown, y: unknown): Expr => (d) => comparer(val(x)(d), val(y)(d)) >= 0,
    and: (...xs: unknown[]): Expr => (d) => xs.every((x) => Boolean(val(x)(d))),
    or: (...xs: unknown[]): Expr => (d) => xs.some((x) => Boolean(val(x)(d))),
    not: (x: unknown): Expr => (d) => !val(x)(d),
  };
  const expr = val(f(b));
  return (d) => Boolean(expr(d));
}

/** Une valeur écrite, recopiée, ses `undefined` notés `UNDEFINED` (un tableau garde sa longueur). */
function marquerUndefined(v: unknown): unknown {
  if (v === undefined) return UNDEFINED;
  if (Array.isArray(v)) return v.map(marquerUndefined);
  if (v !== null && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, marquerUndefined(x)]));
  return v;
}
