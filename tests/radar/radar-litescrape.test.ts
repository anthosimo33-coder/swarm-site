import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LS_PAGE_COUNT, LS_ROUTES, lsGet, lsProfilePage, lsRelocate, lsStatus, lsVideoRegion } from "../../convex/radar/litescrapeApi";
import { webItemVideo, parseFreeVideo } from "../../convex/radar/radarFreeMath";
import { LS_CONCURRENCY, PassBook, litescrapeJobs, lsDayCapUsd, lsPassLimit, makeLsLane, passGate } from "../../convex/radar/radarProviders";
import { DEFAULT_BUDGET, LS_DAY_CAP_USD, LS_LOW_CALLS, LS_PRICE_USD, budgetState, lsAlert, lsAlertText, lsLastDayCalls, lsUsdOn, usageUnits } from "../../convex/radar/radarSignalsMath";
import { sendTelegram, telegramReady } from "../../convex/radar/telegramApi";
import { fetchLog } from "./action-ctx";

/**
 * LITESCRAPE (14/12/2026) : le client (convex/radar/litescrapeApi), les règles de budget et la voie d'un passage
 * (convex/radar/radarProviders). Les relevés de comptes branchés sont testés avec les autres tâches
 * (radar-tikhub-jobs.test.ts, « runAccountReads chez Litescrape »). Vidéos inventées, au format web de TikTok.
 */

const KEY = "cle-ls-de-test";
beforeEach(() => {
  process.env.LITESCRAPE_API_KEY = KEY;
});
afterEach(() => {
  delete process.env.LITESCRAPE_API_KEY;
  vi.restoreAllMocks();
});

const ID = (n: number) => ((1_795_000_000n << 32n) + BigInt(n)).toString();
/** Une vidéo au format web (celui des pages publiques et de Litescrape), inventée. */
const webItem = (n: number, o: Record<string, unknown> = {}) => ({
  id: ID(n),
  desc: "Lorem ipsum @auteur_02 #magna",
  createTime: 1_795_000_000 + n,
  author: { id: "9100000000000000001", uniqueId: "auteur_01", signature: "bio de auteur_01" },
  authorStats: { followerCount: 10 },
  stats: { playCount: 1_200 + n, diggCount: 30, commentCount: 3, shareCount: 2, collectCount: 1 },
  video: { duration: 12, cover: "https://example.invalid/couverture.jpg" },
  music: { id: "7300000000000000001", title: "son original", authorName: "auteur_01" },
  textLanguage: "es",
  isAd: false,
  textExtra: [{ userId: "9100000000000000002", start: 12, end: 22 }],
  stickersOnItem: [{ stickerText: ["texte  à", "l'écran"] }],
  ...o,
});
const page = (items: unknown[], o: Record<string, unknown> = {}) => ({ has_more: true, cursor: "1795000000123", items, billed: true, ...o });

describe("le client Litescrape", () => {
  it("une page de profil : la clé en en-tête, jamais dans l'adresse ; 20 vidéos demandées ; une réponse 200 = un appel", async () => {
    const net = fetchLog(() => [200, page([webItem(1), webItem(2)])]);
    const r = await lsProfilePage("auteur_01", undefined, { fetchImpl: net.impl });
    expect(r.ok && r.calls).toBe(1);
    const u = new URL(net.calls[0].url);
    expect(u.origin + u.pathname).toBe(`https://api.litescrape.com${LS_ROUTES.profileVideos}`);
    expect(Object.fromEntries(u.searchParams)).toEqual({ handle: "auteur_01", count: String(LS_PAGE_COUNT) });
    expect(net.calls[0].auth).toBe(`Bearer ${KEY}`);
    expect(net.calls[0].url).not.toContain(KEY);
    if (!r.ok) throw new Error(r.error);
    expect(r.value.videos.map((v) => v.videoId)).toEqual([ID(1), ID(2)]);
    expect(r.value.next).toBe("1795000000123");
  });

  it("une vidéo de la liste est lue comme la voie gratuite (radarFreeMath.webItemVideo) : mêmes champs que sa page publique", async () => {
    const net = fetchLog(() => [200, page([webItem(1)])]);
    const r = await lsProfilePage("auteur_01", undefined, { fetchImpl: net.impl });
    if (!r.ok) throw new Error(r.error);
    const html = `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify({ __DEFAULT_SCOPE__: { "webapp.video-detail": { statusCode: 0, itemInfo: { itemStruct: webItem(1) } } } })}</script>`;
    expect(r.value.videos[0]).toEqual(parseFreeVideo(html, "auteur_01"));
    expect(r.value.videos[0]).toMatchObject({
      views: 1_201,
      likes: 30,
      comments: 3,
      shares: 2,
      saves: 1,
      authorFans: 10,
      musicId: "7300000000000000001",
      hook: "texte à · l'écran",
      mentions: [{ id: "9100000000000000002", label: "@auteur_02" }],
      durationSec: 12,
      lang: "es-am",
    });
    // La liste ne porte jamais le pays de la vidéo : absent, jamais inventé.
    expect(r.value.videos[0].region).toBeUndefined();
  });

  it("l'indice de pays ne sert qu'à la langue : l'espagnol d'un compte situé en Espagne est « es-es », la vidéo reste sans pays", async () => {
    const net = fetchLog(() => [200, page([webItem(1)])]);
    const r = await lsProfilePage("auteur_01", undefined, { fetchImpl: net.impl }, "ES");
    if (!r.ok) throw new Error(r.error);
    expect(r.value.videos[0].lang).toBe("es-es");
    expect(r.value.videos[0].region).toBeUndefined();
    // Un pays propre à la vidéo l'emporte sur l'indice.
    expect(webItemVideo(webItem(1, { locationCreated: "MX" }), "auteur_01", undefined, "ES")).toMatchObject({ region: "MX", lang: "es-am" });
  });

  it("le curseur suivant : seulement si `has_more`, s'il avance, en chiffres ; jamais « 0 »", async () => {
    const at = async (body: Record<string, unknown>, cursor?: string) => {
      const net = fetchLog(() => [200, body]);
      const r = await lsProfilePage("auteur_01", cursor, { fetchImpl: net.impl });
      if (!r.ok) throw new Error(r.error);
      return { next: r.value.next, sent: new URL(net.calls[0].url).searchParams.get("cursor") };
    };
    expect(await at(page([webItem(1)], { has_more: false }))).toEqual({ next: null, sent: null });
    expect(await at(page([webItem(1)], { cursor: 1_795_000_000_456 }))).toEqual({ next: "1795000000456", sent: null });
    expect(await at(page([webItem(1)], { cursor: "0" }))).toEqual({ next: null, sent: null });
    expect(await at(page([webItem(1)], { cursor: "1795000000123" }), "1795000000123")).toEqual({ next: null, sent: "1795000000123" });
    expect(await at(page([webItem(1)], { cursor: "abc" }))).toEqual({ next: null, sent: null });
  });

  it("les refus : leur genre, gratuits (sauf `billed: true`), la clé masquée ; un délai est compté facturé", async () => {
    const answers: [number, unknown, string][] = [
      [404, { error: "The requested resource was not found.", error_code: "not_found", billed: false }, "gone"],
      [503, { error: "The scraper could not complete the request.", error_code: "service_unavailable", billed: false }, "down"],
      [400, { error_code: "invalid_request" }, "bad"],
      [401, { error_code: "unauthorized" }, "key"],
      [402, { error_code: "payment_required" }, "dry"],
      [429, { error_code: "rate_limited" }, "rate"],
    ];
    for (const [status, body, kind] of answers) {
      const r = await lsGet(LS_ROUTES.video, { video_id: ID(1) }, { fetchImpl: fetchLog(() => [status, body]).impl });
      expect(r).toMatchObject({ ok: false, kind, status, calls: 0 });
    }
    const billed = await lsGet(LS_ROUTES.video, { video_id: ID(1) }, { fetchImpl: fetchLog(() => [503, { billed: true }]).impl });
    expect(billed.calls).toBe(1);
    const late = await lsGet(LS_ROUTES.video, { video_id: ID(1) }, { fetchImpl: fetchLog(() => new Error(`TimeoutError avec ${KEY}`)).impl });
    expect(late).toMatchObject({ ok: false, kind: "unknown", calls: 1 });
    expect(!late.ok && late.error).not.toContain(KEY);
    expect(!late.ok && late.error).toContain("***");
  });

  it("sans clé, rien ne part", async () => {
    delete process.env.LITESCRAPE_API_KEY;
    const net = fetchLog(() => [200, page([])]);
    expect(await lsProfilePage("auteur_01", undefined, { fetchImpl: net.impl })).toMatchObject({ ok: false, kind: "key", calls: 0 });
    expect(net.calls).toHaveLength(0);
  });

  it("le pays d'une vidéo (sa route) ; le solde (gratuit)", async () => {
    const v = await lsVideoRegion(ID(1), { fetchImpl: fetchLog(() => [200, { item: webItem(1, { locationCreated: "fr" }), billed: true }]).impl });
    expect(v).toEqual({ ok: true, calls: 1, value: "FR" });
    const none = await lsVideoRegion(ID(1), { fetchImpl: fetchLog(() => [200, { item: webItem(1), billed: true }]).impl });
    expect(none).toEqual({ ok: true, calls: 1, value: null });
    const s = await lsStatus({ fetchImpl: fetchLog(() => [200, { remaining_calls: 2_293.4, concurrency_limit: 5, cents_per_1000_calls: 15 }]).impl });
    expect(s).toEqual({ ok: true, calls: 0, value: { remaining: 2_293 } });
    expect(await lsStatus({ fetchImpl: fetchLog(() => [200, { status: "active" }]).impl })).toMatchObject({ ok: false, calls: 0 });
  });

  it("relire une page avec les pays trouvés : ces vidéos les portent, le plus fréquent sert d'indice de langue aux autres", () => {
    const items = [webItem(1), webItem(2), webItem(3)];
    const plain = items.map((it) => webItemVideo(it, "auteur_01")!);
    expect(lsRelocate(items, "auteur_01", new Map(), plain)).toEqual(plain);
    const out = lsRelocate(items, "auteur_01", new Map([[ID(1), "ES"], [ID(2), "ES"]]), plain);
    expect(out.map((v) => [v.region ?? null, v.lang])).toEqual([
      ["ES", "es-es"],
      ["ES", "es-es"],
      [null, "es-es"],
    ]);
  });
});

describe("Litescrape dans le budget", () => {
  it("un appel Litescrape est une unité du poste ; ses dollars comptent dans la dépense du mois et du poste", () => {
    expect(usageUnits({ credits: 2, thCalls: 3, lsCalls: 5 })).toBe(10);
    const before = budgetState(DEFAULT_BUDGET, [{ poste: "tiktok", credits: 0, day: "2026-12-14" }]);
    const after = budgetState(DEFAULT_BUDGET, [{ poste: "tiktok", credits: 0, day: "2026-12-14", lsCalls: 1_000, lsUsd: 0.15 }]);
    expect(after.spentUsd - before.spentUsd).toBeCloseTo(0.15, 9);
    expect(after.byPoste.tiktok.usd).toBeCloseTo(0.15, 9);
    expect(after.byPoste.tiktok.units).toBe(1_000);
    expect(after.byPoste.tiktok.credits).toBe(0);
  });

  it("la dépense Litescrape du jour, tous postes", () => {
    const rows = [
      { day: "2026-12-14", lsUsd: 0.1 },
      { day: "2026-12-14", lsUsd: 0.05 },
      { day: "2026-12-13", lsUsd: 9 },
      { day: "2026-12-14" },
    ];
    expect(lsUsdOn(rows, "2026-12-14")).toBeCloseTo(0.15, 9);
  });

  it("le réglage : la clé ET `RADAR_LITESCRAPE` (tiktok ou all) ; le plafond du jour, 1 $ sauf nombre lisible", () => {
    expect([...litescrapeJobs({ RADAR_LITESCRAPE: "tiktok" })]).toEqual([]);
    expect([...litescrapeJobs({ LITESCRAPE_API_KEY: "k" })]).toEqual([]);
    expect([...litescrapeJobs({ LITESCRAPE_API_KEY: "k", RADAR_LITESCRAPE: " TikTok " })]).toEqual(["tiktok"]);
    expect([...litescrapeJobs({ LITESCRAPE_API_KEY: "k", RADAR_LITESCRAPE: "all" })]).toEqual(["tiktok"]);
    expect([...litescrapeJobs({ LITESCRAPE_API_KEY: "k", RADAR_LITESCRAPE: "curve,network" })]).toEqual([]);
    expect(LS_DAY_CAP_USD).toBe(1);
    expect(lsDayCapUsd({})).toBe(LS_DAY_CAP_USD);
    expect(lsDayCapUsd({ RADAR_LITESCRAPE_USD_PER_DAY: "1,5" })).toBe(1.5);
    expect(lsDayCapUsd({ RADAR_LITESCRAPE_USD_PER_DAY: "0" })).toBe(0);
    expect(lsDayCapUsd({ RADAR_LITESCRAPE_USD_PER_DAY: "-1" })).toBe(LS_DAY_CAP_USD);
    expect(lsDayCapUsd({ RADAR_LITESCRAPE_USD_PER_DAY: "beaucoup" })).toBe(LS_DAY_CAP_USD);
  });

  it("la part d'un passage : poste fermé 0 ; sinon la part du poste, bornée par le plafond du jour, celui du mois et le solde", () => {
    const parts = { units: 375, capUsd: 800 };
    expect(lsPassLimit(parts, false, { remaining: 10_000, dayLeftUsd: 0.5 })).toBe(0);
    expect(lsPassLimit(parts, true, { remaining: 10_000, dayLeftUsd: 0.5 })).toBe(375);
    expect(lsPassLimit(parts, true, { remaining: 10_000, dayLeftUsd: 0.003 })).toBe(20);
    expect(lsPassLimit(parts, true, { remaining: 10_000, dayLeftUsd: -1 })).toBe(0);
    expect(lsPassLimit(parts, true, { remaining: 12, dayLeftUsd: 0.5 })).toBe(12);
    expect(lsPassLimit(parts, true, { remaining: null, dayLeftUsd: 0.5 })).toBe(375);
    expect(lsPassLimit({ units: 375, capUsd: 0.0006 }, true, { remaining: null, dayLeftUsd: 0.5 })).toBe(4);
  });

  it("la porte du passage : un appel Litescrape prend une unité du poste, sa part le borne, et ses dollars réduisent ce que le plafond laisse aux autres", () => {
    const gate = passGate({ units: 3, capUsd: 1, open: { sc: true, tikhub: true }, balance: { sc: 100, tikhub: 100 } });
    expect(gate.takeLs(2)).toBe(true);
    gate.spendLs(2);
    expect(gate.takeLs(2)).toBe(false);
    expect(gate.takeLs(5)).toBe(true);
    expect(gate.units()).toBe(2);
    gate.spendLs(1);
    // La part du poste (3 unités) est prise : plus rien, chez personne.
    expect(gate.takeLs(5)).toBe(false);
    expect(gate.take("sc")).toBe(false);
    // Le plafond : 0,0003 $ de reste ne paie plus un appel Litescrape.
    const tight = passGate({ units: 100, capUsd: 0.0003, open: { sc: true, tikhub: true }, balance: { sc: 100, tikhub: 100 } });
    tight.spendLs(1);
    expect(tight.takeLs(100)).toBe(true);
    tight.spendLs(1);
    expect(tight.takeLs(100)).toBe(false);
  });
});

describe("la voie Litescrape d'un passage", () => {
  const NOW = Date.parse("2026-12-14T12:00:00Z");
  const lane = (o: Partial<Parameters<typeof makeLsLane>[0]> = {}) => {
    const book = new PassBook();
    let t = NOW;
    const l = makeLsLane({ on: true, book, start: NOW, deadlineMs: 9 * 60_000, clock: () => t, sleep: async (ms) => void (t += ms), ...o });
    return { l, book, advance: (ms: number) => (t += ms) };
  };
  const ok = <T,>(value: T) => async () => ({ ok: true as const, value, calls: 1 });
  const ko = (kind: "down" | "gone" | "bad" | "rate" | "key" | "dry" | "unknown", calls = 0) => async () => ({ ok: false as const, kind, error: `refus ${kind}`, calls });

  it("non réglée : rien ne part, pas même le solde", async () => {
    const net = fetchLog(() => [200, { remaining_calls: 5 }]);
    const { l } = lane({ on: false, fetchImpl: net.impl });
    expect(await l.open()).toBeNull();
    expect((await l.call(ok(1))).r).toBeNull();
    expect(net.calls).toHaveLength(0);
    expect(l.down()).not.toBeNull();
  });

  it("le solde lu à l'ouverture va au carnet, avec l'heure de l'envoi", async () => {
    const { l, book } = lane({ fetchImpl: fetchLog(() => [200, { remaining_calls: 2_293 }]).impl });
    expect(await l.open()).toBe(2_293);
    expect(book.lsBalance).toEqual({ remaining: 2_293, at: NOW });
  });

  it("chaque appel est écrit au carnet : appels, dollars, échecs", async () => {
    const { l, book } = lane();
    await l.call(ok(1));
    await l.call(ko("gone"));
    await l.call(ko("unknown", 1));
    expect([book.lsCalls, book.lsErrors]).toEqual([2, 2]);
    expect(book.lsUsd).toBeCloseTo(2 * LS_PRICE_USD, 12);
    expect(book.units()).toBe(2);
  });

  it("un 503 est redemandé une fois, deux secondes après", async () => {
    const { l } = lane();
    let n = 0;
    const r = await l.call(async () => (n++ === 0 ? { ok: false as const, kind: "down" as const, error: "503", calls: 0 } : { ok: true as const, value: "page", calls: 1 }));
    expect(n).toBe(2);
    expect(r).toMatchObject({ calls: 1, r: { ok: true, value: "page" } });
    expect(l.down()).toBeNull();
  });

  it("le coupe-circuit : au 3e échec d'affilée (panne redemandée), tout de suite sur clé refusée ou solde à sec ; un « introuvable » n'y compte pas", async () => {
    const a = lane();
    for (let i = 0; i < 5; i++) await a.l.call(ko("gone"));
    await a.l.call(ko("bad"));
    expect(a.l.down()).toBeNull();
    await a.l.call(ko("down"));
    await a.l.call(ko("unknown"));
    expect(a.l.down()).toBeNull();
    await a.l.call(ko("down"));
    expect(a.l.down()).toMatch(/3 échecs Litescrape d'affilée/);
    expect((await a.l.call(ok(1))).r).toBeNull();
    for (const kind of ["key", "dry"] as const) {
      const b = lane();
      await b.l.call(ko(kind));
      expect(b.l.down()).toBe(`refus ${kind}`);
    }
  });

  it("au plus LS_CONCURRENCY appels en vol, même avec 8 relevés menés de front", async () => {
    let inFlight = 0;
    let most = 0;
    const slow = async () => {
      inFlight++;
      most = Math.max(most, inFlight);
      await new Promise((done) => setTimeout(done, 5));
      inFlight--;
      return { ok: true as const, value: 1, calls: 1 };
    };
    const lot = lane({ start: Date.now(), clock: Date.now }).l;
    await Promise.all(Array.from({ length: 12 }, () => lot.call(slow)));
    expect(most).toBe(LS_CONCURRENCY);
  });

  it("l'échéance : un appel ne part que s'il a son délai entier, fini 30 s avant elle", async () => {
    const { l, advance } = lane();
    advance(9 * 60_000 - 59_000);
    expect((await l.call(ok(1))).r).toBeNull();
    expect(l.down()).toBeNull();
  });
});

describe("l'alerte de solde Litescrape", () => {
  const TODAY = "2026-12-15";
  it("sous 5 000 appels : « low », une fois par jour ; à zéro : « dry », une fois par jour aussi ; jamais lu : rien", () => {
    expect(LS_LOW_CALLS).toBe(5_000);
    expect(lsAlert(null, {}, TODAY)).toBeNull();
    expect(lsAlert(5_000, {}, TODAY)).toBeNull();
    expect(lsAlert(4_999, {}, TODAY)).toBe("low");
    expect(lsAlert(4_999, { low: TODAY }, TODAY)).toBeNull();
    expect(lsAlert(4_999, { low: "2026-12-14" }, TODAY)).toBe("low");
    expect(lsAlert(0, { low: TODAY }, TODAY)).toBe("dry");
    expect(lsAlert(-3, {}, TODAY)).toBe("dry");
    expect(lsAlert(0, { dry: TODAY }, TODAY)).toBeNull();
  });

  it("le rythme du message : le dernier jour complet où Litescrape a servi (tous postes), jamais aujourd'hui", () => {
    expect(lsLastDayCalls([], TODAY)).toBeNull();
    expect(lsLastDayCalls([{ day: TODAY, lsCalls: 900 }, { day: "2026-12-13", credits: 40 }], TODAY)).toBeNull();
    const rows = [
      { day: TODAY, lsCalls: 900 },
      { day: "2026-12-14", lsCalls: 1_100, poste: "tiktok" },
      { day: "2026-12-14", lsCalls: 100, poste: "network" },
      { day: "2026-12-13", lsCalls: 50 },
    ];
    expect(lsLastDayCalls(rows, TODAY)).toBe(1_200);
  });

  it("les messages : le solde, une durée au rythme d'hier quand il est connu, où recharger, et le repli ; rien d'autre", () => {
    expect(lsAlertText("low", 2_220, null)).toBe(
      "⛽ Radar : plus que 2 220 appels Litescrape. Recharge sur litescrape.com ; sans recharge, les relevés TikTok repassent par TikHub et ScrapeCreators.",
    );
    expect(lsAlertText("low", 2_220, 1_200)).toContain("plus que 2 220 appels Litescrape, environ 44 h au rythme d'hier.");
    expect(lsAlertText("low", 4_800, 1_200)).toContain(", environ 4 jours au rythme d'hier.");
    expect(lsAlertText("low", 10, 1_200)).toContain(", environ 1 h au rythme d'hier.");
    expect(lsAlertText("dry", 0, 1_200)).toBe("🛑 Radar : solde Litescrape épuisé, les relevés TikTok repassent par TikHub et ScrapeCreators jusqu'à la recharge (litescrape.com).");
    for (const t of [lsAlertText("low", 2_220, 1_200), lsAlertText("dry", 0, null)]) expect(t).not.toMatch(/[<>&]|https?:/);
  });

  describe("l'envoi Telegram", () => {
    afterEach(() => {
      delete process.env.TELEGRAM_BOT_TOKEN;
      delete process.env.RADAR_TELEGRAM_CHAT_ID;
    });
    const ready = () => {
      process.env.TELEGRAM_BOT_TOKEN = "jeton-tg-de-test";
      process.env.RADAR_TELEGRAM_CHAT_ID = "-1000000000001";
    };

    it("réglé seulement avec le jeton ET le groupe ; sinon rien ne part", async () => {
      expect(telegramReady({})).toBe(false);
      expect(telegramReady({ TELEGRAM_BOT_TOKEN: "j" })).toBe(false);
      expect(telegramReady({ RADAR_TELEGRAM_CHAT_ID: "-1" })).toBe(false);
      expect(telegramReady({ TELEGRAM_BOT_TOKEN: "j", RADAR_TELEGRAM_CHAT_ID: " " })).toBe(false);
      expect(telegramReady({ TELEGRAM_BOT_TOKEN: "j", RADAR_TELEGRAM_CHAT_ID: "-1" })).toBe(true);
      const net = fetchLog(() => [200, { ok: true }]);
      process.env.TELEGRAM_BOT_TOKEN = "jeton-tg-de-test";
      expect(await sendTelegram("x", { fetchImpl: net.impl })).toMatchObject({ ok: false });
      expect(net.calls).toHaveLength(0);
    });

    it("un message au groupe réglé, en HTML, sans aperçu de lien", async () => {
      ready();
      const net = fetchLog(() => [200, { ok: true }]);
      expect(await sendTelegram("⛽ Radar : test", { fetchImpl: net.impl })).toEqual({ ok: true });
      expect(net.calls.map((c) => c.url)).toEqual(["https://api.telegram.org/botjeton-tg-de-test/sendMessage"]);
      expect(JSON.parse(net.calls[0].body ?? "{}")).toEqual({ chat_id: "-1000000000001", text: "⛽ Radar : test", parse_mode: "HTML", disable_web_page_preview: true });
    });

    it("un refus ou une panne : `ok: false`, le jeton masqué", async () => {
      ready();
      const refused = await sendTelegram("x", { fetchImpl: fetchLog(() => [400, { ok: false, description: "chat not found" }]).impl });
      expect(refused).toMatchObject({ ok: false });
      expect(!refused.ok && refused.error).toContain("Telegram 400");
      const down = await sendTelegram("x", { fetchImpl: fetchLog(() => new Error("fetch failed https://api.telegram.org/botjeton-tg-de-test/sendMessage")).impl });
      expect(!down.ok && down.error).toContain("Telegram injoignable");
      expect(!down.ok && down.error).not.toContain("jeton-tg-de-test");
      expect(!down.ok && down.error).toContain("***");
    });
  });
});
