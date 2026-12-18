import { afterEach, describe, expect, it, vi } from "vitest";
import { AI_WAIT_MAX_MS } from "../../convex/background";
import { claimVideoAi, saveVideoAi } from "../../convex/radarStore";
import { HEURE_SYNCHRO_MS, NUITS_PAR_SYNCHRO, RATTRAPAGE_MS, nuitDeSynchro, prochaineSynchro } from "../../convex/syncCadence";
import { applyIdeas, groupsOf, ideaWork, queueIdea, runIdeas, IDEA_CALLS_PER_RUN } from "../../convex/radar/radarIdeas";
import { ideaDueAt, ideaFailAt, ideaWindowOpen, nextIdeaWindow, IDEA_GATHER_MS, IDEA_LEAD_MS } from "../../convex/radar/radarIdeasMath";
import { applyAccountRead } from "../../convex/radar/radarNetworks";
import { ACTIVE_EVERY_MS, CALM_EVERY_MS, SECOND_LOOK_MS, nextReadAt, nextReadAtFor } from "../../convex/radar/radarNetworkMath";
import { SNAPSHOTS_MAX, addSnapshot, keepSnapshots } from "../../convex/radar/radarSignalsMath";
import { CONVEX_READ_LIMIT, memoryDb, type MemoryDoc } from "./convex-memory-db";

/**
 * LA FACTURE (15/12/2026, puis 18/12/2026 pour la synchro, décisions du fondateur) : Kopycat se synchronise une nuit sur
 * quatorze (une sur sept du 15 au 18/12) ; les idées d'accroches se regroupent la veille de chaque synchro ; les comptes calmes sont relevés tous les 5 jours, les actifs
 * tous les 2 jours ; la courbe d'une vidéo garde 8 points. Chaque cadence est épinglée ici, sur la base en mémoire
 * quand elle passe par la base. Comptes, apps et accroches inventés.
 */

const H = 3_600_000;
const DAY = 24 * H;
const T = (iso: string) => Date.parse(iso);
/** La nuit du 16 au 17/12/2026 : jeudi, jour 20804, synchro à 1 h 30 UTC. */
const SYNCHRO_17 = T("2026-12-17T01:30:00Z");
/** La synchro suivante, deux semaines plus tard (18/12/2026 : une nuit sur quatorze). */
const SYNCHRO_31 = T("2026-12-31T01:30:00Z");

type Handler = { _handler: (ctx: unknown, args: unknown) => Promise<unknown> };
const handler = (f: unknown) => (f as Handler)._handler;
let seq = 0;
const id = (table: string) => `${table}_${String(++seq).padStart(6, "0")}`;

describe("synchro une nuit sur quatorze (convex/syncCadence.ts)", () => {
  it("le jeudi 17/12/2026 reste une nuit de synchro, puis le 31/12, le 14/01 ; aucune entre deux (plus de 24/12)", () => {
    expect(NUITS_PAR_SYNCHRO).toBe(14);
    expect(Math.floor(SYNCHRO_17 / DAY)).toBe(20804);
    const nuits: string[] = [];
    let dernier: number | null = SYNCHRO_17 - 14 * DAY;
    for (let at = SYNCHRO_17; at <= T("2027-01-28T01:30:00Z"); at += DAY) {
      if (nuitDeSynchro(at, dernier)) {
        nuits.push(new Date(at).toISOString().slice(0, 10));
        dernier = at;
      }
    }
    expect(nuits).toEqual(["2026-12-17", "2026-12-31", "2027-01-14", "2027-01-28"]);
  });

  it("rattrapage : rien jusqu'à 312 h après le dernier passage réussi (treize nuits), dès 336 h (nuit prévue manquée)", () => {
    expect(RATTRAPAGE_MS).toBe(318 * H);
    const vendredi = T("2026-12-18T01:30:00Z");
    for (let nuits = 1; nuits <= 13; nuits++) expect(nuitDeSynchro(vendredi + (nuits - 1) * DAY, vendredi - nuits * DAY + (nuits - 1) * DAY)).toBe(false);
    expect(nuitDeSynchro(T("2026-12-24T01:30:00Z"), SYNCHRO_17)).toBe(false); // 168 h : le 24/12 n'est plus une nuit de synchro
    expect(nuitDeSynchro(T("2026-12-30T01:30:00Z"), SYNCHRO_17)).toBe(false); // 312 h
    expect(nuitDeSynchro(T("2027-01-01T01:30:00Z"), T("2026-12-18T01:30:00Z"))).toBe(true); // 336 h : le 31/12 a manqué
    expect(nuitDeSynchro(T("2026-12-30T01:30:00Z"), T("2026-12-16T21:00:00Z"))).toBe(false); // départ décalé de 4 h 30
  });

  it("la prochaine synchro prévue : un jeudi sur deux à 1 h 30 UTC, strictement après", () => {
    expect(HEURE_SYNCHRO_MS).toBe(90 * 60_000);
    expect(prochaineSynchro(T("2026-12-15T16:00:00Z"))).toBe(SYNCHRO_17);
    expect(prochaineSynchro(SYNCHRO_17 - 1)).toBe(SYNCHRO_17);
    expect(prochaineSynchro(SYNCHRO_17)).toBe(SYNCHRO_31);
    expect(prochaineSynchro(T("2026-12-24T12:00:00Z"))).toBe(SYNCHRO_31);
    expect(prochaineSynchro(SYNCHRO_31)).toBe(T("2027-01-14T01:30:00Z"));
    expect(prochaineSynchro(T("2026-12-17T00:00:00Z"))).toBe(SYNCHRO_17);
  });

  it("lecture IA : une miniature pas copiée par un passage l'est au suivant ; elle attend, sans essai compté, jusqu'à 15 j 18 h", async () => {
    expect(AI_WAIT_MAX_MS).toBeGreaterThanOrEqual((NUITS_PAR_SYNCHRO + 2) * DAY);
    // Entrée en file à la synchro du 17/12 ; la copie du 31/12 (deux semaines d'images : ~5 h de synchro, puis ~36 h de
    // copie) la range vers le 1/01 à 19 h 30 UTC : 15 j 18 h après son entrée, au-delà de NUITS_PAR_SYNCHRO + 1 jours.
    const now = SYNCHRO_31 + 42 * H;
    const tables: Record<string, MemoryDoc[]> = { videoAi: [{ _id: id("videoAi"), _creationTime: SYNCHRO_17, videoId: "7000000000000000001", done: false, tries: 0, at: now - 7 * H }] };
    const mem = memoryDb(tables);
    const ctx = { db: mem.db };
    expect(await handler(claimVideoAi)(ctx, { limit: 10, now, max: null })).toEqual(["7000000000000000001"]);
    await handler(saveVideoAi)(ctx, { items: [{ videoId: "7000000000000000001", ok: false, wait: true }], now });
    expect(tables.videoAi[0]).toMatchObject({ tries: 0, done: false });
    expect(tables.videoAi[0].quiet).toBeUndefined();
  });
});

describe("idées d'accroches regroupées la veille de la synchro (radarIdeasMath, radarIdeas)", () => {
  const OUVERT = SYNCHRO_17 - IDEA_LEAD_MS; // mercredi 16/12, 1 h 30 UTC
  const SUIVANT = SYNCHRO_31 - IDEA_LEAD_MS;

  it("le regroupement est ouvert les 24 h qui précèdent chaque synchro prévue, fermé le reste des deux semaines", () => {
    expect(IDEA_LEAD_MS).toBe(DAY);
    expect(ideaWindowOpen(OUVERT - 1)).toBe(false);
    expect(ideaWindowOpen(OUVERT)).toBe(true);
    expect(ideaWindowOpen(SYNCHRO_17 - 1)).toBe(true);
    expect(ideaWindowOpen(SYNCHRO_17)).toBe(false);
    // Deux semaines heure par heure : 24 h ouvertes sur 336.
    let open = 0;
    for (let t = SYNCHRO_17; t < SYNCHRO_31; t += H) if (ideaWindowOpen(t)) open++;
    expect(open).toBe(24);
    // L'horizon d'un appel ne déborde jamais sur le regroupement suivant.
    expect(IDEA_GATHER_MS).toBeLessThan(14 * DAY - IDEA_LEAD_MS);
    expect(ideaWindowOpen(T("2026-12-23T12:00:00Z"))).toBe(false); // la veille du 24/12 : plus de regroupement
  });

  it("échéances : avec texte, le prochain regroupement pas encore ouvert ; sans texte, celui d'après la synchro qui l'exporte", () => {
    const lundi = T("2026-12-14T10:00:00Z");
    expect(ideaDueAt(lundi, true)).toBe(OUVERT);
    expect(ideaDueAt(lundi, false)).toBe(SUIVANT);
    expect(nextIdeaWindow(OUVERT + 5 * H)).toBe(SUIVANT); // relevée pendant le regroupement : deux semaines plus tard
    expect(ideaDueAt(OUVERT + 5 * H, true)).toBe(SUIVANT);
    expect(ideaDueAt(OUVERT + 5 * H, false)).toBe(SUIVANT);
    expect(ideaDueAt(SYNCHRO_17 + H, true)).toBe(SUIVANT);
    // Appel raté : une heure plus tard au premier échec si le regroupement reste ouvert, sinon le suivant.
    expect(ideaFailAt(OUVERT + 5 * H, 0)).toBe(OUVERT + 6 * H);
    expect(ideaFailAt(OUVERT + 5 * H, 1)).toBe(SUIVANT);
    expect(ideaFailAt(SYNCHRO_17 - 30 * 60_000, 0)).toBe(SUIVANT);
  });

  it("une vidéo encore sans texte au regroupement (miniature pas lue) attend le suivant, deux semaines plus tard", async () => {
    const app = { _id: id("radarApps"), _creationTime: ++seq, slug: "revisio", name: "Révisio", status: "active", strong: ["revisio"], weak: [], context: [], searches: [], rivalOf: [], source: "manual", createdAt: 0 };
    const acc = { _id: id("radarTracked"), _creationTime: ++seq, platform: "tiktok", handle: "eleve.un", appId: app._id, status: "active", matchedBy: "caption", fans: 1_000, videosSeen: 10, medianViews: 1_000, nextReadAt: OUVERT, readErrors: 0, addedAt: 0 };
    const tables: Record<string, MemoryDoc[]> = {
      radarApps: [app], radarTracked: [acc], videoAi: [], radarIdeas: [], radarFormats: [], radarSettings: [], radarSignals: [], radarAppCandidates: [], radarAccountJudgments: [], radarStoreApps: [],
      radarTrackedVideos: [{ _id: id("radarTrackedVideos"), _creationTime: ++seq, accountId: acc._id, appId: app._id, videoId: "7000000000000000099", publishedAt: OUVERT - 9 * DAY, views: 10, snapshots: [], lastSeenAt: OUVERT }],
      radarIdeaQueue: [{ _id: id("radarIdeaQueue"), _creationTime: ++seq, videoId: "7000000000000000099", appId: app._id, dueAt: OUVERT, tries: 0 }],
    };
    const work = (await handler(ideaWork)({ db: memoryDb(tables).db }, { now: OUVERT + H, skip: [] })) as { appId: string; place: string[]; retry: { id: string; tries: number }[]; drop: string[] };
    expect(work.retry).toHaveLength(1);
    await handler(applyIdeas)({ db: memoryDb(tables).db }, { now: OUVERT + H, appId: work.appId, groups: [], newIdeas: [], place: work.place, retry: work.retry, drop: work.drop });
    expect(tables.radarIdeaQueue.map((r) => [r.tries, r.dueAt])).toEqual([[1, SUIVANT]]);
  });

  const KEY = process.env.ANTHROPIC_API_KEY;
  afterEach(() => {
    vi.useRealTimers();
    if (KEY === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = KEY;
  });

  it("hors du regroupement, la tâche du quart d'heure ne lit rien ; pendant, elle part", async () => {
    process.env.ANTHROPIC_API_KEY = "cle-de-test";
    const calls: string[] = [];
    const ctx = {
      runMutation: async () => { calls.push("mutation"); return { done: true, queued: 0 }; },
      runQuery: async () => { calls.push("query"); throw new Error("plus loin que la porte"); },
    };
    vi.useFakeTimers();
    vi.setSystemTime(T("2026-12-15T16:00:00Z"));
    expect(await handler(runIdeas)(ctx, {})).toEqual({ skipped: "closed" });
    expect(calls).toEqual([]);
    vi.setSystemTime(OUVERT + 10 * 60_000);
    await expect(handler(runIdeas)(ctx, {})).rejects.toThrow("plus loin que la porte");
    expect(calls).toEqual(["mutation", "query"]);
  });

  it("deux semaines de vidéos (la plus grosse app de la prod, 6 800 vidéos, et 200 autres) partent dans le regroupement, sous les limites de Convex", async () => {
    const tables: Record<string, MemoryDoc[]> = {
      radarApps: [], radarTracked: [], radarTrackedVideos: [], videoAi: [], radarIdeas: [], radarIdeaQueue: [], radarFormats: [],
      radarSettings: [], radarSignals: [], radarAppCandidates: [], radarAccountJudgments: [], radarStoreApps: [],
    };
    const lundi = T("2026-12-14T10:00:00Z");
    const apps: { app: MemoryDoc; accs: MemoryDoc[]; n: number }[] = [];
    for (let a = 0; a < 201; a++) {
      const app = { _id: id("radarApps"), _creationTime: ++seq, slug: `app${a}`, name: `App ${a}`, status: "active", strong: [`app${a}`], weak: [], context: [], searches: [], rivalOf: [], source: "manual", createdAt: 0 };
      const accs = Array.from({ length: 4 }, (_, k) => ({
        _id: id("radarTracked"), _creationTime: ++seq, platform: "tiktok", handle: `compte.${a}.${k}`, appId: app._id, status: "active", matchedBy: "caption", fans: 1_000, videosSeen: 10,
        medianViews: 1_000, nextReadAt: lundi, readErrors: 0, addedAt: 0,
      }));
      tables.radarApps.push(app);
      tables.radarTracked.push(...accs);
      apps.push({ app, accs, n: a === 0 ? 6_800 : 120 });
    }
    // Les vidéos arrivent au fil des deux semaines, apps mêlées (comme les relevés).
    const mem = memoryDb(tables, { limit: null });
    const qctx = { db: mem.db };
    const total = apps.reduce((s, x) => s + x.n, 0);
    for (let i = 0, k = 0; k < total; i++) {
      for (const x of apps) {
        if (i >= x.n) continue;
        const videoId = `7${String(++k).padStart(18, "0")}`;
        const at = SYNCHRO_17 - 14 * DAY + Math.floor((k / total) * (13 * DAY - H)); // avant l'ouverture du regroupement
        tables.radarTrackedVideos.push({
          _id: id("radarTrackedVideos"), _creationTime: ++seq, accountId: x.accs[i % 4]._id, appId: x.app._id, videoId, publishedAt: at - H, views: 1_000 + i,
          snapshots: Array.from({ length: 8 }, (_, s) => ({ at: at + s * 3 * H, views: 100 * s })), lastSeenAt: at,
          caption: `Une légende de vidéo assez longue pour peser comme en vrai, numéro ${k} #app${x.app.slug}`, hook: `Accroche ${x.app.slug} numéro ${i} pour tester`,
        });
        await queueIdea(qctx as never, { videoId, appId: x.app._id as never, publishedAt: at - H, hook: `Accroche ${x.app.slug} numéro ${i} pour tester` }, at);
      }
    }
    expect(tables.radarIdeaQueue.length).toBe(total);
    expect(new Set(tables.radarIdeaQueue.map((r) => r.dueAt))).toEqual(new Set([OUVERT]));

    // Le regroupement : 96 passages de 15 min, IDEA_CALLS_PER_RUN appels au plus chacun (le modèle ne range rien ici :
    // seules la file et les lectures comptent).
    let passes = 0, calls = 0, maxReads = 0, maxBytes = 0;
    for (let p = 0; p < 96 && tables.radarIdeaQueue.length; p++) {
      const now = OUVERT + p * 15 * 60_000;
      expect(ideaWindowOpen(now)).toBe(true);
      passes++;
      const skip: string[] = [];
      for (let c = 0; c < IDEA_CALLS_PER_RUN; c++) {
        const r = memoryDb(tables); // la limite de 32 000 documents lus, par appel, comme en production
        const work = (await handler(ideaWork)({ db: r.db }, { now, skip })) as { appId: string; candidates: unknown[]; known: unknown[]; place: string[]; retry: { id: string; tries: number }[]; drop: string[] } | null;
        if (!work) break;
        maxReads = Math.max(maxReads, r.reads());
        maxBytes = Math.max(maxBytes, r.readBytes());
        calls++;
        skip.push(work.appId);
        const w = memoryDb(tables, { limit: null });
        await handler(applyIdeas)({ db: w.db }, { now, appId: work.appId, ...groupsOf(work as never, null), place: work.place, retry: work.retry, drop: work.drop });
      }
    }
    expect(tables.radarIdeaQueue).toEqual([]);
    // La capacité du regroupement couvre deux semaines de la prod : 2 336 à 3 132 appels estimés (14/12/2026 : 122 000
    // vidéos par semaine sur ~1 000 apps, 1 168 à 1 566 appels par semaine) ; 96 passages de 40 appels en font 3 840.
    expect(96 * IDEA_CALLS_PER_RUN).toBeGreaterThanOrEqual(3_200);
    // La plus grosse app (6 800 accroches différentes, 100 par appel, un appel par passage) fixe le nombre de passages :
    // ses 68 appels, plus les passages que les 200 petites apps (120 accroches : deux appels chacune) remplissent avant
    // elle (400 / 40 = 10) — 78 au plus, sur 96.
    expect(passes).toBeLessThanOrEqual(68 + Math.ceil(400 / IDEA_CALLS_PER_RUN));
    expect(calls).toBe(68 + 200 * 2);
    expect(maxReads).toBeLessThan(CONVEX_READ_LIMIT / 10);
    expect(maxBytes).toBeLessThan(2 * 1024 * 1024);
  }, 240_000);
});

describe("relevés des comptes : actifs tous les 2 jours, calmes tous les 5 (radarNetworkMath, applyAccountRead)", () => {
  const NOW = T("2026-12-15T12:00:00Z");

  it("les cadences, et le second regard à H+18 inchangé", () => {
    expect([ACTIVE_EVERY_MS, CALM_EVERY_MS]).toEqual([2 * DAY, 5 * DAY]);
    expect(nextReadAt(NOW - 2 * DAY, NOW)).toBe(NOW + 2 * DAY);
    expect(nextReadAt(NOW - 3 * DAY - 1, NOW)).toBe(NOW + 5 * DAY);
    expect(nextReadAt(NOW - 14 * DAY, NOW)).toBe(NOW + 5 * DAY);
    expect(nextReadAt(NOW - 14 * DAY - 1, NOW)).toBe(NOW + 7 * DAY);
    expect(SECOND_LOOK_MS).toBe(18 * H);
    expect(nextReadAtFor(NOW - 2 * H, NOW, NOW - 2 * H)).toBe(NOW + 16 * H);
    expect(nextReadAtFor(NOW - 30 * H, NOW)).toBe(NOW - 30 * H + SECOND_LOOK_MS + 2 * DAY);
  });

  function monde(lastPostAgo: number, snapshots: { at: number; views: number }[]) {
    const app = { _id: id("radarApps"), _creationTime: ++seq, slug: "revisio", name: "Révisio", status: "active", strong: ["revisio"], weak: [], context: [], searches: [], rivalOf: [], source: "manual", createdAt: 0 };
    const acc = {
      _id: id("radarTracked"), _creationTime: ++seq, platform: "tiktok", handle: "eleve.un", appId: app._id, status: "active", matchedBy: "caption", fans: 1_000, videosSeen: 10, medianViews: 1_000,
      nextReadAt: NOW, readErrors: 0, addedAt: 0, lastPostAt: NOW - lastPostAgo,
    };
    const video = {
      _id: id("radarTrackedVideos"), _creationTime: ++seq, accountId: acc._id, appId: app._id, videoId: "7000000000000000042", publishedAt: NOW - lastPostAgo, views: 1_000,
      snapshots, lastSeenAt: snapshots.at(-1)?.at ?? NOW - lastPostAgo,
    };
    const tables: Record<string, MemoryDoc[]> = {
      radarApps: [app], radarTracked: [acc], radarTrackedVideos: [video], videoAi: [], radarIdeas: [], radarIdeaQueue: [], radarFormats: [], radarSettings: [], radarSignals: [],
      radarAppCandidates: [], radarAccountJudgments: [], radarStoreApps: [],
    };
    const input = (views: number, at: number) => ({
      videoId: "7000000000000000042", url: "https://www.tiktok.com/@eleve.un/video/7000000000000000042", authorId: "auteur1", authorHandle: "eleve.un", authorFans: 1_000, caption: "révisio",
      lang: "fr", publishedAt: at, isAd: false, views, likes: 0, comments: 0, shares: 0, saves: 0,
    });
    return { tables, acc, input };
  }

  it("un relevé pose le suivant : 2 jours après le calage H+18 pour un compte actif, 5 jours pour un calme", async () => {
    const actif = monde(30 * H, []);
    await handler(applyAccountRead)({ db: memoryDb(actif.tables).db, scheduler: { runAfter: async () => undefined } }, { accountId: actif.acc._id, videos: [actif.input(5_000, NOW - 30 * H)], now: NOW });
    expect(actif.tables.radarTracked[0].nextReadAt).toBe(NOW - 30 * H + SECOND_LOOK_MS + 2 * DAY);
    const calme = monde(6 * DAY, []);
    await handler(applyAccountRead)({ db: memoryDb(calme.tables).db, scheduler: { runAfter: async () => undefined } }, { accountId: calme.acc._id, videos: [calme.input(5_000, NOW - 6 * DAY)], now: NOW });
    expect(calme.tables.radarTracked[0].nextReadAt).toBe(NOW + 5 * DAY);
  });

  describe("courbe d'une vidéo : 8 points, le premier gardé (radarSignalsMath)", () => {
    const pts = (n: number, from: number) => Array.from({ length: n }, (_, i) => ({ at: from + i * 3 * H, views: 1_000 * (i + 1) }));

    it("8 au plus ; le premier (H+a) et les plus récents (H+b) ; une suite de 12 ramenée à 8 à sa prochaine écriture, par les deux chemins", () => {
      expect(SNAPSHOTS_MAX).toBe(8);
      const douze = pts(12, NOW - 40 * H);
      expect(keepSnapshots(douze)).toEqual([douze[0], ...douze.slice(5)]);
      // Relevé à plus de 2 h du dernier point : ajouté.
      const plus = addSnapshot(douze, NOW + 2 * H, 99_000);
      expect(plus).toHaveLength(8);
      expect(plus[0]).toEqual(douze[0]);
      expect(plus.at(-1)).toEqual({ at: NOW + 2 * H, views: 99_000 });
      // Relevé à moins de 2 h : le dernier point rafraîchi, et la suite ramenée à 8 quand même.
      const proche = addSnapshot(douze, douze[11].at + H, 99_000);
      expect(proche).toHaveLength(8);
      expect(proche[0]).toEqual(douze[0]);
      expect(proche.at(-1)).toEqual({ at: douze[11].at, views: 99_000 });
    });

    it("l'écran (page vidéo) : « +p % entre H+a et H+b » lit le premier et le dernier point, inchangés pendant la bascule", () => {
      const publie = NOW - 41 * H;
      const douze = pts(12, NOW - 40 * H);
      const ecran = (s: { at: number; views: number }[]) => [Math.round((s[0].at - publie) / H), Math.round((s.at(-1)!.at - publie) / H)];
      const huit = addSnapshot(douze, NOW + 2 * H, 99_000);
      expect(ecran(douze)).toEqual([1, 34]);
      expect(ecran(huit)).toEqual([1, 43]);
    });

    it("dans la base : une vidéo à 12 points relevée par son compte en garde 8, la première comprise", async () => {
      const douze = pts(12, NOW - 40 * H);
      const w = monde(41 * H, douze);
      await handler(applyAccountRead)({ db: memoryDb(w.tables).db, scheduler: { runAfter: async () => undefined } }, { accountId: w.acc._id, videos: [w.input(120_000, NOW - 41 * H)], now: NOW });
      const s = w.tables.radarTrackedVideos[0].snapshots as { at: number; views: number }[];
      expect(s).toHaveLength(8);
      expect(s[0]).toEqual(douze[0]);
      expect(s.at(-1)).toEqual({ at: NOW, views: 120_000 });
    });
  });
});
