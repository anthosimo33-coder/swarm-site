// POST /api/kit : capture le kit « Copier le site » d'une adresse (convex/kits.ts l'appelle, jamais le navigateur).
// Corps : { "url": "https://…" } ; en-tête x-kit-key = KIT_SECRET (le même secret côté Convex et côté Vercel).
// Réponse : { spec, shots: [{ name, b64 }], real: [{ name, b64 }] } — la mesure de la page, ses fils de fer en PNG (sans
// texte ni image d'origine) et la page telle qu'elle est en JPEG (pour l'IA qui nomme les sections ; jamais rangée).
// Le navigateur est Chromium pour serveur (@sparticuz/chromium), piloté par playwright-core. Durée (300 s) et
// fichiers de Chromium inclus : vercel.json, « functions ».
import { timingSafeEqual } from 'node:crypto';
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { captureKit } from '../server/kit/capture.mjs';
import { openable, plausibleUrl } from '../server/kit/guard.mjs';

/** Sous la limite de 4,5 Mo d'une réponse de fonction Vercel, avec de la marge. */
const MAX_BODY = 4_000_000;

const sameSecret = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'methode' });
  if (!process.env.KIT_SECRET || !sameSecret(req.headers['x-kit-key'], process.env.KIT_SECRET)) return res.status(401).json({ error: 'cle' });
  const url = req.body && typeof req.body.url === 'string' ? req.body.url.trim() : '';
  if (!(await openable(url))) return res.status(400).json({ error: 'adresse' });
  let browser = null;
  try {
    browser = await pw.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
    // Chaque requête de la page passe le même garde : pas de détour vers une IP en clair ou un nom local.
    const guard = async (route) => {
      const u = route.request().url();
      if (/^(data|blob|about):/.test(u) || plausibleUrl(u.replace(/^http:/, 'https:'))) return route.continue();
      return route.abort();
    };
    const t0 = Date.now();
    const { spec, shots, real } = await captureKit(browser, url, { onPage: (page) => page.route('**/*', guard) });
    spec.tookMs = Date.now() - t0;
    const body = { spec, shots: shots.map((s) => ({ name: s.name, b64: s.png.toString('base64') })), real: real.map((r) => ({ name: r.name, b64: r.jpg.toString('base64') })) };
    // Une réponse de fonction Vercel s'arrête à 4,5 Mo : sur une page très lourde, la vue réelle (pour l'IA) saute d'abord.
    if (JSON.stringify(body).length > MAX_BODY) body.real = [];
    if (JSON.stringify(body).length > MAX_BODY) return res.status(502).json({ error: 'trop-lourd' });
    return res.status(200).json(body);
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 300);
    return res.status(502).json({ error: /Timeout|timeout/.test(msg) ? 'delai' : 'capture', detail: msg });
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
