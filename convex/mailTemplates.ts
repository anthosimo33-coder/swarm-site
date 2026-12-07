/**
 * Les e-mails de Kopycat, d'après le canevas « Swarm sans abonnement » (rangée « E-mails », direction M2 « la carte » :
 * fond gris clair, carte blanche, logo au-dessus). Fond blanc seulement : aucune variante sombre.
 *
 * Écrits pour les messageries : tableaux, styles en ligne, logo en PNG hébergé (Gmail retire le SVG), polices du système
 * en repli d'Inter. Chaque e-mail a sa version texte. Module pur (convex/mail.ts l'envoie, scripts/mdp-oublie.test.mjs
 * le vérifie).
 *
 * Deux langues : le français (la source) et l'anglais américain, choisi par la langue du compte (users.lang) ou celle de
 * la page qui a déclenché l'envoi (mot de passe oublié, inscription). Le français est le défaut.
 */

const SITE = "https://www.kopycat.io";
const LOGO = `${SITE}/media/mail/kopycat-mark.png`;
const EDITEUR = "JARVIA STUDIO, 47 rue Vivienne, 75002 Paris";

const INK = "#0E0F12", SOFT = "#3A3F47", MUTED = "#5F656E", LINE = "#E6E6EA", GROUND = "#F3F3F5";
const SANS = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const DISPLAY = "'Inter Tight', Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Espaces fines insécables du français devant : ; ? ! (le texte seulement, jamais le HTML). */
const fr = (s: string) => s.replace(/ ([:;?!])/g, " $1");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Mail = { subject: string; html: string; text: string };
export type Lang = "fr" | "en";
/** Le texte dans sa langue : espaces fines du français, rien en anglais. */
const typo = (lang: Lang) => (s: string) => (lang === "en" ? s : fr(s));
/** L'adresse d'une page publique dans la langue du mail (src/i18n.js, PATHS). */
const page = (lang: Lang, frPath: string, enPath: string) => `${SITE}${lang === "en" ? enPath : frPath}`;

function layout({ title, preview, body, reason, lang = "fr", unsub }: { title: string; preview: string; body: string; reason: string; lang?: Lang; unsub?: string }): string {
  const ty = typo(lang);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${esc(title)}</title>
<style>
:root{color-scheme:light only}
@media (max-width:620px){.k-card{padding:32px 24px !important}.k-wrap{padding:24px 12px !important}.k-h1{font-size:26px !important}.k-code{font-size:34px !important;padding:16px 20px !important}}
</style>
</head>
<body style="margin:0;padding:0;background:${GROUND};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${GROUND};">
<tr><td class="k-wrap" align="center" style="padding:40px 16px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<tr><td style="padding:0 0 24px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle;padding-right:9px;"><img src="${LOGO}" width="26" height="26" alt="" style="display:block;border:0;"></td>
<td style="vertical-align:middle;font-family:${DISPLAY};font-size:21px;line-height:1;font-weight:800;letter-spacing:-0.03em;color:${INK};">kopycat</td>
</tr></table>
</td></tr>
<tr><td class="k-card" style="background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;padding:44px 48px 40px;font-family:${SANS};">
${body}
</td></tr>
<tr><td style="padding:24px 8px 0;font-family:${SANS};font-size:13px;line-height:1.5;color:${MUTED};">
${esc(ty(reason))}<br>
${unsub ? `<a href="${esc(unsub)}" style="color:${MUTED};">${lang === "en" ? "Unsubscribe from offers" : "Ne plus recevoir nos offres"}</a><br>\n` : ""}Kopycat · <a href="${SITE}" style="color:${MUTED};">www.kopycat.io</a><br>
${lang === "en" ? `Kopycat is operated by ${esc(EDITEUR)}, France.` : `Kopycat est édité par ${esc(EDITEUR)}.`}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// Les blocs reçoivent un texte déjà mis en forme pour sa langue (ty = typo(lang)).
const h1 = (t: string, ty = fr) =>
  `<h1 class="k-h1" style="margin:0 0 24px;font-family:${DISPLAY};font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-0.03em;color:${INK};">${esc(ty(t))}</h1>`;
const p = (t: string, size = 16, color = SOFT, last = false, ty = fr) =>
  `<p style="margin:0 0 ${last ? 0 : 24}px;font-size:${size}px;line-height:1.6;color:${color};">${esc(ty(t))}</p>`;

/** Le bouton d'action du site (pilule bleue, pastille ronde et flèche), en tableau pour les messageries. */
const button = (label: string, href: string, ty = fr) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;"><tr><td bgcolor="#0B6FE0" style="border-radius:999px;background:#0B6FE0;background-image:linear-gradient(180deg,#4C9AFF 0%,#0B6FE0 100%);border:1px solid #0A63C9;">`
  + `<a href="${esc(href)}" style="display:inline-block;padding:6px 6px 6px 24px;font-family:${SANS};font-size:16px;line-height:40px;font-weight:600;color:#FFFFFF;text-decoration:none;white-space:nowrap;">${esc(ty(label))}`
  + `<span style="display:inline-block;width:38px;height:38px;margin-left:12px;border-radius:50%;background:rgba(255,255,255,0.22);border:1px solid rgba(255,255,255,0.45);text-align:center;line-height:38px;font-size:17px;vertical-align:top;">&rarr;</span></a></td></tr></table>`;

/** Lignes « étiquette · valeur » séparées par des filets (mot de passe changé). */
const facts = (rows: [string, string][], ty = fr) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;border-bottom:1px solid ${LINE};">`
  + rows.map(([k, v]) => `<tr><td style="width:120px;padding:12px 16px 12px 0;border-top:1px solid ${LINE};font-size:15px;line-height:1.5;color:${MUTED};vertical-align:top;">${esc(ty(k))}</td>`
    + `<td style="padding:12px 0;border-top:1px solid ${LINE};font-size:15px;line-height:1.5;color:${INK};word-break:break-word;">${esc(ty(v))}</td></tr>`).join("")
  + `</table>`;

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/** « 24 novembre 2026 à 10 h 32 » à l'heure de Paris. */
export function parisDate(ms: number): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${Number(parts.day)} ${MONTHS[Number(parts.month) - 1]} ${parts.year} à ${Number(parts.hour)} h ${parts.minute}`;
}

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** « December 1, 2026, at 10:32 AM UTC » : un lecteur américain n'est pas à l'heure de Paris. */
export function utcDate(ms: number, withTime = true): string {
  const d = new Date(ms);
  const day = `${MONTHS_EN[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  if (!withTime) return day;
  const h = d.getUTCHours();
  return `${day}, at ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"} UTC`;
}

const reasonFor = (email: string, lang: Lang = "fr") =>
  lang === "en" ? `You’re getting this email because a Kopycat account uses ${email}.` : `Tu reçois cet e-mail parce qu’un compte Kopycat utilise ${email}.`;
const footText = (reason: string, lang: Lang = "fr") => lang === "en"
  ? ["—", reason, "Kopycat · www.kopycat.io", `Kopycat is operated by ${EDITEUR}, France.`]
  : ["—", fr(reason), "Kopycat · www.kopycat.io", `Kopycat est édité par ${EDITEUR}.`];

/** Le code de « mot de passe oublié » (parcours B) : le code dans l'objet, pour le lire dès la notification. */
export function resetCodeMail(code: string, email: string, lang: Lang = "fr"): Mail {
  if (!/^\d{6}$/.test(code)) throw new Error("code attendu : 6 chiffres");
  const shown = `${code.slice(0, 3)} ${code.slice(3)}`;
  const reason = reasonFor(email, lang);
  const ty = typo(lang);
  const en = lang === "en";
  const lines = en ? {
    title: "Your password reset code",
    use: "Enter it on the Kopycat page you left open. It expires in 15 minutes.",
    notMe: "Didn’t request this? You can ignore this email. Your password won’t change.",
  } : {
    title: "Ton code pour changer de mot de passe",
    use: "Entre-le sur la page de Kopycat restée ouverte. Il marche 15 minutes.",
    notMe: "Pas toi ? Ignore cet e-mail : ton mot de passe ne change pas.",
  };
  const body = h1(lines.title, ty)
    + `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;"><tr><td class="k-code" style="padding:18px 28px;border-radius:14px;background:${GROUND};border:1px solid ${LINE};font-family:${MONO};font-size:40px;line-height:1;font-weight:500;letter-spacing:0.14em;color:${INK};">${shown}</td></tr></table>`
    + p(lines.use, 16, SOFT, false, ty)
    + p(lines.notMe, 14, MUTED, true, ty);
  return {
    subject: en ? `${shown} is your Kopycat code` : `${shown} est ton code Kopycat`,
    html: layout({ title: lines.title, preview: en ? "It expires in 15 minutes." : "Il marche 15 minutes.", body, reason, lang }),
    text: [`${ty(lines.title)}${en ? ":" : " :"} ${shown}`, "", ty(lines.use), "", ty(lines.notMe), "", ...footText(reason, lang)].join("\n"),
  };
}

/**
 * Le code de l'inscription par code (07/12, bras B de /plan) : le code dans l'objet, pour le lire dès la notification.
 * Le compte n'existe pas encore (ou existe déjà, et le code y fait entrer) : la raison ne dit ni l'un ni l'autre.
 */
export function signupCodeMail(code: string, email: string, lang: Lang = "fr"): Mail {
  if (!/^\d{6}$/.test(code)) throw new Error("code attendu : 6 chiffres");
  const shown = `${code.slice(0, 3)} ${code.slice(3)}`;
  const en = lang === "en";
  const reason = en ? `You’re getting this email because the address ${email} was entered on Kopycat.`
    : `Tu reçois cet e-mail parce que l’adresse ${email} a été tapée sur Kopycat.`;
  const ty = typo(lang);
  const lines = en ? {
    title: "Your Kopycat code",
    use: "Enter it on the Kopycat page you left open. It expires in 15 minutes.",
    notMe: "Didn’t request this? You can ignore this email. Without this code, nothing happens.",
  } : {
    title: "Ton code Kopycat",
    use: "Entre-le sur la page de Kopycat restée ouverte. Il marche 15 minutes.",
    notMe: "Pas toi ? Ignore cet e-mail : sans ce code, rien ne se passe.",
  };
  const body = h1(lines.title, ty)
    + `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;"><tr><td class="k-code" style="padding:18px 28px;border-radius:14px;background:${GROUND};border:1px solid ${LINE};font-family:${MONO};font-size:40px;line-height:1;font-weight:500;letter-spacing:0.14em;color:${INK};">${shown}</td></tr></table>`
    + p(lines.use, 16, SOFT, false, ty)
    + p(lines.notMe, 14, MUTED, true, ty);
  return {
    subject: en ? `${shown} is your Kopycat code` : `${shown} est ton code Kopycat`,
    html: layout({ title: lines.title, preview: en ? "It expires in 15 minutes." : "Il marche 15 minutes.", body, reason, lang }),
    text: [`${ty(lines.title)}${en ? ":" : " :"} ${shown}`, "", ty(lines.use), "", ty(lines.notMe), "", ...footText(reason, lang)].join("\n"),
  };
}

/** Le mot de passe a changé (mot de passe oublié, Réglages, ou remise par le support) : les autres appareils sont déconnectés. */
export function passwordChangedMail(email: string, at: number, lang: Lang = "fr"): Mail {
  const en = lang === "en";
  const when = en ? utcDate(at) : `${parisDate(at)} (heure de Paris)`;
  const reason = reasonFor(email, lang);
  const ty = typo(lang);
  const lines = en ? {
    title: "Your password was changed",
    done: "The password for your Kopycat account was changed. Your other devices were logged out.",
    notMe: "Didn’t make this change? Change your password right away. The other person will be logged out.",
  } : {
    title: "Ton mot de passe a changé",
    done: "Le mot de passe de ton compte Kopycat a été changé. Tes autres appareils ont été déconnectés.",
    notMe: "Pas toi ? Change-le tout de suite : l’autre personne sera déconnectée.",
  };
  const href = page(lang, "/mot-de-passe-oublie", "/en/forgot-password");
  const [kAccount, kWhen] = en ? ["Account", "When"] : ["Compte", "Quand"];
  const body = h1(lines.title, ty) + p(lines.done, 16, SOFT, false, ty) + facts([[kAccount, email], [kWhen, when]], ty) + p(lines.notMe, 16, SOFT, false, ty)
    + button(en ? "It wasn’t me" : "Ce n’était pas moi", href, ty).replace("margin:0 0 24px;", "margin:0;");
  return {
    subject: en ? "Your password was changed" : "Ton mot de passe a été changé",
    html: layout({ title: lines.title, preview: en ? `On ${utcDate(at)}. Your other devices were logged out.` : `Le ${parisDate(at)}. Tes autres appareils ont été déconnectés.`, body, reason, lang }),
    text: [ty(lines.title), "", ty(lines.done), "", en ? `Account: ${email}` : `Compte : ${email}`, en ? `When: ${when}` : fr(`Quand : ${when}`), "", ty(lines.notMe), href, "", ...footText(reason, lang)].join("\n"),
  };
}

/** Bienvenue, à l'inscription par e-mail. */
export function welcomeMail(email: string, lang: Lang = "fr"): Mail {
  const en = lang === "en";
  const reason = en ? `You’re getting this email because you just created a Kopycat account with ${email}.`
    : `Tu reçois cet e-mail parce que tu viens de créer un compte Kopycat avec ${email}.`;
  const ty = typo(lang);
  const lines = en ? {
    title: "Welcome to Kopycat",
    start: "Start with Apps: the apps that creator networks are promoting right now on TikTok, Instagram and YouTube Shorts.",
  } : {
    title: "Bienvenue sur Kopycat",
    start: "Commence par Apps : les apps que les réseaux de créateurs poussent en ce moment sur TikTok, Instagram et YouTube Shorts.",
  };
  const href = `${SITE}/app/apps`;
  const created = en ? `<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${SOFT};">Your account is set up with <b style="color:${INK};">${esc(email)}</b>.</p>`
    : `<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${SOFT};">Ton compte est créé avec <b style="color:${INK};">${esc(email)}</b>.</p>`;
  const body = h1(lines.title, ty) + created + p(lines.start, 16, SOFT, false, ty) + button(en ? "See the apps" : "Voir les apps", href, ty).replace("margin:0 0 24px;", "margin:0;");
  return {
    subject: en ? "Your Kopycat account is ready" : "Ton compte Kopycat est prêt",
    html: layout({ title: lines.title, preview: en ? "The apps that creator networks are promoting right now." : "Les apps que les réseaux de créateurs poussent en ce moment.", body, reason, lang }),
    text: [ty(lines.title), "", en ? `Your account is set up with ${email}.` : `Ton compte est créé avec ${email}.`, "", ty(lines.start), href, "", ...footText(reason, lang)].join("\n"),
  };
}

/** Le compte est fermé (Réglages › Profil) : tout ce qu'il contenait est effacé. */
export function accountClosedMail(email: string, at: number, lang: Lang = "fr"): Mail {
  const en = lang === "en";
  const reason = en ? `You’re getting this email because your Kopycat account used ${email}.` : `Tu reçois cet e-mail parce que ton compte Kopycat utilisait ${email}.`;
  const day = en ? utcDate(at, false) : parisDate(at).replace(/ à .*$/, "");
  const ty = typo(lang);
  const lines = en ? {
    title: "Your account is closed",
    erased: "Everything in it has been deleted: folders, alerts, settings.",
    again: "You can create a new account with the same email anytime.",
  } : {
    title: "Ton compte est fermé",
    erased: "Tout ce qu’il contenait est effacé : dossiers, alertes, réglages.",
    again: "Tu peux recréer un compte avec la même adresse quand tu veux.",
  };
  const closed = en ? `<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${SOFT};">The account <b style="color:${INK};">${esc(email)}</b> was closed on ${esc(day)}. ${esc(lines.erased)}</p>`
    : `<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${SOFT};">Le compte <b style="color:${INK};">${esc(email)}</b> a été fermé le ${esc(day)}. ${esc(fr(lines.erased))}</p>`;
  const body = h1(lines.title, ty) + closed + p(lines.again, 16, SOFT, true, ty);
  return {
    subject: en ? "Your Kopycat account is closed" : "Ton compte Kopycat est fermé",
    html: layout({ title: lines.title, preview: en ? "Your folders, alerts and settings have been deleted." : "Tes dossiers, alertes et réglages ont été effacés.", body, reason, lang }),
    text: [ty(lines.title), "", en ? `The account ${email} was closed on ${day}. ${lines.erased}` : `Le compte ${email} a été fermé le ${day}. ${fr(lines.erased)}`, "", ty(lines.again), "", ...footText(reason, lang)].join("\n"),
  };
}

const rule = `<div style="height:1px;margin:0 0 24px;background:${LINE};line-height:1px;font-size:1px;">&nbsp;</div>`;
const fallback = (url: string, lang: Lang = "fr") =>
  `<p style="margin:0;font-size:13px;line-height:1.6;color:${MUTED};">${esc(lang === "en" ? "Button not working? Copy this link into your browser:" : fr("Le bouton ne marche pas ? Copie ce lien dans ton navigateur :"))}<br>`
  + `<a href="${esc(url)}" style="color:#0B6FE0;word-break:break-all;">${esc(url)}</a></p>`;
export const SUPPORT = "support@kopycat.io";

/** Le lien qui confirme une nouvelle adresse (Réglages › Profil), envoyé À la nouvelle adresse. */
export function confirmNewEmailMail(to: string, from: string, token: string, lang: Lang = "fr"): Mail {
  if (!/^[0-9a-f]{64}$/.test(token)) throw new Error("jeton attendu : 64 caractères hexadécimaux");
  const en = lang === "en";
  const href = `${page(lang, "/confirmer-adresse", "/en/confirm-email")}?t=${token}`;
  const reason = en ? "You’re getting this email because someone asked to use this address on a Kopycat account."
    : "Tu reçois cet e-mail parce que quelqu’un a demandé à mettre cette adresse sur un compte Kopycat.";
  const ty = typo(lang);
  const lines = en ? {
    title: "Confirm your new email",
    small: "The link expires in 24 hours. Didn’t request this? Ignore this email and nothing will change.",
  } : {
    title: "Confirme ta nouvelle adresse",
    small: "Le lien marche 24 heures. Pas toi ? Ignore cet e-mail : rien ne change.",
  };
  const change = en ? `<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${SOFT};">Your Kopycat account will switch from ${esc(from)} to <b style="color:${INK};">${esc(to)}</b> as soon as you confirm.</p>`
    : `<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${SOFT};">Ton compte Kopycat passera de ${esc(from)} à <b style="color:${INK};">${esc(to)}</b> dès que tu confirmes.</p>`;
  const body = h1(lines.title, ty) + change + button(en ? "Confirm this email" : "Confirmer cette adresse", href, ty) + p(lines.small, 14, MUTED, false, ty) + rule + fallback(href, lang);
  return {
    subject: en ? "Confirm your new email" : "Confirme ta nouvelle adresse",
    html: layout({ title: lines.title, preview: en ? "Your Kopycat account switches to this address as soon as you confirm." : "Ton compte Kopycat passe sur cette adresse dès que tu confirmes.", body, reason, lang }),
    text: [ty(lines.title), "", en ? `Your Kopycat account will switch from ${from} to ${to} as soon as you confirm:` : `Ton compte Kopycat passera de ${from} à ${to} dès que tu confirmes :`, href, "", ty(lines.small), "", ...footText(reason, lang)].join("\n"),
  };
}

/** L'adresse du compte a changé, envoyé à l'ANCIENNE adresse une fois la nouvelle confirmée. */
export function emailChangedMail(to: string, next: string, at: number, lang: Lang = "fr"): Mail {
  const en = lang === "en";
  const when = en ? utcDate(at) : `${parisDate(at)} (heure de Paris)`;
  const reason = en ? `You’re getting this email because your Kopycat account used ${to}.` : `Tu reçois cet e-mail parce que ton compte Kopycat utilisait ${to}.`;
  const ty = typo(lang);
  const lines = en ? {
    title: "Your account email changed",
    moved: "Your Kopycat account now uses a different email. Future emails will go there.",
  } : {
    title: "L’adresse de ton compte a changé",
    moved: "Ton compte Kopycat utilise maintenant une autre adresse. Les prochains e-mails partiront là-bas.",
  };
  const notMe = `<p style="margin:0;font-size:16px;line-height:1.6;color:${SOFT};">${esc(en ? "Didn’t make this change? Email us right away at" : fr("Pas toi ? Écris-nous tout de suite à"))} <a href="mailto:${SUPPORT}" style="color:#0B6FE0;font-weight:600;">${SUPPORT}</a>.</p>`;
  const [kBefore, kNow, kWhen] = en ? ["Before", "Now", "When"] : ["Avant", "Maintenant", "Quand"];
  const body = h1(lines.title, ty) + p(lines.moved, 16, SOFT, false, ty) + facts([[kBefore, to], [kNow, next], [kWhen, when]], ty) + notMe;
  return {
    subject: en ? "Your account email changed" : "L’adresse de ton compte a changé",
    html: layout({ title: lines.title, preview: en ? `Your Kopycat account now uses ${next}.` : `Ton compte Kopycat utilise maintenant ${next}.`, body, reason, lang }),
    text: en
      ? [lines.title, "", lines.moved, "", `Before: ${to}`, `Now: ${next}`, `When: ${when}`, "", `Didn’t make this change? Email us right away at ${SUPPORT}.`, "", ...footText(reason, lang)].join("\n")
      : [fr(lines.title), "", fr(lines.moved), "", `Avant : ${to}`, `Maintenant : ${next}`, fr(`Quand : ${when}`), "", fr(`Pas toi ? Écris-nous tout de suite à ${SUPPORT}.`), "", ...footText(reason)].join("\n"),
  };
}

// ─── L'offre des e-mails de relance (06/12/2026, convex/relance.ts) ───

const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
/** Jour, mois, année, heure, minute et jour de la semaine d'une date, à l'heure de Paris. */
function paris(ms: number) {
  const x = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" })
    .formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const y = Number(x.year), m = Number(x.month), d = Number(x.day);
  return { y, m, d, h: Number(x.hour), min: Number(x.minute), wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), day: Date.UTC(y, m - 1, d) / 864e5 };
}
/** L'heure de Paris d'une date (0 à 23). */
export const parisHour = (ms: number) => paris(ms).h;
/**
 * La fin de l'offre vue depuis `now`, à l'heure de Paris : « aujourd’hui à 15 h », « demain à 9 h 30 », sinon « mardi
 * 9 décembre à 15 h ».
 */
export function parisDeadline(endsAt: number, now: number): string {
  const e = paris(endsAt), n = paris(now);
  const at = `${e.h} h${e.min ? ` ${String(e.min).padStart(2, "0")}` : ""}`;
  const gap = e.day - n.day;
  return gap === 0 ? `aujourd’hui à ${at}` : gap === 1 ? `demain à ${at}` : `${DAYS[e.wd]} ${e.d} ${MONTHS[e.m - 1]} à ${at}`;
}
/** Les heures pleines qui restent avant la fin (au moins 1). */
export const hoursLeft = (endsAt: number, now: number) => Math.max(1, Math.floor((endsAt - now) / 3_600_000));

const money = (x: number, lang: Lang) => (lang === "en" ? `$${x.toFixed(2)}` : `${x.toFixed(2).replace(".", ",")} €`);

/**
 * Les 3 e-mails de l'offre « 1er mois à -50 % » envoyés à un compte sans abonnement : 1 à J+1 (l'offre, 72 h), 2 quand il
 * reste 24 h, 3 le dernier jour. `href` : le lien qui ouvre le paiement à ce prix ; `unsub` : la désinscription des
 * offres (aussi dans l'en-tête List-Unsubscribe, convex/relance.ts). En anglais, la fin se dit en heures (le lecteur n'est
 * pas à l'heure de Paris).
 */
export function offerMail(a: { step: 1 | 2 | 3; email: string; now: number; endsAt: number; href: string; unsub: string; offre: number; normal: number; lang?: Lang }): Mail {
  const lang = a.lang ?? "fr", en = lang === "en", ty = typo(lang);
  const O = money(a.offre, lang), N = money(a.normal, lang);
  const h = hoursLeft(a.endsAt, a.now), hours = `${h} hour${h > 1 ? "s" : ""}`;
  const when = parisDeadline(a.endsAt, a.now);
  const reason = en ? `You’re getting this email because you have a Kopycat account with ${a.email}.` : `Tu reçois cet e-mail parce que tu as un compte Kopycat avec ${a.email}.`;
  // Le ton (demande du fondateur, 06/12) : l'envie de gagner sa vie sans patron, pas les fonctions de Kopycat. Aucune
  // promesse de gain : l'e-mail parle de ceux qui y arrivent, jamais de ce que la personne gagnera.
  const cta = en ? "I’m in" : "Je me lance";
  let subject: string, preview: string, title: string, paras: string[], rows: [string, string][] = [];
  if (a.step === 1) {
    subject = en ? "50% off to start your own thing" : "-50 % pour lancer ton propre business";
    preview = en ? `Your first month at ${O} instead of ${N}, for the next ${hours}.` : `Ton 1er mois à ${O} au lieu de ${N}, jusqu’au ${when}.`;
    title = en ? "Your first month, 50% off" : "Ton premier mois à -50 %";
    paras = en ? ["You want to make a living with no boss. The people who pull it off aren’t smarter than you: they spot what’s already working, and they copy it.", "Kopycat shows you what’s working right now. The launching part is on you."]
      : ["Tu veux gagner ta vie sans patron. Ceux qui y arrivent ne sont pas plus malins que toi : ils repèrent ce qui marche déjà, et ils le copient.", "Kopycat te montre ce qui marche en ce moment. Le reste, c’est toi qui le lances."];
    rows = en ? [["First month", `${O} instead of ${N}`], ["After that", `${N} a month, cancel anytime`], ["Ends in", hours]]
      : [["Ton 1er mois", `${O} au lieu de ${N}`], ["Ensuite", `${N} par mois, sans engagement`], ["Jusqu’au", when]];
  } else if (a.step === 2) {
    subject = en ? `${hours} left for your first month at 50% off` : `Plus que ${h} h pour ton mois à -50 %`;
    preview = en ? `Your offer ends in ${hours}.` : `Ton offre se termine ${when}.`;
    title = en ? `${hours} left` : `Plus que ${h} heure${h > 1 ? "s" : ""}`;
    paras = en ? ["A year from now, you can be right where you are. Or you can have your own thing up and running.", `Your first month of Kopycat Pro at ${O} instead of ${N} ends in ${hours}.`]
      : ["Dans un an, tu peux être au même point. Ou avoir lancé ton truc à toi.", `Ton premier mois de Kopycat Pro à ${O} au lieu de ${N} se termine ${when}.`];
  } else {
    subject = en ? "Last hours for your first month at 50% off" : "Dernières heures pour ton mois à -50 %";
    preview = en ? `Your offer ends in ${hours}.` : `Ton offre se termine ${when}.`;
    title = en ? `Your offer ends in ${hours}` : `Ton offre se termine ${when}`;
    paras = en ? ["You can keep watching other people get rich online. Or do what they do, at half the price.", `After that, your first month of Kopycat Pro goes back to ${N}.`]
      : ["Tu peux continuer à regarder les autres s’enrichir sur les réseaux. Ou faire comme eux, à moitié prix.", `Après, ton premier mois de Kopycat Pro repasse à ${N}.`];
  }
  const body = h1(title, ty) + paras.map((t) => p(t, 16, SOFT, false, ty)).join("") + (rows.length ? facts(rows, ty) : "")
    + button(cta, a.href, ty).replace("margin:0 0 24px;", "margin:0;");
  const unsubLine = en ? `Unsubscribe from offers: ${a.unsub}` : fr(`Ne plus recevoir nos offres : ${a.unsub}`);
  return {
    subject,
    html: layout({ title, preview, body, reason, lang, unsub: a.unsub }),
    text: [ty(title), "", ...paras.flatMap((t) => [ty(t), ""]), ...rows.map(([k, v]) => ty(`${k}${en ? ":" : " :"} ${v}`)), ...(rows.length ? [""] : []),
      `${ty(cta)}${en ? ":" : " :"} ${a.href}`, "", ...footText(reason, lang).slice(0, 2), unsubLine, ...footText(reason, lang).slice(2)].join("\n"),
  };
}

/**
 * La page de désinscription des offres (convex/relance.ts, servie sur www.kopycat.io/desinscription/<clé>) : « ask » avant
 * le clic (un bouton qui envoie le formulaire : un robot qui suit les liens d'un e-mail ne désinscrit personne), « done »
 * après, « unknown » pour une clé inconnue. Même carte que les e-mails ; pas de script (la CSP du site n'en permet aucun).
 */
export function unsubscribePage(state: "ask" | "done" | "unknown", lang: Lang = "fr", email = ""): string {
  const en = lang === "en", ty = typo(lang);
  const t = {
    ask: en ? ["Unsubscribe from offers?", `No more offer emails will be sent to ${email}.`] : ["Ne plus recevoir nos offres ?", `Plus aucun e-mail d’offre ne partira à ${email}.`],
    done: en ? ["You’re unsubscribed", `You won’t get our offers at ${email} anymore.`] : ["C’est noté", `Tu ne recevras plus nos offres à ${email}.`],
    unknown: en ? ["This link no longer works", `To stop getting our emails, write to ${SUPPORT}.`] : ["Ce lien ne marche plus", `Pour ne plus recevoir nos e-mails, écris à ${SUPPORT}.`],
  }[state];
  const submit = state === "ask"
    ? `<form method="post" style="margin:0;"><button type="submit" style="display:inline-block;cursor:pointer;padding:6px 6px 6px 24px;border-radius:999px;border:1px solid #0A63C9;background:#0B6FE0;background-image:linear-gradient(180deg,#4C9AFF 0%,#0B6FE0 100%);font-family:${SANS};font-size:16px;line-height:40px;font-weight:600;color:#FFFFFF;">${esc(en ? "Unsubscribe" : "Me désinscrire")}<span style="display:inline-block;width:38px;height:38px;margin-left:12px;border-radius:50%;background:rgba(255,255,255,0.22);border:1px solid rgba(255,255,255,0.45);text-align:center;line-height:38px;font-size:17px;vertical-align:top;">&rarr;</span></button></form>`
    : `<p style="margin:0;font-size:15px;line-height:1.6;"><a href="${SITE}" style="color:${MUTED};">www.kopycat.io</a></p>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light only">
<title>${esc(ty(t[0]))} · Kopycat</title>
</head>
<body style="margin:0;padding:0;background:${GROUND};">
<div style="max-width:520px;margin:0 auto;padding:48px 16px;">
<div style="display:flex;align-items:center;gap:9px;margin:0 0 24px;"><img src="${LOGO}" width="26" height="26" alt=""><span style="font-family:${DISPLAY};font-size:21px;line-height:1;font-weight:800;letter-spacing:-0.03em;color:${INK};">kopycat</span></div>
<div style="background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;padding:40px 36px;font-family:${SANS};">
${h1(t[0], ty)}${p(t[1], 16, SOFT, false, ty)}${submit}
</div>
</div>
</body>
</html>`;
}

// ─── Les e-mails du premier paiement (07/12/2026, promis par le paywall D de /plan ; convex/whop.ts les planifie) ───
// Maquettes : canevas « Swarm sans abonnement », rangée « E-mails au premier paiement » (v2 validée par le fondateur).
// Les outils cités sont ceux qu'on utilise nous-mêmes : Claude Code, Vercel, Convex, Whop ou Stripe ; NodeMaven, IPFighter.

/** Le texte avec ses **gras** : en HTML, du texte échappé et des <b> ; en texte brut, sans les astérisques. */
const rich = (s: string, ty: (s: string) => string) =>
  esc(ty(s)).replace(/\*\*(.+?)\*\*/g, `<b style="color:${INK};font-weight:600;">$1</b>`);
const plain = (s: string) => s.replace(/\*\*/g, "");
/** Les guillemets français, avec leurs espaces fines, en plus de fr(). */
const frq = (s: string) => fr(s).replace(/« /g, "«\u202f").replace(/ »/g, "\u202f»");

type Part = { p: string } | { prompt: string } | { choice: string; text: string };
type Step = { title: string; parts: Part[] };

const stepP = (t: string, ty: (s: string) => string, last: boolean) =>
  `<p style="margin:0 0 ${last ? 0 : 8}px;font-size:15px;line-height:1.6;color:${SOFT};">${rich(t, ty)}</p>`;
const stepPart = (x: Part, ty: (s: string) => string, last: boolean) => {
  const gap = last ? 0 : 10;
  if ("p" in x) return stepP(x.p, ty, last);
  if ("prompt" in x) {
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 ${gap}px;"><tr><td style="padding:14px 16px;border-radius:12px;background:${GROUND};border:1px solid ${LINE};font-size:14px;line-height:1.6;color:${INK};">${rich(x.prompt, ty)}</td></tr></table>`;
  }
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 ${gap}px;"><tr><td style="padding:16px 18px;border-radius:12px;border:1px solid ${LINE};">`
    + `<p style="margin:0 0 6px;font-size:16px;line-height:1.4;font-weight:700;color:${INK};">${esc(x.choice)}</p>`
    + `<p style="margin:0;font-size:15px;line-height:1.6;color:${SOFT};">${rich(x.text, ty)}</p></td></tr></table>`;
};
/** Une étape numérotée : la pastille, le titre, puis ses paragraphes, encadrés et prompts. */
const stepBlock = (n: number, s: Step, ty: (s: string) => string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;"><tr>`
  + `<td width="42" valign="top" style="width:42px;padding:0;vertical-align:top;"><div style="width:26px;height:26px;border-radius:50%;background:${GROUND};border:1px solid ${LINE};text-align:center;line-height:26px;font-family:${MONO};font-size:13px;font-weight:500;color:${INK};">${n}</div></td>`
  + `<td valign="top" style="padding:0;vertical-align:top;"><p style="margin:0 0 8px;padding-top:2px;font-size:17px;line-height:1.4;font-weight:600;color:${INK};">${esc(ty(s.title))}</p>`
  + s.parts.map((x, i) => stepPart(x, ty, i === s.parts.length - 1)).join("") + `</td></tr></table>`;
/** `colon` : « : » en anglais, « : » précédé d'une espace en français (`ty` la rend fine). */
const stepText = (n: number, s: Step, ty: (s: string) => string, colon: string) => [
  `${n}. ${ty(s.title)}`,
  ...s.parts.map((x) => ("p" in x ? plain(ty(x.p)) : "prompt" in x ? `   > ${plain(ty(x.prompt))}` : `   ${ty(x.choice + colon)} ${plain(ty(x.text))}`)),
  "",
];

type Guide = { subject: string; preview: string; title: string; intro: string; facts: [string, string][]; steps: Step[]; after?: string; cta: string };

function guideMail(g: Guide, email: string, lang: Lang): Mail {
  const en = lang === "en";
  const ty = en ? (s: string) => s : frq;
  const colon = en ? ":" : " :";
  const reason = en ? `You’re getting this email because you just upgraded to Kopycat Pro with ${email}.`
    : `Tu reçois cet e-mail parce que tu viens de passer à Kopycat Pro avec ${email}.`;
  const href = `${SITE}/app/apps`;
  const body = h1(g.title, ty) + p(g.intro, 16, SOFT, false, ty) + facts(g.facts, ty)
    + g.steps.map((s, i) => stepBlock(i + 1, s, ty)).join("")
    + (g.after ? p(g.after, 14, MUTED, false, ty) : "")
    + button(g.cta, href, ty).replace("margin:0 0 24px;", "margin:0;");
  return {
    subject: g.subject,
    html: layout({ title: g.title, preview: g.preview, body, reason, lang }),
    text: [ty(g.title), "", ty(g.intro), "", ...g.facts.map(([k, v]) => ty(`${k}${colon} ${v}`)), "",
      ...g.steps.flatMap((s, i) => stepText(i + 1, s, ty, colon)), ...(g.after ? [ty(g.after), ""] : []),
      `${ty(g.cta + colon)} ${href}`, "", ...footText(reason, lang)].join("\n"),
  };
}

const SALES_SITE: Record<Lang, Guide> = {
  fr: {
    subject: "Ton site de vente, pas à pas",
    preview: "Claude Code, Vercel, Convex, et Whop ou Stripe pour encaisser.",
    title: "Ton site de vente, pas à pas",
    intro: "Ton idée ne rapporte rien tant que personne ne peut payer. Voici comment monter ton site et encaisser, étape par étape, avec les outils qu’on utilise nous-mêmes.",
    facts: [["Claude Code", "L’IA qui construit ton site"], ["Vercel", "Ton site en ligne. Gratuit"], ["Convex", "Ta base de données. Gratuit"]],
    steps: [
      { title: "Tes comptes", parts: [{ p: "Crée ton compte sur **vercel.com**, puis sur **convex.dev**. Installe l’app Claude depuis **claude.ai/download** : Claude Code est dans l’onglet Code." }] },
      { title: "Ta page, à ton nom", parts: [
        { p: "Dans Kopycat, ouvre la fiche de ton app, appuie sur « Copier le site » et télécharge les captures. Ouvre Claude Code sur le dossier des captures et colle le prompt : il refait la page, à ton nom et à tes couleurs." },
        { p: "Pas de bouton « Copier le site » sur sa fiche ? Écris à Claude Code :" },
        { prompt: "Fais la page d’accueil de mon app [son nom], qui [ce qu’elle fait] pour [qui]." },
      ] },
      { title: "Ton app, sur Convex", parts: [{ p: "Écris ensuite : « Fais l’app elle-même : [ce qu’elle fait]. Les comptes et les données sur Convex. » Claude Code te demande de te connecter à Convex, puis la construit." }] },
      { title: "Choisis qui encaisse", parts: [
        { choice: "Whop", text: "Le plus simple, et c’est ce qu’on utilise : Whop encaisse, reverse la TVA à ta place et te vire le reste. Crée ton compte sur **whop.com**, puis ton produit avec son prix." },
        { choice: "Stripe", text: "La TVA et les factures sont pour toi. Crée ton compte sur **stripe.com**, puis ton produit avec son prix." },
        { p: "Puis écris à Claude Code : « Branche le paiement Whop (ou Stripe) : seuls ceux qui ont payé entrent dans l’app. » Il te dit quelles clés copier." },
      ] },
      { title: "Mets-le en ligne", parts: [{ p: "Écris : « Mets le site en ligne sur Vercel. » Claude Code te demande de te connecter à Vercel, puis te donne l’adresse de ton site." }] },
      { title: "Mets l’adresse en bio", parts: [{ p: "Mets l’adresse de ton site dans la bio de chacun de tes comptes." }] },
    ],
    cta: "Lancer mon idée",
  },
  en: {
    subject: "Your sales site, step by step",
    preview: "Claude Code, Vercel, Convex, and Whop or Stripe to get paid.",
    title: "Your sales site, step by step",
    intro: "Your idea makes nothing until someone can pay for it. Here’s how to build your site and start getting paid, one step at a time, with the tools we use ourselves.",
    facts: [["Claude Code", "The AI that builds your site"], ["Vercel", "Your site, online. Free"], ["Convex", "Your database. Free"]],
    steps: [
      { title: "Your accounts", parts: [{ p: "Create your account on **vercel.com**, then on **convex.dev**. Install the Claude app from **claude.ai/download**: Claude Code is in the Code tab." }] },
      { title: "Your page, under your name", parts: [
        { p: "In Kopycat, open your app’s page, tap “Copy site” and download the captures. Open Claude Code on the captures folder and paste the prompt: it rebuilds the page with your name and your colors." },
        { p: "No “Copy site” button on its page? Tell Claude Code:" },
        { prompt: "Build the homepage for my app [its name], which [what it does] for [who]." },
      ] },
      { title: "Your app, on Convex", parts: [{ p: "Then write: “Build the app itself: [what it does]. Accounts and data on Convex.” Claude Code asks you to log in to Convex, then builds it." }] },
      { title: "Pick who collects the money", parts: [
        { choice: "Whop", text: "The easiest, and what we use: Whop collects the payment, handles sales tax for you and pays out the rest. Create your account on **whop.com**, then your product and its price." },
        { choice: "Stripe", text: "Sales tax and invoices are on you. Create your account on **stripe.com**, then your product and its price." },
        { p: "Then tell Claude Code: “Connect Whop (or Stripe) payments: only people who paid get into the app.” It tells you which keys to copy." },
      ] },
      { title: "Put it online", parts: [{ p: "Write: “Put the site online on Vercel.” Claude Code asks you to log in to Vercel, then gives you your site’s address." }] },
      { title: "Put the address in your bio", parts: [{ p: "Add your site’s address to the bio of each of your accounts." }] },
    ],
    cta: "Launch my idea",
  },
};

/** Le pas à pas du site de vente (« Le pas à pas t’arrive par mail dès le paiement », paywall D) : en français ou en anglais. */
export const salesSiteMail = (email: string, lang: Lang = "fr"): Mail => guideMail(SALES_SITE[lang], email, lang);

const US_METHOD: Guide = {
  subject: "Poster aux États-Unis, depuis la France",
  preview: "Le proxy, le téléphone, le compte Apple, et la vérification avant chaque session.",
  title: "Poster aux États-Unis, depuis la France",
  intro: "TikTok montre tes vidéos aux gens du pays où il te croit. Pour qu’il te croie aux États-Unis, ton téléphone doit l’être de bout en bout : sa langue, son compte Apple et sa connexion.",
  facts: [["Téléphone", "Un iPhone à effacer, même ancien"], ["Proxy", "Un proxy américain NodeMaven"]],
  steps: [
    { title: "Le proxy américain", parts: [{ p: "Prends un proxy américain sur **nodemaven.com**. Garde son serveur, son port, son identifiant et son mot de passe : ils servent à l’étape 3." }] },
    { title: "Le téléphone, remis en anglais (US)", parts: [{ p: "Retire la carte SIM, puis **Réglages › Général › Transférer ou réinitialiser l’iPhone › Effacer contenu et réglages**. Au redémarrage, choisis English, puis United States. Ensuite, **Settings › General › Date & Time** : la ville de ton proxy." }] },
    { title: "Le proxy dans le téléphone", parts: [{ p: "**Settings › Wi-Fi › ⓘ** à côté de ton réseau **› Configure Proxy › Manual**. Entre le serveur, le port, l’identifiant et le mot de passe NodeMaven." }] },
    { title: "Le compte iCloud américain", parts: [{ p: "Crée un nouvel identifiant Apple, pays United States, sans moyen de paiement (None). Connecte-le à l’App Store, puis télécharge TikTok." }] },
    { title: "Ton IP, avant chaque session", parts: [{ p: "Ouvre **ipfighter.com** dans Safari : il doit te voir aux États-Unis, avec un bon score de confiance. Tu vois la France ? N’ouvre pas TikTok." }] },
    { title: "Le compte, 3 jours avant la première vidéo", parts: [{ p: "Crée ton compte TikTok sur ce téléphone, proxy branché. Pendant 3 jours, regarde, like et suis des comptes de ta niche, sans poster. Ton fil « Pour toi » doit être en anglais : s’il est en français, quelque chose fuit. Ensuite, poste, avec les textes de tes vidéos en anglais." }] },
  ],
  after: "Un téléphone, un pays : ne te connecte jamais à ce compte depuis ton téléphone de tous les jours.",
  cta: "Lancer mon idée",
};

/**
 * La méthode pour poster aux États-Unis depuis la France (« La méthode t’arrive par mail », paywall D). En français
 * seulement (décision du fondateur, 07/12/2026) : le paywall anglais ne la promet pas.
 */
export const usMethodMail = (email: string): Mail => guideMail(US_METHOD, email, "fr");
