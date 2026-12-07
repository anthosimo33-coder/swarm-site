import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type MutationCtx } from "./_generated/server";
import { takeHit } from "./authLimits";

/**
 * Inscription par code (07/12, bras B de /plan) : la personne tape son e-mail, un code à 6 chiffres part, elle le tape
 * sur la page restée ouverte et entre. Pas de mot de passe à choisir. Les deux étapes passent par le fournisseur
 * « password » de convex/auth.ts (flows `code`, `code-verification`) ; ce module garde les codes.
 *
 * Le compte n'est créé qu'au code vérifié : une adresse tapée de travers ne laisse aucun compte derrière elle. Une adresse
 * qui a déjà un compte entre dans CE compte (le code prouve qu'on lit sa boîte, comme « mot de passe oublié ») : la
 * réponse à la demande est donc la même avec ou sans compte.
 */

export const CODE_TTL_MS = 15 * 60_000;
/** Essais sur un même code ; le dernier raté efface le code. */
export const CODE_TRIES = 5;
/** Codes demandés pour un même e-mail : 5 par heure (une adresse mal tapée, un e-mail qui tarde). */
export const SEND_PER_EMAIL = 5;
export const SEND_PER_EMAIL_WINDOW_MS = 60 * 60_000;
/** Tous e-mails confondus : borne l'envoi en masse (quota Resend), bien au-delà d'un usage réel. */
export const SEND_GLOBAL = 200;
export const SEND_GLOBAL_WINDOW_MS = 10 * 60_000;

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

/** L'empreinte d'un e-mail, clé de sa ligne et de son compteur d'envois (à part de celles de « mot de passe oublié »). */
export const signupKey = async (email: string) => "signup:" + (await sha256(email.trim().toLowerCase()));

async function dropExpired(ctx: MutationCtx, now: number) {
  for (const row of await ctx.db.query("signupCodes").withIndex("by_expires", (q) => q.lt("expiresAt", now)).take(20)) {
    await ctx.db.delete(row._id);
  }
}

/**
 * Une demande de code. Rend « limited » au-delà des plafonds, sinon « ok ». Le code de la demande précédente ne marche
 * plus. L'e-mail part par une tâche planifiée (convex/mail.ts) : la durée de la réponse ne dépend pas de l'envoi.
 */
export const request = internalMutation({
  // lang : la langue de la page, celle de l'e-mail du code.
  args: { email: v.string(), key: v.string(), hash: v.string(), code: v.string(), lang: v.optional(v.union(v.literal("fr"), v.literal("en"))) },
  handler: async (ctx, { email, key, hash, code, lang }): Promise<"ok" | "limited"> => {
    const now = Date.now();
    if (!(await takeHit(ctx, key, SEND_PER_EMAIL, SEND_PER_EMAIL_WINDOW_MS))) return "limited";
    if (!(await takeHit(ctx, "signupSend", SEND_GLOBAL, SEND_GLOBAL_WINDOW_MS))) return "limited";
    await dropExpired(ctx, now);
    for (const old of await ctx.db.query("signupCodes").withIndex("by_key", (q) => q.eq("key", key)).collect()) {
      await ctx.db.delete(old._id);
    }
    await ctx.db.insert("signupCodes", { key, codeHash: hash, expiresAt: now + CODE_TTL_MS, tries: 0 });
    await ctx.scheduler.runAfter(0, internal.mail.sendSignupCode, { to: email, code, ...(lang ? { lang } : {}) });
    return "ok";
  },
});

export type CheckResult =
  | { ok: true }
  | { ok: false; code: "CODE_INVALIDE"; left: number }
  | { ok: false; code: "CODE_EXPIRE" | "CODE_EPUISE" };

/**
 * Le code est-il le bon ? Un raté compte un essai ; le dernier raté efface le code ; le bon code est effacé (il a servi).
 * Rend son verdict au lieu de lever une erreur : une erreur annulerait l'essai compté.
 */
export const check = internalMutation({
  args: { key: v.string(), hash: v.string() },
  handler: async (ctx, { key, hash }): Promise<CheckResult> => {
    const row = await ctx.db.query("signupCodes").withIndex("by_key", (q) => q.eq("key", key)).first();
    if (!row) return { ok: false, code: "CODE_INVALIDE", left: CODE_TRIES };
    if (row.expiresAt <= Date.now()) {
      await ctx.db.delete(row._id);
      return { ok: false, code: "CODE_EXPIRE" };
    }
    if (row.codeHash !== hash) {
      const tries = row.tries + 1;
      if (tries >= CODE_TRIES) {
        await ctx.db.delete(row._id);
        return { ok: false, code: "CODE_EPUISE" };
      }
      await ctx.db.patch(row._id, { tries });
      return { ok: false, code: "CODE_INVALIDE", left: CODE_TRIES - tries };
    }
    await ctx.db.delete(row._id);
    return { ok: true };
  },
});

/**
 * Le compte de cet e-mail, s'il y en a un : celui de l'identifiant « mot de passe », sinon le seul compte à cette adresse
 * (Google). Plusieurs comptes à la même adresse (d'avant la règle « une adresse = un compte », audit S14) : `conflict`,
 * la personne passe par la connexion.
 */
export const accountFor = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, { email }): Promise<{ userId: Id<"users"> } | { conflict: true } | null> => {
    const login = await ctx.db.query("authAccounts")
      .withIndex("providerAndAccountId", (q) => q.eq("provider", "password").eq("providerAccountId", email)).first();
    if (login) return { userId: login.userId };
    const users = await ctx.db.query("users").withIndex("email", (q) => q.eq("email", email)).take(2);
    if (users.length === 1) return { userId: users[0]._id };
    return users.length > 1 ? { conflict: true } : null;
  },
});
