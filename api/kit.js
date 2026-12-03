// POST /api/kit : capture le kit « Copier le site » d'une adresse (convex/kitBuild.ts l'appelle, jamais le navigateur).
// Corps : { url, slug, nonce }. Aucun secret partagé : avant d'ouvrir le site, la fonction fait valider le jeton par
// Convex (POST /kit/verify, convex/kits.ts:claim) — une préparation en cours de cette app, cette adresse exactement, un
// jeton qui ne sert qu'une fois. L'adresse publique de Convex est celle du site (.env.production, VITE_CONVEX_URL).
// Réponse : { spec, shots: [{ name, b64 }], real: [{ name, b64 }] } — la mesure de la page, ses fils de fer en PNG (sans
// texte ni image d'origine) et la page telle qu'elle est en JPEG (pour l'IA qui nomme les sections ; jamais rangée).
// Le navigateur est Chromium pour serveur (@sparticuz/chromium), piloté par playwright-core. Durée (300 s) et
// fichiers inclus (Chromium, .env.production) : vercel.json, « functions ». Sans Fluid compute (vercel.json, « fluid »:
// false, 02/12) : une capture par machine. Avec Fluid, Vercel empilait les captures sur les mêmes machines ; à 8 en
// parallèle, autant de kits qu'à 4 (32 en 20 min), deux fois plus lents, et des refus « occupe ».
import { readFileSync } from 'node:fs';
import path from 'node:path';
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { captureKit } from '../server/kit/capture.mjs';
import { openable, plausibleUrl } from '../server/kit/guard.mjs';
import { cleanTmp, once, serial, withoutCore } from '../server/kit/instance.mjs';

/** Sous la limite de 4,5 Mo d'une réponse de fonction Vercel, avec de la marge. */
const MAX_BODY = 4_000_000;

// Plusieurs captures sur une même machine (server/kit/instance.mjs) : Chromium décompressé une fois, une capture à la
// fois. Une capture attend 150 s au plus son tour, sinon « occupe » (503), et tourne 140 s au plus (une capture prend
// ~60 s en prod) : 150 + 140 < 300 s, la limite de la fonction.
// Chromium lancé sans vidage mémoire : un Chromium qui tombe en écrivait de 300 Mo à 1,2 Go dans /tmp (02/12).
const chromiumPath = once(async () => withoutCore(await chromium.executablePath()));
const oneAtATime = serial(150_000, 140_000);
/** Place minimale dans /tmp pour lancer deux Chromium (profils, mémoire partagée écrite dans /tmp). */
const MIN_TMP_MB = 120;
/** Pas de cache disque : il remplissait /tmp d'une capture à l'autre. */
const CHROMIUM_ARGS = [...chromium.args, '--disk-cache-size=1', '--media-cache-size=1'];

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
    const executablePath = await chromiumPath();
    const launch = () => pw.launch({ args: CHROMIUM_ARGS, executablePath, headless: true });
    // Chaque requête de la page passe le même garde : pas de détour vers une IP en clair ou un nom local.
    const guard = async (route) => {
      const u = route.request().url();
      if (/^(data|blob|about):/.test(u) || plausibleUrl(u.replace(/^http:/, 'https:'))) return route.continue();
      return route.abort();
    };
    let t0 = Date.now();
    const { spec, shots, real } = await oneAtATime(async (waited) => {
      t0 = Date.now();
      // Une seule capture tourne sur cette machine : les restes de la précédente peuvent partir.
      const tmp = await cleanTmp();
      if (tmp.freeMb !== null && tmp.freeMb < MIN_TMP_MB) throw new Error(`disque : ${tmp.freeMb} Mo libres dans /tmp (${tmp.top.map(([n, mb]) => `${n} ${mb} Mo`).join(', ')})`);
      try {
        const r = await captureKit(launch, url, { onPage: (page) => page.route('**/*', guard) });
        Object.assign(r.spec, { waitMs: waited, tmpFreeMb: tmp.freeMb, tmpRemoved: tmp.removed });
        return r;
      } finally {
        await cleanTmp().catch(() => {});
      }
    });
    spec.tookMs = Date.now() - t0;
    const body = { spec, shots: shots.map((s) => ({ name: s.name, b64: s.png.toString('base64') })), real: real.map((r) => ({ name: r.name, b64: r.jpg.toString('base64') })) };
    // Une réponse de fonction Vercel s'arrête à 4,5 Mo : sur une page très lourde, la vue réelle (pour l'IA) saute d'abord.
    if (JSON.stringify(body).length > MAX_BODY) body.real = [];
    if (JSON.stringify(body).length > MAX_BODY) return res.status(502).json({ error: 'trop-lourd' });
    return res.status(200).json(body);
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 300);
    console.error(`[kit] ${url} : ${msg}`);
    if (msg === 'occupe') return res.status(503).json({ error: 'occupe' });
    return res.status(502).json({ error: /Timeout|timeout/.test(msg) ? 'delai' : 'capture', detail: msg });
  }
}
