/**
 * Cadence de la synchro de nuit (convex/radarSync.ts, `run`) : une nuit sur trois depuis le 14/12/2026 (décision du
 * fondateur : la facture Convex doit tenir dans 50 à 80 € par mois ; une nuit sur deux depuis le 21/11/2026 avant).
 * Le cron reste quotidien à 1 h 30 UTC ; c'est `run` qui saute deux nuits sur trois.
 *
 * Nuits de synchro : celles dont le jour UTC, compté depuis le 01/01/1970, vaut 2 modulo 3 (le 14/12/2026, jour 20801,
 * en est une ; puis le 17/12). Le compte ne repart pas à chaque mois. Une nuit hors cadence passe quand même si le
 * dernier passage réussi date de plus de RATTRAPAGE_MS (la nuit prévue a échoué ou n'a pas tourné) : la synchro
 * manquée est rattrapée dès la nuit suivante, puis la cadence reprend. Une synchro lancée à la main (`manual`) passe toujours.
 */

const DAY_MS = 86_400_000;
export const NUITS_PAR_SYNCHRO = 3;
const NUIT_DE_SYNCHRO = 2;
/**
 * Au-delà, la nuit prévue a manqué. Les passages partent tous à 1 h 30 UTC : entre deux nuits prévues, le dernier
 * passage réussi a 24 h puis 48 h (pas de rattrapage) ; si la nuit prévue a manqué, il en a 72 le lendemain. 54 h
 * laisse 6 h de marge de chaque côté à une synchro lancée à la main dans la journée.
 */
export const RATTRAPAGE_MS = 54 * 3_600_000;

export function nuitDeSynchro(now: number, dernierOk: number | null): boolean {
  if (Math.floor(now / DAY_MS) % NUITS_PAR_SYNCHRO === NUIT_DE_SYNCHRO) return true;
  return dernierOk === null || now - dernierOk > RATTRAPAGE_MS;
}
