import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { MEDIAN_WINDOW } from "./radarNetworkMath";

/**
 * LES DERNIÈRES VIDÉOS D'UN COMPTE, TENUES EN MÉMOIRE PENDANT SON RELEVÉ (levier A1 de la facture Convex, 15/12/2026).
 *
 * Le relevé d'un compte (radarNetworks.applyAccountRead, ~13 500 par jour) cherchait chaque vidéo lue par l'index
 * `by_video` (une lecture par vidéo), l'écrivait, puis relisait ses MEDIAN_WINDOW dernières vidéos pour sa médiane, son
 * verdict, sa langue et son pays : les vidéos récrites étaient lues deux fois. Convex compte chaque lecture, même d'un
 * document déjà lu ou écrit dans la même transaction (mesuré le 15/12/2026 sur le backend Convex local : le même
 * document lu 10 fois compte 10 lectures, une plage relue après écriture compte ses 30 documents de nouveau).
 *
 * Désormais : ses MEDIAN_WINDOW dernières vidéos sont lues D'ABORD ; une vidéo du relevé qui en fait partie y est prise
 * (l'index `by_video` n'est plus lu que pour les autres) ; chaque écriture est reportée ici ; et les dernières vidéos
 * après le relevé (`recent`) sont calculées ici, sans relecture : celles d'avant, à jour, et les vidéos insérées, à leur
 * place dans l'ordre de l'index (date de publication, puis date de création : une vidéo insérée est plus récente que
 * toutes celles déjà rangées, et les insertions se suivent).
 *
 * HYPOTHÈSE (vérifiée sur le code, pas sur la base) : un `videoId` n'est rangé qu'une fois. Les deux relevés qui
 * insèrent (applyAccountRead, radarSources.applyIgRead) cherchent la vidéo par `by_video` avant, dans la même
 * transaction ; seule la graine des tests de bout en bout (e2eSeedNetwork) n'y regarde pas. Sans elle, `by_video` rend
 * la plus ancienne des copies, qui peut être celle d'un autre compte, et le relevé d'avant écrivait sur celle-là.
 */

/** Une vidéo rangée telle que le relevé la tient : le document, sans sa date de création (inconnue d'une vidéo insérée). */
export type HeldVideo = Omit<Doc<"radarTrackedVideos">, "_creationTime">;
type VideoFields = Omit<Doc<"radarTrackedVideos">, "_id" | "_creationTime">;

/** Le document après un `patch` Convex : les champs donnés remplacent, un champ à `undefined` est retiré. */
export function patched<T extends object>(doc: T, patch: object): T {
  const out: Record<string, unknown> = { ...(doc as Record<string, unknown>) };
  for (const [k, x] of Object.entries(patch)) {
    if (x === undefined) delete out[k];
    else out[k] = x;
  }
  return out as T;
}

export type ReadWindow = {
  /** La vidéo rangée de ce `videoId`, à jour des écritures du relevé (comme `by_video` + `.first()`) ; null : aucune. */
  find(videoId: string): Promise<HeldVideo | null>;
  /** Une écriture faite sur une vidéo rangée (son `patch`). */
  patch(id: Id<"radarTrackedVideos">, value: Partial<VideoFields>): void;
  /** Une vidéo insérée, dans l'ordre des insertions. */
  insert(id: Id<"radarTrackedVideos">, value: VideoFields): void;
  /** Ses MEDIAN_WINDOW dernières vidéos après le relevé, des plus récentes aux plus anciennes : ce que relirait l'index. */
  recent(): HeldVideo[];
  /** Vidéos lues par `by_video` (hors des dernières). */
  lookups(): number;
};

/** Ses MEDIAN_WINDOW dernières vidéos, lues une fois, au début du relevé. */
export async function openReadWindow(ctx: QueryCtx, accountId: Id<"radarTracked">): Promise<ReadWindow> {
  const first = await ctx.db
    .query("radarTrackedVideos")
    .withIndex("by_account_published", (q) => q.eq("accountId", accountId))
    .order("desc")
    .take(MEDIAN_WINDOW);
  // Rang dans l'ordre de l'index à date de publication égale : la date de création, et pour une vidéo insérée, après
  // toutes les autres, dans l'ordre des insertions.
  type Held = { doc: HeldVideo; rank: number };
  const AFTER = Number.MAX_SAFE_INTEGER / 2;
  const own: Held[] = first.map(({ _creationTime, ...doc }) => ({ doc, rank: _creationTime }));
  const byVideo = new Map<string, Held>();
  for (const h of own) byVideo.set(h.doc.videoId, h);
  const byId = new Map<string, Held>(own.map((h) => [h.doc._id, h]));
  let inserted = 0;
  let lookups = 0;
  return {
    async find(videoId) {
      const held = byVideo.get(videoId);
      if (held) return held.doc;
      const found = await ctx.db.query("radarTrackedVideos").withIndex("by_video", (q) => q.eq("videoId", videoId)).first();
      lookups++;
      if (!found) return null;
      const { _creationTime, ...doc } = found;
      // Une vidéo d'un autre compte, ou plus ancienne que les dernières : tenue à jour, jamais comptée dans `recent`.
      const h: Held = { doc, rank: _creationTime };
      byVideo.set(videoId, h);
      if (!byId.has(doc._id)) byId.set(doc._id, h);
      return doc;
    },
    patch(id, value) {
      const h = byId.get(id);
      if (h) h.doc = patched(h.doc, value);
    },
    insert(id, value) {
      const h: Held = { doc: { ...value, _id: id } as HeldVideo, rank: AFTER + ++inserted };
      for (const k of Object.keys(h.doc) as (keyof HeldVideo)[]) if (h.doc[k] === undefined) delete h.doc[k];
      own.push(h);
      byVideo.set(value.videoId, h);
      byId.set(id, h);
    },
    recent() {
      return [...own]
        .filter((h) => h.doc.accountId === accountId)
        .sort((a, b) => b.doc.publishedAt - a.doc.publishedAt || b.rank - a.rank)
        .slice(0, MEDIAN_WINDOW)
        .map((h) => h.doc);
    },
    lookups: () => lookups,
  };
}
