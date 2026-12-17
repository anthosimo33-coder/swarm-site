/**
 * NOUVEAU RADAR — réseaux d'apps : les apps qu'on suit (concurrentes de Snytch,
 * de BLUSH, ou non), les comptes TikTok qui les poussent, et le relevé de ces
 * comptes. Règles pures : convex/radarNetworkMath.
 *
 * Deux tâches, tenues par le budget du mois (convex/radarSignalsMath) :
 *  - RÉSEAU (toutes les 6 h) : chaque app jamais cherchée, ou cherchée il y a
 *    plus de 3 jours (concurrente) ou d'une semaine (les autres), concurrentes
 *    d'abord : ses recherches (mots-clés, hashtags ; 3 pages pour une
 *    concurrente, 2 sinon) ; un auteur dont la légende cite l'app rejoint son
 *    réseau ;
 *  - COMPTES (toutes les heures) : les comptes dus sont relevés (9 dernières
 *    vidéos, 1 crédit) ; la médiane du compte donne le multiplicateur de chaque
 *    vidéo, celles qui sortent du lot sont promues dans Signaux.
 *
 * Chaque relevé tient aussi deux choses :
 *  - les FORMATS QUI CIRCULENT : le même gabarit de hook (texte à l'écran, ses
 *    4 premiers mots) ou le même son repris par au moins deux comptes suivis en
 *    14 jours (radarFormats) — 3 comptes en 48 h chez une concurrente déclenchent
 *    une alerte Telegram aux projets concernés ;
 *  - les APPS REPÉRÉES : les comptes mentionnés et les domaines que citent les
 *    comptes (radarAppCandidates). Suivre une app repérée rattache à son réseau
 *    les comptes qui la citaient : la boule de neige créatrices → apps → créatrices.
 *
 * Données GLOBALES (les réseaux sont les mêmes pour tous les projets).
 */
import { v, type Infer } from "convex/values";
import { ERR, err } from "./errorCodes";
import { internal } from "../_generated/api";
import { internalAction, internalQuery, type ActionCtx, type MutationCtx,
  type QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { e2eMutation, internalMutation, permissionMutation, permissionQuery, type ProjectQueryCtx } from "./functions";
import { normalizeTikTokHandle } from "./radarHandles";
import { queueIdea, refreshIdeaMember } from "./radarIdeas";
import {
  FORMAT_MAX_MEMBERS,
  FORMAT_WINDOW_MS,
  MAX_READ_ERRORS,
  MAX_OTHER_TOTAL,
  MAX_TRACKED,
  pooled,
  FRESH_VIDEO_MS,
  MEDIAN_WINDOW,
  citesApp,
  formatStarting,
  isHotFormat,
  hookTemplate,
  igHandleFromBio,
  accountLang,
  accountCountry,
  accountVerdict,
  bioNamesApp,
  canRejudge,
  formatSuccess,
  nextReadAtFor,
  isEmptyAccount,
  videoApp,
  videoCitesApp,
  medianViews,
  multiplierOf,
  needsDeepSearch,
  nextSearchPage,
  NETWORK_CHAIN_MS,
  networkChainNext,
  catchUpParallel,
  catchUpPicks,
  type CatchUpWhy,
  networkQueueOrder,
  networkRefreshMs,
  nextReadAt,
  normalize,
  patternsOfCandidate,
  shadowingApp,
  effectiveRivalOf,
  withRivalChoice,
  suggestedAppName,
  networkFoundBy,
  networkPasses,
  shouldPromote,
  checkHashtag,
  notePaidPage,
  notePaidPass,
  noteTagCounts,
  paidTags,
  passSkip,
  tagGuardNote,
  tagGuardRead,
  tagGuardStart,
  tagRunStart,
  type AppRule,
  type TagCount,
  type TagIo,
  type TagRun,
} from "./radarNetworkMath";
import { LANG_BY_HAND, OFF_TOPIC_BY_HAND } from "./radarSeedAccounts";
import { screenLang } from "./radarTextLang";
import { isEarlyHit, isTextOnShot } from "./radarDisplay";
import { networkSearchOutcome, networkSearchOutcomeValidator, networkSearchPhase, networkSearchValidator } from "./radarNetworkSearch";
import {
  ACCOUNT_LEASE_MS,
  RETENTION_DAYS,
  allowanceParts,
  cleanText,
  keepSignal,
  lsUsdOn,
  monthLeftUnits,
  needsBalanceProbe,
  posteAlive,
  ratioOf,
  addSnapshot,
  tierDefers,
  tierOf,
  type BudgetState,
  type Provider,
  type SavedKey,
  type SignalInput,
} from "./radarSignalsMath";
import {
  FREE_LANE_MAX_MS,
  FREE_REGION_PAGES,
  PASS_MAX_MS,
  FREE_READS_PER_RUN,
  FREE_RETRY_MS,
  freeRead,
  freeReadSaved,
  gapMeasure,
  laneAfterCurve,
  laneQueue,
  missCounts,
  missPlan,
  missReason,
  overflowToPay,
  paced,
  paidRead,
  RESERVE_MISS_WAIT_MS,
  retrying,
  runFreeLane,
  splitMisses,
  trialPick,
  type FreePage,
  type GapMeasure,
  type GapSeen,
  type KnownVideo,
  type NewestKnown,
  type PaidPage,
  type PaidReason,
} from "./radarFreeMath";
import { fetchEmbedPage, storePauseMs, storeUrl } from "./radarStoreMath";
import { linkCandidate } from "./radarFiche";
import { REJECTED_KEEP_MS, accountProof, linkOfAccount, staleLink } from "./radarVetMath";
import { openReadWindow } from "./radarReadWindow";
import { fromStoredCursor } from "./radarCursorMath";
import { MARKET_CURRENCY } from "./radarMarketMath";
import {
  APP_RULES_MAX,
  activeApps,
  appLite,
  appLiteValidator,
  appRef,
  attachAccount,
  curveInLane,
  ensureSettings,
  ensureSeedApps,
  maybeLsAlert,
  moveAccount,
  refreshAppNet,
  noteCandidates,
  signalInput,
  todayCredits,
  trackedCounts,
  writeSignal,
  type AppLite,
  type JobState,
  type RunResult,
  type TrackedCounter,
} from "./radarSignals";
import { scKeyPresent, scNetworkPage, scProfileVideosPage } from "./scrapeCreatorsApi";
import {
  USAGE_FLUSH_UNITS,
  canCall,
  deadlineAfter,
  jobBudget,
  fallbackClaimer,
  litescrapeJobs,
  lsDayCapUsd,
  lsPassLimit,
  makeLsLane,
  makeRouter,
  passGate,
  passLimit,
  passProvider,
  posteProvider,
  reserveFor,
  spendUnits,
  tikhubJobs,
  usageWriter,
  type PassGate,
  type Routed,
  type Spend,
} from "./radarProviders";
import { TH_ROUTES, hashtagKey, thHashtagId, thHashtagPage, thKeywordPage, thProfilePage } from "./tikhubApi";
import { lsProfilePage, lsRelocate, lsVideoRegion } from "./litescrapeApi";
import { mirrorReady, rulesFromMirror } from "./radarAppRules";

const DAY = 86_400_000;
/** La tâche réseau tourne 4 fois par jour, celle des comptes 24 fois. */
// Un passage par heure (toutes les 6 heures jusqu'au 13/11/2026), et chacun peut prendre ce qui reste du jour :
// une recherche complète coupée au milieu faute de part reprendrait du début au passage suivant.
const NETWORK_RUNS_PER_DAY = 1;
/** Durée au plus d'un passage de recherche des réseaux (une tâche est coupée à 10 minutes). */
const NETWORK_MAX_MS = 8 * 60_000;
const ACCOUNT_RUNS_PER_DAY = 24;
/** Relevés menés de front, et durée au plus d'un passage (une tâche est coupée à 10 minutes). */
export const ACCOUNT_READ_POOL = 8;
const ACCOUNT_READ_MAX_MS = PASS_MAX_MS;
/** Apps dont le résumé de réseau est refait par appel (chaque heure, de proche en proche). */
const APP_NET_BATCH = 15;

const videoUrl = (handle: string, videoId: string) => `https://www.tiktok.com/@${handle}/video/${videoId}`;

// ─── Lectures des tâches (types de retour DÉCLARÉS, cf radarSignals) ─────────

/**
 * `never` : jamais cherchée — elle passe par le rattrapage (radarSignalsMath.catchUpAllowance). `rule` et `tagCounts` :
 * le tri de ses hashtags avant la recherche payante (radarNetworkMath.checkHashtag).
 */
type DueApp = { id: Id<"radarApps">; name: string; searches: string[]; rival: boolean; deep: boolean; never: boolean; rule: AppRule; tagCounts: TagCount[] };
const dueApp = (a: Doc<"radarApps">): DueApp => ({
  id: a._id,
  name: a.name,
  searches: a.searches,
  rival: a.rivalOf.length > 0,
  deep: needsDeepSearch(a),
  never: a.networkSearchedAt === undefined,
  rule: { strong: a.strong, weak: a.weak, context: a.context, ...(a.not ? { not: a.not } : {}) },
  tagCounts: a.tagCounts ?? [],
});
/**
 * `located` : on connaît déjà le pays d'où le compte publie (`country`, l'indice de langue des relevés Litescrape, cf
 * radarFreeMath.webItemVideo). `first` : il n'a encore jamais été relevé.
 */
/**
 * Un compte dû : `dueAt` (son `nextReadAt`) et `lastPostAt` disent à la voie gratuite s'il peut attendre
 * (radarFreeMath.overflowToPay) ; `freeMissAt`, le passage où son relevé gratuit a échoué sans repli payant (holdMisses).
 * `newest` : sa vidéo la plus récente pour le contrôle de la liste, posée sur le compte par ses relevés (radarTracked.newest,
 * levier L4) ; absente tant qu'il n'a pas été relevé depuis : `freeNewest` la relit alors.
 */
type DueAccount = { id: Id<"radarTracked">; handle: string; located: boolean; country?: string; first: boolean; dueAt: number; lastPostAt?: number; freeMissAt?: number; newest?: NewestKnown | null };

export const dueApps = internalQuery({
  args: { now: v.number() },
  handler: async (ctx, { now }): Promise<DueApp[]> => {
    const apps = await ctx.db.query("radarApps").withIndex("by_status", (q) => q.eq("status", "active")).collect();
    return apps
      .filter((a) => a.networkSearchedAt === undefined || now - a.networkSearchedAt >= networkRefreshMs(a.rivalOf.length > 0))
      // Une recherche demandée à l'écran tourne déjà : la tâche ne la double pas.
      .filter((a) => networkSearchPhase(a.networkSearch, now) !== "running")
      .sort((x, y) => networkQueueOrder({ ...x, rival: x.rivalOf.length > 0 }, { ...y, rival: y.rivalOf.length > 0 }))
      .map(dueApp);
  },
});

/** L'app dont la recherche a été demandée à l'écran : `null` si elle n'existe plus, `paused` si elle a été mise en pause entre-temps. */
export const appToSearch = internalQuery({
  args: { appId: v.id("radarApps") },
  handler: async (ctx, { appId }): Promise<DueApp | "paused" | null> => {
    const a = await ctx.db.get(appId);
    if (!a) return null;
    if (a.status !== "active") return "paused";
    return dueApp(a);
  },
});

/**
 * Un hashtag sans nom exact chez TikHub (tikhubApi.thHashtagId) est recherché de nouveau au bout de 7 jours : un
 * hashtag naît quand une première vidéo le porte, et ce refus ne coûte qu'un appel par semaine.
 */
export const HASHTAG_MISS_KEEP_MS = 7 * DAY;

/** L'identifiant TikHub gardé d'un hashtag (`tag` : tikhubApi.hashtagKey) : `null` jamais cherché. */
export const hashtagIdOf = internalQuery({
  args: { tag: v.string() },
  handler: async (ctx, { tag }): Promise<{ cid: string | null; at: number } | null> => {
    const r = await ctx.db.query("radarHashtagIds").withIndex("by_tag", (q) => q.eq("tag", tag)).first();
    return r ? { cid: r.cid ?? null, at: r.at } : null;
  },
});

/** Range l'identifiant d'un hashtag (ou son absence, sans `cid`). */
export const saveHashtagId = internalMutation({
  args: { tag: v.string(), cid: v.optional(v.string()), name: v.optional(v.string()), now: v.number() },
  handler: async (ctx, { tag, cid, name, now }): Promise<void> => {
    const r = await ctx.db.query("radarHashtagIds").withIndex("by_tag", (q) => q.eq("tag", tag)).first();
    const doc = { tag, at: now, ...(cid ? { cid } : {}), ...(name ? { name } : {}) };
    if (r) await ctx.db.replace(r._id, doc);
    else await ctx.db.insert("radarHashtagIds", doc);
  },
});

/** Ce qu'on a déjà de ces vidéos (texte à l'écran, son), pour le relevé gratuit (radarFreeMath.freeRead). */
async function freeKnownCore(ctx: QueryCtx, accountId: Id<"radarTracked">, videoIds: readonly string[]): Promise<KnownVideo[]> {
  const out: KnownVideo[] = [];
  for (const videoId of videoIds.slice(0, 40)) {
    const k = await ctx.db.query("radarTrackedVideos").withIndex("by_video", (q) => q.eq("videoId", videoId)).first();
    // Une vidéo n'est « connue » que rangée sous CE compte.
    if (k && k.accountId === accountId) {
      out.push({
        videoId,
        publishedAt: k.publishedAt,
        ...(k.hook ? { hook: k.hook } : {}),
        ...(k.musicId ? { musicId: k.musicId } : {}),
        ...(k.musicTitle ? { musicTitle: k.musicTitle } : {}),
        ...(k.region ? { region: k.region } : {}),
      });
    }
  }
  return out;
}

export const freeKnown = internalQuery({
  args: { accountId: v.id("radarTracked"), videoIds: v.array(v.string()) },
  handler: (ctx, { accountId, videoIds }): Promise<KnownVideo[]> => freeKnownCore(ctx, accountId, videoIds),
});

/**
 * La vidéo TikTok la plus récente qu'on a de ce compte, pour contrôler que la liste de son profil va jusqu'à elle
 * (radarFreeMath.listGap). `null` quand on n'en a aucune, ou quand c'est celle qu'un relevé payant n'a déjà pas
 * retrouvée, ou que sa page dit supprimée (`gapChecked`) — sinon chaque relevé du compte repartirait en payant.
 */
async function freeNewestCore(ctx: QueryCtx, accountId: Id<"radarTracked">): Promise<NewestKnown | null> {
  const acc = await ctx.db.get(accountId);
  const rows = await ctx.db
    .query("radarTrackedVideos")
    .withIndex("by_account_published", (q) => q.eq("accountId", accountId))
    .order("desc")
    .take(NEWEST_SCAN);
  return unlessGapChecked(newestOf(rows), acc?.gapChecked);
}

/** Les dernières vidéos rangées d'un compte où chercher sa plus récente vidéo TikTok (ses Reels y comptent). */
const NEWEST_SCAN = 6;

/**
 * Sa vidéo TikTok la plus récente parmi ses NEWEST_SCAN dernières vidéos rangées (`latest` : ses vidéos, des plus
 * récentes aux plus anciennes, au moins NEWEST_SCAN si elles existent) ; `null` : aucune. Posée sur le compte par chaque
 * relevé (radarTracked.newest, levier L4, 14/12/2026) : seuls les relevés (TikTok, Instagram) rangent ses vidéos, et la
 * purge garde ses MEDIAN_WINDOW dernières.
 */
export function newestOf(latest: readonly { videoId: string; publishedAt: number; platform?: string }[]): NewestKnown | null {
  const top = latest.slice(0, NEWEST_SCAN).find((r) => !r.platform);
  return top ? { videoId: top.videoId, publishedAt: top.publishedAt } : null;
}

/** Celle qu'un relevé payant n'a déjà pas retrouvée, ou que sa page dit supprimée (`gapChecked`), ne compte plus. */
const unlessGapChecked = (n: NewestKnown | null, gapChecked: string | undefined): NewestKnown | null => (n && n.videoId !== gapChecked ? n : null);

export const freeNewest = internalQuery({
  args: { accountId: v.id("radarTracked") },
  handler: (ctx, { accountId }): Promise<NewestKnown | null> => freeNewestCore(ctx, accountId),
});

/**
 * Le relevé payant d'un trou n'a pas retrouvé cette vidéo (supprimée, rendue privée), ou sa page publique le dit
 * (radarFreeMath.gapGone) : elle ne déclenche plus de trou.
 */
export const markGapChecked = internalMutation({
  args: { accountId: v.id("radarTracked"), videoId: v.string() },
  handler: async (ctx, { accountId, videoId }) => {
    await ctx.db.patch(accountId, { gapChecked: videoId });
    return null;
  },
});

/** Ce qu'un passage a relevé gratuitement, et ce qu'il a dû relever en payant. */
export const noteFreeRun = internalMutation({
  // waiting : les comptes que la voie n'a pas eu le temps de prendre et qui attendent le passage suivant.
  // why : les comptes ratés, par raison (radarFreeMath.missCounts).
  args: {
    ok: v.number(),
    fallback: v.number(),
    why: v.optional(v.record(v.string(), v.number())),
    stopped: v.union(v.string(), v.null()),
    waiting: v.optional(v.number()),
    now: v.number(),
  },
  handler: async (ctx, { ok, fallback, why, stopped, waiting, now }) => {
    const s = await ensureSettings(ctx);
    await ctx.db.patch(s._id, {
      freeReads: (s.freeReads ?? 0) + ok,
      freeFallbacks: (s.freeFallbacks ?? 0) + fallback,
      lastFreeAt: now,
      lastFreeOk: ok,
      lastFreeFallback: fallback,
      lastFreeWhy: why ?? {},
      lastFreeStop: stopped ?? undefined,
      lastFreeWaiting: waiting ?? 0,
    });
    return null;
  },
});

/**
 * Ce qu'un relevé de compte lit d'une app (`applyAccountRead`) : ses motifs (radarNetworkMath.AppRule), son nom, ses
 * projets concurrents (radarSignals.appLiteValidator). Lus UNE fois par passage de relevés (`appRules`) et passés à
 * chaque relevé : jusqu'au 20/11/2026, chaque relevé relisait toute la table radarApps (2 187 apps, 1,84 Mo ; ~6 700
 * relevés par jour, 11,4 Go lus), la première ligne de la facture Convex. Les motifs seuls pèsent 0,38 Mo, et un
 * argument ne se lit pas en base. La découverte fait de même depuis le 20/11/2026 (apps actives, `active`).
 *
 * Les motifs de toutes les apps, dans l'ordre de création (la première citée l'emporte, cf radarNetworkMath.findApp).
 */
export const appRules = internalQuery({
  // `active` : les apps actives seules, dans le même ordre (celles que la découverte cite, cf radarSignals.activeApps).
  args: { active: v.optional(v.boolean()) },
  handler: async (ctx, { active }): Promise<AppLite[]> => {
    // Lus dans le miroir des motifs (radarAppRules, 14/12/2026) dès qu'il est complet : 0,2 Ko par app au lieu de ~1 Ko.
    if (await mirrorReady(ctx.db)) return rulesFromMirror(ctx, active);
    return (active ? await activeApps(ctx) : await ctx.db.query("radarApps").collect()).map(appLite);
  },
});

/** Comptes dus lus en plus de la part du passage : ceux d'une app en pause sont sautés sans prendre de place. */
const DUE_SLACK = 200;
/** Un compte d'une app en pause est revu chaque jour : il repart dans la journée si son app reprend. */
const PARKED_RECHECK_MS = DAY;

/**
 * Les comptes dus. Un compte actif sous une app mise en pause n'est plus montré nulle part (Swarm, écrans) : il n'est
 * pas relevé, et il est rendu à part (`parked`) pour que son prochain relevé soit repoussé — sinon, son `nextReadAt`
 * ne bougeant plus, il resterait en tête de la file et 800 comptes d'apps en pause bloqueraient tous les relevés.
 */
export const dueAccounts = internalQuery({
  // `active` : les apps actives, lues par le passage avec leurs motifs (`appRules`) ; sinon relues ici.
  args: { now: v.number(), limit: v.number(), active: v.optional(v.array(v.id("radarApps"))) },
  handler: async (ctx, { now, limit, active: activeIds }): Promise<{ due: DueAccount[]; parked: Id<"radarTracked">[] }> => {
    if (limit <= 0) return { due: [], parked: [] };
    const rows = await ctx.db
      .query("radarTracked")
      .withIndex("by_due", (q) => q.eq("status", "active").lte("nextReadAt", now))
      .take(limit + DUE_SLACK);
    const active = new Set(activeIds ?? (await ctx.db.query("radarApps").withIndex("by_status", (q) => q.eq("status", "active")).collect()).map((a) => a._id));
    return {
      due: rows
        .filter((r) => active.has(r.appId))
        .slice(0, limit)
        .map((r) => ({
          id: r._id,
          handle: r.handle,
          located: r.country !== undefined,
          ...(r.country !== undefined ? { country: r.country } : {}),
          first: r.readAt === undefined,
          dueAt: r.nextReadAt,
          ...(r.lastPostAt !== undefined ? { lastPostAt: r.lastPostAt } : {}),
          ...(r.freeMissAt !== undefined ? { freeMissAt: r.freeMissAt } : {}),
          ...(r.newest !== undefined ? { newest: unlessGapChecked(r.newest, r.gapChecked) } : {}),
        })),
      parked: rows.filter((r) => !active.has(r.appId)).map((r) => r._id),
    };
  },
});

/** Au palier « survie », le premier relevé d'un nouveau compte attend une heure, puis est revu. */
const FIRST_READ_WAIT_MS = 60 * 60_000;

/**
 * Repousse le relevé de ces comptes jusqu'à `until` : premiers relevés au palier « survie », ratés qui attendent la
 * sonde sous la réserve (radarFreeMath.reserveMisses).
 */
export const deferAccounts = internalMutation({
  args: { ids: v.array(v.id("radarTracked")), until: v.number() },
  handler: async (ctx, { ids, until }) => {
    for (const id of ids) await ctx.db.patch(id, { nextReadAt: until });
    return null;
  },
});

/** Retient le premier échec gratuit de ces comptes (radarFreeMath.holdMisses) : ils restent dus, relus au passage suivant. */
export const holdFreeMisses = internalMutation({
  args: { ids: v.array(v.id("radarTracked")), at: v.number() },
  handler: async (ctx, { ids, at }) => {
    for (const id of ids) await ctx.db.patch(id, { freeMissAt: at });
    return null;
  },
});

/** Repousse d'un jour le relevé des comptes d'une app en pause (cf `dueAccounts`). */
export const parkAccounts = internalMutation({
  args: { ids: v.array(v.id("radarTracked")), now: v.number() },
  handler: async (ctx, { ids, now }): Promise<void> => {
    for (const id of ids) await ctx.db.patch(id, { nextReadAt: now + PARKED_RECHECK_MS });
  },
});

/** Le compte actif relevé il y a le plus longtemps : la sonde du solde quand aucun compte n'est dû. */
export const probeAccount = internalQuery({
  args: {},
  handler: async (ctx): Promise<DueAccount | null> => {
    const r = await ctx.db.query("radarTracked").withIndex("by_due", (q) => q.eq("status", "active")).first();
    return r ? { id: r._id, handle: r.handle, located: r.country !== undefined, first: r.readAt === undefined, dueAt: r.nextReadAt } : null;
  },
});

/**
 * Le verrou des relevés de comptes : un seul passage à la fois. Le 13/11/2026, le cron de l'heure, le filtre
 * d'entrée (toutes les 5 min), le suivi d'office (10 min) et les recherches à la demande lançaient chacun le leur :
 * 1 051 comptes relus deux fois à quelques minutes d'écart, ~1 000 crédits. Un passage demandé pendant qu'un autre
 * tourne est noté (`accountsRerun`) et repart dès que le premier a fini.
 */
export const claimAccountsLease = internalMutation({
  args: { now: v.number(), until: v.number() },
  handler: async (ctx, { now, until }): Promise<boolean> => {
    const s = await ensureSettings(ctx);
    if (s.accountsLeaseUntil !== undefined && s.accountsLeaseUntil > now) {
      if (!s.accountsRerun) await ctx.db.patch(s._id, { accountsRerun: true });
      return false;
    }
    await ctx.db.patch(s._id, { accountsLeaseUntil: until, accountsRerun: false });
    return true;
  },
});

/** Rend le verrou ; vrai si un passage a été demandé entre-temps (il faut le relancer). */
export const releaseAccountsLease = internalMutation({
  args: { until: v.number() },
  handler: async (ctx, { until }): Promise<boolean> => {
    const s = await ensureSettings(ctx);
    if (s.accountsLeaseUntil !== until) return false;
    await ctx.db.patch(s._id, { accountsLeaseUntil: undefined, accountsRerun: false });
    return s.accountsRerun === true;
  },
});

// ─── Écritures des tâches ────────────────────────────────────────────────────

/**
 * Refait le résumé du réseau de chaque app (comptes actifs, publications de la semaine, meilleure vidéo), quinze
 * apps par appel puis la suite : lire tous les comptes d'un coup ne tient plus avec 15 000 comptes.
 */
export const refreshAppNets = internalMutation({
  args: { after: v.optional(v.number()) },
  handler: async (ctx, { after }): Promise<number> => {
    const now = Date.now();
    const apps = await ctx.db
      .query("radarApps")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", after ?? 0))
      .take(APP_NET_BATCH);
    for (const a of apps) await refreshAppNet(ctx, a._id, now);
    if (apps.length === APP_NET_BATCH) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.refreshAppNets, { after: apps[apps.length - 1]._creationTime });
    return apps.length;
  },
});

/**
 * Les apps de départ suivent le code (radarSignals.ensureSeedApps, idempotent) : une fois par heure suffit (24/11/2026).
 * Le passage de relevés (toutes les 10 min) et la recherche de réseau l'appelaient à chaque fois : ~0,85 Mo lus par
 * appel (les compteurs de toutes les apps, quand un compte de départ attend une place), ~190 appels par jour. `force` :
 * tout de suite (lancement à la main, après un changement de la liste de départ).
 */
const SEED_EVERY_MS = 60 * 60_000;
export const seedApps = internalMutation({
  args: { force: v.optional(v.boolean()) },
  handler: async (ctx, { force }): Promise<number> => {
    const s = await ensureSettings(ctx);
    const now = Date.now();
    if (!force && s.seedsAt !== undefined && now - s.seedsAt < SEED_EVERY_MS) return 0;
    await ctx.db.patch(s._id, { seedsAt: now });
    return ensureSeedApps(ctx);
  },
});

/**
 * Une page de recherche du réseau d'une app : chaque vidéo qui cite l'app
 * rattache son auteur au réseau, et entre dans Signaux si elle sort du lot.
 */
export const attachFromSearch = internalMutation({
  // `fansUnknown` : les vidéos (identifiants) dont les abonnés de l'auteur ne sont pas mesurés (mot-clé chez TikHub).
  // `keepText` : vidéos lues sur leur page publique (tri des hashtags) — un signal déjà rangé garde son texte à l'écran et son son.
  args: {
    appId: v.id("radarApps"),
    videos: v.array(signalInput),
    foundBy: v.string(),
    now: v.number(),
    step: v.optional(v.number()),
    fansUnknown: v.optional(v.array(v.string())),
    keepText: v.optional(v.boolean()),
    // Le résumé du réseau de l'app est refait une fois, à la fin de sa recherche (finishNetworkSearch `refreshNet`), et
    // non après chaque page qui rattache un compte : il relit tous ses comptes (24 en moyenne, 361 au plus le 14/12).
    netAtEnd: v.optional(v.boolean()),
  },
  handler: (ctx, args): Promise<{ attached: number; signals: number; updated: number }> => attachFromSearchCore(ctx, args),
});

/** `signals` : signaux neufs ; `updated` : signaux déjà rangés mis à jour (la mesure des règles du tri des hashtags). */
async function attachFromSearchCore(
  ctx: MutationCtx,
  {
    appId,
    videos,
    foundBy,
    now,
    step,
    fansUnknown,
    keepText,
    netAtEnd,
  }: { appId: Id<"radarApps">; videos: Infer<typeof signalInput>[]; foundBy: string; now: number; step?: number; fansUnknown?: string[]; keepText?: boolean; netAtEnd?: boolean },
): Promise<{ attached: number; signals: number; updated: number }> {
  const app = await ctx.db.get(appId);
  if (!app) return { attached: 0, signals: 0, updated: 0 };
  const counter: TrackedCounter = {};
  let attached = 0;
  let signals = 0;
  let updated = 0;
  let refused = 0;
  for (const s of videos) {
    if (!citesApp(s.caption, s.authorHandle, app)) continue;
    // La langue de la vidéo suit : un compte francophone entre même si son app non concurrente a fait le plein.
    const r0 = await attachAccount(ctx, app, s.authorHandle, s.authorFans, "caption", now, counter, s.lang, true);
    if (r0 === "added") attached++;
    else if (r0 === "full") refused++;
    const r = await writeSignal(ctx, s, now, {
      insert: keepSignal(s) && s.publishedAt >= now - RETENTION_DAYS * DAY,
      foundBy,
      app: appRef(app),
      // Abonnés non mesurés : le compte entre (à 0, comme par une page de hashtag), le signal neuf non.
      ...(fansUnknown?.includes(s.videoId) ? { fansUnknown: true } : {}),
      ...(keepText ? { keepText } : {}),
    });
    if (r === "inserted") signals++;
    else if (r === "updated") updated++;
  }
  if (attached && !netAtEnd) await refreshAppNet(ctx, appId, now);
  // La progression que l'écran affiche pendant la recherche.
  const ns = app.networkSearch;
  if (ns && ns.finishedAt === undefined) {
    await ctx.db.patch(appId, {
      networkSearch: { ...ns, step: step ?? ns.step, attached: ns.attached + attached, signals: ns.signals + signals, ...(refused ? { full: (ns.full ?? 0) + refused } : {}) },
    });
  }
  return { attached, signals, updated };
}

/** E2E — ce que la recherche du réseau d'une app semée rattache, pour des vidéos données (légende, langue). */
export const e2eAttachFromSearch = e2eMutation({
  args: { appSlug: v.string(), videos: v.array(v.object({ handle: v.string(), fans: v.number(), caption: v.string(), lang: v.string() })) },
  handler: async (ctx, { appSlug, videos }) => {
    const app = await ctx.db.query("radarApps").withIndex("by_slug", (q) => q.eq("slug", appSlug)).first();
    if (!app) return { attached: 0, signals: 0, updated: 0 };
    const now = Date.now();
    return attachFromSearchCore(ctx, {
      appId: app._id,
      now,
      foundBy: networkFoundBy(app.name, "FR"),
      videos: videos.map((x, i) => ({
        videoId: `${appSlug}v${i}`,
        url: `https://www.tiktok.com/@${x.handle}/video/${appSlug}v${i}`,
        authorId: x.handle,
        authorHandle: x.handle,
        authorFans: x.fans,
        caption: x.caption,
        lang: x.lang,
        publishedAt: now - DAY,
        isAd: false,
        views: 100,
        likes: 5,
        comments: 0,
        shares: 0,
        saves: 0,
      })),
    });
  },
});

/** Début de la recherche du réseau d'une app : `steps` recherches à lire. Une demande faite à l'écran garde son heure. */
export const startNetworkSearch = internalMutation({
  args: { appId: v.id("radarApps"), now: v.number(), steps: v.number() },
  handler: async (ctx, { appId, now, steps }): Promise<void> => {
    const app = await ctx.db.get(appId);
    if (!app) return;
    const prev = app.networkSearch;
    const requestedAt = prev && prev.finishedAt === undefined ? prev.requestedAt : now;
    await ctx.db.patch(appId, { networkSearch: { requestedAt, startedAt: now, step: 0, steps, attached: 0, signals: 0 } });
  },
});

/**
 * Fin de la recherche du réseau d'une app, avec son issue. `searched` : toutes
 * ses recherches ont été lues, elle ne revient qu'à son prochain tour (3 jours
 * pour une concurrente, une semaine sinon) ; sinon elle reprend au passage suivant.
 */
export const finishNetworkSearch = internalMutation({
  args: {
    appId: v.id("radarApps"),
    now: v.number(),
    outcome: networkSearchOutcomeValidator,
    error: v.optional(v.string()),
    searched: v.boolean(),
    deep: v.optional(v.boolean()),
    // Sa recherche a rattaché des comptes (pages passées avec `netAtEnd`) : le résumé de son réseau est refait ici, une fois.
    refreshNet: v.optional(v.boolean()),
    // Ses hashtags payés avec succès : leur compteur lu juste avant, les vidéos rendues (radarNetworkMath.paidTags).
    tags: v.optional(
      v.array(
        v.object({
          tag: v.string(),
          videos: v.optional(v.number()),
          paid: v.number(),
          absent: v.boolean(),
          recheck: v.boolean(),
          same: v.boolean(),
          found: v.boolean(),
          updated: v.boolean(),
          complete: v.boolean(),
          out: v.boolean(),
        }),
      ),
    ),
  },
  handler: async (ctx, { appId, now, outcome, error, searched, deep, refreshNet, tags }): Promise<void> => {
    if (refreshNet) await refreshAppNet(ctx, appId, now);
    const app = await ctx.db.get(appId);
    if (!app) return;
    const p = app.networkSearch ?? { requestedAt: now, step: 0, steps: 0, attached: 0, signals: 0 };
    // Recopié champ à champ : l'erreur d'une recherche d'avant ne survit pas.
    const base = { requestedAt: p.requestedAt, step: p.step, steps: p.steps, attached: p.attached, signals: p.signals, ...(p.full ? { full: p.full } : {}) };
    await ctx.db.patch(appId, {
      networkSearch: { ...base, ...(p.startedAt !== undefined ? { startedAt: p.startedAt } : {}), finishedAt: now, outcome, ...(error ? { error: error.slice(0, 200) } : {}) },
      ...(searched ? { networkSearchedAt: now } : {}),
      // Sa recherche complète est allée au bout : les suivantes seront courtes.
      ...(searched && deep ? { deepSearchedAt: now } : {}),
      ...(tags?.length ? { tagCounts: noteTagCounts(app.tagCounts, tags, app.searches, now) } : {}),
    });
  },
});

type Member = Doc<"radarFormats">["members"][number];

/** Ce que l'écran lit d'un format : comptes distincts, apps, vues max, dernière publication. */
function summarize(members: Member[]) {
  const sorted = [...members].sort((a, b) => b.views - a.views).slice(0, FORMAT_MAX_MEMBERS);
  return {
    members: sorted,
    accountCount: new Set(sorted.map((m) => m.accountId)).size,
    appIds: Array.from(new Set(sorted.map((m) => m.appId))),
    maxViews: Math.max(0, ...sorted.map((m) => m.views)),
    lastPostAt: Math.max(0, ...sorted.map((m) => m.publishedAt)),
  };
}

/** Deux valeurs pareilles, quel que soit l'ordre des clés de leurs objets (un document relu peut les ranger autrement). */
function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => sameValue(x, b[i]));
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
  const ka = Object.keys(a).filter((k) => (a as Record<string, unknown>)[k] !== undefined);
  const kb = Object.keys(b).filter((k) => (b as Record<string, unknown>)[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => sameValue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/** Le résumé d'un format est-il déjà celui qui est rangé ? (Chaque champ que `summarize` écrit.) */
const sameSummary = (f: Doc<"radarFormats">, sum: ReturnType<typeof summarize>): boolean =>
  sameValue(f.members, sum.members) && f.accountCount === sum.accountCount && sameValue(f.appIds, sum.appIds) && f.maxViews === sum.maxViews && f.lastPostAt === sum.lastPostAt;

/**
 * Range une vidéo dans le format de son hook ou de son son. Un format n'existe
 * qu'à partir de DEUX comptes : tant qu'il n'y en a pas, on cherche si un autre
 * compte suivi a publié le même hook (ou le même son) dans les 14 derniers jours.
 */
export async function shareFormat(ctx: MutationCtx, kind: "hook" | "sound", key: string, label: string, member: Member, now: number) {
  const existing = await ctx.db.query("radarFormats").withIndex("by_key", (q) => q.eq("kind", kind).eq("key", key)).first();
  if (existing) {
    const sum = summarize([...existing.members.filter((m) => m.videoId !== member.videoId), member]);
    // Rien ne change (vues et multiplicateur pareils, ou reprise hors des FORMAT_MAX_MEMBERS plus vues) : le format
    // n'est pas récrit (levier L9a, 14/12/2026). Il l'était à chaque vidéo de chaque relevé (~6 Ko le format plein).
    if (sameSummary(existing, sum)) return;
    await ctx.db.patch(existing._id, sum);
    return;
  }
  const peers =
    kind === "hook"
      ? await ctx.db.query("radarTrackedVideos").withIndex("by_hook", (q) => q.eq("hookKey", key)).take(50)
      : await ctx.db.query("radarTrackedVideos").withIndex("by_music", (q) => q.eq("musicId", key)).take(50);
  const others = peers.filter((p) => p.accountId !== member.accountId && p.publishedAt >= now - FORMAT_WINDOW_MS);
  if (others.length === 0) return;
  const members: Member[] = [member];
  for (const p of others) {
    const a = await ctx.db.get(p.accountId);
    if (!a) continue;
    members.push({
      accountId: p.accountId,
      handle: p.platform === "instagram" ? (a.igHandle ?? a.handle) : a.handle,
      appId: p.appId,
      videoId: p.videoId,
      publishedAt: p.publishedAt,
      views: p.views,
      ...(p.hook ? { hook: p.hook } : {}),
      ...(p.platform ? { platform: p.platform } : {}),
    });
  }
  const sum = summarize(members);
  const id = await ctx.db.insert("radarFormats", { kind, key, label, ...sum, firstSeenAt: now });
}

/**
 * L'adresse de la miniature n'est plus rangée sur une vidéo relevée (levier L1, 14/12/2026) : signée par TikTok, elle
 * était réécrite à chaque relevé (~0,28 Ko, un quart du document) et RIEN ne la lisait — l'export vers Swarm l'omet
 * depuis le 15/11/2026 (swarmExportPage.projectTrackedVideo), la synchro la remet à `null` (radarSync.slimRow), Swarm
 * copie la miniature depuis la page publique de la vidéo. Le signal (radarSignals), lui, garde la sienne. Une vidéo qui en
 * porte encore une la perd à son prochain relevé, dans l'écriture qu'il fait déjà (`clearTrackedCovers` : les autres).
 */
export const dropCover = (known: { coverUrl?: string }) => (known.coverUrl !== undefined ? { coverUrl: undefined } : {});

/**
 * Le relevé d'un compte : ses vidéos sont rangées (avec leur relevé, leur hook,
 * leur son), sa médiane et ses agrégats recalculés, son prochain relevé fixé, ses
 * vidéos qui sortent du lot promues dans Signaux (celles déjà promues restent à
 * jour) ; ses hooks et sons partagés tiennent les formats qui circulent, ce qu'il
 * cite nourrit les apps repérées.
 */
export const applyAccountRead = internalMutation({
  args: {
    accountId: v.id("radarTracked"),
    videos: v.array(signalInput),
    now: v.number(),
    // Relevé gratuit (convex/radarFreeMath) : les vidéos déjà rangées dont seules les vues sont relues, et le
    // profil (abonnés, bio) quand aucune vidéo n'est lue en entier.
    light: v.optional(v.array(v.object({ videoId: v.string(), views: v.number(), coverUrl: v.optional(v.string()) }))),
    profile: v.optional(v.object({ fans: v.number(), bio: v.string() })),
    // Les motifs de toutes les apps, lus une fois par le passage (`appRules`). Absents (relevé isolé, e2e) : relus ici.
    apps: v.optional(v.array(appLiteValidator)),
  },
  handler: async (ctx, { accountId, videos, now, light, profile, apps: passed }): Promise<{ promoted: number }> => {
    const acc = await ctx.db.get(accountId);
    if (!acc) return { promoted: 0 };
    let app = await ctx.db.get(acc.appId);
    // Ses dernières vidéos rangées, lues d'abord et tenues à jour en mémoire (levier A1, convex/radar/radarReadWindow).
    const held = await openReadWindow(ctx, accountId);
    const fresh: typeof videos = [];
    // Les vidéos déjà rangées dans une idée d'accroche (convex/radar/radarIdeas) : leur reprise y est tenue à jour.
    const ideaOf = new Map<string, Id<"radarIdeas">>();
    for (const s of videos) {
      const hk = hookTemplate(s.hook);
      const extra = {
        ...(s.caption ? { caption: cleanText(s.caption, 300) } : {}),
        ...(s.hook ? { hook: s.hook } : {}),
        ...(hk ? { hookKey: hk } : {}),
        ...(s.musicId ? { musicId: s.musicId } : {}),
        ...(s.musicTitle ? { musicTitle: s.musicTitle } : {}),
      };
      const known = await held.find(s.videoId);
      // Le pays de création de la vidéo, tel que TikTok le donne : c'est lui qui situe le compte.
      const region = s.region && /^[A-Za-z]{2}$/.test(s.region.trim()) ? { region: s.region.trim().toUpperCase() } : {};
      if (known) {
        if (known.ideaId) ideaOf.set(s.videoId, known.ideaId);
        const patch = {
          views: Math.max(known.views, s.views),
          snapshots: addSnapshot(known.snapshots, now, s.views),
          lastSeenAt: now,
          ...dropCover(known),
          ...(known.region === undefined ? region : {}),
          // Vidéo relevée avant qu'on lise hook et son, ou avant les gabarits : on complète.
          ...(known.caption === undefined || known.hookKey !== extra.hookKey ? extra : {}),
        };
        await ctx.db.patch(known._id, patch);
        held.patch(known._id, patch);
      } else {
        const doc = {
          accountId,
          appId: acc.appId,
          videoId: s.videoId,
          publishedAt: s.publishedAt,
          views: s.views,
          snapshots: [{ at: now, views: s.views }],
          lastSeenAt: now,
          ...extra,
          ...region,
        };
        held.insert(await ctx.db.insert("radarTrackedVideos", doc), doc);
        fresh.push(s);
        // Son accroche attend d'être rangée dans une idée de son app.
        await queueIdea(ctx, { videoId: s.videoId, appId: acc.appId, publishedAt: s.publishedAt, ...(s.hook ? { hook: s.hook } : {}) }, now);
      }
    }
    // Les vidéos dont seules les vues ont été relues : leur compteur et leur relevé avancent, là où elles sont
    // rangées et dans Signaux si elles y sont. Rien d'autre ne change pour elles.
    for (const l of light ?? []) {
      const known = await held.find(l.videoId);
      if (!known || known.accountId !== accountId) continue;
      // La miniature va au signal seulement (Swarm lit la sienne) ; la vidéo rangée n'en garde plus (cf `dropCover`).
      const cover = l.coverUrl ? { coverUrl: l.coverUrl } : {};
      const patch = { views: Math.max(known.views, l.views), snapshots: addSnapshot(known.snapshots, now, l.views), lastSeenAt: now, ...dropCover(known) };
      await ctx.db.patch(known._id, patch);
      held.patch(known._id, patch);
      const sig = await ctx.db
        .query("radarSignals")
        .withIndex("by_video", (q) => q.eq("platform", "tiktok").eq("videoId", l.videoId))
        .first();
      if (sig) {
        const views = Math.max(sig.views, l.views);
        const sigFans = profile?.fans ?? sig.authorFans;
        await ctx.db.patch(sig._id, { views, authorFans: sigFans, ratio: ratioOf(views, sigFans), snapshots: addSnapshot(sig.snapshots, now, l.views), lastSeenAt: now, ...cover });
      }
    }
    // Ses MEDIAN_WINDOW dernières vidéos après ces écritures, sans les relire (cf radarReadWindow) : les insérées comprises.
    const recent = held.recent();
    const median = medianViews(recent.map((r) => r.views));
    // Le compte va dans le réseau de l'app qu'il cite le plus ; s'il n'en cite
    // aucune (sur ses dernières vidéos lues), il n'est plus relevé.
    const apps: readonly AppLite[] = passed ?? (await ctx.db.query("radarApps").collect()).map(appLite);
    const own = app;
    // Sa bio, lue à ce relevé (sinon celle déjà connue) : si elle nomme son app, le compte reste dans son réseau.
    const bio = videos.find((s) => s.authorBio)?.authorBio ?? (profile?.bio || undefined);
    const verdict = own ? accountVerdict(acc.matchedBy, recent, acc.handle, own, otherActiveApps(apps, own._id), bio ?? acc.bio) : { kind: "keep" as const };
    if (own && verdict.kind === "move") {
      await moveAccount(ctx, acc, own, verdict.to, recent);
      // Relue en entier : la suite écrit sous elle (signaux, alertes).
      app = (await ctx.db.get(verdict.to._id)) ?? app;
    }
    const appId = app?._id ?? acc.appId;
    // Premier relevé d'un compte que rien n'a encore prouvé (sa page publique ne se lisait pas) : il reste s'il
    // pousse l'app — pseudo, bio, ou au moins deux de ses vidéos (convex/radarVetMath).
    const unproven =
      !!own &&
      acc.readAt === undefined &&
      acc.proofAt === undefined &&
      acc.matchedBy === "caption" &&
      verdict.kind === "keep" &&
      accountProof(acc.handle, bio ?? acc.bio, videos.map((s) => `${s.caption} ${s.hook ?? ""}`), own) === null;
    // Un compte en placement payé (jugement de l'IA) cite peu l'app par nature : il reste relevé, sa vidéo pour
    // l'app compte dans ses vues (définition du fondateur, 14/11/2026). Un compte jamais vu publier, relevé depuis
    // plus de 3 jours, n'a rien à montrer : en pause (lot 4 du dig, A6).
    const empty = isEmptyAccount(acc, recent.length, fresh.length, now);
    // Relié par ses seules vidéos, et elles ne nomment plus son app depuis 42 jours (radarVetMath.staleLink) : Kopycat ne
    // le montre plus (#37) ; il n'est plus relevé non plus (« arrêt complet », 24/11/2026).
    const stale = !!own && verdict.kind === "keep" && staleLink({ ...acc, bio: bio ?? acc.bio }, own, recent, now);
    const offTopic = (((verdict.kind === "offTopic" || unproven || stale) && !acc.placement) || empty) && !acc.keptByHand;
    const fans = videos[0]?.authorFans ?? profile?.fans ?? acc.fans;
    // Son Instagram, s'il le donne : relevé à son tour (convex/radarSources).
    const ig = acc.igHandle ? null : igHandleFromBio(bio);
    // Sa langue : celle déclarée à la main, sinon la plus fréquente de ses légendes ; et quand TikTok n'en donne
    // aucune (des légendes faites de hashtags), celle du texte à l'écran de ses vidéos (convex/radarTextLang).
    const lang =
      accountLang(acc.handle, videos.map((s) => s.lang), LANG_BY_HAND) ??
      screenLang(recent.map((r) => r.hook), videos.map((s) => s.region));
    // Son pays : celui que TikTok donne le plus souvent à ses dernières vidéos (la langue ne le dit pas).
    const country = accountCountry(recent.map((r) => r.region), acc.country);
    const lastPostAt = Math.max(acc.lastPostAt ?? 0, recent[0]?.publishedAt ?? 0) || undefined;
    const week = recent.filter((r) => now - r.publishedAt <= 7 * DAY);
    let best: Doc<"radarTracked">["best7d"];
    for (const r of week) {
      const m = multiplierOf(r.views, median) ?? ratioOf(r.views, fans);
      if (!best || m > best.multiplier) {
        best = { videoId: r.videoId, url: videoUrl(acc.handle, r.videoId), views: r.views, multiplier: m, publishedAt: r.publishedAt, ...(r.hook ? { hook: r.hook } : {}) };
      }
    }
    await ctx.db.patch(accountId, {
      fans,
      ...(bio ? { bio } : {}),
      ...(ig ? { igHandle: ig, igNextReadAt: now, igReadErrors: 0 } : {}),
      ...(lang ? { lang } : {}),
      ...(country ? { country } : {}),
      medianViews: median,
      videosSeen: acc.videosSeen + fresh.length,
      lastPostAt,
      readAt: now,
      // Relevé (gratuit ou payant) : l'échec gratuit qu'il portait n'est plus (radarFreeMath.holdMisses).
      freeMissAt: undefined,
      // Calé sur sa dernière publication + 18 h (second regard sur une vidéo neuve), sinon à son rythme.
      nextReadAt: nextReadAtFor(lastPostAt, now, recent.filter((r) => !r.platform && now - r.publishedAt < FRESH_VIDEO_MS).at(-1)?.publishedAt),
      readErrors: 0,
      posts7d: week.length,
      best7d: best,
      // Sa vidéo la plus récente, pour le contrôle de la liste au prochain relevé gratuit (`newestOf`, levier L4).
      newest: newestOf(recent),
      // Ce que ses vidéos disent de son lien à son app (son app d'après ce relevé), pour l'export (radarVetMath.linkFacts),
      // avec les relevés du compte tels que ce patch les laisse.
      videoLink: linkOfAccount(app, recent, { readAt: now, igReadAt: acc.igReadAt }),
      ...(offTopic ? { status: "paused" as const, pausedReason: "offTopic" as const } : acc.proofAt === undefined && acc.readAt === undefined ? { proofAt: now } : {}),
    });
    if (own && (offTopic || verdict.kind === "move")) {
      await refreshAppNet(ctx, own._id, now);
      if (verdict.kind === "move") await refreshAppNet(ctx, verdict.to._id, now);
    }

    for (const s of videos) {
      if (s.publishedAt < now - FORMAT_WINDOW_MS) continue;
      const multiplier = multiplierOf(s.views, median);
      const member: Member = {
        accountId,
        handle: acc.handle,
        appId,
        videoId: s.videoId,
        publishedAt: s.publishedAt,
        views: s.views,
        ...(multiplier !== undefined ? { multiplier } : {}),
        ...(s.hook ? { hook: s.hook } : {}),
      };
      const hk = hookTemplate(s.hook);
      if (hk && s.hook) await shareFormat(ctx, "hook", hk, s.hook, member, now);
      if (s.musicId && s.musicTitle) await shareFormat(ctx, "sound", s.musicId, s.musicTitle, member, now);
      const idea = ideaOf.get(s.videoId);
      if (idea) await refreshIdeaMember(ctx, idea, member, now);
    }

    for (const s of fresh) await noteCandidates(ctx, { ...s, authorBio: undefined }, now, apps, appId);
    if (bio && bio !== acc.bio && videos[0]) await noteCandidates(ctx, { ...videos[0], caption: "", mentions: undefined, authorBio: bio }, now, apps, appId);

    let promoted = 0;
    for (const s of videos) {
      const multiplier = multiplierOf(s.views, median);
      const promote = shouldPromote(s.views, multiplier, ratioOf(s.views, s.authorFans)) && s.publishedAt >= now - RETENTION_DAYS * DAY;
      const r = await writeSignal(ctx, s, now, {
        insert: promote,
        foundBy: "compte suivi",
        ...(app ? { app: appRef(app) } : {}),
        trackedAccountId: accountId,
        ...(multiplier !== undefined ? { multiplier } : {}),
      });
      if (r === "inserted") promoted++;
    }
    return { promoted };
  },
});

/** Les autres apps suivies (actives) : celles qu'un compte ou une vidéo peut citer à la place de la sienne. */
const otherActiveApps = <T extends { _id: Id<"radarApps">; status: "active" | "paused" }>(apps: readonly T[], own: Id<"radarApps">) =>
  apps.filter((a) => a._id !== own && a.status === "active");

/** Comptes en pause relus par passage. */
const REJUDGE_BATCH = 400;

/**
 * Rejuge les comptes mis en pause comme « hors sujet » (aucun crédit : leurs
 * vidéos déjà lues suffisent). Un compte en pause n'est plus relevé, donc plus
 * jamais jugé : quand une app qu'il cite devient suivie (FollowOtter le
 * 09/11/2026), ou que les motifs de la sienne changent, il resterait en pause
 * pour toujours. Il change alors de réseau, ou reprend dans le sien, et son
 * prochain relevé est immédiat.
 */
export const rejudgePaused = internalMutation({
  args: {},
  handler: async (ctx): Promise<{ moved: number; resumed: number }> => {
    // Les apps de départ d'abord : une app ajoutée au code doit exister avant qu'on y range ses comptes.
    await ensureSeedApps(ctx);
    const s = await ensureSettings(ctx);
    // Un curseur illisible (recopié d'un autre déploiement) : le parcours repart du début (cf radarCursorMath).
    const { result: page } = await fromStoredCursor(s.rejudgeCursor ?? null, (c) =>
      ctx.db
        .query("radarTracked")
        .withIndex("by_paused", (q) => q.eq("pausedReason", "offTopic"))
        .paginate({ cursor: c, numItems: REJUDGE_BATCH }),
    );
    const r = await rejudgeAccounts(ctx, page.page);
    // La page suivante au prochain passage ; à la fin, on reprend du début.
    await ctx.db.patch(s._id, { rejudgeCursor: page.isDone ? undefined : page.continueCursor });
    return r;
  },
});

/** Le verdict d'un compte sur ses vidéos RANGÉES, sans le relever : pour le rejuger quand les motifs de son app changent. */
export async function judgeStoredAccount(ctx: QueryCtx, acc: Doc<"radarTracked">, own: Doc<"radarApps">, apps: readonly Doc<"radarApps">[]): Promise<"keep" | "move" | "offTopic"> {
  const recent = await ctx.db
    .query("radarTrackedVideos")
    .withIndex("by_account_published", (q) => q.eq("accountId", acc._id))
    .order("desc")
    .take(MEDIAN_WINDOW);
  return accountVerdict(acc.matchedBy, recent, acc.handle, own, otherActiveApps(apps, own._id), acc.bio).kind;
}

/**
 * Rejuge des comptes en pause « hors sujet » (une page de la tâche, ou tous en e2e). Un compte ne reprend que
 * PROUVÉ, comme à son entrée (convex/radarVetMath.accountProof : pseudo, bio, ou au moins 2 vidéos rangées qui citent
 * son app). Jusqu'au 14/11/2026, UNE vidéo suffisait, même sous une app mise en pause : 597 comptes relançables, aux
 * trois quarts des déchets (mesuré sur l'export du 13/11) — la reprise défaisait le filtre d'entrée. Et la tâche ne
 * relisait que les 400 premiers comptes en pause, toujours les mêmes : les autres n'étaient jamais rejugés.
 */
async function rejudgeAccounts(ctx: MutationCtx, paused: readonly Doc<"radarTracked">[]): Promise<{ moved: number; resumed: number }> {
  const now = Date.now();
  const apps = await ctx.db.query("radarApps").collect();
  const byId = new Map(apps.map((a) => [a._id, a]));
  let moved = 0;
  let resumed = 0;
  const touched = new Set<Id<"radarApps">>();
  for (const t of paused) {
    const own = byId.get(t.appId);
    if (!canRejudge(t, OFF_TOPIC_BY_HAND) || !own) continue;
    const recent = await ctx.db
      .query("radarTrackedVideos")
      .withIndex("by_account_published", (q) => q.eq("accountId", t._id))
      .order("desc")
      .take(MEDIAN_WINDOW);
    const verdict = accountVerdict(t.matchedBy, recent, t.handle, own, otherActiveApps(apps, own._id), t.bio);
    const texts = recent.filter((r) => !r.platform).map((r) => `${r.caption ?? ""} ${r.hook ?? ""}`);
    if (verdict.kind === "move") {
      await moveAccount(ctx, t, own, verdict.to, recent);
      moved++;
    } else if (own.status === "active" && accountProof(t.handle, t.bio, texts, own) !== null && !staleLink(t, own, recent, now)) {
      // Une app en pause (ou fondue dans une autre) ne reprend aucun compte ; ils peuvent seulement aller vers une
      // app suivie qu'ils citent nettement (ci-dessus).
      // Sa bio nomme son app, ou ses vidéos la citent maintenant (ses motifs ont changé). Des vidéos purgées ne
      // suffisent pas à le relancer : il faut la preuve.
      // Une preuve par vidéos PÉRIMÉE ne le relance pas (radarVetMath.staleLink, 24/11/2026) : ses vieilles vidéos qui
      // citent l'app sont toujours rangées, il repartirait en relevé pour être remis en pause au suivant.
      resumed++;
    } else continue;
    await ctx.db.patch(t._id, { status: "active", pausedReason: undefined, nextReadAt: now, readErrors: 0 });
    touched.add(own._id);
    if (verdict.kind === "move") touched.add(verdict.to._id);
  }
  for (const id of touched) await refreshAppNet(ctx, id, now);
  return { moved, resumed };
}

/**
 * e2e : le relevé d'un compte semé, avec les vidéos données ici (ce que TikTok aurait rendu). Rend ce que le
 * relevé a écrit sur le compte, relu en base.
 */
export const e2eApplyAccountRead = e2eMutation({
  args: {
    handle: v.string(),
    videos: v.array(
      v.object({ videoId: v.string(), ageH: v.number(), views: v.number(), caption: v.string(), lang: v.string(), hook: v.optional(v.string()), region: v.optional(v.string()) }),
    ),
  },
  handler: async (ctx, { handle, videos }): Promise<{ lang: string | null; status: "active" | "paused" } | null> => {
    const acc = await ctx.db.query("radarTracked").withIndex("by_handle", (q) => q.eq("platform", "tiktok").eq("handle", handle)).first();
    if (!acc) return null;
    const now = Date.now();
    await ctx.runMutation(internal.radar.radarNetworks.applyAccountRead, {
      accountId: acc._id,
      now,
      videos: videos.map((x) => ({
        videoId: x.videoId,
        url: videoUrl(handle, x.videoId),
        authorId: handle,
        authorHandle: handle,
        authorFans: acc.fans,
        caption: x.caption,
        lang: x.lang,
        ...(x.region ? { region: x.region } : {}),
        publishedAt: now - x.ageH * 3_600_000,
        isAd: false,
        views: x.views,
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        ...(x.hook ? { hook: x.hook } : {}),
      })),
    });
    const after = await ctx.db.get(acc._id);
    return after ? { lang: after.lang ?? null, status: after.status } : null;
  },
});

/**
 * e2e : le relevé GRATUIT d'un compte semé, avec les pages données ici (ce que TikTok aurait servi : une page
 * absente de la liste « n'existe pas », une page `refused` est refusée). Rend comment le compte a été relevé, et
 * ce que le relevé a écrit.
 */
export const e2eFreeAccountRead = e2eMutation({
  args: { handle: v.string(), pages: v.array(v.object({ url: v.string(), html: v.optional(v.string()), refused: v.optional(v.boolean()) })) },
  handler: async (ctx, { handle, pages }) => {
    const acc = await ctx.db.query("radarTracked").withIndex("by_handle", (q) => q.eq("platform", "tiktok").eq("handle", handle)).first();
    if (!acc) return null;
    const now = Date.now();
    const asked: string[] = [];
    const r = await freeRead(
      handle,
      {
        page: async (url): Promise<FreePage> => {
          asked.push(url);
          const p = pages.find((x) => x.url === url);
          if (!p) return { ok: false, kind: "absent" };
          return p.refused ? { ok: false, kind: "suspect" } : { ok: true, text: p.html ?? "" };
        },
        known: (ids) => freeKnownCore(ctx, acc._id, ids),
      },
      now,
      undefined,
      acc.country === undefined,
    );
    if (r.ok) await ctx.runMutation(internal.radar.radarNetworks.applyAccountRead, { accountId: acc._id, videos: r.videos, light: r.light, profile: r.profile, now });
    const after = await ctx.db.get(acc._id);
    return {
      read: r.ok ? ("free" as const) : r.why,
      pages: asked.length,
      detail: r.ok ? r.videos.length : 0,
      light: r.ok ? r.light.length : 0,
      status: after?.status ?? null,
      fans: after?.fans ?? null,
      videosSeen: after?.videosSeen ?? null,
      country: after?.country ?? null,
    };
  },
});

/** e2e : refait tout de suite le résumé du réseau d'une app (la tâche passe toutes les heures). Rend les pays de ses comptes. */
export const e2eRefreshNet = e2eMutation({
  args: { slug: v.string() },
  handler: async (ctx, { slug }): Promise<{ code: string; accounts: number }[] | null> => {
    const app = await ctx.db.query("radarApps").withIndex("by_slug", (q) => q.eq("slug", slug)).first();
    if (!app) return null;
    await refreshAppNet(ctx, app._id, Date.now());
    return (await ctx.db.get(app._id))?.net?.countries ?? [];
  },
});

/** e2e : rejuge tout de suite (la tâche passe toutes les 6 h), sans créer les apps de départ. */
/** e2e : un tour complet du rejugement, tous les comptes en pause d'un coup (sans toucher au curseur de la tâche). */
export const e2eRejudgePaused = e2eMutation({
  args: {},
  handler: async (ctx): Promise<{ moved: number; resumed: number }> =>
    rejudgeAccounts(ctx, await ctx.db.query("radarTracked").withIndex("by_paused", (q) => q.eq("pausedReason", "offTopic")).collect()),
});

type EarlyAlert = { app: string; handle: string; views: number; hours: number; multiplier: number; hook: string | null };

/**
 * Relevé en échec : un jour d'attente ; 3 de suite (compte supprimé, privé, renommé) et le compte passe en pause.
 * L'échec gratuit retenu tombe avec (radarFreeMath.holdMisses) : le relevé d'un jour plus tard n'aura rien évité.
 */
async function readError(ctx: MutationCtx, accountId: Id<"radarTracked">, now: number): Promise<void> {
  const acc = await ctx.db.get(accountId);
  if (!acc) return;
  const errors = acc.readErrors + 1;
  await ctx.db.patch(accountId, { readErrors: errors, nextReadAt: now + DAY, freeMissAt: undefined, ...(errors >= MAX_READ_ERRORS ? { status: "paused" as const } : {}) });
}

export const markReadError = internalMutation({
  args: { accountId: v.id("radarTracked"), now: v.number() },
  handler: async (ctx, { accountId, now }): Promise<void> => readError(ctx, accountId, now),
});

/** Les comptes d'un passage dont le profil n'a rien à lire (radarFreeMath.splitMisses) : une erreur de relevé chacun. */
export const markReadErrors = internalMutation({
  args: { ids: v.array(v.id("radarTracked")), now: v.number() },
  handler: async (ctx, { ids, now }): Promise<void> => {
    for (const id of ids) await readError(ctx, id, now);
  },
});

// ─── Tâches ──────────────────────────────────────────────────────────────────

/**
 * Réseau : les recherches des apps dues, dans la limite du budget. Avec `appId`
 * (bouton « Chercher son réseau », app ajoutée), cette app seule, tout de suite,
 * sur ce qui reste du budget du jour. Chaque app cherchée note sa progression
 * et son issue (radarApps.networkSearch) : l'écran les affiche.
 *
 * Deux fournisseurs depuis le 20/11/2026 (radarProviders.passProvider) : sous `RADAR_TIKHUB=network`, les passes
 * mesurées identiques partent chez TikHub (hashtag sans région, mot-clé FR par pertinence), les autres restent chez
 * ScrapeCreators. Chez TikHub, le mot-clé se pagine par décalage (doublons retirés dans la passe) et le hashtag par son
 * identifiant, cherché une fois puis gardé (radarHashtagIds). Sans réglage, tout est fait comme avant.
 */
export const runNetworkSearch = internalAction({
  // `catchUp` : lancée par le rattrapage en parallèle (catchUpKeeper) ; à sa fin, quelle qu'elle soit, la file est
  // relancée pour remplir la place libérée.
  args: { appId: v.optional(v.id("radarApps")), auto: v.optional(v.boolean()), catchUp: v.optional(v.boolean()) },
  handler: async (ctx, { appId, auto, catchUp }): Promise<RunResult> => {
    try {
      return await networkSearchRun(ctx, appId, auto);
    } finally {
      if (catchUp) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.catchUpKeeper, {});
    }
  },
});

/**
 * Le rattrapage en parallèle (27/11/2026, radarNetworkMath.catchUpPicks) : lance la recherche des apps jamais
 * cherchées qui ont une place, chacune seule, au plus RADAR_CATCHUP_PARALLEL en même temps. Appelé à la fin de chacune
 * de ses recherches et toutes les 5 minutes. Sans le réglage, il ne lit rien. Une app lancée est notée « demandée »
 * dans la même transaction : deux appels qui se suivent ne la lancent pas deux fois. Rien ne part plafond presque plein.
 */
export const catchUpKeeper = internalMutation({
  args: {},
  handler: async (ctx): Promise<{ launched: number; why: CatchUpWhy }> => {
    const parallel = catchUpParallel();
    if (parallel === 0) return { launched: 0, why: "off" };
    const now = Date.now();
    const apps = await ctx.db
      .query("radarApps")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
    const counts = await trackedCounts(ctx);
    const room = Math.min(MAX_TRACKED - counts.total, MAX_OTHER_TOTAL - counts.others);
    const { picks, why } = catchUpPicks(apps, parallel, now, room);
    for (const a of picks) {
      await ctx.db.patch(a._id, { networkSearch: { requestedAt: now, step: 0, steps: a.searches.length, attached: 0, signals: 0 } });
      await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.runNetworkSearch, { appId: a._id, auto: true, catchUp: true });
    }
    return { launched: picks.length, why };
  },
});

async function networkSearchRun(ctx: ActionCtx, appId: Id<"radarApps"> | undefined, auto: boolean | undefined): Promise<RunResult> {
  const now = Date.now();
  if (!scKeyPresent()) {
    if (appId) await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, { appId, now, outcome: "no-key", searched: false });
    return { skipped: "no-key" };
  }
  await ctx.runMutation(internal.radar.radarNetworks.seedApps, {});
  const st: JobState = await ctx.runQuery(internal.radar.radarSignals.jobState, { now });
  const jobs = tikhubJobs();
  // La dépense est écrite après chaque app (cf usageWriter) : un passage qui tombe en route ne la fait plus disparaître.
  const usage = usageWriter(ctx, "network", now);
  // La dernière page part à NETWORK_MAX_MS chez l'un comme chez l'autre fournisseur (radarProviders.deadlineAfter).
  const router = makeRouter({ poste: "network", jobs, st, book: usage.book, start: now, deadlineMs: deadlineAfter(NETWORK_MAX_MS), claimFallback: fallbackClaimer(ctx) });
  const b = await router.open();
  const runs = appId ? 1 : NETWORK_RUNS_PER_DAY;
  // La porte du budget d'une app : sa part du jour, ou (jamais cherchée) le reste du mois — le rattrapage,
  // radarSignalsMath.catchUpAllowance — en unités partagées entre les deux fournisseurs.
  const gateFor = (state: JobState, bs: BudgetState, never: boolean): PassGate => {
    const parts = allowanceParts(state.budget, bs, "network", todayCredits(state, "network"), runs);
    return passGate(never ? { ...parts, units: Math.max(parts.units, monthLeftUnits(state.budget, bs, "network")) } : parts);
  };
  // Ce que le passage peut dépenser au plus, chez l'un ou l'autre fournisseur de ses passes.
  const most = (g: PassGate) => (router.on ? Math.max(g.limit("sc"), g.limit("tikhub")) : g.limit("sc"));
  // Demandée à la main : tout ce qui reste du jour, pas la part d'un passage.
  const left0 = most(gateFor(st, b, false));
  // Le rattrapage des apps jamais cherchées puise dans le reste du mois (radarSignalsMath.catchUpAllowance).
  const catchUp0 = most(passGate({ ...allowanceParts(st.budget, b, "network", 0, 1), units: monthLeftUnits(st.budget, b, "network") }));
  let due: DueApp[];
  if (appId) {
    const one = await ctx.runQuery(internal.radar.radarNetworks.appToSearch, { appId });
    if (one === "paused") await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, { appId, now, outcome: "paused", searched: false });
    due = one && one !== "paused" ? [one] : [];
  } else {
    // Budget du passage déjà à zéro : aucune app touchée (sa dernière issue reste affichée).
    due = left0 > 0 || catchUp0 > 0 ? await ctx.runQuery(internal.radar.radarNetworks.dueApps, { now }) : [];
    // Sans part du jour, seules les apps jamais cherchées passent (rattrapage).
    if (left0 <= 0) due = due.filter((a) => a.never);
    // Rattrapage en parallèle réglé (radarNetworkMath.catchUpParallel) : les apps jamais cherchées sont à lui ; la tâche
    // de l'heure garde la routine, et aucune app n'est cherchée deux fois en même temps.
    if (catchUpParallel() > 0) due = due.filter((a) => !a.never);
  }
  // Palier du solde (radarSignalsMath.creditTier) : les recherches complètes, puis la routine, des apps non
  // concurrentes attendent qu'un pack soit acheté (elles restent dues). Jamais une recherche demandée à l'écran.
  // Chaque fournisseur a son palier : une app est reportée si celui de L'UN des fournisseurs de ses passes la reporte
  // (ses passes de base pour la routine, toutes pour une recherche complète).
  // Une app sans recherche (aucune passe) se juge sur le palier du fournisseur du poste : ScrapeCreators sans bascule,
  // comme main. Corrigé le 20/11/2026 : sans passe, aucun palier ne la reportait — en économie et en survie, elle était
  // enregistrée cherchée (« done », zéro appel) quand main la laisse due.
  const providersOf = (a: DueApp) => new Set(networkPasses(a.searches, a.deep).map((p) => passProvider(p, jobs).provider));
  const defersApp = (a: DueApp) =>
    [...(providersOf(a).size ? providersOf(a) : [posteProvider(jobs, "network")])].some((p) => {
      const d = tierDefers(tierOf(b, p));
      return d.routine || (d.deep && a.deep);
    });
  const deferred = !appId || auto ? due.filter((a) => !a.rival && defersApp(a)) : [];
  if (deferred.length) {
    due = due.filter((a) => !deferred.includes(a));
    if (appId) await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, { appId, now, outcome: "budget", searched: false });
  }
  // ScrapeCreators fermé pour ce passage (palier « reserve », solde, plafond) alors que TikHub est ouvert : une app dont
  // une passe doit partir chez ScrapeCreators ne peut pas être cherchée. Elle reste due SANS être touchée (ni relue,
  // ni réécrite : sa dernière issue reste affichée), sauf celle demandée à l'écran, qui dit pourquoi. Corrigé le
  // 20/11/2026 : la part TikHub rendait toutes les apps dues, et chacune coûtait une lecture de l'état (jobState :
  // radarUsage du mois, réglages) et une réécriture de son document, à chaque passage, pour aucun appel — la file
  // grossissant jusqu'aux ~2 000 apps actives (sous `network`, chaque app a une passe chez ScrapeCreators).
  const needsSc = (a: DueApp) => router.on && providersOf(a).has("sc");
  const scShut = due.filter((a) => needsSc(a) && gateFor(st, b, a.never).limit("sc") === 0);
  // Le pendant pour TikHub : sa part du passage à 0 (palier « reserve », solde à sec, plafond) ET la porte de repli
  // fermée (quota du jour pris, palier de ScrapeCreators) — une app dont une passe doit partir chez TikHub ne peut pas
  // être cherchée ; elle reste due sans être touchée, de même. Corrigé le 20/11/2026 : ses passes chez ScrapeCreators
  // étaient payées avant que sa première passe chez TikHub n'arrête le passage (« budget ») ; une concurrente, jamais
  // reportée et remise en tête, repayait ces pages à chaque passage, et aucune autre app du réseau n'avançait tant que
  // TikHub n'était pas rechargé. Ici, les mots-clés seuls : un hashtag peut être lu chez ScrapeCreators (identifiant
  // introuvable chez TikHub, cf `servedBy`), il est jugé dans la boucle, une fois son identifiant connu.
  const thUnreachable = (g: PassGate) => g.limit("tikhub") === 0 && router.fallbackRoom() === 0;
  const needsTh = (a: DueApp) => router.on && networkPasses(a.searches, a.deep).some((p) => p.kind === "keyword" && passProvider(p, jobs).provider === "tikhub");
  const thShut = due.filter((a) => !scShut.includes(a) && needsTh(a) && thUnreachable(gateFor(st, b, a.never)));
  const shut = [...scShut, ...thShut];
  if (shut.length) {
    due = due.filter((a) => !shut.includes(a));
    if (appId) await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, { appId, now, outcome: "budget", searched: false });
  }
  let lastError: string | undefined;
  let stop = false;
  let attached = 0;
  // La part du passage est recalculée avant chaque app, sur la dépense écrite et le solde relu : plusieurs recherches
  // peuvent tourner en même temps (la tâche de l'heure, celles des apps suivies d'office ou demandées à l'écran), et
  // chacune ne voyait que la part calculée à son départ.
  let gate = gateFor(st, b, due[0]?.never ?? false);
  let timedOut = false;
  // ScrapeCreators s'est fermé en cours de passage (vu à la relecture de la part) : les apps qui en ont besoin ne sont
  // plus touchées (cf `scShut`). De même pour TikHub, porte de repli comprise (cf `thShut`).
  let scClosed = false;
  let thClosed = false;
  // Le tri des hashtags (radarNetworkMath.checkHashtag) : une page publique à la fois, une pause avant chacune. Sa
  // garde l'arrête au temps du passage, au plafond de pages, après des refus ou des « rien » d'affilée : les hashtags
  // suivants paient comme avant.
  let tagGuard = tagGuardStart();
  const tagIo: TagIo = {
    page: async (url) => {
      await new Promise<void>((done) => setTimeout(done, storePauseMs(Math.random())));
      return fetchEmbedPage(url);
    },
    late: () => Date.now() - now > NETWORK_MAX_MS,
  };
  const tagRun = async (tag: string, app: DueApp, passes: number): Promise<TagRun> => {
    const run = tagRunStart(passes);
    if (!tagGuardRead(tagGuard, Date.now() - now, NETWORK_MAX_MS)) return run;
    try {
      // Son compteur, ce qu'a rendu sa dernière recherche payée réussie et quand (« absent » ne saute que si elle était
      // vide, depuis moins de TAG_ABSENT_TRUST_MS).
      const past = app.tagCounts.find((t) => t.tag === tag);
      const noted = tagGuardNote(tagGuard, await checkHashtag(tag, app.rule, { deep: app.deep, last: past?.videos, paid: past?.paid, paidAt: past?.at, now: Date.now() }, tagIo));
      tagGuard = noted.guard;
      run.check = noted.check;
    } catch (e) {
      console.error(`[radar] page du hashtag #${tag} : ${String(e)}`);
    }
    return run;
  };
  try {
    for (const [k, app] of due.entries()) {
      if (scClosed && needsSc(app)) continue;
      // Chaque recherche de l'app passe deux fois : sans région, puis par la France (radarNetworkMath.NETWORK_REGIONS).
      const passes = networkPasses(app.searches, app.deep);
      const routed = passes.map((p) => passProvider(p, jobs));
      // Les identifiants TikHub gardés des hashtags de l'app qui passent chez TikHub (une lecture par hashtag).
      // `null` : TikHub ne rend pas ce nom exact dans son top 10 (gardé 7 jours) ; absent : à chercher.
      const cids = new Map<string, string | null>();
      if (router.on) {
        const asked = new Set<string>();
        for (const [i, p] of passes.entries()) {
          if (p.kind !== "hashtag" || routed[i].provider !== "tikhub") continue;
          const tag = hashtagKey(p.value);
          if (asked.has(tag)) continue;
          asked.add(tag);
          // Une lecture refusée : comme jamais cherché (l'identifiant sera relu chez TikHub, un appel), l'app continue.
          const kept: { cid: string | null; at: number } | null = await ctx.runQuery(internal.radar.radarNetworks.hashtagIdOf, { tag }).catch(() => null);
          if (kept && (kept.cid !== null || Date.now() - kept.at < HASHTAG_MISS_KEEP_MS)) cids.set(tag, kept.cid);
        }
      }
      /**
       * Le fournisseur qui lit une passe. Un hashtag sans nom exact chez TikHub est lu chez ScrapeCreators, comme avant
       * la bascule, sur la part du poste chez lui — ce n'est pas un repli : TikHub n'a pas échoué, et rien ne prouve
       * qu'il n'a pas ce hashtag (seul son top 10 est consulté). Corrigé le 20/11/2026 : cette passe ne passait que par
       * la porte de repli — fermée (quota du jour, palier), elle était vide et l'app enregistrée comme cherchée, sa
       * recherche complète comprise ; ouverte, elle s'arrêtait après une page (15 attendues en recherche complète).
       */
      const servedBy = (i: number): Provider =>
        passes[i].kind === "hashtag" && routed[i].provider === "tikhub" && cids.get(hashtagKey(passes[i].value)) === null ? "sc" : routed[i].provider;
      const scNeeded = router.on && passes.some((_, i) => servedBy(i) === "sc");
      const thNeeded = router.on && passes.some((_, i) => servedBy(i) === "tikhub");
      if ((scClosed && scNeeded) || (thClosed && thNeeded)) continue;
      // TikHub tombé en panne pendant ce passage (les refus de l'app d'avant, une clé refusée, un solde à sec), porte
      // de repli fermée : une app dont une passe doit partir chez lui n'est pas commencée — ses passes chez
      // ScrapeCreators seraient payées pour une recherche qui resterait due. Le passage s'arrête, elle reste due sans
      // être touchée (21/11/2026).
      if (thNeeded && router.down() && router.fallbackRoom() === 0) {
        stop = true;
        break;
      }
      if (k > 0) {
        const fresh: JobState = await ctx.runQuery(internal.radar.radarSignals.jobState, { now: Date.now() });
        gate = gateFor(fresh, jobBudget(fresh, jobs, usage.book, Date.now()), app.never);
      }
      // Une app dont une passe doit partir chez ScrapeCreators, fermé : reportée en entier, rien n'est payé chez TikHub
      // pour une recherche qui serait refaite.
      if (scNeeded && gate.limit("sc") === 0) {
        await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, { appId: app.id, now: Date.now(), outcome: "budget", searched: false, deep: app.deep });
        scClosed = true;
        continue;
      }
      // Une app dont une passe doit partir chez TikHub, fermé, porte de repli fermée (cf `thShut`) : reportée en
      // entier, rien n'est payé chez ScrapeCreators pour une recherche qui serait refaite.
      if (thNeeded && thUnreachable(gate)) {
        await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, { appId: app.id, now: Date.now(), outcome: "budget", searched: false, deep: app.deep });
        thClosed = true;
        continue;
      }
      await ctx.runMutation(internal.radar.radarNetworks.startNetworkSearch, { appId: app.id, now: Date.now(), steps: passes.length });
      let complete = true;
      let noCredits = false;
      let appCalls = 0;
      let appFailures = 0;
      let appError: string | undefined;
      let crashed = false;
      // TikHub en panne pour le passage (coupe-circuit, clé refusée, à sec), une page non servie et sans repli : l'app
      // reste due, son issue est une erreur.
      let providerFailed = false;
      let appAttached = 0;
      // Une passe s'est arrêtée après une page servie EN REPLI alors qu'elle aurait continué (une pagination ne se
      // poursuit pas chez l'autre fournisseur) : la recherche n'est pas complète. Corrigé le 20/11/2026 : elle était
      // quand même enregistrée comme recherche complète (deepSearchedAt), qui ne revenait jamais ; l'app est désormais
      // cherchée comme une routine, et sa recherche complète revient à son prochain tour.
      let truncated = false;
      /**
       * Compte un appel de la recherche de l'app ; rend faux s'il a échoué (et dit pourquoi). Corrigé le 20/11/2026 :
       * tout échec passager laissait l'app due, ses autres passes payées pendant ce temps — un échec qui se reproduit
       * au même endroit faisait repayer toute sa recherche à chaque passage. Désormais, selon `router` et `thFailed` :
       *  - plus le temps ni le budget d'appeler TikHub (repli refusé) : un passage coupé, comme quand la part est
       *    épuisée avant l'appel — ni appel ni erreur comptés, l'app reste due (son issue : « budget ») ;
       *  - TikHub en panne pour le passage : l'app reste due, son issue est une erreur, le passage s'arrête ;
       *  - un refus de TikHub sur l'appel (`thFailed` : il a répondu en échec) : comme une page refusée chez
       *    ScrapeCreators avant la bascule, la passe s'arrête là, les suivantes sont faites et l'app est cherchée — y
       *    compris le refus qui fait sauter le coupe-circuit ;
       *  - une passe que la panne a empêchée de partir APRÈS un refus de TikHub dans cette app (`appThRefused`) :
       *    sautée, ni appel ni erreur comptés ; l'app est cherchée comme une routine (`truncated` : sa recherche
       *    complète revient à son prochain tour).
       * LE COUPE-CIRCUIT NE GARDE DUES QUE LES APPS QU'IL A EMPÊCHÉES DE PARTIR (corrigé le 21/11/2026, comme la courbe,
       * la découverte et les relevés depuis le 20/11) : l'app dont les refus le faisaient sauter finissait en erreur,
       * jamais cherchée (`networkSearchedAt` inchangé), remise en tête par networkQueueOrder au passage suivant — ses
       * pages ScrapeCreators repayées, ses refus déjà conclus perdus avec elle, et aucune autre app du réseau n'avançait
       * tant que la route refusait. Reste due, en erreur, l'app dont aucun appel n'a été refusé par TikHub lui-même
       * (clé refusée, solde à sec : rien n'est dit de ses appels).
       */
      let appThRefused = false;
      // Les passes ainsi sautées (cf ci-dessus) : aucune n'est allée au bout, aucune n'est « payée » (notePaidPass).
      // Corrigé le 21/11/2026 : une passe de hashtag sautée sans appel comptait comme payée au bout ; ses deux passes
      // sautées, le hashtag était enregistré « payé, 0 vidéo » (tagCounts), et la brique #24 le croyait absent.
      let appPrevented = 0;
      const counted = (r: { spend: Spend; creditsRemaining?: number } & ({ ok: true } | { ok: false; error: string; noCredits: boolean; transient: boolean; thFailed: boolean })): boolean => {
        gate.spend(r.spend);
        usage.book.add(r.spend);
        usage.seen(r.creditsRemaining);
        // TikHub n'a pas été appelé (budget, échéance, panne) et le repli est refusé.
        const prevented = !r.ok && r.transient && !r.thFailed;
        if (prevented && !router.down()) {
          timedOut = Date.now() - now > NETWORK_MAX_MS || router.expired();
          stop = true;
          complete = false;
          return false;
        }
        if (prevented && appThRefused) {
          truncated = true;
          appPrevented++;
          return false;
        }
        usage.book.calls++;
        appCalls++;
        if (r.ok) return true;
        usage.book.errors++;
        appFailures++;
        lastError = r.error;
        appError = r.error;
        if (r.thFailed) appThRefused = true;
        if (r.noCredits) {
          stop = true;
          complete = false;
          noCredits = true;
        }
        if (prevented) {
          stop = true;
          complete = false;
          providerFailed = true;
        }
        return false;
      };
      // Le tri des hashtags de l'app (une page publique par hashtag, pour ses deux passes), AVANT le choix du fournisseur.
      const tags = new Map<string, TagRun>();
      try {
        for (const [i, pass] of passes.entries()) {
          const { kind, value, region, sort } = pass;
          // LA PORTE GRATUITE D'ABORD (#24) : un hashtag est lu une fois pour ses deux passes ; absent, ou complet et ses
          // vidéos lues, la passe ne paie pas — ni chez ScrapeCreators, ni chez TikHub (ni son identifiant chez TikHub).
          if (kind === "hashtag" && !tags.has(value)) tags.set(value, await tagRun(value, app, passes.filter((p) => p.kind === kind && p.value === value).length));
          const tag = kind === "hashtag" ? tags.get(value) : undefined;
          const skip = passSkip(pass, tags);
          if (skip) {
            // Une passe évitée, quel que soit le fournisseur qui l'aurait servie (radarUsage.saved.hashtag).
            usage.book.spare("hashtag", 1);
            // Lues sur leur page : un signal déjà rangé garde son texte à l'écran (son ordre diffère du payant, radarFreeMath).
            if (skip.length)
              appAttached += (await ctx.runMutation(internal.radar.radarNetworks.attachFromSearch, { appId: app.id, videos: skip, foundBy: networkFoundBy(app.name, region), now, step: i + 1, keepText: true, netAtEnd: true })).attached;
            continue;
          }
          const failuresBefore = appFailures;
          const preventedBefore = appPrevented;
          // PUIS LE FOURNISSEUR (radarProviders.passProvider).
          const { region: thRegion } = routed[i];
          let provider = servedBy(i);
          const foundBy = networkFoundBy(app.name, region);
          type Page = { videos: SignalInput[]; next: number | undefined; rawCount?: number; fansUnknown?: string[] };
          /** Une page de la passe chez ScrapeCreators, dans la forme d'une page TikHub. */
          const scPage = async (at: number | undefined) => {
            const x = await scNetworkPage(kind, value, at, region ?? undefined, sort);
            return x.ok ? { ...x, value: { videos: x.value.videos, next: x.value.cursor } as Page } : x;
          };
          // L'identifiant TikHub du hashtag : gardé (cf `cids`), sinon cherché (un appel, compté dans la recherche de l'app).
          let cid: string | null = null;
          // Sa lecture n'a pas pu partir ou n'a pas abouti : la première page, déjà rendue par la porte de repli
          // (servie chez ScrapeCreators, ou l'échec à compter).
          let first: Routed<Page> | null = null;
          if (router.on && provider === "tikhub" && kind === "hashtag") {
            const key = hashtagKey(value);
            const known = cids.get(key);
            if (known !== undefined) cid = known;
            else if (Date.now() - now > NETWORK_MAX_MS || router.expired()) {
              timedOut = Date.now() - now > NETWORK_MAX_MS;
              stop = true;
              complete = false;
              break;
            } else if (!gate.take("tikhub")) {
              // La part TikHub du poste est épuisée : la première page passe par la porte de repli, comme toute page
              // destinée à TikHub (canCall) ; refusée, le passage s'arrête et l'app reste due. Corrigé le 20/11/2026 :
              // le passage s'arrêtait sans essayer le repli, à chaque passage tant que TikHub n'était pas rechargé.
              first = await router.fallback(() => scPage(undefined), { firstPage: true, scBudget: () => gate.take("sc") });
              if (!first) {
                stop = true;
                complete = false;
                break;
              }
            } else {
              const t = await router.thOnly((o) => thHashtagId(value, o), TH_ROUTES.hashtagSearch);
              if (t.r?.ok) {
                counted({ ok: true, spend: t.spend });
                const found = t.r.value;
                await ctx.runMutation(internal.radar.radarNetworks.saveHashtagId, { tag: key, ...(found ? { cid: found.cid, name: found.name } : {}), now: Date.now() });
                cid = found?.cid ?? null;
                cids.set(key, cid);
                // Pas de nom exact chez TikHub : la passe est lue chez ScrapeCreators (cf `servedBy`).
                if (cid === null) provider = "sc";
              } else {
                // Refus de TikTok, échec isolé, panne, plus le temps : la première page suit le sort d'un appel aiguillé
                // (chez ScrapeCreators si la porte de repli le permet), et rien n'est gardé — un refus ne dit pas que
                // TikHub n'a pas ce hashtag.
                first = await router.rescue(t, () => scPage(undefined), { firstPage: true, scBudget: () => gate.take("sc") });
              }
            }
          }
          let cursor: number | undefined;
          const seen = new Set<string>();
          // La passe s'est arrêtée après une page servie en repli (cf `truncated`) : elle n'est pas allée au bout.
          let passCut = false;
          // Recherche complète : tant que les pages ramènent de nouveaux comptes ; de routine : 2 ou 3 pages.
          const read = { page: 0, dry: 0 };
          while (nextSearchPage(read, app.deep, app.rival)) {
            const thPass = router.on && provider === "tikhub";
            let r: Routed<Page> | null = first;
            first = null;
            if (!r) {
              const can = canCall(gate, provider, router, read.page === 0);
              if (!can || Date.now() - now > NETWORK_MAX_MS || router.expired()) {
                timedOut = Date.now() - now > NETWORK_MAX_MS || router.expired();
                stop = true;
                complete = false;
                break;
              }
              const at = cursor;
              const asPage = () => scPage(at);
              const opts = { firstPage: read.page === 0, scBudget: () => gate.take("sc"), thBudget: () => gate.take("tikhub") };
              if (!thPass) r = await router.sc(asPage);
              else if (kind === "keyword")
                r = await router.route("tikhub", (o) => thKeywordPage(value, read.page, thRegion ?? "US", o), asPage, { route: TH_ROUTES.search, ...opts });
              else if (cid !== null) {
                const c = cid;
                r = await router.route("tikhub", (o) => thHashtagPage(c, at, thRegion, o), asPage, { route: TH_ROUTES.hashtagVideos, ...opts });
              } else {
                // Sans identifiant, la passe est lue chez ScrapeCreators (`provider`), ou sa seule page est déjà rendue
                // par la porte de repli (`first`) : on n'arrive jamais ici. Une erreur visible plutôt qu'une passe vide.
                throw new Error(`hashtag « ${value} » sans identifiant TikHub`);
              }
            }
            if (!counted(r) || !r.ok) break;
            // Un mot-clé chez TikHub : ses pages se recouvrent, les doublons sont retirés dans la passe.
            const dedupe = r.served === "tikhub" && kind === "keyword";
            const fresh = dedupe ? r.value.videos.filter((x) => !seen.has(x.videoId)) : r.value.videos;
            for (const x of fresh) seen.add(x.videoId);
            const unknown = dedupe ? (r.value.fansUnknown ?? []).filter((id) => fresh.some((x) => x.videoId === id)) : [];
            if (dedupe && fresh.length === 0 && (r.value.rawCount ?? 0) > 0) {
              // Que des doublons : rien à ranger, la page compte sèche.
              read.page++;
              read.dry++;
            } else {
              const found: { attached: number; signals: number; updated: number } = await ctx.runMutation(internal.radar.radarNetworks.attachFromSearch, {
                appId: app.id,
                videos: fresh,
                foundBy,
                now,
                step: i + 1,
                ...(unknown.length ? { fansUnknown: unknown } : {}),
                netAtEnd: true,
              });
              appAttached += found.attached;
              // Ce que la page payée d'un hashtag a rapporté, servie par l'un ou l'autre fournisseur (mesure des règles du tri).
              if (tag) notePaidPage(tag, found, fresh, app.rule);
              read.page++;
              read.dry = found.attached > 0 ? 0 : read.dry + 1;
            }
            cursor = r.value.next;
            if (dedupe ? (r.value.rawCount ?? 0) === 0 || cursor === undefined : cursor === undefined || r.value.videos.length === 0) break;
            // Une première page servie par ScrapeCreators en repli : sa pagination ne se poursuit pas chez TikHub. Elle
            // annonçait une suite (sinon la passe a fini juste au-dessus) et une première page n'épuise jamais une
            // recherche (2 pages au moins) : la recherche n'est pas complète (cf `truncated`).
            if (thPass && r.served === "sc") {
              truncated = true;
              passCut = true;
              break;
            }
          }
          // Une passe payée ne compte que si elle est allée au bout (radarNetworkMath.notePaidPass) : une passe coupée
          // après sa page servie en repli ne l'est pas (son compteur de vidéos rendues serait faux), ni une passe que le
          // coupe-circuit a empêchée de partir (aucun appel : rien n'est mesuré, ce n'est pas un « 0 vidéo »).
          if (tag) notePaidPass(tag, { stopped: stop || passCut || appPrevented > preventedBefore, failed: appFailures > failuresBefore });
          if (stop) break;
        }
      } catch (e) {
        // Une page illisible ne laisse pas l'app « en cours » pour toujours : son issue est notée, la tâche continue.
        crashed = true;
        complete = false;
        usage.book.errors++;
        appError = e instanceof Error ? e.message : String(e);
        lastError = appError;
      }
      // Une app à moitié cherchée (budget du passage épuisé) reprend au suivant ; une app que TikHub n'a pas pu
      // servir aussi, avec son erreur.
      const outcome = crashed || providerFailed ? "error" : networkSearchOutcome({ complete, noCredits, calls: appCalls, failures: appFailures });
      const paid = paidTags(tags);
      await ctx.runMutation(internal.radar.radarNetworks.finishNetworkSearch, {
        appId: app.id,
        now: Date.now(),
        outcome,
        searched: complete,
        deep: app.deep && !truncated,
        ...(appAttached > 0 ? { refreshNet: true } : {}),
        ...(paid.length ? { tags: paid } : {}),
        ...(outcome !== "done" && outcome !== "budget" && appError ? { error: appError } : {}),
      });
      attached += appAttached;
      await usage.flush();
      if (stop) break;
    }
  } finally {
    // Les pages TikTok du tri, une ligne par passage (les passes évitées sont dans radarUsage.saved.hashtag).
    if (tagGuard.tags) console.log(`[radar] tri des hashtags : ${tagGuard.tags} hashtags, ${tagGuard.pages} pages TikTok${tagGuard.stopped ? ` ; arrêté : ${tagGuard.stopped}` : ""}`);
    // Même si le passage tombe (une écriture refusée), ce qu'il a payé est compté.
    await router.close().catch(() => undefined);
    await usage.flush(lastError);
  }
  const { calls, errors } = usage.book;
  // Les comptes trouvés à la demande sont relevés tout de suite, pas à l'heure suivante.
  if (appId && attached) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.runAccountReads, {});
  // Rattrapage : coupé par le temps avec des apps jamais cherchées encore dues, le passage suivant part une minute après
  // (la tâche de l'heure en ferait ~8 par heure ; 171 attendaient).
  if (!appId && networkChainNext({ timedOut, neverLeft: due.some((a) => a.never) })) await ctx.scheduler.runAfter(NETWORK_CHAIN_MS, internal.radar.radarNetworks.runNetworkSearch, {});
  return { calls, credits: usage.book.units(), errors };
}


/** Comptes : les relevés dus, dans la limite du budget. */
export const runAccountReads = internalAction({
  args: {},
  handler: async (ctx): Promise<RunResult> => {
    const now = Date.now();
    if (!scKeyPresent()) return { skipped: "no-key" };
    // Un seul passage à la fois : un passage demandé pendant qu'un autre tourne repart dès qu'il a fini.
    const until = now + ACCOUNT_LEASE_MS;
    if (!(await ctx.runMutation(internal.radar.radarNetworks.claimAccountsLease, { now, until }))) return { skipped: "busy" };
    let rerun = false;
    try {
      const r = await accountReadsPass(ctx, now);
      return r;
    } finally {
      rerun = await ctx.runMutation(internal.radar.radarNetworks.releaseAccountsLease, { until });
      if (rerun) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.runAccountReads, {});
    }
  },
});

/** Un passage de relevé de comptes (sous le verrou de `runAccountReads`). */
async function accountReadsPass(ctx: ActionCtx, now: number): Promise<{ calls: number; credits: number; errors: number }> {
  await ctx.runMutation(internal.radar.radarNetworks.seedApps, {});
  const st: JobState = await ctx.runQuery(internal.radar.radarSignals.jobState, { now });
  // Les relevés payants passent chez TikHub sous RADAR_TIKHUB=tiktok (20/11/2026, radarProviders) ; sans réglage, chez
  // ScrapeCreators comme avant. Le solde TikHub est lu (gratuit) avant le budget. Le dernier relevé payant part à
  // ACCOUNT_READ_MAX_MS chez l'un comme chez l'autre (radarProviders.deadlineAfter) : la minute après la voie gratuite.
  const jobs = tikhubJobs();
  const usage = usageWriter(ctx, "tiktok", now);
  const router = makeRouter({ poste: "tiktok", jobs, st, book: usage.book, start: now, deadlineMs: deadlineAfter(ACCOUNT_READ_MAX_MS), claimFallback: fallbackClaimer(ctx) });
  const b = await router.open();
  const provider = posteProvider(jobs, "tiktok");
  const gate = passGate(allowanceParts(st.budget, b, "tiktok", todayCredits(st, "tiktok"), ACCOUNT_RUNS_PER_DAY));
  // Litescrape DEVANT l'aiguilleur (14/12/2026, radarProviders.litescrapeJobs) : son solde est lu (gratuit), et sa part du
  // passage — le poste ouvert, sa part au passage, le plafond Litescrape du jour, le solde. Sans réglage : 0, aucun appel.
  const ls = makeLsLane({ on: litescrapeJobs().has("tiktok"), book: usage.book, start: now, deadlineMs: deadlineAfter(ACCOUNT_READ_MAX_MS) });
  const lsRemaining = await ls.open();
  const lsLimit = ls.on ? lsPassLimit(gate.parts, posteAlive(st.budget, b, "tiktok"), { remaining: lsRemaining, dayLeftUsd: lsDayCapUsd() - lsUsdOn(st.usage, st.day) }) : 0;
  /** Un relevé de plus peut-il partir chez Litescrape (sa part, le budget du poste, pas en panne) ? */
  const lsCan = () => lsLimit > 0 && ls.down() === null && gate.takeLs(lsLimit);
  // Les relevés payants du passage, en unités : sa part chez son fournisseur (et, TikHub à sec, de quoi passer la porte de
  // repli) ; avec Litescrape, la plus grande des deux parts — chaque appel reste jugé chez celui qui le sert.
  const routerN = passLimit(gate, provider, router);
  const n = ls.on ? Math.max(lsLimit, routerN) : routerN;
  // Les motifs des apps, lus une fois pour tout le passage et passés à chaque relevé (cf `appLiteValidator`).
  const rules: AppLite[] = await ctx.runQuery(internal.radar.radarNetworks.appRules, {});
  const apps = rules.length <= APP_RULES_MAX ? rules : undefined;
  const active = apps?.filter((a) => a.status === "active").map((a) => a._id);
  // Le relevé gratuit d'abord (pages publiques de TikTok) : il ne dépend pas du budget, seul le repli payant y puise.
  const { due, parked }: { due: DueAccount[]; parked: Id<"radarTracked">[] } = await ctx.runQuery(internal.radar.radarNetworks.dueAccounts, {
    now,
    limit: Math.max(n, FREE_READS_PER_RUN),
    ...(active ? { active } : {}),
  });
  if (parked.length) await ctx.runMutation(internal.radar.radarNetworks.parkAccounts, { ids: parked, now });
  // Pages payées par le passage (bornées par `n`), et celles de ScrapeCreators à part : la sonde de son solde ne doit
  // pas être empêchée par des relevés servis par TikHub.
  let paidCalls = 0;
  let scPaidCalls = 0;
  // TikHub en panne sans repli : plus aucun relevé payant ne part, et aucun compte ne prend d'erreur pour ça.
  let halted = false;
  // Les comptes dont la première page a été refusée par TikHub lui-même (5xx, 4xx, délai), repli fermé : une erreur de
  // relevé chacun EN FIN DE PASSAGE — y compris ceux dont les refus ont fait tomber TikHub en panne : le coupe-circuit ne
  // garde dus, sans erreur, que les comptes qu'il a empêché de partir (comme la courbe, radarSignals.runCurve). Corrigé
  // le 20/11/2026 : ces comptes rendaient « skip » sans erreur, restaient dus et repartaient à chaque passage (un délai
  // payé au prix plein, un 5xx deux appels) sans jamais passer en pause ; puis, en panne, ils restaient dus en tête de
  // file. Une route retirée coûte au plus une vague de relevés menés de front (ACCOUNT_READ_POOL) par passage ; avant la
  // bascule, chaque compte refusé par ScrapeCreators prenait une erreur de relevé.
  const isolatedMisses: Id<"radarTracked">[] = [];
  let lastError: string | undefined;
  const failed = (e: unknown) => {
    usage.book.errors++;
    lastError = e instanceof Error ? e.message : String(e);
    console.error(`[radar] relevé d'un compte : ${lastError}`);
  };
  const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
  /**
   * Un relevé de plus peut-il partir par l'aiguilleur (Litescrape réglé, cf `readPaid`) : TikHub pas en panne, et le
   * budget du passage chez son fournisseur — ScrapeCreators n'a pas d'autre borne que lui.
   */
  const routerCan = () => !halted && (router.on ? canCall(gate, provider, router) : gate.take("sc"));
  /**
   * Une page chez Litescrape (radarProviders.makeLsLane), sa dépense comptée ; `null` : il ne l'a pas servie. Un compte
   * dont on ignore le pays (un premier relevé) : celui de ses FREE_REGION_PAGES dernières vidéos, lu sur leur route (la
   * liste ne le porte jamais), comme la voie gratuite (radarFreeMath.freePlan) ; il sert aussi d'indice de langue.
   */
  const lsPage = async (acc: DueAccount, cursor: string | undefined, reason: PaidReason): Promise<PaidPage | null> => {
    const t = await ls.call((opts) => lsProfilePage(acc.handle, cursor, opts, acc.country));
    gate.spendLs(t.calls);
    usage.book.because(reason, t.calls);
    if (t.r) usage.book.calls++;
    if (!t.r?.ok) return null;
    const page = t.r.value;
    if (acc.located || cursor !== undefined || page.videos.length === 0) return { ok: true, videos: page.videos, next: page.next };
    const regions = new Map<string, string>();
    for (const v of [...page.videos].sort((x, y) => y.publishedAt - x.publishedAt).slice(0, FREE_REGION_PAGES)) {
      if (!lsCan()) break;
      const g = await ls.call((opts) => lsVideoRegion(v.videoId, opts));
      gate.spendLs(g.calls);
      usage.book.because(reason, g.calls);
      if (g.r) usage.book.calls++;
      if (g.r?.ok && g.r.value) regions.set(v.videoId, g.r.value);
    }
    return { ok: true, videos: lsRelocate(page.items, acc.handle, regions, page.videos), next: page.next };
  };
  // Une page à la fois, une pause avant chacune (le rythme des contrôles des classements, que TikTok sert à nos
  // serveurs) ; une page refusée est redemandée une fois.
  const freePage = retrying(
    paced(
      async (url: string): Promise<FreePage> => {
        const r = await fetchEmbedPage(url);
        return r.kind === "ok" ? { ok: true, text: r.text } : r.kind === "suspect" ? { ok: false, kind: "suspect", reason: r.reason } : { ok: false, kind: "absent" };
      },
      () => sleep(storePauseMs(Math.random())),
    ),
    () => sleep(FREE_RETRY_MS),
  );
  /**
   * Un relevé payant : `more` borne les appels du passage (compté AVANT l'appel : 8 relevés partent de front).
   * `gap` : la liste du profil n'allait pas jusqu'à cette vidéo — on lit page après page (GAP_PAGES au plus) jusqu'à
   * la retrouver, ou dépasser sa date sans la voir (elle n'est plus en ligne : `markGapChecked`). `seen` : ce que sa
   * page publique en a dit (radarFreeMath.GAP_FREE_CHECK, en mesure) — l'accord des deux est compté, quel que soit le
   * fournisseur qui a servi le relevé. `forceSc` : chez ScrapeCreators quel que soit le réglage (la sonde de son solde).
   */
  const readPaid = async (acc: DueAccount, reason: PaidReason, o: { more: () => boolean; forceSc?: boolean }, gap?: NewestKnown, seen?: GapSeen): Promise<"stop" | void> => {
    // TikHub en panne n'empêche pas la sonde, qui part chez ScrapeCreators, ni Litescrape, qui passe devant.
    if ((halted && !o.forceSc && !lsCan()) || !o.more()) return;
    // Un échec isolé de TikHub sur une page de ce compte (cf `isolatedMisses`).
    let isolated = false;
    // Qui sert ce relevé : Litescrape (une pagination commencée chez lui y reste) ou l'aiguilleur (comme avant).
    let via: "ls" | "router" | undefined = o.forceSc ? "router" : undefined;
    try {
      const read = await paidRead(
        async (cursor): Promise<PaidPage> => {
          paidCalls++;
          if (via !== "router") {
            // Chaque page sous la part Litescrape du passage, celles d'une pagination commencée chez lui comprises.
            const page = lsCan() ? await lsPage(acc, cursor, reason) : null;
            if (page) {
              via = "ls";
              return page;
            }
            // Une page suivante qu'il ne sert pas : ce qui est lu est rangé (radarFreeMath.paidRead).
            if (via === "ls") return { ok: false, noCredits: false };
          }
          via = "router";
          // Litescrape n'a pas servi la première page : l'aiguilleur, sous son budget à lui (sans Litescrape, `more` le
          // jugeait) ; sinon le compte reste dû, sans erreur de relevé.
          if (ls.on && !o.forceSc && !routerCan()) return { ok: false, noCredits: false, transient: true };
          const sc = () => {
            scPaidCalls++;
            return scProfileVideosPage(acc.handle, cursor);
          };
          const r =
            o.forceSc || provider === "sc"
              ? await router.sc(sc)
              : await router.route("tikhub", (opts) => thProfilePage(acc.handle, cursor, opts), sc, {
                  route: TH_ROUTES.profile,
                  firstPage: cursor === undefined,
                  thBudget: () => gate.take("tikhub"),
                  scBudget: () => gate.take("sc"),
                });
          gate.spend(r.spend);
          usage.book.add(r.spend);
          usage.book.calls++;
          usage.book.because(reason, spendUnits(r.spend));
          usage.seen(r.creditsRemaining);
          if (r.ok) return { ok: true, videos: r.value.videos, next: r.value.next };
          usage.book.errors++;
          lastError = r.error;
          if (r.transient) {
            // TikHub n'a pas servi la page, rien ne l'a remplacé : rien n'est conclu sur le compte tout de suite. Un refus
            // de TikHub est jugé en fin de passage (cf `isolatedMisses`) ; en panne, le passage s'arrête.
            if (r.thFailed) isolated = true;
            if (router.down()) halted = true;
            return { ok: false, noCredits: false, transient: true };
          }
          return { ok: false, noCredits: r.noCredits };
        },
        o.more,
        gap,
      );
      const { outcome, videos: all, reached } = read;
      if (gap && seen) usage.book.measure(gapMeasure(seen, read, gap));
      // Première page refusée ou vide : une erreur de relevé (un jour d'attente, en pause à la troisième).
      if (outcome === "error") await ctx.runMutation(internal.radar.radarNetworks.markReadError, { accountId: acc.id, now });
      if (outcome === "skip" && isolated) isolatedMisses.push(acc.id);
      if (all.length) await ctx.runMutation(internal.radar.radarNetworks.applyAccountRead, { accountId: acc.id, videos: all, now, ...(apps ? { apps } : {}) });
      if (outcome === "stop" || halted) return "stop";
      if (gap && reached.done && !reached.found) await ctx.runMutation(internal.radar.radarNetworks.markGapChecked, { accountId: acc.id, videoId: gap.videoId });
    } catch (e) {
      // Un compte dont l'écriture échoue ne fait plus tomber le passage (ni disparaître sa dépense).
      failed(e);
      await ctx.runMutation(internal.radar.radarNetworks.markReadError, { accountId: acc.id, now }).catch(failed);
    } finally {
      if (usage.pending() >= USAGE_FLUSH_UNITS) await usage.flush().catch(failed);
    }
  };
  // Le PREMIER relevé d'un compte passe aussi par la voie gratuite (15/11/2026, cf radarFreeMath.laneQueue) ; payant
  // seulement si la page gratuite échoue. Au palier « survie », ce repli payant attend (une heure à la fois) que le
  // solde remonte.
  // Le palier qui compte est celui du fournisseur qui sert les relevés : TikHub s'il le peut, sinon ScrapeCreators.
  const served = provider === "tikhub" && router.on && gate.limit("tikhub") > 0 ? "tikhub" : "sc";
  // Litescrape a une part au passage : ni le palier ni la réserve des autres fournisseurs ne retiennent ses relevés.
  const lsServes = lsLimit > 0 && ls.down() === null;
  const waitFirst = !lsServes && tierDefers(tierOf(b, served)).firstReads;
  // La réserve qui compte (brique 8) est celle du fournisseur qui sert les relevés payants : la réserve de
  // ScrapeCreators ne retient jamais un relevé que TikHub sert (radarProviders.reserveFor).
  const reserveReached = !lsServes && reserveFor(b, provider, router, gate);
  // La part payante du passage, moins celle des ratés retenus (radarFreeMath.missPlan) : elle reste à eux.
  let limit = n;
  // Basculé : un relevé ne part que s'il reste du budget chez TikHub, ou une place à la porte de repli (sinon il reste dû).
  // Avec Litescrape : chez lui s'il le peut, sinon par l'aiguilleur s'il le peut (cf `routerCan`).
  const more = () => paidCalls < limit && (ls.on ? lsCan() || routerCan() : !router.on || canCall(gate, provider, router));
  // Basculé, l'échéance tombe avec ACCOUNT_READ_MAX_MS : un relevé TikHub part jusqu'à 8 minutes, comme sur main.
  const alive = () => Date.now() - now < ACCOUNT_READ_MAX_MS && !router.expired();
  const paid = (list: readonly DueAccount[], reason: PaidReason): Promise<number> => pooled(list, ACCOUNT_READ_POOL, (acc) => readPaid(acc, reason, { more }), alive);
  // La courbe des vues d'abord, dans la file et le temps de la voie (20/11/2026, radarSignals.curveInLane) : la voie
  // reprend sa série de pages refusées (un seul coupe-circuit, radarFreeMath.laneAfterCurve). Ses relevés payants et ses
  // écritures suivent PENDANT la voie, à côté : attendus à la fin du passage, ils ne retardent pas les relevés payants
  // des comptes (bornés par ACCOUNT_READ_MAX_MS).
  const curve = await curveInLane(ctx, freePage, st, b, now, () => Date.now() - now < FREE_LANE_MAX_MS).catch((e: unknown) => {
    console.error(`[radar] courbe dans la voie : ${e instanceof Error ? e.message : String(e)}`);
    return { rest: async (): Promise<void> => undefined, streak: 0, stopped: null };
  });
  const curveDone = curve.rest().catch((e: unknown) => console.error(`[radar] courbe dans la voie : ${e instanceof Error ? e.message : String(e)}`));
  // La page de la vidéo d'un trou n'est lue que si un relevé payant peut partir au passage (radarFreeMath.freeRead) :
  // une par appel de la part, au plus.
  let gapPages = n;
  try {
    // Les deux voies avancent en même temps. La voie gratuite prend d'abord les comptes qui ont publié ces dernières
    // 24 heures (leur second regard), puis les plus en retard.
    const [lane] = await Promise.all([
      runFreeLane(
        laneQueue(due, now),
        async (acc) => {
          try {
            const known = (videoIds: string[]): Promise<KnownVideo[]> => ctx.runQuery(internal.radar.radarNetworks.freeKnown, { accountId: acc.id, videoIds });
            // Portée par le compte dû (levier L4) ; relue seulement s'il ne la porte pas encore.
            const newest = (): Promise<NewestKnown | null> =>
              acc.newest !== undefined ? Promise.resolve(acc.newest) : ctx.runQuery(internal.radar.radarNetworks.freeNewest, { accountId: acc.id });
            const gapPage = () => gapPages-- > 0;
            const f = await freeRead(acc.handle, { page: freePage, known, newest, gapPage }, now, undefined, !acc.located);
            if (!f.ok) return f;
            await ctx.runMutation(internal.radar.radarNetworks.applyAccountRead, { accountId: acc.id, videos: f.videos, light: f.light, profile: f.profile, now, ...(apps ? { apps } : {}) });
            // Sa dernière vidéo manquait à la liste et sa page la dit supprimée (radarFreeMath.gapGone, en bascule) :
            // marquée vérifiée, comme le relevé payant du trou l'aurait fait.
            if (f.gapChecked) await ctx.runMutation(internal.radar.radarNetworks.markGapChecked, { accountId: acc.id, videoId: f.gapChecked });
            // Les appels payants que ce relevé gratuit a évités : l'échec retenu au passage d'avant (radarFreeMath.holdMisses),
            // ou le trou vérifié — un seul pour les deux (radarFreeMath.freeReadSaved).
            for (const [key, calls] of Object.entries(freeReadSaved(f, acc)) as [SavedKey, number][]) usage.book.spare(key, calls);
          } catch (e) {
            // Lu gratuitement mais pas rangé : il reste dû, relu gratuitement au passage suivant (pas de repli payant :
            // l'écriture échouerait de même).
            failed(e);
          }
          return { ok: true as const };
        },
        () => Date.now() - now < FREE_LANE_MAX_MS,
        laneAfterCurve(curve.streak),
      ),
    ]);
    const free = lane.state;
    // Un profil supprimé, privé ou vidé n'a rien à lire, en payant non plus : une erreur de relevé, sans crédit.
    const misses = splitMisses(lane.failed);
    if (misses.unreadable.length) await ctx.runMutation(internal.radar.radarNetworks.markReadErrors, { ids: misses.unreadable.map((a) => a.id), now });
    // Ce que deviennent les ratés et les premiers relevés pas atteints (radarFreeMath.missPlan) :
    // - un profil refusé ou une page de vidéo illisible attend le passage suivant, sans crédit (brique 7, holdMisses) :
    //   le payant ne part qu'au second échec d'affilée (voie fermée ou qui n'a pas pris tous les comptes dus, hors de sa
    //   fenêtre ou au-delà de la part payante du passage : tout de suite) ; la part d'un raté retenu n'est dépensée nulle
    //   part ailleurs (`limit`) ;
    // - sous la réserve, rien ne part au payant (sauf la sonde, plus bas) : ce qu'il devait relever attend la sonde au
    //   lieu d'être relu gratuitement en tête de file à chaque passage, pour rien (brique 8, reserveMisses) ;
    // - un premier relevé que la page gratuite n'a pas pu lire : en payant (ou il attend, palier « survie ») ; pas
    //   atteint, il attend le passage suivant, sauf voie fermée — ou s'il était retenu au passage d'avant : payé en tête.
    const plan = missPlan(misses.paid, lane.notReached, { laneOpen: free.on, n, waitFirst, reserveReached }, now);
    if (plan.hold.length) await ctx.runMutation(internal.radar.radarNetworks.holdFreeMisses, { ids: plan.hold.map((a) => a.id), at: now });
    limit = plan.limit;
    if (plan.reserveDefer.length) await ctx.runMutation(internal.radar.radarNetworks.deferAccounts, { ids: plan.reserveDefer.map((a) => a.id), until: now + RESERVE_MISS_WAIT_MS });
    if (plan.firstDefer.length) await ctx.runMutation(internal.radar.radarNetworks.deferAccounts, { ids: plan.firstDefer.map((a) => a.id), until: now + FIRST_READ_WAIT_MS });
    await paid(plan.firstPay, "premier");
    // Ce que le gratuit n'a pas relevé : en payant (une liste trouée, page après page jusqu'à sa dernière vidéo connue —
    // de même après un trou vérifié dont une page de vidéo a manqué : `newest` quel que soit le motif).
    await pooled(
      plan.missPay,
      ACCOUNT_READ_POOL,
      (m) => readPaid(m.account, missReason(m), { more }, m.newest, m.seen),
      alive,
    );
    // Ce qu'il n'a pas eu le temps de prendre attend le passage suivant (10 minutes), sauf retard ou voie fermée.
    const over = overflowToPay(
      lane.notReached.filter((a) => !a.first),
      free.on,
      Date.now(),
    );
    await paid(over.pay, over.reason);
    // Sous la réserve, le solde n'est plus relu par rien d'autre : un appel d'un crédit le relit (un pack acheté
    // relance le Radar), même si aucun relevé payant n'était dû ou que le poste est coupé. Toujours chez
    // ScrapeCreators (c'est son solde), et compté à part des relevés servis par TikHub.
    if (needsBalanceProbe(b) && scPaidCalls === 0) {
      const probe: DueAccount | null = due[0] ?? (await ctx.runQuery(internal.radar.radarNetworks.probeAccount, {}));
      if (probe) await readPaid(probe, "sonde", { more: () => scPaidCalls < 1, forceSc: true });
    }
    // Les comptes que TikHub a refusés : une erreur de relevé chacun, panne déclarée ou non (cf `isolatedMisses`).
    if (isolatedMisses.length) await ctx.runMutation(internal.radar.radarNetworks.markReadErrors, { ids: isolatedMisses, now });
    await ctx.runMutation(internal.radar.radarNetworks.noteFreeRun, {
      ok: free.ok,
      fallback: free.fallback,
      why: missCounts(lane.failed),
      // L'arrêt des pages de la courbe se voit à l'écran comme celui de la voie (la même file).
      stopped: free.stopped ?? curve.stopped,
      waiting: lane.notReached.length - over.pay.length,
      now: Date.now(),
    });
    usage.book.calls += free.ok;
    await router.close().catch(failed);
    await usage.flush(lastError);
    // Le solde Litescrape lu en tête de passage, moins ce que le passage a payé : sous LS_LOW_CALLS (ou épuisé),
    // Telegram prévient, une fois par jour (radarSignals.maybeLsAlert).
    if (lsRemaining !== null) await maybeLsAlert(ctx, Math.max(0, lsRemaining - usage.book.lsCalls), st).catch(failed);
    const calls = free.ok + paidCalls;
    return { calls, credits: usage.book.units(), errors: usage.book.errors };
  } finally {
    await curveDone;
    // Même si le passage tombe, ce qu'il a payé est compté.
    await usage.flush().catch(failed);
  }
}

// ─── Écran et outil MCP ──────────────────────────────────────────────────────

/**
 * Les apps suivies et leur réseau, pour l'onglet Comptes suivis : comptes,
 * publications de la semaine, meilleure vidéo. Les concurrentes du projet en
 * tête. Ne lit que les apps : le résumé de chaque réseau y est rangé.
 */
export async function listNetworksCore(ctx: ProjectQueryCtx) {
  // Kopycat n'a pas de projets : aucune app n'y est « notre » concurrente (les choix de Jarvia restent dans rivalOf).
  const slug = "";
  // Un doublon fondu dans une autre app (`mergedInto`) n'est plus une app à part.
  const apps = (await ctx.db.query("radarApps").collect()).filter((a) => a.mergedInto === undefined);
  const rows = apps.map((a) => {
    // Le résumé du réseau est rangé sur l'app (radarNetworkMath.appNet) : l'écran ne relit plus les comptes.
    // Une app sans résumé (créée à l'instant) montre son compteur de comptes.
    const net = a.net ?? { accounts: a.trackedCount ?? 0, active: a.trackedCount ?? 0, posts7d: 0, best: undefined };
    const group: "rival" | "otherRival" | "other" = a.rivalOf.includes(slug) ? "rival" : a.rivalOf.length ? "otherRival" : "other";
    return {
      id: a._id,
      slug: a.slug,
      name: a.name,
      rivalOf: a.rivalOf,
      group,
      status: a.status,
      // En pause d'office : ni une app, ni un SaaS, ni un jeu mobile (radarJudge). La remettre en route le garde.
      outOfScope: a.status === "paused" && a.pausedReason === "perimetre",
      // À l'essai (radarAuto.settleTrials) : pas encore prouvée, Kopycat ne la montre pas (page Radar de /admin, 20/11/2026).
      trial: a.trialSince !== undefined,
      source: a.source,
      searches: a.searches,
      accounts: net.accounts,
      activeAccounts: net.active,
      posts7d: net.posts7d,
      best: net.best ?? null,
      // Sa fiche (convex/radarFiche) : niche, ce qu'elle fait, d'où elle vient, où elle est poussée.
      niche: a.niche ?? null,
      pitch: a.pitch ?? null,
      store: a.store ? { url: storeUrl(a.store.storeId), artist: a.store.artist, genre: a.store.genre } : null,
      market: a.market
        ? { campaignUrl: a.market.campaignUrl, creators: a.market.creators, rateUsd: a.market.rateCents !== undefined ? a.market.rateCents / 100 : null, currency: MARKET_CURRENCY }
        : null,
      countries: a.net?.countries ?? [],
      networkSearchedAt: a.networkSearchedAt ?? null,
      networkSearch: a.networkSearch ?? null,
    };
  });
  const order = { rival: 0, otherRival: 1, other: 2 } as const;
  rows.sort((x, y) => order[x.group] - order[y.group] || y.accounts - x.accounts || x.name.localeCompare(y.name));
  return {
    max: MAX_TRACKED,
    total: rows.reduce((sum, r) => sum + r.accounts, 0),
    active: rows.reduce((sum, r) => sum + r.activeAccounts, 0),
    projectSlug: slug,
    apps: rows,
  };
}

export const listNetworks = permissionQuery("radar.use")({
  args: {},
  handler: (ctx) => listNetworksCore(ctx),
});

/** Les comptes du réseau d'une app, les plus en forme d'abord. */
export async function listAppAccountsCore(ctx: ProjectQueryCtx, { appId }: { appId: Id<"radarApps"> }) {
  const rows = await ctx.db.query("radarTracked").withIndex("by_app", (q) => q.eq("appId", appId)).collect();
  return rows
    .map((t) => ({
      id: t._id,
      handle: t.handle,
      url: `https://www.tiktok.com/@${t.handle}`,
      status: t.status,
      matchedBy: t.matchedBy,
      fans: t.fans,
      country: t.country ?? null,
      medianViews: t.medianViews ?? null,
      videosSeen: t.videosSeen,
      posts7d: t.posts7d ?? 0,
      lastPostAt: t.lastPostAt ?? null,
      readAt: t.readAt ?? null,
      best7d: t.best7d ?? null,
      igHandle: t.igHandle ?? null,
      igBest7d: t.igBest7d ?? null,
      igReadAt: t.igReadAt ?? null,
      pausedReason: t.pausedReason ?? null,
    }))
    .sort((x, y) => (y.best7d?.multiplier ?? -1) - (x.best7d?.multiplier ?? -1) || y.fans - x.fans);
}

export const listAppAccounts = permissionQuery("radar.use")({
  args: { appId: v.id("radarApps") },
  handler: (ctx, args) => listAppAccountsCore(ctx, args),
});

/**
 * Les formats qui circulent (même hook ou même son chez au moins deux comptes
 * suivis, 14 derniers jours) : ceux qui pètent d'abord (cf isHotFormat), puis
 * les plus vus — toutes apps confondues.
 */
export async function listFormatsCore(ctx: ProjectQueryCtx) {
  // Kopycat n'a pas de projets : aucune app n'y est « notre » concurrente (les choix de Jarvia restent dans rivalOf).
  const slug = "";
  const now = Date.now();
  const apps = new Map((await ctx.db.query("radarApps").collect()).map((a) => [a._id as string, a]));
  const rows = (await ctx.db.query("radarFormats").withIndex("by_shared", (q) => q.gte("accountCount", 2)).order("desc").take(300)).filter(
    (r) => r.lastPostAt >= now - FORMAT_WINDOW_MS,
  );
  // Familles d'une langue à l'autre (convex/radarFamilies) : leur étiquette.
  const familyLabel = new Map<string, string>();
  for (const id of new Set(rows.flatMap((r) => (r.familyId ? [r.familyId] : [])))) {
    const f = await ctx.db.get(id);
    if (f) familyLabel.set(id, f.label);
  }
  return rows
    .map((r) => {
      const fmtApps = r.appIds.map((id) => apps.get(id)).filter((a): a is Doc<"radarApps"> => !!a);
      const best = Math.max(0, ...r.members.map((m) => m.multiplier ?? 0));
      const variants = new Set(r.members.map((m) => m.hook).filter(Boolean)).size;
      const bestMultiplier = best > 0 ? best : null;
      // Réussite : ses reprises, pas son meilleur coup (radarNetworkMath.formatSuccess).
      const success = formatSuccess(r.members);
      return {
        id: r._id,
        kind: r.kind,
        // La variante la plus vue du gabarit (les membres sont rangés par vues).
        label: (r.kind === "hook" ? r.members.find((m) => m.hook)?.hook : undefined) ?? r.label,
        variants: r.kind === "hook" ? Math.max(1, variants) : 1,
        accountCount: r.accountCount,
        // Par nom : un doublon fondu porte le nom de la vraie app.
        apps: fmtApps.filter((a, i) => fmtApps.findIndex((b) => b.name === a.name) === i).map((a) => ({ name: a.name, rival: a.rivalOf.includes(slug) })),
        rival: fmtApps.some((a) => a.rivalOf.includes(slug)),
        // Repris seulement chez des concurrentes d'AUTRES projets : Aujourd'hui le laisse à ces projets.
        elsewhere: fmtApps.length > 0 && fmtApps.every((a) => a.rivalOf.length > 0 && !a.rivalOf.includes(slug)),
        hot: isHotFormat({ kind: r.kind, label: r.label, maxViews: r.maxViews, bestMultiplier }),
        maxViews: r.maxViews,
        bestMultiplier,
        measured: success.measured,
        wins: success.wins,
        medianMultiplier: success.median,
        winning: success.winning,
        lastPostAt: r.lastPostAt,
        firstSeenAt: r.firstSeenAt,
        family: r.familyId && familyLabel.has(r.familyId) ? { id: r.familyId, label: familyLabel.get(r.familyId)! } : null,
        lang: r.lang ?? null,
        members: r.members.slice(0, 6).map((m) => ({
          handle: m.handle,
          platform: m.platform ?? ("tiktok" as const),
          hook: m.hook ?? null,
          url: m.platform === "instagram" ? `https://www.instagram.com/reel/${m.videoId.replace(/^ig:/, "")}/` : videoUrl(m.handle, m.videoId),
          views: m.views,
          multiplier: m.multiplier ?? null,
          app: apps.get(m.appId)?.name ?? null,
          publishedAt: m.publishedAt,
        })),
      };
    })
    // Ceux qui RÉUSSISSENT d'abord (part des reprises, puis leur médiane), puis ceux
    // qui pètent, les plus vus d'abord — peu importe la niche.
    .sort(
      (x, y) =>
        Number(y.winning) - Number(x.winning) ||
        (y.winning ? y.wins / y.measured - x.wins / x.measured || (y.medianMultiplier ?? 0) - (x.medianMultiplier ?? 0) : 0) ||
        Number(y.hot) - Number(x.hot) ||
        y.maxViews - x.maxViews ||
        y.accountCount - x.accountCount,
    )
    .slice(0, 150);
}

export const listFormats = permissionQuery("radar.use")({
  args: {},
  handler: (ctx) => listFormatsCore(ctx),
});

/** Les apps repérées chez les comptes (citées par au moins deux), les plus citées d'abord. */
export async function listCandidatesCore(ctx: ProjectQueryCtx) {
  const apps = new Map((await ctx.db.query("radarApps").collect()).map((a) => [a._id as string, a.name]));
  // Les comptes et les sites cités par les comptes suivis. Les apps des classements ont leur liste (radarStore.listStoreCandidates).
  const cited = async (kind: "mention" | "domain") =>
    (
      await ctx.db
        .query("radarAppCandidates")
        .withIndex("by_kind_status_count", (q) => q.eq("kind", kind).eq("status", "new").gte("authorCount", 2))
        .order("desc")
        .take(30)
    ).map((c) => ({ c, kind }));
  const rows = [...(await cited("mention")), ...(await cited("domain"))].sort((a, b) => b.c.authorCount - a.c.authorCount).slice(0, 30);
  return rows.map(({ c, kind }) => ({
    id: c._id,
    kind,
    label: c.label,
    authorCount: c.authorCount,
    fromApps: c.fromApps.map((id) => apps.get(id)).filter((n): n is string => !!n),
    examples: c.examples,
    patterns: patternsOfCandidate({ kind, label: c.label }),
    // Le nom et les motifs proposés à l'écran pour la suivre (le pseudo sans son slogan).
    name: suggestedAppName({ kind, label: c.label }),
    firstSeenAt: c.firstSeenAt,
    lastSeenAt: c.lastSeenAt,
  }));
}

export const listCandidates = permissionQuery("radar.use")({
  args: {},
  handler: (ctx) => listCandidatesCore(ctx),
});

/**
 * Demande la recherche du réseau d'une app, tout de suite et pour elle seule :
 * l'écran la montre « en cours » dès cet instant, la tâche y note sa progression
 * puis son issue.
 */
async function requestNetworkSearch(ctx: MutationCtx, appId: Id<"radarApps">, steps: number, now: number, auto = false): Promise<void> {
  await ctx.db.patch(appId, { networkSearch: { requestedAt: now, step: 0, steps, attached: 0, signals: 0 } });
  // `auto` : le suivi d'office (convex/radarAuto) — un palier du solde peut la reporter ; une demande à l'écran, jamais.
  await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.runNetworkSearch, { appId, ...(auto ? { auto: true } : {}) });
}

/** Crée une app suivie : ses motifs (cités dans une légende) font aussi ses recherches. */
/**
 * `marks` : garder l'arobase et le dièse des motifs (« @learna », « #learna » : une mention triée par l'IA, dont le
 * nom compacté seul serait dans « learn a new language ») ; `searches` : les recherches, sinon tirées des motifs ;
 * `not` : les tournures retirées avant de chercher (radarNetworkMath.AppRule.not) ; `followed` : les apps suivies,
 * déjà lues par l'appelant (le suivi d'office les lit UNE fois par passage : relues pour chaque app repérée, elles
 * dépassaient les 16 Mo de lecture d'une mutation le 15/11/2026, et rien n'entrait plus d'office) ; `counter` : le
 * compteur des comptes suivis, partagé de même.
 */
type CreateOpts = {
  marks?: boolean;
  searches?: readonly string[];
  not?: readonly string[];
  // Leur nom et leurs motifs suffisent (radarNetworkMath.shadowingApp) : le suivi d'office les lit dans le miroir des motifs.
  followed?: readonly Pick<Doc<"radarApps">, "name" | "strong">[];
  counter?: TrackedCounter;
};

async function createApp(ctx: MutationCtx, name: string, rivalOf: string[], patterns: string[], auto = false, opts: CreateOpts = {}): Promise<Doc<"radarApps">> {
  const clean = cleanText(name.trim(), 60);
  const strong = Array.from(new Set(patterns.map((p) => normalize(opts.marks ? p : p.replace(/^[#@]/, "")).compact).filter((p) => p.replace(/^[#@]/, "").length >= 3)));
  if (!clean || strong.length === 0) throw err(ERR.RADAR_APP_INVALID, "Un nom et au moins un motif de 3 caractères.");
  const slug = normalize(clean).compact.replace(/[^a-z0-9.]/g, "");
  if (await ctx.db.query("radarApps").withIndex("by_slug", (q) => q.eq("slug", slug)).first()) {
    throw err(ERR.RADAR_APP_ALREADY_FOLLOWED, `L'app « ${clean} » est déjà suivie.`, { name: clean });
  }
  // Un motif contenu dans celui d'une app suivie en ferait un doublon (« vocaa » dans « vocaai »).
  const followed = opts.followed ?? (await ctx.db.query("radarApps").collect()).filter((a) => a.mergedInto === undefined);
  for (const p of strong) {
    const taken = shadowingApp(p, followed, opts.not);
    if (taken) throw err(ERR.RADAR_APP_PATTERN_TAKEN, `Le motif « ${p} » est déjà dans ceux de « ${taken.name} ».`, { pattern: p, name: taken.name });
  }
  const searches = opts.searches?.length
    ? [...opts.searches]
    : [...strong, ...strong.map((p) => `#${p.replace(/\.[a-z]+$/, "")}`)].filter((x, i, a) => a.indexOf(x) === i);
  const now = Date.now();
  const id = await ctx.db.insert("radarApps", {
    slug,
    name: clean,
    rivalOf: rivalOf.filter((r) => /^[a-z0-9-]+$/.test(r)),
    // Cochée « concurrente » à la création : une décision à la main, qui tiendra si l'app entre un jour dans la liste de départ.
    rivalByHand: rivalOf.filter((r) => /^[a-z0-9-]+$/.test(r)).map((project) => ({ project, rival: true })),
    strong,
    weak: [],
    context: [],
    searches,
    // Tournures qui contiennent le nom sans le citer (« simple approach » pour Simple, cf radarAutoMath.listFallback).
    ...(opts.not?.length ? { not: [...opts.not] } : {}),
    status: "active",
    source: "manual",
    createdAt: now,
  });
  await requestNetworkSearch(ctx, id, searches.length, now, auto);
  return (await ctx.db.get(id))!;
}

export const addApp = permissionMutation("radar.use")({
  args: { name: v.string(), rivalOf: v.array(v.string()), patterns: v.array(v.string()) },
  handler: async (ctx, { name, rivalOf, patterns }) => (await createApp(ctx, name, rivalOf, patterns))._id,
});

/**
 * Suit une app repérée : elle devient une app suivie, et les comptes qui la
 * citaient rejoignent son réseau (dans la limite des places) — ils sont relevés
 * dans l'heure.
 */
export const followCandidate = permissionMutation("radar.use")({
  args: { candidateId: v.id("radarAppCandidates"), name: v.string(), rivalOf: v.array(v.string()), patterns: v.array(v.string()) },
  handler: async (ctx, { candidateId, name, rivalOf, patterns }) => {
    const c = await ctx.db.get(candidateId);
    if (!c) throw err(ERR.RADAR_APP_NOT_FOUND, "App repérée introuvable.");
    const r = await followCandidateCore(ctx, c, name, rivalOf, patterns, Date.now());
    if (r.attached) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.runAccountReads, {});
    return r;
  },
});

/** Une app repérée devient une app suivie, ses comptes rejoignent son réseau : le bouton « Suivre », et le suivi d'office (convex/radarAuto). */
export async function followCandidateCore(
  ctx: MutationCtx,
  c: Doc<"radarAppCandidates">,
  name: string,
  rivalOf: string[],
  patterns: string[],
  now: number,
  // Le suivi d'office (convex/radarAuto), pas le bouton « Suivre » : sa recherche peut attendre un palier du solde.
  auto = false,
  opts: CreateOpts = {},
): Promise<{ appId: Id<"radarApps">; attached: number }> {
  const app = await createApp(ctx, name, rivalOf, patterns, auto, opts);
  const counter: TrackedCounter = opts.counter ?? {};
  let attached = 0;
  // Les comptes d'une app des classements sont déjà prouvés par son contrôle (pseudo, bio, moitié des vidéos) ;
  // ceux des autres sources (meilleurs clips d'une campagne, comptes qui citent) passent par le filtre d'entrée.
  for (const handle of c.authors) {
    if (c.kind === "ia") {
      // Ses comptes sont déjà suivis, en pause sous l'app où ils étaient rangés (jugement de l'IA, radarJudge) : ils
      // la rejoignent et sont relevés tout de suite, donc jugés sur ses motifs (sans vidéo qui la cite : en pause).
      const acc = await ctx.db.query("radarTracked").withIndex("by_handle", (q) => q.eq("platform", "tiktok").eq("handle", handle)).first();
      const from = acc ? await ctx.db.get(acc.appId) : null;
      // Seuls ceux mis en pause par la piste la rejoignent ; un compte qui pousse les deux (`note`, actif) reste où il est.
      if (acc && from && acc.appId !== app._id && acc.status === "paused") {
        const recent = await ctx.db.query("radarTrackedVideos").withIndex("by_account_published", (q) => q.eq("accountId", acc._id)).order("desc").take(100);
        await moveAccount(ctx, acc, from, app, recent);
        await ctx.db.patch(acc._id, { status: "active", pausedReason: undefined, nextReadAt: now });
        await refreshAppNet(ctx, from._id, now);
        attached++;
      }
      continue;
    }
    if ((await attachAccount(ctx, app, handle, 0, "caption", now, counter, undefined, c.kind !== "store")) === "added") attached++;
  }
  await ctx.db.patch(c._id, { status: "followed" });
  // Sa fiche (App Store, campagne) la suit : l'app suivie arrive avec ce qu'on savait de l'app repérée.
  await linkCandidate(ctx, c, app._id, now);
  await refreshAppNet(ctx, app._id, now);
  return { appId: app._id, attached };
}

/**
 * Une app des classements qui EST une app déjà suivie (radarAutoMath.storeTwin) : ses comptes, déjà prouvés par son
 * contrôle (pseudo, bio, moitié des vidéos), rejoignent l'app suivie, et sa fiche la suit. Aucune app créée, aucune
 * recherche lancée. Un compte écarté de cette app il y a moins de 30 jours n'y revient pas.
 */
export async function adoptStoreTwin(
  ctx: MutationCtx,
  c: Doc<"radarAppCandidates">,
  app: Doc<"radarApps">,
  now: number,
  counter: TrackedCounter = {},
): Promise<number> {
  let attached = 0;
  for (const handle of c.authors) {
    const rejected = await ctx.db.query("radarRejected").withIndex("by_handle_app", (q) => q.eq("handle", handle).eq("appId", app._id)).first();
    if (rejected && now - rejected.at < REJECTED_KEEP_MS) continue;
    if ((await attachAccount(ctx, app, handle, 0, "caption", now, counter)) === "added") attached++;
  }
  await ctx.db.patch(c._id, { status: "followed" });
  await linkCandidate(ctx, c, app._id, now);
  await refreshAppNet(ctx, app._id, now);
  return attached;
}

export const ignoreCandidate = permissionMutation("radar.use")({
  args: { candidateId: v.id("radarAppCandidates") },
  handler: async (ctx, { candidateId }) => {
    await ctx.db.patch(candidateId, { status: "ignored" });
    return null;
  },
});

export const setAppStatus = permissionMutation("radar.use")({
  args: { appId: v.id("radarApps"), status: v.union(v.literal("active"), v.literal("paused")) },
  handler: async (ctx, { appId, status }) => {
    const app = await ctx.db.get(appId);
    // Un doublon fondu reste en pause : il n'existe plus que comme renvoi.
    if (app?.mergedInto !== undefined) return "paused" as const;
    // Remise en route à la main après une pause « hors périmètre » : ce choix tient, le jugement ne la remet plus en pause.
    const byHand = status === "active" && app?.pausedReason === "perimetre" ? { scopeByHand: true } : {};
    await ctx.db.patch(appId, { status, pausedReason: undefined, ...byHand });
    return status;
  },
});

/**
 * Cherche tout de suite le réseau d'une app, elle seule, sur ce qui reste du
 * budget du jour. `running` : une recherche de cette app tourne déjà, rien
 * n'est relancé. La date de la dernière recherche reste celle d'avant tant que
 * la nouvelle n'a pas fini (avant le 09/11, elle était effacée : « jamais »).
 */
export const searchAppNow = permissionMutation("radar.use")({
  args: { appId: v.id("radarApps") },
  handler: async (ctx, { appId }): Promise<"started" | "running"> => {
    const app = await ctx.db.get(appId);
    if (!app) throw err(ERR.RADAR_APP_NOT_FOUND, "App introuvable.");
    const now = Date.now();
    if (networkSearchPhase(app.networkSearch, now) === "running") return "running";
    await requestNetworkSearch(ctx, appId, app.searches.length, now);
    return "started";
  },
});

/** Ajoute un compte au réseau d'une app, à la main : il est relevé dans l'heure. */
export const addTrackedAccount = permissionMutation("radar.use")({
  args: { appId: v.id("radarApps"), handle: v.string() },
  handler: async (ctx, { appId, handle }) => {
    const h = normalizeTikTokHandle(handle);
    if (!h) throw err(ERR.RADAR_HANDLE_INVALID, "Pseudo ou lien TikTok illisible.");
    const app = await ctx.db.get(appId);
    if (!app) throw err(ERR.RADAR_APP_NOT_FOUND, "App introuvable.");
    const r = await attachAccount(ctx, app, h, 0, "manual", Date.now(), {});
    if (r === "full") throw err(ERR.RADAR_TRACKED_FULL, `Déjà ${MAX_TRACKED} comptes suivis : mets-en en pause d'abord.`, { max: MAX_TRACKED });
    if (r === "added") {
      await refreshAppNet(ctx, appId, Date.now());
      await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.runAccountReads, {});
    }
    return r;
  },
});

export const setTrackedStatus = permissionMutation("radar.use")({
  args: { accountId: v.id("radarTracked"), status: v.union(v.literal("active"), v.literal("paused")) },
  handler: async (ctx, { accountId, status }) => {
    const acc = await ctx.db.get(accountId);
    if (!acc) return status;
    await ctx.db.patch(accountId, {
      status,
      pausedReason: undefined,
      ...(status === "active" ? { nextReadAt: Date.now(), readErrors: 0 } : {}),
      // Réactivé après une pause « ne cite jamais l'app » : on le garde pour de bon.
      ...(status === "active" && acc.pausedReason === "offTopic" ? { keptByHand: true } : {}),
    });
    await refreshAppNet(ctx, acc.appId, Date.now());
    return status;
  },
});

/**
 * Purge : les formats sans publication depuis 30 jours, et les apps repérées une
 * seule fois qui n'ont plus été citées depuis 30 jours.
 */
export const purgeNetworks = internalMutation({
  args: {},
  handler: async (ctx): Promise<number> => {
    const before = Date.now() - 30 * DAY;
    const formats = await ctx.db.query("radarFormats").withIndex("by_last", (q) => q.lt("lastPostAt", before)).take(200);
    for (const f of formats) await ctx.db.delete(f._id);
    const cands = (await ctx.db.query("radarAppCandidates").withIndex("by_last", (q) => q.lt("lastSeenAt", before)).take(400)).filter(
      (c) => c.status === "new" && c.authorCount < 2,
    );
    for (const c of cands) await ctx.db.delete(c._id);
    // Un compte écarté par le filtre d'entrée il y a plus de 30 jours peut être revérifié : sa trace s'efface.
    const rejected = await ctx.db.query("radarRejected").withIndex("by_at", (q) => q.lt("at", before)).take(400);
    for (const r of rejected) await ctx.db.delete(r._id);
    if (formats.length === 200 || rejected.length === 400) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.purgeNetworks, {});
    return formats.length + cands.length + rejected.length;
  },
});

/** Les vidéos rangées gardées : 6 mois (Kopycat n'affiche rien au-delà de 42 jours). */
export const VIDEO_KEEP_DAYS = 183;
/** Vidéos effacées par lot. */
const VIDEO_PURGE_BATCH = 200;

/**
 * Efface les vidéos rangées de plus de VIDEO_KEEP_DAYS jours, sauf les MEDIAN_WINDOW dernières de chaque compte : sa
 * médiane, son verdict et sa preuve se lisent sur elles (20/11/2026, déménagement dans Kopycat ; rien n'était purgé,
 * 149 000 vidéos). Par lots, la suite au lot d'après.
 */
export const purgeOldVideos = internalMutation({
  args: { cursor: v.optional(v.union(v.string(), v.null())) },
  handler: async (ctx, { cursor }): Promise<number> => {
    const before = Date.now() - VIDEO_KEEP_DAYS * DAY;
    const page = await ctx.db
      .query("radarTrackedVideos")
      .withIndex("by_published", (q) => q.lt("publishedAt", before))
      .paginate({ cursor: cursor ?? null, numItems: VIDEO_PURGE_BATCH });
    // La plus ancienne des dernières vidéos de chaque compte : en dessous, une vidéo peut partir.
    const floor = new Map<Id<"radarTracked">, number>();
    let deleted = 0;
    for (const x of page.page) {
      let f = floor.get(x.accountId);
      if (f === undefined) {
        const last = await ctx.db
          .query("radarTrackedVideos")
          .withIndex("by_account_published", (q) => q.eq("accountId", x.accountId))
          .order("desc")
          .take(MEDIAN_WINDOW);
        f = last.length < MEDIAN_WINDOW ? -Infinity : last[last.length - 1].publishedAt;
        floor.set(x.accountId, f);
      }
      if (x.publishedAt < f) {
        await ctx.db.delete(x._id);
        deleted++;
      }
    }
    // Toutes les vidéos anciennes sont passées en revue, celles qu'on garde comprises (le curseur avance).
    if (!page.isDone) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.purgeOldVideos, { cursor: page.continueCursor });
    return deleted;
  },
});

/** Vidéos relues par appel de `clearTrackedCovers`. */
const COVER_CLEAR_BATCH = 500;

/**
 * MIGRATION (levier L1, 14/12/2026, à lancer une fois après le déploiement) : retire l'adresse de miniature des vidéos
 * relevées qui en portent encore une (cf `dropCover`) — celles des comptes en pause ne seront jamais relevées de
 * nouveau. Par pages de COVER_CLEAR_BATCH, la suite planifiée tout de suite ; idempotente (une vidéo sans miniature
 * n'est pas récrite). `npx convex run radar/radarNetworks:clearTrackedCovers '{}'`. Rend les vidéos récrites de la page.
 */
export const clearTrackedCovers = internalMutation({
  args: { cursor: v.optional(v.union(v.string(), v.null())) },
  handler: async (ctx, { cursor }): Promise<number> => {
    const page = await ctx.db.query("radarTrackedVideos").paginate({ cursor: cursor ?? null, numItems: COVER_CLEAR_BATCH });
    let cleared = 0;
    for (const x of page.page) {
      if (x.coverUrl === undefined) continue;
      await ctx.db.patch(x._id, { coverUrl: undefined });
      cleared++;
    }
    if (!page.isDone) await ctx.scheduler.runAfter(0, internal.radar.radarNetworks.clearTrackedCovers, { cursor: page.continueCursor });
    return cleared;
  },
});

// ─── E2E ─────────────────────────────────────────────────────────────────────

/** E2E — sème des apps et leurs comptes (global : effacés par `e2eClearNetwork`). */
export const e2eSeedNetwork = e2eMutation({
  args: {
    apps: v.array(
      v.object({ slug: v.string(), name: v.string(), rivalOf: v.array(v.string()), strong: v.array(v.string()), networkSearch: v.optional(networkSearchValidator) }),
    ),
    accounts: v.array(
      v.object({
        handle: v.string(),
        appSlug: v.string(),
        fans: v.number(),
        medianViews: v.optional(v.number()),
        posts7d: v.number(),
        best7d: v.optional(v.object({ videoId: v.string(), views: v.number(), multiplier: v.number(), publishedAt: v.number(), hook: v.optional(v.string()) })),
        igHandle: v.optional(v.string()),
        igBest7d: v.optional(v.object({ code: v.string(), views: v.number(), multiplier: v.number() })),
        // Semé déjà mis en pause parce qu'il ne cite jamais l'app.
        offTopic: v.optional(v.boolean()),
        // Venu d'une liste de créateurs (radarSeedAccounts) plutôt que d'une légende.
        seed: v.optional(v.boolean()),
        lang: v.optional(v.string()),
        bio: v.optional(v.string()),
        // Le pays d'où il publie, déjà connu.
        country: v.optional(v.string()),
        // Ses vidéos relevées (radarTrackedVideos), pour « ce qui sort du lot ».
        videos: v.optional(
          v.array(
            v.object({
              videoId: v.string(),
              ageH: v.number(),
              views: v.number(),
              hook: v.optional(v.string()),
              musicTitle: v.optional(v.string()),
              caption: v.optional(v.string()),
              region: v.optional(v.string()),
            }),
          ),
        ),
      }),
    ),
    // Formats : chaque membre désigne un compte semé ci-dessus par son pseudo.
    formats: v.optional(
      v.array(
        v.object({
          kind: v.union(v.literal("hook"), v.literal("sound")),
          key: v.string(),
          label: v.string(),
          members: v.array(
            v.object({ handle: v.string(), videoId: v.string(), views: v.number(), multiplier: v.optional(v.number()), ageH: v.number(), hook: v.optional(v.string()), instagram: v.optional(v.boolean()) }),
          ),
          // Déjà rangé dans une famille (son étiquette) et sa langue.
          family: v.optional(v.string()),
          lang: v.optional(v.string()),
          firstSeenAgeH: v.optional(v.number()),
        }),
      ),
    ),
    candidates: v.optional(
      v.array(v.object({ key: v.string(), kind: v.union(v.literal("mention"), v.literal("domain")), label: v.string(), authors: v.array(v.string()), fromApps: v.array(v.string()) })),
    ),
  },
  handler: async (ctx, { apps, accounts, formats, candidates }) => {
    const now = Date.now();
    const ids = new Map<string, Id<"radarApps">>();
    for (const a of apps) {
      ids.set(
        a.slug,
        await ctx.db.insert("radarApps", { ...a, weak: [], context: [], searches: a.strong, status: "active", source: "manual", networkSearchedAt: now, createdAt: now }),
      );
    }
    for (const { videos, ...t } of accounts) {
      const appId = ids.get(t.appSlug)!;
      const accountId = await ctx.db.insert("radarTracked", {
        platform: "tiktok",
        handle: t.handle,
        appId,
        status: t.offTopic ? "paused" : "active",
        ...(t.offTopic ? { pausedReason: "offTopic" as const } : {}),
        matchedBy: t.seed ? ("seed" as const) : ("caption" as const),
        fans: t.fans,
        ...(t.medianViews !== undefined ? { medianViews: t.medianViews } : {}),
        ...(t.lang !== undefined ? { lang: t.lang } : {}),
        ...(t.bio !== undefined ? { bio: t.bio } : {}),
        ...(t.country !== undefined ? { country: t.country } : {}),
        videosSeen: videos?.length ?? 9,
        posts7d: t.posts7d,
        ...(t.best7d ? { best7d: { ...t.best7d, url: videoUrl(t.handle, t.best7d.videoId) } } : {}),
        ...(t.igHandle ? { igHandle: t.igHandle, igReadAt: now, igNextReadAt: now + DAY } : {}),
        ...(t.igBest7d
          ? { igBest7d: { code: t.igBest7d.code, url: `https://www.instagram.com/reel/${t.igBest7d.code}/`, views: t.igBest7d.views, multiplier: t.igBest7d.multiplier, publishedAt: now - DAY } }
          : {}),
        lastPostAt: now - DAY,
        readAt: now,
        nextReadAt: now + DAY,
        readErrors: 0,
        addedAt: now,
      });
      for (const vid of videos ?? []) {
        const publishedAt = now - vid.ageH * 3_600_000;
        await ctx.db.insert("radarTrackedVideos", {
          accountId,
          appId,
          videoId: vid.videoId,
          publishedAt,
          views: vid.views,
          snapshots: [{ at: now, views: vid.views }],
          lastSeenAt: now,
          ...(vid.hook !== undefined ? { hook: vid.hook } : {}),
          ...(vid.region !== undefined ? { region: vid.region } : {}),
          ...(vid.musicTitle !== undefined ? { musicTitle: vid.musicTitle } : {}),
          ...(vid.caption !== undefined ? { caption: vid.caption } : {}),
        });
      }
    }
    const families = new Map<string, Id<"radarHookFamilies">>();
    for (const f of formats ?? []) {
      const members: Member[] = [];
      for (const m of f.members) {
        const t = await ctx.db.query("radarTracked").withIndex("by_handle", (q) => q.eq("platform", "tiktok").eq("handle", m.handle)).first();
        if (t) {
          members.push({
            accountId: t._id,
            handle: m.instagram ? (t.igHandle ?? t.handle) : t.handle,
            appId: t.appId,
            videoId: m.instagram ? `ig:${m.videoId}` : m.videoId,
            publishedAt: now - m.ageH * 3_600_000,
            views: m.views,
            ...(m.multiplier !== undefined ? { multiplier: m.multiplier } : {}),
            ...(m.hook ? { hook: m.hook } : {}),
            ...(m.instagram ? { platform: "instagram" as const } : {}),
          });
        }
      }
      let familyId: Id<"radarHookFamilies"> | undefined;
      if (f.family) {
        familyId =
          families.get(f.family) ?? (await ctx.db.insert("radarHookFamilies", { label: f.family, examples: [], createdAt: now, lastSeenAt: now }));
        families.set(f.family, familyId);
      }
      await ctx.db.insert("radarFormats", {
        kind: f.kind,
        key: f.key,
        label: f.label,
        ...summarize(members),
        firstSeenAt: f.firstSeenAgeH !== undefined ? now - f.firstSeenAgeH * 3_600_000 : now,
        ...(familyId ? { familyId, familyCheckedAt: now } : {}),
        ...(f.lang ? { lang: f.lang } : {}),
      });
    }
    for (const c of candidates ?? []) {
      await ctx.db.insert("radarAppCandidates", {
        key: c.key,
        kind: c.kind,
        label: c.label,
        authors: c.authors,
        authorCount: c.authors.length,
        fromApps: c.fromApps.map((slug) => ids.get(slug)).filter((x): x is Id<"radarApps"> => !!x),
        examples: c.authors.slice(0, 5).map((h) => ({ handle: h, url: `https://www.tiktok.com/@${h}` })),
        status: "new",
        firstSeenAt: now,
        lastSeenAt: now,
      });
    }
    for (const id of ids.values()) await refreshAppNet(ctx, id, now);
    return { appIds: Object.fromEntries(ids) };
  },
});

/**
 * E2E — efface les apps dont le slug commence par `prefix`, leurs comptes, leurs
 * vidéos et leurs formats, et les apps repérées dont la clé contient `prefix`.
 */
/**
 * e2e : `n` apps en pause, de `padBytes` octets chacune (leur phrase), dont le slug commence par `prefix` — pour voir
 * qu'un passage tient avec une table d'apps à la taille de la prod (le 15/11/2026 : ~400 apps de 1,4 Ko, ~1 900 à venir).
 */
export const e2eBulkApps = e2eMutation({
  args: { prefix: v.string(), n: v.number(), padBytes: v.number() },
  handler: async (ctx, { prefix, n, padBytes }) => {
    const now = Date.now();
    for (let i = 0; i < Math.min(n, 200); i++) {
      const slug = `${prefix}${String(i).padStart(3, "0")}`;
      await ctx.db.insert("radarApps", { slug, name: slug, rivalOf: [], strong: [slug], weak: [], context: [], searches: [], status: "paused", source: "manual", createdAt: now, pitch: "x".repeat(Math.min(padBytes, 8_000)) });
    }
    return null;
  },
});

export const e2eClearNetwork = e2eMutation({
  args: { prefix: v.string() },
  handler: async (ctx, { prefix }) => {
    let n = 0;
    const gone = new Set((await ctx.db.query("radarApps").collect()).filter((a) => a.slug.startsWith(prefix)).map((a) => a._id as string));
    for (const f of await ctx.db.query("radarFormats").collect()) {
      if (f.appIds.some((id) => gone.has(id)) || f.key.includes(prefix)) await ctx.db.delete(f._id);
    }
    for (const c of await ctx.db.query("radarAppCandidates").collect()) {
      if (c.key.includes(prefix) || c.label.toLowerCase().includes(prefix)) await ctx.db.delete(c._id);
    }
    for (const fam of await ctx.db.query("radarHookFamilies").collect()) {
      if (fam.label.includes(prefix)) await ctx.db.delete(fam._id);
    }
    for (const a of await ctx.db.query("radarApps").collect()) {
      if (!a.slug.startsWith(prefix)) continue;
      for (const t of await ctx.db.query("radarTracked").withIndex("by_app", (q) => q.eq("appId", a._id)).collect()) {
        for (const vid of await ctx.db.query("radarTrackedVideos").withIndex("by_account_published", (q) => q.eq("accountId", t._id)).collect()) {
          await ctx.db.delete(vid._id);
        }
        for (const j of await ctx.db.query("radarAccountJudgments").withIndex("by_account", (q) => q.eq("accountId", t._id)).collect()) await ctx.db.delete(j._id);
        await ctx.db.delete(t._id);
      }
      await ctx.db.delete(a._id);
      n++;
    }
    return { deleted: n };
  },
});
