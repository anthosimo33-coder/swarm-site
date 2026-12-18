import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Le Radar relève ses comptes jusque tard le soir (heure de Paris) : Swarm se
// synchronise ensuite, à 1 h 30 UTC (2 h 30 ou 3 h 30 à Paris selon la saison).
// Une nuit sur quatorze depuis le 18/12/2026 (une sur sept depuis le 15/12, une sur trois depuis le 14/12, une sur deux
// depuis le 21/11) : le cron reste
// quotidien, `run` saute les autres nuits (convex/syncCadence.ts, dont HEURE_SYNCHRO_MS reprend cette heure).
crons.daily("synchronisation du Radar", { hourUTC: 1, minuteUTC: 30 }, internal.radarSync.run, {});
// Les fiches App Store des apps, cherchées à part (01/12/2026) : ~56 par passage (limite de l'App Store). Toutes les 4 h
// depuis le 14/12 (toutes les 30 min avant) : chaque passage relit toutes les apps (~0,1 Gio/j à 48 passages), alors
// qu'il n'en arrive que ~16 par jour (113 du 07 au 14/12) et que les fiches n'entrent dans Swarm qu'à la synchro. 6
// passages font ~330 fiches par jour, de quoi refaire les ~2 500 en 8 jours si la règle de recherche change.
crons.interval("fiches App Store des apps", { hours: 4 }, internal.radarSync.fillAppStores, {});

// Le pays des comptes que le Radar ne situe pas, lu sur la page publique de leurs vidéos (150 comptes par passage).
crons.interval("pays des comptes sans pays", { minutes: 15 }, internal.radarRegions.fill, {});
crons.interval("carrousels des videos montrees", { minutes: 15 }, internal.radarSlides.fill, {});
crons.interval("lecture IA des videos", { minutes: 15 }, internal.radarAi.fillVideos, {});
crons.interval("lecture IA du genre des comptes", { minutes: 15 }, internal.radarAi.fillGender, {});

// « Copier le site » préparé d'avance (convex/kitQueue.ts) : les apps sans kit mises en file toutes les 3 heures (un
// parcours lit ~4 Mo ; une app nouvelle du Radar attend 3 h au plus), la file vidée toutes les 5 minutes (et à la fin de
// chaque préparation), 4 kits à la fois.
crons.interval("kits a mettre en file", { hours: 3 }, internal.kitQueue.enqueue, { cursor: null });
crons.interval("kits en file", { minutes: 5 }, internal.kitQueue.tick, {});

// Paiement : chaque adhésion Whop avec accès relue chez Whop une fois par jour (audit S9).
crons.daily("reconciliation des abonnements Whop", { hourUTC: 4, minuteUTC: 0 }, internal.whop.reconcile, {});
// Les e-mails de relance du 1er mois à -50 % (convex/relance.ts) : les comptes entrent à J+1, les e-mails dus partent.
crons.interval("relance offre premier mois", { minutes: 10 }, internal.relance.tick, {});

// Le Radar lui-même (convex/radar/, déménagé de Jarvia le 20/11/2026) : chaque tâche passe par radar/gate.tick, qui ne
// lance rien tant que RADAR_ON n'est pas à 1 sur le déploiement (la prod, une fois les données copiées), ni jamais sur
// le dev. Mêmes cadences que chez Jarvia ; sans les pubs, l'ancien Radar, l'essai des premiers relevés ni les
// analyses par projet.
const radar = (fn: string) => [internal.radar.gate.tick, { fn: `radar/${fn}` }] as const;
// Signaux : découverte 4 fois par jour, courbe H+6/H+24/H+48 chaque heure (budget du mois, radarSignalsMath).
crons.interval("radar decouverte des signaux", { hours: 6 }, ...radar("radarSignals:runDiscovery"));
crons.hourly("radar courbe des signaux", { minuteUTC: 40 }, ...radar("radarSignals:runCurve"));
crons.daily("radar purge des signaux", { hourUTC: 3, minuteUTC: 50 }, ...radar("radarSignals:purgeOldSignals"));
// Réseaux : recherche du réseau des apps dues chaque heure, relevé des comptes suivis toutes les 10 minutes.
crons.interval("radar recherche des reseaux", { hours: 1 }, ...radar("radarNetworks:runNetworkSearch"));
// Le rattrapage en parallèle des apps jamais cherchées (27/11/2026) : rien sans RADAR_CATCHUP_PARALLEL ; relancé aussi à la
// fin de chacune de ses recherches.
crons.interval("radar rattrapage en parallele", { minutes: 5 }, ...radar("radarNetworks:catchUpKeeper"));
crons.interval("radar releve des comptes", { minutes: 10 }, ...radar("radarNetworks:runAccountReads"));
// Le résumé de chaque réseau, une fois par jour avant la synchro depuis le 14/12 (toutes les heures avant : ~0,7 Gio/j de
// lecture de toutes les apps et de tous les comptes). Il est déjà refait à chaque rattachement, pause, déplacement ou
// jugement d'un compte ; le passage du jour ne tient à jour que « publications de la semaine » et « meilleure vidéo »
// de la page Radar de l'admin, et les pays que la synchro exporte.
crons.daily("radar resume des reseaux", { hourUTC: 1, minuteUTC: 0 }, ...radar("radarNetworks:refreshAppNets"));
crons.daily("radar purge des reseaux", { hourUTC: 3, minuteUTC: 55 }, ...radar("radarNetworks:purgeNetworks"));
crons.daily("radar purge des videos anciennes", { hourUTC: 4, minuteUTC: 10 }, ...radar("radarNetworks:purgeOldVideos"));
// Le miroir des motifs des apps (radarAppRules, 14/12/2026) : chaque app relue, sa ligne refaite si elle diffère. Sa
// première fin le déclare complet ; ensuite, ses corrections (radarSettings.appRulesFixed) disent si un écrivain l'a oublié.
crons.daily("radar miroir des motifs des apps", { hourUTC: 4, minuteUTC: 30 }, ...radar("radarAppRules:reconcile"));
crons.interval("radar rejugement des comptes en pause", { hours: 6 }, ...radar("radarNetworks:rejudgePaused"));
// Reels Instagram des comptes suivis, transcriptions des signaux.
crons.hourly("radar instagram", { minuteUTC: 40 }, ...radar("radarSources:runInstaReads"));
crons.interval("radar transcriptions", { hours: 2 }, ...radar("radarSources:runTranscripts"));
// Familles de hooks d'une langue à l'autre (Claude Haiku).
crons.interval("radar familles de hooks", { hours: 6 }, ...radar("radarFamilies:runFamilies"));
// Idées d'accroches de chaque app, quelle que soit leur tournure (Claude Haiku) ; leurs vieilles idées purgées.
crons.interval("radar idees des accroches", { minutes: 15 }, ...radar("radarIdeas:runIdeas"));
crons.daily("radar purge des idees", { hourUTC: 4, minuteUTC: 20 }, ...radar("radarIdeas:purgeIdeas"));
// Les libellés des idées (radarIdeaLabels, levier I1 de la facture Convex, 15/12/2026) remplis puis revérifiés chaque
// mercredi à 0 h 40 UTC, avant l'ouverture du regroupement des idées (la veille de la synchro du jeudi, radarIdeasMath) :
// le premier passage remplit et déclare le miroir complet, les suivants corrigent ce qui différerait (0 attendu ; un
// retour arrière suivi d'un nouveau déploiement est ainsi rattrapé avant le regroupement suivant).
crons.cron("radar libelles des idees", "40 0 * * 3", ...radar("radarIdeaLabels:fill"));
// Vidéos devenues invisibles : pages publiques, aucun crédit.
crons.interval("radar visibilite des videos", { hours: 2 }, ...radar("radarAvailability:runChecks"));
// Classements App Store, contrôle de leurs hashtags sur TikTok, apps sœurs.
crons.interval("radar classements app store", { hours: 1 }, ...radar("radarStore:runStoreCharts"));
crons.interval("radar controles app store", { minutes: 5 }, ...radar("radarStore:runStoreChecks"));
crons.interval("radar apps soeurs", { hours: 1 }, ...radar("radarStore:runStoreSiblings"));
// Suivi d'office des apps trouvées, apps à l'essai, tri des mentions par l'IA.
crons.interval("radar suivi d office", { minutes: 10 }, ...radar("radarAuto:runAutoFollow"));
crons.interval("radar apps a l essai", { hours: 1 }, ...radar("radarAuto:settleTrials"));
crons.interval("radar tri des candidates", { minutes: 30 }, ...radar("radarAuto:runCandidateTriage"));
// Petits réseaux, place de marché des campagnes payées.
crons.interval("radar petits reseaux", { hours: 12 }, ...radar("radarNaming:runNaming"));
crons.interval("radar marche liste", { hours: 6 }, ...radar("radarMarket:runMarketList"));
crons.interval("radar marche campagnes", { minutes: 30 }, ...radar("radarMarket:runMarketReads"));
crons.interval("radar marche jugement", { hours: 1 }, ...radar("radarMarket:runMarketJudge"));
// Fiches des apps, jugements de l'IA (nature des apps, comptes à preuve faible) et leur application, filtre d'entrée.
crons.interval("radar fiches", { minutes: 30 }, ...radar("radarFiche:runFiches"));
crons.interval("radar jugement des apps", { minutes: 30 }, ...radar("radarJudge:runAppNatures"));
crons.interval("radar jugement des comptes", { minutes: 30 }, ...radar("radarJudge:runAccountJudgments"));
crons.interval("radar application des jugements", { minutes: 30 }, ...radar("radarJudge:applyJudgmentsNow"));
crons.interval("radar filtre d entree", { minutes: 5 }, ...radar("radarVet:runVetting"));

export default crons;
