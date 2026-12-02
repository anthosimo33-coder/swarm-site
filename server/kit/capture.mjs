// Kit « Copier le site » : ce qu'un autre Claude reçoit pour refaire la page d'accueil d'une app au pixel, sous une
// autre marque. Le kit ne transporte QUE la géométrie : sections, blocs et mesures, échelle typographique, rayons,
// ombres, points de rupture et animations. Jamais les textes, les images, le logo ni le code du site d'origine :
// les textes deviennent des barres, les médias des boîtes hachurées (fils de fer), et la fiche de mesures ne donne
// d'un texte que sa police, son nombre de lignes et son nombre de caractères.
//
// Le même code tourne en local (Playwright et son Chromium) et sur Vercel (playwright-core + @sparticuz/chromium,
// api/kit.js). `measure`, `wireframe` et `settle` s'exécutent DANS la page : ils ne doivent rien capturer de ce module.

export const VIEWS = [
  { name: 'ordinateur', key: 'desktop', viewport: { width: 1440, height: 900 }, mobile: false, slice: 1600 },
  { name: 'telephone', key: 'mobile', viewport: { width: 390, height: 844 }, mobile: true, slice: 1400 },
];
/**
 * Version de la capture, rangée avec le kit (convex/kitMath.ts, CAPTURE_VERSION) : un kit fait par une capture plus
 * ancienne se refait au prochain clic. 2 (02/12/2026) : défilement instantané, l'en-tête fixe mesuré en haut.
 */
export const CAPTURE_VERSION = 2;

/** Une photo d'une tranche de page : 30 s (le défaut) ne suffisaient pas toujours sur Vercel (rendu logiciel), le 02/12. */
const SHOT_TIMEOUT_MS = 45_000;

/** Hauteur de page au-delà de laquelle on ne mesure plus (une page infinie ne doit pas tenir la fonction 5 minutes). */
export const MAX_HEIGHT = 16000;

async function settle(page, lap = () => {}) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // Défilement instantané. Avec `scroll-behavior: smooth` (shortfy.io), scrollTo anime ; dans Chromium pour serveur,
    // la page n'était pas revenue en haut quand on la mesurait : l'en-tête fixe tombait à y = 417 en prod le 02/12
    // (1245 en local avec les réglages du serveur), et l'IA le décrivait comme une bande au milieu de la page.
    for (const el of [document.documentElement, document.body]) el.style.setProperty('scroll-behavior', 'auto', 'important');
    const go = (y) => window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    const step = Math.round(window.innerHeight * 0.6);
    for (let y = 0, i = 0; i < 400 && y < document.documentElement.scrollHeight; i++, y += step) {
      go(y);
      await wait(120);
    }
    go(document.documentElement.scrollHeight);
    await wait(600);
    go(0);
    // Une page peut redéfiler d'elle-même (bibliothèque de défilement, ancre) : on insiste jusqu'en haut, 3 s au plus.
    for (let i = 0; i < 30 && (window.scrollY !== 0 || window.scrollX !== 0); i++) {
      await wait(100);
      go(0);
    }
    await wait(600);
  });
  lap('defilement');
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(800);
  lap('polices');
}

function measure() {
  const W = window.innerWidth;
  const r0 = (n) => Math.round(n);
  const px = (v) => (v && v !== 'normal' ? v : null);
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r0(r.left + scrollX), y: r0(r.top + scrollY), w: r0(r.width), h: r0(r.height) };
  };
  const deco = (el) => {
    const cs = getComputedStyle(el);
    const o = {};
    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') o.bg = cs.backgroundColor;
    if (cs.backgroundImage && cs.backgroundImage !== 'none') o.bgImage = /url\(/.test(cs.backgroundImage) ? 'image' : cs.backgroundImage.slice(0, 300);
    if (cs.borderRadius && cs.borderRadius !== '0px') o.radius = cs.borderRadius;
    if (cs.boxShadow && cs.boxShadow !== 'none') o.shadow = cs.boxShadow;
    const bw = cs.borderTopWidth;
    if (bw && bw !== '0px' && cs.borderTopStyle !== 'none') o.border = `${bw} ${cs.borderTopStyle} ${cs.borderTopColor}`;
    if (cs.backdropFilter && cs.backdropFilter !== 'none') o.backdrop = cs.backdropFilter;
    const pad = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft];
    if (pad.some((p) => p !== '0px')) o.padding = pad.join(' ');
    if (cs.display.includes('grid')) o.grid = { cols: cs.gridTemplateColumns, gap: cs.gap };
    if (cs.display.includes('flex')) o.flex = { dir: cs.flexDirection, gap: cs.gap, align: cs.alignItems, justify: cs.justifyContent };
    if (cs.position === 'fixed' || cs.position === 'sticky') o.position = cs.position;
    if (cs.animationName && cs.animationName !== 'none') o.animation = `${cs.animationName} ${cs.animationDuration} ${cs.animationTimingFunction} ${cs.animationIterationCount} ${cs.animationDirection}`;
    if (cs.transitionDuration && cs.transitionDuration !== '0s') o.transition = `${cs.transitionProperty} ${cs.transitionDuration} ${cs.transitionTimingFunction}`;
    if (cs.transform && cs.transform !== 'none') o.transform = cs.transform;
    if (cs.overflow !== 'visible') o.overflow = cs.overflow;
    return o;
  };
  const font = (el) => {
    const cs = getComputedStyle(el);
    return {
      family: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
      size: cs.fontSize, weight: cs.fontWeight, lineHeight: cs.lineHeight, letterSpacing: px(cs.letterSpacing),
      color: cs.color, align: cs.textAlign, transform: cs.textTransform !== 'none' ? cs.textTransform : null,
      gradientText: cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || cs.backgroundClip === 'text' ? cs.backgroundImage.slice(0, 200) : null,
    };
  };

  // Textes : chaque bloc de texte feuille, sans son contenu (rôle, police, lignes, budget de caractères).
  const texts = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const t = n.textContent.replace(/\s+/g, ' ').trim();
    if (!t) continue;
    let el = n.parentElement;
    if (!el || !visible(el) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
    // Remonte au bloc qui porte le texte (paragraphe, titre, bouton, lien, li, label).
    // Les titres animés mot par mot sont faits de <span> en inline-block : on remonte au bloc porteur
    // (titre, paragraphe, lien, bouton, élément de liste), sans dépasser un lien ou un bouton.
    let blk = el;
    const STOP = /^(A|BUTTON|LABEL|H[1-6]|P|LI|SUMMARY|FIGCAPTION|BLOCKQUOTE|TD|TH|DT|DD)$/;
    while (blk.parentElement && blk.parentElement !== document.body && !STOP.test(blk.tagName) && /^inline/.test(getComputedStyle(blk).display)) blk = blk.parentElement;
    if (seen.has(blk)) { continue; }
    seen.add(blk);
    const full = blk.innerText ? blk.innerText.replace(/\s+/g, ' ').trim() : t;
    const range = document.createRange();
    range.selectNodeContents(blk);
    // Lignes réelles : les rectangles de texte regroupés par ligne (écart vertical > moitié de la taille de police).
    const fsz = parseFloat(getComputedStyle(blk).fontSize) || 16;
    const tops = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).map((r) => r.top + r.height / 2).sort((a, b) => a - b);
    let lines = 0, last = -1e9;
    for (const t of tops) { if (t - last > fsz * 0.5) { lines++; last = t; } }
    const f = font(blk);
    // Segments en style différent dans le bloc (mot en couleur d'accent, gras…).
    const spans = [...blk.querySelectorAll('*')].filter((c) => visible(c) && c.innerText && c.innerText.trim()).map((c) => {
      const g = font(c);
      const diff = {};
      for (const k of ['family', 'weight', 'color', 'gradientText']) if (g[k] !== f[k] && g[k]) diff[k] = g[k];
      return Object.keys(diff).length ? { chars: c.innerText.trim().length, ...diff } : null;
    }).filter(Boolean).slice(0, 4);
    texts.push({ tag: blk.tagName.toLowerCase(), role: blk.closest('button,a[href]') ? (blk.closest('button') ? 'button' : 'link') : /^H[1-6]$/.test(blk.tagName) ? blk.tagName.toLowerCase() : 'text',
      box: box(blk), chars: full.length, words: full.split(' ').length, lines, font: f, accents: spans.length ? spans : undefined });
  }

  // Médias : images, vidéos, svg, canvas, iframes (dimensions, rayon, ajustement, boucle/lecture auto).
  const media = [...document.querySelectorAll('img,video,svg,canvas,iframe,picture')].filter((el) => visible(el) && !el.closest('svg svg')).map((el) => {
    const b = box(el);
    if (b.w < 8 || b.h < 8) return null;
    const cs = getComputedStyle(el);
    const o = { kind: el.tagName.toLowerCase(), box: b, ratio: +(b.w / b.h).toFixed(3) };
    if (cs.borderRadius !== '0px') o.radius = cs.borderRadius;
    if (cs.objectFit && cs.objectFit !== 'fill') o.fit = cs.objectFit;
    if (cs.boxShadow !== 'none') o.shadow = cs.boxShadow;
    if (el.tagName === 'VIDEO') Object.assign(o, { autoplay: el.autoplay, loop: el.loop, muted: el.muted, duration: isFinite(el.duration) ? +el.duration.toFixed(1) : null });
    if (el.tagName === 'svg' && b.w <= 48) o.icon = true;
    if (cs.animationName !== 'none') o.animation = `${cs.animationName} ${cs.animationDuration} ${cs.animationIterationCount}`;
    if (cs.transform !== 'none') o.transform = cs.transform;
    return o;
  }).filter(Boolean);

  // Blocs de mise en page : tout élément décoré (fond, bordure, ombre, rayon) ou grille/flex de plus de 40 px.
  const blocks = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el) || /^(SCRIPT|STYLE|SVG|PATH|IMG|VIDEO|SOURCE|BR)$/i.test(el.tagName) || el.closest('svg')) continue;
    const b = box(el);
    if (b.w < 40 || b.h < 24) continue;
    const d = deco(el);
    const decorated = d.bg || d.bgImage || d.radius || d.shadow || d.border || d.backdrop || d.animation || d.position;
    const layout = (d.grid || (d.flex && d.flex.gap !== 'normal')) && b.w > 120;
    if (!decorated && !layout) continue;
    blocks.push({ tag: el.tagName.toLowerCase(), box: b, ...d, depth: (() => { let k = 0, p = el; while ((p = p.parentElement)) k++; return k; })() });
  }

  // Sections : enfants de premier niveau qui occupent la page (on descend tant qu'il n'y a qu'un enfant).
  let root = document.body;
  while (root.children.length === 1 || [...root.children].filter(visible).length === 1) root = [...root.children].find(visible) || root.children[0];
  // Un bloc qui couvre plus de la moitié de la page et en contient au moins 3 est une enveloppe, pas une section :
  // on le remplace par ses enfants (un site qui met toute sa page dans un <main> ou un <div> unique).
  const pageH = document.documentElement.scrollHeight;
  let els = [...root.children].filter(visible);
  for (let pass = 0; pass < 6; pass++) {
    const i = els.findIndex((el) => el.getBoundingClientRect().height > pageH * 0.5 && [...el.children].filter((c) => visible(c) && c.getBoundingClientRect().height > 40).length >= 3);
    if (i < 0) break;
    els = [...els.slice(0, i), ...[...els[i].children].filter(visible), ...els.slice(i + 1)];
  }
  const sections = els.map((el) => ({ tag: el.tagName.toLowerCase(), id: el.id || null, box: box(el), ...deco(el) })).filter((s) => s.box.h > 20);

  // Animations : @keyframes (contenu complet), éléments animés, apparitions au défilement (classes posées par le JS).
  const keyframes = [];
  const media_q = new Set();
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    const visit = (list) => {
      for (const r of list) {
        if (r.type === CSSRule.KEYFRAMES_RULE) keyframes.push({ name: r.name, css: r.cssText.replace(/\s+/g, ' ').slice(0, 1200) });
        else if (r.type === CSSRule.MEDIA_RULE) { media_q.add(r.conditionText); visit(r.cssRules); }
        else if (r.cssRules) visit(r.cssRules);
      }
    };
    visit(rules);
  }
  const fonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/["']/g, '')} ${f.weight} ${f.style}`);
  const rootVars = {};
  const rcs = getComputedStyle(document.documentElement);
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules) if (r.selectorText === ':root' && r.style) for (const p of r.style) if (p.startsWith('--')) rootVars[p] = rcs.getPropertyValue(p).trim();
  }
  return {
    viewport: { w: W, h: innerHeight }, pageHeight: document.documentElement.scrollHeight,
    body: { bg: getComputedStyle(document.body).backgroundColor, bgImage: getComputedStyle(document.body).backgroundImage.slice(0, 300), font: font(document.body) },
    fonts: [...new Set(fonts)], rootVars, breakpoints: [...media_q], keyframes,
    sections, blocks, texts, media,
  };
}

function wireframe() {
  // 1) on fige tout (animations, défilés) AVANT de mesurer, et on interdit le débordement horizontal.
  const style = document.createElement('style');
  style.textContent = `*{animation-play-state:paused!important;transition:none!important}
  html,body{overflow-x:hidden!important}`;
  document.head.appendChild(style);
  const W = document.documentElement.clientWidth;
  const H = document.documentElement.scrollHeight;
  const layer = document.createElement('div');
  layer.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none;z-index:2147483647`;
  const boxes = [];
  // Zone visible d'un élément : intersection des parents qui coupent ce qui dépasse (overflow ≠ visible).
  const clipCache = new Map();
  const clipOf = (el) => {
    if (!el || el === document.documentElement || el === document.body) return [0, 0, W, H];
    if (clipCache.has(el)) return clipCache.get(el);
    const p = clipOf(el.parentElement);
    const cs = getComputedStyle(el);
    let c = p;
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || cs.clipPath !== 'none') {
      const r = el.getBoundingClientRect();
      const q = [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY];
      c = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])];
    }
    clipCache.set(el, c);
    return c;
  };
  const add = (el, x, y, w, h, css, label) => {
    // Coupé par les parents et par la fenêtre : un texte replié (FAQ) ou une image rognée ne dépasse pas.
    const c = clipOf(el.parentElement);
    const x0 = Math.max(0, x, c[0]), x1 = Math.min(W, x + w, c[2]);
    const y0 = Math.max(y, c[1]), y1 = Math.min(y + h, c[3]);
    if (x1 - x0 < 2 || y1 - y0 < 2) return;
    boxes.push([Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0), css, label]);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const fs = parseFloat(cs.fontSize);
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 2) continue;
      const h = Math.max(3, Math.round(fs * 0.62));
      const bold = +cs.fontWeight >= 600;
      add(el, Math.round(r.left + scrollX), Math.round(r.top + scrollY + (r.height - h) / 2), Math.round(r.width), h, `background:${bold ? '#2E2E2E' : '#8E8E8E'};border-radius:${Math.round(h / 2)}px`);
    }
  }
  const hatch = 'repeating-linear-gradient(45deg,#D9D9D9 0 10px,#CFCFCF 10px 20px)';
  for (const el of document.querySelectorAll('img,video,canvas,iframe')) {
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const k = el.tagName === 'VIDEO' ? 'VIDÉO' : el.tagName === 'IMG' ? 'IMAGE' : el.tagName;
    add(el, Math.round(r.left + scrollX), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height),
      `background:${hatch};border-radius:${cs.borderRadius};outline:1px solid #B5B5B5;outline-offset:-1px`,
      r.width > 70 && r.height > 24 ? `${k} ${Math.round(r.width)}×${Math.round(r.height)}` : '');
  }
  // Images posées en fond (vignettes, affiches) : hachurées aussi.
  for (const el of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (/url\(/.test(cs.backgroundImage) && !/gradient/.test(cs.backgroundImage.split('url(')[0] || '')) el.style.setProperty('background-image', hatch, 'important');
  }
  const style2 = document.createElement('style');
  style2.textContent = `html{filter:grayscale(1)!important}
  *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}
  img,video,canvas,iframe,picture{visibility:hidden!important}`;
  document.head.appendChild(style2);
  for (const [x, y, w, h, css, label] of boxes) {
    const d = document.createElement('div');
    d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}`;
    if (label) { d.textContent = label; d.style.cssText += ';font:600 11px/1 ui-monospace,Menlo,monospace;color:#3A3A3A!important;-webkit-text-fill-color:#3A3A3A;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap'; }
    layer.appendChild(d);
  }
  document.body.appendChild(layer);
  document.body.style.position = document.body.style.position || 'relative';
}

/**
 * Capture le kit d'une adresse. `launch` : une fonction qui lance un navigateur Playwright (un par largeur, lancés en
 * parallèle et fermés à la fin), ou un navigateur déjà lancé (une page à la fois, en local).
 * Pourquoi un navigateur par largeur : Chromium pour serveur (@sparticuz/chromium) tourne en processus unique
 * (--single-process, obligatoire), où fermer un contexte tue le navigateur ; un second contexte se figeait alors
 * jusqu'à la coupure de la fonction (prod, 02/12/2026 : 290 s sans réponse).
 * Rend { spec, shots: [{ name, png }], real: [{ name, jpg }] } : la mesure des deux largeurs, les fils de fer découpés en
 * tranches, et (ordinateur seulement) la page telle qu'elle est, en JPEG : elle ne sert qu'à l'IA qui nomme la fonction
 * de chaque section (convex/kits.ts) ; elle n'est ni rangée ni donnée à l'abonné.
 */
export async function captureKit(launch, url, { timeoutMs = 45000, onPage = null } = {}) {
  const spec = { url, version: CAPTURE_VERSION, capturedAt: new Date().toISOString(), views: {}, scrollReveals: [] };
  // Durée de chaque étape, par largeur (ms) : la capture prenait 67 s en prod le 02/12 contre 16 s en local.
  spec.timings = {};
  const one = async (v) => {
    const own = typeof launch === 'function';
    const timings = (spec.timings[v.key] = {});
    let t = Date.now();
    const lap = (k) => { const now = Date.now(); timings[k] = now - t; t = now; };
    const browser = own ? await launch() : launch;
    lap('navigateur');
    const shots = [];
    const real = [];
    let ctx = null;
    try {
      ctx = await browser.newContext({ viewport: v.viewport, deviceScaleFactor: 1, isMobile: v.mobile, hasTouch: v.mobile, locale: 'en-US' });
      const page = await ctx.newPage();
      if (onPage) await onPage(page);
      await page.goto(url, { waitUntil: 'load', timeout: timeoutMs });
      lap('chargement');
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      lap('reseau');
      // État de chaque élément avant le défilement : ce qui change en entrant dans la fenêtre = une apparition.
      const before = v.key === 'desktop' ? await page.evaluate(snapshotBefore) : null;
      await settle(page, lap);
      spec.views[v.key] = await page.evaluate(measure);
      if (before) spec.scrollReveals = await page.evaluate(revealsSince, before);
      lap('mesure');
      const height = Math.min(spec.views[v.key].pageHeight, MAX_HEIGHT);
      if (v.key === 'desktop') {
        for (let y = 0, i = 0; y < height; y += v.slice, i++) {
          const jpg = await page.screenshot({ type: 'jpeg', quality: 55, fullPage: true, animations: 'disabled', timeout: SHOT_TIMEOUT_MS, clip: { x: 0, y, width: v.viewport.width, height: Math.min(v.slice, height - y) } });
          real.push({ name: `page-${i + 1}.jpg`, jpg });
        }
        lap('vue_reelle');
      }
      await page.evaluate(wireframe);
      await page.waitForTimeout(300);
      lap('fil_de_fer');
      const n = Math.ceil(height / v.slice);
      for (let i = 0; i < n; i++) {
        const y = i * v.slice;
        const h = Math.min(v.slice, height - y);
        const png = await page.screenshot({ fullPage: true, animations: 'disabled', timeout: SHOT_TIMEOUT_MS, clip: { x: 0, y, width: v.viewport.width, height: h } });
        shots.push({ name: `fil-de-fer-${v.name}-${i + 1}-sur-${n}-y${y}-${y + h}.png`, png });
      }
      lap('captures');
      return { shots, real };
    } finally {
      // Avec un navigateur à soi, on le ferme sans fermer le contexte d'abord (en processus unique, c'est ce qui le tue).
      if (own) await browser.close().catch(() => {});
      else if (ctx) await ctx.close().catch(() => {});
    }
  };
  // Un navigateur par largeur : en parallèle. Un navigateur partagé : l'une après l'autre.
  const parts = typeof launch === 'function' ? await Promise.all(VIEWS.map(one)) : await VIEWS.reduce(async (acc, v) => [...(await acc), await one(v)], Promise.resolve([]));
  return { spec, shots: parts.flatMap((p) => p.shots), real: parts.flatMap((p) => p.real) };
}

function snapshotBefore() {
  return [...document.querySelectorAll('body *')].map((el, i) => {
    el.dataset.kpI = i;
    const cs = getComputedStyle(el);
    return [i, el.className && el.className.baseVal === undefined ? String(el.className) : '', cs.opacity, cs.transform, cs.filter];
  });
}

function revealsSince(before) {
  const map = new Map(before.map((b) => [b[0], b]));
  const out = [];
  for (const el of document.querySelectorAll('[data-kp-i]')) {
    const b = map.get(+el.dataset.kpI);
    if (!b) continue;
    const cs = getComputedStyle(el);
    const cls = el.className && el.className.baseVal === undefined ? String(el.className) : '';
    if (b[2] === cs.opacity && b[3] === cs.transform && b[4] === cs.filter && b[1] === cls) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 40 || r.height <= 20) continue;
    out.push({ tag: el.tagName.toLowerCase(), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height),
      from: { opacity: b[2], transform: b[3], filter: b[4] }, to: { opacity: cs.opacity, transform: cs.transform, filter: cs.filter },
      classAdded: cls.split(' ').filter((c) => c && !b[1].split(' ').includes(c)) });
  }
  return out.slice(0, 80);
}
