// Généré par scripts/dc2preact.py depuis design/app/AppsA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $loc, $lang, $num } from '../../runtime.js';
import AjoutDossier from './AjoutDossier.js';
import Palette from './Palette.js';

export default class Apps extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
  // ── Filtres dans l'adresse (audit F25, 19/11) ──
  // Les filtres de la liste vivent dans la requête de l'adresse, avec les mêmes noms sur ordinateur et sur téléphone :
  // quand la mise en page bascule (rotation d'un iPad, fenêtre redimensionnée), l'autre version de l'écran se monte et
  // les relit dans this.props.query. Un choix va dans l'état et dans l'adresse (history.replaceState : pas d'entrée
  // d'historique, pas de remontage, la position reste). Sur le canevas (pas de props.query) : l'état local, et
  // location.search en lecture seule. filters() : clé de l'état -> [paramètre, 'l' liste (clé répétée) | 'b' oui/non |
  // 's' valeur, valeur par défaut (jamais écrite)]. L'écran écarte une valeur qu'il ne connaît pas (son défaut).
  filters() { return { market: ['m', 's', 'ALL'], niches: ['niche', 'l'], sort: ['tri', 's', 'vues'], period: ['periode', 's', '30'], dates: ['dates', 's'], platform: ['plateforme', 's', 'ALL'], sortBy: ['colonne', 's'], dir: ['ordre', 's'] }; }
  fv(k) {
    const st = this.state || {};
    if (st[k] !== undefined) return st[k];
    const d = this.filters()[k];
    if (!d) return undefined;
    let q = (this.props || {}).query;
    if (!q) { try { q = Object.fromEntries(new URLSearchParams(location.search)); } catch (e) { q = {}; } }
    const l = [].concat(q[d[0]] === undefined || q[d[0]] === null ? [] : q[d[0]]).map(String).filter(Boolean);
    if (d[1] === 'l') return l.length ? l : undefined;
    if (!l.length) return undefined;
    return d[1] === 'b' ? l[l.length - 1] === '1' : l[l.length - 1];
  }
  setF(patch) {
    this.setState(patch);
    const F = this.filters();
    if (!(this.props || {}).query || typeof history === 'undefined' || typeof location === 'undefined') return;
    const sp = new URLSearchParams(location.search);
    Object.keys(patch).forEach((k) => {
      if (!F[k]) return;
      const v = patch[k];
      sp.delete(F[k][0]);
      [].concat(v === true ? '1' : v === false || v === null || v === undefined ? [] : v).map(String).filter((s) => s && s !== F[k][2]).forEach((s) => sp.append(F[k][0], s));
    });
    const qs = sp.toString();
    try { history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) { /* adresse refusée : l'état suffit */ }
  }
  componentDidMount() {
    this.out = (e) => {
      const st = this.state || {};
      if (!st.open || !this.menuEl || this.menuEl.contains(e.target)) return;
      if (e.target.closest && e.target.closest('[data-menu-trigger]')) return;
      this.setState({ open: '' });
    };
    document.addEventListener('mousedown', this.out);
    // Échap ferme le menu de tri et le calendrier (les menus de filtre ont leur propre champ).
    this.esc = (e) => { const st = this.state || {}; if (e.key === 'Escape' && (st.open === 'tri' || st.open === 'periode')) this.setState({ open: '' }); };
    document.addEventListener('keydown', this.esc);
    this.moreIo = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) this.setState({ limit: ((this.state || {}).limit || 40) + 60 });
    }, { rootMargin: '900px 0px' }) : null;
    if (this.moreEl && this.moreIo) this.moreIo.observe(this.moreEl);
  }
  componentWillUnmount() { document.removeEventListener('mousedown', this.out); document.removeEventListener('keydown', this.esc); if (this.moreIo) this.moreIo.disconnect(); }
  componentDidUpdate(pp, ps) {
    const st = this.state || {};
    ps = ps || {};
    // Menu ouvert : le focus y reste (Safari ne le donne pas au bouton cliqué), pour qu'Échap le ferme.
    if (st.open && this.menuInput && (st.open !== ps.open || !(this.menuEl && this.menuEl.contains(document.activeElement)))) this.menuInput.focus();
    if (st.pv && st.pv !== ps.pv && this.pvClose) this.pvClose.focus();
    // Encore dans l'écran après un ajout de lignes : on la réobserve pour en demander d'autres.
    if (st.limit !== ps.limit && this.moreEl && this.moreIo) { this.moreIo.unobserve(this.moreEl); this.moreIo.observe(this.moreEl); }
  }
  // Aperçu d'un marché (fenêtre Marché, maquette F3 du 20/11) : apps suivies, vues sur 30 jours, niches et apps en
  // tête, calculés sur toutes les apps (pas sur la liste filtrée) et gardés tant que les données ne changent pas.
  marketPreview(D, code, MKS, MAPPS) {
    const apps = (D && D.apps) || [];
    if (!this.mpCache || this.mpCache.D !== D) this.mpCache = { D, by: {} };
    let r = this.mpCache.by[code];
    if (!r) {
      let n = 0, views = 0; const byN = {}; const tops = [];
      for (const a of apps) {
        const share = code === 'ALL' ? 1 : (((a.markets || []).filter((m) => m[0] === code)[0] || [null, 0])[1] || 0) / 100;
        if (!(share > 0)) continue;
        n++; const v = (a.views30 || 0) * share; views += v;
        byN[a.niche] = (byN[a.niche] || 0) + v; tops.push([v, a]);
      }
      const fmt = (x) => (x >= 1e9 ? $T('{n} Md', "{n}B", { n: this.num((x / 1e9).toFixed(1).replace('.', ',').replace(/,0$/, '')) }) : this.num(x >= 1e6 ? Math.round(x / 1e6) + ' M' : Math.round(x / 1e3) + ' k'));
      const nl = Object.keys(byN).map((k) => [k, byN[k]]).sort((x, y) => y[1] - x[1]).slice(0, 3);
      const top = nl.length ? nl[0][1] : 1;
      r = { n, views: views > 0 ? fmt(views) : '—',
        niches: nl.map(([l, v]) => ({ l: this.trd(l), p: this.num(Math.round((v / (views || 1)) * 100) + ' %'), w: Math.max(8, Math.round((v / top) * 100)) + '%' })),
        tops: tops.sort((x, y) => y[0] - x[0]).slice(0, 3).map(([, a]) => ({ n: a.name, logo: a.icon || false, blank: a.icon ? '' : 'sw-app-blank' })) };
      this.mpCache.by[code] = r;
    }
    const m = MKS.filter((x) => x[0] === code)[0] || ['ALL', $T('Tous les marchés', "All markets"), ''];
    const count = code === 'ALL' ? apps.length : (MAPPS && MAPPS[code] !== undefined ? MAPPS[code] : r.n);
    return { name: m[1], flag: code === 'ALL' ? false : code, all: code === 'ALL', apps: Number(count).toLocaleString($loc()), views: r.views, niches: r.niches, tops: r.tops };
  }
  // Filtres sans résultat (maquette V3 « le même geste partout », 20/11) : la phrase, les filtres posés en pastilles, puis
  // un filtre de moins par ligne, avec ce que la liste donnerait sans lui (ses règles, sur la liste déjà chargée) ; les
  // plus fructueux d'abord, 3 au plus, un retrait qui donne encore 0 omis. Le même dessin sur Apps et Formats.
  // groups : [{ key, name (son libellé), frag (dans la phrase), where (à la fin de la phrase), desc (dans le détail d'un
  // autre retrait, sinon frag ou name), all (le détail sans lui), chips, n (ce qu'on aurait sans lui), drop }].
  voidVals(noun, groups, unit) {
    const grp = (n) => this.num(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'));
    const and = (xs) => (xs.length > 1 ? $T('{a} et {b}', "{a} and {b}", { a: xs.slice(0, -1).join(', '), b: xs[xs.length - 1] }) : xs[0] || '');
    const frags = groups.filter((g) => g.frag).map((g) => g.frag), wheres = groups.filter((g) => g.where).map((g) => g.where);
    const rows = groups.filter((g) => g.n > 0).sort((p, q) => q.n - p.n).slice(0, 3).map((g) => ({ key: g.key, label: $T('Retirer « {x} »', "Remove “{x}”", { x: g.name }),
      sub: groups.filter((x) => x !== g).map((x) => x.desc || x.frag || x.name).concat([g.all]).join(', '), n: grp(g.n), unit: g.n > 1 ? unit[1] : unit[0], drop: g.drop }));
    return { title: (frags.length ? $T('{a} pour {b}', "{a} for {b}", { a: noun, b: and(frags) }) : noun) + (wheres.length ? ' ' + wheres.join(' ') : ''),
      chips: groups.reduce((a, g) => a.concat(g.chips), []), rows, hasRows: rows.length > 0 };
  }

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
    const sb = [["accueil", $T("Accueil", "Home"), "/app"], ["apps", $T("Apps", "Apps"), "/app/apps"], ["formats", $T("Formats", "Formats"), "/app/formats"], ["createurs", $T("Créateurs", "Creators"), "/app/createurs"], ["alertes", $T("Alertes", "Alerts"), "/app/alertes"], ["dossiers", $T("Dossiers", "Folders"), "/app/dossiers"]].map((x) => ({ d: I[x[0]], label: x[1], href: x[2], cur: x[0] === 'apps' ? 'page' : 'false' }));
    return {
      sb, me, getFn: this.props && this.props.get, savedFn: this.props && this.props.saved, saveFn: this.props && this.props.save,
      pal: !!st.pal, openPal: () => { if (!(this.state || {}).pal) this.setState({ pal: true }); }, closePal: () => this.setState({ pal: false }),
      aj: !!st.aj, ajOpen: st.aj ? 'true' : 'false', toggleAj: () => this.setState({ aj: !(this.state || {}).aj }), closeAj: () => this.setState({ aj: false })
    };
  }
  extraVals(b) {
    const st = this.state || {};
return {};
  }

  baseVals() {
    const st = this.state || {};
    let A = (globalThis.__dcSample?.["Apps"]?.["A"] ?? []);
    let MKD = {"Astra AI": [["ID", "Indonésie", 65], ["US", "États-Unis", 19], ["ES", "Espagne", 8], ["BR", "Brésil", 5], ["FR", "France", 2], ["MX", "Mexique", 1]], "Love8": [["US", "États-Unis", 66], ["ID", "Indonésie", 23], ["FR", "France", 8], ["MX", "Mexique", 4]]};
    let MKS = [['ALL', $T('Tous les marchés', "All markets"), ''], ['US', 'États-Unis', 'US'], ['ID', 'Indonésie', 'ID'], ['MX', 'Mexique', 'MX'], ['FR', 'France', 'FR'], ['BR', 'Brésil', 'BR'], ['ES', 'Espagne', 'ES']];
    let NIS = ['Séduction IA', 'Jalousie et ex', 'Études', 'Santé et physique', 'Couple', 'Langues', 'Side hustle', 'Foi', 'Social et loisirs', 'Beauté IA'];
    let MAPPS = null; // nombre d'apps de chaque pays (document « apps »)
    const a2has = (r, m) => r[2].indexOf(m) >= 0;
    // Le nom d'un pays : celui des données (en français) ; sur le site anglais, celui d'Intl (« Greece »). La clé reste le code.
    const DN = (() => { try { return this.lang === 'en' && typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames([$lang()], { type: 'region' }) : null; } catch (e) { return null; } })();
    const RN = (c, l) => { if (!DN || !c || c === 'ALL') return l; if (c === 'XX') return $T('Pays inconnu', "Unknown country"); try { return DN.of(c) || l; } catch (e) { return l; } };
    // « aux États-Unis », « en France » ; en anglais « in the United States », « in France ».
    const inM = (l) => (this.lang === 'en' ? 'in ' + (/^(United States|United Kingdom|Netherlands|Philippines|United Arab Emirates|Dominican Republic|Czechia|Bahamas|Maldives|Seychelles|Comoros|Gambia|Central African Republic)$/.test(l) ? 'the ' : '') + l : PREP(l)[0] + ' ' + l);
    const PREP = (n) => { n = String(n || ''); if (/^(États-Unis|Pays-Bas|Philippines|Émirats arabes unis|Comores|Maldives|Seychelles|Bahamas)$/.test(n)) return ['aux', 'les ']; if (/^(Singapour|Madagascar|Malte|Chypre|Cuba|Haïti|Taïwan|Porto Rico|Bahreïn|Maurice|Monaco|Hong Kong|Macao|La Réunion|Saint-Marin)$/.test(n)) return ['à', '']; if (/^[AEÉÈIÎOUYH]/.test(n) && !/^(Honduras|Hongrie)$/.test(n)) return ['en', 'l’']; return /e$/.test(n.split(/[\s-]/)[0]) && !/^(Mexique|Mozambique|Cambodge|Zimbabwe|Belize|Royaume-Uni|Suriname)$/.test(n) ? ['en', 'la '] : ['au', 'le ']; };
    const T = ['t-plum', 't-navy', 't-pine', 't-violet', 't-umber', 't-amber'];
    // Sur le site : les vraies données du Radar (document « apps », convex/radarModels.ts).
    // Sur le canevas : l'exemple ci-dessus. A[i] = [nom, niche, marchés, comptes, vidéos/sem.,
    // vues 30 j (M), 6 semaines (M), meilleure, miniatures, vues des miniatures, icône,
    // slug, id des vidéos, nouvelle ?, vues 30 j TikTok (M), Instagram (M), 7 j TikTok (M), 7 j Instagram (M),
    // part des 10 premiers comptes, vidéo n°1 { x, handle }, vidéos sur 30 j, meilleure (×), arrivée (ms),
    // vues par jour de publication sur 42 jours (total, Instagram)]
    const D = this.props && this.props.data;
    let DAYEND = null; // dernier jour de l'historique (jours depuis 1970, heure de Paris)
    const vkey = (s) => { const m = String(s).match(/v-(\d+)\.jpg/) || String(s).match(/_blob\/([0-9a-f]{32})/); return m ? m[1] : ''; };
    const nf = (n) => this.num((n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + '\u202fM' : n >= 1e3 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n))));
    const xf = (x) => this.num((x >= 100 ? Math.round(x).toLocaleString($loc()) : String(Math.round(x * 10) / 10).replace('.', ',')) + '×');
    // Un pays ou une plateforme choisis : leur propre liste (« apps:FR », « apps@instagram », « apps:FR@instagram »),
    // où vues, courbe, vidéos qui cartonnent et meilleure vidéo ne comptent que ce pays et cette plateforme.
    // Marché et plateforme : l'état, sinon l'adresse (F25, plus haut) ; un marché ou une plateforme inconnus valent « tous ».
    const mk0 = this.fv('market'), pl0 = this.fv('platform');
    const market = mk0 === 'ALL' || (mk0 && (D && D.markets ? D.markets : MKS).some((m) => m[0] === mk0)) ? mk0 : 'ALL';
    const platform = pl0 === 'tiktok' || pl0 === 'instagram' ? pl0 : 'ALL';
    const srcKey = 'apps' + (market !== 'ALL' ? ':' + market : '') + (platform !== 'ALL' ? '@' + platform : '');
    let SRC = D;
    if (D && D.apps && srcKey !== 'apps' && this.props && typeof this.props.get === 'function') {
      const g = this.props.get(srcKey);
      if (g === undefined) SRC = this.lastSrc && this.lastSrcKey === srcKey ? this.lastSrc : (this.lastSrc || D);
      // Liste absente (pas encore produite par la synchro) : la liste de tous les pays, filtrée comme avant.
      else if (g === null) SRC = D;
      else { SRC = g && g.apps ? g : { apps: [] }; this.lastSrc = SRC; this.lastSrcKey = srcKey; }
    }
    const scoped = SRC !== D && SRC && SRC.market && SRC.market !== 'ALL';
    const toRow = (a) => [a.name, a.niche, a.markets.map((m) => m[0]), a.accounts, a.videosPerWeek, a.views30 / 1e6, a.weeks.map((w) => w / 1e6),
        a.bestX ? xf(a.bestX) : '—', a.top.map((t) => t.cover || ''), a.top.map((t) => nf(t.views)), a.icon || '', a.slug, a.top.map((t) => t.id), a.isNew,
        (a.views30 - a.views30Ig) / 1e6, a.views30Ig / 1e6, (a.views7 - (a.views7Ig || 0)) / 1e6, (a.views7Ig || 0) / 1e6,
        a.top10Share, a.top[0] ? { x: a.top[0].x, handle: a.top[0].handle } : null, a.videoCount, a.bestX || 0, a.trackedSince || 0, a.days || null, a.daysIg || null,
        typeof a.share === 'number' ? a.share : null, a.top.map((t) => !!t.paid), a.placements || 0, a.kind || null, a.top.map((t) => t.carousel || 0)];
    if (D && D.apps) {
      const LBL = Object.fromEntries(D.markets);
      A = SRC.apps.map(toRow);
      DAYEND = D.apps.length && typeof D.apps[0].dayEnd === 'number' ? D.apps[0].dayEnd : null;
      const MKN = (c) => (c === 'XX' ? $T('Pays inconnu', "Unknown country") : LBL[c] || (() => { try { return new Intl.DisplayNames([$lang()], { type: 'region' }).of(c) || c; } catch (e) { return c; } })());
      MKD = Object.fromEntries(SRC.apps.map((a) => [a.name, a.markets.map(([c, p]) => [c, RN(c, MKN(c)), p])]));
      MAPPS = Object.fromEntries(D.marketApps || []);
      MKS = [['ALL', $T('Tous les marchés', "All markets"), '']].concat(D.markets.map(([c, l]) => [c, RN(c, l), c]));
      NIS = D.niches;
    }
    const ficheOf = (a) => (a[11] ? '/app/apps/' + a[11] : '/app/apps');
    const videoOf = (a, j) => '/app/videos/' + ((a[12] && a[12][j]) || vkey(a[8][j]));
    const open = st.open || '';
    // /app/apps?niche=<nom> (pastilles de l'accueil) : cette niche est cochée d'entrée, puis se modifie comme un filtre normal
    // (l'adresse garde le choix : « niche » répété). Sur le canevas, la même valeur se lit dans location.search. Un nom
    // inconnu est ignoré, comme un tri ou une période inconnus.
    const niches = (this.fv('niches') || []).filter((n) => NIS.indexOf(n) >= 0);
    const sort0 = this.fv('sort'), period0 = this.fv('period');
    const sort = ['vues', 'accel', 'nouvelles'].indexOf(sort0) >= 0 ? sort0 : 'vues';
    let period = ['7', '30', 'custom'].indexOf(period0) >= 0 ? period0 : '30';
    // Historique jour par jour : 42 jours, le dernier = aujourd'hui (heure de Paris). Sur le canevas : déduit des semaines.
    const NDAYS = 42;
    const dayEnd = DAYEND !== null ? DAYEND : Math.floor((Date.now() + 3600e3) / 864e5);
    const dayDate = (i) => new Date((dayEnd - NDAYS + 1 + i) * 864e5);
    const dd = (i) => { const x = dayDate(i), j = String(x.getUTCDate()).padStart(2, '0'), m = String(x.getUTCMonth() + 1).padStart(2, '0'); return this.lang === 'en' ? m + '/' + j : j + '/' + m; };
    // Période personnalisée : dans l'adresse en dates (« dates=2026-11-01_2026-11-14 »), ramenées aux 42 jours connus.
    const isoOf = (i) => dayDate(i).toISOString().slice(0, 10);
    const range = (() => {
      const m = String(this.fv('dates') || '').match(/^(\d{4}-\d{2}-\d{2})_(\d{4}-\d{2}-\d{2})$/);
      if (!m) return null;
      const i0 = dayEnd - NDAYS + 1, a = Math.max(0, Math.round(Date.parse(m[1]) / 864e5) - i0), b = Math.min(NDAYS - 1, Math.round(Date.parse(m[2]) / 864e5) - i0);
      return a <= b ? { a, b } : null;
    })();
    if (period === 'custom' && !range) period = '30';
    const rangeLabel = range ? (range.a === range.b ? $T('le {d}', "{d}", { d: dd(range.a) }) : dd(range.a) + ' → ' + dd(range.b)) : '';
    const dayArr = (a, ig) => (ig ? a[24] : a[23]) || Array.from({ length: NDAYS }, (_, i) => (ig ? 0 : a[6][Math.floor(i / 7)] * 1e6 / 7));
    const sumR = (arr) => { let n = 0; for (let i = range.a; i <= range.b; i++) n += arr[i] || 0; return n / 1e6; };
    const mq = (st.mq || '').toLowerCase();
    const fr = (x, d) => x.toFixed(d).replace('.', ',');
    // Des vues données en millions : « 43,6 M », mais « 245 k » ou « 830 » sous le million (jamais « 0,0 M », 15/11).
    const vm = (m) => { const n = (m || 0) * 1e6; return this.num(n >= 999500 ? fr(n / 1e6, 1) + '\u202fM' : n >= 999.5 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n))); };
    const okM = (a, m, sc) => m === 'ALL' || (sc === undefined ? scoped : sc) || a[2].indexOf(m) >= 0;
    const okN = (a, ns) => ns.length === 0 || ns.indexOf(a[1]) >= 0;
    const isNew = (a) => (a[13] !== undefined ? a[13] : a[6][0] + a[6][1] < 0.2);
    // Vues de la période et de la plateforme choisies (sans découpage par plateforme dans l'exemple : le total).
    const views = (a, pl) => {
      if (pl === undefined) pl = platform;
      if (period === 'custom') { const all = sumR(dayArr(a, false)), ig = sumR(dayArr(a, true)); return pl === 'tiktok' ? all - ig : pl === 'instagram' ? ig : all; }
      if (pl === 'tiktok' && a[14] !== undefined) return period === '7' ? a[16] : a[14];
      if (pl === 'instagram' && a[15] !== undefined) return period === '7' ? a[17] : a[15];
      return period === '7' ? a[6][5] : a[5];
    };
    const dlt = (a) => (a[6][4] > 0 ? (a[6][5] - a[6][4]) / a[6][4] : 0);
    const set = (patch) => this.setF(Object.assign({ open, market, niches, sort, period, platform, menuX: st.menuX }, patch));
    const pickSort = (k) => set({ sortBy: k, dir: k === sortBy ? (dir === 'asc' ? 'desc' : 'asc') : (k === 'name' ? 'asc' : 'desc'), open: '' });
    // Une app passe les filtres f (marché, niches, plateforme, onglet « Nouvelles ») ; sc : la liste est déjà celle du pays.
    const keepA = (a, f, sc) => okM(a, f.market, sc) && okN(a, f.niches) && (f.platform === 'ALL' || views(a, f.platform) > 0) && (f.sort !== 'nouvelles' || isNew(a));
    const cur = { market, niches, platform, sort };
    let list = A.filter((a) => keepA(a, cur));
    // Tri : celui choisi (menu ou en-tête), sinon celui de l'onglet ; l'ordre, sinon décroissant (A → Z pour le nom).
    const sortBy0 = this.fv('sortBy'), dir0 = this.fv('dir');
    const sortBy = ['views', 'progress', 'accounts', 'ppw', 'best', 'arrival', 'name'].indexOf(sortBy0) >= 0 ? sortBy0 : (sort === 'accel' ? 'progress' : 'views');
    const dir = dir0 === 'asc' || dir0 === 'desc' ? dir0 : (sortBy === 'name' ? 'asc' : 'desc');
    const KEY = { views: (a) => views(a), progress: dlt, accounts: (a) => Number(a[3]) || 0, ppw: (a) => Number(a[4]) || 0, best: (a) => a[21] || parseFloat(String(a[7]).replace(/\s/g, '').replace(',', '.')) || 0,
      arrival: (a) => a[22] || 0, name: (a) => String(a[0]).toLowerCase() };
    list = list.slice().sort((x, y) => { const p = KEY[sortBy](x), q = KEY[sortBy](y); const c = typeof p === 'string' ? p.localeCompare(q, 'fr') : p - q; return dir === 'asc' ? c : -c; });
    // Icônes : une par niche, par onglet et par filtre (style des en-têtes : trait 1,8).
    const NIC = { 'Rencontres': 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', 'Bien-être mental': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14s1.3 1.8 3.5 1.8 3.5-1.8 3.5-1.8M9 9.5h.01M15 9.5h.01', 'Finance': 'M12 2v20M17 6H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6', 'Productivité': 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11', 'Création de contenu': 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', 'Séduction IA': 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', 'Couple': 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
      'Études': 'M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7', 'Jalousie et ex': 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'Side hustle': 'M3 17l6-6 4 4 8-8M15 7h6v6', 'Langues': 'M4 5h8M8 3v2M5 9c1.5 3 4 5 7 6M11 5c-1 4-3.5 7-7 9M13 21l4-9 4 9M14.5 18h5', 'Foi': 'M12 3v18M7 8h10',
      'Social et loisirs': 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c1-4 4-6 7-6s6 2 7 6M16 3.5a4 4 0 0 1 0 7.5M22 21c-.6-2.6-2-4.4-4-5.3', 'Santé et physique': 'M3 12h4l3-8 4 16 3-8h4', 'Beauté IA': 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z' };
    const NIC0 = 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z';
    const mkList = (a) => { const md = MKD[a[0]]; const l = md ? md.map((m) => [m[0], m[2], m[1]]) : a[2].map((c) => [c, null, c]);
      // La ligne garde ses 2 premiers pays, sans repère pour le reste (demande du 14/11) : les parts
      // complètes sont dans l'aperçu et sur la fiche.
      const k = l.filter((m) => m[1] !== null || m[0] !== 'XX');
      return k.slice(0, 2).map(([c, p, t]) => ({ c, p: p !== null && p !== undefined ? this.num(p + '\u202f%') : '', t })); };
    const mkText = (a) => { const md = MKD[a[0]]; const l = md ? md.map((m) => [m[0], m[2]]) : a[2].map((c) => [c, null]);
      return l.filter((m) => m[1] !== null || m[0] !== 'XX').slice(0, 2).map(([c, p]) => (c === 'XX' ? $T('Pays inconnu', "Unknown country") : c) + (p !== null && p !== undefined ? ' ' + p + '\u202f%' : '')).join(' · '); };
    // Les lignes ne dépendent que des données et des filtres : ouvrir ou fermer un aperçu ne les recalcule pas
    // (519 lignes, ~13 ms par clic avant le 20/11) ; seule la ligne de l'app ouverte change de fond.
    // Rendu progressif (20/11) : 40 lignes d'abord, 60 de plus quand le bas du tableau approche (sentinelle
    // observée, voir componentDidMount). Dessiner les ~520 lignes d'un coup gelait l'écran 260 à 640 ms à chaque
    // changement d'onglet ou retour sur Apps ; seules les lignes dessinées sont calculées. « Affichées » garde le total.
    const limit = st.limit || 40;
    // La plage personnalisée en fait partie : sans elle, passer de 7 à 14 jours gardait les vues de la plage d'avant.
    const rowsKey = [SRC, D, market, niches.join('|'), sort, sortBy, dir, period, range ? range.a + '_' + range.b : '', platform, limit];
    const sameRows = !!this.rowsKey && this.rowsKey.every((v, k) => v === rowsKey[k]);
    const rowsBase = sameRows ? this.rowsBase : list.slice(0, limit).map((a, i) => {
      const w = a[6];
      const max = Math.max.apply(null, w) || 1;
      const pts = w.map((v, j) => [3 + j * (124 / 5), 36 - (v / max) * 30]);
      const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
      const d = dlt(a);
      const up = d >= 0;
      return {
        rank: String(i + 1).padStart(2, '0'), n: a[0], niche: this.trd(a[1]), nicheIc: NIC[a[1]] || NIC0, mkText: mkText(a),
        mks: market !== 'ALL' ? [{ c: market, p: (a[25] === null || a[25] === undefined ? '' : $T('{p}\u202f% de ses vues', "{p}% of its views", { p: a[25] < 1 ? $T('<\u202f1', "<1") : a[25] })), t: (MKS.filter((m) => m[0] === market)[0] || [0, market])[1] }] : mkList(a),
        net: $P('{a} comptes · {v} vidéo / sem.', '{a} comptes · {v} vidéos / sem.', "{a} accounts · {v} video / wk", "{a} accounts · {v} videos / wk", Number(a[4]), { a: Number(a[3]).toLocaleString($loc()), v: Number(a[4]).toLocaleString($loc()) }),
        // Placements payés : sur leur propre ligne, en pastille dorée comme partout (18/11 : collés au sous-titre, ils débordaient sur la colonne des pays).
        plc: a[27] > 0 ? $P('{n} placement payé', '{n} placements payés', "{n} paid placement", "{n} paid placements", a[27]) : '',
        count: typeof a[20] === 'number' && a[20] > 0 ? a[20].toLocaleString($loc()) : '', countWord: $P('vidéo en 30 jours', 'vidéos en 30 jours', "video in 30 days", "videos in 30 days", a[20]), v30: vm(views(a)),
        delta: $T('{d}\u202f% cette semaine', "{d}% this week", { d: (up ? '+' : '−') + Math.round(Math.abs(d) * 100) }), dInk: up ? 'var(--accent)' : 'var(--ink-faint)',
        line, area: line + ' L127 40 L3 40 Z', ex: pts[5][0].toFixed(1), ey: pts[5][1].toFixed(1), gid: 'apl' + i,
        stroke: up ? '#4C9AFF' : '#8A93A3',
        best: a[7],
        thumbs: a[8].map((src, j) => ({ src, v: a[9][j], t: T[(i + j) % T.length], href: videoOf(a, j), paid: !!(a[26] && a[26][j]), car: a[29] && a[29][j] ? String(a[29][j]) : '' })).filter((t) => t.src),
        kindL: ({ app: 'App', saas: 'SaaS', jeu_mobile: $T('Jeu mobile', "Mobile game") })[a[28]] || '',
        logo: a[10] || false, nologo: !a[10], blank: a[10] ? '' : 'sw-app-blank',
        bg: 'transparent', pvKey: a[0],
        // Glisser vers un dossier (src/app/drag.js) : ce que la ligne range, comme « Garder dans un dossier » du panneau.
        slug: a[11] || a[0], icon: a[10] || '',
        open: () => this.setState({ pv: a[0], open: '' })
      };
    });
    if (!sameRows) { this.rowsKey = rowsKey; this.rowsBase = rowsBase; }
    if (!this.setMore) this.setMore = (el) => { if (this.moreEl && this.moreIo) this.moreIo.unobserve(this.moreEl); this.moreEl = el; if (el && this.moreIo) this.moreIo.observe(el); };
    const rows = st.pv ? rowsBase.map((r) => (r.pvKey === st.pv ? Object.assign({}, r, { bg: 'var(--accent-soft)' }) : r)) : rowsBase;
    const mLabel = MKS.filter((m) => m[0] === market)[0][1];
    const nLabel = niches.length === 0 ? 'Toutes' : (niches.length === 1 ? niches[0] : niches.length + ' niches');
    const BIC = { marche: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z', niche: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01', plateforme: 'M4 5h16v14H4zM10 9l5 3-5 3z' };
    // Le menu s'ouvre sous le filtre cliqué (sa position dans la rangée).
    const mkBar = (key, k, v, extra) => Object.assign({ key, k, v, d: BIC[key], open: open === key ? 'true' : 'false', flag: false, more: false, active: 'false' }, extra || {}, {
      toggle: (e) => { const el = e && e.currentTarget; set({ open: open === key ? '' : key, mq: '', mh: null, menuX: el && typeof el.offsetLeft === 'number' ? el.offsetLeft : null }); } });
    const PL = { ALL: $T('Toutes', "All"), tiktok: 'TikTok', instagram: 'Instagram' };
    // Le bouton dit le choix : drapeau du marché, première niche et « +N », plateforme ; fond d'accent quand un filtre est posé.
    const bar = [mkBar('marche', $T('Marché', "Market"), market === 'ALL' ? $T('Tous', "All") : mLabel, { flag: market === 'ALL' ? false : market, active: market === 'ALL' ? 'false' : 'true' }),
      mkBar('niche', $T('Niche', "Niche"), niches.length ? this.trd(niches[0]) : $T('Toutes', "All"), { more: niches.length > 1 ? '+' + (niches.length - 1) : false, active: niches.length ? 'true' : 'false' }),
      mkBar('plateforme', $T('Plateforme', "Platform"), PL[platform], { active: platform === 'ALL' ? 'false' : 'true' })];
    const chips = [];
    if (market !== 'ALL') chips.push({ label: mLabel, clear: () => set({ market: 'ALL' }) });
    niches.forEach((n) => chips.push({ label: this.trd(n), clear: () => set({ niches: niches.filter((x) => x !== n) }) }));
    if (platform !== 'ALL') chips.push({ label: PL[platform], clear: () => set({ platform: 'ALL' }) });
    const radio = (on) => ({ radius: '50%', box: on ? '#4C9AFF' : 'var(--line-strong)', fill: on ? '#4C9AFF' : 'transparent', tick: on ? '#05070C' : 'transparent' });
    const check = (on) => ({ radius: '5px', box: on ? '#4C9AFF' : 'var(--line-strong)', fill: on ? '#4C9AFF' : 'transparent', tick: on ? '#05070C' : 'transparent' });
    const fold = (t) => Array.from(String(t)).map((c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().charAt(0) || c).join('');
    const fq = fold(mq.trim());
    const keep = (label) => !fq || fold(label).indexOf(fq) >= 0;
    const hit = (label) => { const i = fq ? fold(label).indexOf(fq) : -1; return i < 0 ? { pre: label, hit: false, post: '' } : { pre: label.slice(0, i), hit: label.slice(i, i + fq.length), post: label.slice(i + fq.length) }; };
    const menuLeft = (dflt) => (typeof st.menuX === 'number' ? st.menuX + 'px' : dflt);
    let menu = { on: false, items: [], left: '0px', title: '', search: '', w: '360px', kind: '', multi: 'false' };
    let mp = { name: '', flag: false, all: false, apps: '', views: '', niches: [], tops: [] };
    const hov = (k) => () => { if ((this.state || {}).mh !== k) this.setState({ mh: k }); };
    if (open === 'marche') {
      // F3 (maquette du 20/11) : la liste à gauche, l'aperçu du pays survolé à droite ; un clic choisit et ferme.
      const items = MKS.filter((m) => keep(m[1])).map((m) => { const n = m[0] === 'ALL' ? (D && D.apps ? D.apps.length : A.length) : (MAPPS && MAPPS[m[0]] !== undefined ? MAPPS[m[0]] : A.filter((r) => a2has(r, m[0])).length); const on = market === m[0];
        return Object.assign({ key: m[0], shape: 'radio', flag: m[2] || false, globe: m[0] === 'ALL', ic: false, n: $P('{n} app', '{n} apps', "{n} app", "{n} apps", n), sel: on ? 'true' : 'false', dis: 'false', o: n === 0 ? 0.45 : 1, hover: hov(m[0]), pick: () => set({ market: m[0], open: '', mh: null }) }, hit(m[1])); });
      menu = { on: true, kind: 'marche', multi: 'false', w: '760px', left: menuLeft('0px'), title: $T('Marché', "Market"), search: $T('Chercher un pays', "Search countries"), head: fq ? false : $T('Les plus suivis', "Most apps first"), foot: false, preview: true,
        hasQ: !!fq, q: mq.trim(), empty: items.length === 0, items };
      mp = this.marketPreview(D, st.mh || market, MKS, MAPPS);
    } else if (open === 'niche') {
      // F2 : plusieurs choix, gardés en pastilles en haut ; la recherche surligne ce qu'elle trouve.
      const items = NIS.filter((nm) => keep(this.trd(nm))).map((nm) => { const n = A.filter((r) => okM(r, market) && r[1] === nm).length; const on = niches.indexOf(nm) >= 0;
        return Object.assign({ key: nm, shape: 'check', flag: false, globe: false, ic: NIC[nm] || NIC0, n: $P('{n} app', '{n} apps', "{n} app", "{n} apps", n), sel: on ? 'true' : 'false', dis: 'false', o: n === 0 ? 0.45 : 1, hover: null,
          pick: () => set({ niches: on ? niches.filter((x) => x !== nm) : niches.concat([nm]) }) }, hit(this.trd(nm))); });
      menu = { on: true, kind: 'niche', multi: 'true', w: '400px', left: menuLeft('190px'), title: $T('Niche', "Niche"), search: $T('Chercher une niche', "Search niches"), head: false, foot: true, preview: false,
        tray: true, noPick: niches.length === 0, picked: niches.map((nm) => ({ label: this.trd(nm), ic: NIC[nm] || NIC0, clear: () => set({ niches: niches.filter((x) => x !== nm) }) })),
        clearable: true, canClear: niches.length ? 'true' : 'false', clearAll: () => set({ niches: [] }), note: false,
        hasQ: !!fq, q: mq.trim(), empty: items.length === 0, items };
    } else if (open === 'plateforme') {
      // F1 : un seul choix, logos des plateformes ; YouTube Shorts est annoncé, pas encore choisissable.
      const items = [['ALL', $T('Toutes', "All")], ['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['youtube', 'YouTube Shorts']].filter((p) => keep(p[1])).map((p) => { const on = platform === p[0]; const soon = p[0] === 'youtube';
        return Object.assign({ key: p[0], shape: 'radio', flag: false, globe: false, ic: false, all: p[0] === 'ALL', tiktok: p[0] === 'tiktok', insta: p[0] === 'instagram', yt: soon, soon, n: '', sel: on ? 'true' : 'false', dis: soon ? 'true' : 'false', o: soon ? 0.55 : 1, hover: null,
          pick: soon ? () => {} : () => set({ platform: p[0] }) }, hit(p[1])); });
      menu = { on: true, kind: 'plateforme', multi: 'false', w: '372px', left: menuLeft('380px'), title: $T('Plateforme', "Platform"), search: $T('Chercher une plateforme', "Search platforms"), head: false, foot: true, preview: false,
        note: $T('Les vues ne comptent que la plateforme choisie.', "Views only count the chosen platform."), hasQ: !!fq, q: mq.trim(), empty: items.length === 0, items };
    }
    const SIC = { vues: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', accel: 'M3 17l6-6 4 4 8-8M15 7h6v6', nouvelles: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z' };
    const sorts = [['vues', $T('Les plus vues', "Most viewed")], ['accel', $T('Qui accélèrent', "Rising")], ['nouvelles', $T('Nouvelles', "New")]].map((s) => { const on = s[0] === sort;
      return { l: s[1], d: SIC[s[0]], on: on ? 'true' : 'false', bg: on ? 'rgba(255,255,255,0.10)' : 'transparent', ink: on ? 'var(--ink)' : 'var(--ink-muted)', fw: on ? '600' : '500', ic: on ? 'var(--accent)' : 'var(--ink-faint)', pick: () => set({ sort: s[0], sortBy: null, dir: null }) }; });
    const periods = [['7', $T('7 j', "7d")], ['30', $T('30 j', "30d")]].map((p) => { const on = p[0] === period;
      return { l: p[1], on: on ? 'true' : 'false', bg: on ? 'rgba(255,255,255,0.10)' : 'transparent', ink: on ? 'var(--ink)' : 'var(--ink-muted)', fw: on ? '600' : '400', pick: () => set({ period: p[0], open: '' }) }; });
    const pa = A.filter((a) => a[0] === st.pv)[0];
    let pv = { on: false };
    let ajItem = null;
    // Suivre une app : sur le site, follows.apps (saved) par slug ; sur le canevas, l'état local par nom.
    const P = this.props || {};
    const live = typeof P.saved === 'function' && typeof P.save === 'function';
    const fw = live ? P.saved('follows') : null;
    const followed = (a) => (live ? !!(fw && a[11] && (fw.apps || []).indexOf(a[11]) >= 0) : !!(st.follow || {})[a[0]]);
    const toggleFollow = (a) => {
      if (!live) return this.setState({ follow: Object.assign({}, (this.state || {}).follow || {}, { [a[0]]: !followed(a) }) });
      const cur = P.saved('follows');
      if (cur === undefined || !a[11]) return;
      const next = Object.assign({ apps: [], creators: [], formats: [] }, cur || {});
      const l = next.apps || [];
      next.apps = l.indexOf(a[11]) >= 0 ? l.filter((x) => x !== a[11]) : [a[11]].concat(l);
      P.save('follows', next);
    };
    if (pa) {
      const w = pa[6]; const mx = Math.max.apply(null, w) || 1;
      const pts = w.map((v, j) => [6 + j * (424 / 5), 66 - (v / mx) * 58]);
      const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
      const d = pa[6][4] > 0 ? (pa[6][5] - pa[6][4]) / pa[6][4] : null;
      const md = MKD[pa[0]];
      const at = D && D.updatedAt ? D.updatedAt : null;
      const day = (ms) => new Date(ms).toLocaleDateString($loc(), { day: '2-digit', month: '2-digit' });
      const labels = w.map((_, j) => ({ t: j === 5 ? $T('Cette sem.', "This wk") : at ? day(at - (6 - j) * 7 * 86400000) : $T('S−{n}', "W−{n}", { n: 5 - j }), ink: j === 5 ? '#FFFFFF' : '#8A93A3', fw: j === 5 ? '600' : '400' }));
      // Sa place : dans sa niche (au moins 2 apps, pas « Autres »), sinon parmi toutes les apps du Radar.
      let pool = A.filter((a) => a[1] === pa[1]);
      const inNiche = pa[1] && pa[1] !== 'Autres' && pool.length >= 2;
      if (!inNiche) pool = A;
      pool = pool.slice().sort((x, y) => y[5] - x[5]);
      const at1 = pool.indexOf(pa);
      const hatchB = 'repeating-linear-gradient(135deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 6px), rgba(255,255,255,0.04)';
      const shown = at1 < 6 ? pool.slice(0, 6) : pool.slice(0, 5).concat([pa]);
      const bars = shown.map((a) => ({ title: $T('{a} : {v} vues', "{a}: {v} views", { a: a[0], v: vm(a[5]) }), h: Math.max(3, Math.round((a[5] / (pool[0][5] || 1)) * 100)) + '%',
        bg: a === pa ? 'linear-gradient(180deg, #4C9AFF, #0B6FE0)' : hatchB }));
      const t10 = typeof pa[18] === 'number' && pa[3] > 10 ? pa[18] : null;
      const t0 = pa[19] || null;
      const v1 = pa[8][0] ? { cover: pa[8][0], views: $T('{v} vues', "{v} views", { v: pa[9][0] }), href: videoOf(pa, 0), x: t0 && t0.x ? $T('{x} sa normale', "{x} its usual", { x: xf(t0.x) }) : '',
        who: t0 && t0.handle ? '@' + t0.handle : '', aria: t0 && t0.handle ? $T('Lire la vidéo de @{h}', "Play @{h}’s video", { h: t0.handle }) : $T('Lire la vidéo', "Play video"), paid: !!(pa[26] && pa[26][0]) } : null;
      pv = { on: true, n: pa[0], niche: this.trd(pa[1]), logo: pa[10] || false, nologo: !pa[10], blank: pa[10] ? '' : 'sw-app-blank',
        vLabel: $T('Vues sur 30 jours', "Views over 30 days"), v30: vm(pa[5]), week: vm(w[5]),
        delta: d === null ? '' : this.num((d >= 0 ? '+' : '−') + Math.round(Math.abs(d) * 100) + '\u202f%'),
        dBg: d !== null && d >= 0 ? 'var(--accent-soft)' : 'rgba(255,255,255,0.09)', dInk: d !== null && d >= 0 ? 'var(--accent)' : 'var(--ink-soft)',
        line, area: line + ' L430 72 L6 72 Z', labels,
        rank: at1 >= 0 ? $T('N°{n}', "#{n}", { n: at1 + 1 }) : '—', rankOf: inNiche ? (/^[AEÉÈÊIÎOUYH]/.test(pa[1]) ? $P('sur {n} app d’{niche}', 'sur {n} apps d’{niche}', "of {n} {niche} app", "of {n} {niche} apps", pool.length, { niche: this.trd(pa[1]) }) : $P('sur {n} app de {niche}', 'sur {n} apps de {niche}', "of {n} {niche} app", "of {n} {niche} apps", pool.length, { niche: this.trd(pa[1]) })) : $P('sur {n} app du Radar', 'sur {n} apps du Radar', "of {n} Radar app", "of {n} Radar apps", pool.length), bars,
        acc: Number(pa[3]).toLocaleString($loc()), accLabel: $P('compte', 'comptes', "account", "accounts", pa[3]),
        hasTop10: t10 !== null, top10: this.num(Math.round((t10 || 0) * 100) + '\u202f%'),
        waffle: Array.from({ length: 20 }, (_, c) => ({ bg: c < Math.round((t10 || 0) * 20) ? '#4C9AFF' : 'rgba(255,255,255,0.08)' })),
        hasTop: !!v1, top: v1 || {},
        rows: v1 ? 'minmax(0, 1.2fr) minmax(0, 1.06fr) minmax(0, 0.86fr) minmax(0, 0.88fr)' : 'minmax(0, 1.3fr) minmax(0, 1.06fr) minmax(0, 0.88fr)',
        ppw: Number(pa[4]).toLocaleString($loc()), best: pa[7] && pa[7] !== '—' ? pa[7] : '',
        mkd: (() => {
          const l = (md || []).filter((m) => m[2] !== null), top = l.length === 3 ? l : l.slice(0, 2), rest = l.slice(top.length);
          const out = top.map((m, n) => ({ c: m[0], l: m[1], full: m[1], p: this.num(m[2] + '\u202f%'), w: m[2] + '%', flex: m[2] + ' 1 0%', bg: n === 0 ? '#4C9AFF' : 'rgba(76,154,255,0.55)', stack: false, fl: [] }));
          if (rest.length) { const rp = rest.reduce((n, m) => n + m[2], 0);
            out.push({ c: '', l: $T('{n} autres pays', "{n} other countries", { n: rest.length }), full: this.num(rest.map((m) => m[1] + ' ' + m[2] + '\u202f%').join(', ')), p: this.num(rp + '\u202f%'), w: rp + '%', flex: rp + ' 1 0%', bg: 'rgba(255,255,255,0.28)',
              stack: true, fl: rest.slice(0, 3).map((m, j) => ({ c: m[0], ml: j ? '-6px' : '0' })) }); }
          return out; })(),
        href: ficheOf(pa),
        followLabel: followed(pa) ? $T('Suivie', "Following") : $T('Suivre', "Follow"), followOn: followed(pa) ? 'true' : 'false', followYes: followed(pa), followNo: !followed(pa),
        followTitle: followed(pa) ? $T('Tu suis {a} : elle est dans « Apps suivies » sur ton accueil. Clique pour ne plus la suivre.', "You follow {a}: it’s under “Following” on Home. Click to unfollow.", { a: pa[0] }) : $T('Suivre {a} : elle apparaîtra dans « Apps suivies » sur ton accueil.', "Follow {a}: it’ll show up under “Following” on Home.", { a: pa[0] }),
        follow: () => toggleFollow(pa) };
      ajItem = { kind: 'app', id: pa[11] || pa[0], label: pa[0], cover: pa[10] || null };
    }
    // ── Tri : menu, ordre, en-têtes ──
    const SLAB = { views: period === 'custom' ? $T('Vues · {r}', "Views · {r}", { r: rangeLabel }) : (period === '7' ? $T('Vues · 7 j', "Views · 7d") : $T('Vues · 30 j', "Views · 30d")), progress: $T('Progression', "Growth"), accounts: $T('Comptes', "Accounts"), ppw: $T('Vidéos / sem.', "Videos / wk"), best: $T('Meilleure', "Best"), arrival: $T('Arrivée', "Date added"), name: $T('Nom', "Name") };
    const SOPT = [['views', $T('Vues sur la période', "Views in the period"), 'M3 3v18h18M7 15l4-4 3 3 5-6'], ['progress', $T('Progression de la semaine', "Growth this week"), 'M3 17l6-6 4 4 8-8M15 7h6v6'],
      ['accounts', $T('Comptes qui la poussent', "Accounts promoting it"), 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c1-4 4-6 7-6s6 2 7 6M16 3.5a4 4 0 0 1 0 7.5M22 21c-.6-2.6-2-4.4-4-5.3'],
      ['ppw', $T('Vidéos par semaine', "Videos per week"), 'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4'], ['best', $T('Meilleure vidéo (× sa normale)', "Best video (× its usual)"), 'M13 2L4 14h7l-1 8 9-12h-7z'],
      ['arrival', $T('Arrivée dans le Radar', "Date added to the Radar"), 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4'], ['name', $T('Nom de l’app', "App name"), 'M4 18l4-12 4 12M5.5 14h5M14 6h6l-6 12h6']];
    const DOWN = 'M12 5v14M6 13l6 6 6-6', UPA = 'M12 19V5M6 11l6-6 6 6';
    const sortMenu = { on: open === 'tri',
      items: SOPT.map(([k, l, d]) => { const on = k === sortBy; return { l, d, on, sel: on ? 'true' : 'false', bg: on ? 'var(--accent-soft)' : 'transparent', fw: on ? '600' : '500', ic: on ? 'var(--accent)' : 'var(--ink-faint)', pick: () => set({ sortBy: k, dir: k === 'name' ? 'asc' : 'desc', open: '' }) }; }),
      dirs: [['desc', $T('Décroissant', "Descending"), DOWN], ['asc', $T('Croissant', "Ascending"), UPA]].map(([k, l, d]) => { const on = k === dir; return { l, d, sel: on ? 'true' : 'false', bg: on ? 'rgba(255,255,255,0.10)' : 'transparent', ink: on ? 'var(--ink)' : 'var(--ink-muted)', fw: on ? '600' : '400', pick: () => set({ dir: k }) }; }) };
    const sortBtn = { open: open === 'tri' ? 'true' : 'false', bg: open === 'tri' ? 'var(--tab-on)' : 'var(--track)', edge: open === 'tri' ? 'var(--accent-edge)' : 'var(--line)', ic: open === 'tri' ? 'var(--accent)' : 'var(--ink-faint)',
      dirD: dir === 'asc' ? UPA : DOWN, toggle: () => set({ open: open === 'tri' ? '' : 'tri' }) };
    const hcol = (k) => { const on = sortBy === k; return { aria: on ? (dir === 'asc' ? 'ascending' : 'descending') : 'none', pick: () => pickSort(k), ink: on ? 'var(--ink)' : 'var(--ink-muted)', fw: on ? '600' : '500', ic: on ? 'var(--accent)' : 'var(--ink-faint)',
      sBg: on ? 'var(--accent-soft)' : 'transparent', sInk: on ? 'var(--accent)' : 'var(--ink-faint)', sD: on ? (dir === 'asc' ? UPA : DOWN) : 'M8 9l4-4 4 4M8 15l4 4 4-4' }; };
    const hd = { name: hcol('name'), views: hcol('views'), best: hcol('best') };
    // ── Période personnalisée : calendrier sur l'historique (42 jours) ──
    const draft = st.draft && typeof st.draft.a === 'number' ? st.draft : (range || { a: NDAYS - 30, b: NDAYS - 1 });
    const endDow = (dayDate(NDAYS - 1).getUTCDay() + 6) % 7;
    const PRE = [[$T('7 derniers jours', "Last 7 days"), NDAYS - 7, NDAYS - 1], [$T('14 derniers jours', "Last 14 days"), NDAYS - 14, NDAYS - 1], [$T('30 derniers jours', "Last 30 days"), NDAYS - 30, NDAYS - 1],
      [$T('Cette semaine', "This week"), NDAYS - 1 - endDow, NDAYS - 1], [$T('La semaine dernière', "Last week"), NDAYS - 8 - endDow, NDAYS - 2 - endDow], [$T('Tout l’historique', "Full history"), 0, NDAYS - 1]];
    const isPre = (p) => draft.b !== null && draft.a === p[1] && draft.b === p[2];
    const anyPre = PRE.some(isPre);
    const LONG = new Intl.DateTimeFormat($loc(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    const MONTHS = [$T('Janvier', "January"), $T('Février', "February"), $T('Mars', "March"), $T('Avril', "April"), $T('Mai', "May"), $T('Juin', "June"), $T('Juillet', "July"), $T('Août', "August"), $T('Septembre', "September"), $T('Octobre', "October"), $T('Novembre', "November"), $T('Décembre', "December")];
    const last = dayDate(NDAYS - 1), first = dayDate(0);
    const monthsSpan = (last.getUTCFullYear() - first.getUTCFullYear()) * 12 + last.getUTCMonth() - first.getUTCMonth(); // 1 ou 2
    const shift = Math.max(-(monthsSpan - 1), Math.min(0, st.calShift || 0));
    const pickDay = (i) => { const d = draft; const next = d.b === null ? (i < d.a ? { a: i, b: d.a } : { a: d.a, b: i }) : { a: i, b: null }; this.setState({ draft: next }); };
    const mkMonth = (y, m, isFirst) => {
      const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, nd = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      const cells = [];
      for (let k = 0; k < lead; k++) cells.push({ n: '', on: false, off: true, band: 'transparent', bandR: '0', ink: 'transparent' });
      for (let d = 1; d <= nd; d++) {
        const i = Math.round(Date.UTC(y, m, d) / 864e5) - (dayEnd - NDAYS + 1), dow = (lead + d - 1) % 7;
        const ok = i >= 0 && i < NDAYS, b = draft.b === null ? draft.a : draft.b;
        const edge = i === draft.a || i === b, inR = i >= draft.a && i <= b;
        const l = i === draft.a || dow === 0 || d === 1, r = i === b || dow === 6 || d === nd;
        cells.push({ n: String(d), on: ok, off: !ok, sel: edge ? 'true' : 'false', aria: LONG.format(new Date(Date.UTC(y, m, d))), pick: () => pickDay(i),
          band: ok && inR && draft.b !== null ? 'rgba(76,154,255,0.14)' : 'transparent', bandR: (l ? '18px ' : '0 ') + (r ? '18px 18px ' : '0 0 ') + (l ? '18px' : '0'),
          dot: ok && edge ? 'linear-gradient(180deg, #4C9AFF, #0B6FE0)' : 'transparent', fw: edge ? '700' : '500',
          ink: !ok ? 'rgba(138,147,163,0.35)' : edge ? '#FFFFFF' : inR ? 'var(--ink)' : 'var(--ink-soft)', ring: i === NDAYS - 1 && !edge ? 'inset 0 0 0 1px var(--line-strong)' : 'none' });
      }
      const canPrev = isFirst && shift > -(monthsSpan - 1), canNext = !isFirst && shift < 0;
      return { t: MONTHS[m] + ' ' + y, cells, prev: canPrev, noPrev: !canPrev, next: canNext, noNext: !canNext };
    };
    const m2 = new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + shift, 1)), m1 = new Date(Date.UTC(m2.getUTCFullYear(), m2.getUTCMonth() - 1, 1));
    const nDays = draft.b === null ? 1 : draft.b - draft.a + 1;
    const cal = { on: open === 'periode',
      presets: PRE.map((p) => { const on = isPre(p); return { l: p[0], on, sel: on ? 'true' : 'false', bg: on ? 'var(--accent-soft)' : 'transparent', fw: on ? '600' : '500', ink: on ? 'var(--ink)' : 'var(--ink-soft)', pick: () => this.setState({ draft: { a: p[1], b: p[2] } }) }; })
        .concat([{ l: $T('Personnalisée', "Custom"), on: !anyPre, sel: !anyPre ? 'true' : 'false', bg: !anyPre ? 'var(--accent-soft)' : 'transparent', fw: !anyPre ? '600' : '500', ink: !anyPre ? 'var(--ink)' : 'var(--ink-soft)', pick: () => {} }]),
      aTxt: LONG.format(dayDate(draft.a)), bTxt: draft.b === null ? $T('Choisis le dernier jour', "Pick the last day") : LONG.format(dayDate(draft.b)),
      aEdge: draft.b === null ? 'var(--line)' : 'var(--accent-edge)', bEdge: draft.b === null ? 'var(--accent-edge)' : 'var(--line)',
      months: [mkMonth(m1.getUTCFullYear(), m1.getUTCMonth(), true), mkMonth(m2.getUTCFullYear(), m2.getUTCMonth(), false)],
      dow: (this.lang === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['L', 'M', 'M', 'J', 'V', 'S', 'D']).map((l) => ({ l })),
      prevM: () => this.setState({ calShift: shift - 1 }), nextM: () => this.setState({ calShift: shift + 1 }),
      count: $P('{n} jour', '{n} jours', "{n} day", "{n} days", nDays), since: LONG.format(first).replace(/^\S+ /, ''),
      apply: () => set({ period: 'custom', dates: isoOf(draft.a) + '_' + isoOf(draft.b === null ? draft.a : draft.b), open: '', draft: null }) };
    const cust = { on: period === 'custom' ? 'true' : 'false', open: open === 'periode' ? 'true' : 'false', l: period === 'custom' ? rangeLabel : $T('Du … au …', "From … to …"),
      bg: period === 'custom' ? 'var(--accent-soft)' : 'transparent', ink: period === 'custom' ? 'var(--ink)' : 'var(--ink-muted)', fw: period === 'custom' ? '600' : '400', ic: period === 'custom' ? 'var(--accent)' : 'currentColor',
      toggle: () => set({ open: open === 'periode' ? '' : 'periode', draft: range || { a: NDAYS - 30, b: NDAYS - 1 }, calShift: 0 }) };
    const perEdge = open === 'periode' ? 'var(--accent-edge)' : 'transparent';
    // ── Filtres sans résultat (maquette V3 du 20/11) : un filtre de moins, compté sur la liste déjà chargée ──
    // Sans un filtre, la liste serait celle d'un autre document (« apps:FR » sans la plateforme, « apps@instagram » sans le
    // pays) : la liste affichée si c'est la même, sinon celle de tous les pays (« apps », toujours ouverte), filtrée comme
    // quand la liste du pays manque (pays des comptes, vues de la plateforme). Exact sans pays ni plateforme ; sinon un
    // minimum : une app comptée ici est dans la liste qu'on obtient.
    let vz = this.voidVals('', [], []);
    if (!list.length) {
      const keyOf = (f) => 'apps' + (f.market !== 'ALL' ? ':' + f.market : '') + (f.platform !== 'ALL' ? '@' + f.platform : '');
      const rowsOf = (key) => {
        if (key === srcKey || !(D && D.apps)) return [A, scoped];
        if (SRC === D) return [A, false];
        if (!this.dRows || this.dRows.D !== D) this.dRows = { D, A: D.apps.map(toRow) };
        return [this.dRows.A, false];
      };
      const posed = [];
      if (market !== 'ALL') posed.push({ key: 'm', name: mLabel, where: inM(mLabel), all: $T('tous marchés', "all markets"), chips: [{ label: mLabel, flag: market, ic: false }], patch: { market: 'ALL' } });
      if (niches.length) posed.push({ key: 'niche', name: niches.map((n) => this.trd(n)).join(', '), frag: niches.map((n) => this.trd(n)).reduce((x, y) => $T('{a} ou {b}', "{a} or {b}", { a: x, b: y })), all: $T('toutes niches', "all niches"), chips: niches.map((n) => ({ label: this.trd(n), flag: false, ic: NIC[n] || NIC0 })), patch: { niches: [] } });
      if (platform !== 'ALL') posed.push({ key: 'pl', name: PL[platform], where: $T('sur {p}', "on {p}", { p: PL[platform] }), all: $T('toutes plateformes', "all platforms"), chips: [{ label: PL[platform], flag: false, ic: BIC.plateforme }], patch: { platform: 'ALL' } });
      if (sort === 'nouvelles') posed.push({ key: 'new', name: $T('Nouvelles', "New"), desc: $T('nouvelles seulement', "new only"), all: $T('pas seulement les nouvelles', "not just new ones"), chips: [{ label: $T('Nouvelles', "New"), flag: false, ic: SIC.nouvelles }], patch: { sort: 'vues', sortBy: null, dir: null } });
      posed.forEach((g) => { const f = Object.assign({}, cur, g.patch); const r = rowsOf(keyOf(f)); g.n = r[0].filter((a) => keepA(a, f, r[1])).length; g.drop = () => set(g.patch); });
      vz = this.voidVals(sort === 'nouvelles' ? $T('Aucune nouvelle app', "No new apps") : $T('Aucune app', "No apps"), posed, ['app', 'apps']);
    }
    return {
      lede: market === 'ALL' ? $T('Les apps que les réseaux de créateurs poussent, classées par vues.', "The apps that creator networks are promoting, ranked by views.") : $T('Les apps qui font le plus de vues {m} : vues, courbes et vidéos de ce pays seulement.', "The apps getting the most views {m}: views, charts and videos from this country only.", { m: inM(mLabel) }),
      releve: (() => { const S = this.props && typeof this.props.get === 'function' ? this.props.get('stats') : null; if (!S || !S.at) return ''; const d = new Date(S.at), t = d.toLocaleTimeString($loc(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }); return $T('Relevé le {d} à {t}.', "Updated {d} at {t}.", { d: d.toLocaleDateString($loc(), { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }), t: this.lang === 'en' ? t : t.replace(':', ' h ') }); })(), sortMenu, sortBtn, hd, cal, cust, perEdge,
      rows, more: list.length > limit, setMore: this.setMore, empty: list.length === 0, vz, total: list.length, shownLab: $P('Affichée', 'Affichées', "Showing", "Showing", list.length), totalLab: $P('{n} app', '{n} apps', "{n} app", "{n} apps", list.length), bar, chips, menu, sorts, periods, pv, ajItem,
      vlab: period === 'custom' ? $T('Vues · {r}', "Views · {r}", { r: rangeLabel }) : (period === '7' ? $T('Vues 7 j', "Views 7d") : $T('Vues 30 j', "Views 30d")), sortLabel: SLAB[sortBy],
      closeMenu: () => set({ open: '' }), onMq: (e) => this.setState({ mq: e.target.value }),
      clearMq: () => { if (this.menuInput) { this.menuInput.value = ''; this.menuInput.focus(); } this.setState({ mq: '' }); },
      mp,
      menuKeys: (e) => { if (e.key === 'Escape') { e.preventDefault(); set({ open: '' }); } },
      setMenu: (el) => { this.menuEl = el; }, setMenuInput: (el) => { this.menuInput = el; },
      closePv: () => this.setState({ pv: null, aj: false }), setPvClose: (el) => { this.pvClose = el; },
      pvKeys: (e) => { if (e.key === 'Escape' && !(this.state || {}).aj) { e.preventDefault(); this.setState({ pv: null }); } },
      clearAll: () => set({ market: 'ALL', niches: [], sort: 'vues', platform: 'ALL' })
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw", "style": "display: flex; flex-wrap: wrap; min-height: 1280px; background: var(--surface); color: var(--ink); font-family: var(--font-body);" },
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
          $h("header", { "style": "display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 20px; padding: 32px 32px 0;" },
            $h("div", { "style": "display: flex; flex-direction: column; gap: 6px;" },
              $h("h1", { "style": "margin: 0; font-family: var(--font-display); font-size: 40px; line-height: 1.05; font-weight: 700; letter-spacing: -0.04em;" },
                $T("Apps", "Apps")
              ),
              $h("p", { "style": "margin: 0; font-size: 15px; color: var(--ink-muted);" },
                $t($v.lede),
                ($v.releve) ? [
                  " ", $t($v.releve)
                ] : null
              )
            ),
            $h("div", { "role": "search", "class": "sw-search", "style": "flex: 0 1 440px; height: 48px; padding: 0 18px; border: 0; border-radius: 14px; background: var(--track); box-shadow: inset 0 0 0 1px var(--line); backdrop-filter: none; -webkit-backdrop-filter: none;" },
              $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
              ),
              $h("input", { "class": "sw-search-input", "onFocus": $v.openPal, "id": "qa", "type": "search", "aria-label": $T("Chercher une app", "Search apps"), "placeholder": $T("Chercher une app…", "Search apps…"), "style": "font-size: 15px;" })
            )
          ),
          $h("section", { "aria-label": $T("Classement et filtres", "Ranking and filters"), "style": "margin: 24px 32px 0; border-radius: 20px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge);" },
            $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 14px;" },
              $h("div", { "role": "tablist", "aria-label": $T("Classement", "Ranking"), "style": "display: flex; gap: 4px; flex-wrap: wrap;" },
                ($l($v.sorts)).map((s) => [
                  $h("button", { "type": "button", "role": "tab", "aria-selected": s?.on, "onClick": s?.pick, "style": `display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border: 0; border-radius: 10px; background: ${$t(s?.bg)}; color: ${$t(s?.ink)}; font: inherit; font-size: 14px; font-weight: ${$t(s?.fw)}; cursor: pointer;` },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t(s?.ic)};` },
                      $h("path", { "d": s?.d, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $t(s?.l)
                  )
                ])
              ),
              $h("div", { "style": "position: relative;" },
                $h("div", { "role": "tablist", "aria-label": $T("Période", "Period"), "style": `display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: var(--track); box-shadow: inset 0 0 0 1px ${$t($v.perEdge)};` },
                  ($l($v.periods)).map((p) => [
                    $h("button", { "type": "button", "role": "tab", "aria-selected": p?.on, "onClick": p?.pick, "style": `height: 30px; padding: 0 12px; border: 0; border-radius: 8px; background: ${$t(p?.bg)}; color: ${$t(p?.ink)}; font: inherit; font-size: 13px; font-weight: ${$t(p?.fw)}; cursor: pointer;` },
                      $t(p?.l)
                    )
                  ]),
                  $h("button", { "type": "button", "role": "tab", "data-menu-trigger": "true", "aria-selected": $v.cust?.on, "aria-expanded": $v.cust?.open, "aria-haspopup": "dialog", "onClick": $v.cust?.toggle, "style": `display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 12px; border: 0; border-radius: 8px; background: ${$t($v.cust?.bg)}; color: ${$t($v.cust?.ink)}; font: inherit; font-size: 13px; font-weight: ${$t($v.cust?.fw)}; cursor: pointer;` },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t($v.cust?.ic)};` },
                      $h("path", { "d": "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $t($v.cust?.l)
                  )
                ),
                ($v.cal?.on) ? [
                  $h("div", { "ref": $v.setMenu, "role": "dialog", "aria-label": $T("Choisir une période", "Choose a period"), "style": "position: absolute; top: 44px; right: 0; z-index: 30; width: 820px; max-width: calc(100vw - 140px); display: grid; grid-template-columns: 210px minmax(0, 1fr); box-sizing: border-box; padding: 8px; border-radius: 22px; background: #0D111A; border: 1px solid var(--glass-edge); box-shadow: var(--shadow-float), 0 0 0 1px rgba(0,0,0,0.3); animation: sw-rise .3s cubic-bezier(.2,.8,.2,1) both; padding: 0; overflow: hidden;" },
                    $h("div", { "style": "display: flex; flex-direction: column; gap: 2px; padding: 12px; border-right: 1px solid var(--line);" },
                      $h("span", { "style": "padding: 8px 10px 6px; font-size: 13px; font-weight: 600; color: var(--ink-muted);" },
                        $T("Raccourcis", "Shortcuts")
                      ),
                      ($l($v.cal?.presets)).map((q) => [
                        $h("button", { "type": "button", "onClick": q?.pick, "aria-pressed": q?.sel, "style": `display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 40px; padding: 0 10px; border: 0; border-radius: 10px; background: ${$t(q?.bg)}; color: ${$t(q?.ink)}; font: inherit; font-size: 14px; font-weight: ${$t(q?.fw)}; text-align: left; cursor: pointer;` },
                          $t(q?.l),
                          (q?.on) ? [
                            $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--accent);" },
                              $h("path", { "d": "M5 12l5 5 9-10", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          ] : null
                        )
                      ])
                    ),
                    $h("div", { "style": "display: flex; flex-direction: column; min-width: 0;" },
                      $h("div", { "style": "display: flex; align-items: center; gap: 10px; padding: 16px 20px 12px;" },
                        $h("span", { "style": `flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; padding: 8px 12px; border-radius: 12px; background: var(--track); box-shadow: inset 0 0 0 1px ${$t($v.cal?.aEdge)};` },
                          $h("span", { "style": "font-size: 11px; color: var(--ink-faint);" },
                            $T("Du", "From")
                          ),
                          $h("span", { "style": "font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                            $t($v.cal?.aTxt)
                          )
                        ),
                        $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        ),
                        $h("span", { "style": `flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; padding: 8px 12px; border-radius: 12px; background: var(--track); box-shadow: inset 0 0 0 1px ${$t($v.cal?.bEdge)};` },
                          $h("span", { "style": "font-size: 11px; color: var(--ink-faint);" },
                            $T("Au", "To")
                          ),
                          $h("span", { "style": "font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                            $t($v.cal?.bTxt)
                          )
                        )
                      ),
                      $h("div", { "style": "display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; padding: 4px 20px 16px;" },
                        ($l($v.cal?.months)).map((m) => [
                          $h("div", { "style": "display: flex; flex-direction: column; gap: 6px;" },
                            $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; height: 32px;" },
                              (m?.prev) ? [
                                $h("button", { "type": "button", "onClick": $v.cal?.prevM, "aria-label": $T("Mois précédent", "Previous month"), "style": "width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 8px; background: var(--track); color: var(--ink); cursor: pointer;" },
                                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: currentColor;" },
                                    $h("path", { "d": "M15 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                  )
                                )
                              ] : null,
                              (m?.noPrev) ? [
                                $h("span", { "style": "width: 28px;" })
                              ] : null,
                              $h("span", { "style": "font-size: 14px; font-weight: 600;" },
                                $t(m?.t)
                              ),
                              (m?.next) ? [
                                $h("button", { "type": "button", "onClick": $v.cal?.nextM, "aria-label": $T("Mois suivant", "Next month"), "style": "width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 8px; background: var(--track); color: var(--ink); cursor: pointer;" },
                                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: currentColor;" },
                                    $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                  )
                                )
                              ] : null,
                              (m?.noNext) ? [
                                $h("span", { "style": "width: 28px;" })
                              ] : null
                            ),
                            $h("div", { "style": "display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 2px;" },
                              ($l($v.cal?.dow)).map((w) => [
                                $h("span", { "style": "height: 26px; display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--ink-faint);" },
                                  $t(w?.l)
                                )
                              ]),
                              ($l(m?.cells)).map((c) => [
                                $h("span", { "style": `height: 36px; display: flex; align-items: center; justify-content: center; background: ${$t(c?.band)}; border-radius: ${$t(c?.bandR)};` },
                                  (c?.on) ? [
                                    $h("button", { "type": "button", "onClick": c?.pick, "aria-label": c?.aria, "aria-pressed": c?.sel, "style": `width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 50%; background: ${$t(c?.dot)}; color: ${$t(c?.ink)}; font: inherit; font-size: 13px; font-weight: ${$t(c?.fw)}; font-variant-numeric: tabular-nums; box-shadow: ${$t(c?.ring)}; cursor: pointer;` },
                                      $t(c?.n)
                                    )
                                  ] : null,
                                  (c?.off) ? [
                                    $h("span", { "style": `width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; font-size: 13px; color: ${$t(c?.ink)}; font-variant-numeric: tabular-nums;` },
                                      $t(c?.n)
                                    )
                                  ] : null
                                )
                              ])
                            )
                          )
                        ])
                      ),
                      $h("div", { "style": "margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; border-top: 1px solid var(--line);" },
                        $h("span", { "style": "display: flex; flex-direction: column; gap: 2px; min-width: 0;" },
                          $h("span", { "style": "font-size: 14px; font-weight: 600;" },
                            $t($v.cal?.count)
                          ),
                          $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                            $T("Les vues des vidéos publiées sur la période. Le Radar remonte au {0}.", "Views on videos posted in this period. The Radar goes back to {0}.", [$t($v.cal?.since)])
                          )
                        ),
                        $h("span", { "style": "display: flex; align-items: center; gap: 8px; flex-shrink: 0;" },
                          $h("button", { "type": "button", "onClick": $v.closeMenu, "style": "height: 40px; padding: 0 16px; border: 0; border-radius: 12px; background: transparent; color: var(--ink-muted); font: inherit; font-size: 14px; cursor: pointer;" },
                            $T("Annuler", "Cancel")
                          ),
                          $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm", "type": "button", "onClick": $v.cal?.apply },
                            $T("Appliquer", "Apply"),
                            $h("span", { "class": "sw-btn-tile" },
                              $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: currentColor;" },
                                $h("path", { "d": "M5 12l5 5 9-10", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          )
                        )
                      )
                    )
                  )
                ] : null
              )
            ),
            $h("span", { "aria-hidden": "true", "style": "display: block; height: 1px; background: var(--line);" }),
            $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 14px;" },
              $h("div", { "style": "position: relative; display: flex; gap: 8px; flex-wrap: wrap; align-items: center;" },
                ($l($v.bar)).map((b) => [
                  $h("button", { "type": "button", "class": "fl-trig", "data-menu-trigger": "true", "data-fl-trig": b?.key, "data-on": b?.active, "onClick": b?.toggle, "aria-expanded": b?.open, "aria-haspopup": "listbox", "style": "display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px; border: 0; border-radius: 10px; color: var(--ink); font: inherit; font-size: 13px; cursor: pointer;" },
                    $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                      $h("path", { "d": b?.d, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $h("span", { "style": "color: var(--ink-muted);" },
                      $t(b?.k)
                    ),
                    $h("span", { "class": "fl-val", "data-roll": "" },
                      (b?.flag) ? [
                        $h("span", { "class": "sw-flag", "data-c": b?.flag, "aria-hidden": "true" })
                      ] : null,
                      $t(b?.v)
                    ),
                    (b?.more) ? [
                      $h("span", { "class": "fl-more" },
                        $t(b?.more)
                      )
                    ] : null,
                    $h("svg", { "class": "fl-chev", "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--ink-faint);" },
                      $h("path", { "d": "M6 9l6 6 6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ]),
                ($l($v.chips)).map((c) => [
                  $h("button", { "class": "sw-badge sw-badge-accent", "type": "button", "onClick": c?.clear, "aria-label": $T("Retirer le filtre {0}", "Remove filter {0}", [$t(c?.label)]), "style": "height: 32px; padding: 0 8px 0 12px; border: 0; cursor: pointer; font-family: inherit; gap: 6px;" },
                    $t(c?.label),
                    $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ]),
                ($v.menu?.on) ? [
                  $h("div", { "ref": $v.setMenu, "role": "listbox", "aria-label": $v.menu?.title, "aria-multiselectable": $v.menu?.multi, "data-fl": $v.menu?.kind, "class": "fl-pan", "style": `left: ${$t($v.menu?.left)}; width: ${$t($v.menu?.w)};` },
                    $h("div", { "class": "fl-side" },
                      $h("label", { "class": "fl-search", "data-fl-in": "" },
                        $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                          $h("path", { "d": "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        ),
                        $h("input", { "ref": $v.setMenuInput, "type": "search", "onInput": $v.onMq, "onKeyDown": $v.menuKeys, "aria-label": $v.menu?.search, "placeholder": $v.menu?.search }),
                        ($v.menu?.hasQ) ? [
                          $h("button", { "type": "button", "class": "fl-qx", "onClick": $v.clearMq, "aria-label": $T("Effacer la recherche", "Clear search") },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null
                      ),
                      ($v.menu?.tray) ? [
                        $h("div", { "class": "fl-tray", "data-fl-in": "" },
                          ($v.menu?.noPick) ? [
                            $h("span", { "class": "fl-tray-ph" },
                              $T("Aucune niche choisie : toutes comptent.", "No niche selected: all count.")
                            )
                          ] : null,
                          ($l($v.menu?.picked)).map((c) => [
                            $h("button", { "type": "button", "class": "fl-chip", "data-fl-chip": c?.label, "onClick": c?.clear, "aria-label": $T("Retirer {0}", "Remove {0}", [$t(c?.label)]) },
                              $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": c?.ic, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              ),
                              $t(c?.label),
                              $h("i", null,
                                $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                  $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              )
                            )
                          ])
                        )
                      ] : null,
                      ($v.menu?.head) ? [
                        $h("span", { "class": "fl-head", "data-fl-in": "" },
                          $t($v.menu?.head)
                        )
                      ] : null,
                      $h("div", { "class": "fl-list", "data-fl-list": "" },
                        ($l($v.menu?.items)).map((it) => [
                          $h("button", { "type": "button", "role": "option", "class": "fl-opt", "data-fl-opt": it?.key, "aria-selected": it?.sel, "aria-disabled": it?.dis, "onClick": it?.pick, "onMouseEnter": it?.hover, "onKeyDown": $v.menuKeys, "style": `opacity: ${$t(it?.o)};` },
                            $h("span", { "class": "fl-mark", "data-shape": it?.shape, "aria-hidden": "true" },
                              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "pathLength": "1", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            ),
                            (it?.flag) ? [
                              $h("span", { "class": "sw-flag", "data-c": it?.flag, "aria-hidden": "true" })
                            ] : null,
                            (it?.globe) ? [
                              $h("span", { "class": "fl-glob" },
                                $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                  $h("path", { "d": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              )
                            ] : null,
                            (it?.ic) ? [
                              $h("span", { "class": "fl-ic" },
                                $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                  $h("path", { "d": it?.ic, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              )
                            ] : null,
                            (it?.tiktok) ? [
                              $h("svg", { "class": "fl-logo", "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M14 3v11.2a3.3 3.3 0 1 1-3.3-3.3", "fill": "none", "stroke": "#25F4EE", "stroke-width": "2.2", "stroke-linecap": "round", "transform": "translate(-0.8,-0.6)" }),
                                $h("path", { "d": "M14 3v11.2a3.3 3.3 0 1 1-3.3-3.3", "fill": "none", "stroke": "#FE2C55", "stroke-width": "2.2", "stroke-linecap": "round", "transform": "translate(0.8,0.6)" }),
                                $h("path", { "d": "M14 3v11.2a3.3 3.3 0 1 1-3.3-3.3M14 3c.5 2.4 2.2 4 4.8 4.2", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.2", "stroke-linecap": "round" })
                              )
                            ] : null,
                            (it?.insta) ? [
                              $h("svg", { "class": "fl-logo", "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("defs", null,
                                  $h("linearGradient", { "id": "flIg", "x1": "0", "y1": "1", "x2": "1", "y2": "0" },
                                    $h("stop", { "offset": "0", "stop-color": "#FEDA75" }),
                                    $h("stop", { "offset": "0.45", "stop-color": "#D62976" }),
                                    $h("stop", { "offset": "1", "stop-color": "#4F5BD5" })
                                  )
                                ),
                                $h("rect", { "x": "3.5", "y": "3.5", "width": "17", "height": "17", "rx": "5", "fill": "none", "stroke": "url(#flIg)", "stroke-width": "2.2" }),
                                $h("circle", { "cx": "12", "cy": "12", "r": "3.8", "fill": "none", "stroke": "url(#flIg)", "stroke-width": "2.2" }),
                                $h("circle", { "cx": "17", "cy": "7", "r": "1.2", "fill": "#D62976" })
                              )
                            ] : null,
                            (it?.yt) ? [
                              $h("svg", { "class": "fl-logo", "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("rect", { "x": "2.5", "y": "5.5", "width": "19", "height": "13", "rx": "4", "fill": "#FF0033" }),
                                $h("path", { "d": "M10 9.2v5.6l4.8-2.8z", "fill": "#FFFFFF" })
                              )
                            ] : null,
                            (it?.all) ? [
                              $h("svg", { "class": "fl-logo", "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5", "fill": "none", "stroke": "#9AA3B2", "stroke-width": "1.8", "stroke-linejoin": "round" })
                              )
                            ] : null,
                            $h("span", { "class": "fl-lab" },
                              $t(it?.pre),
                              (it?.hit) ? [
                                $h("mark", null,
                                  $t(it?.hit)
                                )
                              ] : null,
                              $t(it?.post)
                            ),
                            (it?.soon) ? [
                              $h("span", { "class": "fl-soon" },
                                $T("Bientôt", "Soon")
                              )
                            ] : null,
                            $h("span", { "class": "fl-n" },
                              $t(it?.n)
                            )
                          )
                        ]),
                        ($v.menu?.empty) ? [
                          $h("span", { "class": "fl-empty" },
                            $T("Rien ne correspond à « {0} ».", "Nothing matches “{0}”.", [$t($v.menu?.q)])
                          )
                        ] : null
                      ),
                      ($v.menu?.foot) ? [
                        $h("div", { "class": "fl-foot", "data-fl-in": "" },
                          ($v.menu?.clearable) ? [
                            $h("button", { "type": "button", "class": "fl-clear", "data-on": $v.menu?.canClear, "onClick": $v.menu?.clearAll },
                              $T("Tout effacer", "Clear all")
                            )
                          ] : null,
                          ($v.menu?.note) ? [
                            $h("span", { "class": "fl-note" },
                              $t($v.menu?.note)
                            )
                          ] : null,
                          $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm fl-cta", "type": "button", "onClick": $v.closeMenu },
                            $T("Voir", "Show"), " ",
                            $h("span", { "class": "fl-count", "data-roll": "" },
                              $t($v.total)
                            ),
                            " ", $T("apps", "apps"),
                            $h("span", { "class": "sw-btn-tile" },
                              $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          )
                        )
                      ] : null
                    ),
                    ($v.menu?.preview) ? [
                      $h("div", { "class": "fl-pv", "data-fl-pv": "", "data-fl-in": "" },
                        $h("div", { "class": "fl-pv-in", "data-fl-pv-in": "" },
                          ($v.mp?.flag) ? [
                            $h("span", { "class": "sw-flag fl-pv-flag", "data-c": $v.mp?.flag, "aria-hidden": "true" })
                          ] : null,
                          ($v.mp?.all) ? [
                            $h("span", { "class": "fl-pv-flag fl-pv-all" },
                              $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          ] : null,
                          $h("span", { "class": "fl-pv-name" },
                            $t($v.mp?.name)
                          ),
                          $h("span", { "class": "fl-pv-stats" },
                            $h("span", null,
                              $h("b", null,
                                $t($v.mp?.apps)
                              ),
                              $T("apps suivies", "apps tracked")
                            ),
                            $h("span", null,
                              $h("b", null,
                                $t($v.mp?.views)
                              ),
                              $T("vues sur 30 jours", "views over 30 days")
                            )
                          ),
                          $h("span", { "class": "fl-pv-lab" },
                            $T("Les niches qui marchent", "Top niches")
                          ),
                          ($l($v.mp?.niches)).map((n) => [
                            $h("span", { "class": "fl-pv-bar" },
                              $h("i", { "style": `width: ${$t(n?.w)};` }),
                              $h("span", null,
                                $t(n?.l)
                              ),
                              $h("b", null,
                                $t(n?.p)
                              )
                            )
                          ]),
                          $h("span", { "class": "fl-pv-lab" },
                            $T("En tête", "Top apps")
                          ),
                          $h("span", { "class": "fl-pv-tops" },
                            ($l($v.mp?.tops)).map((t) => [
                              $h("span", { "class": "fl-pv-top" },
                                $h("span", { "class": `sw-app-icon ${$t(t?.blank)}`, "style": "width: 28px; height: 28px; border-radius: 8px;" },
                                  (t?.logo) ? [
                                    $h("img", { "class": "sw-logo-img", "src": $u(t?.logo), "alt": "", "loading": "lazy", "decoding": "async" })
                                  ] : null
                                ),
                                $t(t?.n)
                              )
                            ])
                          )
                        )
                      )
                    ] : null
                  )
                ] : null
              ),
              $h("div", { "style": "display: flex; align-items: center; gap: 18px;" },
                $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-end; line-height: 1.25;" },
                  $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                    $t($v.shownLab)
                  ),
                  $h("span", { "style": "font-size: 14px; font-weight: 600;" },
                    $t($v.totalLab)
                  )
                ),
                $h("span", { "aria-hidden": "true", "style": "width: 1px; height: 28px; background: var(--line);" }),
                $h("div", { "style": "position: relative;" },
                  $h("button", { "type": "button", "data-menu-trigger": "true", "onClick": $v.sortBtn?.toggle, "aria-expanded": $v.sortBtn?.open, "aria-haspopup": "listbox", "style": `display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px; border: 0; border-radius: 10px; background: ${$t($v.sortBtn?.bg)}; box-shadow: inset 0 0 0 1px ${$t($v.sortBtn?.edge)}; color: var(--ink); font: inherit; font-size: 13px; cursor: pointer;` },
                    $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t($v.sortBtn?.ic)};` },
                      $h("path", { "d": "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $h("span", { "style": "color: var(--ink-muted);" },
                      $T("Trier par", "Sort by")
                    ),
                    $h("span", { "style": "font-weight: 600;" },
                      $t($v.sortLabel)
                    ),
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-faint);" },
                      $h("path", { "d": $v.sortBtn?.dirD, "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  ($v.sortMenu?.on) ? [
                    $h("div", { "ref": $v.setMenu, "role": "listbox", "aria-label": $T("Trier par", "Sort by"), "style": "position: absolute; top: 46px; right: 0; z-index: 30; width: 360px; box-sizing: border-box; padding: 8px; border-radius: 22px; background: #0D111A; border: 1px solid var(--glass-edge); box-shadow: var(--shadow-float), 0 0 0 1px rgba(0,0,0,0.3); animation: sw-rise .3s cubic-bezier(.2,.8,.2,1) both;" },
                      $h("span", { "style": "display: block; padding: 10px 12px 6px; font-size: 13px; font-weight: 600; color: var(--ink-muted);" },
                        $T("Trier par", "Sort by")
                      ),
                      ($l($v.sortMenu?.items)).map((o) => [
                        $h("button", { "type": "button", "role": "option", "aria-selected": o?.sel, "onClick": o?.pick, "style": `width: 100%; display: flex; align-items: center; gap: 12px; height: 44px; padding: 0 12px; border: 0; border-radius: 12px; background: ${$t(o?.bg)}; color: var(--ink); font: inherit; font-size: 14px; font-weight: ${$t(o?.fw)}; text-align: left; cursor: pointer;` },
                          $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t(o?.ic)};` },
                            $h("path", { "d": o?.d, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          ),
                          $h("span", { "style": "flex: 1;" },
                            $t(o?.l)
                          ),
                          (o?.on) ? [
                            $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--accent);" },
                              $h("path", { "d": "M5 12l5 5 9-10", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          ] : null
                        )
                      ]),
                      $h("span", { "aria-hidden": "true", "style": "display: block; height: 1px; margin: 6px 4px; background: var(--line);" }),
                      $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 4px 4px 12px;" },
                        $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                          $T("Ordre", "Order")
                        ),
                        $h("span", { "role": "radiogroup", "aria-label": $T("Ordre", "Order"), "style": "display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: var(--track);" },
                          ($l($v.sortMenu?.dirs)).map((r) => [
                            $h("button", { "type": "button", "role": "radio", "aria-checked": r?.sel, "onClick": r?.pick, "style": `display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: ${$t(r?.bg)}; color: ${$t(r?.ink)}; font: inherit; font-size: 13px; font-weight: ${$t(r?.fw)}; cursor: pointer;` },
                              $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": r?.d, "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              ),
                              $t(r?.l)
                            )
                          ])
                        )
                      )
                    )
                  ] : null
                )
              )
            )
          ),
          $h("div", { "style": "margin: 16px 32px 0; overflow-x: auto; border-radius: 20px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge);" },
            $h("table", { "class": "sw-table ap-t", "style": "table-layout: fixed;" },
              $h("thead", null,
                $h("tr", null,
                  $h("th", { "aria-sort": $v.hd?.name?.aria, "style": "padding-top: 9px; padding-bottom: 9px; padding-left: 20px;" },
                    $h("button", { "type": "button", "onClick": $v.hd?.name?.pick, "style": `display: inline-flex; align-items: center; justify-content: flex-start; gap: 8px; padding: 0; border: 0; background: transparent; color: ${$t($v.hd?.name?.ink)}; font: inherit; font-size: 12px; font-weight: ${$t($v.hd?.name?.fw)}; cursor: pointer;` },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t($v.hd?.name?.ic)};` },
                        $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("App", "App"),
                      $h("span", { "style": `display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 6px; background: ${$t($v.hd?.name?.sBg)}; color: ${$t($v.hd?.name?.sInk)};` },
                        $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": $v.hd?.name?.sD, "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  ),
                  $h("th", { "style": "padding-top: 9px; padding-bottom: 9px;" },
                    $h("span", { "class": "sw-th" },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: currentColor;" },
                        $h("path", { "d": "M3 12V4h8l10 10-8 8zM7.5 7.5h.01", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Niche", "Niche")
                    )
                  ),
                  $h("th", { "style": "padding-top: 9px; padding-bottom: 9px;" },
                    $h("span", { "class": "sw-th" },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: currentColor;" },
                        $h("path", { "d": "M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Leurs vidéos qui cartonnent", "Their videos blowing up")
                    )
                  ),
                  $h("th", { "aria-sort": $v.hd?.views?.aria, "style": "padding-top: 9px; padding-bottom: 9px;" },
                    $h("button", { "type": "button", "onClick": $v.hd?.views?.pick, "style": `display: inline-flex; align-items: center; justify-content: flex-start; gap: 8px; padding: 0; border: 0; background: transparent; color: ${$t($v.hd?.views?.ink)}; font: inherit; font-size: 12px; font-weight: ${$t($v.hd?.views?.fw)}; cursor: pointer;` },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t($v.hd?.views?.ic)};` },
                        $h("path", { "d": "M3 3v18h18M7 15l4-4 3 3 5-6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $t($v.vlab),
                      $h("span", { "style": `display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 6px; background: ${$t($v.hd?.views?.sBg)}; color: ${$t($v.hd?.views?.sInk)};` },
                        $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": $v.hd?.views?.sD, "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  ),
                  $h("th", { "class": "sw-num", "aria-sort": $v.hd?.best?.aria, "style": "padding-top: 9px; padding-bottom: 9px; padding-right: 20px;" },
                    $h("button", { "type": "button", "onClick": $v.hd?.best?.pick, "style": `display: inline-flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 0; border: 0; background: transparent; color: ${$t($v.hd?.best?.ink)}; font: inherit; font-size: 12px; font-weight: ${$t($v.hd?.best?.fw)}; cursor: pointer;` },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `flex-shrink: 0; color: ${$t($v.hd?.best?.ic)};` },
                        $h("path", { "d": "M13 2L4 14h7l-1 8 9-12h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Meilleure", "Best"),
                      $h("span", { "style": `display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 6px; background: ${$t($v.hd?.best?.sBg)}; color: ${$t($v.hd?.best?.sInk)};` },
                        $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": $v.hd?.best?.sD, "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ),
              $h("tbody", null,
                ($l($v.rows)).map((r) => [
                  $h("tr", { "key": r?.n, "data-pv-row": "", "data-key": r?.n, "data-dg": "app", "data-dg-id": r?.slug, "data-dg-label": r?.n, "data-dg-cover": r?.icon, "style": `background: ${$t(r?.bg)};` },
                    $h("td", { "style": "padding: 10px 12px 10px 20px;" },
                      $h("span", { "style": "display: flex; align-items: center; gap: 14px; min-width: 0;" },
                        $h("span", { "style": "width: 20px; flex-shrink: 0; font-family: var(--font-mono); font-size: 11px; color: var(--ink-faint);" },
                          $t(r?.rank)
                        ),
                        $h("button", { "type": "button", "class": "sw-app", "onClick": r?.open, "aria-label": $T("Aperçu de {0}", "{0} preview", [$t(r?.n)]), "style": "min-width: 0; gap: 14px; border: 0; background: transparent; padding: 0; font: inherit; color: inherit; text-align: left; cursor: pointer;" },
                          $h("span", { "data-mo-ico": "", "class": `sw-app-icon ${$t(r?.blank)}`, "style": "width: 40px; height: 40px; border-radius: 11px;" },
                            (r?.logo) ? [
                              $h("img", { "class": "sw-logo-img", "src": $u(r?.logo), "alt": "", "loading": "lazy", "decoding": "async" })
                            ] : null,
                            (r?.nologo) ? [
                              $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linejoin": "round" })
                              )
                            ] : null
                          ),
                          $h("span", { "style": "min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                            $h("span", { "style": "display: inline-flex; align-items: center; gap: 8px; min-width: 0;" },
                              $h("span", { "data-mo-name": "", "class": "sw-app-name", "style": "font-size: 15px; font-weight: 600; letter-spacing: -0.01em;" },
                                $t(r?.n)
                              ),
                              (r?.kindL) ? [
                                $h("span", { "style": "flex-shrink: 0; display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 6px; background: var(--track); box-shadow: inset 0 0 0 1px var(--line); font-size: 11px; font-weight: 600; color: var(--ink-soft);" },
                                  $t(r?.kindL)
                                )
                              ] : null
                            ),
                            $h("span", { "style": "max-width: 100%; font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(r?.net)
                            ),
                            (r?.plc) ? [
                              $h("span", { "style": "display: flex; margin-top: 3px;" },
                                $h("span", { "style": "display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px 0 4px; border-radius: 999px; background: #F5B941; color: #1A1206; font-size: 10.5px; font-weight: 700; white-space: nowrap; flex-shrink: 0;" },
                                  $h("span", { "aria-hidden": "true", "style": "width: 13px; height: 13px; border-radius: 50%; background: rgba(26,18,6,0.14); display: inline-flex; align-items: center; justify-content: center; font-size: 9px;" },
                                    "€"
                                  ),
                                  $t(r?.plc)
                                )
                              )
                            ] : null
                          )
                        )
                      )
                    ),
                    $h("td", null,
                      $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-start; gap: 6px;" },
                        $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 999px; background: var(--track); box-shadow: inset 0 0 0 1px var(--line); font-size: 12px; font-weight: 500; color: var(--ink); white-space: nowrap;" },
                          $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--ink-muted);" },
                            $h("path", { "d": r?.nicheIc, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          ),
                          $t(r?.niche)
                        ),
                        $h("span", { "style": "display: flex; align-items: center; gap: 10px; font-size: 11px; color: var(--ink-faint); white-space: nowrap;" },
                          ($l(r?.mks)).map((k) => [
                            $h("span", { "title": k?.t, "style": "display: inline-flex; align-items: center; gap: 6px;" },
                              $h("span", { "class": "sw-flag", "data-c": k?.c, "aria-hidden": "true" }),
                              $t(k?.p)
                            )
                          ])
                        )
                      )
                    ),
                    $h("td", null,
                      $h("span", { "style": "display: flex; flex-direction: column; gap: 5px;" },
                        $h("span", { "class": "ap-th", "style": "display: flex; gap: 8px;" },
                          ($l(r?.thumbs)).map((t) => [
                            $h("a", { "href": $p($u(t?.href)), "class": `sw-video ${$t(t?.t)}`, "style": "display: block; aspect-ratio: auto; border-radius: 10px;" },
                              $h("img", { "class": "sw-cover", "src": $u(t?.src), "alt": "", "loading": "lazy" }),
                              $h("span", { "class": "sw-video-shade" }),
                              (t?.car) ? [
                                $h("span", { "title": $T("Carrousel de {0} photos", "{0}-photo carousel", [$t(t?.car)]), "aria-label": $T("Carrousel", "Carousel"), "style": "position: absolute; top: 4px; right: 4px; z-index: 2; height: 18px; padding: 0 5px; border-radius: 999px; background: rgba(5,7,12,0.66); color: #FFFFFF; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; gap: 3px;" },
                                  $h("svg", { "width": "10", "height": "10", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                                    $h("path", { "d": "M8 8h12v12H8zM4 16V4h12", "fill": "none", "stroke": "currentColor", "stroke-width": "2.6", "stroke-linejoin": "round" })
                                  ),
                                  $t(t?.car)
                                )
                              ] : null,
                              (t?.paid) ? [
                                $h("span", { "title": $T("Placement payé : compte payé pour cette vidéo", "Paid placement: the account was paid for this video"), "aria-label": $T("Placement payé", "Paid placement"), "style": "position: absolute; top: 4px; left: 4px; z-index: 2; width: 18px; height: 18px; border-radius: 50%; background: #F5B941; color: #1A1206; font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 2px rgba(5,7,12,0.6);" },
                                  "€"
                                )
                              ] : null,
                              $h("span", { "style": "position: absolute; left: 6px; bottom: 5px; font-size: 11px; font-weight: 700; color: #FFFFFF;" },
                                $t(t?.v)
                              )
                            )
                          ])
                        ),
                        (r?.count) ? [
                          $h("span", { "style": "font-size: 11px; color: var(--ink-faint);" },
                            $h("span", { "style": "color: var(--ink-soft); font-weight: 600;" },
                              $t(r?.count)
                            ),
                            " ", $t(r?.countWord)
                          )
                        ] : null
                      )
                    ),
                    $h("td", null,
                      $h("span", { "class": "ap-v" },
                        $h("span", { "style": "display: flex; flex-direction: column; gap: 4px; min-width: 92px;" },
                          $h("span", { "data-lq-num": "", "style": "font-family: var(--font-display); font-size: 20px; line-height: 1; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                            $t(r?.v30)
                          ),
                          $h("span", { "style": `font-size: 11px; font-weight: 600; white-space: nowrap; color: ${$t(r?.dInk)};` },
                            $t(r?.delta)
                          )
                        ),
                        $h("svg", { "width": "130", "height": "40", "viewBox": "0 0 130 40", "aria-hidden": "true", "style": "display: block; flex-shrink: 0; overflow: visible;" },
                          $h("defs", null,
                            $h("linearGradient", { "id": r?.gid, "x1": "0", "y1": "0", "x2": "0", "y2": "1" },
                              $h("stop", { "offset": "0", "stop-color": r?.stroke, "stop-opacity": "0.28" }),
                              $h("stop", { "offset": "1", "stop-color": r?.stroke, "stop-opacity": "0" })
                            )
                          ),
                          $h("path", { "data-lq-spark": "", "d": r?.area, "fill": `url(#${$t(r?.gid)})` }),
                          $h("path", { "data-lq-spark": "", "d": r?.line, "fill": "none", "stroke": r?.stroke, "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" }),
                          $h("circle", { "cx": r?.ex, "cy": r?.ey, "r": "3.5", "fill": r?.stroke, "stroke": "#121722", "stroke-width": "2" })
                        )
                      )
                    ),
                    $h("td", { "class": "sw-num", "style": "padding-right: 20px;" },
                      $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-end; gap: 4px;" },
                        $h("span", { "style": "font-family: var(--font-display); font-size: 20px; line-height: 1; font-weight: 700; letter-spacing: -0.03em; color: var(--accent);" },
                          $t(r?.best)
                        ),
                        $h("span", { "style": "font-size: 11px; font-weight: 400; color: var(--ink-faint);" },
                          $T("sa normale", "its usual")
                        )
                      )
                    )
                  )
                ]),
                ($v.empty) ? [
                  $h("tr", { "style": "background: transparent;" },
                    $h("td", { "colspan": "5", "style": "padding: 36px 20px 40px;" },
                      $h("div", { "style": "position: sticky; left: 20px; width: min(100%, calc(100vw - 192px));" },
                        $h("section", { "class": "sw-void", "aria-labelledby": "apv-t" },
                          $h("span", { "class": "sw-void-kick", "data-tone": "amber" },
                            $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M4 6h16M7 12h10M10 18h4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            ),
                            $T("Filtres sans résultat", "No results for these filters")
                          ),
                          $h("h2", { "id": "apv-t", "class": "sw-void-title" },
                            $t($v.vz?.title)
                          ),
                          $h("div", { "class": "sw-void-chips" },
                            ($l($v.vz?.chips)).map((c) => [
                              $h("span", { "class": "sw-void-chip" },
                                (c?.flag) ? [
                                  $h("span", { "class": "sw-flag", "data-c": c?.flag, "aria-hidden": "true" })
                                ] : null,
                                (c?.ic) ? [
                                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                    $h("path", { "d": c?.ic, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                  )
                                ] : null,
                                $t(c?.label)
                              )
                            ])
                          ),
                          ($v.vz?.hasRows) ? [
                            $h("span", { "class": "sw-void-label" },
                              $T("Un filtre de moins :", "Remove one filter:")
                            ),
                            $h("div", { "class": "sw-void-rows" },
                              ($l($v.vz?.rows)).map((r) => [
                                $h("button", { "type": "button", "class": "sw-void-row", "key": r?.key, "onClick": r?.drop },
                                  $h("span", { "class": "sw-void-txt" },
                                    $h("span", { "class": "sw-void-name" },
                                      $t(r?.label)
                                    ),
                                    $h("span", { "class": "sw-void-sub" },
                                      $t(r?.sub)
                                    )
                                  ),
                                  $h("span", { "class": "sw-void-n" },
                                    $t(r?.n)
                                  ),
                                  $h("span", { "class": "sw-void-unit" },
                                    $t(r?.unit)
                                  )
                                )
                              ])
                            )
                          ] : null,
                          $h("button", { "class": "sw-void-clear", "type": "button", "onClick": $v.clearAll },
                            $T("Effacer les filtres", "Clear filters")
                          )
                        )
                      )
                    )
                  )
                ] : null
              )
            ),
            ($v.more) ? [
              $h("div", { "ref": $v.setMore, "aria-hidden": "true", "style": "height: 1px;" })
            ] : null
          ),
          $h("footer", { "style": "margin-top: auto; padding: 28px 32px 32px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;" },
            $h("p", { "class": "sw-calc", "style": "margin: 0;" },
              $T("Vues des vidéos publiées par les comptes de l'app.", "Views on videos posted by the app’s accounts.")
            ),
            $h("p", { "class": "sw-calc", "style": "margin: 0;" },
              $T("Meilleure = sa meilleure vidéo de la semaine face à la normale de son compte.", "Best = its best video this week vs. the account’s usual views.")
            )
          )
        ),
        ($v.pv?.on) ? [
          $h("button", { "data-morph-veil": "", "type": "button", "aria-label": $T("Fermer l’aperçu", "Close preview"), "onClick": $v.closePv, "style": "position: fixed; inset: 0; z-index: 40; padding: 0; border: 0; cursor: default; background: rgba(5,7,12,0.52); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);" }),
          $h("aside", { "data-morph": "", "role": "dialog", "aria-modal": "true", "aria-label": $T("Aperçu de {0}", "{0} preview", [$t($v.pv?.n)]), "onKeyDown": $v.pvKeys, "style": "position: fixed; top: 12px; right: 12px; bottom: 12px; z-index: 41; width: 520px; max-width: calc(100% - 24px); box-sizing: border-box; display: flex; flex-direction: column; border-radius: 24px; background: var(--surface-raised); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.09), 0 40px 120px rgba(0,0,0,0.6);" },
            $h("header", { "style": "flex-shrink: 0; padding: clamp(14px, 2.6vh, 24px) 24px clamp(10px, 1.8vh, 18px); display: flex; flex-direction: column;" },
              $h("div", { "style": "display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;" },
                $h("div", { "class": "sw-app", "style": "gap: 14px;" },
                  $h("span", { "data-mo-ico": "", "class": `sw-app-icon ${$t($v.pv?.blank)}`, "style": "width: 52px; height: 52px; border-radius: 15px;" },
                    ($v.pv?.logo) ? [
                      $h("img", { "class": "sw-logo-img", "src": $u($v.pv?.logo), "alt": "", "loading": "lazy", "decoding": "async" })
                    ] : null,
                    ($v.pv?.nologo) ? [
                      $h("svg", { "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ] : null
                  ),
                  $h("span", { "style": "display: flex; flex-direction: column; gap: 4px;" },
                    $h("h2", { "data-mo-name": "", "style": "margin: 0; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap;" },
                      $t($v.pv?.n)
                    ),
                    $h("span", { "data-mo-in": "", "style": "font-size: 13px; color: var(--ink-faint);" },
                      $t($v.pv?.niche)
                    )
                  )
                ),
                $h("span", { "data-mo-in": "", "style": "display: flex; gap: 6px;" },
                  $h("span", { "style": "position: relative; display: inline-flex;" },
                    $h("button", { "data-aj-trigger": "true", "onClick": $v.toggleAj, "aria-expanded": $v.ajOpen, "aria-haspopup": "dialog", "class": "sw-btn sw-btn-icon", "type": "button", "aria-label": $T("Garder dans un dossier", "Save to a folder"), "style": "width: 40px; height: 40px; background: var(--track);" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M7 4h10v16l-5-3.5L7 20z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    ($v.aj) ? [
                      $h("span", { "style": "position: absolute; top: calc(100% + 10px); right: 0; z-index: 45;" },
                        $h(AjoutDossier, { "onClose": $v.closeAj, "item": $v.ajItem, "saved": $v.savedFn, "save": $v.saveFn })
                      )
                    ] : null
                  ),
                  $h("button", { "ref": $v.setPvClose, "class": "sw-btn sw-btn-icon", "type": "button", "onClick": $v.closePv, "aria-label": $T("Fermer l’aperçu", "Close preview"), "style": "width: 40px; height: 40px; background: var(--track);" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            ),
            $h("div", { "style": `flex: 1 1 auto; min-height: 0; overflow: hidden; padding: 0 24px clamp(10px, 1.8vh, 18px); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: ${$t($v.pv?.rows)}; gap: clamp(8px, 1.3vh, 12px);` },
              $h("section", { "data-mo-in": "", "aria-label": $T("Vues sur 30 jours", "Views over 30 days"), "style": "grid-column: 1 / span 2; min-height: 0; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; padding: clamp(12px, 1.9vh, 16px) 18px clamp(8px, 1.3vh, 12px); border-radius: 22px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge);" },
                $h("div", { "style": "display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;" },
                  $h("div", { "style": "display: flex; flex-direction: column; gap: 4px;" },
                    $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                      $t($v.pv?.vLabel)
                    ),
                    $h("span", { "data-mo-count": "", "style": "font-family: var(--font-display); font-size: clamp(30px, 4.6vh, 44px); line-height: 1; font-weight: 700; letter-spacing: -0.045em;" },
                      $t($v.pv?.v30)
                    )
                  ),
                  $h("div", { "style": "display: flex; flex-direction: column; align-items: flex-end; gap: 4px;" },
                    $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                      $T("Cette semaine", "This week")
                    ),
                    $h("span", { "style": "display: inline-flex; align-items: baseline; gap: 8px;" },
                      $h("span", { "data-mo-count": "", "style": "font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -0.02em;" },
                        $t($v.pv?.week)
                      ),
                      ($v.pv?.delta) ? [
                        $h("span", { "style": `display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; background: ${$t($v.pv?.dBg)}; font-size: 12px; font-weight: 600; color: ${$t($v.pv?.dInk)};` },
                          $t($v.pv?.delta)
                        )
                      ] : null
                    )
                  )
                ),
                $h("svg", { "data-mo-wipe": "", "viewBox": "0 0 436 72", "preserveAspectRatio": "none", "role": "img", "aria-label": $T("Vues par semaine sur 6 semaines", "Views per week over 6 weeks"), "style": "flex: 1; min-height: 24px; width: 100%; margin-top: clamp(4px, 1vh, 10px); overflow: visible;" },
                  $h("defs", null,
                    $h("linearGradient", { "id": "apAr", "x1": "0", "y1": "0", "x2": "0", "y2": "1" },
                      $h("stop", { "offset": "0", "stop-color": "#4C9AFF", "stop-opacity": "0.32" }),
                      $h("stop", { "offset": "1", "stop-color": "#4C9AFF", "stop-opacity": "0" })
                    )
                  ),
                  $h("path", { "d": $v.pv?.area, "fill": "url(#apAr)" }),
                  $h("path", { "d": $v.pv?.line, "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" })
                ),
                $h("div", { "style": "display: flex; justify-content: space-between; margin-top: 6px;" },
                  ($l($v.pv?.labels)).map((l) => [
                    $h("span", { "style": `font-size: 11px; color: ${$t(l?.ink)}; font-weight: ${$t(l?.fw)};` },
                      $t(l?.t)
                    )
                  ])
                )
              ),
              $h("section", { "data-mo-in": "", "aria-label": $T("Sa place", "Its rank"), "style": "min-height: 0; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; padding: clamp(12px, 1.9vh, 16px) 16px; border-radius: 22px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge);" },
                $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                  $T("Sa place", "Its rank")
                ),
                $h("span", { "style": "margin-top: 4px; font-family: var(--font-display); font-size: clamp(24px, 3.6vh, 34px); line-height: 1; font-weight: 700; letter-spacing: -0.04em;" },
                  $t($v.pv?.rank)
                ),
                $h("span", { "style": "margin-top: 4px; font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                  $t($v.pv?.rankOf)
                ),
                $h("div", { "data-mo-grow": "", "aria-hidden": "true", "style": "flex: 1; min-height: 0; margin-top: clamp(6px, 1.2vh, 12px); display: flex; align-items: flex-end; gap: 6px;" },
                  ($l($v.pv?.bars)).map((b) => [
                    $h("span", { "title": b?.title, "style": `flex: 1; height: ${$t(b?.h)}; min-height: 3px; border-radius: 6px 6px 2px 2px; background: ${$t(b?.bg)};` })
                  ])
                )
              ),
              $h("section", { "data-mo-in": "", "aria-label": $T("Son réseau", "Its network"), "style": "min-height: 0; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; padding: clamp(12px, 1.9vh, 16px) 16px; border-radius: 22px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge);" },
                $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                  $T("Son réseau", "Its network")
                ),
                $h("span", { "style": "margin-top: 4px; display: flex; align-items: baseline; gap: 6px;" },
                  $h("span", { "data-mo-count": "", "style": "font-family: var(--font-display); font-size: clamp(24px, 3.6vh, 34px); line-height: 1; font-weight: 700; letter-spacing: -0.04em;" },
                    $t($v.pv?.acc)
                  ),
                  $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                    $t($v.pv?.accLabel)
                  )
                ),
                ($v.pv?.hasTop10) ? [
                  $h("div", { "data-mo-pop": "", "aria-hidden": "true", "style": "margin-top: auto; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px;" },
                    ($l($v.pv?.waffle)).map((c) => [
                      $h("span", { "style": `height: clamp(7px, 1.5vh, 15px); border-radius: 3px; background: ${$t(c?.bg)};` })
                    ])
                  ),
                  $h("span", { "style": "margin-top: clamp(4px, 0.8vh, 8px); font-size: 12px; color: var(--ink-faint); white-space: nowrap;" },
                    $h("span", { "style": "color: var(--ink); font-weight: 600;" },
                      $T("10 comptes", "10 accounts")
                    ),
                    " ", $T("font {0} des vues", "drive {0} of the views", [$t($v.pv?.top10)])
                  )
                ] : null
              ),
              ($v.pv?.hasTop) ? [
                $h("a", { "data-mo-in": "", "href": $p($u($v.pv?.top?.href)), "aria-label": $v.pv?.top?.aria, "style": "grid-column: 1 / span 2; min-height: 0; overflow: hidden; box-sizing: border-box; display: flex; gap: 14px; padding: clamp(8px, 1.3vh, 12px); border-radius: 22px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge); text-decoration: none; color: var(--ink);" },
                  $h("span", { "class": "sw-video", "style": "position: relative; flex: 0 0 auto; height: 100%; aspect-ratio: 3 / 4; border-radius: 14px; overflow: hidden; background: #0A0C12;" },
                    $h("img", { "class": "sw-cover", "src": $u($v.pv?.top?.cover), "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;", "loading": "lazy", "decoding": "async" }),
                    $h("span", { "aria-hidden": "true", "style": "position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 34px; height: 34px; border-radius: 50%; background: rgba(5,7,12,0.55); display: flex; align-items: center; justify-content: center;" },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 12 12", "aria-hidden": "true" },
                        $h("path", { "d": "M4 2.5v7l5.5-3.5z", "fill": "#FFFFFF" })
                      )
                    )
                  ),
                  $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 6px;" },
                    $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                      $T("Sa vidéo la plus vue", "Its most-viewed video")
                    ),
                    $h("span", { "data-mo-count": "", "style": "font-family: var(--font-display); font-size: clamp(22px, 3.3vh, 30px); line-height: 1; font-weight: 700; letter-spacing: -0.04em;" },
                      $t($v.pv?.top?.views)
                    ),
                    $h("span", { "style": "display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 13px; color: var(--ink-faint);" },
                      ($v.pv?.top?.x) ? [
                        $h("span", { "style": "flex-shrink: 0; display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; background: var(--accent-soft); font-size: 12px; font-weight: 600; color: var(--accent);" },
                          $t($v.pv?.top?.x)
                        )
                      ] : null,
                      ($v.pv?.top?.paid) ? [
                        $h("span", { "style": "display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px 0 4px; border-radius: 999px; background: #F5B941; color: #1A1206; font-size: 10.5px; font-weight: 700; white-space: nowrap; flex-shrink: 0;" },
                          $h("span", { "aria-hidden": "true", "style": "width: 13px; height: 13px; border-radius: 50%; background: rgba(26,18,6,0.14); display: inline-flex; align-items: center; justify-content: center; font-size: 9px;" },
                            "€"
                          ),
                          $T("Placement payé", "Paid placement")
                        )
                      ] : null,
                      $h("span", { "style": "white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                        $t($v.pv?.top?.who)
                      )
                    )
                  )
                )
              ] : null,
              $h("section", { "data-mo-in": "", "aria-label": $T("Rythme", "Pace"), "style": "min-height: 0; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; padding: clamp(12px, 1.9vh, 16px) 16px; border-radius: 22px; background: var(--track);" },
                $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                  $T("Vidéos par semaine", "Videos per week")
                ),
                $h("span", { "data-mo-count": "", "style": "font-family: var(--font-display); font-size: clamp(22px, 3.3vh, 30px); line-height: 1; font-weight: 700; letter-spacing: -0.04em;" },
                  $t($v.pv?.ppw)
                ),
                $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                  ($v.pv?.best) ? [
                    $T("meilleure à", "best at"), " ",
                    $h("span", { "style": "color: var(--accent); font-weight: 600;" },
                      $t($v.pv?.best)
                    ),
                    " ", $T("sa normale", "its usual")
                  ] : null
                )
              ),
              $h("section", { "data-mo-in": "", "class": "sw-mk-card", "aria-label": $T("D’où publient ses comptes", "Where its accounts post from"), "style": "min-height: 0; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; padding: clamp(12px, 1.9vh, 16px) 16px; border-radius: 22px; background: var(--track);" },
                $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                  $T("D’où publient ses comptes", "Where its accounts post from")
                ),
                $h("span", { "style": "display: flex; flex-direction: column; gap: 7px;" },
                  $h("span", { "data-mo-wipe": "", "class": "sw-mk-bar", "aria-hidden": "true", "style": "display: flex; gap: 2px; height: 6px; border-radius: 3px; overflow: hidden; flex-shrink: 0;" },
                    ($l($v.pv?.mkd)).map((m) => [
                      $h("span", { "style": `flex: ${$t(m?.flex)}; min-width: 3px; background: ${$t(m?.bg)};` })
                    ])
                  ),
                  $h("span", { "class": "sw-mk-rows", "style": "display: flex; flex-direction: column; gap: 3px;" },
                    ($l($v.pv?.mkd)).map((m) => [
                      $h("span", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; line-height: 16px;" },
                        $h("span", { "style": "display: inline-flex; align-items: center; gap: 7px; min-width: 0; color: var(--ink-soft);" },
                          $h("span", { "class": "sw-flag sw-flag-16", "data-c": m?.c, "aria-hidden": "true", "style": "flex-shrink: 0;" }),
                          (m?.stack) ? [
                            $h("span", { "aria-hidden": "true", "style": "display: inline-flex; flex-shrink: 0;" },
                              ($l(m?.fl)).map((f) => [
                                $h("span", { "class": "sw-flag sw-flag-16", "data-c": f?.c, "style": `margin-left: ${$t(f?.ml)}; box-shadow: 0 0 0 2px rgba(12,15,22,0.95);` })
                              ])
                            )
                          ] : null,
                          $h("span", { "title": m?.full, "style": "min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                            $t(m?.l)
                          )
                        ),
                        $h("span", { "style": "flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; white-space: nowrap;" },
                          $h("span", { "aria-hidden": "true", "style": `width: 7px; height: 7px; border-radius: 2px; background: ${$t(m?.bg)};` }),
                          $h("span", { "style": "min-width: 3.1em; text-align: right; font-variant-numeric: tabular-nums;" },
                            $t(m?.p)
                          )
                        )
                      )
                    ])
                  )
                )
              )
            ),
            $h("footer", { "data-mo-in": "", "style": "flex-shrink: 0; padding: clamp(10px, 1.7vh, 16px) 24px clamp(12px, 2.6vh, 24px); border-top: 1px solid var(--line); display: flex; align-items: center; gap: 10px;" },
              $h("button", { "class": "sw-pill sw-follow", "type": "button", "onClick": $v.pv?.follow, "aria-pressed": $v.pv?.followOn, "title": $v.pv?.followTitle, "style": "height: 48px; min-width: 150px; justify-content: center;" },
                ($v.pv?.followYes) ? [
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ] : null,
                ($v.pv?.followNo) ? [
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M12 5v14M5 12h14", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round" })
                  )
                ] : null,
                $h("span", { "class": "sw-follow-now" },
                  $t($v.pv?.followLabel)
                ),
                ($v.pv?.followYes) ? [
                  $h("span", { "class": "sw-follow-stop" },
                    $T("Ne plus suivre", "Unfollow")
                  )
                ] : null
              ),
              $h("a", { "class": "sw-btn sw-btn-primary", "href": $p($u($v.pv?.href)), "style": "flex: 1; justify-content: space-between;" },
                $T("Voir la fiche", "View page"),
                $h("span", { "class": "sw-btn-tile" },
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          )
        ] : null,
        ($v.pal) ? [
          $h("div", { "style": "position: fixed; inset: 0; z-index: 60;" },
            $h(Palette, { "onClose": $v.closePal, "get": $v.getFn })
          )
        ] : null
      )
    ];
  }
}
