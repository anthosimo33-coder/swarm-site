/**
 * Le test A/B de l'onboarding avant le paywall (26/11/2026), sans base ni réseau : ce que le serveur accepte d'une page et
 * ce qu'il envoie à PostHog. Testé par scripts/ab.test.mjs.
 *
 * Bras A : le parcours d'avant (inscription, aperçu, formules). Bras B : l'onboarding /plan (maquette B1 retenue), puis
 * l'inscription au milieu, puis le paywall. Le bras est tiré dans le navigateur à l'arrivée sur le parcours (src/ab.js),
 * gardé, puis écrit sur le compte à l'inscription (ab.enroll).
 */

export const TEST = "onboarding-avant-paywall";
export type Bras = "A" | "B";

/** Les événements du test qu'une page peut envoyer, relayés à PostHog. Les autres (inscription, paiement) ne partent que du serveur. */
export const PAGE_EVENTS = new Set(["ab_exposition", "onboarding_vu", "onboarding_reponse", "paywall_vu", "paiement_commence"]);
/**
 * Les événements hors du test (mesure détaillée, convex/mesureMath.ts), gardés dans Convex seulement, sans bras exigé :
 * `arrivee`, la première page vue par un navigateur (origine, appareil, page).
 */
export const MESURE_EVENTS = new Set(["arrivee"]);

/** L'identifiant anonyme d'un navigateur : un UUID tiré par la page (crypto.randomUUID). */
export const VISITOR_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Un robot, d'après l'en-tête User-Agent de la requête qui porte l'événement (POST /e) : moteurs de recherche, aperçus de
 * lien, robots d'IA, outils de mesure, navigateurs sans écran, scripts. Lu à la volée, jamais gardé : seul le oui ou non
 * l'est (le parcours porte `robot`). Ajouté le 04/12/2026 : 30 visiteurs tirés en A contre 13 en B, tout l'écart venant
 * de visiteurs A qui n'ont rien fait d'autre que le tirage. Un robot qui exécute /inscription sans suivre la redirection
 * vers /plan compte en A et ne laisse rien en B. Un navigateur piloté (navigator.webdriver) n'envoie déjà rien (src/ab.js).
 *
 * Prudent : les navigateurs intégrés de TikTok, Instagram, Facebook ou Snapchat sont des personnes, jamais des robots. Une
 * adresse de contact (« +http… », « …@… ») ne figure que dans un robot. « bot » collé à un nom de modèle de téléphone
 * (CUBOT) n'en est pas un.
 */
const ROBOT_RE = new RegExp([
  "(?<!cu)bot(?![a-z])", "spider", "crawl", "slurp", "scrap", "archiver", "fetcher", "externalhit", "externalagent",
  "headless", "lighthouse", "pagespeed", "ptst/", "gtmetrix", "pingdom", "uptime", "monitor", "inspectiontool",
  "googleother", "google-[a-z]", "apis-google", "mediapartners", "url ?preview", "uri ?preview", "link ?preview",
  "web ?preview", "bingpreview", "^whatsapp/", "iframely", "embedly", "^python", "python-", "^curl/", "^wget",
  "go-http", "okhttp", "^java/", "libwww", "httpclient", "^axios", "node-fetch", "undici", "phantomjs", "selenium",
  "puppeteer", "playwright", "cypress", "\\+https?:", "@[a-z0-9-]+\\.[a-z]{2,}",
].join("|"), "i");
export const estRobot = (ua: string | null | undefined): boolean => !ua || !ua.trim() || ROBOT_RE.test(ua);

/** Les comptes de test (domaines réservés aux exemples, cf. convex/mail.ts) n'entrent pas dans le test. */
const TEST_DOMAINS = new Set(["exemple.fr", "ex.fr", "exemple.com", "example.com", "example.org", "example.net"]);
export const isTestEmail = (email: string | null | undefined) => !!email && TEST_DOMAINS.has(email.split("@").pop()!.toLowerCase());

/** Un compte n'entre dans le test qu'à sa création : passé ce délai, c'est un compte d'avant (hors test). */
export const ENROLL_WINDOW_MS = 30 * 60 * 1000;

/** `bras` : celui du test ; null seulement pour un événement de MESURE_EVENTS envoyé avant tout tirage. */
export type PageEvent = { event: string; visitor: string; user: string | null; bras: Bras | null; props: Record<string, string | number | boolean>; forced: boolean };

/**
 * Lit ce qu'une page envoie à /e (texte JSON : { e, v, b, u?, f?, p? } ; u : l'id du compte connecté, s'il l'est). Rend null pour tout ce qui ne colle pas : événement
 * inconnu, identifiant qui n'est pas un UUID, bras inconnu, propriétés autres que des valeurs simples et courtes.
 */
export function parsePageEvent(body: string): PageEvent | null {
  if (typeof body !== "string" || body.length > 2000) return null;
  let j: unknown;
  try { j = JSON.parse(body); } catch { return null; }
  if (!j || typeof j !== "object" || Array.isArray(j)) return null;
  const o = j as Record<string, unknown>;
  if (typeof o.e !== "string" || !(PAGE_EVENTS.has(o.e) || MESURE_EVENTS.has(o.e))) return null;
  if (typeof o.v !== "string" || !VISITOR_RE.test(o.v)) return null;
  const bras: Bras | null = o.b === "A" || o.b === "B" ? o.b : null;
  if (bras === null && (o.b !== undefined || PAGE_EVENTS.has(o.e))) return null;
  const props: Record<string, string | number | boolean> = {};
  if (o.p !== undefined) {
    if (!o.p || typeof o.p !== "object" || Array.isArray(o.p)) return null;
    const entries = Object.entries(o.p as Record<string, unknown>);
    if (entries.length > 8) return null;
    for (const [k, val] of entries) {
      if (!/^[a-z_]{1,24}$/.test(k)) return null;
      if (typeof val === "string") { if (val.length > 80) return null; props[k] = val; }
      else if (typeof val === "number" && Number.isFinite(val)) props[k] = val;
      else if (typeof val === "boolean") props[k] = val;
      else return null;
    }
  }
  const user = typeof o.u === "string" && /^[a-z0-9]{20,40}$/.test(o.u) ? o.u : null;
  return { event: o.e, visitor: o.v, user, bras, props, forced: o.f === true };
}

/**
 * Les propriétés communes de tout événement du test. `force` : le bras a été imposé par ?bras= (à exclure de l'analyse).
 * Aucun nom en « $ » ici : ces propriétés passent par le planificateur de Convex, qui refuse un champ commençant par « $ »
 * (le 27/11, /e répondait 500 pour cette raison). Le « $set » de PostHog est ajouté au dernier moment, dans batchBody.
 */
export const testProps = (bras: Bras, forced: boolean) => ({ test: TEST, bras, ...(forced ? { force: true } : {}) });

/** Le corps d'un envoi groupé à PostHog (POST {hôte}/batch/). `alias` : l'identifiant anonyme à rattacher au compte. */
export function batchBody(apiKey: string, events: { event: string; distinctId: string; properties: Record<string, unknown>; alias?: string }[], now = new Date()) {
  const batch: Record<string, unknown>[] = [];
  for (const e of events) {
    if (e.alias) batch.push({ event: "$identify", distinct_id: e.distinctId, properties: { $anon_distinct_id: e.alias }, timestamp: now.toISOString() });
    // Le bras posé aussi sur la personne (propriété « bras_onboarding »), pour découper n'importe quelle analyse par bras.
    const bras = (e.properties as { bras?: unknown }).bras;
    const properties = bras === "A" || bras === "B" ? { ...e.properties, $set: { bras_onboarding: bras } } : e.properties;
    batch.push({ event: e.event, distinct_id: e.distinctId, properties, timestamp: now.toISOString() });
  }
  return { api_key: apiKey, batch };
}
