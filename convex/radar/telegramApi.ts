/**
 * Alertes Telegram du Radar (14/12/2026) : le bot et le groupe que Jarvia utilisait avant le déménagement du Radar
 * (Jarvia #547 ; ses alertes de solde passaient par `notifications.sendNotification`). Kopycat n'a pas d'écran de
 * notifications : le canal est réglé par deux variables du déploiement, `TELEGRAM_BOT_TOKEN` (le jeton du bot) et
 * `RADAR_TELEGRAM_CHAT_ID` (le groupe). Sans l'une ou l'autre, rien ne part.
 *
 * Le jeton est dans l'adresse de l'API Telegram (`/bot<jeton>/sendMessage`) : il n'entre JAMAIS dans un message
 * d'erreur ou un journal (remplacé par « *** »).
 */
const BASE = "https://api.telegram.org";
/** Délai d'un envoi : une alerte ne retient pas la fin d'un passage. */
export const TG_TIMEOUT_MS = 10_000;

export const telegramReady = (env: Record<string, string | undefined> = process.env): boolean => !!env.TELEGRAM_BOT_TOKEN?.trim() && !!env.RADAR_TELEGRAM_CHAT_ID?.trim();

export type TgResult = { ok: true } | { ok: false; error: string };

/** Envoie `text` (HTML de Telegram) au groupe du Radar ; jamais d'aperçu de lien. */
export async function sendTelegram(text: string, opts: { fetchImpl?: typeof fetch; timeoutMs?: number } = {}): Promise<TgResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.RADAR_TELEGRAM_CHAT_ID?.trim();
  if (!token || !chat) return { ok: false, error: "Telegram non réglé (TELEGRAM_BOT_TOKEN, RADAR_TELEGRAM_CHAT_ID)" };
  const mask = (s: string) => s.split(token).join("***").slice(0, 300);
  try {
    const res = await (opts.fetchImpl ?? fetch)(`${BASE}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(opts.timeoutMs ?? TG_TIMEOUT_MS),
    });
    if (res.ok) return { ok: true };
    return { ok: false, error: mask(`Telegram ${res.status} : ${await res.text().catch(() => "")}`) };
  } catch (e) {
    return { ok: false, error: mask(`Telegram injoignable : ${e instanceof Error ? e.message : String(e)}`) };
  }
}
