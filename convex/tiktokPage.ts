/**
 * La page publique TikTok d'une vidéo ou d'un compte, lue d'une seule façon (audit Q51, 19/11 : la requête, la lecture
 * du JSON __UNIVERSAL_DATA_FOR_REHYDRATION__ et du statusCode étaient écrites 3 fois, l'en-tête User-Agent 2 fois ; une
 * copie corrigée laissait les autres en panne, et miniatures, pays et carrousels ne tombaient pas en panne ensemble).
 * Lue par convex/imageCopy.ts (miniature, photo de profil) et convex/radarRegions.ts (pays, carrousel). Module pur : ni
 * base ni Node, seulement fetch.
 */

/** L'en-tête User-Agent de toutes les lectures de pages publiques (TikTok, Instagram, sites des apps). */
export const PAGE_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
/** Un serveur qui ne répond plus ne bloque pas l'action : 15 s par page, lecture du corps comprise. */
export const PAGE_MS = 15_000;
const HEADERS = { "User-Agent": PAGE_UA, "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8" };

type Get = (url: string, init: RequestInit) => Promise<Response | null>;
const plainGet: Get = (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(PAGE_MS) });

export const videoPageUrl = (id: string, handle?: string | null) => `https://www.tiktok.com/@${encodeURIComponent(handle || "tiktok")}/video/${id}`;
export const userPageUrl = (handle: string) => `https://www.tiktok.com/@${encodeURIComponent(handle)}`;

/**
 * Ce que dit la page : `detail`, la partie `scope` de ses données (webapp.video-detail, webapp.user-detail), et `html`
 * (pour un repli) ; `gone` si TikTok dit que la vidéo ou le compte n'existe pas ou plus (GONE_CODES) ; rien du
 * tout si la page n'a pas répondu (refus passager, délai). `get` : la lecture à utiliser (celle d'imageCopy.ts, qui
 * vérifie l'hôte et borne le corps), fetch avec délai sinon.
 */
/**
 * Les codes où TikTok dit que la vidéo ou le compte n'existe pas, plus, ou n'est pas visible : compte inexistant (10202),
 * vidéo inexistante (10204), vidéo privée ou masquée (10213, 10216, 10217), compte banni (10221), compte privé (10222,
 * 10223). Avant le 13/12/2026, TOUT code non nul valait « disparu » : le 04/12 entre 16 h 40 et 17 h 15, 4 580 comptes
 * ont été abandonnés par la lecture IA du genre (« compte disparu », 3 essais d'un coup), 425 par minute, sur des comptes
 * bien vivants, encore montrés le 12/12.
 */
export const GONE_CODES = new Set([10202, 10204, 10213, 10216, 10217, 10221, 10222, 10223]);
const oddSeen = new Set<number>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TikTokPage = { detail?: any; html?: string; gone?: boolean };
export async function tiktokPage(url: string, scope: "webapp.video-detail" | "webapp.user-detail", get: Get = plainGet): Promise<TikTokPage> {
  try {
    const res = await get(url, { headers: HEADERS });
    if (!res?.ok) return {};
    const html = await res.text();
    const m = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    let detail: unknown;
    try { detail = m ? (JSON.parse(m[1]) as { __DEFAULT_SCOPE__?: Record<string, unknown> })?.__DEFAULT_SCOPE__?.[scope] : undefined; } catch { detail = undefined; }
    const status = (detail as { statusCode?: unknown } | undefined)?.statusCode;
    if (typeof status === "number" && status !== 0) {
      if (GONE_CODES.has(status)) return { gone: true, html };
      // Un autre code (contrôle anti-robot, refus passager) : rien n'est sûr, comme une page qui n'a pas répondu.
      if (!oddSeen.has(status)) { oddSeen.add(status); console.warn(`[tiktok] statusCode ${status} lu comme « sans réponse » (${scope})`); }
      return { html };
    }
    return { detail, html };
  } catch {
    return {};
  }
}
