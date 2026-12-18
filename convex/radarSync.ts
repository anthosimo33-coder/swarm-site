"use node";

import v8 from "node:v8";
import vm from "node:vm";
import { gunzipSync, gzipSync } from "node:zlib";
import { convexToJson, jsonToConvex, v, type JSONValue, type Value } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import type { FunctionReference } from "convex/server";
import { internalAction, type ActionCtx } from "./_generated/server";
import { appStoreHit, appStoreLookup, copyImage } from "./imageCopy";
import { COVER_ID, signedPage } from "./coverSign";
import { backgroundOff, TIKTOK_LEASE } from "./background";
import { NUITS_PAR_SYNCHRO, nuitDeSynchro } from "./syncCadence";
import { isLiveKey, liveKeyOf, splitsPage, splitVideoPage } from "./videoLive";
import { APP_STORE_ID, appsListPage, buildBoards, coverKey, creatorListPages, formatChoice, isShownFormat, HOME_CREATORS, homeCreatorCandidate, homeCreatorOrder, iconKey, prepareFormats, slimFormat, siteOf, type GroupOut, type PagesPlan, type Part, type RApp, type Raw, type RFormat, type RSignal, type RTracked, type RVideo } from "./radarModels";

/** Version de la règle qui associe une app à sa fiche App Store (convex/imageCopy.ts, sameApp). */
const STORE_RULE = 6; // 6 : à plusieurs candidates, titre exact ou nette avance en avis ; 5 : fiche exacte par l'identifiant du Radar ; sinon recherche France puis États-Unis, refusée si le nom est ambigu ; icône gardée

/**
 * Synchronisation du Radar, une nuit sur quatorze depuis le 18/12/2026 (une sur sept depuis le 15/12, une sur trois depuis le 14/12, une sur deux depuis le 21/11 ; convex/syncCadence.ts ; cron, convex/crons.ts, et lui seul : les lectures de fond ne la relancent plus
 * depuis le 20/11), en étapes (voir « Synchro par groupes d'apps » plus bas) :
 *  1. `run` lit l'export du Radar (ses tables, RADAR_LOCAL=1 ; sinon celui de Jarvia, clé JARVIA_EXPORT_SECRET) : apps, comptes,
 *     formats, signaux, et les fiches App Store ;
 *  2. `runGroup`, un par groupe d'apps : ses vidéos, puis ses fiches d'app, de créateur et ses pages vidéo ;
 *  3. `runGlobal` : les pages communes, puis le ménage (pages et images que plus rien ne cite) et les files de vérification.
 * Les images manquantes sont copiées ensuite (copyMedia, qui se relance jusqu'au bout de la liste). Lancer à la main :
 * `npx convex run radarSync:run '{"manual": true}'` (passe aussi sur le dev, où SWARM_SYNC_OFF coupe le cron) ;
 * suivre dans `syncRuns` (un passage n'a `finishedAt` qu'une fois l'étape globale finie) et `[mem]` des journaux.
 */

const DEFAULT_EXPORT_URL = "https://giddy-bass-969.eu-west-1.convex.site";
const TABLES = ["apps", "tracked", "trackedVideos", "formats", "signals"] as const;
/**
 * Images à copier par passage, au plus (F19, 20/11) : toute la liste de la synchro. Avant, 400 par passage seulement, et
 * c'étaient les ~23 passages par jour qui suivaient l'afflux. La copie a son propre rythme : copyMedia copie ce que ses
 * 4 min permettent (~400), puis se relance sur la suite.
 * 15/12/2026 (une synchro par semaine) : le plafond d'un passage suit le nombre de nuits qu'il couvre. Les 30 000 d'avant
 * étaient déjà atteints à une nuit sur deux (12 et 14/12 : 30 115 et 30 799 images à copier, 30 000 copiées), soit
 * ~15 000 par nuit ; à 30 000 par semaine, les deux tiers des miniatures d'une semaine ne seraient jamais copiées par la
 * synchro, et leur lecture IA, qui n'attend qu'elle (convex/background.ts), serait abandonnée. 105 000 par passage :
 * ~18 h de copie après la synchro, en fichiers de MEDIA_FILE_ITEMS (copyMedia relit son fichier à chaque maillon : un
 * seul fichier de 105 000 serait relu ~260 fois).
 * 18/12/2026 (une synchro toutes les deux semaines) : 210 000 par passage, ~36 h de copie. La fin du passage range ces
 * fichiers au fil de l'eau (runFinish) : elle ne tient jamais plus d'un fichier en mémoire.
 */
const MEDIA_PER_NIGHT = 15_000;
export const MEDIA_PER_PASS = NUITS_PAR_SYNCHRO * MEDIA_PER_NIGHT;
export const MEDIA_FILE_ITEMS = 30_000;
// 14/11 : 1 min (au lieu de 5) — copier 546 miniatures en 4 min faisait passer la synchro de 387 à 502 Mo (mémoire de
// sharp non rendue), et elle mourait à l'écriture des pages (limite 512 Mo). Les miniatures non copiées le sont à la
// première demande de /cover (la lecture IA ne les demande plus, 14/12/2026 : elle attend la copie) ; les icônes passent d'abord.
const MEDIA_BUDGET_MS = 4 * 60_000; // copie dans sa propre action (copyMedia), après la synchro
/**
 * Une action Convex est coupée à 10 min, sans rien noter. Le passage s'arrête de lui-même à 9 min,
 * et la copie des images laisse 3 min aux écritures (quand les icônes changent, presque toutes les
 * pages sont réécrites : plus de 3 min à un lot à la fois, passage prod du 14/11 à 12 h 15).
 */
const RUN_LIMIT_MS = 9 * 60_000;
const WRITE_RESERVE_MS = 3 * 60_000;
/**
 * Audit Q68 (19/11) : la limite de 9 min ne bornait que l'écriture des pages ; une écriture de près de 9 min laissait
 * l'étape globale finir son ménage (images, parcours de toutes les clés, pages effacées, fin du passage) au-delà de la
 * coupure de 10 min, sans rien noter. L'écriture s'arrête désormais à 6 min (WRITE_DEADLINE_MS : la reprise existante
 * prend le relais), le ménage ne commence pas après 7 min (il reprend dans une étape neuve), et la préparation échoue
 * proprement au-delà de 7 min.
 */
const WRITE_DEADLINE_MS = RUN_LIMIT_MS - WRITE_RESERVE_MS;
const STEP_DEADLINE_MS = 7 * 60_000;
/**
 * Suite d'un groupe (17/12/2026). Le passage hebdomadaire du 17/12 a vu chacun de ses groupes coupé à WRITE_DEADLINE_MS
 * (« temps écoulé ») : chacun était repris en entier, export de ses vidéos et fichiers de la préparation relus, pour écrire
 * ce qui restait (288 min au lieu de ~130, lectures de l'export et fichiers relus presque doublés). Passé WRITE_DEADLINE_MS, un
 * groupe n'écrit plus : il finit de calculer et de comparer ses pages jusqu'à SPILL_DEADLINE_MS, range celles qui changent
 * (prêtes à envoyer) dans des fichiers d'étape de SPILL_FILE_BYTES, et une étape neuve (runGroupRest) les écrit sans rien
 * relire du groupe. Au-delà de SPILL_DEADLINE_MS (ou mémoire pleine), la reprise entière d'avant.
 */
export const SPILL_DEADLINE_MS = RUN_LIMIT_MS - 60_000;
/**
 * Taille d'un fichier de la suite (octets des pages, avant compression). Les pages rangées y attendent en mémoire, avec
 * leur texte et sa compression : à 8 Mo, le banc finissait les groupes 30 à 60 Mo plus haut (RSS) qu'en écrivant, au
 * risque de MEM_STOP ; à 2 Mo, comme en écrivant (un lot de BATCH_BYTES, 400 pages comparées d'avance).
 */
export const SPILL_FILE_BYTES = 2_000_000;
/** Nouvelles vidéos (ou comptes) mises en file de vérification à chaque passage, au plus. */
const TODO_MAX = 15_000;
/**
 * Genre d'un compte (18/11, règle user : « tu dois check le contenu, pas que la pdp ») : la personne qui le tient doit se
 * montrer elle-même sur au moins 2 de ses miniatures lues (sur 1 seule s'il n'y en a qu'une ou deux).
 */
const selfMin = (covers: number) => (covers >= 3 ? 2 : 1);
/** Le déploiement Convex refuse plus de 4 Mio écrits par seconde (TooManyWrites, dev du 14/11) : écriture cadencée sous ce plafond. */
const WRITE_RATE = 3_000_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const PARALLEL = 4; // 20, 10, 6 : pics à 740, 568, 514 Mo de tas (pages TikTok lues à la fois) pour une limite de 512 Mo, passages coupés le 14/11
/**
 * Une miniature introuvable depuis moins de MISS_HIDE_MS : la vidéo est retirée des listes (au-delà, on réessaie). L'échec
 * est noté par la copie, dans les heures qui SUIVENT un passage : la vidéo est cachée au passage suivant, puis réessayée à
 * celui d'après. 3 jours à une nuit sur trois ; à une nuit sur sept (15/12/2026), NUITS_PAR_SYNCHRO + 1 jours (8) : à 3,
 * l'échec aurait déjà plus de 3 jours au passage suivant, et la vidéo ne serait jamais cachée. À une nuit sur quatorze
 * (18/12/2026) : 15 jours, la copie d'un passage (~36 h) finit bien avant le suivant.
 */
const MISS_HIDE_MS = (NUITS_PAR_SYNCHRO + 1) * 86_400_000;
/** Taille d'un lot d'écriture : arguments bornés, et chaque document est relu (4 096 lectures au plus par mutation). */
const BATCH_BYTES = 1_500_000;
/**
 * Mémoire au-delà de laquelle on cesse d'écrire (limite des actions : 512 Mo). 14/11 : la synchro de prod est morte à
 * l'écriture des pages ; désormais elle s'arrête proprement et se relance pour écrire le reste.
 */
// prod : 480, actions à 512 Mo (la valeur par défaut ; convex.json node.defaultMemoryMb n'accepte que 512 ou 2048 : 2 048
// du 01/12 à 14 h 37 au 01/12 soir, avec 1800) ; dev : sans (processus réutilisés, déjà gros au départ). TOUJOURS sous la mémoire des
// actions : au-delà, Convex tue l'action (« ran out of memory ») avant que l'écriture ne s'arrête proprement — l'étape
// globale du 01/12 à 14 h 21, seuil relevé à 540 sur 512.
const MEM_STOP = (Number(process.env.SWARM_MEM_STOP_MB) || Infinity) * 1024 * 1024;
const BATCH_ITEMS = 400;
/** Au-delà (caractères), une page est rangée en morceaux. Abaissé sur le dev (SWARM_PART_MIN=100000) : le chemin des
 * morceaux y tourne à chaque passage, au lieu de n'être éprouvé que le jour où une page de prod grossit. */
const PART_MIN = Number(process.env.SWARM_PART_MIN) || 600_000;

/** Mémoire de l'action à chaque étape (journal Convex) : la limite est de 512 Mo. */
/**
 * Ramasse-miettes forcé. Node se croit loin de sa limite (fixée d'après la mémoire de la machine), alors que l'action
 * meurt à 512 Mo : il laisse s'accumuler les textes jetables (52 000 pages mises en texte pour leur empreinte) — la
 * synchro de prod est morte ainsi le 14/11 à 22h30, 30 s après le calcul des pages.
 */
const gc: () => void = (() => {
  try { v8.setFlagsFromString("--expose-gc"); return vm.runInNewContext("gc") as () => void; } catch { return () => {}; }
})();

/**
 * Pics de tas et de mémoire totale (RSS, sur laquelle l'action meurt à 512 Mo et que MEM_STOP compare) de l'étape (Mo),
 * relevés à chaque MEMLOG et pendant l'écriture : notés dans syncRuns pour suivre la marge sans les journaux. Audit Q70
 * (19/11) : le pic n'était jamais remis à zéro (un processus réutilisé reprenait celui d'une action précédente), et le
 * RSS n'était jamais noté. Remis à zéro au début de chaque étape (resetPeaks).
 */
let heapPeak = 0, rssPeak = 0;
const notePeaks = () => { const m = process.memoryUsage(); heapPeak = Math.max(heapPeak, Math.round(m.heapUsed / 1e6)); rssPeak = Math.max(rssPeak, Math.round(m.rss / 1e6)); return m; };
const resetPeaks = () => { heapPeak = 0; rssPeak = 0; };
const MEMLOG = (label: string) => { const m = notePeaks(); console.log(`[mem] ${label} rss=${Math.round(m.rss / 1e6)} heap=${Math.round(m.heapUsed / 1e6)} ext=${Math.round(m.external / 1e6)} buf=${Math.round(m.arrayBuffers / 1e6)}`); };
/**
 * Mémoire totale après ramasse-miettes, une fois rendue (01/12/2026). Node rend au système la mémoire libérée par un fil
 * de fond, APRÈS le ramasse-miettes : mesurée tout de suite, elle reste au niveau d'avant (essai local : 478 Mo juste
 * après, 129 Mo une seconde plus tard). Le groupe 1 du 01/12 à 12 h 49, parti dans le processus de la préparation, lisait
 * 505 Mo pour 14 Mo de données, puis 410 Mo vingt secondes plus tard. Au-dessus de `limit`, RELEASE_MS d'attente avant la
 * seconde mesure (seulement là : une mesure sous le seuil ne coûte rien).
 */
const RELEASE_MS = 1_500;
export async function rssAfterGc(limit: number, wait: (ms: number) => Promise<unknown> = sleep): Promise<number> {
  gc();
  const first = process.memoryUsage().rss;
  if (first <= limit) return first;
  await wait(RELEASE_MS);
  return process.memoryUsage().rss;
}
/** Le seuil d'arrêt pour mémoire en Mo (SWARM_MEM_STOP_MB), null s'il n'est pas posé : noté pour vérifier la prod sans lire son environnement. */
const memStopMo = () => (Number.isFinite(MEM_STOP) ? Math.round(MEM_STOP / 1048576) : null);
/**
 * Une ligne de l'export, réduite à ce que Swarm utilise (15/11 : 86 000 vidéos, 76 Mo de JSON, la synchro de prod mourait
 * à 512 Mo). Vidéos suivies : sans l'adresse signée de la miniature (23 % du poids ; la copie lit la page publique),
 * les 12 derniers relevés de vues (ceux de la page vidéo), identifiants de compte et d'app partagés au lieu d'être
 * dupliqués à chaque ligne. La ligne est RECONSTRUITE, champs toujours dans le même ordre : y retirer des champs
 * (`delete`) faisait passer chaque objet en mode dictionnaire, plus du double en mémoire (banc du 15/11).
 */
type Slim = { intern: (s: string) => string; now: number };
const internOf = (k: Slim, x: unknown) => (typeof x === "string" ? k.intern(x) : x);
function slimRow(table: string, row: Record<string, unknown>, k: Slim): unknown {
  if (table === "trackedVideos") {
    return {
      accountId: internOf(k, row.accountId), appId: internOf(k, row.appId), platform: row.platform, videoId: row.videoId,
      publishedAt: row.publishedAt, views: row.views, snapshots: Array.isArray(row.snapshots) ? row.snapshots.slice(-12) : [],
      caption: row.caption, hook: row.hook, musicTitle: row.musicTitle, coverUrl: null, region: row.region, cites: row.cites,
    };
  }
  // Formats (24/11/2026) : reconstruits de même, identifiants et pseudos partagés (radarModels.slimFormat).
  if (table === "formats") return slimFormat(row, k.intern);
  return row;
}

type ExportPage = { rows: Record<string, unknown>[]; cursor: string; done: boolean };
/** Une page de l'export du Radar : table, curseur (null = la première), apps (tracked et trackedVideos seulement). */
type ExportSource = (table: (typeof TABLES)[number], cursor: string | null, apps?: string[]) => Promise<ExportPage>;

/**
 * D'où la synchro lit le Radar. Avec RADAR_LOCAL=1 (déménagement du Radar dans Kopycat, 20/11/2026) : ses propres
 * tables (convex/radar/exportLocal), les mêmes pages qu'avant ; sinon l'export de Jarvia, sur HTTP.
 */
function exportSource(ctx: ActionCtx): ExportSource {
  if (process.env.RADAR_LOCAL === "1") {
    return (table, cursor, apps) => ctx.runQuery(internal.radar.exportLocal.page, { table, cursor, ...(apps ? { apps } : {}) }) as Promise<ExportPage>;
  }
  const base = process.env.JARVIA_EXPORT_URL ?? DEFAULT_EXPORT_URL;
  const secret = process.env.JARVIA_EXPORT_SECRET;
  if (!secret) throw new Error("JARVIA_EXPORT_SECRET absente");
  return async (table, cursor, apps) => {
    const only = apps ? `&apps=${apps.map(encodeURIComponent).join(",")}` : "";
    const url = `${base}/swarm/export?table=${table}${only}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${secret}` }, signal: AbortSignal.timeout(90_000) });
    if (!res.ok) throw new Error(`export ${table} : HTTP ${res.status}`);
    return (await res.json()) as ExportPage;
  };
}

async function fetchTable(src: ExportSource, table: (typeof TABLES)[number], k: Slim, only?: { apps: string[]; keep: (r: Record<string, unknown>) => boolean }) {
  const rows: unknown[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 3000; page++) {
    const body = await src(table, cursor, only?.apps);
    for (const r of body.rows) if (!only || only.keep(r)) rows.push(slimRow(table, r, k));
    if (body.done) return rows;
    cursor = body.cursor;
  }
  throw new Error(`export ${table} : trop de pages`);
}

/**
 * Une table de l'export rangée en fichiers d'étape au fil de sa lecture (02/12/2026), `per` lignes par fichier, dans
 * l'ordre : les mêmes fichiers que stageWrite sur la table entière, sans jamais la tenir en entier. Pour les signaux, que
 * la préparation ne fait que ranger : 71 Mo de tas au banc ×4, la plus grosse table qu'elle tenait (497 Mo en prod le
 * 02/12, pour une mort à ~537). Rend le nombre de lignes ; les fichiers s'ajoutent à `ids`.
 */
export async function fetchTableToStage(ctx: ActionCtx, src: ExportSource, table: (typeof TABLES)[number], k: Slim, per: number, noted: (id: Id<"_storage">) => Promise<void>, ids: Id<"_storage">[]): Promise<number> {
  let rows: unknown[] = [], n = 0;
  let cursor: string | null = null;
  for (let page = 0; page < 3000; page++) {
    const body = await src(table, cursor);
    for (const r of body.rows) rows.push(slimRow(table, r, k));
    n += body.rows.length;
    while (rows.length >= per) { ids.push(...(await stageWrite(ctx, rows.slice(0, per), per, noted))); rows = rows.slice(per); }
    if (body.done) {
      if (rows.length || !ids.length) ids.push(...(await stageWrite(ctx, rows, per, noted))); // une liste vide fait un fichier, comme stageWrite
      return n;
    }
    cursor = body.cursor;
  }
  throw new Error(`export ${table} : trop de pages`);
}
/** Signaux par fichier d'étape. */
const SIGNALS_PER_FILE = 2000;

/**
 * Comptes lus par paquets d'apps (01/12/2026), TRACKED_WORKERS paquets à la fois. 4 et non 8 : à 8, avec les fichiers
 * d'étape écrits à 4, la préparation du 01/12 11 h 06 a culminé à 509 Mo (l'action meurt à 512), et le groupe 1, parti
 * dans le même processus, était au-dessus de MEM_STOP avant d'écrire une page.
 */
const TRACKED_APPS_PER_CALL = 100;
const TRACKED_WORKERS = 4;

/**
 * Les comptes du Radar lus par apps, en parallèle (01/12/2026). Lue d'un bloc, la table prenait l'essentiel des 7
 * minutes de la préparation : 190 pages de 200 comptes, une à la fois, chacun relisant ses 30 dernières vidéos (38 000
 * comptes ; préparations du 30/11 et du 01/12 en échec). Chaque ligne porte sa date de création (`at`) : les comptes
 * sont remis dans l'ordre de la lecture de toute la table — un pseudo suivi pour deux apps garde la même ligne —, puis
 * la date est retirée. Toutes les apps de l'export (fondues comprises) : tous les comptes rattachés à une app.
 */
export async function fetchTrackedByApps(src: ExportSource, k: Slim, appIds: readonly string[]): Promise<unknown[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < appIds.length; i += TRACKED_APPS_PER_CALL) chunks.push(appIds.slice(i, i + TRACKED_APPS_PER_CALL));
  const parts: unknown[][] = new Array(chunks.length);
  let next = 0;
  const worker = async () => {
    for (let i = next++; i < chunks.length; i = next++) parts[i] = await fetchTable(src, "tracked", k, { apps: chunks[i], keep: () => true });
  };
  await Promise.all(Array.from({ length: Math.min(TRACKED_WORKERS, chunks.length) }, worker));
  const rows = parts.flat() as (Record<string, unknown> & { at?: unknown })[];
  for (const r of rows) if (typeof r.at !== "number") throw new Error("export tracked par apps : date de création absente (export d'avant le 01/12/2026 ?)");
  rows.sort((a, b) => (a.at as number) - (b.at as number));
  for (const r of rows) delete r.at;
  return rows;
}

/**
 * Les vidéos d'un groupe d'apps : par le filtre `apps` de l'export (Jarvia #532, 100 apps par demande, une page ne lit
 * qu'une app) ; un export qui ne connaît pas encore ce filtre rend toute la table, une seule fois, triée ici.
 */
async function fetchGroupVideos(src: ExportSource, k: Slim, ids: string[], keep: (r: Record<string, unknown>) => boolean) {
  const rows: unknown[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const part = ids.slice(i, i + 100), want = new Set(part);
    let foreign = false;
    const got = await fetchTable(src, "trackedVideos", k, { apps: part, keep: (r) => { if (!want.has(String(r.appId))) foreign = true; return keep(r); } });
    rows.push(...got);
    if (foreign) return rows; // filtre ignoré : la table entière est déjà lue (et triée)
  }
  return rows;
}

/** Empreinte et taille (une seule mise en texte : 52 000 pages à empreinter, 14/11 la mémoire manquait). */
function hashLen(data: unknown): { hash: string; bytes: number } {
  const { updatedAt: _ignored, ...rest } = (data ?? {}) as Record<string, unknown>;
  const s = JSON.stringify(rest);
  // En octets UTF-8, comme Convex compte (1 Mio par document) : une page en coréen ou en émojis pèse jusqu'à 3 fois ses caractères.
  return { hash: fnv(s), bytes: Buffer.byteLength(s, "utf8") + 40 };
}

function fnv(s: string): string {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0"); // même format que hashOf (empreintes rangées)
}

/** Empreinte rapide (FNV-1a sur 2×32 bits) du contenu, sans la date de calcul. */
const hashOf = (data: unknown): string => hashLen(data).hash;

/**
 * Relevé, et réparation sur demande, des images rangées (audit S30, Q67) : `npx convex run radarSync:repairMedia` compte
 * les images, leur poids, les HEIC (avant le 13/11) et les fichiers non matriciels (icône SVG, audit S30) ou absents ;
 * `'{"apply": true}'` efface ces derniers (fichier et ligne), recopiés ensuite par la synchro ou à la première vue.
 * Remplace repairHeic (13/11), jamais appelée, qui ne traitait que les HEIC. Relevé de la prod le 20/11 : 0 HEIC sur
 * 158 373 images ; la conversion sur place à la première vue (covers.ensure, champ heic de mediaGet) est retirée (Q67).
 */
export const repairMedia = internalAction({
  args: { apply: v.optional(v.boolean()) },
  handler: async (ctx, { apply }): Promise<{ rows: number; bytes: number; heic: number; bad: number; dropped: number }> => {
    const keys: string[] = [];
    let rows = 0, bytes = 0, heic = 0, bad = 0;
    for (let cursor: string | null = null, done = false; !done; ) {
      const page: { rows: number; bytes: number; heic: number; bad: number; unusable: string[]; cursor: string; done: boolean } = await ctx.runQuery(internal.radarStore.mediaAudit, { cursor });
      rows += page.rows; bytes += page.bytes; heic += page.heic; bad += page.bad;
      keys.push(...page.unusable);
      cursor = page.cursor;
      done = page.done;
    }
    if (apply) for (let i = 0; i < keys.length; i += 200) await ctx.runMutation(internal.radarStore.dropMedia, { keys: keys.slice(i, i + 200) });
    console.log(`[images] ${rows} rangées, ${Math.round(bytes / 1e6)} Mo, ${heic} HEIC, ${bad} non matricielles ou absentes${apply ? `, ${keys.length} effacées` : ""}`);
    return { rows, bytes, heic, bad, dropped: apply ? keys.length : 0 };
  },
});

/**
 * Copie des images demandées par la synchro (icônes d'abord, puis miniatures et photos de profil), dans sa propre action :
 * sharp garde sa mémoire, et la copie faite au milieu de la synchro la faisait dépasser 512 Mo (15/11). La liste arrive
 * dans un fichier (`file`, à partir de `from` : au-delà de 8 192 éléments, Convex refuse une liste en argument) ou en
 * clair (`items`). Une action copie ce que ses 4 min permettent, puis relance la suite dans une action neuve, jusqu'au
 * bout ; le fichier est effacé à la fin.
 */
type CopyItem = { key: string; src: string };
export const copyMedia = internalAction({
  // `rest` : les fichiers suivants de la liste (MEDIA_FILE_ITEMS chacun), copiés à la suite de `file` par la même chaîne.
  args: { items: v.optional(v.array(v.object({ key: v.string(), src: v.string() }))), file: v.optional(v.id("_storage")), from: v.optional(v.number()), token: v.optional(v.string()), rest: v.optional(v.array(v.id("_storage"))) },
  handler: async (ctx, args): Promise<{ copied: number; failed: number }> => {
    const start = Date.now();
    // Le bail des lectures de pages TikTok (audit F24), pris en priorité : pays et carrousels attendent la fin de la copie.
    // Refusé seulement pendant une synchro : la même liste reprend dans 1 min.
    const token = args.token ?? Math.random().toString(36).slice(2);
    if (!(await ctx.runMutation(internal.radarStore.takeLease, { name: TIKTOK_LEASE, token, ms: MEDIA_BUDGET_MS + 2 * 60_000, now: start, steal: true }))) {
      await ctx.scheduler.runAfter(60_000, internal.radarSync.copyMedia, { ...args, token });
      return { copied: 0, failed: 0 };
    }
    let items: CopyItem[] = args.items ?? [];
    const from = args.from ?? 0;
    if (args.file) {
      const b = await ctx.storage.get(args.file);
      if (!b) {
        console.log("[copie] liste introuvable (déjà copiée ?)");
        if (args.rest?.length) await ctx.scheduler.runAfter(0, internal.radarSync.copyMedia, { file: args.rest[0], token, ...(args.rest.length > 1 ? { rest: args.rest.slice(1) } : {}) });
        return { copied: 0, failed: 0 };
      }
      items = (await storedJson<CopyItem[]>(b)).slice(from);
    }
    const got: { key: string; storageId: Id<"_storage">; url: string }[] = [];
    const failed: string[] = [];
    let copied = 0, nfail = 0, next = 0, skipped = 0;
    // Trois essais ; l'erreur du dernier est rendue (audit Q62 : elle était avalée).
    const retried = async (go: () => Promise<unknown>): Promise<unknown> => {
      let last: unknown = null;
      for (let i = 0; i < 3; i++) { try { await go(); return null; } catch (e) { last = e; await sleep(500 * (i + 1)); } }
      return last;
    };
    const flush = async () => {
      const its = got.splice(0), keys = failed.splice(0);
      // Audit Q62 (19/11) : un lot que saveMedia refuse 3 fois laissait ses fichiers rangés sans ligne media (jamais
      // effacés : dropMedia ne passe que par les lignes) et comptés « copiés ». Ils sont effacés, et l'échec noté.
      const e = its.length ? await retried(() => ctx.runMutation(internal.radarStore.saveMedia, { items: its })) : null;
      if (e) {
        for (const it of its) { try { await ctx.storage.delete(it.storageId); } catch { /* déjà effacé */ } }
        copied -= its.length;
        console.error(`[copie] ${its.length} images non rangées, fichiers effacés : ${String(e).slice(0, 300)}`);
      }
      const m = keys.length ? await retried(() => ctx.runMutation(internal.radarStore.markMisses, { keys })) : null;
      if (m) console.error(`[copie] ${keys.length} échecs non notés : ${String(m).slice(0, 300)}`);
    };
    // Audit S33 (19/11) : l'icône d'un site tiers qui fait tomber l'action (flux sans fin, réponse qui pend) n'était
    // jamais notée, et repassait en tête de file à chaque passage. Elle est notée « en échec » AVANT d'être lue ; une
    // copie réussie efface la note (saveMedia). Si l'action meurt, la note reste : la synchro ne la redemande pas avant
    // MISS_HIDE_MS (radarModels, missing). Les icônes de l'App Store, sûres, ne sont pas concernées.
    const thirdParty = items.filter((x) => x.key.startsWith("icon:") && (x.src.startsWith("site:") || (/^https:\/\//.test(x.src) && !/\.mzstatic\.com\//.test(x.src)))).map((x) => x.key);
    if (thirdParty.length) {
      const e = await retried(() => ctx.runMutation(internal.radarStore.markMisses, { keys: thirdParty }));
      if (e) console.error(`[copie] icônes de sites non notées avant lecture : ${String(e).slice(0, 200)}`);
    }
    const worker = async () => {
      while (next < items.length && Date.now() - start < MEDIA_BUDGET_MS) {
        const { key, src } = items[next++];
        const report: { gone: boolean; blank?: boolean } = { gone: false };
        const r = await copyImage(ctx, key, src, report);
        // Notée introuvable (cachée des listes 3 jours) seulement si la plateforme dit la vidéo disparue : un refus
        // passager de TikTok (16/11) ni une vidéo vivante pas encore dotée de miniature (`blank`, audit Q16 : cachée
        // pendant ses jours de décollage) ne l'effacent des listes ; réessayées au passage suivant. Instagram et liens
        // directs : comme avant.
        if (r) { got.push(r); copied++; } else if (key.startsWith("v:") && (report.gone || !src.startsWith("ttpage:"))) { failed.push(key); nfail++; } else if (key.startsWith("v:")) skipped++;
        if (got.length + failed.length >= 100) await flush();
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    await flush();
    const left = items.length - next;
    if (left > 0) {
      // La suite tout de suite, dans une action neuve (sharp garde sa mémoire d'une image à l'autre), avec le bail.
      if (args.file) await ctx.scheduler.runAfter(5_000, internal.radarSync.copyMedia, { file: args.file, from: from + next, token, ...(args.rest?.length ? { rest: args.rest } : {}) });
      else await ctx.scheduler.runAfter(5_000, internal.radarSync.copyMedia, { items: items.slice(next), token });
    } else if (args.file && args.rest?.length) {
      // Ce fichier fini, le suivant de la liste, par la même chaîne et sous le même bail.
      await ctx.storage.delete(args.file);
      await ctx.scheduler.runAfter(5_000, internal.radarSync.copyMedia, { file: args.rest[0], token, ...(args.rest.length > 1 ? { rest: args.rest.slice(1) } : {}) });
    } else {
      if (args.file) await ctx.storage.delete(args.file);
      await ctx.runMutation(internal.radarStore.dropLease, { name: TIKTOK_LEASE, token });
      // Le dernier maillon : les miniatures de la synchro sont rangées, la lecture IA part maintenant (14/12/2026 : à
      // +10 min de la fin de synchro, elle allait chercher chez TikTok, action dans l'action, chaque miniature pas encore
      // copiée). Si la chaîne meurt en route, les tâches du quart d'heure (convex/crons.ts) la lancent quand même.
      await ctx.scheduler.runAfter(0, internal.radarAi.fillVideos, {});
      await ctx.scheduler.runAfter(0, internal.radarAi.fillGender, {});
    }
    console.log(`[copie] ${copied} images copiées, ${nfail} introuvables, ${skipped} sans réponse de TikTok (réessayées au prochain passage ou à la première vue), ${left ? `${left} pour l'action suivante` : "liste finie"}`);
    return { copied, failed: nfail };
  },
});

// ─── Synchro par groupes d'apps (15/11) ────────────────────────────────────────────────────────────────────────────
//
// Une action Convex est coupée à 512 Mo et à 10 min ; à 24 000 comptes et 220 000 vidéos (prévision du Radar, 15/11)
// aucune n'y tient (banc : 209 Mo de tas à ×1, 577 à ×3 ; l'export seul prend 3 min 15 à ×1). Le passage enchaîne :
//  1. `run` (préparation) : apps, comptes, formats, signaux et fiches App Store, rangés en fichiers (stockage Convex) ;
//     les apps canoniques réparties en groupes d'au plus GROUP_ACCOUNTS comptes ;
//  2. `runGroup` (un par groupe) : les vidéos du groupe seulement (filtre `apps` de l'export), ses fiches d'app, de
//     créateur et ses pages vidéo écrites, et ce que les pages communes demandent rangé dans un fichier ;
//  3. `runGlobal` : listes, créateurs, formats, alertes, accueil, recherche ; puis, seulement là, les pages et images
//     que plus rien ne cite sont effacées, et les files de vérification remplies.
// Le banc (scripts/sync-bench/parts.mjs) vérifie que ce découpage produit exactement les pages du calcul d'un coup.

/**
 * Comptes par groupe : ≈ 27 000 vidéos à 9 vidéos par compte (banc du 15/11), réglé à 3 000. Le 28/11, 12,6 vidéos par
 * compte (233 979 pour 18 618 comptes) : 3 000 comptes faisaient ~38 000 vidéos, et le groupe 1 du 01/12 a passé MEM_STOP
 * avant sa première page. 2 000 : ~25 000 vidéos, sous le réglage d'origine. 1 500 (01/12/2026, retour des actions à 512 Mo) :
 * à 2 000, 16,7 vidéos par compte, ~33 000 vidéos et des pics de 430 à 500 Mo sur 537.
 */
const GROUP_ACCOUNTS = Number(process.env.SWARM_GROUP_ACCOUNTS) || 1_500;
/** Reprises d'une étape coupée (temps, mémoire) avant d'abandonner le passage. */
const STEP_RETRIES = 3;
/** Une valeur rangée sans son adresse : l'étape d'un groupe sait qu'une image existe, l'adresse ne sert qu'à son groupe. */
const ELSEWHERE = "·";

/**
 * `mediaKeys` (21/11) : les clés des images rangées, relevées une fois par la préparation (sans leur adresse). Absent :
 * étape d'un passage commencé avant ce relevé, les groupes lisent alors la table entière comme avant.
 */
/**
 * `formatCovers` (08/12/2026) : les miniatures de toutes les reprises des formats montrables, que l'étape globale citait en
 * calculant tous les formats. Elle n'en lit plus que ceux qu'elle montre (Stage.globalFormats) : la fin du passage les
 * compte toujours comme citées (une image rangée n'est pas effacée parce que l'étape globale a cessé de la voir).
 */
type StageIds = { apps: Id<"_storage">[]; tracked: Id<"_storage">[]; formats: Id<"_storage">[]; signals: Id<"_storage">[]; stores: Id<"_storage">[]; mediaKeys?: Id<"_storage">[]; formatCovers?: Id<"_storage">[] };
type Stage = {
  now: number;
  globals: StageIds;
  /** Ids canoniques des apps de chaque groupe, et ids à demander à l'export (canoniques et fondues). */
  groups: string[][];
  fetch: string[][];
  outs: (Id<"_storage"> | null)[];
  /** Clés produites, images citées et à copier de chaque groupe : lues seulement pour le ménage final. */
  tails?: (Id<"_storage"> | null)[];
  writtenBy?: number[];
  retries?: Record<string, number>;
  heapPrep?: number;
  rssPrep?: number;
  /** Les formats qui ont leur page (radarModels.formatPageIds), choisis par la préparation (02/12/2026) : un groupe ne lit
   *  alors que les formats de ses apps. Absent (passage préparé avant) : chaque groupe lit tous les formats. */
  formatPages?: string[];
  /** Les formats que l'étape globale montre (radarModels.formatChoice : les pages et les nouveaux des alertes), choisis par
   *  la préparation (08/12/2026) : elle ne lit que ceux-là. Absent (passage préparé avant) : elle lit tous les formats. */
  globalFormats?: string[];
  /** Durée de chaque phase de la préparation, en millisecondes (01/12/2026 : deux préparations sorties du temps). */
  timings?: Record<string, number>;
  /** Fichiers rangés et notés aussitôt (audit Q55) : préparation en cours, fichiers d'un groupe pas encore rendus. */
  extra?: Id<"_storage">[];
  /** Ce que l'étape globale range pour la fin du passage (runFinish, 01/12/2026). */
  globalTail?: Id<"_storage">;
  /** Le plan des pages laissées à l'étape des pages (runPages, 01/12/2026), et ce que celle-ci range pour la fin. */
  globalPlan?: Id<"_storage">;
  pagesTail?: Id<"_storage">;
  sizes: Record<string, number>;
};
type Stores = Record<string, { url: string | null; v: number; art: string | null }>;
/** Ce qu'une étape de groupe range pour l'étape globale (en plus de `GroupOut`). */
type GroupFile = { out: GroupOut; markets: string[]; written: number; videos: number; refused?: string[]; heap?: number; rss?: number; biggest?: [number, string]; inParts?: number };
type GroupTail = { used: string[]; need: [string, string][]; keys: string[] };

/**
 * Des lignes rangées en fichiers JSON de `per` lignes (lus un à un : jamais tout le texte à la fois). `noted` reçoit
 * chaque fichier dès qu'il est rangé (audit Q55 : un fichier rangé avant une erreur ou une coupure n'était plus effacé).
 */
/** Copies de fichiers en attente (Blob, textes hors du tas) assez lourdes pour valoir un ramasse-miettes. */
const STAGE_GC_BUFFERS = 48e6;
export const buffersHeavy = (m: { arrayBuffers: number; external: number }) => m.arrayBuffers + m.external > STAGE_GC_BUFFERS;

/**
 * Fichiers d'étape écrits en même temps. 4 le matin du 01/12/2026 pour gagner du temps ; ramené à 1 : chaque fichier en
 * cours tient son texte et sa copie (Blob) en mémoire, et la préparation de 11 h 06 a culminé à 509 Mo sur 512. Écrits un
 * à un, ils prennent ~40 s de plus (14 s à 4), loin de STEP_DEADLINE_MS (préparation de 11 h 06 : 3 min).
 */
const STAGE_WRITE_PARALLEL = 1;

/**
 * Les fichiers rangés par la synchro (fichiers d'étape, fichiers des groupes, de l'étape globale, des pages, listes de
 * copie) sont compressés (gzip) depuis le 17/12/2026. Chaque octet relu d'un fichier rangé est facturé (sortie de données
 * de Convex, au-delà du forfait de l'équipe), et une action Node relit un fichier en le téléchargeant : chaque groupe relit
 * tous les fichiers de la préparation, deux fois quand il est coupé. JSON en clair avant : ~4 fois plus d'octets (fichiers
 * d'étape du banc ×4). Le texte compressé est le JSON d'avant, au caractère près : les pages ne changent pas d'un octet.
 */
export const packJson = (value: unknown): Blob => new Blob([gzipSync(JSON.stringify(value))], { type: "application/gzip" });
/** Le JSON d'un fichier rangé : compressé, ou en clair (rangé avant le 17/12/2026 ; un JSON ne commence jamais par 1f 8b). */
export async function storedJson<T>(b: Blob): Promise<T> {
  const bytes = new Uint8Array(await b.arrayBuffer());
  return JSON.parse(bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes).toString("utf8") : new TextDecoder().decode(bytes)) as T;
}

export async function stageWrite(ctx: ActionCtx, rows: unknown[], per = 4000, noted?: (id: Id<"_storage">) => Promise<void>): Promise<Id<"_storage">[]> {
  // Au moins un fichier (une liste vide en est un), dans l'ordre des lignes, quel que soit l'ordre de fin des écritures.
  const n = Math.max(1, Math.ceil(rows.length / per));
  const ids: Id<"_storage">[] = new Array(n);
  // Chaque fichier est noté dès qu'il est rangé (audit Q55), une note à la fois : elles écrivent toutes le même passage.
  let notes: Promise<void> = Promise.resolve();
  let next = 0;
  const worker = async () => {
    for (let i = next++; i < n; i = next++) {
      const id = await ctx.storage.store(packJson(rows.slice(i * per, i * per + per)));
      // Le texte et sa copie (Blob) sont jetables une fois rangés ; sans ramasse-miettes, ils s'accumulent hors du tas
      // (préparation du 01/12 : 57 Mo de copies en attente, 510 Mo au total sur 512). Seulement quand elles pèsent
      // (02/12 : après chaque fichier, la préparation passait de 3 à 6 min, clés des images 137 s au lieu de 30).
      if (buffersHeavy(process.memoryUsage())) gc();
      ids[i] = id;
      if (noted) notes = notes.then(() => noted(id));
    }
  };
  await Promise.all(Array.from({ length: Math.min(STAGE_WRITE_PARALLEL, n) }, worker));
  await notes;
  return ids;
}
export async function stageRead<T>(ctx: ActionCtx, ids: Id<"_storage">[], keep?: (r: T) => boolean): Promise<T[]> {
  const out: T[] = [];
  for (const id of ids) {
    const b = await ctx.storage.get(id);
    if (!b) throw new Error("étape : fichier rangé introuvable");
    for (const r of await storedJson<T[]>(b)) if (!keep || keep(r)) out.push(r);
  }
  return out;
}
async function stageDrop(ctx: ActionCtx, ids: Id<"_storage">[]) {
  for (const id of ids) { try { await ctx.storage.delete(id); } catch { /* déjà effacé */ } }
}
const stageFiles = (st: Stage) => [...new Set([...Object.values(st.globals).flat(), ...[...st.outs, ...(st.tails ?? []), ...(st.extra ?? [])].filter((x): x is Id<"_storage"> => !!x)])];

/** `f`, sa durée notée sous `key` (phases menées en même temps : chacune la sienne). */
async function timed<T>(timings: Record<string, number>, key: string, f: () => Promise<T>): Promise<T> {
  const from = Date.now();
  try { return await f(); } finally { timings[key] = Date.now() - from; }
}

/** Toutes les pages d'une requête paginée de radarStore. */
async function readPages<T>(ctx: ActionCtx, query: FunctionReference<"query", "internal", { cursor: string | null }, { items: T[]; cursor: string; done: boolean }>, each: (x: T) => void) {
  for (let cursor: string | null = null, done = false; !done; ) {
    const page: { items: T[]; cursor: string; done: boolean } = await ctx.runQuery(query, { cursor });
    for (const x of page.items) each(x);
    cursor = page.cursor;
    done = page.done;
  }
}

/**
 * La langue d'un compte est-elle connue ? Audit Q60 (19/11) : une langue « inconnue » (moins de 2 textes sûrs, souvent
 * un compte à 1 ou 2 vidéos à son arrivée) était figée pour toujours, même après 30 vidéos (18,6 % des comptes en prod).
 * Inconnue depuis plus de LANG_RETRY_MS : à recalculer (radarModels la remet dans langTodo). 15/12/2026, une synchro par
 * semaine : 7 jours moins 6 h (comme FULL_PURGE_MS). La langue est rangée quelques minutes APRÈS le départ d'un passage
 * (radarLang.detect) ; à 7 jours pile, le passage suivant, 7 jours après ce départ, la trouvait encore « récente » et ne la
 * reprenait qu'une semaine plus tard (14 jours). Depuis le 18/12/2026 (une synchro toutes les deux semaines), le passage
 * suivant part 14 jours après : toujours au-delà, la langue y est recalculée.
 */
export const LANG_RETRY_MS = 7 * 86_400_000 - 6 * 3_600_000;
export const langKnown = ([, lang, at]: [string, string, number?], now: number) => !!lang || (at ?? now) > now - LANG_RETRY_MS;

/**
 * Identifiants par appel des lectures ciblées : les plafonds de radarStore (STORE_IDS_MAX, VIDEO_AI_IDS_MAX), recopiés et
 * non importés (aucun fichier « use node » d'ici n'importe un module de fonctions Convex) ; scripts/sync-cout.test.mjs
 * vérifie qu'ils sont égaux.
 */
export const STORE_IDS_PER_CALL = 2000;
export const VIDEO_AI_IDS_PER_CALL = 1000;

/**
 * Les lignes d'une table d'état pour ces identifiants seulement, par paquets (radarStore.slidesFor…). 21/11 : chaque
 * étape relisait jusque-là ces tables en entier (une dizaine d'étapes par nuit) pour n'en garder que les lignes de son
 * groupe ; elle ne lit plus que celles-là, une fois.
 */
async function readFor<T>(ctx: ActionCtx, query: FunctionReference<"query", "internal", { ids: string[] }, T[]>, ids: ReadonlySet<string>, per: number, each: (x: T) => void) {
  const all = [...ids];
  for (let i = 0; i < all.length; i += per) for (const x of await ctx.runQuery(query, { ids: all.slice(i, i + per) })) each(x);
}

/**
 * Les images dont une page porte l'adresse rangée elle-même (14/12/2026) : les icônes des apps, et les miniatures d'une
 * vidéo dont l'id n'a pas la forme de /cover (coverSign.COVER_ID). Toute autre miniature est réécrite en /cover/<id> par
 * la signature des pages (signedPage, et boards.get pour une page non signée), et une photo de profil n'est jamais
 * écrite : de celles-là, seule compte leur présence.
 */
export const mediaUrlShown = (k: string) => k.startsWith("icon:") || (k.startsWith("v:") && !COVER_ID.test(k.slice(2)));

/**
 * Ce que Swarm sait déjà des vidéos et des comptes (tables Swarm), pour les vidéos, les pseudos et les comptes de
 * l'étape (les ENSEMBLES : leurs lignes sont lues par leur index, cf readFor ; un ensemble vide ne lit rien).
 * `media` filtre comme avant : les images rangées hors de l'étape sont notées présentes, sans leur adresse (ELSEWHERE).
 */
export async function loadStore(ctx: ActionCtx, f: { // exportée pour scripts/sync-cout.test.mjs
  videos: ReadonlySet<string>; handles: ReadonlySet<string>; accounts: ReadonlySet<string>; media: (k: string) => boolean;
  /** Clés des images rangées relevées par la préparation, et clés de l'étape (toutes vérifient `media`) : cf plus bas. */
  mediaKeys?: Id<"_storage">[]; mediaOwn?: Iterable<string>;
}) {
  const fm = f.media;
  const media: Record<string, string> = {};
  if (f.mediaKeys && f.mediaOwn) {
    // 21/11 : la table des images n'est plus relue en entier par chaque étape (une dizaine de fois par nuit). Qu'une
    // image EXISTE se lit dans le relevé de la préparation (ELSEWHERE). 14/12/2026 : seules les images dont une page
    // porte l'adresse (mediaUrlShown : les icônes) sont encore lues par leur clé, à jour, avec leur adresse (une icône
    // effacée pendant le passage par fillAppStores n'est pas montrée) : les autres, miniatures et photos de l'étape
    // comprises, ne changent la page que par leur présence. Avant, chaque groupe relisait ainsi toutes ses miniatures
    // (radarStore.mediaFor, 0,13 Gio/jour en prod). Une image copiée à la première vue pendant le passage peut être
    // redemandée une fois à la copie (copyMedia) : la première rangée est gardée (saveMedia, audit Q61).
    const mine = new Set<string>([...f.mediaOwn].filter(mediaUrlShown));
    await stageRead<string>(ctx, f.mediaKeys, (k) => { if (fm(k) && mediaUrlShown(k)) mine.add(k); else media[k] = ELSEWHERE; return false; });
    await readFor<[string, string]>(ctx, internal.radarStore.mediaFor, mine, STORE_IDS_PER_CALL, ([k, url]) => { media[k] = url; });
  } else await readPages<[string, string]>(ctx, internal.radarStore.mediaPage, ([k, url]) => { media[k] = fm(k) ? url : ELSEWHERE; });
  const regions = new Map<string, string>();
  await readPages<[string, string]>(ctx, internal.radarStore.regionPage, ([h, c]) => regions.set(h, c));
  const slides = new Map<string, number>(), slideKnown = new Set<string>();
  await readFor<[string, number]>(ctx, internal.radarStore.slidesFor, f.videos, STORE_IDS_PER_CALL, ([id, n]) => { slideKnown.add(id); if (n >= 0) slides.set(id, n); });
  const ai = new Map<string, { type: string; text: string }>(), aiKnown = new Set<string>();
  await readFor<[string, string, string, number]>(ctx, internal.radarStore.videoAiFor, f.videos, VIDEO_AI_IDS_PER_CALL, ([id, type, text, ok]) => { aiKnown.add(id); if (ok) ai.set(id, { type, text }); });
  const genders = new Map<string, string>(), genderKnown = new Set<string>();
  // Genre (18/11) : lu sur le contenu (version 2), femme ou homme seulement si la personne qui tient le compte se montre
  // elle-même sur SELF_MIN de ses miniatures ; sinon sans visage. Une ancienne lecture (photo de profil comprise comme
  // preuve) n'est pas « connue » : la synchro la remet en file, et son genre reste affiché jusqu'à la relecture.
  await readFor<[string, string, number, number?, number?, number?]>(ctx, internal.radarStore.gendersFor, f.handles, STORE_IDS_PER_CALL, ([h, g, ok, ver = 1, self = 0, covers = 0]) => {
    if (ver >= 2) genderKnown.add(h);
    if (!g) return;
    if (ver >= 2 && ok) genders.set(h, g === "femme" || g === "homme" ? (self >= selfMin(covers) ? g : "sans_visage") : g);
    else genders.set(h, g);
  });
  const misses = new Map<string, number>();
  await readPages<[string, number]>(ctx, internal.radarStore.missPage, ([k, at]) => misses.set(k, at));
  const langs = new Map<string, string | null>();
  const now = Date.now();
  await readFor<[string, string, number]>(ctx, internal.radarStore.langsFor, f.accounts, STORE_IDS_PER_CALL, (row) => { if (langKnown(row, now)) langs.set(row[0], row[1] || null); });
  return { media, regions, slides, slideKnown, ai, aiKnown, genders, genderKnown, misses, langs };
}
type Store = Awaited<ReturnType<typeof loadStore>>;

/** Une image introuvable depuis moins de MISS_HIDE_MS : l'écran ne la montre pas (radarModels, missing). */
export const missingOf = (misses: ReadonlyMap<string, number>, now: number) => (k: string) => (misses.get(k) ?? 0) > now - MISS_HIDE_MS;
/** L'adresse qui copie une miniature à la première vue. La forme d'un id de vidéo : celle de convex/coverSign.ts, la seule (audit Q50). */
const coverUrlOf = (id: string) => {
  const site = process.env.CONVEX_SITE_URL ?? null;
  return site && COVER_ID.test(id) ? `${site}/cover/${id}` : null;
};

function boardOpts(now: number, st: Store, stores: Stores, part?: Part) {
  return {
    missing: missingOf(st.misses, now),
    coverUrl: coverUrlOf,
    artOf: (slug: string) => stores[slug]?.art ?? null,
    regionOf: (h: string) => st.regions.get(h) ?? null,
    slidesOf: (id: string) => st.slides.get(id),
    aiOf: (id: string) => st.ai.get(id),
    genderOf: (h: string) => st.genders.get(h),
    langOf: (id: string) => (st.langs.has(id) ? st.langs.get(id) ?? null : undefined),
    part,
  };
}

const canonicalOf = (apps: RApp[]) => {
  const byId = new Map(apps.map((a) => [a.id, a]));
  return (id: string | null | undefined) => {
    let a = id ? byId.get(id) ?? null : null;
    for (let i = 0; a && a.mergedInto && i < 5; i++) a = byId.get(a.mergedInto) ?? a;
    return a?.id ?? "";
  };
};

/** Croissance du tas au-delà de laquelle l'écriture des pages passe le ramasse-miettes après un envoi (writePages). */
export const GC_GROWTH = 32e6;

/** Une page prête à envoyer à radarStore.saveBoards : son contenu (`data`), ou son texte quand elle part en morceaux. */
type Item = { key: string; hash: string; data?: unknown; text?: string };
/**
 * Une page rangée pour la suite d'un groupe (runGroupRest) : [sa page (unité : les deux parties d'une page vidéo ont la
 * même), ses octets, elle-même]. Son contenu y est tel que Convex l'enverrait (convexToJson : champs triés, undefined
 * omis, NaN et -0 gardés) : relu par jsonToConvex, saveBoards reçoit exactement ce que le groupe lui aurait envoyé.
 */
type SpillRow = [number, number, Item];
const spillItem = (it: Item): Item => (it.data === undefined ? it : { ...it, data: convexToJson(it.data as Value) });
const unspillItem = (it: Item): Item => (it.data === undefined ? it : { ...it, data: jsonToConvex(it.data as JSONValue) });

/**
 * L'envoi des pages à radarStore.saveBoards, cadencé à WRITE_RATE depuis sa création (writePages, writeRest). Une page
 * refusée par Convex est écartée et notée dans `refused`.
 */
function pageSender(ctx: ActionCtx, now: number, refused: string[]) {
  let written = 0, sent = 0;
  const writeStart = Date.now();
  const save = async (items: Item[]): Promise<void> => {
    for (let attempt = 0; ; attempt++) {
      try { written += await ctx.runMutation(internal.radarStore.saveBoards, { items, now }); return; } catch (e) {
        const msg = String(e);
        if (/TooManyWrites/.test(msg) && attempt < 4) { await sleep(2_000 * (attempt + 1)); continue; }
        if (!/Invalid arguments|too large|too long|maximum/i.test(msg)) throw e;
        if (items.length === 1) { refused.push(items[0].key); console.log(`[page refusée] ${items[0].key} : ${msg.slice(0, 200)}`); return; }
        let half = Math.ceil(items.length / 2);
        // Jamais entre les deux parties d'une page vidéo (convex/videoLive.ts), tant qu'elles ne sont pas seules.
        if (items.length > 2 && items[half].key === liveKeyOf(items[half - 1].key)) half += half + 1 < items.length ? 1 : -1;
        await save(items.slice(0, half));
        await save(items.slice(half));
        return;
      }
    }
  };
  const send = async (items: Item[], bytes: number) => {
    sent += bytes;
    const wait = writeStart + ((sent - bytes) / WRITE_RATE) * 1000 - Date.now();
    if (wait > 0) await sleep(wait);
    await save(items);
  };
  // Les lots : fermés entre deux pages, jamais entre les deux parties d'une page vidéo (`unit` : la page).
  const lots = () => {
    let batch: Item[] = [], size = 0, last = -1;
    return {
      add: async (item: Item, bytes: number, unit: number) => {
        if (batch.length && unit !== last && (size + bytes > BATCH_BYTES || batch.length >= BATCH_ITEMS)) { await send(batch, size); batch = []; size = 0; }
        batch.push(item);
        size += bytes;
        last = unit;
      },
      end: async () => { if (batch.length) await send(batch, size); batch = []; size = 0; last = -1; },
    };
  };
  return { lots, written: () => written };
}

/**
 * Écriture des pages, en flux : produites une à une, comparées par lots de 400 à l'empreinte rangée (une requête
 * par lot, plus de lecture de toutes les empreintes), seules celles qui changent partent, cadencées à WRITE_RATE.
 * S'arrête proprement à WRITE_DEADLINE_MS ou au-delà de MEM_STOP (l'étape reprend : ce qui est écrit n'est pas renvoyé).
 * Avec `spill` (un groupe, 17/12/2026) : passé WRITE_DEADLINE_MS, les pages qui changent ne partent plus, elles sont
 * remises à `spill` par fichiers d'environ SPILL_FILE_BYTES pour la suite du groupe ; arrêt à SPILL_DEADLINE_MS.
 */
export async function writePages(ctx: ActionCtx, boards: Map<string, unknown>, lazy: Map<string, () => unknown>, now: number, runStart: number, spill?: (rows: SpillRow[]) => Promise<void>) {
  const keys: string[] = [];
  // Les adresses des miniatures et des photos, signées ici une fois pour toutes (audit F28) : boards.get rend la page
  // sans la recopier. Elles comptent dans l'empreinte : une nouvelle clé ou version réécrit les pages au passage suivant.
  const site = process.env.CONVEX_SITE_URL;
  // Une page vidéo part en deux documents (convex/videoLive.ts, 14/12/2026) : sa partie stable, réécrite seulement si
  // elle change, et sa partie vivante. Les deux voyagent ensemble jusqu'à saveBoards (même lot, même mutation) : jamais
  // une partie stable neuve sans sa partie vivante. `keys` reste la liste des pages (la fin du passage efface une page
  // avec sa partie vivante) : pas une clé de plus à garder en mémoire par page vidéo.
  function* unit(k: string, signed: unknown): Generator<[string, unknown][]> {
    keys.push(k);
    const parts = splitsPage(k) ? splitVideoPage(signed) : null;
    yield parts ? [[k, parts[0]], [liveKeyOf(k), parts[1]]] : [[k, signed]];
  }
  function* pages(): Generator<[string, unknown][]> {
    for (const [k, d] of boards) { boards.delete(k); yield* unit(k, signedPage(d, site)); }
    for (const [k, f] of lazy) { lazy.delete(k); yield* unit(k, signedPage(f(), site)); }
  }
  let seen = 0;
  let stopped: "" | "mémoire pleine" | "temps écoulé" = "";
  // Une page que Convex refuse (liste de plus de 8 192 éléments, document de plus de 1 Mio…) est écartée et notée :
  // elle ne bloque plus tout le passage (16/11 : l'index de recherche refusé a fait échouer 8 synchros de suite).
  const refused: string[] = [];
  const out = pageSender(ctx, now, refused);
  // La suite du groupe (spill) : les pages qui changent, rangées au lieu d'être envoyées, passé WRITE_DEADLINE_MS.
  let spilling = false, spillRows: SpillRow[] = [], spillBytes = 0, spilled = 0;
  const spillOut = async () => {
    if (!spillRows.length) return;
    const rows = spillRows;
    spillRows = []; spillBytes = 0;
    spilled += rows.length;
    await spill!(rows);
  };
  let pending: { key: string; hash: string; data: unknown; bytes: number; unit: number }[] = [];
  let pendingBytes = 0;
  let heapAfterGc = process.memoryUsage().heapUsed, gcs = 0;
  // Une page trop grosse pour un document (1 Mio) ou qui porte une liste de plus de 8 000 éléments (Convex : 8 192, sur
  // tous les plans) part en texte, rangée en morceaux (radarStore.saveBoards). Une liste de 8 000 éléments demande au
  // moins 16 000 caractères : en deçà, rien à vérifier.
  let biggest: [number, string] = [0, ""], inParts = 0;
  // La plus longue liste et le plus grand objet d'une page : au-delà de 8 192 éléments ou 1 024 champs, Convex refuse la
  // valeur, à l'écriture comme au retour de boards.get. Une telle page est refusée et signalée (pagesRefused) : la ranger
  // en morceaux la ferait seulement échouer à l'écran. Les pages sont bornées par construction (banc à ×5).
  const shape = (x: unknown, acc = { list: 0, fields: 0 }) => {
    if (Array.isArray(x)) { acc.list = Math.max(acc.list, x.length); for (const e of x) shape(e, acc); }
    else if (x && typeof x === "object") { const ks = Object.keys(x); acc.fields = Math.max(acc.fields, ks.length); for (const k of ks) shape((x as Record<string, unknown>)[k], acc); }
    return acc;
  };
  const asItem = (x: { key: string; hash: string; data: unknown; bytes: number }): Item | null => {
    if (x.bytes > biggest[0]) biggest = [x.bytes, x.key];
    // Sous 4 000 octets, ni 1 000 champs ni 8 000 éléments ne tiennent : rien à mesurer.
    const sh = x.bytes < 4_000 ? { list: 0, fields: 0 } : shape(x.data);
    if (sh.list > 8_000 || sh.fields > 1_000 || x.bytes > 12_000_000) {
      refused.push(x.key);
      console.log(`[page refusée] ${x.key} : ${Math.round(x.bytes / 1024)} Kio, liste de ${sh.list}, objet de ${sh.fields} champs (Convex : 8 192 éléments, 1 024 champs ; boards.get rend 16 Mio au plus)`);
      return null;
    }
    if (x.bytes < PART_MIN) return { key: x.key, hash: x.hash, data: x.data };
    inParts++;
    return { key: x.key, hash: x.hash, text: JSON.stringify(x.data) };
  };
  const flush = async () => {
    if (!pending.length) return;
    const items = pending;
    pending = []; pendingBytes = 0;
    const old: (string | null)[] = await ctx.runQuery(internal.radarStore.boardHashes, { keys: items.map((x) => x.key) });
    const lot = out.lots();
    for (let j = 0; j < items.length; j++) {
      const x = items[j];
      if (old[j] === x.hash) { if (x.bytes > biggest[0]) biggest = [x.bytes, x.key]; continue; }
      const item = asItem(x);
      if (!item) continue;
      if (spilling) {
        // Un fichier se ferme entre deux pages, jamais entre les deux parties d'une page vidéo (writeRest les envoie
        // fichier par fichier : elles partiraient dans deux mutations).
        if (spillBytes >= SPILL_FILE_BYTES && x.unit !== spillRows[spillRows.length - 1][0]) await spillOut();
        spillRows.push([x.unit, x.bytes, spillItem(item)]);
        spillBytes += x.bytes;
        continue;
      }
      await lot.add(item, x.bytes, x.unit);
    }
    await lot.end();
    // Ce que l'envoi laisse (textes des empreintes et des pages, copies des arguments) : rendu avant le lot suivant dès
    // que le tas a grossi de GC_GROWTH depuis le dernier ramasse-miettes (02/12/2026). L'étape globale n'écrit que ~150
    // pages, jamais les 1 000 du ramasse-miettes de la boucle : en prod, son tas passait de 255 à 335 Mo pendant
    // l'écriture, 500 Mo pour un arrêt à 503. Après CHAQUE envoi (#87), les groupes (40 à 50 envois) mettaient 1 à
    // 1,5 min de plus à écrire, sans mémoire gagnée.
    const m = notePeaks();
    if (m.heapUsed - heapAfterGc > GC_GROWTH) { gc(); gcs++; heapAfterGc = process.memoryUsage().heapUsed; }
  };
  for (const docs of pages()) {
    if (++seen % 1000 === 0) { gc(); notePeaks(); }
    const elapsed = Date.now() - runStart;
    if (elapsed > WRITE_DEADLINE_MS) {
      if (!spill || elapsed > SPILL_DEADLINE_MS) { stopped = "temps écoulé"; break; }
      if (!spilling) { spilling = true; console.log(`[étape] écriture arrêtée à ${Math.round(elapsed / 1000)} s (${out.written()} pages écrites) : les pages qui restent sont rangées pour la suite`); }
    }
    if (process.memoryUsage().rss > MEM_STOP && (await rssAfterGc(MEM_STOP)) > MEM_STOP) { stopped = "mémoire pleine"; break; }
    for (const [key, data] of docs) {
      const { hash, bytes } = hashLen(data);
      pending.push({ key, hash, data, bytes, unit: seen });
      pendingBytes += bytes;
    }
    if (pending.length >= 400 || pendingBytes >= 3 * BATCH_BYTES) await flush();
  }
  if (!stopped) { await flush(); await spillOut(); }
  if (biggest[0] > 300_000) console.log(`[page] la plus grosse : ${biggest[1]}, ${Math.round(biggest[0] / 1024)} Kio${inParts ? ` ; ${inParts} rangées en morceaux` : ""}`);
  const written = out.written();
  return { written, keys, stopped, refused, biggest, inParts, gcs, spilled, left: stopped ? pending.length + boards.size + lazy.size + spilled + spillRows.length : 0 };
}

/**
 * La suite d'un groupe (runGroupRest, 17/12/2026) : les pages rangées par writePages (`spill`), fichier par fichier, aux
 * mêmes lots et à la même cadence. S'arrête proprement à WRITE_DEADLINE_MS ou au-delà de MEM_STOP, entre deux fichiers :
 * les `files` premiers sont écrits en entier. `check` (une suite reprise après une erreur, qui a pu tomber au milieu
 * d'un fichier) : les pages déjà écrites sont sautées.
 */
export async function writeRest(ctx: ActionCtx, files: Id<"_storage">[], rows: number, now: number, runStart: number, check: boolean) {
  const refused: string[] = [];
  const out = pageSender(ctx, now, refused);
  let stopped: "" | "mémoire pleine" | "temps écoulé" = "", done = 0, sent = 0;
  for (const f of files) {
    if (Date.now() - runStart > WRITE_DEADLINE_MS) { stopped = "temps écoulé"; break; }
    if (process.memoryUsage().rss > MEM_STOP && (await rssAfterGc(MEM_STOP)) > MEM_STOP) { stopped = "mémoire pleine"; break; }
    const list = await stageRead<SpillRow>(ctx, [f]);
    const same = new Set<string>();
    if (check) {
      for (let j = 0; j < list.length; j += 400) {
        const part = list.slice(j, j + 400);
        const old: (string | null)[] = await ctx.runQuery(internal.radarStore.boardHashes, { keys: part.map((r) => r[2].key) });
        part.forEach((r, k) => { if (old[k] === r[2].hash) same.add(r[2].key); });
      }
    }
    const lot = out.lots();
    for (const [unit, bytes, item] of list) if (!same.has(item.key)) await lot.add(unspillItem(item), bytes, unit);
    await lot.end();
    done += list.length;
    sent++;
    notePeaks();
    gc();
  }
  return { written: out.written(), refused, stopped, left: rows - done, files: sent };
}

/** Échec d'une étape : le passage est noté raté et ses fichiers effacés (le suivant repart de zéro). */
async function failRun(ctx: ActionCtx, id: Id<"syncRuns">, e: unknown, st: Stage | null) {
  const error = e instanceof Error ? e.message : String(e);
  await ctx.runMutation(internal.radarStore.endRun, { id, ok: false, error });
  if (st) { await stageDrop(ctx, stageFiles(st)); await ctx.runMutation(internal.radarStore.stageCleaned, { id }); }
}

/**
 * Étape coupée (temps, mémoire) : reprise dans 1 min, STEP_RETRIES fois au plus, puis le passage est abandonné. Depuis le
 * 02/12/2026 une reprise ne travaille que dans un processus neuf (leaveUsedProcess) : même sans page écrite, elle a ses
 * STEP_RETRIES chances (avant : une seule, et le groupe 11 de la nuit du 02/12 est retombé dans un processus usé).
 * `rssStart` : la mémoire de l'étape à son départ (Mo), dans le message, pour lire la cause dans syncRuns sans journal.
 */
export async function retryStep(ctx: ActionCtx, id: Id<"syncRuns">, step: string, w: { written: number; stopped: string; left: number }, again: () => Promise<unknown>, rssStart?: number) {
  const n: number = await ctx.runMutation(internal.radarStore.stepRetry, { id, step });
  const msg = `${step} : ${w.stopped}${rssStart !== undefined ? ` (${rssStart} Mo au départ, pic ${rssPeak} Mo)` : ""}, ${w.left} pages non écrites (${w.written} écrites)`;
  if (n > STEP_RETRIES) throw new Error(`${msg}, abandon`);
  console.log(`[étape] ${msg}, reprise dans 1 min (${n}/${STEP_RETRIES})`);
  await again();
}

/**
 * Erreur passagère de Convex (02/12/2026 : « Transient error while running storage get url », un 502 de Cloudflare à la
 * lecture d'un fichier d'étape, a fait tomber le passage de contrôle à son 23e et dernier groupe, après 87 min ; tout
 * était à refaire). L'étape est reprise dans 1 min, STEP_RETRIES fois au plus, au lieu d'abandonner le passage. Une étape
 * reprise s'arrête d'elle-même si son travail est déjà noté (groupDone, globalDone, pagesDone : l'erreur a pu tomber après),
 * pour ne jamais lancer deux suites. Rend vrai si l'étape est reprise ; une autre erreur, ou une reprise impossible : faux.
 */
const TRANSIENT = /Transient error|try again later/i;
export const isTransient = (e: unknown) => TRANSIENT.test(e instanceof Error ? e.message : String(e));
export async function retryTransient(ctx: ActionCtx, id: Id<"syncRuns">, step: string, e: unknown, again: () => Promise<unknown>): Promise<boolean> {
  if (!isTransient(e)) return false;
  try {
    // Clé ASCII (cf leaveUsedProcess).
    const n: number = await ctx.runMutation(internal.radarStore.stepRetry, { id, step: `${step} (erreur passagere)` });
    if (n > STEP_RETRIES) return false;
    console.log(`[étape] ${step} : erreur passagère de Convex, reprise dans 1 min (${n}/${STEP_RETRIES}) : ${String(e instanceof Error ? e.message : e).slice(0, 120)}`);
    await again();
    return true;
  } catch {
    return false; // la reprise elle-même a échoué : le passage est noté raté
  }
}

/**
 * Processus usé (02/12/2026). Convex réutilise ses processus d'une étape à l'autre, et un processus ne rend pas sa
 * mémoire (ramasse-miettes + 1,5 s n'y changent rien en prod). Une étape qui tombe sur un processus neuf démarre à
 * 120-160 Mo et finit à 430-500 ; sur un processus usé, elle démarre à 400-475 Mo et dépasse MEM_STOP : le groupe 11 de
 * la nuit du 02/12, deux fois de suite, passage abandonné. Au-delà de USED_RSS_MB au départ, l'étape ne travaille pas :
 * elle se relance tout de suite et GARDE ce processus occupé USED_HOLD_MS ; un processus occupé ne prend pas d'autre
 * action, la relance part donc dans un autre, neuf. (Se replanifier 30 s plus tard ne suffisait pas : le 02/12 à midi,
 * le groupe 2 est retombé trois fois de suite sur le même processus, le seul chaud à cette heure.) USED_TRIES fois au
 * plus, ensuite elle travaille quand même (sauf l'étape globale, qui attend : `waits`, GLOBAL_USED_WAITS). Sans MEM_STOP (le
 * dev), rien à surveiller. Rend vrai si l'étape est relancée.
 */
const USED_RSS_MB = Number(process.env.SWARM_USED_RSS_MB) || 300;
/**
 * L'étape globale, la plus lourde, veut un processus plus frais (02/12/2026) : partie d'un processus neuf (120 Mo), elle
 * culminait à 429 Mo après son calcul ; partie de 283 Mo (sous USED_RSS_MB, donc gardée), à 494 pour un arrêt à 503.
 */
export const GLOBAL_USED_RSS_MB = 200;
const USED_HOLD_MS = 20_000;
const USED_TRIES = 8;
/**
 * L'étape globale ne travaille jamais dans un processus usé (08/12/2026). Le 07/12, lancée à 17 h 17, elle n'a trouvé
 * aucun processus à GLOBAL_USED_RSS_MB au plus en USED_TRIES relances (de jour, les autres tâches les occupent), a
 * travaillé quand même et Convex l'a tuée à 19 h 07 : un tel arrêt saute toutes les reprises, le passage est resté mort.
 * Au-delà des USED_TRIES relances immédiates, elle repart toutes les USED_WAIT_MS (sous les 12 min de radarStore.runAlive :
 * chaque départ rafraîchit le passage), GLOBAL_USED_WAITS fois au plus (2 h), puis le passage est abandonné proprement.
 */
export const USED_WAIT_MS = 10 * 60_000;
export const GLOBAL_USED_WAITS = 12;
export async function leaveUsedProcess(ctx: ActionCtx, id: Id<"syncRuns">, step: string, rssStart: number, again: (ms: number) => Promise<unknown>, memStop = MEM_STOP, hold: (ms: number) => Promise<unknown> = sleep, usedMb = USED_RSS_MB, waits = 0): Promise<boolean> {
  if (!Number.isFinite(memStop) || rssStart <= usedMb) return false;
  // Clé ASCII : Convex refuse tout autre caractère dans un nom de champ (stage.retries ; « usé » a fait tomber le
  // passage de contrôle du 02/12 à 11 h 43, comme « clés des images » le 01/12).
  const n: number = await ctx.runMutation(internal.radarStore.stepRetry, { id, step: `${step} (processus use)` });
  if (n > USED_TRIES && !waits) { console.log(`[étape] ${step} : processus usé (${rssStart} Mo au départ), ${USED_TRIES} replanifications déjà faites : elle travaille quand même`); return false; }
  if (n > USED_TRIES + waits) throw new Error(`${step} : processus usé (${rssStart} Mo au départ), aucun processus à ${usedMb} Mo au plus en ${USED_TRIES} relances puis ${Math.round((waits * USED_WAIT_MS) / 60_000)} min d'attente, abandon`);
  if (n > USED_TRIES) {
    console.log(`[étape] ${step} : processus usé (${rssStart} Mo au départ), relancée dans ${USED_WAIT_MS / 60_000} min (attente ${n - USED_TRIES}/${waits})`);
    await again(USED_WAIT_MS);
    return true;
  }
  console.log(`[étape] ${step} : processus usé (${rssStart} Mo au départ), relancée ailleurs, ce processus tenu ${USED_HOLD_MS / 1000} s (${n}/${USED_TRIES})`);
  await again(0);
  await hold(USED_HOLD_MS);
  return true;
}

/** Une recherche de fiche App Store toutes les 3,2 s (l'App Store limite à ~20 par minute), 3 minutes au plus par passage. */
const STORE_BUDGET_MS = 180_000;

/**
 * La recherche des fiches App Store (01/12/2026, sortie de la préparation de la synchro) : les apps pas encore cherchées
 * avec la règle actuelle (STORE_RULE : titre qui commence par le nom de l'app), une fiche épinglée à la main qui ne suit
 * pas encore la fiche rangée d'abord. Une fiche qui change efface l'icône rangée, recopiée depuis la bonne fiche après la
 * synchro suivante. Toutes les 30 minutes, STORE_BUDGET_MS au plus : ~1 000 fiches neuves en moins d'un jour, au lieu de
 * ~56 par nuit qui faisaient dépasser à la préparation son temps (synchros du 30/11 et du 01/12 en échec).
 */
export const fillAppStores = internalAction({
  args: { manual: v.optional(v.boolean()) },
  handler: async (ctx, { manual }): Promise<{ skipped: 1 } | { looked: number; found: number; errors: number }> => {
    if (backgroundOff() && !manual) return { skipped: 1 };
    const now = Date.now();
    const apps = (await fetchTable(exportSource(ctx), "apps", { intern: (x) => x, now })) as Raw["apps"];
    const stores: Stores = {};
    await readPages<[string, string | null, number, string | null]>(ctx, internal.radarStore.appStorePage, ([slug, url, v, art]) => { stores[slug] = { url, v, art }; });
    const found: { slug: string; url: string | null; v: number; art: string | null }[] = [];
    let storeErrors = 0;
    let looked = 0;
    const iconsToDrop: string[] = [];
    const storeStart = Date.now();
    // Fiche vérifiée à la main (site ou identifiant) que la fiche rangée ne suit pas encore : revue d'abord.
    const pinnedOff = (slug: string) => {
      const s = stores[slug];
      if (siteOf(slug)) return !s || s.url !== null;
      return !!APP_STORE_ID[slug] && !(s?.url ?? "").includes(`/id${APP_STORE_ID[slug]}`);
    };
    const storeQueue = [...apps].sort((p, q) => Number(pinnedOff(q.slug)) - Number(pinnedOff(p.slug)));
    for (const a of storeQueue) {
      if (a.mergedInto || (stores[a.slug]?.v === STORE_RULE && !pinnedOff(a.slug))) continue;
      if (Date.now() - storeStart > STORE_BUDGET_MS) break;
      const id = APP_STORE_ID[a.slug] ?? (a.store?.storeId ? String(a.store.storeId) : null);
      if (siteOf(a.slug)) { // app web : pas de fiche App Store, son icône vient de son site
        if (stores[a.slug]?.url) iconsToDrop.push(iconKey(a.slug));
        stores[a.slug] = { url: null, v: STORE_RULE, art: null };
        found.push({ slug: a.slug, url: null, v: STORE_RULE, art: null });
        continue;
      }
      let hit: Awaited<ReturnType<typeof appStoreHit>>;
      looked++;
      try {
        // Fiche épinglée : son identifiant seul (jamais la recherche par nom, qui trouverait une homonyme).
        hit = APP_STORE_ID[a.slug] ? await appStoreLookup(APP_STORE_ID[a.slug]) : (id ? await appStoreLookup(id) : null) ?? (await appStoreHit(a.name));
      } catch {
        // L'App Store refuse ou ne répond pas : on garde la fiche d'avant, l'app sera revue au prochain passage.
        if (++storeErrors >= 5) break;
        continue;
      }
      const url = hit?.trackViewUrl ?? null;
      const art = hit?.artworkUrl512 ?? hit?.artworkUrl100 ?? null;
      if (stores[a.slug] && stores[a.slug].url !== url) iconsToDrop.push(iconKey(a.slug));
      stores[a.slug] = { url, v: STORE_RULE, art };
      found.push({ slug: a.slug, url, v: STORE_RULE, art });
    }
    if (found.length) await ctx.runMutation(internal.radarStore.saveAppStore, { items: found });
    if (iconsToDrop.length) await ctx.runMutation(internal.radarStore.dropMedia, { keys: iconsToDrop });
    return { looked, found: found.length, errors: storeErrors };
  },
});

export const run = internalAction({
  args: { manual: v.optional(v.boolean()) },
  handler: (ctx, { manual }): Promise<Record<string, number>> => runSync(ctx, manual),
});

async function runSync(ctx: ActionCtx, manual: boolean | undefined): Promise<Record<string, number>> {
  // Le dev (SWARM_SYNC_OFF=1) ne fait pas tourner la synchro planifiée : seulement celle lancée à la main.
  if (backgroundOff() && !manual) return { skipped: 1 };
  // Une nuit sur quatorze (18/12/2026, convex/syncCadence.ts) : une nuit sautée ne lit ni n'écrit rien.
  if (!manual && !nuitDeSynchro(Date.now(), await ctx.runQuery(internal.radarStore.lastOkStart, {}))) return { skipped: 2 };
  const runId = await ctx.runMutation(internal.radarStore.startRun, {});
  if (runId === null) return { skipped: 1 }; // un passage tourne déjà
  resetPeaks();
  const runStart = Date.now();
  let st: Stage | null = null;
  const written: Id<"_storage">[] = []; // fichiers rangés par cette préparation (audit Q55)
  // La durée de chaque phase (01/12/2026) : rangée avec l'étape, et dite dans l'erreur si le temps manque. Les clés sont
  // des noms de champ Convex : ASCII seulement, sans accent (le 01/12, « clés des images » a fait tomber la synchro).
  const timings: Record<string, number> = {};
  const lap = (key: string, from: number) => { timings[key] = Date.now() - from; return Date.now(); };
  const spent = () => Object.entries(timings).map(([k, ms]) => `${k} ${Math.round(ms / 1000)} s`).join(", ");
  // La préparation n'a pas de reprise : au-delà de STEP_DEADLINE_MS, elle échoue proprement au lieu d'être coupée (Q68).
  const deadline = (where: string) => { if (Date.now() - runStart > STEP_DEADLINE_MS) throw new Error(`préparation : temps écoulé (${where}) — ${spent()}`); };
  try {
    const src = exportSource(ctx);
    // Les fichiers des passages d'avant (finis, ratés, coupés) : effacés.
    for (const r of await ctx.runQuery(internal.radarStore.staleStages, { keep: runId })) {
      await stageDrop(ctx, r.ids as Id<"_storage">[]);
      await ctx.runMutation(internal.radarStore.stageCleaned, { id: r.id });
    }
    gc(); // un processus réutilisé garde les restes du passage d'avant (15/11 : 509 Mo au départ du passage de 17h15)
    MEMLOG('départ');
    const now = Date.now();
    const pool = new Map<string, string>();
    const slim: Slim = { intern: (x) => { const y = pool.get(x); if (y) return y; pool.set(x, x); return x; }, now };
    const raw = {} as Omit<Raw, "trackedVideos">;
    // Audit Q55 (19/11) : les fichiers d'étape étaient rangés DANS l'objet `st`, enregistré seulement à la fin ; une erreur
    // ou une coupure entre les deux les laissait pour toujours (~45 Mo par préparation). L'étape est enregistrée d'abord,
    // vide, et chaque fichier y est noté dès qu'il est rangé : une erreur les efface, une coupure les laisse au ménage des
    // passages suivants (staleStages). Avant l'export depuis le 02/12/2026 : les signaux sont rangés pendant leur lecture.
    await ctx.runMutation(internal.radarStore.setStage, { id: runId, stage: { now, groups: [], fetch: [], outs: [], sizes: {}, extra: [], globals: { apps: [], tracked: [], formats: [], signals: [], stores: [] } } });
    const note = async (id: Id<"_storage">) => { written.push(id); await ctx.runMutation(internal.radarStore.stageAdd, { id: runId, files: [id] }); };
    // Les apps d'abord (leurs ids découpent la lecture des comptes) ; puis comptes et formats en même temps (01/12/2026).
    // Sur l'export de Jarvia (sans RADAR_LOCAL), les comptes se lisent d'un bloc, comme avant. Les signaux et les clés des
    // images : dans la suite de la préparation (runPrep, 17/12/2026).
    let t0 = lap("menage", runStart);
    raw.apps = (await fetchTable(src, "apps", slim)) as Raw["apps"];
    t0 = lap("exportApps", t0);
    const local = process.env.RADAR_LOCAL === "1";
    const [tracked, formats] = await Promise.all([
      timed(timings, "exportComptes", () => (local ? fetchTrackedByApps(src, slim, raw.apps.map((a) => a.id)) : fetchTable(src, "tracked", slim))),
      timed(timings, "exportFormats", () => fetchTable(src, "formats", slim)),
    ]);
    Object.assign(raw, { tracked, formats, signals: [] });
    t0 = Date.now();
    gc(); MEMLOG('export'); deadline("export");
    pool.clear();
    // Les formats tels que toutes les étapes les liront (radarModels.prepareFormats) : sans les accroches qu'une idée
    // montrée couvre déjà, sans la liste des vidéos des idées.
    raw.formats = prepareFormats(raw.formats, now);
    // Essai sur le dev seulement : des comptes marqués « placement payé » à la main (variable SWARM_TEST_PLACEMENT,
    // pseudos séparés par des virgules), tant que l'export du Radar n'envoie pas encore `placement`.
    const testPaid = (process.env.SWARM_TEST_PLACEMENT ?? "").split(",").map((h) => h.trim().replace(/^@/, "")).filter(Boolean);
    if (testPaid.length) for (const t of raw.tracked) if (testPaid.includes(t.handle)) t.placement = true;

    // Les fiches App Store rangées (cherchées à part, par fillAppStores : 01/12/2026, la recherche de ~1 000 fiches
    // neuves prenait ses 3 minutes chaque nuit et la préparation dépassait STEP_DEADLINE_MS).
    const stores: Stores = {};
    await readPages<[string, string | null, number, string | null]>(ctx, internal.radarStore.appStorePage, ([slug, url, v, art]) => { stores[slug] = { url, v, art }; });
    t0 = lap("fichesAppStore", t0);

    // Les groupes : apps canoniques, les plus fournies d'abord, GROUP_ACCOUNTS comptes au plus par groupe (une app
    // plus grosse fait son groupe à elle seule). Une app sans compte exporté n'a pas de vidéo : rien à lui demander.
    const canon = canonicalOf(raw.apps);
    const weight = new Map<string, number>();
    for (const t of raw.tracked) { const c = canon(t.appId); weight.set(c, (weight.get(c) ?? 0) + 1); }
    const groups: string[][] = [];
    let cur: string[] = [], n = 0;
    // Une app sans compte exporté et pas active (en pause, à l'essai : 1 083 le 16/11) n'a ni vidéo ni fiche : hors groupes.
    const active = new Set(raw.apps.filter((a) => !a.mergedInto && a.status === "active").map((a) => a.id));
    for (const c of [...new Set(raw.apps.map((a) => canon(a.id)))].filter((c) => active.has(c) || (weight.get(c) ?? 0) > 0).sort((p, q) => (weight.get(q) ?? 0) - (weight.get(p) ?? 0) || (p < q ? -1 : 1))) {
      const w = weight.get(c) ?? 0;
      if (cur.length && n + w > GROUP_ACCOUNTS) { groups.push(cur); cur = []; n = 0; }
      cur.push(c);
      n += w;
    }
    if (cur.length) groups.push(cur);
    const fetchIds = groups.map((g) => { const set = new Set(g); return raw.apps.filter((a) => set.has(canon(a.id)) && (weight.get(canon(a.id)) ?? 0) > 0).map((a) => a.id); });
    t0 = lap("groupes", t0);

    deadline("groupes");
    const sizes: Record<string, number> = { apps: raw.apps.length, tracked: raw.tracked.length, formats: raw.formats.length, groups: groups.length };
    // Les fichiers d'étape de cette moitié ; les signaux, les clés des images et les miniatures : dans la suite (runPrep).
    const globals: StageIds = {
      apps: await stageWrite(ctx, raw.apps, 4000, note), tracked: await stageWrite(ctx, raw.tracked, 4000, note), formats: await stageWrite(ctx, raw.formats, 1000, note),
      signals: [], stores: await stageWrite(ctx, [stores], 4000, note),
    };
    lap("fichiersEtape", t0);
    st = { now, groups, fetch: fetchIds, outs: groups.map(() => null), sizes, globals, timings };
    MEMLOG(`préparation : ${groups.length} groupes`);
    st.heapPrep = heapPeak;
    st.rssPrep = rssPeak;
    deadline("fichiers d'étape");
    await ctx.runMutation(internal.radarStore.setStage, { id: runId, stage: st });
    await ctx.scheduler.runAfter(0, internal.radarSync.runPrep, { id: runId });
    return sizes;
  } catch (e) {
    await failRun(ctx, runId, e, st);
    if (!st) await stageDrop(ctx, written); // rangés avant que l'étape soit complète (audit Q55)
    throw e;
  }
}

/**
 * La suite de la préparation (17/12/2026), dans sa propre action et ses propres STEP_DEADLINE_MS. D'un bloc, la
 * préparation a dépassé ses 7 min le 17/12 (456 s, dont 269 s d'export et 156 s de clés des images ; 237 s le 02/12) :
 * les tables qu'elle parcourt grossissent chaque semaine. Ici, les signaux (rangés pendant leur lecture) EN MÊME TEMPS
 * que les clés des images, puis le choix des formats qui ont leur page ; l'étape complète, elle lance le premier groupe.
 * Comme la première moitié, pas de reprise sur temps écoulé : le passage échoue proprement (Q68). Une erreur passagère
 * de Convex la reprend, comme les autres étapes.
 */
export const runPrep = internalAction({
  args: { id: v.id("syncRuns") },
  handler: async (ctx, { id }): Promise<void> => {
    const runStart = Date.now();
    const st: Stage | null = await ctx.runQuery(internal.radarStore.getStage, { id });
    if (!st) return; // passage fini ou abandonné entre-temps
    if (st.globals.mediaKeys) return; // déjà faite : reprise après une erreur passagère tombée une fois l'étape notée
    await ctx.runMutation(internal.radarStore.beat, { id });
    resetPeaks();
    const mine: Id<"_storage">[] = []; // fichiers rangés ici, pas encore dans l'étape (audit Q55)
    const timings: Record<string, number> = { ...(st.timings ?? {}) };
    const lap = (key: string, from: number) => { timings[key] = Date.now() - from; return Date.now(); };
    const spent = () => Object.entries(timings).map(([k, ms]) => `${k} ${Math.round(ms / 1000)} s`).join(", ");
    const deadline = (where: string) => { if (Date.now() - runStart > STEP_DEADLINE_MS) throw new Error(`préparation, suite : temps écoulé (${where}) — ${spent()}`); };
    let notes: Promise<unknown> = Promise.resolve();
    try {
      const rssStart = Math.round((await rssAfterGc(MEM_STOP / 2)) / 1e6); // la mémoire de la première moitié, rendue
      MEMLOG("préparation, suite : départ");
      if (await leaveUsedProcess(ctx, id, "preparation suite", rssStart, (ms) => ctx.scheduler.runAfter(ms, internal.radarSync.runPrep, { id }))) return;
      const src = exportSource(ctx);
      const now = st.now;
      // Chaque fichier noté dès qu'il est rangé, une note à la fois : signaux et clés des images sont rangés en même temps.
      const note = (f: Id<"_storage">): Promise<void> => {
        mine.push(f);
        const n = notes.then(() => ctx.runMutation(internal.radarStore.stageAdd, { id, files: [f] }));
        notes = n;
        return n.then(() => undefined);
      };
      let t0 = runStart;
      const formats = await stageRead<RFormat>(ctx, st.globals.formats);
      const medianOf = new Map((await stageRead<RTracked>(ctx, st.globals.tracked)).map((t) => [t.id, t.medianViews]));
      t0 = lap("lectureEtape", t0);
      // Les miniatures des reprises des formats montrables : rangées ou introuvables, elles décident des formats qui ont leur
      // page (formatChoice, plus bas). Ce sont aussi celles que l'étape globale citait en calculant tous les formats : rangées
      // dans un fichier d'étape pour la fin du passage (StageIds.formatCovers).
      const coverWanted = new Set<string>();
      for (const f of formats) if (isShownFormat(f, now)) for (const m of f.members) coverWanted.add(coverKey(m.videoId));
      const coverStored = new Set<string>();
      // Les clés des images rangées (21/11), une fois pour tous les groupes (cf loadStore) : un fichier par page lue, sans
      // garder toute la liste en mémoire. La page suivante est demandée pendant que celle-ci est rangée : mêmes pages, mêmes
      // fichiers, dans le même ordre. Les signaux vont droit dans leurs fichiers d'étape (fetchTableToStage).
      const signalFiles: Id<"_storage">[] = [];
      const mediaKeys: Id<"_storage">[] = [];
      type MediaPage = { items: [string, string][]; cursor: string; done: boolean };
      // Les deux finissent avant la suite, même si l'une échoue : rien n'est plus rangé une fois l'erreur traitée.
      const [signals, keys] = await Promise.allSettled([
        timed(timings, "exportSignaux", () => fetchTableToStage(ctx, src, "signals", { intern: (x) => x, now }, SIGNALS_PER_FILE, note, signalFiles)),
        timed(timings, "clesImages", async () => {
          let next: Promise<MediaPage> = ctx.runQuery(internal.radarStore.mediaPage, { cursor: null });
          for (;;) {
            const page: MediaPage = await next;
            if (!page.done) { next = ctx.runQuery(internal.radarStore.mediaPage, { cursor: page.cursor }); next.catch(() => {}); }
            for (const [k] of page.items) if (coverWanted.has(k)) coverStored.add(k);
            mediaKeys.push(...(await stageWrite(ctx, page.items.map(([k]) => k), 4000, note)));
            if (page.done) break;
          }
        }),
      ]);
      if (signals.status === "rejected") throw signals.reason;
      if (keys.status === "rejected") throw keys.reason;
      gc(); MEMLOG("préparation, suite : signaux et clés des images"); deadline("signaux et clés des images");
      t0 = Date.now();
      // Les formats qui ont leur page, une fois pour tous les groupes (02/12/2026) : chacun ne lira que les formats de ses
      // apps (runGroup). Le choix de buildBoards (`shown`) : une reprise a une image si elle est rangée, ou si elle n'est
      // pas introuvable et que son id donne une adresse (radarModels.cover).
      const coverMisses = new Map<string, number>();
      await readPages<[string, number]>(ctx, internal.radarStore.missPage, ([k, at]) => { if (coverWanted.has(k)) coverMisses.set(k, at); });
      const coverMissing = missingOf(coverMisses, now);
      const { pages: formatPages, global: globalFormats } = formatChoice(formats, now, (id) => medianOf.get(id), (m) => {
        const k = coverKey(m.videoId);
        return coverStored.has(k) || (!coverMissing(k) && coverUrlOf(m.videoId) !== null);
      });
      medianOf.clear(); coverStored.clear(); formats.length = 0;
      gc(); // ce calcul ne laisse rien aux fichiers d'étape qui suivent (banc ×4 : +39 Mo de tas sans ce ramasse-miettes)
      // Rangées après le ramasse-miettes : avant, les restes du choix des formats s'y ajoutaient (banc ×4 : +28 Mo de tas).
      const formatCovers = await stageWrite(ctx, [...coverWanted], 20_000, note);
      coverWanted.clear();
      lap("pagesFormats", t0);
      MEMLOG(`préparation, suite : ${formatPages.length} formats avec leur page`);
      deadline("formats");
      const done: Stage = {
        ...st, timings, formatPages, globalFormats,
        globals: { ...st.globals, signals: signalFiles, mediaKeys, formatCovers },
        sizes: { ...st.sizes, signals: signals.value },
        heapPrep: Math.max(st.heapPrep ?? 0, heapPeak), rssPrep: Math.max(st.rssPrep ?? 0, rssPeak),
      };
      await ctx.runMutation(internal.radarStore.setStage, { id, stage: done });
      mine.length = 0;
      await ctx.scheduler.runAfter(0, internal.radarSync.runGroup, { id, i: 0 });
    } catch (e) {
      await notes.catch(() => {}); // plus aucune note en route
      await stageDrop(ctx, mine); // rangés avant que l'étape soit complète (audit Q55)
      if (await retryTransient(ctx, id, "preparation suite", e, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runPrep, { id }))) return;
      await failRun(ctx, id, e, st);
      throw e;
    }
  },
});

/** Ce dont une étape a besoin des données rangées par la préparation. */
async function loadGlobals(ctx: ActionCtx, st: Stage, keepSignal?: (s: RSignal) => boolean, read?: { apps: RApp[]; tracked?: RTracked[]; formats: RFormat[] }) {
  const apps = read?.apps ?? (await stageRead<RApp>(ctx, st.globals.apps));
  const tracked = read?.tracked ?? (await stageRead<RTracked>(ctx, st.globals.tracked));
  const formats = read?.formats ?? (await stageRead<RFormat>(ctx, st.globals.formats));
  const signals = await stageRead<RSignal>(ctx, st.globals.signals, keepSignal);
  const [stores] = await stageRead<Stores>(ctx, st.globals.stores);
  return { apps, tracked, formats, signals, stores };
}

export const runGroup = internalAction({
  args: { id: v.id("syncRuns"), i: v.number() },
  handler: async (ctx, { id, i }): Promise<void> => {
    const runStart = Date.now();
    const st: Stage | null = await ctx.runQuery(internal.radarStore.getStage, { id });
    if (!st) return; // passage fini ou abandonné entre-temps
    if (st.outs[i]) return; // déjà fait : reprise après une erreur passagère tombée une fois le groupe noté
    await ctx.runMutation(internal.radarStore.beat, { id });
    resetPeaks();
    const mine: Id<"_storage">[] = []; // fichiers rangés par ce groupe, pas encore rendus (audit Q55)
    try {
      const rssStart = Math.round((await rssAfterGc(MEM_STOP / 2)) / 1e6); // la mémoire de l'étape d'avant, rendue
      MEMLOG(`groupe ${i + 1}/${st.groups.length} départ`);
      if (await leaveUsedProcess(ctx, id, `groupe ${i + 1}`, rssStart, (ms) => ctx.scheduler.runAfter(ms, internal.radarSync.runGroup, { id, i }))) return;
      const src = exportSource(ctx);
      const set = new Set(st.groups[i]);
      const apps = await stageRead<RApp>(ctx, st.globals.apps);
      const canon = canonicalOf(apps);
      const pool = new Map<string, string>();
      const slim: Slim = { intern: (x) => { const y = pool.get(x); if (y) return y; pool.set(x, x); return x; }, now: st.now };
      const trackedVideos = (await fetchGroupVideos(src, slim, st.fetch[i], (r) => set.has(canon(r.appId as string)))) as RVideo[];
      pool.clear();
      MEMLOG(`groupe ${i + 1} : ${trackedVideos.length} vidéos`);
      const own = new Set(trackedVideos.map((v) => v.videoId));
      const tracked = await stageRead<RTracked>(ctx, st.globals.tracked);
      const ownAcc = new Set(tracked.filter((t) => set.has(canon(t.appId))).map((t) => t.id));
      // Les formats : quand la préparation a choisi ceux qui ont leur page (st.formatPages), seulement ceux qu'une reprise
      // relie au groupe (une de ses vidéos, de ses comptes, de ses apps) : ses pages ne citent qu'eux (fiches de ses apps et
      // de ses créateurs, pages de ses vidéos). 02/12/2026 : chaque groupe lisait les 16 080 formats du banc ×4 (38 Mo),
      // dont un dixième lui servait. Sinon (passage préparé avant), tous. Leurs reprises et les signaux récents servent aux
      // formats et aux alertes ; les autres signaux, seulement ceux des vidéos du groupe.
      const mineFormat = (f: RFormat) => f.members.some((m) => own.has(m.videoId) || ownAcc.has(m.accountId) || set.has(canon(m.appId)));
      const formats = await stageRead<RFormat>(ctx, st.globals.formats, st.formatPages ? mineFormat : undefined);
      const memberIds = new Set(formats.flatMap((f) => f.members.map((m) => m.videoId)));
      const g = await loadGlobals(ctx, st, (s) => own.has(s.videoId) || memberIds.has(s.videoId) || (!!s.multiplier && st.now - s.publishedAt <= 7 * 86_400_000), { apps, tracked, formats });
      const ownHandles = new Set(g.tracked.filter((t) => ownAcc.has(t.id)).map((t) => t.handle));
      const store = await loadStore(ctx, {
        videos: own, handles: ownHandles, accounts: ownAcc,
        media: (k) => k.startsWith("icon:") || (k.startsWith("v:") && own.has(k.slice(2))) || (k.startsWith("a:") && ownHandles.has(k.slice(2))),
        mediaKeys: st.globals.mediaKeys,
        mediaOwn: [...apps.map((a) => iconKey(a.slug)), ...[...own].map((x) => `v:${x}`), ...[...ownHandles].map((h) => `a:${h}`)],
      });
      const raw: Raw = { apps, tracked: g.tracked, trackedVideos, formats, signals: g.signals };
      gc();
      MEMLOG(`groupe ${i + 1} avant calcul`);
      const res = buildBoards(raw, st.now, (k) => store.media[k] ?? null, (slug) => g.stores[slug]?.url ?? null, boardOpts(st.now, store, g.stores, { kind: "group", apps: set, formatPages: st.formatPages ? new Set(st.formatPages) : undefined }));
      // Comptes sans pays, comptes à genrer, langues : seulement ceux du groupe (leurs vidéos y sont).
      for (let j = 0; j < res.regionTodo.length; j += 300) await ctx.runMutation(internal.radarStore.saveRegionTodo, { items: res.regionTodo.slice(j, j + 300) });
      gc();
      MEMLOG(`groupe ${i + 1} après calcul`);
      // Les pages laissées à la suite du groupe (runGroupRest), rangées et notées aussitôt (audit Q55).
      const rest: Id<"_storage">[] = [];
      const spill = async (rows: SpillRow[]) => {
        const fid = await ctx.storage.store(packJson(rows));
        mine.push(fid);
        rest.push(fid);
        await ctx.runMutation(internal.radarStore.stageAdd, { id, files: [fid] });
        if (buffersHeavy(process.memoryUsage())) gc();
      };
      const w = await writePages(ctx, res.boards as Map<string, unknown>, res.lazy, st.now, runStart, spill);
      MEMLOG(`groupe ${i + 1} écriture ${w.written} (${w.gcs} ramasse-miettes)${w.spilled ? `, ${w.spilled} pages pour la suite` : ""}`);
      if (w.stopped) {
        await stageDrop(ctx, mine.splice(0)); // la reprise refait tout : les pages rangées pour la suite ne servent plus
        await retryStep(ctx, id, `groupe ${i + 1}`, w, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runGroup, { id, i }), rssStart);
        return;
      }
      // Vidéos à vérifier (carrousel, lecture IA) et comptes à genrer : les nouvelles seulement, une fois les pages écrites.
      const later = res.laterTodos();
      const newSlides = later.slideTodo.filter((x) => !store.slideKnown.has(x)).slice(0, TODO_MAX);
      const newAi = later.videoAiTodo.filter((x) => !store.aiKnown.has(x)).slice(0, TODO_MAX);
      const newGender = res.genderTodo.filter((x) => !store.genderKnown.has(x.handle)).slice(0, TODO_MAX);
      for (let j = 0; j < newSlides.length; j += 500) await ctx.runMutation(internal.radarStore.saveSlideTodo, { ids: newSlides.slice(j, j + 500) });
      for (let j = 0; j < newAi.length; j += 500) await ctx.runMutation(internal.radarStore.saveVideoAiTodo, { ids: newAi.slice(j, j + 500) });
      for (let j = 0; j < newGender.length; j += 300) await ctx.runMutation(internal.radarStore.saveGenderTodo, { items: newGender.slice(j, j + 300) });
      // Langue des comptes jamais calculés : par lots de 200, chacun dans sa propre action (le détecteur hors synchro).
      // Par lots de 100 : 20 textes de 300 caractères par compte, jusqu'à 2,4 Mo en écritures non latines, sous les 5 Mio
      // qu'accepte une action Node.
      for (let j = 0; j < Math.min(res.langTodo.length, TODO_MAX); j += 100) await ctx.scheduler.runAfter(60_000 + j * 100, internal.radarLang.detect, { items: res.langTodo.slice(j, j + 100) });
      const file: GroupFile = { out: res.out!, markets: res.markets, written: w.written, videos: trackedVideos.length, refused: w.refused, heap: heapPeak, rss: rssPeak, biggest: w.biggest, inParts: w.inParts };
      // Images : celles de ses vidéos et de ses comptes seulement (icônes, photos de profil, reprises et alertes sont
      // aussi vues par l'étape globale, qui les compte).
      const ownSlugs = new Set(apps.filter((a) => set.has(canon(a.id))).map((a) => a.slug));
      const ownKey = (k: string) => (k.startsWith("v:") && own.has(k.slice(2))) || (k.startsWith("a:") && ownHandles.has(k.slice(2))) || (k.startsWith("icon:") && ownSlugs.has(k.slice(5)));
      const tail: GroupTail = { used: [...res.used].filter(ownKey), need: [...res.need].filter(([k]) => ownKey(k) && !k.startsWith("icon:")), keys: w.keys };
      const outId = await ctx.storage.store(packJson(file));
      mine.push(outId);
      await ctx.runMutation(internal.radarStore.stageAdd, { id, files: [outId] });
      const tailId = await ctx.storage.store(packJson(tail));
      mine.push(tailId);
      await ctx.runMutation(internal.radarStore.stageAdd, { id, files: [tailId] });
      if (rest.length) {
        // Des pages restent à écrire : la suite du groupe les écrit et note le groupe fait (groupDone), sans le relire.
        console.log(`[étape] groupe ${i + 1} : ${w.spilled} pages rangées en ${rest.length} fichiers, écrites par la suite du groupe`);
        await ctx.scheduler.runAfter(0, internal.radarSync.runGroupRest, { id, i, out: outId, tail: tailId, rest, rows: w.spilled });
        mine.length = 0;
        return;
      }
      await ctx.runMutation(internal.radarStore.groupDone, { id, i, out: outId, tail: tailId, written: w.written });
      mine.length = 0;
      if (i + 1 < st.groups.length) await ctx.scheduler.runAfter(0, internal.radarSync.runGroup, { id, i: i + 1 });
      else await ctx.scheduler.runAfter(0, internal.radarSync.runGlobal, { id });
    } catch (e) {
      await stageDrop(ctx, mine); // rangés avant groupDone (audit Q55)
      if (await retryTransient(ctx, id, `groupe ${i + 1}`, e, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runGroup, { id, i }))) return;
      await failRun(ctx, id, e, st);
      throw e;
    }
  },
});

/**
 * La suite d'un groupe (17/12/2026) : écrit les pages que le groupe a rangées passé WRITE_DEADLINE_MS (writePages,
 * `spill`), puis note le groupe fait, avec ce qu'il a écrit en tout, et passe au suivant. Elle ne relit rien du groupe
 * (ni l'export, ni les fichiers de la préparation) : seulement ses pages, et le fichier du groupe pour y ajouter ses
 * écritures. Coupée (temps, mémoire), elle reprend dans 1 min au premier fichier pas encore écrit : ceux qu'elle a
 * écrits sont effacés, ce qu'ils ont écrit et écarté passe à la reprise (`written`, `refused`). Après une erreur
 * passagère (tombée au milieu d'un fichier, peut-être), elle reprend ses fichiers en sautant les pages déjà écrites (`check`).
 */
export const runGroupRest = internalAction({
  // `written`, `refused` : ce qu'ont écrit et écarté les suites d'avant, arrêtées (une reprise ne fait que le reste).
  args: { id: v.id("syncRuns"), i: v.number(), out: v.id("_storage"), tail: v.id("_storage"), rest: v.array(v.id("_storage")), rows: v.number(), check: v.optional(v.boolean()), written: v.optional(v.number()), refused: v.optional(v.array(v.string())) },
  handler: async (ctx, a): Promise<void> => {
    const { id, i } = a;
    const runStart = Date.now();
    const st: Stage | null = await ctx.runQuery(internal.radarStore.getStage, { id });
    if (!st) return; // passage fini ou abandonné entre-temps
    if (st.outs[i]) return; // déjà fait : reprise après une erreur passagère tombée une fois le groupe noté
    await ctx.runMutation(internal.radarStore.beat, { id });
    resetPeaks();
    const mine: Id<"_storage">[] = [];
    const again = (ms: number, check?: boolean) => ctx.scheduler.runAfter(ms, internal.radarSync.runGroupRest, { ...a, check: check ?? a.check });
    try {
      const rssStart = Math.round((await rssAfterGc(MEM_STOP / 2)) / 1e6);
      MEMLOG(`groupe ${i + 1} (suite) départ`);
      if (await leaveUsedProcess(ctx, id, `groupe ${i + 1} (suite)`, rssStart, (ms) => again(ms))) return;
      const w = await writeRest(ctx, a.rest, a.rows, st.now, runStart, !!a.check);
      MEMLOG(`groupe ${i + 1} (suite) écriture ${w.written}`);
      if (w.stopped) {
        // Arrêtée entre deux fichiers : la reprise part du suivant, les fichiers écrits ne sont pas relus.
        const next = { ...a, rest: a.rest.slice(w.files), rows: w.left, written: (a.written ?? 0) + w.written, refused: [...(a.refused ?? []), ...w.refused] };
        await retryStep(ctx, id, `groupe ${i + 1} (suite)`, w, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runGroupRest, next), rssStart);
        await stageDrop(ctx, a.rest.slice(0, w.files));
        return;
      }
      const blob = await ctx.storage.get(a.out);
      if (!blob) throw new Error("étape : fichier rangé introuvable");
      const first = await storedJson<GroupFile>(blob);
      const file: GroupFile = { ...first, written: first.written + (a.written ?? 0) + w.written, refused: [...(first.refused ?? []), ...(a.refused ?? []), ...w.refused], heap: Math.max(first.heap ?? 0, heapPeak), rss: Math.max(first.rss ?? 0, rssPeak) };
      const outId = await ctx.storage.store(packJson(file));
      mine.push(outId);
      await ctx.runMutation(internal.radarStore.stageAdd, { id, files: [outId] });
      await ctx.runMutation(internal.radarStore.groupDone, { id, i, out: outId, tail: a.tail, written: file.written });
      mine.length = 0;
      await stageDrop(ctx, [a.out, ...a.rest]); // le premier fichier du groupe et ses pages : remplacés, écrites
      if (i + 1 < st.groups.length) await ctx.scheduler.runAfter(0, internal.radarSync.runGroup, { id, i: i + 1 });
      else await ctx.scheduler.runAfter(0, internal.radarSync.runGlobal, { id });
    } catch (e) {
      await stageDrop(ctx, mine);
      if (await retryTransient(ctx, id, `groupe ${i + 1} (suite)`, e, () => again(60_000, true))) return;
      await failRun(ctx, id, e, st);
      throw e;
    }
  },
});

export const runGlobal = internalAction({
  args: { id: v.id("syncRuns") },
  handler: async (ctx, { id }): Promise<void> => {
    const runStart = Date.now();
    const st: Stage | null = await ctx.runQuery(internal.radarStore.getStage, { id });
    if (!st || st.globalTail) return; // fini, abandonné, ou déjà fait (reprise après une erreur passagère)
    await ctx.runMutation(internal.radarStore.beat, { id });
    resetPeaks();
    try {
      const rssStart = Math.round((await rssAfterGc(MEM_STOP / 2)) / 1e6); // la mémoire de l'étape d'avant, rendue
      MEMLOG('global départ');
      if (await leaveUsedProcess(ctx, id, "global", rssStart, (ms) => ctx.scheduler.runAfter(ms, internal.radarSync.runGlobal, { id }), MEM_STOP, sleep, GLOBAL_USED_RSS_MB, GLOBAL_USED_WAITS)) return;
      // Les formats qu'elle montre seulement (st.globalFormats, choisis par la préparation : FORMAT_PAGES + NEW_FORMATS au
      // plus). 08/12/2026 : elle lisait tous les formats, toutes leurs reprises, leurs signaux et leurs images, pour n'en
      // montrer que ceux-là ; partie d'un processus neuf, elle s'arrêtait deux fois pour mémoire pleine avant de passer, et
      // le 07/12 elle a été tuée (banc ×4 : tas au pic 276 → 220 Mo, mêmes pages).
      // Signaux : ceux des alertes possibles et des reprises seulement (les autres n'ont de page que dans leur groupe).
      const shownFormats = st.globalFormats ? new Set(st.globalFormats) : null;
      const formats = await stageRead<RFormat>(ctx, st.globals.formats, shownFormats ? (f) => shownFormats.has(f.id) : undefined);
      const memberIds = new Set(formats.flatMap((f) => f.members.map((m) => m.videoId)));
      const g = await loadGlobals(ctx, st, (s) => memberIds.has(s.videoId) || (!!s.multiplier && st.now - s.publishedAt <= 7 * 86_400_000), { apps: await stageRead<RApp>(ctx, st.globals.apps), formats });
      // Étape globale découpée (01/12/2026, prod du 01/12 : 410 Mo de tas, l'action meurt à 512) : ni les listes d'apps
      // par pays (40 % des fichiers des groupes), ni les créateurs complets — les pages qui les portent sont écrites par
      // runPages. Il reste à chaque créateur ce que cette étape lit (ordre, accueil, recherche, photo de profil) ; ses
      // meilleures vidéos, seulement s'il peut être à l'accueil (les HOME_CREATORS premiers de son groupe, ex aequo
      // compris : les premiers de tous en sont forcément).
      const files: GroupFile[] = [];
      let creatorAt = 0;
      for (const outId of st.outs) {
        const b = outId ? await ctx.storage.get(outId) : null;
        if (!b) throw new Error("étape globale : un groupe n'a pas rangé son fichier");
        const f = await storedJson<GroupFile>(b);
        creatorAt = lightenOut(f.out, st.now, creatorAt);
        files.push(f);
      }
      // Les seules vidéos de cette étape : reprises et signaux que personne ne suit (leur carrousel, leur lecture IA).
      // Les images : le relevé de la préparation, comme les groupes (14/12/2026). Elle relisait toute la table des images
      // (radarStore.mediaPage), pour un ménage fait depuis le 01/12 par la fin du passage (runFinish).
      const ids = new Set([...memberIds, ...g.signals.map((s) => s.videoId)]);
      const store = await loadStore(ctx, {
        videos: ids, handles: new Set(), accounts: new Set(), media: (k) => k.startsWith("icon:") || (k.startsWith("v:") && ids.has(k.slice(2))),
        mediaKeys: st.globals.mediaKeys, mediaOwn: [...g.apps.map((a) => iconKey(a.slug)), ...[...ids].map((x) => `v:${x}`)],
      });
      const raw: Raw = { apps: g.apps, tracked: g.tracked, trackedVideos: [], formats: g.formats, signals: g.signals };
      gc();
      MEMLOG('global avant calcul');
      let res: ReturnType<typeof buildBoards> | null = buildBoards(raw, st.now, (k) => store.media[k] ?? null, (slug) => g.stores[slug]?.url ?? null, boardOpts(st.now, store, g.stores, { kind: "global", outs: files.map((f) => f.out), split: true }));
      for (const f of files) f.out = null as never; // libéré : seul le calcul s'en servait
      gc();
      MEMLOG('global après calcul');
      const w = await writePages(ctx, res.boards as Map<string, unknown>, res.lazy, st.now, runStart);
      MEMLOG(`global écriture ${w.written} (${w.gcs} ramasse-miettes)`);
      const later = res.laterTodos(), resUsed = res.used, resNeed = res.need, plan = res.plans;
      res = null; // le calcul n'est plus utile : libéré avant le ménage
      gc();
      if (w.stopped) {
        await retryStep(ctx, id, "global", w, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runGlobal, { id }), rssStart);
        return;
      }
      // Le ménage (images, clés de toutes les pages, pages effacées, fin du passage) dans sa propre action, runFinish
      // (01/12/2026) : fait ici, il tenait encore toutes les données de l'étape (prod du 01/12 : 981 Mo au relevé des
      // pages rangées, sur 512). Ce qu'il lui faut de cette étape est rangé dans un fichier, noté dans l'étape.
      const tail: GlobalTail = {
        keys: w.keys, used: [...resUsed], need: [...resNeed], written: w.written, refused: w.refused, biggest: w.biggest, inParts: w.inParts,
        heap: heapPeak, rss: rssPeak, accounts: g.tracked.map((t) => t.id),
        newSlides: later.slideTodo.filter((x) => !store.slideKnown.has(x)).slice(0, TODO_MAX),
        newAi: later.videoAiTodo.filter((x) => !store.aiKnown.has(x)).slice(0, TODO_MAX),
        files: files.map((f) => ({ videos: f.videos, written: f.written, refused: f.refused ?? [], heap: f.heap ?? 0, rss: f.rss ?? 0, biggest: f.biggest ?? [0, ""], inParts: f.inParts ?? 0 })),
      };
      if (!plan) throw new Error("étape globale : pas de plan des pages");
      const tailId = await ctx.storage.store(packJson(tail));
      const planId = await ctx.storage.store(packJson(plan));
      await ctx.runMutation(internal.radarStore.globalDone, { id, tail: tailId, plan: planId });
      await ctx.scheduler.runAfter(0, internal.radarSync.runPages, { id });
    } catch (e) {
      if (await retryTransient(ctx, id, "global", e, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runGlobal, { id }))) return;
      await failRun(ctx, id, e, st);
      throw e;
    }
  },
});

/** Ce que l'étape globale lit d'un créateur (Part.split) : le reste ne sert qu'aux pages de la liste, écrites par runPages. */
type CreatorFields = { handle: string; market: string | null; posts7d: number; lastPostAt: number | null; median: number | null; fans: number | null; app?: unknown; best?: unknown };
const lightCreator = (r: CreatorFields, withBest: boolean, k: number) => ({
  handle: r.handle, market: r.market, posts7d: r.posts7d, lastPostAt: r.lastPostAt, median: r.median, fans: r.fans, app: r.app,
  ...(withBest ? { best: r.best } : {}), _k: k,
});
/**
 * Ce que l'étape globale garde de ce qu'un groupe lui transmet (Part.split) : sans ses listes par pays, ses créateurs
 * allégés et numérotés à partir de `k` (leur rang dans la suite des créateurs des groupes, que runPages relit dans le
 * même ordre). Rend le numéro suivant.
 */
export function lightenOut(out: GroupOut, now: number, k: number): number {
  out.lists = {};
  const rows = out.creators.map((c) => c.row as CreatorFields);
  const cands = rows.filter((r) => homeCreatorCandidate(r, now)).sort(homeCreatorOrder);
  const nth = cands[HOME_CREATORS - 1];
  const withBest = new Set(nth ? cands.filter((r) => homeCreatorOrder(r, nth) <= 0) : cands);
  out.creators = out.creators.map((c) => ({ i: c.i, row: lightCreator(c.row as CreatorFields, withBest.has(c.row as CreatorFields), k++) }));
  return k;
}

/** Ce que l'étape des pages range pour la fin du passage. */
type PagesTail = { keys: string[]; written: number; refused: string[]; biggest: [number, string]; inParts: number; heap: number; rss: number };

/**
 * L'étape des pages (01/12/2026) : la liste des créateurs (« creators:<marché> », « :2 »…) et les listes d'apps par pays
 * et plateforme (« apps:FR@tiktok »…), sorties de l'étape globale qui ne tenait plus dans 512 Mo. Écrites d'après son
 * plan (radarModels.PagesPlan) et les fichiers des groupes, par les mêmes fonctions que buildBoards (creatorListPages,
 * appsListPage) : les mêmes pages. Une famille après l'autre : les créateurs, puis les listes.
 */
export const runPages = internalAction({
  args: { id: v.id("syncRuns") },
  handler: async (ctx, { id }): Promise<void> => {
    const runStart = Date.now();
    const st: Stage | null = await ctx.runQuery(internal.radarStore.getStage, { id });
    if (!st || st.pagesTail) return; // fini, abandonné, ou déjà fait (reprise après une erreur passagère)
    await ctx.runMutation(internal.radarStore.beat, { id });
    resetPeaks();
    try {
      const rssStart = Math.round((await rssAfterGc(MEM_STOP / 2)) / 1e6); // la mémoire de l'étape d'avant, rendue
      MEMLOG('pages départ');
      if (await leaveUsedProcess(ctx, id, "pages", rssStart, (ms) => ctx.scheduler.runAfter(ms, internal.radarSync.runPages, { id }))) return;
      const pb = st.globalPlan ? await ctx.storage.get(st.globalPlan) : null;
      if (!pb) throw new Error("étape des pages : l'étape globale n'a pas rangé son plan");
      const plan = await storedJson<PagesPlan>(pb);
      const groupFile = async (outId: Id<"_storage"> | null) => {
        const b = outId ? await ctx.storage.get(outId) : null;
        if (!b) throw new Error("étape des pages : un groupe n'a pas rangé son fichier");
        return storedJson<GroupFile>(b);
      };
      // La liste des créateurs : leurs lignes complètes, dans la suite des groupes, remises dans l'ordre du plan.
      let all: { market?: string | null; posts7d?: number | null }[] = [];
      for (const outId of st.outs) all.push(...(await groupFile(outId)).out.creators.map((c) => c.row as { market?: string | null }));
      const ordered = plan.creators.map((k) => all[k]);
      all = [];
      const creatorBoards = new Map<string, unknown>();
      for (const [code] of plan.markets) for (const [k, d] of creatorListPages(st.now, code, ordered.filter((c) => c.market === code), plan.markets)) creatorBoards.set(k, d);
      for (const [k, d] of creatorListPages(st.now, "ALL", ordered, plan.markets)) creatorBoards.set(k, d);
      ordered.length = 0;
      gc();
      MEMLOG(`pages créateurs : ${creatorBoards.size}`);
      const w1 = await writePages(ctx, creatorBoards, new Map(), st.now, runStart);
      if (w1.stopped) {
        await retryStep(ctx, id, "pages", w1, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runPages, { id }), rssStart);
        return;
      }
      gc();
      // Les listes d'apps par pays et plateforme : les lignes de tous les groupes, dans l'ordre de la liste des apps.
      const rows = new Map<string, { slug: string; views30: number; niche: string }[]>();
      for (const outId of st.outs) {
        for (const [k, rs] of Object.entries((await groupFile(outId)).out.lists)) {
          const acc = rows.get(k) ?? [];
          acc.push(...(rs as { slug: string; views30: number; niche: string }[]));
          rows.set(k, acc);
        }
      }
      const rank = new Map(plan.lists.rank.map((slug, i) => [slug, i]));
      const lazy = new Map<string, () => unknown>(plan.lists.keys.map(([k, code, plat]) => [k, () => {
        const rs = (rows.get(k) ?? []).filter((r) => rank.has(r.slug)).sort((p, q) => rank.get(p.slug)! - rank.get(q.slug)!);
        rows.delete(k);
        return appsListPage(st.now, code, plat, rs);
      }]));
      MEMLOG(`pages listes : ${lazy.size}`);
      const w2 = await writePages(ctx, new Map(), lazy, st.now, runStart);
      if (w2.stopped) {
        await retryStep(ctx, id, "pages", w2, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runPages, { id }), rssStart);
        return;
      }
      MEMLOG(`pages écriture ${w1.written + w2.written}`);
      const tail: PagesTail = {
        keys: [...w1.keys, ...w2.keys], written: w1.written + w2.written, refused: [...w1.refused, ...w2.refused],
        biggest: w1.biggest[0] >= w2.biggest[0] ? w1.biggest : w2.biggest, inParts: w1.inParts + w2.inParts, heap: heapPeak, rss: rssPeak,
      };
      const tailId = await ctx.storage.store(packJson(tail));
      await ctx.runMutation(internal.radarStore.pagesDone, { id, tail: tailId });
      await ctx.scheduler.runAfter(0, internal.radarSync.runFinish, { id });
    } catch (e) {
      if (await retryTransient(ctx, id, "pages", e, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runPages, { id }))) return;
      await failRun(ctx, id, e, st);
      throw e;
    }
  },
});

/**
 * Balayage complet des tables de suivi (radarStore.purgeTracking) : quand le dernier date d'au moins 7 jours, à 6 h près
 * (l'heure de départ d'un passage varie). À une nuit sur sept (15/12/2026), chaque passage du cron ; à une nuit sur
 * quatorze (18/12/2026), toujours chaque passage du cron ; une synchro lancée à la main moins de 7 jours après n'en fait
 * pas. Entre deux, la fin du passage efface les lignes
 * des pages qu'elle efface (radarStore.purgeGone). Rien ne se perd à ce rythme : une lecture (videoAi, videoSlides) n'est
 * effacée que si sa page n'existe plus ET qu'elle a plus de 7 jours, un échec de copie plus de 30 (radarStore.purgePage).
 */
export const FULL_PURGE_MS = 7 * 86_400_000 - 6 * 3_600_000;
/** Les pages dont les tables de suivi gardent des lignes (radarStore.pageOf : vidéo, créateur, app). */
const TRACKED_PAGE = /^(video|creator|app):/;

/** Ce que l'étape globale range pour la fin du passage (runFinish, 01/12/2026). */
type GlobalTail = {
  keys: string[]; used: string[]; need: [string, string][]; written: number; refused: string[]; biggest: [number, string]; inParts: number;
  heap: number; rss: number; accounts: string[]; newSlides: string[]; newAi: string[];
  files: { videos: number; written: number; refused: string[]; heap: number; rss: number; biggest: [number, string]; inParts: number }[];
};

/**
 * La fin du passage (01/12/2026), sortie de l'étape globale : images qu'aucune page ne cite, pages que le passage n'a plus
 * produites, images à copier, compte rendu, langues des comptes sortis, fichiers d'étape. Ne lit que des clés : les
 * clés produites et citées de chaque étape (leurs fichiers), la table des images et celle des pages. L'étape globale la
 * faisait en tenant encore toutes ses données (prod du 01/12 : 981 Mo de RSS, 385 de tas, au relevé des pages rangées).
 */
export const runFinish = internalAction({
  args: { id: v.id("syncRuns") },
  handler: async (ctx, { id }): Promise<void> => {
    const st: Stage | null = await ctx.runQuery(internal.radarStore.getStage, { id });
    if (!st) return;
    await ctx.runMutation(internal.radarStore.beat, { id });
    resetPeaks();
    // Les fichiers d'images à copier déjà rangés par cette fin, tant que la chaîne de copie ne les a pas.
    const copyFiles: Id<"_storage">[] = [];
    try {
      const rssStart = Math.round((await rssAfterGc(MEM_STOP / 2)) / 1e6);
      MEMLOG('fin départ');
      if (await leaveUsedProcess(ctx, id, "fin", rssStart, (ms) => ctx.scheduler.runAfter(ms, internal.radarSync.runFinish, { id }))) return;
      const tb = st.globalTail ? await ctx.storage.get(st.globalTail) : null;
      if (!tb) throw new Error("fin du passage : l'étape globale n'a pas rangé son fichier");
      const t = await storedJson<GlobalTail>(tb);
      const pb = st.pagesTail ? await ctx.storage.get(st.pagesTail) : null;
      if (!pb) throw new Error("fin du passage : l'étape des pages n'a pas rangé son fichier");
      const pt = await storedJson<PagesTail>(pb);
      // Les images rangées : le relevé de la préparation (14/12/2026 ; toute la table relue avant, la troisième lecture
      // du passage). Une image copiée depuis (à la première vue) n'y est pas : si plus rien ne la cite, le passage
      // suivant l'efface. Aucune n'est effacée pendant un passage, hors icônes (fillAppStores : dropMedia ne trouve
      // alors plus rien à effacer). Passage préparé avant ce relevé : la table entière, comme avant.
      const stored = new Set<string>();
      if (st.globals.mediaKeys) await stageRead<string>(ctx, st.globals.mediaKeys, (k) => { stored.add(k); return false; });
      else await readPages<[string, string]>(ctx, internal.radarStore.mediaPage, ([k]) => { stored.add(k); });
      // Les images qu'aucune page ne cite plus (vidéo sortie des listes) : effacées. Garde-fou : jamais plus d'un tiers
      // d'un coup (un calcul cassé ne vide pas les miniatures).
      // Ce que chaque groupe a produit, cité et demandé : lu fichier par fichier, une fois les pages écrites.
      // Images citées : seulement celles qui sont rangées (le reste n'a rien à effacer) ; à copier : celles de l'étape
      // globale, puis celles des groupes (leurs vidéos, leurs comptes : jamais deux groupes les mêmes).
      const produced = new Set([...t.keys, ...pt.keys]), usedStored = new Set(t.used.filter((k) => stored.has(k)));
      const globalNeed = new Set(t.need.map(([k]) => k));
      let needCount = globalNeed.size;
      // Les images à copier, rangées au fil de l'eau (18/12/2026) : un fichier de MEDIA_FILE_ITEMS part dès qu'il est
      // plein. Deux semaines d'images (MEDIA_PER_PASS) tenues jusqu'à la fin, c'était ~100 Mo de tas de plus ici (mesuré :
      // 101 Mo pour 210 000 adresses de 350 caractères). Icônes d'abord (celles de l'étape globale : les groupes n'en
      // demandent jamais, cf runGroup), puis le reste dans l'ordre, MEDIA_PER_PASS au plus : les fichiers d'avant.
      let toCopy: [string, string][] = [];
      let copyCount = 0;
      const wantCopy = (k: string, src: string): boolean => {
        if (copyCount < MEDIA_PER_PASS) { toCopy.push([k, src]); copyCount++; }
        return toCopy.length >= MEDIA_FILE_ITEMS;
      };
      const flushCopy = async () => {
        if (!toCopy.length) return;
        const items = toCopy;
        toCopy = [];
        copyFiles.push(await ctx.storage.store(packJson(items.map(([key, src]) => ({ key, src })))));
      };
      for (const [k, src] of t.need) if (k.startsWith("icon:") && wantCopy(k, src)) await flushCopy();
      for (const [k, src] of t.need) if (!k.startsWith("icon:") && wantCopy(k, src)) await flushCopy();
      for (const tailId of st.tails ?? []) {
        const b = tailId ? await ctx.storage.get(tailId) : null;
        if (!b) throw new Error("fin du passage : un groupe n'a pas rangé ses listes");
        const gt = await storedJson<GroupTail>(b);
        for (const k of gt.keys) produced.add(k);
        for (const k of gt.used) if (stored.has(k)) usedStored.add(k);
        for (const [k, src] of gt.need) if (!globalNeed.has(k)) { needCount++; if (wantCopy(k, src)) await flushCopy(); }
      }
      await flushCopy();
      // Les miniatures des reprises de tous les formats montrables (StageIds.formatCovers) : citées comme quand l'étape
      // globale les calculait tous (08/12/2026). Leur copie n'est plus demandée que pour les formats qu'elle montre.
      if (st.globals.formatCovers) await stageRead<string>(ctx, st.globals.formatCovers, (k) => { if (stored.has(k)) usedStored.add(k); return false; });
      gc();
      MEMLOG(`fin listes des groupes : ${produced.size} pages, ${usedStored.size} images citées, ${needCount} à copier`);
      const stale = [...stored].filter((k) => !usedStored.has(k));
      const staleOk = stale.length <= stored.size / 3;
      if (staleOk) for (let j = 0; j < stale.length; j += 200) await ctx.runMutation(internal.radarStore.dropMedia, { keys: stale.slice(j, j + 200) });
      // Les pages que ce passage n'a plus produites : effacées (leur fiche mène à « introuvable »). Même garde-fou (le
      // 15/11, une liste mal tenue a effacé 60 000 pages du dev).
      const existing: string[] = [];
      for (let cursor: string | null = null, done = false; !done; ) {
        const page: { keys: string[]; hashes: string[]; cursor: string; done: boolean } = await ctx.runQuery(internal.radarStore.boardKeys, { cursor });
        // Les pages seulement : la partie vivante d'une page vidéo part avec elle (radarStore.dropBoards).
        for (const k of page.keys) if (!isLiveKey(k)) existing.push(k);
        cursor = page.cursor;
        done = page.done;
      }
      MEMLOG(`fin pages rangées : ${existing.length}`);
      const gone = existing.filter((k) => !produced.has(k));
      const goneOk = gone.length <= existing.length / 3;
      // Par lots de 200, chaque lot relancé avec ce qu'il n'a pas pu effacer (8 Mo lus au plus par appel).
      if (goneOk) for (let j = 0; j < gone.length; j += 200) {
        for (let keys = gone.slice(j, j + 200); keys.length; ) keys = await ctx.runMutation(internal.radarStore.dropBoards, { keys });
      }
      // Le ménage des tables de suivi (14/12/2026) : les lignes des pages vidéo, créateur et app qui viennent d'être
      // effacées, lues par leur index (radarStore.purgeGone, règle de purgePage) ; le balayage complet des tables et le
      // relevé du stockage, une fois par semaine au plus (FULL_PURGE_MS), rattrapent le reste.
      const purgedGone = { videoAi: 0, videoSlides: 0, mediaMiss: 0 };
      const goneTracked = goneOk ? gone.filter((k) => TRACKED_PAGE.test(k)) : [];
      for (let j = 0; j < goneTracked.length; j += 200) {
        const r: typeof purgedGone = await ctx.runMutation(internal.radarStore.purgeGone, { keys: goneTracked.slice(j, j + 200), now: Date.now() });
        for (const k of Object.keys(purgedGone) as (keyof typeof purgedGone)[]) purgedGone[k] += r[k];
      }
      const lastFull: number | null = await ctx.runQuery(internal.radarStore.lastFullPurge, {});
      const purgeFull = lastFull === null || st.now - lastFull >= FULL_PURGE_MS;
      // Pages refusées par Convex (écartées, notées) : une page refusée garde sa version d'avant, jamais effacée.
      const refusedAll = [...t.refused, ...pt.refused, ...t.files.flatMap((f) => f.refused)];
      const counts = {
        ...st.sizes, trackedVideos: t.files.reduce((n, f) => n + f.videos, 0),
        boards: produced.size, written: t.written + pt.written + t.files.reduce((n, f) => n + f.written, 0), writtenGlobal: t.written, writtenPages: pt.written,
        mediaToCopy: copyCount, mediaMissing: needCount, mediaDropped: staleOk ? stale.length : 0, boardsDropped: goneOk ? gone.length : 0,
        ...(staleOk ? {} : { mediaDropRefused: stale.length }), ...(goneOk ? {} : { boardsDropRefused: gone.length }),
        ...(refusedAll.length ? { pagesRefused: refusedAll.length, pagesRefusedKeys: refusedAll.slice(0, 20) } : {}),
        // La marge sur les limites de Convex, pour la voir fondre avant qu'une limite casse : pic de tas par étape (sur
        // 512 Mo d'action) et plus grosse page (rangée en morceaux au-delà de 600 000 caractères).
        heapMaxMo: Math.max(heapPeak, t.heap, pt.heap, st.heapPrep ?? 0, ...t.files.map((f) => f.heap)),
        // Audit Q70 : la mémoire totale (sur laquelle l'action meurt à 512 Mo), et le seuil d'arrêt réellement posé.
        rssMaxMo: Math.max(rssPeak, t.rss, pt.rss, st.rssPrep ?? 0, ...t.files.map((f) => f.rss)), memStopMo: memStopMo(),
        // La mémoire de chaque étape (Mo), pour voir laquelle approche de la limite sans les journaux (01/12/2026).
        rssByStep: { preparation: st.rssPrep ?? null, groupes: Math.max(0, ...t.files.map((f) => f.rss)), globale: t.rss, pages: pt.rss, fin: rssPeak },
        biggestPageKio: Math.round(Math.max(t.biggest[0], pt.biggest[0], ...t.files.map((f) => f.biggest[0])) / 1024),
        biggestPage: ([t.biggest, pt.biggest, ...t.files.map((f) => f.biggest)] as [number, string][]).sort((p, q) => q[0] - p[0])[0][1],
        pagesInParts: t.inParts + pt.inParts + t.files.reduce((n, f) => n + f.inParts, 0),
        minutes: Math.round((Date.now() - (st.now)) / 6_000) / 10,
        purgedGone, purgeFull,
      };
      // Langues des comptes que l'export ne connaît plus (audit Q56) : effacées.
      const knownAccounts = new Set(t.accounts), oldLangs: string[] = [];
      await readPages<[string, string, number?]>(ctx, internal.radarStore.langPage, ([accountId]) => { if (!knownAccounts.has(accountId)) oldLangs.push(accountId); });
      if (oldLangs.length <= knownAccounts.size / 3) for (let j = 0; j < oldLangs.length; j += 500) await ctx.runMutation(internal.radarStore.dropLangs, { ids: oldLangs.slice(j, j + 500) });
      (counts as Record<string, unknown>).langsDropped = oldLangs.length <= knownAccounts.size / 3 ? oldLangs.length : 0;
      await ctx.runMutation(internal.radarStore.endRun, { id, ok: true, counts });
      await stageDrop(ctx, stageFiles(st));
      await ctx.runMutation(internal.radarStore.stageCleaned, { id });
      for (let j = 0; j < t.newSlides.length; j += 500) await ctx.runMutation(internal.radarStore.saveSlideTodo, { ids: t.newSlides.slice(j, j + 500) });
      for (let j = 0; j < t.newAi.length; j += 500) await ctx.runMutation(internal.radarStore.saveVideoAiTodo, { ids: t.newAi.slice(j, j + 500) });
      // Lectures de fond, départs étalés (audit F24) : la copie des miniatures d'abord, qui tient le bail des pages TikTok ;
      // pays et carrousels le prennent quand elle a fini (tâche du quart d'heure) ; la lecture IA, qui ne lit que les
      // miniatures rangées (14/12/2026), est lancée par le dernier maillon de la copie (copyMedia) ; sans rien à copier,
      // 10 min après, comme avant.
      if (copyFiles.length) {
        // Les fichiers rangés plus haut (deux semaines d'images : ~210 000, cf MEDIA_PER_PASS), copiés à la suite. La chaîne
        // de copie les a désormais : elle les efface un à un.
        await ctx.scheduler.runAfter(0, internal.radarSync.copyMedia, { file: copyFiles[0], ...(copyFiles.length > 1 ? { rest: copyFiles.slice(1) } : {}) });
        copyFiles.length = 0;
      } else {
        await ctx.scheduler.runAfter(10 * 60_000, internal.radarAi.fillVideos, {});
        await ctx.scheduler.runAfter(10 * 60_000, internal.radarAi.fillGender, {});
      }
      await ctx.scheduler.runAfter(5 * 60_000, internal.radarRegions.fill, {});
      await ctx.scheduler.runAfter(5 * 60_000, internal.radarSlides.fill, {});
      // Balayage des tables de suivi et relevé du stockage (audit Q56, F30), une fois le passage fini : une fois par
      // semaine (14/12/2026 ; après chaque passage avant).
      if (purgeFull) await ctx.scheduler.runAfter(15 * 60_000, internal.radarStore.purgeTracking, { runId: id });
    } catch (e) {
      // Les fichiers d'images rangés avant l'erreur : effacés (une reprise les range à nouveau ; sans reprise, ils resteraient
      // dans le stockage sans que rien ne les lise).
      await stageDrop(ctx, copyFiles);
      if (await retryTransient(ctx, id, "fin", e, () => ctx.scheduler.runAfter(60_000, internal.radarSync.runFinish, { id }))) return;
      await failRun(ctx, id, e, st);
      throw e;
    }
  },
});
