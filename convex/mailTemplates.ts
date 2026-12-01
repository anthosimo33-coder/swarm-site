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

function layout({ title, preview, body, reason, lang = "fr" }: { title: string; preview: string; body: string; reason: string; lang?: Lang }): string {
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
Kopycat · <a href="${SITE}" style="color:${MUTED};">www.kopycat.io</a><br>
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
