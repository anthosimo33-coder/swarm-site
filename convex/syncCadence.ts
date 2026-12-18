/**
 * Cadence de la synchro de nuit (convex/radarSync.ts, `run`) : une nuit sur quatorze depuis le 18/12/2026 (décisions du
 * fondateur pour baisser la facture Convex : une nuit sur sept du 15 au 18/12, une sur trois du 14 au 15/12, une sur
 * deux depuis le 21/11 avant). Le cron reste quotidien à 1 h 30 UTC ; c'est `run` qui saute treize nuits sur quatorze.
 *
 * Nuits de synchro : celles dont le jour UTC, compté depuis le 01/01/1970, vaut 0 modulo 14 (le jeudi 17/12/2026, jour
 * 20804, en est une : la nuit du 16 au 17/12 reste une synchro ; puis le 31/12, le 14/01…). Le compte ne repart pas à
 * chaque mois. Une nuit hors cadence passe quand même si le dernier passage réussi date de plus de RATTRAPAGE_MS (la
 * nuit prévue a échoué ou n'a pas tourné) : la synchro manquée est rattrapée dès la nuit suivante, puis la cadence
 * reprend. Une synchro lancée à la main (`manual`) passe toujours.
 *
 * Les délais calés sur cette cadence la lisent ici (NUITS_PAR_SYNCHRO, prochaineSynchro) : attente des miniatures par la
 * lecture IA (convex/background.ts), miniature introuvable cachée des listes et images copiées par passage
 * (convex/radarSync.ts), regroupement des idées d'accroches juste avant la synchro (convex/radar/radarIdeasMath.ts).
 */

const DAY_MS = 86_400_000;
export const NUITS_PAR_SYNCHRO = 14;
export const NUIT_DE_SYNCHRO = 0;
/** L'heure du cron de la synchro dans son jour UTC (convex/crons.ts : 1 h 30 UTC). */
export const HEURE_SYNCHRO_MS = 90 * 60_000;
/**
 * Au-delà, la nuit prévue a manqué. Les passages partent tous à 1 h 30 UTC : entre deux nuits prévues, le dernier
 * passage réussi a 24 h, 48 h… jusqu'à 312 h (pas de rattrapage) ; si la nuit prévue a manqué, il en a 336 le
 * lendemain. 318 h laisse 6 h de marge au-dessus de 312 h, comme 150 h au-dessus de 144 h à une nuit sur sept (une
 * synchro dont le départ glisse de quelques heures ne déclenche pas de rattrapage), et reste sous 336 h.
 */
export const RATTRAPAGE_MS = 318 * 3_600_000;

export function nuitDeSynchro(now: number, dernierOk: number | null): boolean {
  if (Math.floor(now / DAY_MS) % NUITS_PAR_SYNCHRO === NUIT_DE_SYNCHRO) return true;
  return dernierOk === null || now - dernierOk > RATTRAPAGE_MS;
}

/** Le départ de la prochaine synchro prévue (1 h 30 UTC d'une nuit de synchro), strictement après `now`. */
export function prochaineSynchro(now: number): number {
  const jour = Math.floor((now - HEURE_SYNCHRO_MS) / DAY_MS);
  const ecart = (((NUIT_DE_SYNCHRO - jour - 1) % NUITS_PAR_SYNCHRO) + NUITS_PAR_SYNCHRO) % NUITS_PAR_SYNCHRO;
  return (jour + 1 + ecart) * DAY_MS + HEURE_SYNCHRO_MS;
}
