import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { accountClosedMail, confirmNewEmailMail, emailChangedMail, passwordChangedMail, resetCodeMail, salesSiteMail, signupCodeMail, usMethodMail, welcomeMail, type Lang, type Mail } from "./mailTemplates";

/** La langue de l'e-mail (convex/mailTemplates.ts) : celle du compte ou de la page ; absente, le français. */
const lang = v.optional(v.union(v.literal("fr"), v.literal("en")));
const L = (x: Lang | undefined): Lang => x ?? "fr";

/**
 * L'envoi des e-mails, par l'API de Resend (domaine kopycat.io, vérifié chez Resend le 24/11/2026).
 * Variables du déploiement : RESEND_API_KEY (obligatoire), MAIL_FROM (facultatif, « Kopycat <compte@kopycat.io> » sinon),
 * MAIL_REPLY_TO (facultatif, support@kopycat.io sinon : une réponse à un e-mail arrive au support, redirigé par ImprovMX).
 * Sans clé, l'envoi échoue en clair dans les journaux de Convex : rien ne part en silence.
 */
const FROM = "Kopycat <compte@kopycat.io>";
const REPLY_TO = "support@kopycat.io";

/**
 * Les adresses des comptes de test (@exemple.fr, @ex.fr, cf. l'admin) et les domaines réservés aux exemples : jamais
 * d'envoi. Ces boîtes n'existent pas, et chaque rebond abîme la réputation d'envoi de kopycat.io chez Resend.
 */
const TEST_DOMAINS = new Set(["exemple.fr", "ex.fr", "exemple.com", "example.com", "example.org", "example.net"]);
export const isTestAddress = (to: string) => TEST_DOMAINS.has(to.trim().toLowerCase().split("@").pop() ?? "");

/** `headers` : en-têtes en plus (les offres : List-Unsubscribe et List-Unsubscribe-Post, RFC 8058). */
export async function sendMail(to: string, mail: Mail, tag: string, headers?: Record<string, string>): Promise<string> {
  if (isTestAddress(to)) {
    console.log(`adresse de test : e-mail « ${tag} » non envoyé`);
    return "";
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error(`RESEND_API_KEY absente du déploiement : e-mail « ${tag} » non envoyé`);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || FROM, reply_to: process.env.MAIL_REPLY_TO || REPLY_TO, to: [to], subject: mail.subject, html: mail.html, text: mail.text,
      tags: [{ name: "type", value: tag }], ...(headers ? { headers } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend a refusé l'e-mail « ${tag} » (HTTP ${res.status}) : ${(await res.text()).slice(0, 300)}`);
  const { id } = (await res.json()) as { id?: string };
  return id ?? "";
}

/** Le code de « mot de passe oublié » (convex/passwordReset.ts le planifie). */
export const sendResetCode = internalAction({
  args: { to: v.string(), code: v.string(), lang },
  handler: async (_ctx, { to, code, lang: l }) => {
    const id = await sendMail(to, resetCodeMail(code, to, L(l)), "mot-de-passe-oublie");
    if (id) console.log(`e-mail « mot-de-passe-oublie » parti chez Resend : ${id}`);
  },
});

/** Le code de l'inscription par code (convex/signupCode.ts, bras B de /plan). */
export const sendSignupCode = internalAction({
  args: { to: v.string(), code: v.string(), lang },
  handler: async (_ctx, { to, code, lang: l }) => {
    const id = await sendMail(to, signupCodeMail(code, to, L(l)), "code-inscription");
    if (id) console.log(`e-mail « code-inscription » parti chez Resend : ${id}`);
  },
});

/** Le mot de passe a changé (convex/auth.ts reset-verification, users.changePassword, users.resetPassword). */
export const sendPasswordChanged = internalAction({
  args: { to: v.string(), at: v.number(), lang },
  handler: async (_ctx, { to, at, lang: l }) => {
    const id = await sendMail(to, passwordChangedMail(to, at, L(l)), "mot-de-passe-change");
    if (id) console.log(`e-mail « mot-de-passe-change » parti chez Resend : ${id}`);
  },
});

/** Bienvenue, après une inscription par e-mail (convex/auth.ts signUp). */
export const sendWelcome = internalAction({
  args: { to: v.string(), lang },
  handler: async (_ctx, { to, lang: l }) => {
    const id = await sendMail(to, welcomeMail(to, L(l)), "bienvenue");
    if (id) console.log(`e-mail « bienvenue » parti chez Resend : ${id}`);
  },
});

/** Le compte est fermé (users.deleteAccount) ; l'adresse est prise avant l'effacement. */
export const sendAccountClosed = internalAction({
  args: { to: v.string(), at: v.number(), lang },
  handler: async (_ctx, { to, at, lang: l }) => {
    const id = await sendMail(to, accountClosedMail(to, at, L(l)), "compte-ferme");
    if (id) console.log(`e-mail « compte-ferme » parti chez Resend : ${id}`);
  },
});

/** Le lien qui confirme une nouvelle adresse (users.changeEmail, users.resendEmailChange). */
export const sendConfirmNewEmail = internalAction({
  args: { to: v.string(), from: v.string(), token: v.string(), lang },
  handler: async (_ctx, { to, from, token, lang: l }) => {
    const id = await sendMail(to, confirmNewEmailMail(to, from, token, L(l)), "confirmer-adresse");
    if (id) console.log(`e-mail « confirmer-adresse » parti chez Resend : ${id}`);
  },
});

/** L'ancienne adresse prévenue, une fois la nouvelle confirmée (users.confirmEmailChange). */
export const sendEmailChanged = internalAction({
  args: { to: v.string(), next: v.string(), at: v.number(), lang },
  handler: async (_ctx, { to, next, at, lang: l }) => {
    const id = await sendMail(to, emailChangedMail(to, next, at, L(l)), "adresse-changee");
    if (id) console.log(`e-mail « adresse-changee » parti chez Resend : ${id}`);
  },
});

/** Le pas à pas du site de vente, au premier paiement (convex/whop.ts, paidMailsOnce). */
export const sendSalesSite = internalAction({
  args: { to: v.string(), lang },
  handler: async (_ctx, { to, lang: l }) => {
    const id = await sendMail(to, salesSiteMail(to, L(l)), "pas-a-pas");
    if (id) console.log(`e-mail « pas-a-pas » parti chez Resend : ${id}`);
  },
});

/** La méthode pour poster aux États-Unis, au premier paiement d'un compte en français (convex/whop.ts, paidMailsOnce). */
export const sendUsMethod = internalAction({
  args: { to: v.string() },
  handler: async (_ctx, { to }) => {
    const id = await sendMail(to, usMethodMail(to), "methode-us");
    if (id) console.log(`e-mail « methode-us » parti chez Resend : ${id}`);
  },
});
