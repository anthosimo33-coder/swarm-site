"use node";
import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { v } from "convex/values";
import { randomBytes } from "node:crypto";
import { zipSync } from "fflate";
import { internal } from "./_generated/api";
import { internalAction, type ActionCtx } from "./_generated/server";
import { sellerSite, sectionsForAi, type KitSpec } from "./kitMath";

/**
 * La préparation d'un kit « Copier le site » (lancée par la file d'avance, kitQueue.tick, ou par un clic, kits.request) :
 *   1. l'adresse du site : celle de l'app web, sinon le site de l'éditeur lu sur sa fiche App Store (sellerUrl) ;
 *   2. la capture : api/kit.js sur Vercel (Chromium), qui rend la mesure de la page et ses fils de fer ;
 *   3. la fonction de chaque section, par Claude Haiku 5.5, qui voit la vraie page mais ne la cite jamais ;
 *   4. le zip des fils de fer, rangé dans le stockage de Convex.
 * Aucun secret partagé : chaque préparation tire un jeton à usage unique, que la capture fait valider par /kit/verify
 * (convex/kits.ts:claim). Réglages facultatifs : KIT_CAPTURE_URL (défaut https://kopycat.io/api/kit) ; ANTHROPIC_API_KEY.
 */

const MODEL = "claude-haiku-5-5";
const PRICE_IN = 0.1 / 1e6, PRICE_OUT = 0.5 / 1e6;
/** La capture prend ~66 s en prod (02/12) ; la fonction Vercel est coupée à 300 s. */
const CAPTURE_TIMEOUT_MS = 290_000;

type Shot = { name: string; b64: string };
type Capture = { spec: KitSpec & { tookMs?: number }; shots: Shot[]; real: Shot[] };

/** Le site de l'éditeur sur la fiche App Store (US puis France), ou null. */
async function sellerOf(storeId: string): Promise<string | null> {
  for (const country of ["us", "fr"]) {
    try {
      const r = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(storeId)}&country=${country}`, { signal: AbortSignal.timeout(15_000) });
      if (!r.ok) continue;
      const j = (await r.json()) as { results?: { sellerUrl?: string }[] };
      const site = sellerSite(j.results?.[0]?.sellerUrl);
      if (site) return site;
    } catch { /* pays suivant */ }
  }
  return null;
}

const SYSTEM = `You describe a website's home page, section by section, for a front-end developer who must rebuild its STRUCTURE for a different brand.
Hard rules:
- Never quote or paraphrase any text of the site: no headline, slogan, button label, FAQ question, brand or product name, number, price, testimonial or claim.
- Describe what each section does and how it is composed (blocks, grid, media, cards, buttons, motion), in neutral words.
- "produit" says what kind of product it is and what it does, as plain facts in one sentence (no name, no slogan, no figures).
Answer in French AND in English (natural, concise). One entry per section of the list you are given, same numbers.`;

const schema = {
  type: "object", additionalProperties: false, required: ["produit_fr", "produit_en", "sections"],
  properties: {
    produit_fr: { type: "string" }, produit_en: { type: "string" },
    sections: { type: "array", items: { type: "object", additionalProperties: false, required: ["n", "nom_fr", "nom_en", "fonction_fr", "fonction_en"],
      properties: { n: { type: "integer" }, nom_fr: { type: "string" }, nom_en: { type: "string" }, fonction_fr: { type: "string" }, fonction_en: { type: "string" } } } },
  },
} as const;

/** La fonction de chaque section (et ce qu'est le produit), en français et en anglais ; null si l'IA n'a pas répondu. */
async function describe(spec: KitSpec, real: Shot[], pitch: string | null): Promise<{ inv: string | null; cost: number }> {
  if (!process.env.ANTHROPIC_API_KEY || !real.length) return { inv: null, cost: 0 };
  const client = new Anthropic({ timeout: 90_000, maxRetries: 1 });
  try {
    const r = await client.messages.parse({
      model: MODEL, max_tokens: 6000, system: SYSTEM,
      output_config: { effort: "low", format: jsonSchemaOutputFormat(schema) },
      messages: [{ role: "user", content: [
        ...real.slice(0, 6).map((s) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: s.b64 } })),
        { type: "text" as const, text: `The page, top to bottom, at 1440 px wide (one image per 1600 px slice).\nSections measured in the page:\n${sectionsForAi(spec)}${pitch ? `\nWhat our database says about the product (French): ${pitch}` : ""}` },
      ] }],
    });
    const cost = r.usage.input_tokens * PRICE_IN + r.usage.output_tokens * PRICE_OUT;
    const p = r.parsed_output;
    if (r.stop_reason !== "end_turn" || !p) return { inv: null, cost };
    const n = spec.views.desktop.sections.length;
    const sections = p.sections.filter((s) => s.n >= 1 && s.n <= n).map((s) => ({ n: s.n, nom: { fr: s.nom_fr, en: s.nom_en }, fonction: { fr: s.fonction_fr, en: s.fonction_en } }));
    return { inv: JSON.stringify({ produit: { fr: p.produit_fr, en: p.produit_en }, sections }), cost };
  } catch (e) {
    console.error(`[kit] description : ${e instanceof Error ? e.message : String(e)}`);
    return { inv: null, cost: 0 };
  }
}

async function fail(ctx: ActionCtx, slug: string, status: "error" | "nosite", error: string, site?: string, detail?: string) {
  console.log(`[kit] ${slug} : ${status} (${error}${detail ? ` : ${detail}` : ""})`);
  await ctx.runMutation(internal.kits.fail, { slug, status, error, ...(site ? { site } : {}), ...(detail ? { detail: detail.slice(0, 300) } : {}) });
}

export const build = internalAction({
  args: { slug: v.string() },
  handler: async (ctx, { slug }): Promise<void> => {
    const t0 = Date.now();
    const src: { name: string; pitch: string | null; site: string | null; storeId: string | null; aiLeftUsd: number } | null =
      await ctx.runQuery(internal.kits.source, { slug });
    if (!src) return fail(ctx, slug, "error", "app");
    const site: string | null = src.site ?? (src.storeId ? await sellerOf(src.storeId) : null);
    if (!site) return fail(ctx, slug, "nosite", "site");
    const nonce = randomBytes(24).toString("base64url");
    await ctx.runMutation(internal.kits.progress, { slug, step: "capture", site, nonce });
    const endpoint = process.env.KIT_CAPTURE_URL || "https://kopycat.io/api/kit";
    let cap: Capture;
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: site, slug, nonce }), signal: AbortSignal.timeout(CAPTURE_TIMEOUT_MS) });
      if (!r.ok) {
        const j = (await r.json().catch(() => ({}))) as { error?: string; detail?: string };
        return fail(ctx, slug, "error", `capture ${r.status} ${j.error ?? ""}`.trim(), site, j.detail);
      }
      cap = (await r.json()) as Capture;
    } catch (e) {
      return fail(ctx, slug, "error", e instanceof Error && e.name === "TimeoutError" ? "delai" : "capture", site, e instanceof Error ? e.message : String(e));
    }
    const spec = cap.spec;
    const sections = spec.views.desktop.sections.length;
    const animations = spec.views.desktop.keyframes.length;
    if (!sections || !cap.shots.length) return fail(ctx, slug, "error", "vide", site);
    await ctx.runMutation(internal.kits.progress, { slug, step: "decrire", sections, animations });
    const { inv, cost } = src.aiLeftUsd > 0.05 ? await describe(spec, cap.real, src.pitch) : { inv: null, cost: 0 };
    await ctx.runMutation(internal.kits.progress, { slug, step: "ranger" });
    // Les fils de fer sont déjà des PNG compressés : le zip les range sans les recompresser.
    const files: Record<string, Uint8Array> = {};
    for (const s of cap.shots) files[s.name] = new Uint8Array(Buffer.from(s.b64, "base64"));
    const zip = await ctx.storage.store(new Blob([new Uint8Array(zipSync(files, { level: 0 }))], { type: "application/zip" }));
    // La mesure gardée sans la vue réelle de la page (elle ne sert qu'à l'IA, ci-dessus).
    await ctx.runMutation(internal.kits.done, {
      slug, site, measure: JSON.stringify(spec), ...(inv ? { inv } : {}), zip, shots: cap.shots.length,
      sections, animations, costUsd: cost, tookMs: Date.now() - t0, version: spec.version ?? 1,
    });
    console.log(`[kit] ${slug} prêt : ${site}, ${sections} sections, ${cap.shots.length} fils de fer, ${cost.toFixed(4)} $, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  },
});
