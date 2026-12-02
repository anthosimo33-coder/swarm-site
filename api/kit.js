// POST /api/kit : capture le kit « Copier le site » d'une adresse (convex/kitBuild.ts l'appelle, jamais le navigateur).
// Corps : { url, slug, nonce }. Aucun secret partagé : avant d'ouvrir le site, la fonction fait valider le jeton par
// Convex (POST /kit/verify, convex/kits.ts:claim) — une préparation en cours de cette app, cette adresse exactement, un
// jeton qui ne sert qu'une fois. L'adresse publique de Convex est celle du site (.env.production, VITE_CONVEX_URL).
// Réponse : { spec, shots: [{ name, b64 }], real: [{ name, b64 }] } — la mesure de la page, ses fils de fer en PNG (sans
// texte ni image d'origine) et la page telle qu'elle est en JPEG (pour l'IA qui nomme les sections ; jamais rangée).
// Le navigateur est Chromium pour serveur (@sparticuz/chromium), piloté par playwright-core. Durée (300 s) et
// fichiers inclus (Chromium, .env.production) : vercel.json, « functions ».
import { readFileSync } from 'node:fs';
import path from 'node:path';
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { captureKit } from '../server/kit/capture.mjs';
import { openable, plausibleUrl } from '../server/kit/guard.mjs';

/** Sous la limite de 4,5 Mo d'une réponse de fonction Vercel, avec de la marge. */
const MAX_BODY = 4_000_000;

/** L'adresse HTTP de Convex (…convex.site), lue dans la configuration publique du site. */
export function convexSite(text) {
  const m = /^VITE_CONVEX_URL=(https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.convex\.cloud)\s*$/m.exec(text || '');
  return m ? m[1].replace(/\.convex\.cloud$/, '.convex.site') : null;
}

/** Convex a-t-il demandé cette capture ? */
async function allowed(site, body) {
  try {
    const r = await fetch(`${site}/kit/verify`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ slug: body.slug, nonce: body.nonce, url: body.url }), signal: AbortSignal.timeout(15_000) });
    return r.ok && (await r.json()).ok === true;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'methode' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const url = typeof b.url === 'string' ? b.url.trim() : '';
  if (typeof b.slug !== 'string' || typeof b.nonce !== 'string' || !url) return res.status(400).json({ error: 'corps' });
  let site = null;
  try { site = convexSite(readFileSync(path.join(process.cwd(), '.env.production'), 'utf8')); } catch { /* ci-dessous */ }
  if (!site) return res.status(500).json({ error: 'config' });
  if (!(await allowed(site, { ...b, url }))) return res.status(401).json({ error: 'jeton' });
  if (!(await openable(url))) return res.status(400).json({ error: 'adresse' });
  try {
    // Un navigateur par largeur (ordinateur et téléphone, en parallèle) : voir captureKit, processus unique.
    const executablePath = await chromium.executablePath();
    const launch = () => pw.launch({ args: chromium.args, executablePath, headless: true });
    // Chaque requête de la page passe le même garde : pas de détour vers une IP en clair ou un nom local.
    const guard = async (route) => {
      const u = route.request().url();
      if (/^(data|blob|about):/.test(u) || plausibleUrl(u.replace(/^http:/, 'https:'))) return route.continue();
      return route.abort();
    };
    const t0 = Date.now();
    const { spec, shots, real } = await captureKit(launch, url, { onPage: (page) => page.route('**/*', guard) });
    spec.tookMs = Date.now() - t0;
    const body = { spec, shots: shots.map((s) => ({ name: s.name, b64: s.png.toString('base64') })), real: real.map((r) => ({ name: r.name, b64: r.jpg.toString('base64') })) };
    // Une réponse de fonction Vercel s'arrête à 4,5 Mo : sur une page très lourde, la vue réelle (pour l'IA) saute d'abord.
    if (JSON.stringify(body).length > MAX_BODY) body.real = [];
    if (JSON.stringify(body).length > MAX_BODY) return res.status(502).json({ error: 'trop-lourd' });
    return res.status(200).json(body);
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 300);
    return res.status(502).json({ error: /Timeout|timeout/.test(msg) ? 'delai' : 'capture', detail: msg });
  }
}
