/**
 * « Copier le site » (maquettes A + 2A, 02/12/2026) : calculs purs du kit, sans base ni réseau.
 *
 * Le kit d'une app = ce qu'un autre Claude reçoit pour refaire sa page d'accueil au pixel sous une autre marque :
 *   - SPEC.md, la fiche de mesures écrite ici depuis la mesure de la page (api/kit.js, server/kit/capture.mjs) ;
 *   - 10 fils de fer (textes en barres, médias en boîtes hachurées), rangés dans un zip ;
 *   - le prompt, écrit dans l'app (src/app/copier/prompt.js), qui renvoie aux deux.
 * Rien du site d'origine n'y entre : ni texte, ni image, ni logo, ni code. La fiche donne d'un texte sa police, son
 * nombre de lignes et son nombre de caractères ; d'une section, sa fonction (rédigée par l'IA sans citer le site).
 */

const DAY = 24 * 3600_000;
/** Un kit prêt sert 30 jours (le site change) ; la file le refait avant (REFRESH_MS), sinon le prochain clic. */
export const KIT_TTL_MS = 30 * DAY;
/**
 * Version de capture minimale d'un kit (server/kit/capture.mjs, CAPTURE_VERSION, rangée dans `siteKits.version`) :
 * un kit plus ancien se refait au prochain clic, comme un kit de plus de 30 jours. Un kit sans version est de la 1.
 */
export const CAPTURE_VERSION = 2;
/**
 * Une préparation en cours bloque les nouveaux clics ; passé ce délai, elle est tenue pour perdue et relancée. Au plus
 * long : capture 290 s + IA 90 s + rangement ; 6 minutes ne suffisaient pas (02/12).
 */
export const PENDING_MS = 8 * 60_000;
/** Durée de validité du jeton de capture (la capture le présente dans les secondes qui suivent). */
export const NONCE_MS = 10 * 60_000;
/** Préparations demandées par compte, par heure : au-delà, le clic attend (protège la capture et l'enveloppe IA). */
export const REQUESTS_PER_HOUR = 20;
/**
 * Plafond de la dépense IA des kits sur 30 jours glissants (Claude Haiku 5.5, 0,003 $ par kit mesuré le 02/12, soit
 * ~2 600 kits). Relevé de 3 à 8 $ le 02/12 avec la préparation d'avance des ~1 821 apps (accord du fondateur). Au-delà,
 * le kit se prépare sans la fonction des sections (la fiche reste complète, sans ses phrases « Fonction : »).
 */
export const AI_BUDGET_USD = 8;

// ─── la file de préparation d'avance (convex/kitQueue.ts) ───
/** Un kit prêt est refait en arrière-plan à 25 jours, avant d'expirer : l'abonné ne le voit jamais en préparation. */
export const REFRESH_MS = 25 * DAY;
/**
 * Un échec est retenté 2 h plus tard, puis le lendemain ; après 3 échecs de suite, une fois par mois. Le 02/12, 657
 * échecs d'un soir venaient de la fonction de capture (deux Chromium sur une machine), pas des sites.
 */
export const MAX_ATTEMPTS = 3;
/**
 * Un échec de notre machine de capture, pas du site (disque /tmp plein, Chromium tombé, binaire à moitié écrit, machine
 * occupée) : il ne compte pas parmi les 3 essais et repart dans 30 minutes. Le 02/12, ces échecs avaient usé les essais
 * de ~900 apps en une soirée. Un échec « capture 502 capture » sans détail date d'avant #95 : c'était la même cause.
 */
export const INFRA_RETRY_MS = 30 * 60_000;
export function infraFailure(error: string | undefined, detail: string | undefined): boolean {
  if (!error || !error.startsWith("capture")) return false;
  if (!detail) return error === "capture 502 capture" || error === "capture 503 occupe";
  return /ENOSPC|ETXTBSY|ENOMEM|EAGAIN|ERR_INSUFFICIENT_RESOURCES|browser has been closed|Target crashed|^disque/.test(detail);
}
export function retryIn(attempts: number): number {
  return attempts <= 1 ? 2 * 3600_000 : attempts < MAX_ATTEMPTS ? DAY : KIT_TTL_MS;
}
/** Préparations de la file en même temps (Chromium sur Vercel) ; KIT_PARALLEL sur le déploiement Convex, 0 = arrêt. */
export const QUEUE_PARALLEL = 4;
export function queueParallel(env: string | undefined): number {
  if (env === undefined || env.trim() === "") return QUEUE_PARALLEL;
  const n = Math.floor(Number(env));
  return Number.isFinite(n) ? Math.max(0, Math.min(20, n)) : QUEUE_PARALLEL;
}

/**
 * Quand la file doit (re)préparer un kit, d'après son état : un kit en file tout de suite, un kit prêt à 25 jours (tout
 * de suite s'il vient d'une capture plus ancienne), un échec selon retryIn, une app sans site dans un mois, une
 * préparation en cours quand elle est tenue pour perdue. Rangé dans `siteKits.dueAt` ; le parcours des apps
 * (kitQueue.enqueue) l'avance quand une règle plus courte s'applique à un kit déjà rangé.
 */
export function dueAt(kit: { status: string; at: number; startedAt: number; version?: number; attempts?: number; building?: number; error?: string; detail?: string }): number {
  if (kit.building) return kit.building + PENDING_MS;
  switch (kit.status) {
    case "ready": return (kit.version ?? 1) < CAPTURE_VERSION ? kit.at : kit.at + REFRESH_MS;
    case "pending": return kit.startedAt + PENDING_MS;
    case "error": return kit.at + (infraFailure(kit.error, kit.detail) ? INFRA_RETRY_MS : retryIn(kit.attempts ?? 1));
    case "nosite": return kit.at + KIT_TTL_MS;
    default: return kit.at;
  }
}

/** L'adresse à copier depuis la valeur de APP_SITE / siteOf (un domaine, ou l'URL d'une icône sur le site). */
export function siteUrl(site: string | null | undefined): string | null {
  if (!site) return null;
  try {
    const u = new URL(site.startsWith("https://") || site.startsWith("http://") ? site : `https://${site}`);
    return `https://${u.hostname}/`;
  } catch {
    return null;
  }
}

/** L'adresse du site de l'éditeur, lue dans la fiche App Store (champ sellerUrl), réduite à https://hôte/chemin. */
export function sellerSite(sellerUrl: unknown): string | null {
  if (typeof sellerUrl !== "string" || !sellerUrl.trim()) return null;
  try {
    const u = new URL(sellerUrl.trim().replace(/^http:\/\//, "https://"));
    if (u.protocol !== "https:") return null;
    return `https://${u.hostname}${u.pathname === "/" ? "/" : u.pathname}`;
  } catch {
    return null;
  }
}

export type KitState = "none" | "pending" | "ready" | "error" | "nosite";
/** Un kit prêt qu'on ne montre plus : trop vieux, ou fait par une capture d'avant CAPTURE_VERSION. */
export function kitStale(kit: { status: string; at: number; version?: number }, now: number): boolean {
  return kit.status === "ready" && (now - kit.at >= KIT_TTL_MS || (kit.version ?? 1) < CAPTURE_VERSION);
}

/** Ce qu'un clic doit faire d'un kit existant : le garder, attendre, ou (re)lancer la préparation (un kit en file aussi). */
export function nextStep(kit: { status: string; at: number; startedAt: number; version?: number } | null, now: number): "keep" | "wait" | "build" {
  if (!kit) return "build";
  if (kit.status === "ready" && !kitStale(kit, now)) return "keep";
  if (kit.status === "pending" && now - kit.startedAt < PENDING_MS) return "wait";
  return "build";
}

// ───────────────────────────── la fiche de mesures (SPEC.md) ─────────────────────────────
// Reprise à l'identique de l'outil de la démonstration sur Shortfy (02/12/2026) : même fiche, ligne pour ligne.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Box = { x: number; y: number; w: number; h: number };
type Font = { family: string; size: string; weight: string; lineHeight: string; letterSpacing: string | null; color: string; align: string; transform: string | null; gradientText: string | null };
type Text = { tag: string; role: string; box: Box; chars: number; words: number; lines: number; font: Font; accents?: Record<string, any>[] };
type Media = { kind: string; box: Box; ratio: number; radius?: string; fit?: string; shadow?: string; duration?: number | null; icon?: boolean; animation?: string; transform?: string };
type Block = { tag: string; box: Box; [k: string]: any };
type View = { viewport: { w: number; h: number }; pageHeight: number; body: { bg: string; bgImage: string; font: Font }; fonts: string[]; breakpoints: string[];
  keyframes: { name: string; css: string }[]; sections: Block[]; blocks: Block[]; texts: Text[]; media: Media[] };
export type KitSpec = { url: string; version?: number; capturedAt: string; views: { desktop: View; mobile: View }; scrollReveals?: { from: { filter: string } }[] };
type Bi = string | { fr: string; en: string };
export type Inventory = { produit?: Bi; sections: { n: number; nom: Bi; fonction: Bi }[] };
export type Lang = "fr" | "en";
const pick = (x: Bi | undefined, lang: Lang) => (x === undefined ? "" : typeof x === "string" ? x : x[lang] || x.fr);

/** Les phrases fixes de la fiche, en français et en anglais (l'anglais relu comme le reste de l'app). */
const L = {
  fr: {
    title: "Fiche de mesures", taken: (d: string, hd: number, hm: number) => `Relevée le ${d} dans Chromium. Ordinateur : fenêtre 1440 × 900, page de ${hd} px. Téléphone : fenêtre 390 × 844, page de ${hm} px.`,
    none: "Cette fiche ne contient AUCUN texte, image, logo ni code du site d'origine : seulement la géométrie, les mesures, le rythme et les comportements. Les captures « fil de fer » jointes montrent la même chose en image (barres foncées = texte gras, barres grises = texte courant, boîtes hachurées = image ou vidéo, avec leurs dimensions).",
    product: "Le produit (des faits, pas des textes à reprendre) :", base: "## 1. Fondations", bg: "Fond de page", body: "Texte courant",
    fonts: "Polices chargées (à REMPLACER par des polices de chasse proche, pour garder les retours à la ligne)", roles: "Rôle des polices", blocks: "blocs",
    scale: "Échelle typographique (taille/interligne, graisse, interlettre — nombre de blocs) :", radii: "Rayons d'angle (nombre d'éléments)",
    inks: "Couleurs de texte (blocs)", fills: "Couleurs de fond (blocs)", bps: "Points de rupture du site", anim: "## 2. Animations",
    usedBy: (n: number) => `Utilisée par ${n} élément(s)`, reveals: (n: number) => `Apparitions au défilement : ${n} éléments changent d'état en entrant dans la fenêtre`,
    blur: (n: number) => `, dont ${n} en « flou → net + montée » (opacité 0→1, flou 10 px→0, translateY 10 px→0)`,
    videos: (n: number, a: number, b: number) => `Vidéos : ${n}, toutes en boucle et muettes, lancées par le script quand elles sont visibles (durées de ${a} à ${b} s).`,
    trans: (n: number) => `Transition (${n} élément(s))`, sections: "## 3. Sections, de haut en bas",
    secHead: (i: number, y: number, y2: number, h: number, w: number) => `### S${i} — y ${y} → ${y2} (hauteur ${h} px, largeur ${w} px)`,
    fn: "Fonction :", section: "Section", fond: "fond", pad: "marges intérieures", pos: "position", boxes: "Conteneurs et boutons (x, y, largeur × hauteur ; décor) :",
    rayon: "rayon", border: "bordure", shadow: "ombre", layers: "couche(s)", glass: "verre", marg: "marges", grid: "grille", gap: "écart", animation: "animation",
    transform: "transformation", more: (n: number) => `… et ${n} autres du même type`, gridLine: "colonnes",
    texts: "Textes (rôle · position · police · lignes · BUDGET de caractères à respecter pour garder les retours à la ligne) :", aligned: "aligné",
    lines: "ligne(s)", chars: "car.", words: "mots", seg: "segments distincts", segIn: "en", interl: "interlettre",
    media: "Médias (à remplacer par des visuels neufs, mêmes dimensions et même comportement) :", ratio: "ratio", video: (d: number | null | undefined) => `vidéo ${d} s en boucle, muette`,
    others: (n: number) => `… et ${n} autres`, icons: (n: number, s: string) => `Icônes : ${n} (tailles ${s})`, phone: (y: number, y2: number, h: number) => `Téléphone (390) : y ${y} → ${y2} (hauteur ${h} px).`,
    at: "à",
  },
  en: {
    title: "Measurement sheet", taken: (d: string, hd: number, hm: number) => `Measured on ${d} in Chromium. Desktop: 1440 × 900 window, page ${hd} px tall. Phone: 390 × 844 window, page ${hm} px tall.`,
    none: "This sheet contains NO text, image, logo or code from the original site: only the geometry, the measurements, the rhythm and the behaviors. The attached wireframes show the same thing as images (dark bars = bold text, gray bars = body text, hatched boxes = image or video, with their size).",
    product: "The product (facts, not copy to reuse):", base: "## 1. Foundations", bg: "Page background", body: "Body text",
    fonts: "Loaded fonts (REPLACE them with fonts of similar width, so lines break at the same place)", roles: "Font roles", blocks: "blocks",
    scale: "Type scale (size/line height, weight, letter spacing — number of blocks):", radii: "Corner radii (number of elements)",
    inks: "Text colors (blocks)", fills: "Background colors (blocks)", bps: "Site breakpoints", anim: "## 2. Motion",
    usedBy: (n: number) => `Used by ${n} element(s)`, reveals: (n: number) => `Scroll reveals: ${n} elements change state when they enter the viewport`,
    blur: (n: number) => `, ${n} of them "blur → sharp + rise" (opacity 0→1, blur 10 px→0, translateY 10 px→0)`,
    videos: (n: number, a: number, b: number) => `Videos: ${n}, all looping and muted, started by script when visible (${a} to ${b} s long).`,
    trans: (n: number) => `Transition (${n} element(s))`, sections: "## 3. Sections, top to bottom",
    secHead: (i: number, y: number, y2: number, h: number, w: number) => `### S${i} — y ${y} → ${y2} (height ${h} px, width ${w} px)`,
    fn: "Role:", section: "Section", fond: "background", pad: "padding", pos: "position", boxes: "Containers and buttons (x, y, width × height; styling):",
    rayon: "radius", border: "border", shadow: "shadow", layers: "layer(s)", glass: "glass", marg: "padding", grid: "grid", gap: "gap", animation: "animation",
    transform: "transform", more: (n: number) => `… and ${n} more of the same kind`, gridLine: "columns",
    texts: "Text (role · position · font · lines · character BUDGET to keep the same line breaks):", aligned: "aligned",
    lines: "line(s)", chars: "chars", words: "words", seg: "distinct segments", segIn: "in", interl: "letter spacing",
    media: "Media (replace with new visuals, same size and same behavior):", ratio: "ratio", video: (d: number | null | undefined) => `${d} s looping muted video`,
    others: (n: number) => `… and ${n} more`, icons: (n: number, s: string) => `Icons: ${n} (sizes ${s})`, phone: (y: number, y2: number, h: number) => `Phone (390): y ${y} → ${y2} (height ${h} px).`,
    at: "at",
  },
};

export function hexc(c: string | null | undefined, lang: Lang = "fr"): string | null {
  if (!c) return null;
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c);
  if (!m) return c;
  const h = "#" + [m[1], m[2], m[3]].map((x) => Math.trunc(parseFloat(x)).toString(16).toUpperCase().padStart(2, "0")).join("");
  const a = Math.round(parseFloat(m[4] ?? "1") * 100);
  return m[4] === undefined || parseFloat(m[4]) === 1 ? h : lang === "fr" ? `${h} à ${a} %` : `${h} at ${a}%`;
}
const px = (v: string | null | undefined) => { const n = parseFloat(String(v ?? "").replace("px", "")); return Number.isFinite(n) ? n : null; };
/** Les valeurs et leur nombre, par ordre d'apparition (`byCount` : les plus fréquentes d'abord, à égalité dans l'ordre). */
function count<T>(xs: T[], key: (x: T) => string, byCount = true): [string, number][] {
  const m = new Map<string, number>();
  for (const x of xs) { const k = key(x); m.set(k, (m.get(k) ?? 0) + 1); }
  const e = [...m.entries()];
  return byCount ? e.sort((a, b) => b[1] - a[1]) : e;
}

/** La fiche de mesures, section par section, en français ou en anglais. `inv` : la fonction de chaque section (IA), facultative. */
export function specMarkdown(spec: KitSpec, inv: Inventory | null, lang: Lang = "fr"): string {
  const t = L[lang];
  const hx = (c: string | null | undefined) => hexc(c, lang);
  const colorsIn = (s: string | null | undefined) => (s ?? "").replace(/rgba?\([^)]*\)/g, (x) => hx(x) ?? x);
  const shadowShort = (s: string | undefined) => (s ? `${s.split(/,(?![^()]*\))/).length} ${t.layers} : `.replace(" : ", lang === "fr" ? " : " : ": ") + colorsIn(s.trim()).slice(0, 260) : null);
  const fontLine = (f: Font) => `${f.family} ${f.weight} · ${f.size}/${f.lineHeight}${f.letterSpacing ? ` · ${t.interl} ${f.letterSpacing}` : ""}${f.transform ? ` · ${f.transform}` : ""} · ${hx(f.color)}`;
  const colon = lang === "fr" ? " : " : ": ";
  const out: string[] = [];
  const w = (x: string) => out.push(x);
  const d = spec.views.desktop, m = spec.views.mobile;
  const taken = new Set<string>();
  const rows = (view: View, which: string, idx: number) => {
    const sec = view.sections[idx];
    const y0 = sec.box.y, y1 = sec.box.y + sec.box.h;
    const inside = (b: Box) => {
      const k = `${which}:${b.x}:${b.y}:${b.w}:${b.h}`;
      if (!(y0 <= b.y && b.y < y1) || taken.has(k)) return false;
      taken.add(k);
      return true;
    };
    return { sec, texts: view.texts.filter((x) => inside(x.box)), media: view.media.filter((x) => inside(x.box)), blocks: view.blocks.filter((b) => inside(b.box)) };
  };

  w(`# ${t.title} — ${spec.url}`);
  w("");
  w(t.taken(spec.capturedAt.slice(0, 10), d.pageHeight, m.pageHeight));
  w("");
  w(t.none);
  w("");
  if (inv?.produit) { w(`${t.product} ${pick(inv.produit, lang)}`); w(""); }
  w(t.base);
  w("");
  w(`- ${t.bg}${colon}${hx(d.body.bg)}. ${t.body}${colon}${fontLine(d.body.font)}.`);
  w(`- ${t.fonts}${colon}${d.fonts.join(", ")}.`);
  w(`- ${t.roles}${colon}` + count(d.texts, (x) => `${x.font.family} ${x.font.weight}`).slice(0, 6).map(([k, n]) => `${k} (${n} ${t.blocks})`).join(lang === "fr" ? " ; " : "; ") + ".");
  w(`- ${t.scale}`);
  const sizes = count(d.texts, (x) => [x.font.size, x.font.weight, x.font.lineHeight, x.font.letterSpacing ?? ""].join("|"), false)
    .sort((a, b) => (px(b[0].split("|")[0]) ?? 0) - (px(a[0].split("|")[0]) ?? 0));
  for (const [k, n] of sizes) { const [sz, wt, lh, ls] = k.split("|"); w(`  - ${sz}/${lh} · ${wt}${ls ? " · " + ls : ""} — ${n}`); }
  w(`- ${t.radii}${colon}` + count(d.blocks.filter((b) => b.radius), (b) => b.radius).slice(0, 8).map(([r, n]) => `${r} (${n})`).join(", ") + ".");
  w(`- ${t.inks}${colon}` + count(d.texts, (x) => hx(x.font.color) ?? "").slice(0, 8).map(([c, n]) => `${c} (${n})`).join(", ") + ".");
  w(`- ${t.fills}${colon}` + count(d.blocks.filter((b) => b.bg), (b) => hx(b.bg) ?? "").slice(0, 8).map(([c, n]) => `${c} (${n})`).join(", ") + ".");
  w(`- ${t.bps}${colon}` + d.breakpoints.join(lang === "fr" ? " ; " : "; ") + ".");
  w("");
  w(t.anim);
  w("");
  for (const k of d.keyframes) w(`- \`${k.css.slice(0, 400)}\``);
  const anims = count([...d.blocks.filter((b) => b.animation).map((b) => b.animation as string), ...d.media.filter((x) => x.animation).map((x) => x.animation as string)], (a) => a);
  for (const [a, n] of anims.slice(0, 10)) w(`- ${t.usedBy(n)}${colon}\`${a}\``);
  const rev = spec.scrollReveals ?? [];
  if (rev.length) {
    const blur = rev.filter((r) => (r.from.filter ?? "").includes("blur"));
    w(`- ${t.reveals(rev.length)}` + (blur.length ? t.blur(blur.length) : "") + ".");
  }
  const vids = d.media.filter((x) => x.kind === "video");
  if (vids.length) { const ds = vids.map((v) => v.duration ?? 0); w(`- ${t.videos(vids.length, Math.min(...ds), Math.max(...ds))}`); }
  for (const [tr, n] of count(d.blocks.filter((b) => b.transition), (b) => b.transition).slice(0, 6)) w(`- ${t.trans(n)}${colon}\`${tr}\``);
  w("");
  w(t.sections);
  w("");
  d.sections.forEach((_, i) => {
    const { sec, texts, media, blocks: bl } = rows(d, "d", i);
    const b = sec.box;
    const it = inv?.sections.find((x) => x.n === i + 1);
    w(t.secHead(i + 1, b.y, b.y + b.h, b.h, b.w) + (it ? ` — ${pick(it.nom, lang)}` : ""));
    w("");
    if (it) { w(`${t.fn} ${pick(it.fonction, lang)}`); w(""); }
    const deco: string[] = [];
    if (sec.bg) deco.push(`${t.fond} ${hx(sec.bg)}`);
    if (sec.bgImage) deco.push(`${t.fond} ${colorsIn(sec.bgImage).slice(0, 220)}`);
    if (sec.padding) deco.push(`${t.pad} ${sec.padding}`);
    if (sec.position) deco.push(`${t.pos} ${sec.position}`);
    if (deco.length) w(`- ${t.section}${colon}` + deco.join(" · "));
    const blocks = bl.filter((x) => x.box.h <= b.h * 1.5 + 40);
    const cards = blocks.filter((x) => (x.radius || x.shadow || x.bg || x.border || x.backdrop) && x.box.w >= 40).sort((p, q) => p.box.y - q.box.y || p.box.x - q.box.x);
    if (cards.length) {
      w(`- ${t.boxes}`);
      for (const c of cards.slice(0, 16)) {
        const bx = c.box;
        const parts = [`${c.tag} x ${bx.x} y ${bx.y} · ${bx.w} × ${bx.h}`];
        if (c.bg) parts.push(`${t.fond} ${hx(c.bg)}`);
        if (c.bgImage) parts.push(`${t.fond} ${colorsIn(c.bgImage).slice(0, 160)}`);
        if (c.radius) parts.push(`${t.rayon} ${c.radius}`);
        if (c.border) parts.push(`${t.border} ${colorsIn(c.border)}`);
        if (c.shadow) parts.push(`${t.shadow} ${shadowShort(c.shadow)}`);
        if (c.backdrop) parts.push(`${t.glass} ${c.backdrop}`);
        if (c.padding) parts.push(`${t.marg} ${c.padding}`);
        if (c.grid) parts.push(`${t.grid} ${c.grid.cols} · ${t.gap} ${c.grid.gap}`);
        if (c.flex) parts.push(`flex ${c.flex.dir} · ${t.gap} ${c.flex.gap}`);
        if (c.animation) parts.push(`${t.animation} ${c.animation}`);
        if (c.transform) parts.push(`${t.transform} ${c.transform}`);
        w("  - " + parts.join(" · "));
      }
      if (cards.length > 16) w(`  - ${t.more(cards.length - 16)}`);
    }
    for (const g of blocks.filter((x) => x.grid && !(x.radius || x.bg)).slice(0, 3)) w(`- ${t.grid[0].toUpperCase()}${t.grid.slice(1)} x ${g.box.x} y ${g.box.y} · ${g.box.w} × ${g.box.h}${colon}${t.gridLine} ${g.grid.cols} · ${t.gap} ${g.grid.gap}`);
    if (texts.length) {
      w(`- ${t.texts}`);
      for (const x of texts) {
        const bx = x.box;
        const acc = x.accents?.length
          ? ` · ${t.seg}${colon}` + x.accents.map((a) => `${a.chars} ${t.chars} ${t.segIn} ` + Object.entries(a).filter(([k]) => k !== "chars")
            .map(([k, v]) => `${k} ${k === "color" ? hx(String(v)) : k === "gradientText" ? colorsIn(String(v)).slice(0, 80) : v}`).join(", ")).join(lang === "fr" ? " ; " : "; ")
          : "";
        w(`  - ${x.role} <${x.tag}> x ${bx.x} y ${bx.y} · ${bx.w} × ${bx.h} · ${fontLine(x.font)} · ${t.aligned} ${x.font.align} · ${x.lines} ${t.lines} · ${x.chars} ${t.chars} (${x.words} ${t.words})${acc}`);
      }
    }
    if (media.length) {
      const big = media.filter((x) => !x.icon), icons = media.filter((x) => x.icon);
      if (big.length) {
        w(`- ${t.media}`);
        for (const x of big.slice(0, 14)) {
          const bx = x.box, extra: string[] = [];
          if (x.radius) extra.push(`${t.rayon} ${x.radius}`);
          if (x.fit) extra.push(x.fit);
          if (x.kind === "video") extra.push(t.video(x.duration));
          if (x.animation) extra.push(`${t.animation} ${x.animation}`);
          if (x.transform) extra.push(`${t.transform} ${x.transform}`);
          w(`  - ${x.kind} x ${bx.x} y ${bx.y} · ${bx.w} × ${bx.h} (${t.ratio} ${x.ratio})` + (extra.length ? " · " + extra.join(" · ") : ""));
        }
        if (big.length > 14) w(`  - ${t.others(big.length - 14)}`);
      }
      if (icons.length) w(`- ${t.icons(icons.length, [...new Set(icons.map((x) => `${x.box.w}×${x.box.h}`))].sort().slice(0, 8).join(", "))}`);
    }
    if (i < m.sections.length) {
      const r = rows(m, "m", i);
      const mb = r.sec.box;
      w(`- ${t.phone(mb.y, mb.y + mb.h, mb.h)}`);
      for (const x of r.texts) w(`  - ${x.role} <${x.tag}> x ${x.box.x} y ${x.box.y} · ${x.box.w} × ${x.box.h} · ${x.font.size}/${x.font.lineHeight} ${x.font.weight} · ${x.lines} ${t.lines} · ${x.chars} ${t.chars}`);
      const mc = r.blocks.filter((x) => x.box.h <= mb.h * 1.5 + 40).filter((x) => (x.radius || x.shadow || x.bg) && x.box.w >= 40).sort((p, q) => p.box.y - q.box.y || p.box.x - q.box.x);
      for (const c of mc.slice(0, 8)) w(`  - ${c.tag} x ${c.box.x} y ${c.box.y} · ${c.box.w} × ${c.box.h}` + (c.radius ? ` · ${t.rayon} ${c.radius}` : "") + (c.padding ? ` · ${t.marg} ${c.padding}` : ""));
      for (const x of r.media.filter((y) => !y.icon).slice(0, 6)) w(`  - ${x.kind} x ${x.box.x} y ${x.box.y} · ${x.box.w} × ${x.box.h}`);
    }
    w("");
  });
  return out.join("\n") + "\n";
}

/** Ce que l'IA reçoit pour décrire la fonction de chaque section : leur liste mesurée (ordinateur). */
export function sectionsForAi(spec: KitSpec): string {
  return spec.views.desktop.sections.map((s, i) => `S${i + 1} : y ${s.box.y} → ${s.box.y + s.box.h} (hauteur ${s.box.h} px)`).join("\n");
}
