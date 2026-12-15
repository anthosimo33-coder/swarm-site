import { defineTable } from "convex/server";
import { v } from "convex/values";
import { networkSearchValidator } from "./radarNetworkSearch";

/**
 * Les tables du Radar, déménagées de Jarvia (convex/schema.ts) le 20/11/2026, mêmes noms et mêmes index : la copie
 * des données (export de Jarvia, import ici) garde les identifiants et les liens entre tables. Non reprises : les
 * pubs (radarAds), les marques des signaux par projet, l'essai des premiers relevés, les analyses par projet et
 * l'ancien Radar (Apify).
 */
/** Une reprise d'un format (radarFormats) ou d'une idée d'accroche (radarIdeas) : la vidéo et son compte. */
const formatMember = v.object({
  accountId: v.id("radarTracked"),
  handle: v.string(),
  appId: v.id("radarApps"),
  videoId: v.string(),
  publishedAt: v.number(),
  views: v.number(),
  multiplier: v.optional(v.number()),
  hook: v.optional(v.string()), // sa variante du gabarit (ou de l'idée)
  platform: v.optional(v.literal("instagram")),
});

export const radarTables = {
  radarSignals: defineTable({
    // Les Reels Instagram viennent des comptes suivis dont la bio donne l'Instagram
    // (videoId « ig:<code> », pas de courbe).
    platform: v.union(v.literal("tiktok"), v.literal("instagram")),
    videoId: v.string(), // aweme_id
    url: v.string(),
    authorId: v.string(),
    authorHandle: v.string(),
    authorFans: v.number(), // abonnés du compte au dernier relevé
    caption: v.string(),
    lang: v.string(), // fr | pt | es-am | es-es | en | autre (cf langBucket)
    region: v.optional(v.string()), // région TikTok de la vidéo
    publishedAt: v.number(),
    durationSec: v.optional(v.number()),
    coverUrl: v.optional(v.string()), // signée, peut expirer → repli UI
    views: v.number(),
    likes: v.number(),
    comments: v.number(),
    shares: v.number(),
    saves: v.number(),
    ratio: v.number(), // vues ÷ max(abonnés, 100) au dernier relevé
    // Relevés successifs (découverte + courbe), bornés : la courbe de la vidéo.
    snapshots: v.array(v.object({ at: v.number(), views: v.number() })),
    // Prochain relevé de courbe ; absent = hors courbe (pas candidate, ou finie).
    nextCheckAt: v.optional(v.number()),
    // Admise dans la courbe à cette date : une vidéo n'y entre qu'UNE fois.
    curveStartedAt: v.optional(v.number()),
    competitor: v.optional(v.string()), // ANCIEN champ (phase 1) : concurrent reconnu au motif
    // App poussée (réseaux, convex/radarNetworks) et les projets dont elle est
    // concurrente : « Concurrent » se lit par projet, au moment de l'affichage.
    appId: v.optional(v.id("radarApps")),
    appName: v.optional(v.string()),
    appRivalOf: v.optional(v.array(v.string())),
    // Vidéo d'un compte suivi : son compte, et ses vues ÷ la médiane du compte.
    trackedAccountId: v.optional(v.id("radarTracked")),
    multiplier: v.optional(v.number()),
    hook: v.optional(v.string()), // texte à l'écran (réponses non allégées)
    musicTitle: v.optional(v.string()),
    transcript: v.optional(v.string()), // ce qui est dit (3 000 caractères au plus)
    transcribedAt: v.optional(v.number()), // posé même sans texte : on ne repaie pas
    // Page publique lue sans sous-titres natifs à prendre (radarSourcesMath.freeTranscript) : la voie gratuite ne la
    // relit plus, le transcript payant la prend quand son poste est ouvert.
    subtitlesCheckedAt: v.optional(v.number()),
    // Projets déjà prévenus sur Telegram qu'elle part tôt (radarNetworkMath.isEarlyHit).
    earlyAlerted: v.optional(v.array(v.string())),
    foundBy: v.array(v.string()), // recherches qui l'ont remontée (« cette app·fr »)
    firstSeenAt: v.number(),
    lastSeenAt: v.number(),
    // Devenue invisible sur TikTok (convex/radarAvailability) : le motif, et la date du
    // premier constat. Absent : visible, ou jamais contrôlée.
    unavailable: v.optional(
      v.object({
        reason: v.union(v.literal("private"), v.literal("region"), v.literal("removed"), v.literal("review"), v.literal("restricted"), v.literal("other")),
        at: v.number(),
      }),
    ),
    // Dernier contrôle de visibilité, quel qu'en soit le résultat.
    checkedAt: v.optional(v.number()),
  })
    .index("by_video", ["platform", "videoId"])
    .index("by_published", ["publishedAt"])
    .index("by_next_check", ["nextCheckAt"])
    // Contrôle de visibilité : les vidéos d'un compte (le privé vaut pour toutes), et celles déjà invisibles.
    .index("by_author", ["authorHandle"])
    .index("by_unavailable", ["unavailable.reason"])
    // Les vidéos d'un compte suivi (fiche d'un créateur) : son pseudo peut avoir changé, pas ce lien.
    .index("by_tracked", ["trackedAccountId"])
    // Les vidéos jamais contrôlées de la fenêtre du contrôle de visibilité (radarAvailability.dueChecks, 15/12/2026) :
    // elles passent avant toutes les autres, et remplissent seules un passage tant qu'il en reste assez.
    .index("by_checked_published", ["checkedAt", "publishedAt"]),
  radarSettings: defineTable({
    key: v.literal("global"),
    capUsd: v.number(),
    postes: v.array(v.object({ key: v.string(), qty: v.number(), on: v.boolean() })),
    cutOrder: v.array(v.string()),
    alert80: v.boolean(),
    budgetVersion: v.optional(v.number()), // cf radarSignalsMath.BUDGET_VERSION
    alertProjectId: v.optional(v.string()), // ancien canal Telegram de Jarvia (projet) : plus lu depuis le déménagement
    alertedMonth: v.optional(v.string()), // « 2026-11 » : alerte 80 % déjà partie
    discoveryCursor: v.number(), // prochaine recherche de la rotation
    storeCursor: v.optional(v.number()), // prochaine liste des classements App Store (convex/radarStore)
    lastStoreChartsAt: v.optional(v.number()),
    lastStoreChecksAt: v.optional(v.number()),
    lastStoreStop: v.optional(v.string()), // pourquoi le dernier contrôle s'est arrêté avant la fin (TikTok ne répondait plus)
    // Relevé gratuit des comptes (convex/radarFreeMath) : relevés faits sur les pages publiques depuis le début,
    // replis sur le relevé payant, et le dernier passage (un arrêt = TikTok ne servait plus les profils).
    freeReads: v.optional(v.number()),
    freeFallbacks: v.optional(v.number()),
    lastFreeAt: v.optional(v.number()),
    lastFreeOk: v.optional(v.number()),
    lastFreeFallback: v.optional(v.number()),
    // Les comptes ratés au dernier passage, par raison (radarFreeMath.FreeWhy) : profil absent, privé ou vide (erreur
    // de relevé sans crédit), refusé, page de vidéo illisible, liste trouée (au payant).
    lastFreeWhy: v.optional(v.record(v.string(), v.number())),
    lastFreeStop: v.optional(v.string()),
    // Comptes que la voie gratuite n'a pas eu le temps de prendre au dernier passage, et qui attendent le suivant
    // (au lieu d'être relevés en payant, cf radarFreeMath.overflowToPay).
    lastFreeWaiting: v.optional(v.number()),
    // Place de marché de campagnes (convex/radarMarket) : campagnes connues, lues, jugées ; dernier passage et son arrêt.
    marketSeen: v.optional(v.number()),
    marketRead: v.optional(v.number()),
    marketJudged: v.optional(v.number()),
    lastMarketAt: v.optional(v.number()),
    lastMarketStop: v.optional(v.string()),
    storeSeen: v.optional(v.number()), // apps vues dans les classements depuis le début
    storeChecked: v.optional(v.number()), // contrôles TikTok faits depuis le début
    curveDay: v.optional(v.string()), // jour (Paris) du compteur d'admissions
    curveAdmitted: v.number(), // vidéos admises dans la courbe ce jour-là
    creditsRemaining: v.optional(v.number()), // solde ScrapeCreators au dernier appel
    creditsSeenAt: v.optional(v.number()),
    // Le solde Litescrape (14/12/2026, convex/radar/litescrapeApi) en appels restants, lu gratuitement en tête des
    // passages qui l'utilisent, l'heure de la lecture, et sa dernière erreur.
    lsRemaining: v.optional(v.number()),
    lsSeenAt: v.optional(v.number()),
    lsLastError: v.optional(v.string()),
    // Jours (Paris) des dernières alertes Telegram du solde Litescrape (radarSignalsMath.lsAlert) : « moins de
    // LS_LOW_CALLS appels », « épuisé ».
    lsLowAlertDay: v.optional(v.string()),
    lsDryAlertDay: v.optional(v.string()),
    // Le solde TikHub (bascule du 20/11/2026), lu gratuitement (`get_user_info`) : payé et crédit gratuit en dollars,
    // l'heure de la lecture, et ce que le Radar a dépensé chez TikHub depuis (le solde estimé en est une borne basse).
    thBalanceUsd: v.optional(v.number()),
    thFreeUsd: v.optional(v.number()),
    thSeenAt: v.optional(v.number()),
    thSpentSinceUsd: v.optional(v.number()),
    // Les lots de dépense TikHub qui font `thSpentSinceUsd`, avec l'heure de leur écriture (radarSignalsMath.SpentLot) :
    // un solde plus frais garde ceux écrits depuis sa lecture (20/11/2026). Absent : écrit avant ce suivi.
    thSpentLots: v.optional(v.array(v.object({ at: v.number(), usd: v.number() }))),
    // Le dernier refus « solde insuffisant » (HTTP 402) : quand, sur quelle route ; la dernière erreur TikHub.
    thDryAt: v.optional(v.number()),
    thDryRoute: v.optional(v.string()),
    thLastError: v.optional(v.string()),
    // La porte de repli (radarProviders.FALLBACK_SC_PER_DAY) : les replis chez ScrapeCreators pris ce jour-là (Paris),
    // tous passages, AVANT l'appel (radarSignals.claimFallback) — les passages en parallèle se partagent le quota.
    thFallbackDay: v.optional(v.string()),
    thFallbackClaims: v.optional(v.number()),
    // Les tarifs des routes TikHub du Radar (`get_all_endpoints_info`), relus au plus une fois par jour.
    thPrices: v.optional(v.array(v.object({ route: v.string(), usd: v.number(), free: v.boolean() }))),
    thPricesAt: v.optional(v.number()),
    lowCreditsAlertDay: v.optional(v.string()), // jour (Paris) de la dernière alerte « moins de 3 jours de crédits »
    // Rattrapage des idées d'accroches (convex/radar/radarIdeas) : les vidéos des 45 jours d'avant leur mise en route,
    // mises en file par pages de l'index by_published, à partir de `from` ; `done` une fois au bout.
    ideaBackfill: v.optional(v.object({ from: v.number(), cursor: v.union(v.string(), v.null()), done: v.boolean() })),
    reserveAlertDay: v.optional(v.string()), // jour (Paris) de la dernière alerte « réserve atteinte »
    economieAlertDay: v.optional(v.string()), // jour (Paris) de la dernière alerte « palier économie » (radarSignalsMath.creditTier)
    survieAlertDay: v.optional(v.string()), // jour (Paris) de la dernière alerte « palier survie »
    accountsLeaseUntil: v.optional(v.number()), // un passage de relevé de comptes tourne jusqu'à cette heure (verrou)
    accountsRerun: v.optional(v.boolean()), // un passage a été demandé pendant qu'un autre tournait : relancé à sa fin
    seedsAt: v.optional(v.number()), // dernier alignement des apps de départ sur le code (radarNetworks.seedApps, une fois par heure)
    rejudgeCursor: v.optional(v.string()), // où reprend le rejugement des comptes en pause (convex/radarNetworks)
    // Le miroir des motifs des apps (radarAppRules, 14/12/2026) : complet et tenu à jour depuis la dernière
    // réconciliation finie (convex/radar/radarAppRules) ; sans lui, ses lecteurs relisent radarApps comme avant.
    appRulesReady: v.optional(v.boolean()),
    appRulesCheckedAt: v.optional(v.number()), // fin de la dernière réconciliation
    appRulesFixed: v.optional(v.number()), // lignes corrigées par elle (un écrivain oublié s'y verrait)
    // La version des lignes que la dernière réconciliation finie a tenue (radarAppRules.MIRROR_VERSION) : absente, la 1
    // (sans `merged`). Un lecteur d'un champ d'une version plus récente relit radarApps tant qu'elle n'est pas passée.
    appRulesV: v.optional(v.number()),
    judgeCursor: v.optional(v.string()), // où reprend le jugement IA des comptes à preuve faible (convex/radarJudge)
    judgeCursorV: v.optional(v.number()), // la version du parcours en cours ; une autre version repart du début
    judgeApplyOn: v.optional(v.boolean()), // ancien interrupteur (#519) : plus lu, seuls les verdicts relus agissent
    reviewV: v.optional(v.number()), // version de la liste relue parcourue (radarJudgeReview.REVIEW_VERSION)
    reviewAt: v.optional(v.number()), // où en est le parcours de la liste relue
    judgeChainAt: v.optional(v.number()), // dernier passage enchaîné du jugement (radarJudgeMath.chainNext) ; la tâche de 30 min lui cède
    // La reprise des marques à slogan dans la file des contrôles (radarStore.requeueRetagged) : où elle en est, et sa fin.
    storeRetagCursor: v.optional(v.string()),
    storeRetagDoneAt: v.optional(v.number()),
    // La reprise des apps des classements « preuve insuffisante » pour l'essai (radarAuto.requeueTrialCandidates).
    trialRequeueCursor: v.optional(v.string()),
    trialRequeueDoneAt: v.optional(v.number()),
    // La reprise des apps des classements qui sont une app déjà suivie (radarAuto.requeueStoreTwins, 20/11/2026).
    storeTwinCursor: v.optional(v.string()),
    storeTwinRequeueDoneAt: v.optional(v.number()),
    // Le rattrapage du 20/11/2026 (radarAuto.repair2011) : tournures écartées des motifs, doublons fondus.
    repair2011DoneAt: v.optional(v.number()),
    // Les curseurs recopiés de Jarvia remis à zéro (radarAuto.resetCopiedCursors, 20/11/2026).
    cursorsReset2011At: v.optional(v.number()),
    // La mise en attente du 25/11/2026 (radarAuto.holdListTail) : quand elle a eu lieu, et combien d'apps elle a mises de côté.
    holdTail2511At: v.optional(v.number()),
    holdTail2511Held: v.optional(v.number()),
    lastDiscoveryAt: v.optional(v.number()),
    lastCurveAt: v.optional(v.number()),
    lastAccountsAt: v.optional(v.number()),
    lastNetworkAt: v.optional(v.number()),
    lastInstaAt: v.optional(v.number()),
    lastTranscriptAt: v.optional(v.number()),
    lastAdsAt: v.optional(v.number()),
    lastError: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
  radarApps: defineTable({
    slug: v.string(),
    name: v.string(),
    rivalOf: v.array(v.string()), // slugs de projets
    // Ce que l'équipe d'un projet a décidé à la main (« concurrente » ou non) : `rivalOf` en
    // tient compte, et la liste de départ ne l'écrase pas (radarNetworkMath.effectiveRivalOf).
    rivalByHand: v.optional(v.array(v.object({ project: v.string(), rival: v.boolean() }))),
    strong: v.array(v.string()),
    weak: v.array(v.string()),
    context: v.array(v.string()),
    // Tournures courantes qui contiennent le nom sans le citer (radarNetworkMath.AppRule.not).
    not: v.optional(v.array(v.string())),
    searches: v.array(v.string()), // mots-clés, « #hashtag »
    status: v.union(v.literal("active"), v.literal("paused")),
    // Mise en pause d'office parce qu'elle n'est ni une app, ni un SaaS, ni un jeu mobile (radarJudgeMath.outOfScope,
    // définition du 14/11/2026). Remise en route à la main : `scopeByHand`, plus jamais remise en pause pour ce motif.
    // « essai » : suivie à l'essai (radarAutoMath.trialDecision), sa recherche n'a pas prouvé assez de comptes créateurs.
    // « attente » : à l'essai et jamais cherchée, mise de côté pour l'instant (radarAutoMath.holdsForNow, 25/11/2026) ;
    // remise en route à la main, elle repart comme une app à l'essai jamais cherchée.
    pausedReason: v.optional(v.union(v.literal("perimetre"), v.literal("essai"), v.literal("attente"))),
    scopeByHand: v.optional(v.boolean()),
    // Suivie À L'ESSAI depuis (15/11/2026) : une app des classements à deux comptes créateurs, que sa recherche de
    // réseau doit prouver avant qu'elle compte. Effacé quand elle est gardée ; Swarm ne la voit pas avant.
    trialSince: v.optional(v.number()),
    source: v.union(v.literal("seed"), v.literal("manual")),
    networkSearchedAt: v.optional(v.number()),
    // Sa recherche COMPLÈTE est faite (radarNetworkMath.needsDeepSearch) : les suivantes sont courtes.
    deepSearchedAt: v.optional(v.number()),
    // La recherche du réseau en cours, ou la dernière (cf radarNetworkMath.NetworkSearchState).
    networkSearch: v.optional(networkSearchValidator),
    // Chacun de ses hashtags à sa dernière recherche PAYÉE réussie : le compteur de sa page publique lu avant, les vidéos
    // que la recherche a rendues et quand (`paid`, `at` : « absent » ne saute que si elle était vide, depuis moins de
    // 21 jours), et la mesure des règles « absent » (`recheck` : sautés puis repayés), « compteur inchangé » et
    // « complet » (radarNetworkMath.hashtagGate, TagCount, 20/11/2026).
    tagCounts: v.optional(
      v.array(
        v.object({
          tag: v.string(),
          videos: v.optional(v.number()),
          paid: v.optional(v.number()),
          at: v.number(),
          absent: v.optional(v.number()),
          absentVideos: v.optional(v.number()),
          recheck: v.optional(v.number()),
          recheckVideos: v.optional(v.number()),
          same: v.optional(v.number()),
          sameFound: v.optional(v.number()),
          sameUpdated: v.optional(v.number()),
          complete: v.optional(v.number()),
          completeOut: v.optional(v.number()),
        }),
      ),
    ),
    adsSearchedAt: v.optional(v.number()), // bibliothèques de pubs TikTok et Meta
    trackedCount: v.optional(v.number()), // comptes de son réseau (cf radarSignals.attachAccount)
    // Le résumé de son réseau pour l'onglet Comptes suivis (radarNetworkMath.appNet), refait quand ses
    // comptes changent puis chaque heure : l'écran ne relit plus tous les comptes suivis.
    net: v.optional(
      v.object({
        accounts: v.number(),
        active: v.number(),
        // Comptes en pause « hors sujet » : ils ne comptent pas dans le plafond de comptes de l'app.
        offTopic: v.optional(v.number()),
        posts7d: v.number(),
        best: v.optional(v.object({ handle: v.string(), url: v.string(), views: v.number(), multiplier: v.number(), publishedAt: v.number() })),
        countries: v.optional(v.array(v.object({ code: v.string(), accounts: v.number() }))),
        at: v.number(),
      }),
    ),
    // ── La fiche de l'app (13/11/2026), pour Swarm ──────────────────────────────────────────────────────────────
    // Sa niche et ce qu'elle fait en une phrase : posées à la main (radarNicheMath.NICHE_BY_HAND) ou par l'IA.
    niche: v.optional(v.string()),
    pitch: v.optional(v.string()),
    nicheBy: v.optional(v.union(v.literal("hand"), v.literal("ai"))),
    nicheAt: v.optional(v.number()),
    // Ce qu'est le produit, jugé par l'IA (convex/radarJudge, phase A du lot 4 : rangé, RIEN ne le lit pour décider).
    nature: v.optional(
      v.object({
        digital: v.boolean(),
        kind: v.union(v.literal("app"), v.literal("saas"), v.literal("jeu_mobile"), v.literal("jeu"), v.literal("ecommerce"), v.literal("marque"), v.literal("media"), v.literal("autre")),
        aboutIt: v.union(v.literal("oui"), v.literal("non"), v.literal("incertain")),
        why: v.string(),
      }),
    ),
    natureAt: v.optional(v.number()),
    natureV: v.optional(v.number()), // version des définitions de son jugement (radarJudgeMath.NATURE_VERSION)
    // Dernière fois que ses apps sœurs (les autres apps de son éditeur) ont été demandées à l'App Store (radarStore).
    siblingsAt: v.optional(v.number()),
    // Sa fiche App Store, quand elle vient des classements.
    store: v.optional(v.object({ storeId: v.string(), artist: v.string(), genre: v.string(), released: v.string() })),
    // Ce qu'elle paie aux créateurs, quand elle vient d'une place de marché de campagnes.
    market: v.optional(
      v.object({
        source: v.string(),
        productKind: v.union(v.literal("app"), v.literal("software")),
        org: v.string(),
        campaignUrl: v.string(),
        campaigns: v.number(),
        creators: v.number(),
        views: v.number(),
        spentCents: v.number(),
        rateCents: v.optional(v.number()),
        about: v.optional(v.string()),
      }),
    ),
    // Doublon fondu dans une autre app (radarNetworkMath.SeedApp.formerSlugs) : ses comptes
    // l'ont rejointe, elle n'est plus listée ; elle reste pour ce qui la désigne encore.
    mergedInto: v.optional(v.id("radarApps")),
    // Réseau passé en privé (radarAvailabilityMath.darkStep) : comptes privés annoncés à la dernière alerte,
    // et comptés au passage précédent (on ne prévient que d'un nombre stable).
    darkAlerted: v.optional(v.number()),
    darkSeen: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    // Les apps qui ont des comptes (ou pas encore de compteur) : celles que le compteur des places lit
    // (radarSignals.trackedCounts, 20/11/2026).
    .index("by_tracked_count", ["trackedCount"])
    // Les apps en pause d'un motif donné (« perimetre ») : le périmètre relu ne relit plus toutes les apps en pause
    // (radarJudge.perimeterApps, 14/12/2026).
    .index("by_status_reason", ["status", "pausedReason"])
    // Les apps dont la fiche est à demander (radarFiche.ficheWork, 14/12/2026) : jamais demandée (`nicheAt` absent),
    // ou sans phrase et demandée il y a plus de 7 jours — au lieu de toute la table.
    .index("by_niche_at", ["nicheAt"])
    .index("by_pitch_niche", ["pitch", "nicheAt"])
    // Leviers neutres de la facture Convex (15/12/2026) : chaque tâche ne lit plus que les apps qu'elle peut retenir.
    // Les apps actives à l'essai (radarAuto.settleTrials : ~50 apps sur ~2 500).
    .index("by_status_trial", ["status", "trialSince"])
    // Les apps actives dont la nature est à juger (radarJudge.natureWork) : par version du jugement, puis par date.
    .index("by_status_nature", ["status", "natureV", "natureAt"])
    // Les apps actives dont les apps sœurs sont à demander (radarStore.siblingsWork) : jamais regardées et qui ont une
    // fiche App Store, ou regardées il y a longtemps.
    .index("by_status_siblings", ["status", "siblingsAt", "store.storeId"]),
  // MIROIR de radarApps (14/12/2026, facture Convex) : de chaque app, ce que lisent les relevés de comptes et le compteur
  // des places — ses motifs (radarSignals.appLite), son compteur de comptes et ses comptes « hors sujet ». Une ligne
  // pèse ~0,2 Ko, l'app entière ~1 Ko (fiche, réseau, recherches, hashtags) : `appRules` relisait 2,3 Mo par appel pour
  // 20 % de ce qu'il lit. Tenu à jour par chaque écriture d'une app (convex/radar/functions.ts, withAppMirror),
  // réconcilié chaque jour (radarAppRules.reconcile) ; ses lecteurs ne le lisent qu'une fois déclaré complet
  // (radarSettings.appRulesReady).
  radarAppRules: defineTable({
    appId: v.id("radarApps"),
    appAt: v.number(), // `_creationTime` de l'app : l'ordre de la table (la première citée l'emporte)
    status: v.union(v.literal("active"), v.literal("paused")),
    name: v.string(),
    rivalOf: v.array(v.string()),
    strong: v.array(v.string()),
    weak: v.array(v.string()),
    context: v.array(v.string()),
    not: v.optional(v.array(v.string())),
    trackedCount: v.optional(v.number()), // radarApps.trackedCount
    offTopic: v.optional(v.number()), // radarApps.net.offTopic
    // L'app est un doublon fondu dans une autre (radarApps.mergedInto posé) : version 2 du miroir (15/12/2026), lue
    // seulement une fois une réconciliation de cette version finie (radarSettings.appRulesV).
    merged: v.optional(v.literal(true)),
  })
    .index("by_app", ["appId"])
    .index("by_tracked_count", ["trackedCount"])
    // Les lignes des apps actives (radarAppRules.rulesFromMirror, 15/12/2026) : les ~1 300 actives sans les ~1 200 en pause.
    .index("by_status", ["status"]),
  // LE COMPTE DES PLACES (15/12/2026, facture Convex) : la somme, sur les lignes du miroir radarAppRules, des places que
  // les apps prennent (comptes moins comptes « hors sujet », cf radarSignals.trackedCounts), et celle des apps qui ne
  // sont concurrentes d'aucun projet. Une seule ligne (`key` « global »), tenue dans la même transaction que chaque
  // ligne du miroir (convex/radar/radarAppRulesSync, notePlaces), recalculée par la réconciliation de chaque jour.
  // Sans elle, le compteur des places relit les ~1 600 lignes des apps qui ont des comptes (0,4 Mo) à chaque page de
  // recherche qui croise un auteur pas encore suivi.
  radarPlaces: defineTable({
    key: v.literal("global"),
    total: v.number(),
    others: v.number(),
    at: v.number(), // posé (premier calcul complet), ou corrigé par une réconciliation
    fixed: v.optional(v.number()), // écart corrigé par la dernière réconciliation qui en a trouvé un : il doit rester à 0
  }).index("by_key", ["key"]),
  radarTracked: defineTable({
    platform: v.literal("tiktok"),
    handle: v.string(),
    appId: v.id("radarApps"),
    status: v.union(v.literal("active"), v.literal("paused")),
    // caption : une légende cite l'app ; manual : ajouté dans l'écran ; seed :
    // ambassadrice vérifiée du sourcing (convex/radarSeedAccounts).
    matchedBy: v.union(v.literal("caption"), v.literal("manual"), v.literal("seed")),
    // Mis en pause automatiquement. « offTopic » : ses vidéos lues ne citent pas (assez) l'app. « vetting » : trouvé
    // par une recherche, il attend le filtre d'entrée (convex/radarVet) — ni relevé, ni montré.
    pausedReason: v.optional(v.union(v.literal("offTopic"), v.literal("vetting"))),
    // Prouvé (filtre d'entrée, contrôle des classements, ajout à la main). Sans cette date, un compte jamais
    // relevé est jugé à son premier relevé : pas assez de vidéos qui citent l'app → en pause.
    proofAt: v.optional(v.number()),
    // Depuis quand il attend le filtre d'entrée. Son prochain relevé (`nextReadAt`) n'est pas touché par l'attente :
    // un compte revérifié reprend son rythme, il n'est pas relevé d'office à sa sortie.
    vetAt: v.optional(v.number()),
    // Réactivé à la main après une telle pause : plus jamais remis en pause pour ce motif.
    keptByHand: v.optional(v.boolean()),
    fans: v.number(),
    bio: v.optional(v.string()), // au dernier relevé
    // Le pays d'où il publie : le plus fréquent parmi ses vidéos relevées (radarNetworkMath.accountCountry).
    country: v.optional(v.string()),
    // Son Instagram, lu dans sa bio (cf radarNetworkMath.igHandleFromBio), relevé à part.
    igHandle: v.optional(v.string()),
    lang: v.optional(v.string()), // langue de ses vidéos TikTok, reprise pour ses Reels
    igFans: v.optional(v.number()),
    igMedianViews: v.optional(v.number()),
    igReadAt: v.optional(v.number()),
    igNextReadAt: v.optional(v.number()),
    igReadErrors: v.optional(v.number()),
    igPosts7d: v.optional(v.number()),
    igBest7d: v.optional(v.object({ code: v.string(), url: v.string(), views: v.number(), multiplier: v.number(), publishedAt: v.number() })),
    medianViews: v.optional(v.number()),
    videosSeen: v.number(),
    lastPostAt: v.optional(v.number()),
    readAt: v.optional(v.number()),
    nextReadAt: v.number(),
    readErrors: v.number(),
    // La vidéo la plus récente qu'on avait de lui, qu'un relevé payant « trou » n'a pas retrouvée (supprimée) : elle
    // ne déclenche plus de relevé payant (radarFreeMath.listGap).
    gapChecked: v.optional(v.string()),
    // Sa vidéo TikTok la plus récente parmi ses 6 dernières vidéos rangées, posée par chaque relevé (TikTok et
    // Instagram) : la voie gratuite la reçoit avec le compte dû (radarNetworks.dueAccounts) au lieu de la relire
    // (`freeNewest`, ~15 000 lectures par jour, 14/12/2026). `null` : aucune ; absent : pas encore posée (relue).
    newest: v.optional(v.union(v.null(), v.object({ videoId: v.string(), publishedAt: v.number() }))),
    // Le passage où son relevé gratuit a échoué (profil refusé, page de vidéo illisible) : il attend le suivant au lieu
    // du relevé payant, qui ne part qu'au second échec d'affilée (radarFreeMath.holdMisses). Effacé par tout relevé
    // réussi, gratuit ou payant, et par une erreur de relevé.
    freeMissAt: v.optional(v.number()),
    // Créateur généraliste payé une ou deux fois pour l'app (jugement de l'IA, radarJudgeMath.verdictAction) : pas un
    // créateur de l'app, mais sa vidéo compte dans ses vues, étiquetée « placement payé ». Il reste relevé.
    placement: v.optional(v.boolean()),
    // Agrégats tenus à chaque relevé : l'écran lit les comptes, jamais leurs vidéos.
    posts7d: v.optional(v.number()),
    best7d: v.optional(
      v.object({ videoId: v.string(), url: v.string(), views: v.number(), multiplier: v.number(), publishedAt: v.number(), hook: v.optional(v.string()) }),
    ),
    addedAt: v.number(),
    // Ce que ses 30 dernières vidéos rangées disent de son lien à son app, sans l'heure (radarVetMath.linkFacts), posé par
    // chaque relevé (TikTok et Instagram, 15/12/2026) : l'export vers Kopycat en tire son verdict au lieu de relire ses
    // vidéos. `key` : l'app et ses motifs d'alors (radarVetMath.linkKey) ; `readAt`, `igReadAt` : ceux du compte au même
    // relevé (un relevé qui ne range pas de résumé, celui du code d'avant, les change). L'un ou l'autre ne vaut plus, ou
    // absent : vidéos relues.
    videoLink: v.optional(
      v.object({
        key: v.number(),
        readAt: v.optional(v.number()),
        igReadAt: v.optional(v.number()),
        citeAt: v.optional(v.number()),
        quiet: v.optional(v.boolean()),
        proven: v.optional(v.boolean()),
      }),
    ),
  })
    .index("by_handle", ["platform", "handle"])
    .index("by_app", ["appId"])
    .index("by_due", ["status", "nextReadAt"])
    .index("by_ig_due", ["status", "igNextReadAt"])
    // L'onglet Créateurs lit les comptes d'une langue, jamais tous les comptes suivis.
    .index("by_lang", ["lang", "status"])
    // La file du filtre d'entrée : les comptes « vetting », les plus anciens d'abord.
    .index("by_paused", ["pausedReason", "nextReadAt"]),
  radarRejected: defineTable({
    handle: v.string(),
    appId: v.id("radarApps"),
    at: v.number(),
  })
    .index("by_handle_app", ["handle", "appId"])
    .index("by_at", ["at"]),
  radarAccountJudgments: defineTable({
    accountId: v.id("radarTracked"),
    appId: v.id("radarApps"),
    handle: v.string(),
    weak: v.string(), // pourquoi sa preuve est faible (radarJudgeMath.WeakWhy)
    proof: v.object({ by: v.union(v.string(), v.null()), cites: v.number(), of: v.number() }),
    verdict: v.union(v.literal("pousse"), v.literal("autre_app"), v.literal("sans_rapport"), v.literal("placement"), v.literal("incertain")),
    other: v.optional(v.string()), // l'autre produit qu'il pousse (« autre_app »)
    why: v.string(),
    at: v.number(),
    v: v.optional(v.number()), // version des définitions (radarJudgeMath.JUDGE_VERSION) ; absent = v1, qui ne compte plus
    // Le verdict de l'IA quand le Radar ne l'a pas gardé tel quel (radarJudgeMath.settledVerdict).
    aiVerdict: v.optional(v.union(v.literal("pousse"), v.literal("autre_app"), v.literal("sans_rapport"), v.literal("placement"), v.literal("incertain"))),
    // Appliqué (phase B) : ce qui a été fait (radarJudgeMath.VerdictAction.kind) et quand.
    appliedAt: v.optional(v.number()),
    applied: v.optional(v.string()),
    // Le verdict RELU appliqué (radarJudgeReview) ; absent = appliqué avant la relecture, ou jamais.
    reviewed: v.optional(v.union(v.literal("pousse"), v.literal("autre_app"), v.literal("sans_rapport"), v.literal("placement"), v.literal("incertain"))),
    reviewedOther: v.optional(v.string()),
  })
    .index("by_account", ["accountId"])
    .index("by_applied", ["appliedAt"]),
  radarTrackedVideos: defineTable({
    accountId: v.id("radarTracked"),
    appId: v.id("radarApps"),
    platform: v.optional(v.literal("instagram")), // absent = TikTok ; videoId « ig:<code> »
    videoId: v.string(),
    publishedAt: v.number(),
    views: v.number(),
    snapshots: v.array(v.object({ at: v.number(), views: v.number() })),
    lastSeenAt: v.number(),
    caption: v.optional(v.string()), // 300 caractères au plus
    hook: v.optional(v.string()), // texte à l'écran
    hookKey: v.optional(v.string()), // GABARIT du hook, cf radarNetworkMath.hookTemplate
    // L'IDÉE de son accroche dans son app (convex/radar/radarIdeas), une fois rangée par l'IA : son relevé tient à jour
    // la reprise de l'idée, comme celle de son gabarit.
    ideaId: v.optional(v.id("radarIdeas")),
    musicId: v.optional(v.string()),
    musicTitle: v.optional(v.string()),
    region: v.optional(v.string()), // pays de création de la vidéo d'après TikTok (« FR »)
    // Miniature : URL signée par TikTok, qui expire. Plus écrite depuis le 14/12/2026 (radarNetworks.dropCover : aucun
    // lecteur, l'export l'omet depuis le 15/11) ; retirée au relevé suivant, ou par radarNetworks.clearTrackedCovers.
    coverUrl: v.optional(v.string()),
  })
    .index("by_account_published", ["accountId", "publishedAt"])
    // L'export vers Swarm par groupes d'apps (`/swarm/export?…&apps=…`, 15/11/2026).
    .index("by_app", ["appId"])
    .index("by_video", ["videoId"])
    .index("by_hook", ["hookKey"])
    .index("by_music", ["musicId"])
    // La purge des vidéos de plus de 6 mois (radarNetworks.purgeOldVideos), ajouté dans Kopycat le 20/11/2026.
    .index("by_published", ["publishedAt"]),
  radarFormats: defineTable({
    kind: v.union(v.literal("hook"), v.literal("sound")),
    key: v.string(), // hookKey, ou id du son
    label: v.string(), // le hook tel qu'écrit, ou le titre du son
    members: v.array(formatMember),
    accountCount: v.number(), // comptes distincts
    appIds: v.array(v.id("radarApps")),
    maxViews: v.number(),
    lastPostAt: v.number(), // dernière publication d'un membre
    firstSeenAt: v.number(),
    alertedProjects: v.optional(v.array(v.string())), // slugs déjà prévenus sur Telegram
    // Sa famille d'une langue à l'autre (hooks seulement), rangée par Claude Haiku
    // (convex/radarFamilies) ; `familyCheckedAt` : déjà rangé, on ne repaie pas.
    familyId: v.optional(v.id("radarHookFamilies")),
    familyCheckedAt: v.optional(v.number()),
    lang: v.optional(v.string()), // langue de la majorité de ses comptes, au rangement
    // Format d'une IDÉE d'accroche (clé « idee:<id> », convex/radar/radarIdeas) : toutes les vidéos qu'elle range
    // (400 au plus), pour que Kopycat écarte les formats de gabarit qu'elle couvre déjà (radarModels).
    videos: v.optional(v.array(v.string())),
  })
    .index("by_key", ["kind", "key"])
    .index("by_shared", ["accountCount", "lastPostAt"])
    .index("by_last", ["lastPostAt"]),
  // Les IDÉES d'accroches d'une app (convex/radar/radarIdeas, 24/11/2026) : ses accroches rangées par Claude Haiku,
  // quelle que soit leur tournure. Une idée reprise par deux comptes au moins a son format dans radarFormats (`formatId`).
  radarIdeas: defineTable({
    appId: v.id("radarApps"),
    label: v.string(), // l'idée, en français, 8 mots au plus
    examples: v.array(v.string()), // ses variantes les plus vues, montrées au modèle
    members: v.array(formatMember), // ses reprises montrées (40 au plus, la meilleure de chaque compte d'abord)
    videoIds: v.array(v.string()), // toutes ses vidéos (400 au plus)
    accountIds: v.array(v.string()), // tous ses comptes (400 au plus)
    accountCount: v.number(),
    lastPostAt: v.number(),
    createdAt: v.number(),
    lastSeenAt: v.number(), // dernière vidéo rangée dedans
    formatId: v.optional(v.id("radarFormats")),
  })
    .index("by_app_last", ["appId", "lastSeenAt"])
    .index("by_last", ["lastSeenAt"]),
  // Les vidéos qui attendent d'être rangées dans une idée : à leur entrée (relevé), ou au premier passage (rattrapage
  // des 45 derniers jours). `dueAt` : quand la reprendre (une vidéo sans texte attend la lecture de sa miniature).
  radarIdeaQueue: defineTable({
    videoId: v.string(),
    appId: v.id("radarApps"),
    dueAt: v.number(),
    tries: v.number(),
  })
    .index("by_due", ["dueAt"])
    .index("by_app_due", ["appId", "dueAt"])
    .index("by_video", ["videoId"]),
  radarHookFamilies: defineTable({
    label: v.string(), // l'idée, en français, 8 mots au plus
    examples: v.array(v.object({ text: v.string(), lang: v.string() })),
    createdAt: v.number(),
    lastSeenAt: v.number(), // dernière variante rangée dedans
  }).index("by_last", ["lastSeenAt"]),
  radarAppCandidates: defineTable({
    key: v.string(), // « @<id TikTok> », le domaine, « store:<id App Store> » ou « market:<produit> »
    // « store » : une app des classements App Store dont le hashtag porte des comptes créateurs (convex/radarStore).
    // « market » : une app ou un logiciel qui paie des créateurs sur une place de marché de campagnes (convex/radarMarket).
    // « hashtag » : le hashtag d'une vidéo de produit web (« ce site », « diese Seite »…, radarDiscoveryQueries.WEB_QUERIES).
    // « ia » : une app que des comptes suivis poussent à la place de la leur, d'après le jugement de l'IA (radarJudge).
    kind: v.union(v.literal("mention"), v.literal("domain"), v.literal("store"), v.literal("market"), v.literal("hashtag"), v.literal("ia"), v.literal("liste")),
    label: v.string(),
    authors: v.array(v.string()), // pseudos qui la citent (50 au plus)
    authorCount: v.number(),
    fromApps: v.array(v.id("radarApps")), // apps des comptes suivis qui la citent
    examples: v.array(v.object({ handle: v.string(), url: v.string() })),
    status: v.union(v.literal("new"), v.literal("ignored"), v.literal("followed")),
    firstSeenAt: v.number(),
    lastSeenAt: v.number(),
    // Le suivi d'office l'a regardée (convex/radarAuto) : suivie, ou laissée proposée avec la raison.
    autoAt: v.optional(v.number()),
    autoNote: v.optional(v.string()),
    // App d'une liste importée (radarAuto.importListCandidates, 15/11/2026) : la liste d'où elle vient, sa catégorie.
    liste: v.optional(v.object({ source: v.string(), category: v.optional(v.string()) })),
    // Mention ou site trié par l'IA (radarAutoMath.triageAnswer, 15/11/2026) : ce que c'est, et le nom du produit.
    triage: v.optional(v.object({ at: v.number(), kind: v.union(v.literal("app"), v.literal("software"), v.literal("game"), v.literal("other")), name: v.string() })),
    // L'app suivie qu'elle est devenue : sa fiche (App Store, campagne) y est recopiée, et tenue à jour.
    appId: v.optional(v.id("radarApps")),
    ficheAt: v.optional(v.number()),
    // Une app des classements : sa fiche, le hashtag qui la prouve, et pourquoi chaque compte est un compte créateur.
    store: v.optional(
      v.object({
        storeId: v.string(),
        artist: v.string(),
        genre: v.string(),
        released: v.string(),
        tag: v.string(),
        tagVideos: v.number(),
        tagViews: v.number(),
        creators: v.array(v.object({ handle: v.string(), why: v.union(v.literal("handle"), v.literal("bio"), v.literal("half")) })),
      }),
    ),
    // Un produit payé à la vue : sa nature, ses campagnes additionnées, et la campagne où le lire.
    market: v.optional(
      v.object({
        source: v.string(),
        productKind: v.union(v.literal("app"), v.literal("software")),
        handle: v.string(), // son pseudo, quand une campagne le donne
        org: v.string(), // la marque ou l'agence qui paie
        campaignUrl: v.string(),
        campaigns: v.number(),
        creators: v.number(),
        views: v.number(),
        spentCents: v.number(),
        rateCents: v.optional(v.number()), // ce que rapportent 1 000 vues
        about: v.optional(v.string()), // la description de sa campagne la plus vue
      }),
    ),
  })
    .index("by_key", ["key"])
    .index("by_status_count", ["status", "authorCount"])
    .index("by_kind_status_count", ["kind", "status", "authorCount"])
    // Les apps repérées jamais regardées par le suivi d'office (`autoAt` absent), les plus prouvées d'abord.
    .index("by_kind_status_auto", ["kind", "status", "autoAt", "authorCount"])
    // Les mentions et sites TRIÉS par l'IA pas encore regardés par le suivi d'office : sans eux, le suivi d'office ne
    // relit plus les 200 plus citées (radarAuto.pickCandidates, 14/12/2026).
    .index("by_kind_status_auto_triage", ["kind", "status", "autoAt", "triage.at"])
    .index("by_last", ["lastSeenAt"]),
  radarNamingStats: defineTable({
    day: v.string(), // « 2026-11-13 », jour de Paris
    videos: v.number(), // vidéos lues
    small: v.number(), // dont celles de petits comptes
    known: v.array(v.object({ slug: v.string(), videos: v.number(), authors: v.array(v.string()) })),
  }).index("by_day", ["day"]),
  radarMarketCampaigns: defineTable({
    source: v.string(),
    campaignId: v.string(),
    url: v.string(),
    firstSeenAt: v.number(),
    nextReadAt: v.number(),
    // new : pas encore lue ; read : lue, pas encore jugée ; judged : son produit est dit.
    stage: v.union(v.literal("new"), v.literal("read"), v.literal("judged")),
    readAt: v.optional(v.number()),
    name: v.optional(v.string()),
    org: v.optional(v.string()),
    description: v.optional(v.string()),
    launchedAt: v.optional(v.number()),
    rateCents: v.optional(v.number()),
    creators: v.optional(v.number()),
    views: v.optional(v.number()),
    spentCents: v.optional(v.number()),
    handles: v.optional(v.array(v.string())), // comptes TikTok de ses meilleurs clips
    judgedAt: v.optional(v.number()),
    kind: v.optional(v.union(v.literal("app"), v.literal("software"), v.literal("game"), v.literal("other"))),
    product: v.optional(v.string()),
    productHandle: v.optional(v.string()),
    // La clé de l'app repérée qu'elle nourrit (radarMarketMath.marketCandidateKey), pour une app ou un logiciel.
    candidateKey: v.optional(v.string()),
  })
    .index("by_campaign", ["source", "campaignId"])
    .index("by_due", ["nextReadAt"])
    .index("by_stage", ["stage"])
    .index("by_candidate", ["candidateKey"]),
  radarStoreApps: defineTable({
    storeId: v.string(),
    name: v.string(),
    artist: v.string(),
    genre: v.string(),
    released: v.string(), // « 2025-08-14 », vide si le classement ne la donne pas
    countries: v.array(v.string()),
    firstSeenAt: v.number(),
    // Sa dernière écriture par les classements : son arrivée, ou un pays de plus. Plus rafraîchi chaque jour depuis le
    // 15/12/2026 (radarStore.upsertStoreAppsCore) : rien ne le lit.
    lastSeenAt: v.number(),
    nextCheckAt: v.number(),
    checkedAt: v.optional(v.number()),
    outcome: v.optional(v.union(v.literal("network"), v.literal("none"), v.literal("known"), v.literal("unreadable"))),
    tag: v.optional(v.string()),
    tagVideos: v.optional(v.number()),
    creators: v.optional(v.number()),
  })
    .index("by_store", ["storeId"])
    .index("by_due", ["nextCheckAt"]),
  radarUsage: defineTable({
    day: v.string(), // « 2026-11-06 »
    month: v.string(), // « 2026-11 »
    poste: v.string(),
    credits: v.number(),
    calls: v.number(),
    errors: v.number(),
    usd: v.optional(v.number()), // dépense en dollars (l'analyse IA), hors crédits
    // Unités par motif (relevés de comptes : premier, repli, trou, retard, coupure, sonde ; cf radarFreeMath.PaidReason).
    reasons: v.optional(v.record(v.string(), v.number())),
    // La dépense TikHub du poste (bascule du 20/11/2026, convex/radar/radarProviders) : appels facturés, leurs dollars,
    // appels coupés par le délai (facturation inconnue, comptés au prix plein), appels repassés par ScrapeCreators
    // faute de TikHub (déjà comptés dans `credits`). Absents : aucun appel TikHub.
    thCalls: v.optional(v.number()),
    thUsd: v.optional(v.number()),
    thUnknown: v.optional(v.number()),
    thFallbacks: v.optional(v.number()),
    // La dépense Litescrape du poste (14/12/2026, convex/radar/radarProviders.makeLsLane) : appels facturés (ou coupés
    // par le délai, comptés comme facturés), leurs dollars, et les appels qui ont échoué (gratuits sauf délai), qu'un
    // autre fournisseur ait pris la suite ou non. Absents : aucun appel Litescrape.
    lsCalls: v.optional(v.number()),
    lsUsd: v.optional(v.number()),
    lsErrors: v.optional(v.number()),
    // Appels payants ÉVITÉS par une page publique de TikTok, par brique (radarSignalsMath.SavedKey) : au moins un
    // appel payant chacun, chez le fournisseur qui l'aurait servi (un crédit ScrapeCreators ou un appel TikHub, la même
    // unité du budget). C'est ce qui prouve, sur les serveurs, ce que le banc n'a mesuré que du poste.
    saved: v.optional(v.record(v.string(), v.number())),
    // Une brique en « mesure » : la page publique ET le payant lus côte à côte, par verdict, facturé ou non. Courbe :
    // egal, proche, ecart (six compteurs), egal-sans-abonnes, proche-sans-abonnes, ecart-sans-abonnes (cinq : payant
    // servi par TikHub, abonnés non mesurés), repli, panne, en VIDÉOS (radarFreeMath.CurveMeasure) ; trou : trou-egal, trou-ecart,
    // trou-manque:<page>, trou-paye:<page>, trou-panne, en comptes (radarFreeMath.GapMeasure). La preuve avant une bascule.
    measured: v.optional(v.record(v.string(), v.number())),
  })
    .index("by_month", ["month"])
    .index("by_day_poste", ["day", "poste"]),
  // L'identifiant TikHub d'un hashtag (`fetch_hashtag_search_result`), cherché une fois puis gardé : il est stable.
  // `tag` : le hashtag en forme normale, minuscules (tikhubApi.hashtagKey). Sans `cid` : aucun nom exact chez TikHub,
  // retenté au bout de 7 jours (radarNetworks.HASHTAG_MISS_KEEP_MS).
  radarHashtagIds: defineTable({
    tag: v.string(),
    cid: v.optional(v.string()),
    name: v.optional(v.string()),
    at: v.number(),
  }).index("by_tag", ["tag"]),

  // Les LIBELLÉS des idées d'accroches (15/12/2026, facture Convex) : ce que l'appel au modèle lit des idées connues d'une
  // app (radarIdeas.ideaWork) — libellé, exemples, et de quoi les ranger — sans leurs reprises ni leurs vidéos (une idée
  // pèse 0,6 à 2,6 Ko, sa ligne ~0,35). Une ligne par idée, tenue par chaque mutation du Radar (convex/radar/functions.ts,
  // radarIdeaLabels.ts) ; lue seulement une fois le miroir déclaré complet (radarMirrors « ideaLabels »).
  radarIdeaLabels: defineTable({
    ideaId: v.id("radarIdeas"),
    appId: v.id("radarApps"),
    ideaAt: v.number(), // `_creationTime` de l'idée : l'ordre de radarIdeas à date égale
    lastSeenAt: v.number(),
    accountCount: v.number(),
    label: v.string(),
    examples: v.array(v.string()),
  })
    .index("by_app_last", ["appId", "lastSeenAt", "ideaAt"])
    .index("by_idea", ["ideaId"]),
  // L'état des miroirs du Radar (15/12/2026) : un miroir n'est lu qu'une fois rempli (`ready`, posé par son remplissage) ;
  // `fixed` : les lignes que son dernier passage a dû corriger (hors du premier remplissage, 0).
  radarMirrors: defineTable({ key: v.string(), ready: v.boolean(), at: v.number(), fixed: v.optional(v.number()) }).index("by_key", ["key"]),

  // ─── Garde-fou ANTI-FLOOD des notifications ────────────────────────────────
  // Une fenêtre de groupage OUVERTE, par (projet, type d'événement). Table de
  // TRAVAIL, pas d'historique : un document naît au front montant et est
  // SUPPRIMÉ par son flush.
  //
  // C'est l'EXISTENCE du document qui fait foi, jamais une comparaison de temps :
  // le flush lit et supprime dans la MÊME transaction (notifications.claimWindow),
};
