import { ConvexError, type ObjectType, type PropertyValidators } from "convex/values";
import { internalMutation as rawInternalMutation, mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { liveUserId } from "../session";
import { afterAppDelete, afterAppInsert, afterAppPatch, afterAppReplace } from "./radarAppRulesSync";
import { afterIdeaDelete, afterIdeaInsert, afterIdeaPatch, afterIdeaReplace } from "./radarIdeaLabelsSync";

/**
 * Les gardes du Radar dans Kopycat (déménagé de Jarvia le 20/11/2026). Dans Jarvia, ses écrans étaient gardés par la
 * permission « radar.use » d'un projet ; dans Kopycat, ils sont réservés à l'administration : les adresses de la
 * variable ADMIN_EMAILS, comme la page /admin (convex/admin.ts). Les fonctions « e2e » de Jarvia (graines et contrôles
 * des tests de bout en bout, gardées par un secret) deviennent internes : jamais appelables depuis un navigateur.
 */

/** L'utilisateur connecté, s'il est administrateur ; sinon une erreur. */
export async function requireAdmin(ctx: QueryCtx): Promise<Id<"users">> {
  const userId = await liveUserId(ctx);
  const email = userId ? (await ctx.db.get(userId))?.email?.toLowerCase() : undefined;
  const allowed = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!userId || !email || !allowed.includes(email)) throw new ConvexError({ code: "ADMIN_ONLY", message: "Réservé à l'administration." });
  return userId;
}

export type ProjectQueryCtx = QueryCtx & { userId: Id<"users"> };
export type ProjectMutationCtx = MutationCtx & { userId: Id<"users"> };

type Def<C, A extends PropertyValidators, R> = { args: A; handler: (ctx: C, args: ObjectType<A>) => R | Promise<R> };

/** Une requête des écrans du Radar : administrateurs seulement. `_permission` : le nom de la permission chez Jarvia. */
export function permissionQuery(_permission: string) {
  return <A extends PropertyValidators, R>(def: Def<ProjectQueryCtx, A, R>) =>
    query({
      args: def.args,
      handler: async (ctx: QueryCtx, args: ObjectType<A>): Promise<R> => def.handler(Object.assign({}, ctx, { userId: await requireAdmin(ctx) }), args),
    });
}

/** Une mutation des écrans du Radar : administrateurs seulement. */
export function permissionMutation(_permission: string) {
  return <A extends PropertyValidators, R>(def: Def<ProjectMutationCtx, A, R>) =>
    mutation({
      args: def.args,
      handler: async (raw: MutationCtx, args: ObjectType<A>): Promise<R> => {
        const ctx = withAppMirror(raw);
        return def.handler(Object.assign({}, ctx, { userId: await requireAdmin(ctx) }), args);
      },
    });
}

// ─── Le miroir des motifs des apps, tenu par chaque mutation du Radar ─────────

/**
 * Le contexte d'une mutation, dont la base tient le miroir radarAppRules (convex/radar/radarAppRulesSync) : chaque
 * `insert`, `patch`, `replace` ou `delete` d'une app y est reporté dans la même transaction, quel que soit le code qui
 * l'écrit. C'est ce qui rend le miroir sûr : pas de liste d'écrivains à tenir (14/12/2026). Toutes les mutations de
 * convex/radar passent par ici (`internalMutation`, `e2eMutation`, `permissionMutation`) ; un test refuse un
 * constructeur brut (tests/radar/radar-miroir-apps.test.ts). Une base sans `normalizeId` (contexte bricolé d'un
 * test) n'a pas de miroir.
 *
 * Il tient de même les libellés des idées d'accroches (radarIdeaLabels, convex/radar/radarIdeaLabelsSync, 15/12/2026) :
 * chaque écriture d'une idée y est reportée.
 */
export function withAppMirror<C extends { db: MutationCtx["db"] }>(ctx: C): C {
  const db = ctx.db;
  if (typeof db?.normalizeId !== "function") return ctx;
  const isApp = (id: unknown): id is Id<"radarApps"> => typeof id === "string" && db.normalizeId("radarApps", id) !== null;
  const isIdea = (id: unknown): id is Id<"radarIdeas"> => typeof id === "string" && db.normalizeId("radarIdeas", id) !== null;
  /** `(id, valeur)` ou `(table, id, valeur)` : les deux formes de Convex. */
  const split = (a: unknown[]): { id: unknown; value: unknown } => (a.length >= 3 ? { id: a[1], value: a[2] } : { id: a[0], value: a[1] });
  type Fn = (...a: unknown[]) => Promise<unknown>;
  const call = (name: "insert" | "patch" | "replace" | "delete", a: unknown[]) => (db[name] as unknown as Fn).apply(db, a);
  const ops: Record<string, Fn> = {
    insert: async (...a) => {
      const id = await call("insert", a);
      if (a[0] === "radarApps") await afterAppInsert(db, id as Id<"radarApps">);
      if (a[0] === "radarIdeas") await afterIdeaInsert(db, id as Id<"radarIdeas">);
      return id;
    },
    patch: async (...a) => {
      await call("patch", a);
      const { id, value } = split(a);
      if (isApp(id)) await afterAppPatch(db, id, value as Record<string, unknown>);
      else if (isIdea(id)) await afterIdeaPatch(db, id, value as Record<string, unknown>);
    },
    replace: async (...a) => {
      await call("replace", a);
      const { id } = split(a);
      if (isApp(id)) await afterAppReplace(db, id);
      else if (isIdea(id)) await afterIdeaReplace(db, id);
    },
    delete: async (...a) => {
      await call("delete", a);
      const id = a.length >= 2 ? a[1] : a[0];
      if (isApp(id)) await afterAppDelete(db, id);
      else if (isIdea(id)) await afterIdeaDelete(db, id);
    },
  };
  const wrapped = new Proxy(db, {
    get(target, prop) {
      if (typeof prop === "string" && prop in ops) return ops[prop];
      const v: unknown = Reflect.get(target, prop, target);
      return typeof v === "function" ? (v as Fn).bind(target) : v;
    },
  });
  return Object.assign({}, ctx, { db: wrapped });
}

/**
 * `internalMutation` du Radar : celui de Convex, dont la base tient le miroir des apps (`withAppMirror`). Mêmes
 * arguments, même usage ; le seul autorisé dans convex/radar.
 */
export const internalMutation = ((def: unknown) => {
  const d = (typeof def === "function" ? { handler: def } : def) as { handler: (ctx: MutationCtx, args: unknown) => unknown };
  return rawInternalMutation({ ...d, handler: (ctx: MutationCtx, args: unknown) => d.handler(withAppMirror(ctx), args) } as never);
}) as unknown as typeof rawInternalMutation;

/** Les fonctions de test de Jarvia : internes dans Kopycat. */
export const e2eMutation = internalMutation;
