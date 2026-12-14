"use node";

import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { internalAction, type ActionCtx } from "./_generated/server";
import { AI_WAIT_MAX_MS, backgroundOff } from "./background";

/**
 * Lecture des images par Claude Haiku 5.5 (clé ANTHROPIC_API_KEY, recopiée de celle du Radar, jamais affichée).
 *
 * 1. Chaque vidéo montrée : son TYPE de contenu et le TEXTE incrusté à l'écran, lus sur sa miniature. Le Radar n'a pas
 *    le texte des montages (CapCut) — 14/11, « Study for your biology exam 2x faster » de @ivylearns8 — et coupe les
 *    longs. Le carrousel, lui, vient de TikTok (convex/radarSlides.ts) et prime sur le type lu ici.
 * 2. Chaque compte surtout « ambassadeur » : le genre apparent de la personne qui se filme (photo de profil + 3
 *    miniatures). Les autres comptes sont « sans visage », sans appel.
 *
 * Essai du 14/11 sur 50 comptes : ~95 % des types justes à l'œil, une fois la catégorie « extrait repris » ajoutée
 * (sans elle, les comptes de clips de séries passaient « ambassadeur » et prenaient le genre de l'acteur).
 * SWARM_KINDS_LIMIT (dev) plafonne le nombre de lectures.
 */
const MODEL = "claude-haiku-5-5";
const PRICE_IN = 0.1 / 1e6, PRICE_OUT = 0.5 / 1e6;
const PARALLEL = 6;
const BUDGET_MS = 240_000;
export const TYPES = ["ambassadeur", "extrait_repris", "histoire_messages", "demo_ecran", "motion", "ambiance_texte", "autre"] as const;

const TYPE_RULES = `- ambassadeur : la personne qui tient le compte se filme elle-même (face caméra, parle, réagit, vlog, se montre en train d'utiliser l'app), même avec du texte par-dessus. Image de qualité téléphone, cadrage selfie ou filmé de près.
- extrait_repris : un extrait de film, de série, de drama, d'émission, de match ou une célébrité connue (acteur, rappeur, sportif), repris par le compte et non filmé par lui, généralement avec une phrase par-dessus.
- histoire_messages : des bulles de conversation (SMS, WhatsApp, iMessage, DM, interface de chat) sont visibles et sont l'élément principal, souvent sur fond de jeu vidéo ou de décor. Un simple texte posé sur une image n'en est pas une.
- demo_ecran : une capture ou un enregistrement de l'écran d'une app ou d'un site (interface visible), qui n'est pas une conversation.
- motion : animation, motion design, illustration ou 3D, personnage ou avatar généré, texte animé sur fond graphique.
- ambiance_texte : image ou vidéo d'ambiance (paysage, objet, mains, plan de coupe, photo d'illustration, photo floue d'une personne) avec un texte qui domine, sans personne qui s'adresse à la caméra.
- autre : rien de tout ça (photo de produit, image vide ou noire…).`;

const VIDEO_SYSTEM = `Tu reçois la miniature (première image) d'une vidéo TikTok ou Instagram qui fait la promotion d'une application.
1. type : son type de contenu.
${TYPE_RULES}
2. text : le texte incrusté dans l'image (titre, sous-titres, phrases posées sur la vidéo, messages d'une conversation), recopié EXACTEMENT, dans sa langue, sans traduire ni corriger, émojis compris ; une ligne de texte par ligne. Ignore l'interface de TikTok ou d'Instagram (boutons, pseudo, compteurs, durée) et les mots isolés d'un décor. Chaîne vide s'il n'y a pas de texte.`;

// 18/11 : la photo de profil faisait le genre (@user4947097136093 : photo d'une femme, vidéos de football et d'hommes
// générés → « femme ») ; c'est désormais le contenu qui décide, miniature par miniature.
const GENDER_SYSTEM = `Ces images viennent d'un compte TikTok qui fait la promotion d'une application : sa photo de profil (si elle existe), puis les miniatures de ses vidéos les plus vues ou de ses carrousels de photos, numérotées.
On cherche si une personne incarne ce compte, c'est-à-dire se montre elle-même DANS SES VIDÉOS : elle se filme, parle face caméra, réagit, se montre en train d'utiliser l'app, ou pose sur ses propres photos (selfies compris). C'est le contenu qui décide. La photo de profil sert seulement à reconnaître cette personne : elle ne suffit jamais. Un compte avec la photo d'une personne mais qui ne publie que des extraits, des célébrités, des matchs, des personnages, des écrans, des animations ou des images reprises est un compte sans visage.
- covers : pour chaque miniature, dans l'ordre (la photo de profil n'en fait pas partie), true si la personne qui tient le compte s'y montre elle-même, false sinon (personne, une célébrité, un extrait de film, de série ou de match, un personnage, une personne générée, des mains, une autre personne).
- gender : le genre apparent de cette personne (femme ou homme) si on la voit clairement se montrer dans au moins une miniature ; sans_visage si elle ne se montre dans aucune ; incertain si plusieurs personnes différentes se montrent tour à tour, ou si c'est impossible à dire.
Ne te fonde jamais sur un pseudo seul.`;

const videoSchema = {
  type: "object", additionalProperties: false, required: ["type", "text"],
  properties: { type: { type: "string", enum: [...TYPES] }, text: { type: "string" } },
} as const;
const genderSchema = {
  type: "object", additionalProperties: false, required: ["covers", "gender"],
  properties: { covers: { type: "array", items: { type: "boolean" } }, gender: { type: "string", enum: ["femme", "homme", "sans_visage", "incertain"] } },
} as const;

type Img = { type: "image"; source: Anthropic.URLImageSource };

/**
 * Une image rangée chez Swarm, envoyée à Claude par son adresse publique (le stockage Convex, ctx.storage.getUrl à la
 * copie, convex/imageCopy.ts) : Anthropic la télécharge lui-même. 14/12/2026 : l'action la téléchargeait puis la
 * renvoyait en base64 (~1,6 Gio de sortie par jour pour fillVideos, 0,44 pour fillGender). Comme avant, une image
 * minuscule (< 500 octets) ou dans un format que Claude ne lit pas n'est pas envoyée : taille et type sont ceux du
 * fichier rangé (_storage, lus par coverLookup / avatarLookup), rien n'est téléchargé pour les connaître.
 */
const MIN_BYTES = 500;
const AI_TYPES = /^image\/(jpeg|png|webp|gif)$/;
function image(found: { url: string | null; size?: number; type?: string }): Img | null {
  if (!found.url || (found.size ?? MIN_BYTES) < MIN_BYTES || (found.type !== undefined && !AI_TYPES.test(found.type))) return null;
  return { type: "image", source: { type: "url", url: found.url } };
}

const limit = () => { const n = Number(process.env.SWARM_KINDS_LIMIT); return Number.isFinite(n) && n > 0 ? n : null; };

/**
 * Lance `work` sur chaque élément, PARALLEL à la fois, sans dépasser le budget de temps ; `save` range les résultats par
 * paquets de SAVE_EVERY au fil de l'eau (audit Q69, 19/11 : rangés seulement en fin de lot, une action coupée perdait
 * jusqu'à 149 lectures déjà payées, payées une seconde fois 6 h plus tard).
 */
const SAVE_EVERY = 25;
async function pool<T, R>(items: T[], start: number, work: (x: T) => Promise<R>, save: (rs: R[]) => Promise<void>): Promise<R[]> {
  const out: R[] = [];
  let next = 0, saved = 0, saving: Promise<void> = Promise.resolve();
  const flush = (all: boolean) => {
    while (out.length - saved >= SAVE_EVERY || (all && out.length > saved)) {
      const batch = out.slice(saved, saved + SAVE_EVERY);
      saved += batch.length;
      saving = saving.then(() => save(batch));
      saving.catch(() => {}); // l'erreur remonte au dernier await, pas comme rejet non traité
    }
    return saving;
  };
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    while (next < items.length && Date.now() - start < BUDGET_MS) { out.push(await work(items[next++])); void flush(false); }
  }));
  await flush(true);
  return out;
}

/**
 * Le client de l'API : 60 s par appel et une seule reprise (audit Q69 : les valeurs par défaut du SDK, 10 min et 2
 * reprises, laissaient un appel qui pend dépasser la coupure de 10 min de l'action).
 */
const newClient = () => new Anthropic({ timeout: 60_000, maxRetries: 1 });
/**
 * Une erreur passagère de l'API (trop d'appels, surcharge, panne, délai, réseau) : la lecture est reprise sans compter
 * d'essai, comme un silence de TikTok (audit Q69 : 3 erreurs passagères abandonnaient la vidéo ou le compte pour toujours).
 */
const transient = (e: unknown) => e instanceof Anthropic.RateLimitError || e instanceof Anthropic.APIConnectionError
  || (e instanceof Anthropic.APIError && ((e.status ?? 0) >= 500 || e.status === 429));
/**
 * Anthropic n'a pas pu télécharger l'image par son adresse (400, error_code media_download_failed ; ou la lecture par
 * adresse coupée pour l'organisation) : reprise plus tard comme une erreur passagère, jamais un échec définitif (le
 * fichier a pu être remplacé ou effacé entre la recherche et l'appel ; le passage suivant relit son adresse).
 */
const unfetched = (e: unknown) => e instanceof Anthropic.APIError && e.status === 400
  && (e.errorCode === "media_download_failed" || e.errorCode === "organization_url_fetch_disabled");

const LEASE_MS = 6 * 60_000;
/**
 * Lectures de pages TikTok à la fois, pour les photos de profil pas encore rangées (les miniatures ne sont plus lues
 * d'ici depuis le 14/12/2026). 16/11 : 6 à la fois, ~900 en 6 min depuis les serveurs de Convex, et TikTok ne répondait
 * plus à la moitié du dernier lot (vidéos pourtant vivantes, lues une à une).
 */
const TIKTOK_AT_ONCE = 2;
/** Miniatures montrées à l'IA pour le genre d'un compte : ses vidéos les plus vues, tous types confondus (18/11). */
const GENDER_COVERS = 5;

/** Un goulot : au plus TIKTOK_AT_ONCE lectures de pages TikTok à la fois, pour une action. */
function pacer() {
  let busy = 0;
  const waiting: (() => void)[] = [];
  return async <T,>(f: () => Promise<T>): Promise<T> => {
    while (busy >= TIKTOK_AT_ONCE) await new Promise<void>((r) => waiting.push(r));
    busy++;
    try { return await f(); } finally { busy--; waiting.shift()?.(); }
  };
}
type Slot = ReturnType<typeof pacer>;
/**
 * Une image pour la lecture IA. Sans image, la raison : « disparue » (TikTok le dit : abandon), « sans réponse » (refus
 * passager : reprise sans compter d'essai), « sans miniature » / « sans photo », « image illisible » (un essai). Sans page
 * chez Swarm (ni miniature rangée) : la vidéo ou le compte n'est plus montré (sa page est partie au ménage d'une
 * synchro), sa lecture est retirée de la file — 16/11 : 93 « inconnue » sur un lot de 98, comptées comme des échecs ; la
 * synchro la remet si elle revient.
 */
type Fetched = { img: Img | null; why?: string; retry?: boolean; gone?: boolean; unshown?: boolean; wait?: boolean };
type Stored = { url: string | null; size?: number; type?: string };
/**
 * La miniature d'une vidéo : seulement celle que la copie de la synchro a rangée (copyMedia, convex/radarSync.ts). 14/12 :
 * elle n'est plus copiée d'ici chez TikTok (covers.ensure, action dans l'action : l'attente des pages TikTok payée deux
 * fois, et la même image recopiée ensuite par copyMedia, qui la jetait). Pas encore rangée : `wait`, reprise au passage
 * suivant sans essai (radarStore, AI_WAIT_MS) ; copie notée en échec (mediaMiss : TikTok l'a dite disparue, ou sans
 * miniature) : un essai, comme quand covers.ensure rendait « sans miniature » pendant sa pause de 6 h.
 */
async function coverFor(ctx: ActionCtx, videoId: string): Promise<Fetched> {
  const found: Stored & { handle: string | null; miss?: boolean } = await ctx.runQuery(internal.radarStore.coverLookup, { id: videoId });
  if (!found.url) return !found.handle ? { img: null, unshown: true } : found.miss ? { img: null, why: "miniature introuvable" } : { img: null, wait: true };
  const img = image(found);
  return img ? { img } : { img: null, why: "image illisible" }; // rangée mais vide ou minuscule : réessayer n'y change rien
}
/** La photo de profil : rangée chez Swarm, sinon copiée chez TikTok par le goulot (covers.ensureAvatar, inchangé). */
async function avatarFor(ctx: ActionCtx, slot: Slot, handle: string): Promise<Fetched> {
  let found: Stored & { known: boolean } = await ctx.runQuery(internal.radarStore.avatarLookup, { handle });
  if (!found.url) {
    if (!found.known) return { img: null, unshown: true };
    const r: { url: string | null; gone: boolean; blank?: boolean } = await slot(() => ctx.runAction(internal.covers.ensureAvatar, { handle }));
    if (!r.url) return r.gone ? { img: null, gone: true, why: "compte disparu" } : r.blank ? { img: null, why: "sans photo" } : { img: null, retry: true, why: "sans réponse" };
    // Copiée à l'instant : sa taille et son type se lisent dans _storage, comme pour une photo déjà rangée ; rangée mais
    // pas dans un format d'image servi (avatarLookup ne la rend pas) : illisible, comme quand elle était téléchargée.
    found = await ctx.runQuery(internal.radarStore.avatarLookup, { handle });
  }
  const img = image(found);
  return img ? { img } : { img: null, why: "image illisible" };
}
/** Réponse coupée par la limite de jetons : le JSON structuré ne se lit plus (« Unterminated string in JSON »). */
const cut = (e: unknown) => e instanceof Error && /structured output/i.test(e.message);
const tally = (whys: (string | undefined)[]) =>
  Object.entries(whys.reduce((n, w) => (w ? { ...n, [w]: (n[w] ?? 0) + 1 } : n), {} as Record<string, number>)).map(([k, n]) => `${n} ${k}`).join(", ");
const newToken = () => Math.random().toString(36).slice(2);

export const fillVideos = internalAction({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args): Promise<{ read: number; cost: number }> => {
    const start = Date.now();
    const site = process.env.CONVEX_SITE_URL;
    if (!process.env.ANTHROPIC_API_KEY || !site || backgroundOff()) return { read: 0, cost: 0 };
    // Une seule chaîne à la fois, et rien pendant une synchro.
    const token = args.token ?? newToken();
    if (!(await ctx.runMutation(internal.radarStore.takeLease, { name: "ai-videos", token, ms: LEASE_MS, now: start }))) return { read: 0, cost: 0 };
    const ids = await ctx.runMutation(internal.radarStore.claimVideoAi, { limit: 150, now: start, max: limit() });
    // Plus rien à lire : la chaîne s'arrête. Les lectures rangées entrent dans les écrans à la synchro de nuit, jamais
    // par une synchro relancée d'ici (19/11 : ~23 synchros complètes par jour, relancées ainsi, 114 Go/jour lus en base).
    if (!ids.length) {
      await ctx.runMutation(internal.radarStore.dropLease, { name: "ai-videos", token });
      return { read: 0, cost: 0 };
    }
    const client = newClient();
    let tin = 0, tout = 0;
    type Out = { videoId: string; ok: boolean; type?: string; text?: string; retry?: boolean; gone?: boolean; unshown?: boolean; wait?: boolean; why?: string };
    const saveVideos = async (rs: Out[]) => { await ctx.runMutation(internal.radarStore.saveVideoAi, { items: rs.map(({ why: _w, ...x }) => x), now: Date.now() }); };
    const out: Out[] = await pool(ids, start, async (videoId): Promise<Out> => {
      const { img, why, retry, gone, unshown, wait } = await coverFor(ctx, videoId);
      if (!img) return { videoId, ok: false, why, retry, gone, unshown, wait };
      try {
        // 4 000 jetons : un long texte à l'écran en écriture non latine dépassait 1 500 (16/11, JSON coupé) ;
        // on ne paie que les jetons écrits.
        const r = await client.messages.parse({
          model: MODEL, max_tokens: 4000, system: VIDEO_SYSTEM,
          output_config: { effort: "low", format: jsonSchemaOutputFormat(videoSchema) },
          messages: [{ role: "user", content: [img, { type: "text", text: "Miniature de la vidéo." }] }],
        });
        tin += r.usage.input_tokens; tout += r.usage.output_tokens;
        const p = r.parsed_output;
        if (r.stop_reason !== "end_turn" || !p) return { videoId, ok: false, why: `réponse ${r.stop_reason}` };
        return { videoId, ok: true, type: p.type, text: Array.from(p.text.trim()).slice(0, 1500).join("") };
      } catch (e) {
        console.error(`[ia vidéos] ${videoId} : ${e instanceof Error ? e.message : String(e)}`);
        if (transient(e)) return { videoId, ok: false, retry: true, why: "API indisponible" };
        if (unfetched(e)) return { videoId, ok: false, retry: true, why: "image non téléchargée par l'API" };
        return { videoId, ok: false, why: cut(e) ? "réponse coupée" : "erreur" };
      }
    }, saveVideos);
    const whys = tally(out.map((x) => x.why));
    const unshown = out.filter((x) => x.unshown).length, waiting = out.filter((x) => x.wait).length;
    const cost = tin * PRICE_IN + tout * PRICE_OUT;
    const left = await ctx.runQuery(internal.radarStore.aiLeft, { table: "videoAi", now: Date.now() });
    const capped = limit() !== null && out.length < ids.length;
    if (left && !capped && out.length === ids.length) await ctx.scheduler.runAfter(5_000, internal.radarAi.fillVideos, { token });
    else await ctx.runMutation(internal.radarStore.dropLease, { name: "ai-videos", token });
    console.log(`[ia vidéos] ${out.length} lues, ${out.filter((x) => x.ok).length} réussies${unshown ? `, ${unshown} retirées (plus montrées)` : ""}${waiting ? `, ${waiting} miniatures pas encore rangées (passage suivant)` : ""}${whys ? ` (échecs : ${whys})` : ""}, ${tin}+${tout} tokens, ${cost.toFixed(4)} $, ${left ? "il en reste" : "plus rien à lire"}`);
    return { read: out.length, cost };
  },
});

export const fillGender = internalAction({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args): Promise<{ read: number; cost: number }> => {
    const start = Date.now();
    const site = process.env.CONVEX_SITE_URL;
    if (!process.env.ANTHROPIC_API_KEY || !site || backgroundOff()) return { read: 0, cost: 0 };
    const token = args.token ?? newToken();
    if (!(await ctx.runMutation(internal.radarStore.takeLease, { name: "ai-gender", token, ms: LEASE_MS, now: start }))) return { read: 0, cost: 0 };
    const rows = await ctx.runMutation(internal.radarStore.claimGender, { limit: 100, now: start, max: limit() });
    if (!rows.length) { await ctx.runMutation(internal.radarStore.dropLease, { name: "ai-gender", token }); return { read: 0, cost: 0 }; }
    const client = newClient();
    let tin = 0, tout = 0;
    // Photo de profil par le goulot (16/11 : 6 comptes × 4 images à la fois, par /avatar et /cover), miniatures rangées.
    // Sans aucune image : reprise sans essai si TikTok n'a pas répondu, abandon si le compte a disparu, un essai sinon.
    const slot = pacer();
    type Out = { handle: string; ok: boolean; gender?: string; self?: number; covers?: number; retry?: boolean; gone?: boolean; unshown?: boolean; wait?: boolean; why?: string };
    const saveGenders = async (rs: Out[]) => { await ctx.runMutation(internal.radarStore.saveGender, { items: rs.map(({ why: _w, ...x }) => x), now: Date.now() }); };
    const out: Out[] = await pool(rows, start, async ({ handle, ids, since }): Promise<Out> => {
      const shots = await Promise.all(ids.slice(0, GENDER_COVERS).map((id) => coverFor(ctx, id)));
      // Une miniature pas encore rangée (la copie de la synchro tourne) : le compte attend le passage suivant, sans essai
      // ni photo de profil demandée, pour être lu sur les mêmes images. Entré dans la file depuis plus de AI_WAIT_MAX_MS :
      // lu sur les miniatures rangées, celles qui manquent comptant comme un silence de TikTok.
      if (shots.some((g) => g.wait) && start - (since ?? 0) < AI_WAIT_MAX_MS) return { handle, ok: false, wait: true };
      const got = [await avatarFor(ctx, slot, handle), ...shots];
      const imgs = got.map((g) => g.img).filter((x): x is Img => x !== null);
      const covers = got.slice(1).map((g) => g.img).filter((x): x is Img => x !== null);
      // Sans miniature lisible, le contenu ne peut pas trancher : la photo de profil seule ne suffit plus (18/11).
      if (!covers.length) {
        if (got[0].gone) return { handle, ok: false, gone: true, why: "compte disparu" };
        if (got.every((g) => g.unshown)) return { handle, ok: false, unshown: true };
        if (got.slice(1).some((g) => g.retry || g.wait)) return { handle, ok: false, retry: true, why: "sans réponse" };
        return { handle, ok: false, why: imgs.length ? "aucune miniature" : "aucune image" };
      }
      try {
        const avatar = got[0].img;
        const content = [
          ...(avatar ? [{ type: "text" as const, text: "Photo de profil :" }, avatar] : [{ type: "text" as const, text: "Pas de photo de profil." }]),
          ...covers.flatMap((img, i) => [{ type: "text" as const, text: `Miniature ${i + 1} :` }, img]),
          { type: "text" as const, text: `Compte @${handle}, ${covers.length} miniature${covers.length > 1 ? "s" : ""}.` },
        ];
        const r = await client.messages.parse({
          // 2 000 jetons : 800 coupait 1 lecture sur 100 (18/11, avec 5 miniatures) ; on ne paie que ceux écrits.
          model: MODEL, max_tokens: 2000, system: GENDER_SYSTEM,
          output_config: { effort: "low", format: jsonSchemaOutputFormat(genderSchema) },
          messages: [{ role: "user", content }],
        });
        tin += r.usage.input_tokens; tout += r.usage.output_tokens;
        const p = r.parsed_output;
        if (r.stop_reason !== "end_turn" || !p) return { handle, ok: false, why: `réponse ${r.stop_reason}` };
        // La règle (combien de miniatures il faut) s'applique à l'écran (convex/radarSync.ts) : on garde les comptes bruts.
        const self = p.covers.slice(0, covers.length).filter(Boolean).length;
        return { handle, ok: true, gender: self === 0 ? "sans_visage" : p.gender, self, covers: covers.length };
      } catch (e) {
        console.error(`[ia genre] @${handle} : ${e instanceof Error ? e.message : String(e)}`);
        if (transient(e)) return { handle, ok: false, retry: true, why: "API indisponible" };
        if (unfetched(e)) return { handle, ok: false, retry: true, why: "image non téléchargée par l'API" };
        return { handle, ok: false, why: cut(e) ? "réponse coupée" : "erreur" };
      }
    }, saveGenders);
    const whys = tally(out.map((x) => x.why));
    const unshown = out.filter((x) => x.unshown).length, waiting = out.filter((x) => x.wait).length;
    const cost = tin * PRICE_IN + tout * PRICE_OUT;
    const left = await ctx.runQuery(internal.radarStore.aiLeft, { table: "accountAi", now: Date.now() });
    if (left && out.length === rows.length) await ctx.scheduler.runAfter(5_000, internal.radarAi.fillGender, { token });
    else await ctx.runMutation(internal.radarStore.dropLease, { name: "ai-gender", token });
    console.log(`[ia genre] ${out.length} comptes lus, ${out.filter((x) => x.ok).length} réussis${unshown ? `, ${unshown} retirés (plus montrés)` : ""}${waiting ? `, ${waiting} en attente de miniatures pas encore rangées` : ""}${whys ? ` (échecs : ${whys})` : ""}, ${tin}+${tout} tokens, ${cost.toFixed(4)} $, ${left ? "il en reste" : "plus rien à lire"}`);
    return { read: out.length, cost };
  },
});
