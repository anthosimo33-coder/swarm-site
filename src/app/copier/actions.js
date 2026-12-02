// « Copier le site » côté app : ce que le routeur (src/app/main.js) passe aux fiches sous `copier`.
//   kit(slug)        l'état du kit (convex/kits.ts:get), suivi en direct : préparation, prêt, erreur
//   request(slug)    le clic : lance la préparation si le kit manque ou a vieilli (le serveur décide)
//   copy(slug, app, { site, tool })  le prompt dans le presse-papiers, écrit dans la langue de l'app ; vrai si copié
//   download(slug, name)             le zip des fils de fer, enregistré sous un vrai nom de fichier ; vrai si lancé
// Le prompt et la fiche de mesures (≈ 40 Ko) ne sont chargés qu'avec un kit prêt, bien avant le clic : la copie reste
// dans le geste de l'abonné (le presse-papiers l'exige, Safari surtout).
let promptMod = null;
const loadPrompt = () => (promptMod ? Promise.resolve(promptMod) : import('./prompt.js').then((m) => (promptMod = m)));

/** Copie de secours quand l'API du presse-papiers refuse (ancien Safari, page sans focus) : sélection + commande. */
function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Un nom de fichier sûr à partir du nom de l'app (« Shortfy » → kopycat-shortfy-plans.zip). */
export function zipName(name) {
  const base = String(name || 'site').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'site';
  return `kopycat-${base}-plans.zip`;
}

export function createCopier({ client, api, watcher, lang }) {
  const entry = (slug) => {
    const e = watcher.watch(api.kits.get, `kit:${slug}`, { slug });
    if (e.value && e.value.status === 'ready' && !promptMod) loadPrompt().catch(() => {});
    return e;
  };
  function copy(slug, app, opts = {}) {
    const k = entry(slug).value;
    if (!k || k.status !== 'ready') return false;
    if (!promptMod) return loadPrompt().then(() => copy(slug, app, opts), () => false);
    const text = promptMod.buildPrompt(k, app, { ui: lang(), site: opts.site || lang(), tool: opts.tool || 'web' });
    // Appelé dans le clic : l'API du presse-papiers y est permise ; sinon, la copie de secours.
    try {
      return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    } catch {
      return fallbackCopy(text);
    }
  }
  return {
    entry,
    request: (slug) => client.mutation(api.kits.request, { slug }),
    copy,
    async download(slug, name) {
      const k = entry(slug).value;
      if (!k || !k.zip) return false;
      try {
        const r = await fetch(k.zip);
        if (!r.ok) return false;
        const url = URL.createObjectURL(await r.blob());
        const a = document.createElement('a');
        a.href = url;
        a.download = zipName(name);
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        return true;
      } catch {
        return false;
      }
    },
  };
}
