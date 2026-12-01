// Généré par scripts/dc2preact.py depuis design/app/DossiersB.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $loc, $lang, $num } from '../../runtime.js';
import Palette from './Palette.js';

export default class Dossier extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)

  renderVals() {
    const b = this.baseVals();
    return Object.assign({}, b, this.shellVals(), this.extraVals(b));
  }
  shellVals() {
    const st = this.state || {};
    const u = this.props.user;
    const me = u ? { prenom: u.prenom || null, email: u.email || '', initiale: (Array.from(String(u.initiale || u.prenom || u.email || '?'))[0] || '?').toUpperCase() }
                 : { prenom: 'Anthony', email: 'anthony@exemple.fr', initiale: 'A' };
    const I = {"accueil": "M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z", "apps": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "formats": "M4 5h16v14H4zM10 9l5 3-5 3z", "createurs": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6", "alertes": "M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0", "dossiers": "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"};
    const sb = [["accueil", $T("Accueil", "Home"), "/app"], ["apps", $T("Apps", "Apps"), "/app/apps"], ["formats", $T("Formats", "Formats"), "/app/formats"], ["createurs", $T("Créateurs", "Creators"), "/app/createurs"], ["alertes", $T("Alertes", "Alerts"), "/app/alertes"], ["dossiers", $T("Dossiers", "Folders"), "/app/dossiers"]].map((x) => ({ d: I[x[0]], label: x[1], href: x[2], cur: x[0] === 'dossiers' ? 'page' : 'false' }));
    return {
      sb, me, getFn: this.props && this.props.get,
      pal: !!st.pal, openPal: () => { if (!(this.state || {}).pal) this.setState({ pal: true }); }, closePal: () => this.setState({ pal: false })
    };
  }
  // Les dossiers : sur le site, saved('folders') de la personne ; sur le canevas, l'exemple dans l'état local.
  live() { const P = this.props || {}; return typeof P.saved === 'function' && typeof P.save === 'function'; }
  folders() { return this.live() ? this.props.saved('folders') : ((this.state || {}).local || this.example()); }
  // Réécrit la valeur entière, à partir de la dernière connue ; rien tant qu'elle n'est pas arrivée.
  change(fn) {
    const cur = this.folders();
    if (cur === undefined) return;
    const next = fn(Array.isArray(cur) ? cur : []);
    if (this.live()) this.props.save('folders', next); else this.setState({ local: next });
  }
  extraVals(b) {
    const st = this.state || {};
    const P = this.props || {};
    const live = this.live();
    const raw = this.folders();
    const loading = raw === undefined;
    const all = Array.isArray(raw) ? raw : [];
    // Le dossier de l'adresse (/app/dossiers/<id>) ; sur le canevas, ?d=<id> ou le premier de l'exemple.
    let id = P.params && P.params.id;
    if (!id && !live && typeof location !== 'undefined') id = new URLSearchParams(location.search).get('d');
    if (!id && !live && all[0]) id = all[0].id;
    const folder = all.filter((f) => f.id === id)[0] || null;
    const DAY = 86400000;
    // « modifié aujourd’hui / hier / le 12/11 », « créé … » : des phrases entières (l'anglais dit « updated on 11/12 »).
    const days = (ms) => { const d = new Date(ms), z = new Date();
      return Math.round((new Date(z.getFullYear(), z.getMonth(), z.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / DAY); };
    const dd = (ms) => new Date(ms).toLocaleDateString($loc(), { day: '2-digit', month: '2-digit' });
    const edited = (ms) => { const n = days(ms); return n <= 0 ? $T('modifié aujourd’hui', "updated today") : n === 1 ? $T('modifié hier', "updated yesterday") : $T('modifié le {d}', "updated on {d}", { d: dd(ms) }); };
    const made = (ms) => { const n = days(ms); return n <= 0 ? $T('créé aujourd’hui', "created today") : n === 1 ? $T('créé hier', "created yesterday") : $T('créé le {d}', "created on {d}", { d: dd(ms) }); };
    const last = (f) => Math.max(f.createdAt || 0, ...(f.items || []).map((x) => x.at || 0));
    const side = all.slice().sort((x, y) => last(y) - last(x)).map((f) => {
      const on = f.id === id;
      const src = ((f.items || []).filter((x) => x.cover)[0] || {}).cover || '';
      return { name: f.name, count: (f.items || []).length, src, nosrc: !src, href: '/app/dossiers/' + f.id, cur: on ? 'page' : 'false',
        bg: on ? 'var(--accent-soft)' : 'transparent', edge: on ? 'var(--accent-edge)' : 'transparent', ink: on ? 'var(--ink)' : 'var(--ink-soft)' };
    });
    const out = { side, gone: !loading && !folder && !st.deleted, has: !!folder };
    if (!folder) return Object.assign(out, { apps: [], fmts: [], crs: [], vids: [], tabs: [] });

    // Ce que l'on sait de chaque élément : les listes du Radar (apps, formats), sinon sa fiche, sinon ce qui a été gardé.
    const G = (k) => (live && typeof P.get === 'function' ? P.get(k) : undefined);
    const byKey = (doc, list, key) => { const m = {}; ((doc && doc[list]) || []).forEach((x) => { m[x[key]] = x; }); return m; };
    const A = byKey(G('apps'), 'apps', 'slug');
    const F = byKey(G('formats'), 'formats', 'id');
    let budget = 60; // une fiche lue par créateur ou vidéo, pas plus de 60
    const one = (k) => (budget-- > 0 ? G(k) : undefined);
    const EX = live ? {} : b.exd;
    const MKN = (c) => ({ FR: $T('France', "France"), US: $T('États-Unis', "United States"), MX: $T('Mexique', "Mexico"), ES: $T('Espagne', "Spain"), BR: $T('Brésil', "Brazil"), DE: $T('Allemagne', "Germany"), SA: $T('Arabie saoudite', "Saudi Arabia"), RU: $T('Russie', "Russia") })[c] || (c && /^[A-Z]{2}$/.test(c) && typeof Intl !== 'undefined' && Intl.DisplayNames ? (new Intl.DisplayNames([$lang()], { type: 'region' }).of(c) || c) : '');
    const MKW = (t) => new Proxy(t, { get: (o, c) => o[c] || MKN(String(c)) }); // un nom pour chaque pays, pas de « autres langues »
    const M = MKW({ FR: $T('France', "France"), US: $T('États-Unis', "United States"), MX: $T('Mexique', "Mexico"), ES: $T('Espagne', "Spain"), BR: $T('Brésil', "Brazil") });
    const nf = (n) => this.num((n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + '\u202fM' : n >= 1e3 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n))));
    const xf = (x) => this.num((x >= 10 ? Math.round(x).toLocaleString($loc()) : x.toFixed(1).replace(/\.0$/, '').replace('.', ',')) + '×');
    const day = (ms) => new Date(ms).toLocaleDateString($loc(), { day: '2-digit', month: '2-digit' });
    const items = folder.items || [];
    const drop = (it) => this.change((fs) => fs.map((f) => (f.id !== folder.id ? f : Object.assign({}, f, { items: (f.items || []).filter((x) => !(x.kind === it.kind && x.id === it.id)) }))));
    const base = (it, href) => ({ href: href + it.id, remove: () => drop(it), rmLabel: $T('Retirer {x} du dossier', "Remove {x} from folder", { x: it.label }) });
    const apps = items.filter((x) => x.kind === 'app').map((it) => {
      const a = A[it.id], ex = EX['app:' + it.id] || {};
      const logo = (a && a.icon) || it.cover || '';
      return Object.assign(base(it, '/app/apps/'), { n: a ? a.name : it.label, niche: this.trd(a ? a.niche : (ex.niche || '')), logo: logo || false, nologo: !logo, blank: logo ? '' : 'sw-app-blank',
        v: a ? nf(a.views30) : (ex.v || '—'),
        covs: (a ? (a.top || []).map((t) => t.cover) : (ex.covs || [])).filter(Boolean).slice(0, 3).map((src) => ({ src })) });
    });
    const fmts = items.filter((x) => x.kind === 'format').map((it) => {
      const f = F[it.id] || one('format:' + it.id), ex = EX['format:' + it.id] || {};
      const cov = (f ? (f.members || []).map((m) => m.cover) : (ex.cov || [it.cover])).filter(Boolean).slice(0, 3).map((src) => ({ src }));
      return Object.assign(base(it, '/app/formats/'), { quote: f ? (f.kind === 'hook' ? $T('« {x} »', "“{x}”", { x: f.label }) : f.label) : it.label,
        meta: f ? (f.kind === 'hook' ? $T('Accroche', "Hook") : $T('Son', "Sound")) + ' · ' + $T('{n} comptes', "{n} accounts", { n: f.accounts }) : (ex.meta || $T('Format', "Format")), med: f && f.medX ? xf(f.medX) : (ex.med || ''), cov, hasCov: cov.length > 0 });
    });
    const crs = items.filter((x) => x.kind === 'creator').map((it) => {
      const c = one('creator:' + it.id), ex = EX['creator:' + it.id] || {};
      return Object.assign(base(it, '/app/createurs/'), { h: c ? '@' + c.handle : it.label, av: ex.av || '', noav: !ex.av,
        s: c ? [typeof c.fans === 'number' ? $P('{n} abonné', '{n} abonnés', "{n} follower", "{n} followers", c.fans, { n: nf(c.fans) }) : '', c.app ? c.app.name : '', M[c.market] || ''].filter(Boolean).join(' · ') : (ex.s || ''),
        big: c && c.median ? nf(c.median) : (ex.big || ''), bigLabel: $T('vues d’habitude', "usual views") });
    });
    const vids = items.filter((x) => x.kind === 'video').map((it) => {
      const d = one('video:' + it.id), ex = EX['video:' + it.id] || {};
      return Object.assign(base(it, '/app/videos/'), { h: d ? '@' + d.handle : it.label, src: (d && d.cover) || it.cover || '',
        s: d ? [d.app ? d.app.name : '', d.publishedAt ? day(d.publishedAt) : ''].filter(Boolean).join(' · ') : (ex.s || ''),
        v: d ? nf(d.views) : (ex.v || ''), x: d && typeof d.x === 'number' ? xf(d.x) : (ex.x || '') });
    });
    const N = { Apps: apps.length, Formats: fmts.length, 'Créateurs': crs.length, 'Vidéos': vids.length };
    // Les onglets : la clé (française) reste dans l'état, le libellé suit la langue.
    const TABL = { Tout: $T('Tout', "All"), Apps: $T('Apps', "Apps"), Formats: $T('Formats', "Formats"), 'Créateurs': $T('Créateurs', "Creators"), 'Vidéos': $T('Vidéos', "Videos") };
    const kinds = Object.keys(N).filter((k) => N[k] > 0);
    const tab = N[st.tab] ? st.tab : 'Tout';
    const see = (k) => N[k] > 0 && (tab === 'Tout' || tab === k);
    const editing = !!st.editing, confirming = !!st.confirm;
    const draft = st.draft === undefined ? folder.name : st.draft;
    const commitEdit = () => { const name = draft.trim(); if (!name) return; this.change((fs) => fs.map((f) => (f.id === folder.id ? Object.assign({}, f, { name }) : f))); this.setState({ editing: false, draft: undefined }); };
    return Object.assign(out, {
      name: folder.name, meta: [$T('Dossier', "Folder"), $P('{n} élément', '{n} éléments', "{n} item", "{n} items", items.length), (items.length ? edited : made)(last(folder))].join(' · '),
      apps, fmts, crs, vids, nApps: apps.length, nFmts: fmts.length, nCr: crs.length, nVid: vids.length,
      tabs: [['Tout', items.length]].concat(kinds.map((k) => [k, N[k]])).map((t) => ({ l: TABL[t[0]], n: t[1], on: t[0] === tab ? 'true' : 'false', pick: () => this.setState({ tab: t[0] }) })),
      hasTabs: kinds.length > 1, bare: items.length === 0,
      showApps: see('Apps'), showFmts: see('Formats'), showCr: see('Créateurs'), showVid: see('Vidéos'), showPeople: see('Créateurs') || see('Vidéos'),
      titleOn: !editing && !confirming, editing, confirming, draft,
      askEdit: () => this.setState({ editing: true, confirm: false, draft: folder.name }),
      onDraft: (e) => this.setState({ draft: e.target.value }), commitEdit,
      cancelEdit: () => this.setState({ editing: false, draft: undefined }),
      editKeys: (e) => { if (e.key === 'Enter') { e.preventDefault(); commitEdit(); } else if (e.key === 'Escape') { e.preventDefault(); this.setState({ editing: false, draft: undefined }); } },
      setEdit: (el) => { if (el && el !== this.editEl) { this.editEl = el; el.focus(); el.select(); } },
      askDel: () => this.setState({ confirm: true, editing: false }),
      cancelDel: () => this.setState({ confirm: false }),
      setDel: (el) => { if (el && el !== this.delEl) { this.delEl = el; el.focus(); } },
      delText: items.length ? $P('{n} élément dedans', '{n} éléments dedans', "{n} item inside", "{n} items inside", items.length) : $T('Dossier vide', "Empty folder"),
      // Le lien mène à /app/dossiers ; le dossier part avant.
      commitDel: () => { this.setState({ deleted: true, confirm: false }); this.change((fs) => fs.filter((f) => f.id !== folder.id)); }
    });
  }
  // L'exemple du canevas, à la forme de saved('folders') (docs/donnees-app.md).
  example() {
    const H = 3600000, now = Date.now();
    const it = (kind, id, label, cover, h) => ({ kind, id, label, cover: cover || null, at: now - h * H });
    return [
      { id: 'etudes', name: 'Études, ce qui marche', createdAt: now - 400 * H, items: [
        it('format', 'ich-losche', '« Ich lösche das in 2h‼️ »', (globalThis.__dcSample?.["Dossier"]?.["$s1"] ?? ""), 2),
        it('format', 'guarda-partilha', '« ‼️🚨GUARDA E PARTILHA🚨‼️ »', (globalThis.__dcSample?.["Dossier"]?.["$s2"] ?? ""), 3),
        it('video', (globalThis.__dcSample?.["Dossier"]?.["$s3"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s4"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s5"] ?? ""), 5),
        it('app', 'astraai', 'Astra AI', (globalThis.__dcSample?.["Dossier"]?.["$s6"] ?? ""), 30),
        it('app', 'knowunity', 'Knowunity', (globalThis.__dcSample?.["Dossier"]?.["$s7"] ?? ""), 31),
        it('app', 'retaincards', 'Retain Cards', (globalThis.__dcSample?.["Dossier"]?.["$s8"] ?? ""), 32),
        it('creator', 'learnwithjoel1', (globalThis.__dcSample?.["Dossier"]?.["$s9"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s10"] ?? ""), 33)] },
      { id: 'side', name: 'Side hustle', createdAt: now - 300 * H, items: [
        it('video', (globalThis.__dcSample?.["Dossier"]?.["$s11"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s12"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s13"] ?? ""), 20),
        it('app', 'shortfy', 'Shortfy', null, 40),
        it('creator', 'zinedine.gsbb', (globalThis.__dcSample?.["Dossier"]?.["$s14"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s15"] ?? ""), 41),
        it('creator', 'toma.ia', (globalThis.__dcSample?.["Dossier"]?.["$s16"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s17"] ?? ""), 42),
        it('creator', 'laure_acc2', (globalThis.__dcSample?.["Dossier"]?.["$s18"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s19"] ?? ""), 43)] },
      { id: 'jalousie', name: 'Jalousie et ex', createdAt: now - 200 * H, items: [
        it('format', 'ojala', '« Ojalá entendieras que no siempre te reclamo porqu… »', (globalThis.__dcSample?.["Dossier"]?.["$s20"] ?? ""), 50),
        it('app', 'recentfollow', 'RecentFollow', null, 60),
        it('app', 'thecringe', 'The Cringe', (globalThis.__dcSample?.["Dossier"]?.["$s21"] ?? ""), 61),
        it('app', 'stalkie', 'Stalkie', (globalThis.__dcSample?.["Dossier"]?.["$s22"] ?? ""), 62),
        it('creator', 'meli83.fit', (globalThis.__dcSample?.["Dossier"]?.["$s23"] ?? ""), (globalThis.__dcSample?.["Dossier"]?.["$s24"] ?? ""), 63)] },
      { id: 'couple', name: 'Couple', createdAt: now - 150 * H, items: [
        it('format', 'dicsovn', 'original sound - dicsovn', (globalThis.__dcSample?.["Dossier"]?.["$s25"] ?? ""), 70),
        it('app', 'love8', 'Love8', (globalThis.__dcSample?.["Dossier"]?.["$s26"] ?? ""), 80),
        it('app', 'loverzz', 'Loverzz', (globalThis.__dcSample?.["Dossier"]?.["$s27"] ?? ""), 81),
        it('creator', 'johan_love8', (globalThis.__dcSample?.["Dossier"]?.["$s28"] ?? ""), null, 82)] }
    ];
  }

  baseVals() {
    // Sur le canevas : ce que le site lirait dans les listes du Radar, pour les éléments du premier dossier.
    const exd = (globalThis.__dcSample?.["Dossier"]?.["exd"] ?? {"app:astraai":{"niche":"","v":"","covs":[]},"app:knowunity":{"niche":"","v":"","covs":[]},"app:retaincards":{"niche":""},"format:ich-losche":{"meta":"","med":"","cov":[]},"format:guarda-partilha":{"meta":"","med":"","cov":[]},"creator:learnwithjoel1":{"av":"","s":"","big":""}});
    return { exd };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw", "style": "display: flex; flex-wrap: wrap; min-height: 960px; background: var(--surface); color: var(--ink); font-family: var(--font-body);" },
        $h("nav", { "class": "sw-sidebar", "aria-label": $T("Navigation principale", "Main navigation") },
          $h("a", { "class": "sw-side-logo", "href": $p("/app"), "aria-label": $T("Kopycat, accueil", "Kopycat home") },
            $h("span", { "class": "sw-app-tile" },
              $h("svg", { "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" })
              )
            )
          ),
          $h("button", { "class": "sw-side-item", "type": "button", "data-cmdk": "true", "onClick": $v.openPal, "aria-label": $T("Chercher", "Search"), "style": "border: 0; background: transparent; font-family: inherit; cursor: pointer;" },
            $h("span", { "class": "sw-side-ico" },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $T("Chercher", "Search")
          ),
          ($l($v.sb)).map((n) => [
            $h("a", { "class": "sw-side-item", "href": $p($u(n?.href)), "aria-current": n?.cur },
              $h("span", { "class": "sw-side-ico" },
                $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": n?.d, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $t(n?.label)
            )
          ]),
          $h("div", { "class": "sw-side-foot" },
            $h("a", { "class": "sw-avatar", "href": $p("/app/compte"), "aria-label": $T("Mon compte", "My account"), "style": "text-decoration: none;" },
              $t($v.me?.initiale)
            )
          )
        ),
        $h("main", { "style": "flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; background: var(--surface);" },
          $h("div", { "style": "display: flex; min-height: 100%; flex: 1;" },
            $h("aside", { "style": "width: 280px; flex-shrink: 0; border-right: 1px solid var(--line); padding: 28px 16px; display: flex; flex-direction: column; gap: 6px;" },
              $h("span", { "style": "padding: 0 12px 10px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-faint);" },
                $T("Mes dossiers", "My folders")
              ),
              ($l($v.side)).map((d) => [
                $h("a", { "href": $p($u(d?.href)), "aria-current": d?.cur, "style": `display: flex; align-items: center; gap: 12px; padding: 8px 12px 8px 8px; border-radius: 14px; background: ${$t(d?.bg)}; box-shadow: inset 0 0 0 1px ${$t(d?.edge)}; text-decoration: none; color: ${$t(d?.ink)};` },
                  $h("span", { "style": "width: 36px; height: 36px; border-radius: 10px; overflow: hidden; flex-shrink: 0; position: relative; display: inline-flex; align-items: center; justify-content: center; background: var(--track); color: var(--ink-faint);" },
                    (d?.src) ? [
                      $h("img", { "class": "sw-cover", "src": $u(d?.src), "alt": "", "loading": "lazy", "decoding": "async" })
                    ] : null,
                    (d?.nosrc) ? [
                      $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ] : null
                  ),
                  $h("span", { "style": "flex: 1; font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                    $t(d?.name)
                  ),
                  $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                    $t(d?.count)
                  )
                )
              ]),
              $h("a", { "class": "sw-more", "href": $p("/app/dossiers?nouveau=1"), "style": "padding: 12px; gap: 10px;" },
                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M12 5v14M5 12h14", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $T("Nouveau dossier", "New folder")
              )
            ),
            $h("div", { "style": "flex: 1; min-width: 0; padding: 32px 32px 48px; display: flex; flex-direction: column; gap: 18px;" },
              ($v.gone) ? [
                $h("div", { "class": "sw-empty", "style": "padding: 96px 24px;" },
                  $h("div", { "class": "sw-empty-radar" }),
                  $h("p", { "class": "sw-empty-title" },
                    $T("Ce dossier n’existe plus", "This folder no longer exists")
                  ),
                  $h("a", { "class": "sw-btn sw-btn-primary sw-btn-sm", "href": $p("/app/dossiers") },
                    $T("Voir mes dossiers", "Go to my folders"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              ] : null,
              ($v.has) ? [
                $h("div", { "style": "display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;" },
                  ($v.titleOn) ? [
                    $h("div", { "style": "display: flex; flex-direction: column; gap: 6px; min-width: 0;" },
                      $h("span", { "style": "font-size: 13px; color: var(--ink-faint);" },
                        $t($v.meta)
                      ),
                      $h("h1", { "style": "margin: 0; font-family: var(--font-display); font-size: 38px; line-height: 1.05; font-weight: 700; letter-spacing: -0.04em; overflow-wrap: anywhere;" },
                        $t($v.name)
                      )
                    ),
                    $h("span", { "style": "display: flex; gap: 4px; flex-shrink: 0;" },
                      $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": $v.askEdit, "aria-label": $T("Renommer le dossier", "Rename folder"), "title": $T("Renommer", "Rename") },
                        $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": $v.askDel, "aria-label": $T("Supprimer le dossier", "Delete folder"), "title": $T("Supprimer", "Delete") },
                        $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  ] : null,
                  ($v.editing) ? [
                    $h("div", { "style": "flex: 1; display: flex; flex-direction: column; gap: 10px; max-width: 560px;" },
                      $h("label", { "class": "sw-label", "for": "db-nom" },
                        $T("Renommer le dossier", "Rename folder")
                      ),
                      $h("div", { "style": "display: flex; align-items: center; gap: 14px;" },
                        $h("input", { "ref": $v.setEdit, "class": "sw-input", "id": "db-nom", "type": "text", "value": $v.draft, "onInput": $v.onDraft, "onKeyDown": $v.editKeys, "maxlength": "60", "autocomplete": "off" }),
                        $h("button", { "class": "sw-link-quiet", "type": "button", "onClick": $v.cancelEdit, "style": "border: 0; background: transparent; cursor: pointer; font: inherit; font-size: 14px;" },
                          $T("Annuler", "Cancel")
                        ),
                        $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm", "type": "button", "onClick": $v.commitEdit },
                          $T("Renommer", "Rename"),
                          $h("span", { "class": "sw-btn-tile" },
                            $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        )
                      )
                    )
                  ] : null,
                  ($v.confirming) ? [
                    $h("div", { "role": "alertdialog", "aria-label": $T("Supprimer le dossier", "Delete folder"), "style": "flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;" },
                      $h("div", { "style": "display: flex; flex-direction: column; gap: 6px; min-width: 0;" },
                        $h("span", { "style": "font-size: 13px; color: var(--ink-faint);" },
                          $t($v.delText)
                        ),
                        $h("span", { "style": "font-family: var(--font-display); font-size: 30px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em;" },
                          $T("Supprimer « {0} » ?", "Delete “{0}”?", [$t($v.name)])
                        )
                      ),
                      $h("span", { "style": "display: flex; align-items: center; gap: 14px;" },
                        $h("button", { "class": "sw-link-quiet", "type": "button", "onClick": $v.cancelDel, "style": "border: 0; background: transparent; cursor: pointer; font: inherit; font-size: 14px;" },
                          $T("Annuler", "Cancel")
                        ),
                        $h("a", { "ref": $v.setDel, "class": "sw-btn sw-btn-primary sw-btn-sm", "href": $p("/app/dossiers"), "onClick": $v.commitDel },
                          $T("Supprimer", "Delete"),
                          $h("span", { "class": "sw-btn-tile" },
                            $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        )
                      )
                    )
                  ] : null
                ),
                ($v.hasTabs) ? [
                  $h("div", { "style": "display: flex; gap: 8px; flex-wrap: wrap;" },
                    ($l($v.tabs)).map((t) => [
                      $h("button", { "class": "sw-pill", "type": "button", "aria-pressed": t?.on, "onClick": t?.pick, "style": "height: 36px;" },
                        $t(t?.l),
                        $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                          $t(t?.n)
                        )
                      )
                    ])
                  )
                ] : null,
                ($v.bare) ? [
                  $h("div", { "class": "sw-empty", "style": "padding: 72px 24px;" },
                    $h("div", { "class": "sw-empty-radar" }),
                    $h("p", { "class": "sw-empty-title" },
                      $T("Dossier vide", "Empty folder")
                    ),
                    $h("p", { "class": "sw-empty-text" },
                      $T("Garde une app, une vidéo, un format ou un créateur depuis sa page.", "Save an app, a video, a format or a creator from its page.")
                    ),
                    $h("a", { "class": "sw-btn sw-btn-primary sw-btn-sm", "href": $p("/app/apps") },
                      $T("Voir les apps", "Browse apps"),
                      $h("span", { "class": "sw-btn-tile" },
                        $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                ] : null,
                ($v.showApps) ? [
                  $h("div", { "style": "display: flex; align-items: baseline; gap: 10px; margin-top: 8px;" },
                    $h("h2", { "class": "sw-card-title", "style": "display: flex; align-items: center; gap: 9px; font-size: 17px;" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                        $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Apps", "Apps")
                    ),
                    $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                      $t($v.nApps)
                    )
                  ),
                  $h("div", { "class": "sw-card", "style": "border-radius: 22px; padding: 4px 0;" },
                    ($l($v.apps)).map((a) => [
                      $h("div", { "style": "display: flex; align-items: center; gap: 8px; padding-right: 12px; border-bottom: 1px solid var(--line);" },
                        $h("a", { "href": $p($u(a?.href)), "style": "flex: 1; min-width: 0; display: grid; grid-template-columns: minmax(0, 1.6fr) 1fr 150px; align-items: center; gap: 16px; padding: 14px 4px 14px 20px; text-decoration: none; color: inherit;" },
                          $h("span", { "style": "display: flex; align-items: center; gap: 14px; min-width: 0;" },
                            $h("span", { "class": `sw-app-icon ${$t(a?.blank)}`, "style": "width: 44px; height: 44px; border-radius: 12px;" },
                              (a?.logo) ? [
                                $h("img", { "class": "sw-logo-img", "src": $u(a?.logo), "alt": "", "loading": "lazy", "decoding": "async" })
                              ] : null,
                              (a?.nologo) ? [
                                $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                  $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              ] : null
                            ),
                            $h("span", { "style": "display: flex; flex-direction: column; gap: 2px; min-width: 0;" },
                              $h("span", { "style": "font-size: 15px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                $t(a?.n)
                              ),
                              $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                                $t(a?.niche)
                              )
                            )
                          ),
                          $h("span", { "style": "display: flex; flex-direction: column; gap: 2px;" },
                            $h("span", { "style": "font-family: var(--font-display); font-size: 17px; font-weight: 700; color: var(--ink);" },
                              $t(a?.v)
                            ),
                            $h("span", { "style": "font-size: 11px; color: var(--ink-faint);" },
                              $T("vues en 30 j", "views in 30d")
                            )
                          ),
                          $h("span", { "style": "display: flex; gap: 4px; justify-content: flex-end;" },
                            ($l(a?.covs)).map((c) => [
                              $h("span", { "class": "sw-video", "style": "display: block; width: 34px; border-radius: 7px;" },
                                $h("img", { "class": "sw-cover", "src": $u(c?.src), "alt": "", "loading": "lazy", "decoding": "async" })
                              )
                            ])
                          )
                        ),
                        $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": a?.remove, "aria-label": a?.rmLabel, "title": $T("Retirer du dossier", "Remove from folder"), "style": "width: 36px; height: 36px; flex-shrink: 0;" },
                          $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ])
                  )
                ] : null,
                ($v.showFmts) ? [
                  $h("div", { "style": "display: flex; align-items: baseline; gap: 10px; margin-top: 8px;" },
                    $h("h2", { "class": "sw-card-title", "style": "display: flex; align-items: center; gap: 9px; font-size: 17px;" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                        $h("path", { "d": "M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Formats", "Formats")
                    ),
                    $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                      $t($v.nFmts)
                    )
                  ),
                  $h("div", { "style": "display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px;" },
                    ($l($v.fmts)).map((f) => [
                      $h("div", { "class": "sw-card", "style": "border-radius: 22px; padding: 16px 12px 16px 16px; display: flex; gap: 8px; align-items: center;" },
                        $h("a", { "href": $p($u(f?.href)), "style": "flex: 1; min-width: 0; display: flex; gap: 16px; align-items: center; text-decoration: none; color: inherit;" },
                          (f?.hasCov) ? [
                            $h("span", { "style": "display: flex; gap: 4px;" },
                              ($l(f?.cov)).map((v) => [
                                $h("span", { "class": "sw-video", "style": "display: block; width: 52px; border-radius: 10px;" },
                                  $h("img", { "class": "sw-cover", "src": $u(v?.src), "alt": "", "loading": "lazy", "decoding": "async" })
                                )
                              ])
                            )
                          ] : null,
                          $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px;" },
                            $h("span", { "style": "font-size: 15px; font-weight: 600; line-height: 1.4; color: var(--ink); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;" },
                              $t(f?.quote)
                            ),
                            $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                              $t(f?.meta),
                              (f?.med) ? [
                                " · ",
                                $h("span", { "style": "color: var(--accent); font-weight: 600;" },
                                  $T("{0} la normale", "{0} usual", [$t(f?.med)])
                                )
                              ] : null
                            )
                          )
                        ),
                        $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": f?.remove, "aria-label": f?.rmLabel, "title": $T("Retirer du dossier", "Remove from folder"), "style": "width: 36px; height: 36px; flex-shrink: 0;" },
                          $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ])
                  )
                ] : null,
                ($v.showPeople) ? [
                  $h("div", { "style": "display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; align-items: start;" },
                    ($v.showCr) ? [
                      $h("div", { "style": "display: flex; flex-direction: column; gap: 14px;" },
                        $h("div", { "style": "display: flex; align-items: baseline; gap: 10px; margin-top: 8px;" },
                          $h("h2", { "class": "sw-card-title", "style": "display: flex; align-items: center; gap: 9px; font-size: 17px;" },
                            $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                              $h("path", { "d": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c1-4 4-6 7-6s6 2 7 6M16 3.5a4 4 0 0 1 0 7.5M22 21c-.6-2.6-2-4.4-4-5.3", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            ),
                            $T("Créateurs", "Creators")
                          ),
                          $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                            $t($v.nCr)
                          )
                        ),
                        ($l($v.crs)).map((c) => [
                          $h("div", { "class": "sw-card", "style": "border-radius: 22px; padding: 18px 12px 18px 20px; display: flex; align-items: center; gap: 8px;" },
                            $h("a", { "href": $p($u(c?.href)), "style": "flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; text-decoration: none; color: inherit;" },
                              $h("span", { "style": "width: 52px; height: 52px; border-radius: 50%; overflow: hidden; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(180deg, #1B2333, #111724); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10);" },
                                (c?.av) ? [
                                  $h("img", { "src": $u(c?.av), "alt": "", "style": "width: 100%; height: 100%; object-fit: cover; display: block;", "loading": "lazy", "decoding": "async" })
                                ] : null,
                                (c?.noav) ? [
                                  $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                    $h("circle", { "cx": "12", "cy": "9", "r": "4", "fill": "#3A4558" }),
                                    $h("path", { "d": "M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4", "fill": "#3A4558" })
                                  )
                                ] : null
                              ),
                              $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                                $h("span", { "style": "font-size: 16px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                  $t(c?.h)
                                ),
                                $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                                  $t(c?.s)
                                )
                              ),
                              (c?.big) ? [
                                $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-end;" },
                                  $h("span", { "style": "font-family: var(--font-display); font-size: 20px; font-weight: 700; color: var(--accent);" },
                                    $t(c?.big)
                                  ),
                                  $h("span", { "style": "font-size: 11px; color: var(--ink-faint); white-space: nowrap;" },
                                    $t(c?.bigLabel)
                                  )
                                )
                              ] : null
                            ),
                            $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": c?.remove, "aria-label": c?.rmLabel, "title": $T("Retirer du dossier", "Remove from folder"), "style": "width: 36px; height: 36px; flex-shrink: 0;" },
                              $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          )
                        ])
                      )
                    ] : null,
                    ($v.showVid) ? [
                      $h("div", { "style": "display: flex; flex-direction: column; gap: 14px;" },
                        $h("div", { "style": "display: flex; align-items: baseline; gap: 10px; margin-top: 8px;" },
                          $h("h2", { "class": "sw-card-title", "style": "display: flex; align-items: center; gap: 9px; font-size: 17px;" },
                            $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                              $h("path", { "d": "M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            ),
                            $T("Vidéos", "Videos")
                          ),
                          $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                            $t($v.nVid)
                          )
                        ),
                        ($l($v.vids)).map((v) => [
                          $h("div", { "class": "sw-card", "style": "border-radius: 22px; padding: 14px 12px 14px 14px; display: flex; align-items: center; gap: 8px;" },
                            $h("a", { "href": $p($u(v?.href)), "style": "flex: 1; min-width: 0; display: flex; align-items: center; gap: 16px; text-decoration: none; color: inherit;" },
                              $h("span", { "class": "sw-video", "style": "display: block; width: 56px; flex-shrink: 0; border-radius: 10px;" },
                                (v?.src) ? [
                                  $h("img", { "class": "sw-cover", "src": $u(v?.src), "alt": "", "loading": "lazy", "decoding": "async" })
                                ] : null
                              ),
                              $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                                $h("span", { "style": "font-size: 16px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                  $t(v?.h)
                                ),
                                $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                                  $t(v?.s)
                                )
                              ),
                              (v?.v) ? [
                                $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-end;" },
                                  $h("span", { "style": "font-family: var(--font-display); font-size: 20px; font-weight: 700;" },
                                    $t(v?.v)
                                  ),
                                  (v?.x) ? [
                                    $h("span", { "style": "font-size: 11px; font-weight: 600; color: var(--accent); white-space: nowrap;" },
                                      $T("{0} sa normale", "{0} its usual", [$t(v?.x)])
                                    )
                                  ] : null
                                )
                              ] : null
                            ),
                            $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": v?.remove, "aria-label": v?.rmLabel, "title": $T("Retirer du dossier", "Remove from folder"), "style": "width: 36px; height: 36px; flex-shrink: 0;" },
                              $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          )
                        ])
                      )
                    ] : null
                  )
                ] : null
              ] : null
            )
          )
        ),
        ($v.pal) ? [
          $h("div", { "style": "position: fixed; inset: 0; z-index: 60;" },
            $h(Palette, { "onClose": $v.closePal, "get": $v.getFn })
          )
        ] : null
      )
    ];
  }
}
