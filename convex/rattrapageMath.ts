/**
 * Le rattrapage de la mesure détaillée depuis PostHog (04/12/2026), sans base ni réseau. Testé par
 * scripts/rattrapage.test.mjs ; convex/rattrapage.ts s'en sert.
 *
 * Du lancement du test A/B (27/11) au début de la mesure (le premier événement gardé par Convex, le 04/12), chaque
 * événement du test n'est parti qu'à PostHog. On les relit et on les rejoue dans l'ordre avec la règle de la mesure en
 * direct (applyPage) : un parcours par visiteur, avec son bras, l'heure du tirage, les écrans de l'onboarding, les
 * réponses, le paywall et le clic sur payer. Rien sur la provenance ni l'appareil : ils n'étaient pas envoyés.
 */
import type { Bras } from "./abMath";
import { VISITOR_RE } from "./abMath";
import { applyPage, type ParcoursDoc, type Props } from "./mesureMath";

/** Le lancement du test A/B en prod (27/11/2026, 10 h 30 Paris) : rien d'avant n'est relu. */
export const LANCEMENT = Date.UTC(2026, 10, 27, 0, 0, 0);

/** Les événements de page du test, tels que PostHog les a reçus (convex/ab.ts, events). */
export const EVENEMENTS = ["ab_exposition", "onboarding_vu", "onboarding_reponse", "paywall_vu", "paiement_commence"] as const;
/** Les propriétés relues : celles que applyPage lit, plus la formule (pour le fil de la personne). */
export const PROPRIETES = ["langue", "appareil", "ecran", "question", "reponse", "formule"] as const;

/**
 * La requête HogQL d'une page d'événements, de `depuis` (inclus) à `fin` (exclu), en ms, dans l'ordre. PostHog refuse
 * OFFSET avec une clé personnelle : on pagine sur l'heure. La page suivante part de la dernière heure lue, sans les
 * événements déjà lus à cette heure-là (`exclus` : leurs uuid, rendus en dernière colonne).
 */
export function requeteEvenements(depuis: number, fin: number, limite: number, exclus: string[] = []): string {
  const cols = PROPRIETES.map((k) => `properties.${k}`).join(", ");
  const ids = exclus.map((u) => u.replace(/[^0-9A-Za-z-]/g, "")).filter(Boolean);
  return `SELECT event, distinct_id, toUnixTimestamp64Milli(timestamp), properties.bras, properties.force, ${cols}, toString(uuid)`
    + ` FROM events WHERE event IN (${EVENEMENTS.map((e) => `'${e}'`).join(", ")})`
    + ` AND toUnixTimestamp64Milli(timestamp) >= ${Math.floor(depuis)} AND toUnixTimestamp64Milli(timestamp) < ${Math.floor(fin)}`
    + (ids.length ? ` AND toString(uuid) NOT IN (${ids.map((u) => `'${u}'`).join(", ")})` : "")
    + ` ORDER BY timestamp, uuid LIMIT ${Math.floor(limite)}`;
}

/** La requête HogQL des comptes par événement et par bras (pour sonder, et pour contrôler le rattrapage). */
export function requeteComptes(debut: number, fin: number): string {
  return `SELECT event, properties.bras, if(properties.force = 'true' OR properties.force = '1', 1, 0), count(), uniq(distinct_id)`
    + ` FROM events WHERE event IN (${[...EVENEMENTS, "inscription", "paiement"].map((e) => `'${e}'`).join(", ")})`
    + ` AND toUnixTimestamp64Milli(timestamp) >= ${Math.floor(debut)} AND toUnixTimestamp64Milli(timestamp) < ${Math.floor(fin)}`
    + ` GROUP BY 1, 2, 3 ORDER BY 1, 2, 3`;
}

export type Ligne = { event: string; distinct: string; t: number; bras: Bras | null; forced: boolean; props: Props };

const vrai = (x: unknown) => x === true || x === "true" || x === 1 || x === "1";

/** Une ligne de la réponse HogQL (colonnes dans l'ordre de requeteEvenements). Rend null si elle est illisible. */
export function lireLigne(row: unknown): Ligne | null {
  if (!Array.isArray(row) || row.length < 5 + PROPRIETES.length) return null;
  const [event, distinct, t, bras, force] = row;
  if (typeof event !== "string" || typeof distinct !== "string" || !distinct) return null;
  const ms = typeof t === "number" ? t : Number(t);
  if (!Number.isFinite(ms)) return null;
  const props: Props = {};
  PROPRIETES.forEach((k, i) => {
    const x = row[5 + i];
    if (typeof x === "string" && x !== "") props[k] = x.slice(0, 80);
    else if (typeof x === "number" && Number.isFinite(x)) props[k] = x;
  });
  return { event, distinct, t: ms, bras: bras === "A" || bras === "B" ? bras : null, forced: vrai(force), props };
}

export type Trace = { e: string; p?: Props; t: number };
export type Rejoue = { doc: ParcoursDoc; traces: Trace[] };

/**
 * Rejoue les événements (dans l'ordre du temps) par visiteur. `visiteurDe` : l'identifiant anonyme d'un compte (les
 * événements envoyés depuis l'app portent l'id du compte, convex/ab.ts) ; null s'il est inconnu. Rend les parcours, et
 * combien d'événements sont restés sans visiteur ou sans bras.
 */
export function rejouer(lignes: Ligne[], visiteurDe: (distinct: string) => string | null) {
  const parVisiteur = new Map<string, Rejoue>();
  let sansVisiteur = 0, sansBras = 0;
  for (const l of [...lignes].sort((a, b) => a.t - b.t)) {
    const v = VISITOR_RE.test(l.distinct) ? l.distinct : visiteurDe(l.distinct);
    if (!v) { sansVisiteur++; continue; }
    if (!l.bras) { sansBras++; continue; }
    const cur = parVisiteur.get(v);
    const doc = applyPage(cur ? cur.doc : null, { event: l.event, visitor: v, bras: l.bras, forced: l.forced, props: l.props }, l.t);
    const traces = cur ? cur.traces : [];
    traces.push({ e: l.event, ...(Object.keys(l.props).length ? { p: l.props } : {}), t: l.t });
    parVisiteur.set(v, { doc, traces });
  }
  return { parVisiteur, sansVisiteur, sansBras };
}

const MAX_KEYS = 24;

/**
 * Le parcours d'avant la mesure (`ancien`, rejoué depuis PostHog) suivi de celui gardé depuis (`actuel`) : le même
 * résultat que si tous ses événements avaient été rejoués dans l'ordre. Tous ceux d'`ancien` précèdent ceux d'`actuel`.
 * La provenance (origine, page) d'`actuel` est retirée : c'était un retour, pas l'arrivée, qui n'a pas été vue.
 */
export function fusionner(ancien: ParcoursDoc, actuel: ParcoursDoc): ParcoursDoc {
  const d: ParcoursDoc = { v: actuel.v, t0: Math.min(ancien.t0, actuel.t0), dernier: Math.max(ancien.dernier, actuel.dernier), n: Math.min(ancien.n + actuel.n, 1_000_000) };
  // Le bras du tirage reste, sauf s'il a été imposé ensuite (?bras=, essais) : alors le bras imposé, et hors analyse.
  const b = actuel.f ? actuel.b ?? ancien.b : ancien.b ?? actuel.b;
  if (b) d.b = b;
  if (ancien.f || actuel.f) d.f = true;
  const x = ancien.x ?? actuel.x;
  if (x !== undefined) d.x = x;
  const langue = ancien.langue ?? actuel.langue;
  if (langue) d.langue = langue;
  const appareil = ancien.appareil ?? actuel.appareil;
  if (appareil) d.appareil = appareil;
  if (ancien.ecrans || actuel.ecrans) {
    const ec: Record<string, number> = { ...(ancien.ecrans ?? {}) };
    const decale = actuel.t0 - d.t0; // les délais d'`actuel` partaient de son propre premier événement
    for (const [k, ms] of Object.entries(actuel.ecrans ?? {})) {
      if (ec[k] === undefined && Object.keys(ec).length < MAX_KEYS) ec[k] = ms + decale;
    }
    d.ecrans = ec;
  }
  if (ancien.reponses || actuel.reponses) {
    const r: Record<string, string> = { ...(ancien.reponses ?? {}) };
    for (const [k, val] of Object.entries(actuel.reponses ?? {})) {
      if (r[k] !== undefined || Object.keys(r).length < MAX_KEYS) r[k] = val;
    }
    d.reponses = r;
  }
  const paywall = ancien.paywall ?? actuel.paywall;
  if (paywall !== undefined) d.paywall = paywall;
  const payer = ancien.payer ?? actuel.payer;
  if (payer !== undefined) d.payer = payer;
  if (ancien.robot || actuel.robot) d.robot = true;
  return d;
}
