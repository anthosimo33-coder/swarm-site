import { ConvexError, v } from "convex/values";
import { liveUserId } from "./session";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { SIGNED, signMark, signMedia } from "./coverSign";
import { isLiveKey, isStablePart, joinVideoPage, liveKeyOf } from "./videoLive";
import { FREE_KEYS, KEY_MAX, PASS_BATCH, PASS_ERROR, PASS_MS, passFor, passOk, takePages } from "./boardQuota";

/**
 * Une page prête pour l'écran. Audit F28 (19/11) : chaque lecture recopiait tout l'arbre de la page pour y réécrire les
 * adresses des miniatures et des photos (signées, convex/coverSign.ts). La synchro les écrit désormais elle-même, et
 * marque la page (SIGNED) : une page marquée avec la clé et les versions en cours est rendue telle quelle, sans copie.
 * Une page pas encore réécrite (juste après un déploiement) ou signée avec une autre clé est réécrite ici, comme avant.
 */
function ready(data: unknown): unknown {
  if (data && typeof data === "object" && !Array.isArray(data) && SIGNED in data) {
    const { [SIGNED]: mark, ...rest } = data as Record<string, unknown>;
    if (mark === signMark()) return rest;
    data = rest;
  }
  const site = process.env.CONVEX_SITE_URL;
  return site ? signMedia(data, site).data : data;
}

/**
 * Le document d'une clé, prêt pour l'écran ; null s'il n'existe pas (ou est en cours de réécriture).
 * Une vidéo notée introuvable (mediaMiss, vidéo supprimée ou compte privé) n'a pas de fiche. Audit F14 (19/11) : ce test
 * lisait la liste globale `hidden` à CHAQUE appel, si bien que chaque vidéo notée introuvable relançait toutes les
 * requêtes ouvertes, de tous les comptes. Il ne lit plus que la ligne de cette vidéo ; les listes, elles, sont déjà
 * filtrées par la synchro (radarModels.ts, `missing`), et une miniature cassée entre deux passages est masquée par
 * l'écran (src/app/main.js, `is-broken`).
 */
async function read(ctx: QueryCtx, key: string, followed = false): Promise<unknown> {
  // La partie vivante d'une page vidéo ne se lit qu'avec sa page (convex/videoLive.ts).
  if (isLiveKey(key)) return null;
  const row = await ctx.db.query("boards").withIndex("by_key", (q) => q.eq("key", key)).first();
  if (!row) {
    // Une app fusionnée : sa fiche est celle de l'app qui l'a reprise (audit Q25 ; un seul saut).
    const to = key.startsWith("app:") && !followed ? await mergedInto(ctx, key.slice("app:".length)) : null;
    return to ? read(ctx, `app:${to}`, true) : null;
  }
  if (key.startsWith("video:")) {
    const miss = await ctx.db.query("mediaMiss").withIndex("by_key", (q) => q.eq("key", `v:${key.slice("video:".length)}`)).first();
    if (miss) return null; // fiche « introuvable »
  }
  const data = await stored(ctx, key, row);
  if (data === TRUNCATED) return null;
  if (!isStablePart(data)) return ready(data);
  // Page vidéo coupée (14/12/2026) : sa partie vivante, recollée à sa place. Absente (page en cours d'écriture ou
  // d'effacement) : rien plutôt qu'une page sans ses chiffres. Elle ne porte aucune adresse d'image : lue telle quelle.
  const liveRow = await ctx.db.query("boards").withIndex("by_key", (q) => q.eq("key", liveKeyOf(key))).first();
  const live = liveRow ? await stored(ctx, liveKeyOf(key), liveRow) : null;
  if (!live || live === TRUNCATED || typeof live !== "object" || Array.isArray(live)) return null;
  return joinVideoPage(ready(data) as Record<string, unknown>, live as Record<string, unknown>);
}

/** Le contenu rangé d'un document : `data`, ou ses morceaux recollés ; TRUNCATED s'il en manque (en cours de réécriture). */
const TRUNCATED = Symbol("morceaux incomplets");
async function stored(ctx: QueryCtx, key: string, row: { data: unknown; parts?: number }): Promise<unknown> {
  if (!row.parts) return row.data;
  // Grosse page rangée en morceaux de texte (convex/radarStore.ts, saveBoards) : recollée ici.
  const parts = await ctx.db.query("boardParts").withIndex("by_key_i", (q) => q.eq("key", key)).collect();
  if (parts.length !== row.parts) return TRUNCATED; // jamais une page tronquée
  return JSON.parse(parts.map((p) => p.text).join(""));
}

/**
 * L'app qui a repris une app fusionnée, d'après « apps:merged » (convex/radarModels.ts, audit Q25), ou null. Un lien
 * gardé (dossier, adresse notée) vers l'ancien slug mène ainsi à la bonne fiche au lieu de « fiche absente ».
 */
async function mergedInto(ctx: QueryCtx, slug: string): Promise<string | null> {
  const d = (await read(ctx, "apps:merged", true)) as { merged?: [string, string][] } | null;
  return d?.merged?.find(([from]) => from === slug)?.[1] ?? null;
}

/**
 * L'aperçu (19/11) : un compte sans abonnement (`users.pro` absent) ne reçoit que le top 3 du classement des apps
 * (trié par vues sur 30 jours), la fiche de ces 3 apps réduite à ses chiffres (ficheApercu, 08/12/2026), et les
 * chiffres publics (`stats`). Tout autre document vaut LOCKED : verrouillé, distinct de null (absent), vidéos comprises.
 * Le verrou est ici, pas à l'écran : rien de ce qui est fermé n'arrive au navigateur.
 */
export const PREVIEW_TOP = 3; // même valeur que PREVIEW_TOP de convex/radarModels.ts (vérifié par scripts/apercu.test.mjs)
const LOCKED = { locked: true } as const;
type App = { slug: string; name: string; icon?: unknown; niche?: unknown; views30?: number; standing?: unknown };
const appsOf = (d: unknown): App[] => (d && typeof d === "object" && Array.isArray((d as { apps?: unknown }).apps) ? (d as { apps: App[] }).apps : []);
/** Les seules clés qu'un compte sans abonnement peut lire (avec stats) : toute autre répond LOCKED sans rien lire. */
const previewable = (key: string) => key === "apps" || key === "search" || key.startsWith("app:");

type Top = { updatedAt?: unknown; apps: App[]; total: number };
/**
 * Le top de l'aperçu : « apps:top », écrit par la synchro (convex/radarModels.ts), quelques Ko. Audit F1 (19/11) : relire
 * « apps » (848 Ko en 4 morceaux) à chaque appel coûtait 80 fois ce qui était rendu. Tant que la synchro ne l'a pas
 * écrit (juste après un déploiement), il est tiré de « apps », comme avant.
 * Audit S29 (19/11) : seuls la date, le top et le nombre d'apps sortent. Les marchés (pays et nombre de créateurs
 * suivis), les apps par pays et les niches de la base payante partaient aussi au navigateur gratuit, qu'aucun écran
 * de l'aperçu ne lit.
 */
async function topOf(ctx: QueryCtx): Promise<Top | null> {
  const d = ((await read(ctx, "apps:top")) ?? (await read(ctx, "apps"))) as Partial<Top> | null;
  if (d === null) return null;
  // Champ par champ : rien d'autre du document n'arrive au navigateur gratuit. Une app du classement porte aussi ses
  // meilleures vidéos (accroche, auteur) : la recette, fermée depuis le 08/12/2026 ; seuls ses chiffres sortent.
  const apps = appsOf(d).slice(0, PREVIEW_TOP).map(({ slug, name, icon, niche, views30, standing }) => ({ slug, name, icon, niche, views30, standing }));
  return { updatedAt: d.updatedAt, apps, total: typeof d.total === "number" ? d.total : appsOf(d).length };
}

async function preview(ctx: QueryCtx, key: string): Promise<unknown> {
  if (key === "stats") return read(ctx, key);
  if (!previewable(key)) return LOCKED;
  const top = await topOf(ctx);
  if (key === "apps") return top === null ? null : { ...top, preview: true };
  const open = new Set((top?.apps ?? []).map((a) => a.slug));
  // Recherche : les apps ouvertes seulement, sans relire l'index « search » (389 Ko).
  if (key === "search") return top === null ? null : { apps: top.apps.map(({ slug, name, icon, niche, views30 }) => ({ slug, name, icon, niche, views30 })), creators: [], formats: [] };
  if (key.startsWith("app:")) {
    const slug = key.slice("app:".length);
    const to = open.has(slug) ? slug : await mergedInto(ctx, slug); // l'ancien slug d'une app du top
    const app = to ? top?.apps.find((a) => a.slug === to) : undefined;
    if (!app) return LOCKED;
    const d = await read(ctx, `app:${app.slug}`);
    return d === null ? null : ficheApercu(d, app);
  }
  // Une vidéo ne se regarde qu'avec l'abonnement (08/12/2026) : son accroche, son auteur et son lien sont la recette.
  // previewable l'a déjà fermée sans rien lire : inconnue, introuvable ou d'une app ouverte, la même réponse (audit S15).
  return LOCKED;
}

/**
 * La fiche d'une app ouverte sans abonnement (maquettes « FicheApercu », 08/12/2026) : les chiffres ouverts, la recette
 * fermée. Sortent ses vues, son rang (calculé par la synchro, apps:top), le nombre de ses vidéos, de ses formats, de ses
 * comptes et de ses pays, et les miniatures de ses meilleures vidéos avec leurs vues. Ne sortent jamais : les accroches
 * et les noms des formats, les comptes qui la poussent, les pays, ni les vidéos elles-mêmes (identifiant, auteur,
 * accroche, lien). Champ par champ, comme topOf : un champ ajouté à la fiche payante n'arrive pas ici par mégarde.
 */
export const PREVIEW_VIDEOS = 8;
function ficheApercu(doc: unknown, app: App): unknown {
  const d = (doc && typeof doc === "object" ? doc : {}) as Record<string, unknown>;
  const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  const count = (x: unknown) => (Array.isArray(x) ? x.length : 0);
  const videos = (Array.isArray(d.videos) ? (d.videos as { cover?: unknown; views?: unknown }[]) : [])
    .filter((v) => v && typeof v.cover === "string")
    .slice(0, PREVIEW_VIDEOS)
    .map((v) => ({ cover: v.cover as string, views: num(v.views) }));
  return {
    preview: true,
    slug: app.slug,
    name: typeof d.name === "string" ? d.name : app.name,
    icon: d.icon ?? app.icon ?? null,
    niche: typeof d.niche === "string" ? d.niche : null,
    views30: num(d.views30),
    standing: app.standing ?? null,
    videoCount: num(d.videoCount),
    formats: count(d.formats),
    accounts: num(d.accounts),
    markets: count(d.markets),
    videos,
  };
}

/**
 * Les données d'un écran de l'app (« apps », « app:astraai », « video:<id> »…), réservées aux personnes connectées.
 * null : pas connecté, ou écran sans données ; LOCKED : fermé sans abonnement (preview).
 * Abonné : chaque page demande son laissez-passer (`pass`, délivré par `passes`, audit S22 : convex/boardQuota.ts) ;
 * sans laissez-passer valable, l'erreur PASS_ERROR, sans rien lire (l'app en demande un et reprend l'abonnement ; une
 * app d'avant le quota y montre « les données arrivent »). Rien n'est lu ni écrit pour compter : la requête ne relance
 * pas les pages déjà ouvertes quand le compteur bouge.
 */
export const get = query({
  args: { key: v.string(), pass: v.optional(v.string()) },
  handler: async (ctx, { key, pass }) => {
    const userId = await liveUserId(ctx);
    if (userId === null) return null;
    if ((await ctx.db.get(userId))?.pro === true) return proRead(ctx, userId, key, pass);
    return preview(ctx, key);
  },
});

async function proRead(ctx: QueryCtx, userId: string, key: string, pass: string | undefined): Promise<unknown> {
  if (!FREE_KEYS.has(key) && !passOk(userId, key, pass, Date.now())) throw new ConvexError({ code: PASS_ERROR });
  return read(ctx, key);
}

/**
 * Les laissez-passer des pages qu'un abonné ouvre (audit S22) : un par clé, valable PASS_MS, comptés sur le quota
 * (convex/boardQuota.ts). `refused` : les clés au-delà du quota, `until` : quand de nouvelles pages rouvrent, `at` :
 * l'heure du serveur (l'app en tire son échéance, quelle que soit l'avance ou le retard de son horloge). Sans
 * abonnement, rien (l'aperçu n'en demande pas). PASS_BATCH clés au plus par appel ; l'app regroupe ses demandes.
 */
export const passes = mutation({
  args: { keys: v.array(v.string()) },
  handler: async (ctx, { keys }) => {
    const none = { passes: {} as Record<string, string>, exp: 0, refused: [] as string[], until: null as number | null, at: Date.now() };
    const userId = await liveUserId(ctx);
    if (userId === null || (await ctx.db.get(userId))?.pro !== true) return none;
    const want = [...new Set(keys)].filter((k) => k.length > 0 && k.length <= KEY_MAX && !FREE_KEYS.has(k)).slice(0, PASS_BATCH);
    if (!want.length) return none;
    const now = Date.now();
    const { granted, until } = await takePages(ctx, userId, want.length, now);
    const exp = now + PASS_MS;
    const out: Record<string, string> = {};
    for (const key of want.slice(0, granted)) {
      const p = passFor(userId, key, exp);
      if (p) out[key] = p;
    }
    return { passes: out, exp, refused: want.slice(granted), until, at: now };
  },
});
