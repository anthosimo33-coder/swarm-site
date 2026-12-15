/**
 * L'ANCIEN CHEMIN, FIGÉ (15/12/2026, leviers « moyens » de la facture Convex) : le code tel qu'il était sur main avant eux
 * (ecc5680, #143), recopié tel quel, pour les tests côte à côte (tests/radar/radar-leviers-moyens.test.ts). Rien ici ne
 * tourne en production ; ne pas le corriger : il sert de référence.
 *  - `oldApplyAccountRead` : le relevé d'un compte (radarNetworks.applyAccountRead), qui cherchait chaque vidéo par
 *    `by_video` et relisait ses 30 dernières vidéos après les avoir écrites ;
 *  - `oldIdeaWork`, `oldRefreshIdeaMember` : l'appel au modèle des idées d'accroches et la tenue d'une reprise
 *    (radarIdeas), qui relisaient les idées connues entières ;
 *  - l'export vers Kopycat d'avant : tests/radar/ancien-export.ts.
 */
import type { Doc, Id } from "../../convex/_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../convex/_generated/server";
import { refreshIdeaMember, queueIdea } from "../../convex/radar/radarIdeas";
import {
  addToIdea,
  ideaCandidates,
  ideaFormat,
  ideaText,
  knownForPrompt,
  sharedSince,
  IDEA_BATCH,
  IDEA_GATHER_MS,
  IDEA_KNOWN_WINDOW_MS,
  IDEA_MAX_TRIES,
  type IdeaCandidate,
  type IdeaMember,
  type IdeaState,
  type KnownIdea,
} from "../../convex/radar/radarIdeasMath";
import {
  FORMAT_WINDOW_MS,
  FRESH_VIDEO_MS,
  MEDIAN_WINDOW,
  accountCountry,
  accountLang,
  accountVerdict,
  hookKey,
  hookTemplate,
  igHandleFromBio,
  isEmptyAccount,
  medianViews,
  multiplierOf,
  nextReadAtFor,
  shouldPromote,
} from "../../convex/radar/radarNetworkMath";
import { dropCover, newestOf, shareFormat } from "../../convex/radar/radarNetworks";
import { LANG_BY_HAND } from "../../convex/radar/radarSeedAccounts";
import { appLite, appRef, moveAccount, noteCandidates, refreshAppNet, writeSignal, type AppLite } from "../../convex/radar/radarSignals";
import { RETENTION_DAYS, addSnapshot, cleanText, ratioOf, type SignalInput } from "../../convex/radar/radarSignalsMath";
import { screenLang } from "../../convex/radar/radarTextLang";
import { accountProof, staleLink } from "../../convex/radar/radarVetMath";

const DAY = 86_400_000;
const videoUrl = (handle: string, videoId: string) => `https://www.tiktok.com/@${handle}/video/${videoId}`;
type Member = Doc<"radarFormats">["members"][number];
const otherActiveApps = <T extends { _id: Id<"radarApps">; status: "active" | "paused" }>(apps: readonly T[], own: Id<"radarApps">) =>
  apps.filter((a) => a._id !== own && a.status === "active");

export type ReadArgs = {
  accountId: Id<"radarTracked">;
  videos: SignalInput[];
  now: number;
  light?: { videoId: string; views: number; coverUrl?: string }[];
  profile?: { fans: number; bio: string };
  apps?: AppLite[];
};

export async function oldApplyAccountRead(ctx: MutationCtx, { accountId, videos, now, light, profile, apps: passed }: ReadArgs): Promise<{ promoted: number }> {
  const acc = await ctx.db.get(accountId);
  if (!acc) return { promoted: 0 };
  let app = await ctx.db.get(acc.appId);
  const fresh: typeof videos = [];
  // Les vidéos déjà rangées dans une idée d'accroche (convex/radar/radarIdeas) : leur reprise y est tenue à jour.
  const ideaOf = new Map<string, Id<"radarIdeas">>();
  for (const s of videos) {
    const hk = hookTemplate(s.hook);
    const extra = {
      ...(s.caption ? { caption: cleanText(s.caption, 300) } : {}),
      ...(s.hook ? { hook: s.hook } : {}),
      ...(hk ? { hookKey: hk } : {}),
      ...(s.musicId ? { musicId: s.musicId } : {}),
      ...(s.musicTitle ? { musicTitle: s.musicTitle } : {}),
    };
    const known = await ctx.db.query("radarTrackedVideos").withIndex("by_video", (q) => q.eq("videoId", s.videoId)).first();
    // Le pays de création de la vidéo, tel que TikTok le donne : c'est lui qui situe le compte.
    const region = s.region && /^[A-Za-z]{2}$/.test(s.region.trim()) ? { region: s.region.trim().toUpperCase() } : {};
    if (known) {
      if (known.ideaId) ideaOf.set(s.videoId, known.ideaId);
      await ctx.db.patch(known._id, {
        views: Math.max(known.views, s.views),
        snapshots: addSnapshot(known.snapshots, now, s.views),
        lastSeenAt: now,
        ...dropCover(known),
        ...(known.region === undefined ? region : {}),
        // Vidéo relevée avant qu'on lise hook et son, ou avant les gabarits : on complète.
        ...(known.caption === undefined || known.hookKey !== extra.hookKey ? extra : {}),
      });
    } else {
      await ctx.db.insert("radarTrackedVideos", {
        accountId,
        appId: acc.appId,
        videoId: s.videoId,
        publishedAt: s.publishedAt,
        views: s.views,
        snapshots: [{ at: now, views: s.views }],
        lastSeenAt: now,
        ...extra,
        ...region,
      });
      fresh.push(s);
      // Son accroche attend d'être rangée dans une idée de son app.
      await queueIdea(ctx, { videoId: s.videoId, appId: acc.appId, publishedAt: s.publishedAt, ...(s.hook ? { hook: s.hook } : {}) }, now);
    }
  }
  // Les vidéos dont seules les vues ont été relues : leur compteur et leur relevé avancent, là où elles sont
  // rangées et dans Signaux si elles y sont. Rien d'autre ne change pour elles.
  for (const l of light ?? []) {
    const known = await ctx.db.query("radarTrackedVideos").withIndex("by_video", (q) => q.eq("videoId", l.videoId)).first();
    if (!known || known.accountId !== accountId) continue;
    // La miniature va au signal seulement (Swarm lit la sienne) ; la vidéo rangée n'en garde plus (cf `dropCover`).
    const cover = l.coverUrl ? { coverUrl: l.coverUrl } : {};
    await ctx.db.patch(known._id, { views: Math.max(known.views, l.views), snapshots: addSnapshot(known.snapshots, now, l.views), lastSeenAt: now, ...dropCover(known) });
    const sig = await ctx.db
      .query("radarSignals")
      .withIndex("by_video", (q) => q.eq("platform", "tiktok").eq("videoId", l.videoId))
      .first();
    if (sig) {
      const views = Math.max(sig.views, l.views);
      const sigFans = profile?.fans ?? sig.authorFans;
      await ctx.db.patch(sig._id, { views, authorFans: sigFans, ratio: ratioOf(views, sigFans), snapshots: addSnapshot(sig.snapshots, now, l.views), lastSeenAt: now, ...cover });
    }
  }
  const recent = await ctx.db
    .query("radarTrackedVideos")
    .withIndex("by_account_published", (q) => q.eq("accountId", accountId))
    .order("desc")
    .take(MEDIAN_WINDOW);
  const median = medianViews(recent.map((r) => r.views));
  // Le compte va dans le réseau de l'app qu'il cite le plus ; s'il n'en cite
  // aucune (sur ses dernières vidéos lues), il n'est plus relevé.
  const apps: readonly AppLite[] = passed ?? (await ctx.db.query("radarApps").collect()).map(appLite);
  const own = app;
  // Sa bio, lue à ce relevé (sinon celle déjà connue) : si elle nomme son app, le compte reste dans son réseau.
  const bio = videos.find((s) => s.authorBio)?.authorBio ?? (profile?.bio || undefined);
  const verdict = own ? accountVerdict(acc.matchedBy, recent, acc.handle, own, otherActiveApps(apps, own._id), bio ?? acc.bio) : { kind: "keep" as const };
  if (own && verdict.kind === "move") {
    await moveAccount(ctx, acc, own, verdict.to, recent);
    // Relue en entier : la suite écrit sous elle (signaux, alertes).
    app = (await ctx.db.get(verdict.to._id)) ?? app;
  }
  const appId = app?._id ?? acc.appId;
  // Premier relevé d'un compte que rien n'a encore prouvé (sa page publique ne se lisait pas) : il reste s'il
  // pousse l'app — pseudo, bio, ou au moins deux de ses vidéos (convex/radarVetMath).
  const unproven =
    !!own &&
    acc.readAt === undefined &&
    acc.proofAt === undefined &&
    acc.matchedBy === "caption" &&
    verdict.kind === "keep" &&
    accountProof(acc.handle, bio ?? acc.bio, videos.map((s) => `${s.caption} ${s.hook ?? ""}`), own) === null;
  // Un compte en placement payé (jugement de l'IA) cite peu l'app par nature : il reste relevé, sa vidéo pour
  // l'app compte dans ses vues (définition du fondateur, 14/11/2026). Un compte jamais vu publier, relevé depuis
  // plus de 3 jours, n'a rien à montrer : en pause (lot 4 du dig, A6).
  const empty = isEmptyAccount(acc, recent.length, fresh.length, now);
  // Relié par ses seules vidéos, et elles ne nomment plus son app depuis 42 jours (radarVetMath.staleLink) : Kopycat ne
  // le montre plus (#37) ; il n'est plus relevé non plus (« arrêt complet », 24/11/2026).
  const stale = !!own && verdict.kind === "keep" && staleLink({ ...acc, bio: bio ?? acc.bio }, own, recent, now);
  const offTopic = (((verdict.kind === "offTopic" || unproven || stale) && !acc.placement) || empty) && !acc.keptByHand;
  const fans = videos[0]?.authorFans ?? profile?.fans ?? acc.fans;
  // Son Instagram, s'il le donne : relevé à son tour (convex/radarSources).
  const ig = acc.igHandle ? null : igHandleFromBio(bio);
  // Sa langue : celle déclarée à la main, sinon la plus fréquente de ses légendes ; et quand TikTok n'en donne
  // aucune (des légendes faites de hashtags), celle du texte à l'écran de ses vidéos (convex/radarTextLang).
  const lang =
    accountLang(acc.handle, videos.map((s) => s.lang), LANG_BY_HAND) ??
    screenLang(recent.map((r) => r.hook), videos.map((s) => s.region));
  // Son pays : celui que TikTok donne le plus souvent à ses dernières vidéos (la langue ne le dit pas).
  const country = accountCountry(recent.map((r) => r.region), acc.country);
  const lastPostAt = Math.max(acc.lastPostAt ?? 0, recent[0]?.publishedAt ?? 0) || undefined;
  const week = recent.filter((r) => now - r.publishedAt <= 7 * DAY);
  let best: Doc<"radarTracked">["best7d"];
  for (const r of week) {
    const m = multiplierOf(r.views, median) ?? ratioOf(r.views, fans);
    if (!best || m > best.multiplier) {
      best = { videoId: r.videoId, url: videoUrl(acc.handle, r.videoId), views: r.views, multiplier: m, publishedAt: r.publishedAt, ...(r.hook ? { hook: r.hook } : {}) };
    }
  }
  await ctx.db.patch(accountId, {
    fans,
    ...(bio ? { bio } : {}),
    ...(ig ? { igHandle: ig, igNextReadAt: now, igReadErrors: 0 } : {}),
    ...(lang ? { lang } : {}),
    ...(country ? { country } : {}),
    medianViews: median,
    videosSeen: acc.videosSeen + fresh.length,
    lastPostAt,
    readAt: now,
    // Relevé (gratuit ou payant) : l'échec gratuit qu'il portait n'est plus (radarFreeMath.holdMisses).
    freeMissAt: undefined,
    // Calé sur sa dernière publication + 18 h (second regard sur une vidéo neuve), sinon à son rythme.
    nextReadAt: nextReadAtFor(lastPostAt, now, recent.filter((r) => !r.platform && now - r.publishedAt < FRESH_VIDEO_MS).at(-1)?.publishedAt),
    readErrors: 0,
    posts7d: week.length,
    best7d: best,
    // Sa vidéo la plus récente, pour le contrôle de la liste au prochain relevé gratuit (`newestOf`, levier L4).
    newest: newestOf(recent),
    ...(offTopic ? { status: "paused" as const, pausedReason: "offTopic" as const } : acc.proofAt === undefined && acc.readAt === undefined ? { proofAt: now } : {}),
  });
  if (own && (offTopic || verdict.kind === "move")) {
    await refreshAppNet(ctx, own._id, now);
    if (verdict.kind === "move") await refreshAppNet(ctx, verdict.to._id, now);
  }

  for (const s of videos) {
    if (s.publishedAt < now - FORMAT_WINDOW_MS) continue;
    const multiplier = multiplierOf(s.views, median);
    const member: Member = {
      accountId,
      handle: acc.handle,
      appId,
      videoId: s.videoId,
      publishedAt: s.publishedAt,
      views: s.views,
      ...(multiplier !== undefined ? { multiplier } : {}),
      ...(s.hook ? { hook: s.hook } : {}),
    };
    const hk = hookTemplate(s.hook);
    if (hk && s.hook) await shareFormat(ctx, "hook", hk, s.hook, member, now);
    if (s.musicId && s.musicTitle) await shareFormat(ctx, "sound", s.musicId, s.musicTitle, member, now);
    const idea = ideaOf.get(s.videoId);
    if (idea) await refreshIdeaMember(ctx, idea, member, now);
  }

  for (const s of fresh) await noteCandidates(ctx, { ...s, authorBio: undefined }, now, apps, appId);
  if (bio && bio !== acc.bio && videos[0]) await noteCandidates(ctx, { ...videos[0], caption: "", mentions: undefined, authorBio: bio }, now, apps, appId);

  let promoted = 0;
  for (const s of videos) {
    const multiplier = multiplierOf(s.views, median);
    const promote = shouldPromote(s.views, multiplier, ratioOf(s.views, s.authorFans)) && s.publishedAt >= now - RETENTION_DAYS * DAY;
    const r = await writeSignal(ctx, s, now, {
      insert: promote,
      foundBy: "compte suivi",
      ...(app ? { app: appRef(app) } : {}),
      trackedAccountId: accountId,
      ...(multiplier !== undefined ? { multiplier } : {}),
    });
    if (r === "inserted") promoted++;
  }
  return { promoted };
}


// ─── Les idées d'accroches (convex/radar/radarIdeas, avant le 15/12/2026) ─────

const QUEUE_PEEK = 200;
const QUEUE_ROWS = 800;
const KNOWN_READ = 400;
type IdeaWork = {
  appId: Id<"radarApps">;
  appName: string;
  candidates: IdeaCandidate[];
  known: KnownIdea[];
  place: Id<"radarIdeaQueue">[];
  retry: { id: Id<"radarIdeaQueue">; tries: number }[];
  drop: Id<"radarIdeaQueue">[];
};
type IdeaMemberDoc = Doc<"radarIdeas">["members"][number];

const stateOf = (i: Doc<"radarIdeas">): IdeaState => ({
  members: i.members as IdeaMember[],
  videoIds: i.videoIds,
  accountIds: i.accountIds,
  accountCount: i.accountCount,
  lastPostAt: i.lastPostAt,
  examples: i.examples,
});

async function syncIdeaFormat(ctx: MutationCtx, idea: Doc<"radarIdeas">, now: number) {
  const fields = ideaFormat({ ...stateOf(idea), id: idea._id, label: idea.label }, sharedSince(idea.members, now));
  if (!fields) return;
  const members = fields.members as IdeaMemberDoc[];
  const existing = idea.formatId ? await ctx.db.get(idea.formatId) : null;
  if (existing) {
    await ctx.db.patch(existing._id, { ...fields, members, appIds: fields.appIds as Id<"radarApps">[], firstSeenAt: existing.firstSeenAt });
    return;
  }
  const formatId = await ctx.db.insert("radarFormats", { ...fields, members, appIds: fields.appIds as Id<"radarApps">[] });
  await ctx.db.patch(idea._id, { formatId });
}

export async function oldRefreshIdeaMember(ctx: MutationCtx, ideaId: Id<"radarIdeas">, member: IdeaMember, now: number) {
  const idea = await ctx.db.get(ideaId);
  if (!idea) return;
  const before = idea.members.find((m) => m.videoId === member.videoId);
  if (before && before.views === member.views && before.multiplier === member.multiplier) return;
  // Le texte rangé reste celui de l'idée (celui de TikTok, ou lu par l'IA) : seuls les chiffres du relevé changent.
  const m: IdeaMember = before
    ? { ...(before as IdeaMember), views: member.views, ...(member.multiplier !== undefined ? { multiplier: member.multiplier } : {}) }
    : member;
  const next = addToIdea(stateOf(idea), [m]);
  if (JSON.stringify(next.members) === JSON.stringify(idea.members)) return;
  await ctx.db.patch(idea._id, { members: next.members as IdeaMemberDoc[], examples: next.examples });
  await syncIdeaFormat(ctx, { ...idea, members: next.members as IdeaMemberDoc[], examples: next.examples }, now);
}

async function canonicalApp(ctx: QueryCtx, id: Id<"radarApps">): Promise<Doc<"radarApps"> | null> {
  let a = await ctx.db.get(id);
  for (let i = 0; a?.mergedInto && i < 5; i++) a = (await ctx.db.get(a.mergedInto)) ?? a;
  return a;
}

/** L'appel d'avant (radarIdeas.ideaWork) : les idées connues relues entières dans radarIdeas. */
export async function oldIdeaWork(ctx: QueryCtx, { now, skip }: { now: number; skip: Id<"radarApps">[] }): Promise<IdeaWork | null> {
  const peek = await ctx.db.query("radarIdeaQueue").withIndex("by_due", (q) => q.lte("dueAt", now)).take(QUEUE_PEEK);
  const first = peek.find((r) => !skip.includes(r.appId));
  if (!first) return null;
  // Toutes les vidéos en file de cette app, même celles qui ne sont pas encore dues : un seul appel par app et par jour.
  const rows = await ctx.db.query("radarIdeaQueue").withIndex("by_app_due", (q) => q.eq("appId", first.appId).lte("dueAt", now + IDEA_GATHER_MS)).take(QUEUE_ROWS);
  const app = await canonicalApp(ctx, first.appId);
  const work: IdeaWork = { appId: app?._id ?? first.appId, appName: app?.name ?? "", candidates: [], known: [], place: [], retry: [], drop: [] };
  const later = (r: Doc<"radarIdeaQueue">) => (r.tries + 1 >= IDEA_MAX_TRIES ? work.drop.push(r._id) : work.retry.push({ id: r._id, tries: r.tries + 1 }));
  if (!app || app.status !== "active" || app.trialSince !== undefined) {
    for (const r of rows) later(r);
    return work;
  }
  const accounts = new Map<Id<"radarTracked">, Doc<"radarTracked"> | null>();
  const members: IdeaMember[] = [];
  const rowOf = new Map<string, Id<"radarIdeaQueue">[]>();
  // Les textes différents de l'appel : à IDEA_BATCH, les lignes suivantes restent en file, intactes.
  const texts = new Set<string>();
  for (const r of rows) {
    const x = await ctx.db.query("radarTrackedVideos").withIndex("by_video", (q) => q.eq("videoId", r.videoId)).first();
    if (!x || x.ideaId) {
      work.drop.push(r._id);
      continue;
    }
    if (!accounts.has(x.accountId)) accounts.set(x.accountId, await ctx.db.get(x.accountId));
    const acc = accounts.get(x.accountId);
    if (!acc || acc.status !== "active") {
      work.drop.push(r._id);
      continue;
    }
    const ai = x.hook && hookKey(x.hook) ? null : await ctx.db.query("videoAi").withIndex("by_video", (q) => q.eq("videoId", x.videoId)).first();
    const text = ideaText(x.hook, ai);
    if (!text) {
      later(r);
      continue;
    }
    if (rowOf.has(x.videoId)) {
      rowOf.get(x.videoId)!.push(r._id); // la même vidéo deux fois en file (relevé et rattrapage)
      continue;
    }
    const key = hookKey(text)!;
    if (!texts.has(key) && texts.size >= IDEA_BATCH) break;
    texts.add(key);
    rowOf.set(x.videoId, [r._id]);
    const ig = x.platform === "instagram";
    const multiplier = multiplierOf(x.views, ig ? acc.igMedianViews : acc.medianViews);
    members.push({
      accountId: x.accountId,
      handle: ig ? (acc.igHandle ?? acc.handle) : acc.handle,
      appId: x.appId,
      videoId: x.videoId,
      publishedAt: x.publishedAt,
      views: x.views,
      ...(multiplier !== undefined ? { multiplier } : {}),
      hook: text,
      ...(ig ? { platform: "instagram" as const } : {}),
    });
  }
  // Les plus anciennes d'abord : une idée naît de la vidéo qui l'a lancée.
  members.sort((p, q) => p.publishedAt - q.publishedAt);
  work.candidates = ideaCandidates(members);
  for (const c of work.candidates) for (const m of c.videos) work.place.push(...rowOf.get(m.videoId)!);
  const known = await ctx.db
    .query("radarIdeas")
    .withIndex("by_app_last", (q) => q.eq("appId", work.appId).gte("lastSeenAt", now - IDEA_KNOWN_WINDOW_MS))
    .order("desc")
    .take(KNOWN_READ);
  work.known = knownForPrompt(known).map((k) => ({ id: k._id, label: k.label, examples: k.examples }));
  return work;
}
