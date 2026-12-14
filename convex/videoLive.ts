/**
 * Les pages vidéo (boards « video:<id> ») rangées en deux documents (14/12/2026). À chaque passage de la synchro,
 * presque toutes changent, mais seulement par leurs chiffres (banc réel : 97 % des pages vidéo changent d'un passage à
 * l'autre, leur partie stable sur 0,4 % d'entre elles). Réécrites entières, elles faisaient l'essentiel de ce qu'écrit
 * radarStore.saveBoards. Désormais :
 *   - « video:<id> » : la partie stable (légende, transcription, libellés IA, compte, app, son, miniature…), où chaque
 *     champ vivant garde sa place avec la valeur null, et la marque LIVE_MARK. Réécrite seulement si elle change ;
 *   - « vivant:video:<id> » : les champs vivants (LIVE_FIELDS) et son heure d'écriture. Petite, réécrite à chaque passage.
 * La synchro coupe (radarSync.writePages, après la signature des adresses) ; boards.get recolle (joinVideoPage) : même
 * page, champ pour champ et dans le même ordre. Une page rangée avant (sans la marque) est rendue telle quelle.
 */

/** Préfixe de la clé de la partie vivante : « vivant:video:<id> ». Jamais lue seule par l'app (boards.get rend null). */
export const LIVE_PREFIX = "vivant:";
/** Les champs d'une page vidéo qui changent à chaque passage : chiffres, courbe, `x`, abonnés et vues habituelles du compte, suite de lecture de l'app (classée par vues). */
export const LIVE_FIELDS = ["views", "x", "likes", "comments", "shares", "saves", "snapshots", "fans", "normal", "playlist"] as const;
/** La marque d'une partie stable : sa partie vivante est à lire à côté. */
export const LIVE_MARK = "_vivant";

const LIVE = new Set<string>(LIVE_FIELDS);
type Doc = Record<string, unknown>;
const isDoc = (x: unknown): x is Doc => !!x && typeof x === "object" && !Array.isArray(x);

/** Une page qui se coupe : les pages vidéo. */
export const splitsPage = (key: string) => key.startsWith("video:");
export const liveKeyOf = (key: string) => LIVE_PREFIX + key;
export const isLiveKey = (key: string) => key.startsWith(LIVE_PREFIX);

/**
 * La page coupée : [partie stable, partie vivante], ou null si ce n'est pas un objet. Les champs vivants absents de la
 * page le restent dans les deux parties. L'heure de la page (`updatedAt`) est dans les deux : chacune la sienne, de sa
 * dernière écriture (l'empreinte l'ignore, radarSync.hashLen).
 */
export function splitVideoPage(data: unknown): [Doc, Doc] | null {
  if (!isDoc(data)) return null;
  const stable: Doc = {}, live: Doc = "updatedAt" in data ? { updatedAt: data.updatedAt } : {};
  for (const [k, x] of Object.entries(data)) {
    if (x === undefined) continue; // jamais rangé par Convex, jamais rendu par JSON : absent des deux parties
    if (LIVE.has(k)) { stable[k] = null; live[k] = x; } else stable[k] = x;
  }
  stable[LIVE_MARK] = 1;
  return [stable, live];
}

/** La partie stable d'une page coupée (porte la marque) ? */
export const isStablePart = (data: unknown): data is Doc => isDoc(data) && LIVE_MARK in data;

/**
 * La page recollée : la partie stable (sans sa marque), chaque champ vivant à sa place, et l'heure la plus récente des
 * deux parties, celle de la dernière fois que la page a changé, comme quand elle était rangée entière.
 */
export function joinVideoPage(stable: Doc, live: Doc): Doc {
  const out: Doc = {};
  for (const [k, x] of Object.entries(stable)) if (k !== LIVE_MARK) out[k] = x;
  for (const [k, x] of Object.entries(live)) if (k !== "updatedAt") out[k] = x;
  const a = stable.updatedAt, b = live.updatedAt;
  if ("updatedAt" in out && typeof a === "number" && typeof b === "number") out.updatedAt = Math.max(a, b);
  return out;
}
