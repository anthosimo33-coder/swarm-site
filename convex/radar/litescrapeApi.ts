/**
 * Client Litescrape (https://api.litescrape.com) pour les relevés payants des comptes TikTok du Radar (poste « tiktok »),
 * branché le 14/12/2026 DEVANT TikHub et ScrapeCreators (convex/radar/radarProviders, `litescrapeJobs`).
 *
 * Banc du 14/12/2026 (228 appels sur un échantillon de la prod, réponses gardées hors du dépôt) :
 *  - les vidéos d'un profil arrivent au format WEB de TikTok (`itemStruct`, celui des pages publiques) : chaque vidéo est
 *    lue par radarFreeMath.webItemVideo, comme la voie gratuite. Son, pub, abonnés, langue, durée, miniature : 100 % ;
 *    mentions 98 % ; rejoué par ce parseur sur les 352 vidéos déjà rangées : texte à l'écran identique 84 sur 84 (les
 *    autres n'en ont ni d'un côté ni de l'autre), son identique 352 sur 352, aucune vue sous celle rangée ;
 *  - vues : celles de TikTok, arrondies à la centaine au-delà de 10 000 comme partout (même compteur que notre relevé
 *    maison sur 55 vidéos) ;
 *  - le pays de la vidéo (`locationCreated`) n'est JAMAIS dans la liste (0 sur 1 491) ; la route d'une vidéo le donne
 *    (78 sur 78) : `lsVideoRegion`.
 *
 * Facturation (mesurée au banc) : 0,15 $ les 1 000 appels (radarSignalsMath.LS_PRICE_USD) ; seules les réponses 200
 * sont facturées (209 crédits pour 209 réponses 200 : 404, 503 et 400 gratuits, `billed: false`) ; la lecture du solde
 * (`/api/keys/status`) est gratuite. Un appel coupé par le délai ou le réseau a une facturation INCONNUE : compté
 * comme facturé (la borne haute). Une clé fait 5 appels en même temps au plus (`concurrency_limit`) : l'appelant borne
 * (radarProviders.LS_CONCURRENCY).
 *
 * Clé : `process.env.LITESCRAPE_API_KEY`, envoyée en en-tête `Authorization: Bearer`. Elle n'entre JAMAIS dans une URL,
 * un message d'erreur ou un journal (un message qui la contiendrait la voit remplacée par « *** »). Sans clé, rien ne
 * part. Les réponses portent un lien d'avis (`submit_feedback_for_this_response_here`) : il n'est jamais suivi.
 */
import { cleanText, type SignalInput } from "./radarSignalsMath";
import { webItemVideo } from "./radarFreeMath";

const BASE = "https://api.litescrape.com";
/** Délai d'un appel quand l'appelant n'en donne pas (il le borne par l'échéance de son passage, cf radarProviders). */
export const LS_TIMEOUT_MS = 30_000;
/** Vidéos demandées par page d'un profil : 20, comme chez TikHub (la route en sert 35 au plus, au même prix). */
export const LS_PAGE_COUNT = 20;

export const LS_ROUTES = {
  profileVideos: "/api/tiktok/profile-videos",
  video: "/api/tiktok/video",
  status: "/api/keys/status",
} as const;
export type LsRoute = (typeof LS_ROUTES)[keyof typeof LS_ROUTES];
/** La lecture du solde : ni facturée, ni comptée. */
const FREE_ROUTES: readonly string[] = [LS_ROUTES.status];

export const lsKeyPresent = () => !!process.env.LITESCRAPE_API_KEY;

/**
 * Pourquoi un appel a échoué :
 *  dry : plus de crédit (402) · key : clé refusée (401, 403) · rate : trop d'appels (429) · down : panne (5xx, dont
 *  503 `service_unavailable`) · gone : introuvable (404 `not_found` : compte ou vidéo) · bad : autre refus (4xx, dont
 *  400 `invalid_request`) · unknown : délai dépassé ou réseau (facturation inconnue).
 */
export type LsKind = "dry" | "key" | "rate" | "down" | "gone" | "bad" | "unknown";
/**
 * Le résultat d'un appel. `calls` : les appels facturés (ou à facturation inconnue) qu'il a coûtés, 0 ou 1. Pas de
 * champ `credits` (exprès) : un appelant qui l'additionnerait aux crédits ScrapeCreators ne compile pas.
 */
export type LsResult<T> = { ok: true; value: T; calls: number } | { ok: false; kind: LsKind; status?: number; error: string; calls: number };
/** `timeoutMs` : délai de l'appel ; `fetchImpl` : pour les tests. */
export type LsOpts = { timeoutMs?: number; fetchImpl?: typeof fetch };

const obj = (x: unknown): Record<string, unknown> | null => (x !== null && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : null);
const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

/** Un texte sans la clé, coupé à 200 caractères sans moitié d'emoji (cf tikhubApi.masked). */
function masked(text: string, key: string): string {
  return cleanText(key ? text.split(key).join("***") : text, 200);
}

/** Un appel GET. La réponse entière est rendue. */
export async function lsGet(route: LsRoute, params: Record<string, string>, opts: LsOpts = {}): Promise<LsResult<Record<string, unknown>>> {
  const key = process.env.LITESCRAPE_API_KEY ?? "";
  if (!key) return { ok: false, kind: "key", error: "LITESCRAPE_API_KEY absente", calls: 0 };
  const billed = !FREE_ROUTES.includes(route);
  const query = new URLSearchParams(params).toString();
  const url = `${BASE}${route}${query ? `?${query}` : ""}`;
  const fetchImpl = opts.fetchImpl ?? fetch;
  let status: number;
  let text: string;
  try {
    const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(opts.timeoutMs ?? LS_TIMEOUT_MS) });
    status = res.status;
    text = await res.text();
  } catch (e) {
    // Délai dépassé ou réseau : Litescrape a peut-être répondu (et facturé). Compté comme facturé.
    const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e);
    return { ok: false, kind: "unknown", error: `Litescrape ${route} : ${masked(msg, key)}`, calls: billed ? 1 : 0 };
  }
  let body: Record<string, unknown> = {};
  try {
    body = obj(JSON.parse(text)) ?? {};
  } catch {
    // Corps non JSON : on garde le statut, jamais l'URL.
  }
  if (status < 200 || status >= 300) {
    const why = typeof body.error_code === "string" ? body.error_code : typeof body.error === "string" ? body.error : text;
    const kind: LsKind =
      status === 402 ? "dry" : status === 401 || status === 403 ? "key" : status === 429 ? "rate" : status === 404 ? "gone" : status >= 500 ? "down" : "bad";
    // Un refus n'est pas facturé, sauf si la réponse dit le contraire.
    return { ok: false, kind, status, error: masked(`Litescrape HTTP ${status} ${route} : ${why}`, key), calls: billed && body.billed === true ? 1 : 0 };
  }
  return { ok: true, value: body, calls: billed && body.billed !== false ? 1 : 0 };
}

/**
 * Le curseur de la page suivante : celui de la réponse quand `has_more` le dit, s'il avance (un curseur qui ne change
 * pas ferait relire la même page).
 */
function nextCursor(body: Record<string, unknown>, cursor?: string): string | null {
  if (body.has_more !== true) return null;
  const c = typeof body.cursor === "number" ? String(body.cursor) : typeof body.cursor === "string" ? body.cursor : "";
  return /^\d{1,25}$/.test(c) && c !== "0" && c !== cursor ? c : null;
}

/**
 * Une page des vidéos d'un compte (les plus récentes d'abord, les épinglées en tête), même forme que
 * tikhubApi.thProfilePage — plus `items`, les vidéos brutes, pour les relire avec un pays (`lsRelocate`). Un compte
 * inexistant répond 404 gratuit (`gone`). `regionHint` : le pays connu du compte (cf radarFreeMath.webItemVideo).
 */
export async function lsProfilePage(
  handle: string,
  cursor?: string,
  opts: LsOpts = {},
  regionHint?: string,
): Promise<LsResult<{ videos: SignalInput[]; next: string | null; items: Record<string, unknown>[] }>> {
  const r = await lsGet(LS_ROUTES.profileVideos, { handle, count: String(LS_PAGE_COUNT), ...(cursor ? { cursor } : {}) }, opts);
  if (!r.ok) return r;
  const items = list(r.value.items)
    .map(obj)
    .filter((x): x is Record<string, unknown> => x !== null);
  const videos = items.map((it) => webItemVideo(it, handle, undefined, regionHint)).filter((x): x is SignalInput => x !== null);
  return { ok: true, calls: r.calls, value: { videos, next: nextCursor(r.value, cursor), items } };
}

/** Le pays de création d'une vidéo (`locationCreated`), lu sur la route d'une vidéo ; `null` : elle ne le dit pas. */
export async function lsVideoRegion(videoId: string, opts: LsOpts = {}): Promise<LsResult<string | null>> {
  const r = await lsGet(LS_ROUTES.video, { video_id: videoId }, opts);
  if (!r.ok) return r;
  const loc = obj(r.value.item)?.locationCreated;
  return { ok: true, calls: r.calls, value: typeof loc === "string" && /^[A-Za-z]{2}$/.test(loc.trim()) ? loc.trim().toUpperCase() : null };
}

/**
 * Les vidéos d'une page relues avec les pays trouvés (`regions`, par vidéo) : ces vidéos-là les portent, et le pays le
 * plus fréquent sert d'indice de langue aux autres (radarFreeMath.webItemVideo). Rien de trouvé : `videos` telles quelles.
 */
export function lsRelocate(items: readonly Record<string, unknown>[], handle: string, regions: ReadonlyMap<string, string>, videos: readonly SignalInput[]): SignalInput[] {
  if (regions.size === 0) return [...videos];
  const counts = new Map<string, number>();
  for (const r of regions.values()) counts.set(r, (counts.get(r) ?? 0) + 1);
  const hint = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  const out: SignalInput[] = [];
  for (const it of items) {
    const found = typeof it.id === "string" ? regions.get(it.id) : undefined;
    const v = webItemVideo(found && !it.locationCreated ? { ...it, locationCreated: found } : it, handle, undefined, hint);
    if (v) out.push(v);
  }
  return out;
}

/** Le solde de la clé (gratuit) : les appels restants. */
export async function lsStatus(opts: LsOpts = {}): Promise<LsResult<{ remaining: number }>> {
  const r = await lsGet(LS_ROUTES.status, {}, opts);
  if (!r.ok) return r;
  const remaining = r.value.remaining_calls;
  if (typeof remaining !== "number" || !Number.isFinite(remaining)) return { ok: false, kind: "bad", error: "Litescrape : solde illisible", calls: 0 };
  return { ok: true, calls: 0, value: { remaining: Math.max(0, Math.floor(remaining)) } };
}
