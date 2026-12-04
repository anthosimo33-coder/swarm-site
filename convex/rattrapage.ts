/**
 * Le rattrapage de la mesure détaillée depuis PostHog (04/12/2026 ; les règles sont dans rattrapageMath.ts).
 *
 * À lancer à la main, en prod, une fois la clé posée (POSTHOG_LECTURE : clé personnelle PostHog en lecture seule, posée
 * par le fondateur dans l'environnement Convex ; elle n'est jamais rendue ni écrite dans un journal) :
 * - `sonder` : les comptes par événement et par bras chez PostHog, avant le début de la mesure. Aucun identifiant.
 * - `rattraper { ecrire: false }` : tout calculer sans rien écrire, et rendre le bilan ; `{ ecrire: true }` : écrire.
 *   Un visiteur déjà rattrapé (`r` posé) ne l'est pas deux fois : relancer ne double rien.
 */
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import type { ParcoursDoc } from "./mesureMath";
import { LANCEMENT, fusionner, lireLigne, rejouer, requeteComptes, requeteEvenements, type Ligne, type Trace } from "./rattrapageMath";

const PAGE = 5000;

type Etat = { debut: number | null; comptes: { id: string; visiteur: string; t: number }[] };
type Ecrit = { nouveaux: number; fusionnes: number; dejaRattrapes: number; comptesRelies: number };
type Bras = { tires: number; onboarding: number; paywall: number; payer: number; comptes: number };
type Resultat = {
  du: string; au: string; evenements: number; illisibles: number; sansVisiteur: number; sansBras: number;
  visiteurs: number; traces: number; bilan: { A: Bras; B: Bras }; ecrit: Ecrit | null;
};
const LOT = 40;

/** Sans les champs absents : Convex refuse `undefined` dans un document. */
function defined<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, x]) => x !== undefined)) as T;
}

async function hogql(query: string): Promise<unknown[][]> {
  const key = process.env.POSTHOG_LECTURE;
  if (!key) throw new Error("POSTHOG_LECTURE absente de l'environnement Convex");
  const host = (process.env.POSTHOG_API_HOST || "https://eu.posthog.com").replace(/\/+$/, "");
  const projet = process.env.POSTHOG_PROJET || "370480";
  const res = await fetch(`${host}/api/projects/${projet}/query/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
  });
  const text = await res.text();
  // La réponse d'erreur ne contient pas la clé ; on la coupe quand même, et on ne rend jamais les en-têtes.
  if (!res.ok) throw new Error(`PostHog ${res.status} : ${text.slice(0, 300)}`);
  const body = JSON.parse(text) as { results?: unknown[][] };
  return Array.isArray(body.results) ? body.results : [];
}

/** Le début de la mesure (le premier événement gardé par Convex) et les comptes entrés dans le test. */
export const etat = internalQuery({
  args: {},
  handler: async (ctx): Promise<Etat> => {
    const premier = await ctx.db.query("traces").order("asc").first();
    const comptes = (await ctx.db.query("users").collect())
      .filter((u) => typeof u.abVisiteur === "string")
      .map((u) => ({ id: u._id as string, visiteur: u.abVisiteur as string, t: u._creationTime }));
    return { debut: premier ? premier._creationTime : null, comptes };
  },
});

export const sonder = internalAction({
  args: {},
  handler: async (ctx): Promise<{ du: string; au: string; comptes: { e: unknown; b: unknown; force: unknown; n: unknown; distincts: unknown }[] }> => {
    const { debut }: Etat = await ctx.runQuery(internal.rattrapage.etat, {});
    const fin = debut ?? Date.now();
    const rows = await hogql(requeteComptes(LANCEMENT, fin));
    return { du: new Date(LANCEMENT).toISOString(), au: new Date(fin).toISOString(), comptes: rows.map(([e, b, f, n, uniq]) => ({ e, b, force: f, n, distincts: uniq })) };
  },
});

export const rattraper = internalAction({
  // page : la taille d'une page d'événements (5 000 ; les tests en prennent de toutes petites).
  args: { ecrire: v.boolean(), page: v.optional(v.number()) },
  handler: async (ctx, { ecrire, page = PAGE }): Promise<Resultat> => {
    const { debut, comptes }: Etat = await ctx.runQuery(internal.rattrapage.etat, {});
    if (debut === null) throw new Error("aucun événement gardé par Convex : la mesure n'a pas commencé");
    const lignes: Ligne[] = [];
    const vus = new Set<string>();
    let illisibles = 0;
    let depuis = LANCEMENT;
    let exclus: string[] = []; // les uuid déjà lus à la milliseconde `depuis`
    for (let pages = 0; ; pages++) {
      if (pages > 400) throw new Error("plus de 400 pages d'événements : arrêt par prudence");
      const rows = await hogql(requeteEvenements(depuis, debut, page, exclus));
      let dernier = depuis;
      const lus: { uuid: string; t: number }[] = [];
      for (const r of rows) {
        const uuid = String(r[r.length - 1]);
        const t = Number(r[2]);
        if (Number.isFinite(t)) { dernier = Math.max(dernier, t); lus.push({ uuid, t }); }
        if (vus.has(uuid)) continue;
        vus.add(uuid);
        const l = lireLigne(r);
        if (l) lignes.push(l);
        else illisibles++;
      }
      if (rows.length < page) break;
      const aDernier = lus.filter((x) => x.t === dernier).map((x) => x.uuid);
      exclus = dernier === depuis ? [...exclus, ...aDernier] : aDernier;
      depuis = dernier;
    }
    const visiteurDuCompte = new Map<string, string>(comptes.map((c) => [c.id, c.visiteur]));
    const { parVisiteur, sansVisiteur, sansBras } = rejouer(lignes, (d) => visiteurDuCompte.get(d) ?? null);

    // Le compte créé depuis chaque navigateur (abVisiteur), et sa trace d'inscription s'il est d'avant la mesure.
    const compteDuVisiteur = new Map<string, { id: string; t: number }>();
    for (const c of [...comptes].sort((a, b) => a.t - b.t)) if (!compteDuVisiteur.has(c.visiteur)) compteDuVisiteur.set(c.visiteur, c);
    const lots: { v: string; doc: ParcoursDoc; u?: string; traces: Trace[] }[] = [];
    for (const [vis, r] of parVisiteur) {
      const c = compteDuVisiteur.get(vis);
      const traces = c && c.t < debut ? [...r.traces, { e: "inscription", t: c.t }].sort((a, b) => a.t - b.t) : r.traces;
      lots.push({ v: vis, doc: r.doc, ...(c ? { u: c.id } : {}), traces });
    }

    // Le bilan (sans identifiant) : visiteurs tirés au sort par bras, hors bras imposés.
    const vide = () => ({ tires: 0, onboarding: 0, paywall: 0, payer: 0, comptes: 0 });
    const bilan = { A: vide(), B: vide() };
    for (const l of lots) {
      const d = l.doc;
      if (!d.b || d.f || d.x === undefined) continue;
      const s = bilan[d.b];
      s.tires++;
      if (d.ecrans) s.onboarding++;
      if (d.paywall !== undefined) s.paywall++;
      if (d.payer !== undefined) s.payer++;
      if (l.u) s.comptes++;
    }
    const resultat: Resultat = {
      du: new Date(LANCEMENT).toISOString(), au: new Date(debut).toISOString(),
      evenements: lignes.length, illisibles, sansVisiteur, sansBras, visiteurs: lots.length, traces: lots.reduce((s, l) => s + l.traces.length, 0), bilan,
      ecrit: null,
    };
    if (!ecrire) return resultat;
    const quand = Date.now();
    const total: Ecrit = { nouveaux: 0, fusionnes: 0, dejaRattrapes: 0, comptesRelies: 0 };
    for (let i = 0; i < lots.length; i += LOT) {
      const r: Ecrit = await ctx.runMutation(internal.rattrapage.ecrire, { lots: lots.slice(i, i + LOT), quand });
      for (const k of Object.keys(total) as (keyof typeof total)[]) total[k] += r[k];
    }
    resultat.ecrit = total;
    return resultat;
  },
});

const propsV = v.record(v.string(), v.union(v.string(), v.number(), v.boolean()));

export const ecrire = internalMutation({
  args: {
    lots: v.array(v.object({ v: v.string(), doc: v.any(), u: v.optional(v.string()), traces: v.array(v.object({ e: v.string(), p: v.optional(propsV), t: v.number() })) })),
    quand: v.number(),
  },
  handler: async (ctx, { lots, quand }): Promise<Ecrit> => {
    const out: Ecrit = { nouveaux: 0, fusionnes: 0, dejaRattrapes: 0, comptesRelies: 0 };
    for (const l of lots) {
      const cur = await ctx.db.query("parcours").withIndex("by_v", (q) => q.eq("v", l.v)).first();
      if (cur && cur.r !== undefined) { out.dejaRattrapes++; continue; }
      let next = l.doc as ParcoursDoc;
      let u = cur?.u;
      if (cur) {
        const { _id, _creationTime, u: _u, r: _r, ...actuel } = cur;
        next = fusionner(next, actuel);
        out.fusionnes++;
      }
      if (!u && l.u) {
        const userId = ctx.db.normalizeId("users", l.u);
        const pris = userId ? await ctx.db.query("parcours").withIndex("by_u", (q) => q.eq("u", userId)).first() : null;
        if (userId && !pris) { u = userId; out.comptesRelies++; }
      }
      const doc = defined({ ...next, u: u as Id<"users"> | undefined, r: quand });
      if (cur) await ctx.db.replace(cur._id, doc);
      else { await ctx.db.insert("parcours", doc); out.nouveaux++; }
      for (const t of l.traces) await ctx.db.insert("traces", defined({ v: l.v, e: t.e, p: t.p, t: t.t }));
    }
    return out;
  },
});
