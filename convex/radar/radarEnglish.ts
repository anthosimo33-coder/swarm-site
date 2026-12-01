/**
 * Le rattrapage anglais (site anglais, 01/12/2026) : les libellés d'idées d'accroches et les phrases des apps écrits avant
 * que l'IA ne les donne aussi en anglais (radarIdeasMath.IDEA_SYSTEM, radarFicheMath.NICHE_SYSTEM). Une passe, lancée à
 * la main une fois le code déployé : `npx convex run --prod radar/radarEnglish:translateBacklog '{"kind":"ideas"}'`
 * (puis `"pitches"`), à relancer tant que `left` n'est pas nul. Les nouveaux textes, eux, arrivent déjà dans les deux langues.
 * Même modèle que les idées (Claude Haiku), compté dans le budget « ai » (recordRun) ; quelques centimes pour tout.
 */
import Anthropic from "@anthropic-ai/sdk";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction, internalMutation, internalQuery } from "../_generated/server";
import { haikuCostUsd } from "./radarFamiliesMath";
import { IDEA_MODEL } from "./radarIdeasMath";
import { syncIdeaFormat } from "./radarIdeas";

export type EnglishKind = "ideas" | "pitches";
/** Textes par appel : assez pour amortir la consigne, assez peu pour une réponse courte. */
export const ENGLISH_BATCH = 60;
const ENGLISH_MAX_TOKENS = 6_000;
const PAGE = 400;
const MAX = { ideas: 80, pitches: 160 } as const;

export const ENGLISH_SYSTEM = {
  ideas: [
    "You translate the labels of hook ideas found in short videos (TikTok, Instagram) from French into natural US English.",
    "Each label is the idea in 8 words or fewer, neutral, without quotation marks. Write it the way a US creator would say it, not word for word.",
    "If a label is not French (already English, or another language), return it unchanged.",
    "Answer for every id.",
  ].join("\n"),
  pitches: [
    "You translate one-sentence descriptions of consumer apps from French into natural US English.",
    "Each answer is one plain sentence of at most 140 characters that starts with what the product is (\"AI keyboard that suggests flirty replies to texts\").",
    "No brand name, no marketing words, no emoji, no quotation marks, no final period.",
    "Answer for every id.",
  ].join("\n"),
} as const;

export const ENGLISH_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "en"], properties: { id: { type: "string" }, en: { type: "string" } } } },
  },
} as const;

/** La demande : un texte par ligne, sous un numéro court (les ids réels ne quittent pas le serveur). */
export const englishPrompt = (texts: readonly string[]): string => texts.map((t, i) => `T${i + 1}: ${t.replace(/\s+/g, " ").trim()}`).join("\n");

/**
 * La réponse ramenée à ce qu'on écrit : un texte anglais par numéro DEMANDÉ, sur une ligne, sans guillemets autour, coupé
 * à la longueur du champ ; un numéro inconnu, répété ou vide est écarté (le texte sera redemandé au passage suivant).
 */
export function englishAnswer(raw: unknown, asked: number, kind: EnglishKind): Map<number, string> {
  const items = raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items) ? (raw as { items: unknown[] }).items : [];
  const out = new Map<number, string>();
  for (const it of items) {
    if (!it || typeof it !== "object") continue;
    const x = it as Record<string, unknown>;
    const m = typeof x.id === "string" ? /^T(\d+)$/i.exec(x.id.trim()) : null;
    const n = m ? Number(m[1]) : 0;
    if (!n || n > asked || out.has(n)) continue;
    let en = typeof x.en === "string" ? x.en.replace(/\s+/g, " ").trim().replace(/^["“”«»\s]+|["“”«»\s]+$/g, "") : "";
    if (kind === "pitches") en = en.replace(/\.$/, "");
    en = Array.from(en).slice(0, MAX[kind]).join("").trim();
    if (en) out.set(n, en);
  }
  return out;
}

/** Une page de textes sans anglais : idées sans labelEn, apps qui ont une phrase sans pitchEn. */
export const englishWork = internalQuery({
  args: { kind: v.union(v.literal("ideas"), v.literal("pitches")), cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, { kind, cursor }): Promise<{ items: { id: string; text: string }[]; cursor: string; isDone: boolean }> => {
    if (kind === "ideas") {
      const r = await ctx.db.query("radarIdeas").paginate({ cursor, numItems: PAGE });
      return { items: r.page.filter((i) => !i.labelEn && i.label).map((i) => ({ id: i._id, text: i.label })), cursor: r.continueCursor, isDone: r.isDone };
    }
    const r = await ctx.db.query("radarApps").paginate({ cursor, numItems: PAGE });
    return { items: r.page.filter((a) => a.pitch && !a.pitchEn).map((a) => ({ id: a._id, text: a.pitch! })), cursor: r.continueCursor, isDone: r.isDone };
  },
});

/** Écrit l'anglais ; une idée qui a un format le voit mis à jour (son libellé anglais part avec la synchro suivante). */
export const applyEnglish = internalMutation({
  args: { kind: v.union(v.literal("ideas"), v.literal("pitches")), items: v.array(v.object({ id: v.string(), en: v.string() })), now: v.number() },
  handler: async (ctx, { kind, items, now }): Promise<number> => {
    let written = 0;
    for (const { id, en } of items) {
      if (kind === "ideas") {
        const ideaId = ctx.db.normalizeId("radarIdeas", id);
        const idea = ideaId ? await ctx.db.get(ideaId) : null;
        if (!idea || idea.labelEn) continue;
        await ctx.db.patch(idea._id, { labelEn: en });
        await syncIdeaFormat(ctx, { ...idea, labelEn: en }, now);
      } else {
        const appId = ctx.db.normalizeId("radarApps", id);
        const app = appId ? await ctx.db.get(appId) : null;
        if (!app || !app.pitch || app.pitchEn) continue;
        await ctx.db.patch(app._id, { pitchEn: en });
      }
      written++;
    }
    return written;
  },
});

/** La passe : `maxCalls` appels au plus ; rend ce qui a été traduit et ce qui reste (à relancer si `left` > 0). */
export const translateBacklog = internalAction({
  args: { kind: v.union(v.literal("ideas"), v.literal("pitches")), maxCalls: v.optional(v.number()) },
  handler: async (ctx, { kind, maxCalls = 40 }): Promise<{ skipped: "no-key" } | { translated: number; calls: number; errors: number; usd: number; left: number }> => {
    if (!process.env.ANTHROPIC_API_KEY) return { skipped: "no-key" };
    const start = Date.now();
    // Tout ce qui manque, page par page (une passe unique : quelques milliers de lignes au plus).
    const todo: { id: string; text: string }[] = [];
    let cursor: string | null = null;
    for (;;) {
      const r: { items: { id: string; text: string }[]; cursor: string; isDone: boolean } = await ctx.runQuery(internal.radar.radarEnglish.englishWork, { kind, cursor });
      todo.push(...r.items);
      if (r.isDone) break;
      cursor = r.cursor;
    }
    const client = new Anthropic({ timeout: 60_000, maxRetries: 1 });
    let translated = 0, calls = 0, errors = 0, usd = 0, done = 0;
    let lastError: string | undefined;
    for (; done < todo.length && calls < maxCalls; done += ENGLISH_BATCH) {
      const batch = todo.slice(done, done + ENGLISH_BATCH);
      try {
        const response = await client.messages.create({
          model: IDEA_MODEL,
          max_tokens: ENGLISH_MAX_TOKENS,
          system: ENGLISH_SYSTEM[kind],
          output_config: { effort: "low", format: { type: "json_schema", schema: ENGLISH_SCHEMA } },
          messages: [{ role: "user", content: englishPrompt(batch.map((b) => b.text)) }],
        });
        calls++;
        usd += haikuCostUsd(response.usage);
        if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") throw new Error(`réponse interrompue (${response.stop_reason})`);
        const got = englishAnswer(JSON.parse(response.content.find((b) => b.type === "text")?.text ?? ""), batch.length, kind);
        const items = [...got].map(([n, en]) => ({ id: batch[n - 1].id, en }));
        translated += await ctx.runMutation(internal.radar.radarEnglish.applyEnglish, { kind, items, now: Date.now() });
      } catch (e) {
        errors++;
        lastError = `Rattrapage anglais (${kind}) : ${e instanceof Anthropic.APIError ? `erreur ${e.status ?? "réseau"}` : "réponse illisible"}`;
      }
    }
    if (calls || errors) {
      await ctx.runMutation(internal.radar.radarSignals.recordRun, { poste: "ai", credits: 0, calls, errors, now: start, usd, ...(lastError ? { lastError } : {}) });
    }
    return { translated, calls, errors, usd: Math.round(usd * 10_000) / 10_000, left: Math.max(0, todo.length - translated) };
  },
});

