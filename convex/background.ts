import { NUITS_PAR_SYNCHRO } from "./syncCadence";

/**
 * Tâches de fond coupées sur ce déploiement : la synchro du Radar et les lectures du quart d'heure (pays, carrousels,
 * lecture IA) ne font rien quand elles sont lancées par le planificateur. Réglé sur le dev (`SWARM_SYNC_OFF=1`) : le
 * 19/11, la même synchro y tournait pour rien et lisait 58 Go en 7 jours sur la facture Convex. Une synchro lancée à
 * la main passe quand même : `npx convex run radarSync:run '{"manual": true}'`.
 */
export const backgroundOff = (): boolean => process.env.SWARM_SYNC_OFF === "1";

/**
 * Ventes fermées (`VENTES_OFF=1` sur la prod depuis l'arrêt de Kopycat, 28/12/2026) : plus aucun lien de paiement, ni dans
 * l'app ni depuis un e-mail de relance. À part de `backgroundOff` : le dev coupe ses tâches de fond et garde sa caisse. Les
 * abonnés en cours gardent leur accès et peuvent toujours résilier.
 */
export const salesOff = (): boolean => process.env.VENTES_OFF === "1";

/**
 * Le bail des lectures de pages TikTok (audit F24, 19/11), pris par convex/radarStore.ts takeLease : copie des miniatures
 * (4 pages à la fois, en priorité), pays et carrousels (2 chacun) le partagent, une chaîne à la fois. Avant, chacune avait
 * son propre goulot et elles partaient ensemble à la fin de la synchro : jusqu'à 12 pages TikTok à la fois depuis les
 * mêmes serveurs, alors que les refus passagers commencent vers 6 (16/11). La lecture des pays n'avait même pas de bail
 * et tournait pendant les synchros.
 */
export const TIKTOK_LEASE = "tiktok-pages";

/**
 * Miniature pas encore rangée (14/12/2026) : la lecture IA ne la fait plus copier chez TikTok (covers.ensure, appelé par
 * l'action : attente payée deux fois, et la même image recopiée ensuite par copyMedia). La vidéo, ou le compte, est
 * reprise plus tard sans compter d'essai (convex/radarStore.ts saveVideoAi, saveGender) : remise en file AI_WAIT_MS
 * plus tard, pas 6 h ; la chaîne en cours ne la reprend pas aussitôt (aiLeft ne la voit pas d'ici là). 2 h et pas 10 min :
 * la copie dure plusieurs heures, et la tâche du quart d'heure (convex/crons.ts) revoyait sinon chaque vidéo en attente
 * (page vidéo relue, ligne de file réécrite, ~5-10 Ko) tous les quarts d'heure, ~10 000 vidéos par synchro. Les libellés
 * n'entrent dans Swarm qu'à la synchro suivante (deux semaines plus tard) : 2 h de plus ne se voient pas.
 * Rien n'attend pour toujours : au-delà de AI_WAIT_MAX_MS dans la file, une miniature toujours absente compte comme un
 * silence de TikTok (reprise dans 6 h, un essai au 6e). AI_WAIT_MAX_MS couvre la copie de la synchro SUIVANTE : une
 * miniature que la copie d'un passage n'a pas rangée l'est à celle du passage d'après, NUITS_PAR_SYNCHRO nuits plus tard,
 * plus les heures de la synchro et de sa copie (~5 h, puis ~36 h pour deux semaines d'images) — d'où deux nuits de
 * marge : 16 jours à une nuit sur quatorze (18/12/2026 ; 8 jours à une nuit sur sept, 4 à une nuit sur trois). Plus
 * court, la miniature d'une vidéo entrée à un passage et copiée au suivant serait comptée en silence, et sa lecture
 * abandonnée, la veille de sa copie.
 */
export const AI_WAIT_MS = 2 * 3_600_000;
export const AI_WAIT_MAX_MS = (NUITS_PAR_SYNCHRO + 2) * 86_400_000;
