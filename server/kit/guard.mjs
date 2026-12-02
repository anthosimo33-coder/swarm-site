// L'adresse d'un site à copier peut-elle être ouverte par le navigateur de capture ? Même règle que les images
// recopiées (convex/imageCopy.ts, audit S33) : https seulement, jamais une IP écrite en clair ni un nom local, et
// l'hôte doit résoudre vers des adresses publiques (sinon le navigateur du serveur irait lire le réseau interne).
import dns from 'node:dns/promises';
import { isIP } from 'node:net';

/** Adresse IP privée, locale, réservée ou de lien local (v4 et v6). */
export function privateIp(ip) {
  const v = isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
  }
  if (v === 6) {
    const s = ip.toLowerCase();
    if (s === '::' || s === '::1') return true;
    if (s.startsWith('::ffff:')) return privateIp(s.slice(7));
    return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(s);
  }
  return true; // illisible : refusé
}

/** L'hôte écrit dans l'adresse est-il acceptable (sans résolution DNS) ? */
export function plausibleUrl(url) {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
  const host = u.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  return !!host && !isIP(host) && host.includes('.') && !/(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain)$/.test(host);
}

/** L'adresse peut-elle être ouverte ? Résout l'hôte : toutes ses adresses doivent être publiques. */
export async function openable(url, lookup = (h) => dns.lookup(h, { all: true })) {
  if (!plausibleUrl(url)) return false;
  try {
    const addrs = await lookup(new URL(url).hostname);
    return addrs.length > 0 && addrs.every((a) => !privateIp(a.address));
  } catch {
    return false;
  }
}
