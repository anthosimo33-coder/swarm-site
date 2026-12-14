import { docBytes, type MemoryDoc } from "./convex-memory-db";

/**
 * UN MONDE DE TEST À LA TAILLE DE LA PROD (14/12/2026, facture Convex) : les octets lus par appel ne se mesurent que sur
 * des documents de la bonne taille. Calé sur ce que la prod dit d'elle-même :
 *  - ~2 450 apps (2 387 le 02/12, convex/kitQueue.ts) ; relire la table coûte 2,3 Mio par appel (`appRules`, décembre),
 *    soit ~0,96 Ko par app : fiche (niche, phrase, nature, App Store, campagne), résumé du réseau, recherches, hashtags
 *    (ici ~1,04 Ko : 2,48 Mio la table, 8 % de plus que la prod) ;
 *    leurs seuls motifs pesaient 0,38 Mo pour 2 187 apps (radarSignals.appLiteValidator), ~0,17 Ko par app ;
 *  - une vidéo relevée : légende (300 caractères au plus), texte à l'écran, son, 12 relevés de vues, et l'adresse signée de
 *    sa miniature (~0,28 Ko, ~30 % du document).
 * Tout est inventé, tiré d'une graine fixe : hôtes example.invalid, pseudos « compteN », identifiants courts.
 */

export const DAY = 86_400_000;

/** Hasard à graine fixe (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const MOTS = ["glow", "sleep", "focus", "budget", "learn", "photo", "habit", "date", "fit", "calm", "note", "plan", "chat", "lingo", "scan", "cook"];
const NICHES = ["productivite", "sante", "education", "finance", "rencontres", "photo", "jeux", "bien-etre"];
const phrase = (r: () => number, mots: number) => Array.from({ length: mots }, () => MOTS[Math.floor(r() * MOTS.length)]).join(" ");
/** L'adresse signée d'une miniature, de la longueur de celles de TikTok (~280 caractères), sur un hôte inventé. */
export const coverOf = (videoId: string) =>
  `https://example.invalid/obj/tos-maliva-p-0068/${videoId}o${"a".repeat(32)}~tplv-photomode-zoomcover:720:720.jpeg?dr=14555&x-expires=1765000000&x-signature=${"b".repeat(28)}%3D&t=${"c".repeat(8)}&ps=${"d".repeat(8)}&shp=${"e".repeat(8)}&shcp=${"f".repeat(8)}&idc=no1a&biz_tag=tt_photomode&sc=cover`;

export type World = {
  tables: Record<string, MemoryDoc[]>;
  add: (table: string, fields: Record<string, unknown>) => MemoryDoc;
  r: () => number;
};

/**
 * Un monde vide : les identifiants et les dates de création ne dépendent que de lui ; l'ordre des identifiants n'est
 * pas celui de la création (une permutation), comme en Convex.
 */
export function world(seed = 1): World {
  let seq = 0;
  const tables: Record<string, MemoryDoc[]> = {};
  const add = (table: string, fields: Record<string, unknown>): MemoryDoc => {
    seq += 1;
    const id = (Math.imul(seq, 2_654_435_761) >>> 0).toString(16).padStart(8, "0");
    const doc = { ...fields, _id: `${table}_${id}`, _creationTime: seq } as MemoryDoc;
    (tables[table] ??= []).push(doc);
    return doc;
  };
  return { tables, add, r: rng(seed) };
}

/** Une app à la taille de celles de la prod. `extra` écrase ce qui est tiré. */
export function realApp(w: World, i: number, now: number, extra: Record<string, unknown> = {}): MemoryDoc {
  const r = w.r;
  const base = `${MOTS[i % MOTS.length]}${i}`;
  const strong = r() < 0.5 ? [base] : [base, `${base}app`];
  const paused = r() < 0.32;
  const tracked = r() < 0.36 ? Math.floor(1 + r() * 60) : r() < 0.5 ? 0 : undefined;
  const at = now - Math.floor(r() * 60) * DAY;
  return w.add("radarApps", {
    slug: base,
    name: `${base.charAt(0).toUpperCase()}${base.slice(1)}`,
    rivalOf: r() < 0.06 ? ["projet-a"] : [],
    strong,
    weak: r() < 0.35 ? [`${base} app`] : [],
    context: r() < 0.5 ? ["app", "download", "lien en bio"] : [],
    ...(r() < 0.1 ? { not: [`${MOTS[(i + 3) % MOTS.length]} ${base}`] } : {}),
    searches: [...strong, ...strong.map((s) => `#${s}`)],
    status: paused ? "paused" : "active",
    ...(paused ? { pausedReason: r() < 0.5 ? "essai" : r() < 0.6 ? "attente" : "perimetre" } : {}),
    source: "manual",
    createdAt: at - DAY,
    networkSearchedAt: at,
    deepSearchedAt: at,
    networkSearch: { requestedAt: at, startedAt: at, finishedAt: at + 60_000, step: 4, steps: 4, attached: Math.floor(r() * 20), signals: Math.floor(r() * 5), outcome: "done" },
    tagCounts: strong.map((s) => ({ tag: `#${s}`, videos: Math.floor(r() * 5_000), paid: Math.floor(r() * 30), at })),
    ...(tracked !== undefined ? { trackedCount: tracked } : {}),
    net: {
      accounts: tracked ?? 0,
      active: Math.floor((tracked ?? 0) * 0.7),
      ...(r() < 0.3 ? { offTopic: Math.floor(1 + r() * 9) } : {}),
      posts7d: Math.floor(r() * 40),
      ...(tracked
        ? { best: { handle: `compte${i}`, url: `https://www.tiktok.com/@compte${i}/video/7${String(i).padStart(6, "0")}`, views: Math.floor(r() * 1e6), multiplier: Math.round(r() * 50) / 10, publishedAt: at } }
        : {}),
      ...(tracked ? { countries: [{ code: "FR", accounts: 3 }, { code: "US", accounts: 2 }] } : {}),
      at: now - DAY,
    },
    niche: NICHES[i % NICHES.length],
    pitch: `Une app pour ${phrase(r, 5)}.`,
    nicheBy: "ai",
    nicheAt: at,
    ...(r() < 0.7 ? { nature: { digital: true, kind: "app", aboutIt: "oui", why: `Les comptes montrent ${phrase(r, 4)}.` }, natureAt: at, natureV: 3 } : {}),
    ...(r() < 0.35 ? { store: { storeId: String(1_000_000 + i), artist: `Studio ${MOTS[i % MOTS.length]}`, genre: "Productivity", released: "2025-03-01" }, siblingsAt: at } : {}),
    ...(r() < 0.08
      ? {
          market: {
            source: "place",
            productKind: "app",
            org: `Agence ${i}`,
            campaignUrl: `https://example.invalid/campagne/${i}`,
            campaigns: 2,
            creators: 14,
            views: 120_000,
            spentCents: 90_000,
            rateCents: 150,
            about: `Campagne : ${phrase(r, 14)}.`,
          },
        }
      : {}),
    ...extra,
  });
}

/** `n` apps à la taille de la prod (cf l'en-tête). */
export function realApps(w: World, n: number, now: number): MemoryDoc[] {
  return Array.from({ length: n }, (_, i) => realApp(w, i, now));
}

/** Un compte suivi à la taille de la prod. */
export function realAccount(w: World, i: number, appId: string, now: number, extra: Record<string, unknown> = {}): MemoryDoc {
  const r = w.r;
  return w.add("radarTracked", {
    platform: "tiktok",
    handle: `compte${i}`,
    appId,
    status: "active",
    matchedBy: "caption",
    proofAt: now - 30 * DAY,
    fans: Math.floor(r() * 50_000),
    bio: `${phrase(r, 8)} lien en bio`,
    country: "FR",
    lang: "fr",
    medianViews: 2_000,
    videosSeen: 40,
    lastPostAt: now - DAY,
    readAt: now - DAY,
    nextReadAt: now - 3_600_000,
    readErrors: 0,
    posts7d: 4,
    best7d: { videoId: `7${String(i).padStart(6, "0")}`, url: `https://www.tiktok.com/@compte${i}/video/7${String(i).padStart(6, "0")}`, views: 9_000, multiplier: 4.5, publishedAt: now - 2 * DAY, hook: phrase(r, 7) },
    addedAt: now - 60 * DAY,
    ...extra,
  });
}

/** Une vidéo relevée à la taille de la prod (miniature comprise, comme avant le levier L1). */
export function realVideo(w: World, acc: MemoryDoc, videoId: string, publishedAt: number, now: number, extra: Record<string, unknown> = {}): MemoryDoc {
  const r = w.r;
  const views = Math.floor(200 + r() * 20_000);
  const hook = phrase(r, 8);
  return w.add("radarTrackedVideos", {
    accountId: acc._id,
    appId: acc.appId,
    videoId,
    publishedAt,
    views,
    snapshots: Array.from({ length: 12 }, (_, k) => ({ at: now - (12 - k) * 3 * 3_600_000, views: Math.floor((views * (k + 1)) / 12) })),
    lastSeenAt: now - DAY,
    caption: `${phrase(r, 11)} #${MOTS[Math.floor(r() * MOTS.length)]} #fyp`,
    hook,
    hookKey: hook.split(" ").slice(0, 4).join(" "),
    musicId: String(5_000 + Math.floor(r() * 400)),
    musicTitle: `son original - ${acc.handle as string}`,
    region: "FR",
    coverUrl: coverOf(videoId),
    ...extra,
  });
}

/** Le poids moyen, en octets, de documents (JSON, comme le banc). */
export const meanBytes = (docs: readonly unknown[]) => Math.round(docs.reduce((s: number, d) => s + docBytes(d), 0) / Math.max(1, docs.length));

/** Gio par jour, pour `perCall` octets gagnés par appel et `calls` appels par jour. */
export const gibPerDay = (perCall: number, calls: number) => (perCall * calls) / 1024 ** 3;
