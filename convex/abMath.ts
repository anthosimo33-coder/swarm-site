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
 * Ceux qui partent aussi d'un compte sans bras d'onboarding (11/12/2026) : un compte créé depuis /connexion, par exemple
 * depuis le bouton des tarifs, ne passe jamais par le tirage. Ses paywalls et ses clics sur payer manquaient à PostHog
 * (5 personnes du 08 au 11/12, dont une reprise d'achat). Ils partent sans `test` ni `bras` : hors de l'analyse du test.
 */
export const HORS_TEST_EVENTS = new Set(["paywall_vu", "paiement_commence"]);
/**
 * Les événements hors du test (mesure détaillée, convex/mesureMath.ts), gardés dans Convex seulement, sans bras exigé :
 * `arrivee`, la première page vue par un navigateur (origine, appareil, page) ; `prix_exposition`, le tirage du bras du test
 * de prix (TEST_PRIX), porté par sa propriété `prix` ; `caisse`, une étape du paiement intégré (src/paiement.js, 08/12/2026 :
 * `etape` ouvert, pret, garantie, termine, ferme, repli ou erreur), pour voir enfin où l'on s'arrête après le clic sur payer.
 * Jamais `paiement` : celui-là est le paiement reçu, écrit par le serveur seul (convex/whop.ts).
 */
export const MESURE_EVENTS = new Set(["arrivee", "prix_exposition", "caisse"]);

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

/** `bras` : celui du test ; null pour un événement de MESURE_EVENTS envoyé avant tout tirage, ou de HORS_TEST_EVENTS. */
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
  if (bras === null && (o.b !== undefined || (PAGE_EVENTS.has(o.e) && !HORS_TEST_EVENTS.has(o.e)))) return null;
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

/**
 * Le test de prix (06/12/2026) : le mensuel à 19,99 contre 29,99 (l'actuel), l'annuel à 239,88 contre 359,88 (12 mois au
 * prix du mensuel), la relance à 9,99 puis 19,99 contre 14,99 puis 29,99. Croisé avec celui de l'onboarding : deux tirages
 * indépendants dans le navigateur (src/ab.js), à la première page vue ; le bras est écrit sur le compte à l'inscription
 * (ab.enroll) et c'est lui que le serveur lit pour choisir le tarif Whop (convex/whop.ts, planFor). Un compte d'avant le
 * test n'a pas de bras : il paie 29,99.
 */
export const TEST_PRIX = "prix-mensuel-19-vs-29";
/**
 * L'ouverture du test (#108, en ligne le 06/12/2026 à 17 h 45, heure de Paris). Un visiteur arrivé avant, sans compte, est
 * tiré à sa visite suivante alors qu'il a pu voir 29,99 : il sort du bilan (décision du fondateur, 06/12), lui et le compte
 * qu'il ouvre.
 */
export const PRIX_DEBUT = Date.UTC(2026, 11, 6, 16, 45);
export type Prix = "19" | "29";
export const isPrix = (x: unknown): x is Prix => x === "19" || x === "29";
/** Les propriétés du test de prix sur un événement. `prix_force` : le bras imposé par ?prix= (à exclure de l'analyse). */
export const prixProps = (prix: Prix, forced: boolean) => ({ test_prix: TEST_PRIX, prix, ...(forced ? { prix_force: true } : {}) });

/** Le corps d'un envoi groupé à PostHog (POST {hôte}/batch/). `alias` : l'identifiant anonyme à rattacher au compte. */
export function batchBody(apiKey: string, events: { event: string; distinctId: string; properties: Record<string, unknown>; alias?: string }[], now = new Date()) {
  const batch: Record<string, unknown>[] = [];
  for (const e of events) {
    if (e.alias) batch.push({ event: "$identify", distinct_id: e.distinctId, properties: { $anon_distinct_id: e.alias }, timestamp: now.toISOString() });
    // Le bras posé aussi sur la personne (propriété « bras_onboarding »), pour découper n'importe quelle analyse par bras.
    // Le bras du test de prix aussi (« bras_prix »).
    const { bras, prix } = e.properties as { bras?: unknown; prix?: unknown };
    const set = { ...(bras === "A" || bras === "B" ? { bras_onboarding: bras } : {}), ...(isPrix(prix) ? { bras_prix: prix } : {}) };
    const properties = Object.keys(set).length ? { ...e.properties, $set: set } : e.properties;
    batch.push({ event: e.event, distinct_id: e.distinctId, properties, timestamp: now.toISOString() });
  }
  return { api_key: apiKey, batch };
}
