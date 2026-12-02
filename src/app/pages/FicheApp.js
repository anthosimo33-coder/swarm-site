// Généré par scripts/dc2preact.py depuis design/app/FicheA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $loc, $lang, $num } from '../../runtime.js';
import AjoutDossier from './AjoutDossier.js';
import CopierA from './CopierA.js';
import Palette from './Palette.js';

export default class FicheApp extends DCLogic {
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
    const sb = [["accueil", $T("Accueil", "Home"), "/app"], ["apps", $T("Apps", "Apps"), "/app/apps"], ["formats", $T("Formats", "Formats"), "/app/formats"], ["createurs", $T("Créateurs", "Creators"), "/app/createurs"], ["alertes", $T("Alertes", "Alerts"), "/app/alertes"], ["dossiers", $T("Dossiers", "Folders"), "/app/dossiers"]].map((x) => ({ d: I[x[0]], label: x[1], href: x[2], cur: x[0] === 'apps' ? 'page' : 'false' }));
    return {
      sb, me, getFn: this.props && this.props.get, savedFn: this.props && this.props.saved, saveFn: this.props && this.props.save,
      pal: !!st.pal, openPal: () => { if (!(this.state || {}).pal) this.setState({ pal: true }); }, closePal: () => this.setState({ pal: false }),
      aj: !!st.aj, ajOpen: st.aj ? 'true' : 'false', toggleAj: () => this.setState({ aj: !(this.state || {}).aj }), closeAj: () => this.setState({ aj: false })
    };
  }
  extraVals(b) {
    const st = this.state || {};
    const P = this.props || {};
    const live = typeof P.saved === 'function' && typeof P.save === 'function';
    const D = P.data;
    const slug = (D && D.slug) || (P.params && P.params.slug) || (live ? '' : 'astraai');
    // Suivre : sur le site, follows.apps (saved) ; sur le canevas, l'état local.
    const fw = live ? P.saved('follows') : null;
    const f = live ? !!(fw && (fw.apps || []).indexOf(slug) >= 0) : !!st.follow;
    const toggleFollow = () => {
      if (!live) return this.setState({ follow: !f });
      const cur = P.saved('follows');
      if (cur === undefined || !slug) return;
      const next = Object.assign({ apps: [], creators: [], formats: [] }, cur || {});
      const l = next.apps || [];
      next.apps = l.indexOf(slug) >= 0 ? l.filter((x) => x !== slug) : [slug].concat(l);
      P.save('follows', next);
    };
    // Les dossiers qui la gardent (saved('folders')).
    const fs = live ? P.saved('folders') : null;
    const kept = (Array.isArray(fs) ? fs : []).filter((x) => (x.items || []).some((i) => i.kind === 'app' && i.id === slug)).map((x) => ({ name: x.name, href: '/app/dossiers/' + x.id }));
    // D’où publient ses comptes : les 6 premiers pays (deux rangées pleines), puis tous à la demande (un pays par
    // ligne, jamais regroupés).
    const mkAllRows = b.mk || [];
    const mkOn = !!(this.state || {}).mkAll;
    const mkVals = { mkShown: mkOn || mkAllRows.length <= 7 ? mkAllRows : mkAllRows.slice(0, 6), mkMore: mkAllRows.length > 7, mkHas: mkAllRows.length > 0, mkOpen: mkOn ? 'true' : 'false', mkRot: mkOn ? 'rotate(180deg)' : 'none',
      // Fermé, le bouton dit ce qui manque (« Voir les 10 autres pays · 13 % ») : les lignes visibles + lui = 100 %.
      mkMoreLabel: mkOn ? $T('Voir moins', "Show less") : $T('Voir les {n} autres pays · {p}\u202f%', "See the other {n} countries · {p}%", { n: mkAllRows.length - 6, p: mkAllRows.slice(6).reduce((n, m) => n + (parseInt(m.p, 10) || 0), 0) }),
      toggleMk: () => this.setState({ mkAll: !mkOn }) };
    // Placements payés : toutes / sans / seulement, avec leur nombre — seulement si l'app en a.
    const DV = (P.data && P.data.videos) || [];
    const nPaid = DV.filter((v) => v.paid).length;
    const vfCur = (this.state || {}).vf || 'all';
    const vfTabs = [['all', $T('Toutes', "All"), DV.length], ['sans', $T('Sans les placements', "No paid placements"), DV.length - nPaid], ['seuls', $T('Placements payés', "Paid placements"), nPaid]].map(([k, l, n]) => ({ l, n: String(n), coin: k === 'seuls',
      on: vfCur === k ? 'true' : 'false', bg: vfCur === k ? 'rgba(255,255,255,0.10)' : 'transparent', ink: vfCur === k ? 'var(--ink)' : 'var(--ink-muted)', fw: vfCur === k ? 600 : 500, pick: () => this.setState({ vf: k }) }));
    mkVals.vfOn = nPaid > 0; mkVals.vfTabs = vfTabs;
    // Type de contenu de ses vidéos (lu sur chaque miniature ; le carrousel vient de TikTok) : un filtre dès 2 types.
    const KN = { ambassadeur: $T('Ambassadeur', "Ambassador"), carrousel: $T('Carrousel', "Carousel"), extrait_repris: $T('Extrait repris', "Reused clip"), histoire_messages: $T('Histoire en messages', "Texting story"), demo_ecran: $T('Démo d’écran', "Screen demo"), motion: $T('Motion', "Motion graphics"), ambiance_texte: $T('Ambiance + texte', "B-roll + text"), autre: $T('Autre', "Other") };
    const kfCur = (this.state || {}).kf || 'all';
    const kCount = {}; DV.forEach((v) => { if (v.kind) kCount[v.kind] = (kCount[v.kind] || 0) + 1; });
    const kTypes = Object.keys(kCount).filter((k) => KN[k]).sort((x, y) => kCount[y] - kCount[x]);
    mkVals.kfOn = kTypes.length >= 2;
    mkVals.kfTabs = [['all', $T('Tous les types', "All types"), DV.length]].concat(kTypes.map((k) => [k, KN[k], kCount[k]])).map(([k, l, n]) => ({ l, n: String(n),
      on: kfCur === k ? 'true' : 'false', bg: kfCur === k ? 'var(--accent-soft)' : 'var(--track)', ink: kfCur === k ? 'var(--accent)' : 'var(--ink-muted)', fw: kfCur === k ? 600 : 500,
      pick: () => this.setState({ kf: k }) }));
    // Copier le site (maquettes A + 2A, 02/12) : le bouton se montre si l'app a un site à copier (convex/kits.ts:get) ;
    // sans abonnement, il ouvre la fenêtre des formules ; sinon la fenêtre en trois étapes, qui demande le kit au serveur
    // (préparé une fois, gardé 30 jours). Sur le canevas, la fenêtre s'ouvre à l'état « prêt ».
    const C = live ? P.copier : null;
    const kitV = C && slug ? C.kit(slug) : undefined;
    const cpKit = st.cpFail ? { status: 'error', error: st.cpFail, available: true } : kitV;
    const askKit = () => {
      if (!C || !slug) return;
      this.setState({ cpFail: null });
      Promise.resolve(C.request(slug)).catch((e) => this.setState({ cpFail: (e && e.data) || 'erreur' }));
    };
    mkVals.copyOn = live ? !!(kitV && kitV.available) : true;
    mkVals.cp = !!st.cp;
    mkVals.cpOpen = st.cp ? 'true' : 'false';
    mkVals.cpKit = cpKit;
    mkVals.cpApp = { name: b.app.name, icon: b.app.icon || null };
    mkVals.cpRequest = askKit;
    mkVals.cpCopy = (o) => (C ? C.copy(slug, { name: b.app.name }, o) : true);
    mkVals.cpDownload = () => (C ? C.download(slug, b.app.name) : true);
    mkVals.closeCopy = () => this.setState({ cp: false });
    mkVals.openCopy = () => {
      if (kitV && kitV.locked) { if (P.onPlans) P.onPlans(); return; }
      this.setState({ cp: true });
      if (kitV && kitV.status !== 'ready' && kitV.status !== 'nosite' && kitV.status !== 'error') askKit();
    };
    return Object.assign({ followOn: f ? 'true' : 'false', toggleFollow }, mkVals, { followLabel: $T('Suivre {name}', "Follow {name}", { name: b.app.name }), followYes: f, followNo: !f, followAria: $T('Ne plus suivre {name}', "Unfollow {name}", { name: b.app.name }),
      // Ce que fait le suivi, et rien de plus (aucune alerte ni notification) : l'app entre dans « Apps suivies » à l'accueil.
      followTitle: f ? $T('Tu suis {name} : elle est dans « Apps suivies » sur ton accueil. Clique pour ne plus la suivre.', "You follow {name}: it’s under “Following” on Home. Click to unfollow.", { name: b.app.name }) : $T('Suivre {name} : elle apparaîtra dans « Apps suivies » sur ton accueil.', "Follow {name}: it’ll show up under “Following” on Home.", { name: b.app.name }),
      // Les dossiers qui la gardent : dans l'en-tête, et le signet plein.
      kept, keptFill: kept.length ? 'currentColor' : 'none',
      ajItem: { kind: 'app', id: slug, label: b.app.name, cover: b.app.icon || null },
      copyAria: st.copied ? $T('Lien copié', "Link copied") : $T('Copier le lien de la fiche', "Copy page link"), copyBg: st.copied ? 'var(--accent-soft)' : 'var(--track)',
      copyLink: () => { try { navigator.clipboard.writeText(window.location.href); } catch (e) {} this.setState({ copied: true }); clearTimeout(this.tmc); this.tmc = setTimeout(() => this.setState({ copied: false }), 2000); },
      // Le haut de la fiche : les 3 premiers formats et créateurs, et le lien vers leur section (s'il y en a plus).
      fmt3: b.formats.slice(0, 3), cr3: b.creators.slice(0, 3).map((c) => Object.assign({}, c, { href: c.page ? c.href : null })), noFmt: !b.formats.length, noCr: !b.creators.length,
      fmtMore: b.formats.length > 3 ? $T('Les {n}', "All {n}", { n: b.formats.length }) : '', crMore: b.creators.length > 3 ? $T('Les {n}', "All {n}", { n: b.creators.length }) : '' });
  }

  baseVals() {

    const ic = {
      accueil: 'M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
      apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      formats: 'M4 5h16v14H4zM10 9l5 3-5 3z',
      createurs: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
      alertes: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0',
      dossiers: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
      radar: 'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6',
      pub: 'M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6',
      son: 'M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
      texte: 'M5 6h14M12 6v12M8 18h8'
    };
    const nav = [['accueil', $T('Accueil', "Home")], ['apps', $T('Apps', "Apps")], ['formats', $T('Formats', "Formats")], ['createurs', $T('Créateurs', "Creators")], ['alertes', $T('Alertes', "Alerts")], ['dossiers', $T('Dossiers', "Folders")]]
      .map((x, i) => ({ d: ic[x[0]], label: x[1], cur: i === 1 ? 'page' : 'false' }));
    // La barre des sections (collée en haut au défilement, src/app/sections.js) : chaque onglet mène à sa section.
    let tabs = [['#fa-ov', $T('Vue d’ensemble', "Overview"), ''], ['#fa-vid', $T('Vidéos', "Videos"), '2\u202f542'], ['#fa-fmt', $T('Formats', "Formats"), '5'], ['#fa-cr', $T('Créateurs', "Creators"), '269']]
      .map((s) => ({ href: s[0], label: s[1], n: this.num(s[2]) }));
    let W = [10.6, 9.8, 8.9, 8.5, 17.3, 18.4];
    let L = ['1 oct.', '8 oct.', '15 oct.', '22 oct.', '29 oct.', '5 nov.'];
    let vids = (globalThis.__dcSample?.["FicheApp"]?.["vids"] ?? []).map((v, i) => ({ t: v[0], hook: v[1], v: v[2], h: v[3], mk: v[4], age: v[5], src: [(globalThis.__dcSample?.["FicheApp"]?.["$s4"] ?? ""), (globalThis.__dcSample?.["FicheApp"]?.["$s5"] ?? ""), (globalThis.__dcSample?.["FicheApp"]?.["$s6"] ?? ""), (globalThis.__dcSample?.["FicheApp"]?.["$s7"] ?? ""), (globalThis.__dcSample?.["FicheApp"]?.["$s8"] ?? ""), (globalThis.__dcSample?.["FicheApp"]?.["$s9"] ?? "")][i] }));
    let formats = [
      [ic.texte, '« Je supprime cette vidéo dans 24 h »', 'La même idée en vietnamien chez Astra AI et en allemand chez Retain Cards', '1 226×', '809 k vues'],
      [ic.texte, '« TRATA ESTE VÍDEO COMO QUERES QUE SEJAM AS TUAS NOTAS »', 'Portugais · 4 comptes', '11× en médiane', '2 reprises sur 4'],
      [ic.texte, '« GUARDA E PARTILHA »', 'Portugais · 3 comptes', '17× en médiane', '3 reprises sur 4'],
      [ic.son, 'Son « exam vibes »', '5 comptes · le son de la révision qui stresse', '7× en médiane', '4 reprises sur 6']
    ].map((f) => ({ icon: f[0], t: f[1], meta: f[2], x: f[3], ok: f[4] }));
    let mk = [['ID', 'Indonésie', 37.47], ['US', 'États-Unis', 10.73], ['ES', 'Espagne', 4.83], ['BR', 'Brésil', 2.91], ['FR', 'France', 1.32], ['MX', 'Mexique', 0.39]]
      .map((m, i) => ({ c: m[0], l: m[1], v: m[2].toFixed(1).replace('.', ',') + '\u202fM', p: Math.round(m[2] / 57.65 * 100) + '\u202f%', w: (m[2] / 57.65 * 100).toFixed(1) + '%', bg: i === 0 ? 'var(--accent)' : 'var(--line-strong)' }));
    let creators = (globalThis.__dcSample?.["FicheApp"]?.["creators"] ?? []).map((c) => { const av = (globalThis.__dcSample?.["FicheApp"]?.["av"] ?? {})[c[1]] || false; return { ini: c[0], h: c[1], bio: c[2], mk: c[3], fans: c[4], v: c[5], med: c[6], bg: c[7], av, noav: !av }; });
    // L'en-tête et les chiffres de l'exemple (le canevas n'a pas de données).
    let app = (globalThis.__dcSample?.["FicheApp"]?.["app"] ?? {"icon":"","name":"","niche":"","nicheHref":"","kind":"","delta":"","store":"","play":"","v30":"","ig":"","week":"","wd":"","acc":"","ppw":"","best":"","top10":"","vidsHref":"","crLabel":"","crHref":""});
    let top = 20;
    // Le tableau de bord du haut de la fiche : mêmes entrées pour l'exemple et pour le Radar.
    let src = { views30: 57.7e6, ig: 2.8e6, weekDelta: 0.06, accounts: 269, ppw: 1360, bestX: 2333, top10: 0.43, videoCount: 2552,
      rank: 1, rankOf: 5, share: 0.41, scope: 'Études', top: null };

    // Sur le site : la fiche de l'app depuis le Radar (document « app:<slug> », convex/radarModels.ts).
    const D = this.props && this.props.data;
    const CAP30 = $T('Le Radar lit les 30 dernières vidéos d’un compte : au-delà, on sait seulement qu’il en a publié 30 ou plus.', "The Radar reads an account’s last 30 videos: beyond that, we only know it has posted 30 or more.");
    if (D && D.name) {
      const MKN = (c) => c === 'XX' ? $T('Pays inconnu', "Unknown country") : ({ FR: $T('France', "France"), US: $T('États-Unis', "United States"), MX: $T('Mexique', "Mexico"), ES: $T('Espagne', "Spain"), BR: $T('Brésil', "Brazil"), DE: $T('Allemagne', "Germany"), SA: $T('Arabie saoudite', "Saudi Arabia"), RU: $T('Russie', "Russia") })[c] || (c && /^[A-Z]{2}$/.test(c) && typeof Intl !== 'undefined' && Intl.DisplayNames ? (new Intl.DisplayNames([$lang()], { type: 'region' }).of(c) || c) : '');
      const MKW = (t) => new Proxy(t, { get: (o, c) => o[c] || MKN(String(c)) }); // un nom pour chaque pays, pas de « autres langues »
      const M = MKW({ FR: $T('France', "France"), US: $T('États-Unis', "United States"), MX: $T('Mexique', "Mexico"), ES: $T('Espagne', "Spain"), BR: $T('Brésil', "Brazil") });
      const nf = (n) => this.num((n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + '\u202fM' : n >= 1e3 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n))));
      const xf = (x) => this.num((x >= 100 ? Math.round(x).toLocaleString($loc()) : String(Math.round(x * 10) / 10).replace('.', ',')) + '×');
      const pct = (d) => (d >= 0 ? '+' : '−') + Math.round(Math.abs(d) * 100) + '\u202f%';
      const day = (ms) => new Date(ms).toLocaleDateString($loc(), { day: '2-digit', month: '2-digit' });
      const ago = (ms) => { const d = Math.max(0, Math.round((Date.now() - ms) / 86400000)); return d === 0 ? $T("aujourd'hui", "today") : $T('il y a {n}\u202fj', "{n}d ago", { n: d }); };
      app = {
        icon: D.icon || '', noIcon: !D.icon, name: D.name, niche: this.trd(D.niche), nicheHref: '/app/apps?niche=' + encodeURIComponent(D.niche || ''), kind: ({ app: $T('App', "App"), saas: $T('SaaS', "SaaS"), jeu_mobile: $T('Jeu mobile', "Mobile game") })[D.kind] || '', delta: D.weekDelta === null ? '' : $T('{d} cette semaine', "{d} this week", { d: this.num(pct(D.weekDelta)) }),
        store: D.store || '', play: 'https://play.google.com/store/search?q=' + encodeURIComponent(D.name) + '&c=apps',
        v30: nf(D.views30), ig: D.views30Ig > 0 ? $T('dont {n} sur Instagram', "{n} of them on Instagram", { n: nf(D.views30Ig) }) : $T('vidéos publiées ces 30 jours', "videos posted in the last 30 days"),
        week: nf(D.weeks[5]),
        wd: D.weekDelta === null ? $T('première semaine relevée', "first week tracked") : $T("{d} face à la semaine d'avant", "{d} vs. the week before", { d: this.num(pct(D.weekDelta)) }),
        acc: D.accounts.toLocaleString($loc()), ppw: D.videosPerWeek.toLocaleString($loc()), best: D.bestX ? xf(D.bestX) : '—',
        top10: D.top10Share === null ? '—' : $T('{n}\u202f% des vues', "{n}% of views", { n: Math.round(D.top10Share * 100) }),
        vidsHref: D.videos.length ? '/app/videos/' + D.videos[0].id : '/app/videos',
        crLabel: $T('Tous les créateurs', "All creators"),
        // Les créateurs de CETTE app, tous marchés : Créateurs lit `app` (liste, le nom) et `m` dans l'adresse (F25).
        crHref: '/app/createurs?m=ALL&app=' + encodeURIComponent(D.name || ''),
      };
      const scale = Math.max.apply(null, D.weeks) || 1;
      top = Math.max(1, Math.ceil(scale / 1e6 / 2) * 2);
      W = D.weeks.map((w) => w / 1e6);
      L = D.weeks.map((_, j) => day(D.updatedAt - (6 - j) * 7 * 86400000));
      const T = ['t-navy', 't-plum', 't-pine', 't-violet', 't-amber', 't-umber'];
      const vf = (this.state || {}).vf || 'all';
      const kf = (this.state || {}).kf || 'all';
      const VS = (D.videos || []).filter((v) => (vf === 'sans' ? !v.paid : vf === 'seuls' ? !!v.paid : true) && (kf === 'all' || v.kind === kf));
      vids = VS.slice(0, 6).map((v, i) => ({ t: T[i % T.length], hook: v.hook || '', v: nf(v.views), h: '@' + v.handle, mk: '', age: ago(v.publishedAt), src: v.cover || '', href: '/app/videos/' + v.id, paid: !!v.paid, unpaid: !v.paid, car: v.carousel ? String(v.carousel) : '', bTop: v.carousel ? '20px' : '10px', bTop2: v.carousel ? '46px' : '36px', segs: Array.from({ length: Math.min(+(v.carousel || 0), 12) }, (_, j) => ({ bg: j === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.34)' })) }));
      formats = D.formats.map((f) => ({ icon: f.kind === 'sound' ? ic.son : ic.texte, t: f.kind === 'sound' ? $T('Son « {l} »', "Sound “{l}”", { l: f.label }) : $T('« {l} »', "“{l}”", { l: f.label }),
        meta: $P('{n} compte', '{n} comptes', "{n} account", "{n} accounts", f.accounts), x: f.medX ? $T('{x} en médiane', "{x} median", { x: xf(f.medX) }) : '', xs: f.medX ? xf(f.medX) : '', ok: $T('{v} vues au mieux', "up to {v} views", { v: nf(f.maxViews) }), href: f.page === false ? null : '/app/formats/' + f.id }));
      mk = D.markets.map(([c, p], i) => ({ c: c === 'XX' ? '…' : c, l: c === 'XX' ? $T('Pays inconnu', "Unknown country") : M[c] || c, v: nf(D.views30 * p / 100), p: this.num(p + '\u202f%'), w: p + '%', bg: i === 0 ? 'var(--accent)' : 'var(--line-strong)' }));
      // Vidéos en 7 j : le Radar lit les 30 dernières vidéos d'un compte ; à 30, on sait seulement « au moins 30 » (7C).
      creators = D.creators.slice(0, 6).map((c) => ({ ini: c.handle.charAt(0).toUpperCase(), h: '@' + c.handle, bio: '', mk: c.market || 'XX', mkl: c.market ? M[c.market] || '' : $T('Pays inconnu', "Unknown country"), fans: nf(c.fans),
        v: (c.posts7d || 0) >= 30 ? $T('au moins 30', "at least 30") : String(c.posts7d || 0), cap: (c.posts7d || 0) >= 30, vTitle: (c.posts7d || 0) >= 30 ? CAP30 : '',
        med: c.median ? nf(c.median) : '—', bg: 'var(--thumb-navy)', av: c.avatar || '', noav: true, page: !!c.page, href: '/app/createurs/' + c.handle }));
      const grpN = (n) => this.num(String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'));
      tabs = tabs.map((x, i) => Object.assign({}, x, { n: ['', grpN(D.videoCount || D.videos.length), String(D.formats.length), grpN(D.accounts)][i] }));
      // Rang : dans sa niche (document « apps », toujours chargé), sinon parmi toutes les apps du Radar.
      const all = (this.props.get && this.props.get('apps')) || null;
      const list = all && all.apps ? all.apps : [];
      // Aperçu sans abonnement : « apps » ne porte que le top 3 ; son rang réel vient du serveur (standing, audit Q15).
      const own = list.find((a) => a.slug === D.slug);
      const st = own && own.standing ? own.standing : null;
      let pool = list.filter((a) => a.niche === D.niche);
      const inNiche = D.niche && D.niche !== 'Autres' && pool.length >= 2;
      if (!inNiche) pool = list;
      pool = [...pool].sort((a, b) => b.views30 - a.views30);
      const sum = pool.reduce((s, a) => s + (a.views30 || 0), 0);
      const t0 = D.videos[0];
      src = { views30: D.views30, ig: D.views30Ig || 0, weekDelta: D.weekDelta, accounts: D.accounts, ppw: D.videosPerWeek, bestX: D.bestX,
        top10: D.top10Share, videoCount: D.videoCount || D.videos.length,
        rank: st ? st.rank : pool.length ? pool.findIndex((a) => a.slug === D.slug) + 1 : 0, rankOf: st ? st.of : pool.length, share: st ? st.share : sum ? D.views30 / sum : 0,
        scope: st ? st.niche : inNiche ? D.niche : '', top: t0 ? { cover: t0.cover || '', views: t0.views, handle: t0.handle, x: t0.x, at: t0.publishedAt, href: '/app/videos/' + t0.id } : null };
    }
    // ── Tableau de bord ──
    const nfD = (n) => this.num(n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + '\u202fM' : n >= 1e3 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n || 0)));
    const grp = (n) => this.num(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'));
    const xfD = (x) => this.num((x >= 100 ? grp(x) : String(Math.round(x * 10) / 10).replace('.', ',')) + '×');
    const wk = W.map((v) => v * 1e6);
    const wMax = Math.max(1, ...wk);
    const hatch = 'repeating-linear-gradient(135deg, rgba(255,255,255,0.10) 0 1px, transparent 1px 7px), rgba(255,255,255,0.03)';
    const mean = wk.reduce((s, v) => s + v, 0) / (wk.length || 1);
    const dash = {
      v30: nfD(src.views30),
      v30Sub: src.ig > 0 ? $T('vues sur 30 jours, dont {n} sur Instagram', "views over 30 days, {n} of them on Instagram", { n: nfD(src.ig) }) : $T('vues sur 30 jours', "views over 30 days"),
      delta: src.weekDelta === null ? '' : $T('{d} cette semaine', "{d} this week", { d: this.num((src.weekDelta >= 0 ? '+' : '−') + Math.round(Math.abs(src.weekDelta) * 100) + '\u202f%') }),
      deltaBg: src.weekDelta >= 0 ? 'rgba(92,211,148,0.12)' : 'rgba(255,122,122,0.10)', deltaInk: src.weekDelta >= 0 ? '#5CD394' : '#FF9A9A',
      weeks: wk.map((v, i) => {
        const now = i === wk.length - 1;
        const prev = i ? wk[i - 1] : 0;
        const noise = Math.max(v, prev) < Math.max(...wk) * 0.08; // deux semaines quasi vides : la variation ne dit rien
        const r = prev > 0 && !noise ? v / prev : null;
        const chip = r === null ? '' : this.num(r >= 2 ? '×' + (Math.round(r * 10) / 10).toString().replace('.', ',') : (r >= 1 ? '+' : '−') + Math.round(Math.abs(r - 1) * 100) + '\u202f%');
        const up = r !== null && r >= 1;
        return { isNow: now, val: nfD(v), title: now ? $T('Cette semaine : {v} vues', "This week: {v} views", { v: nfD(v) }) : $T('Semaine du {d} : {v} vues', "Week of {d}: {v} views", { d: L[i], v: nfD(v) }),
          label: now ? $T('Cette sem.', "This wk") : L[i], r: (v / wMax).toFixed(3),
          bg: now ? 'linear-gradient(180deg, #4C9AFF, #0B6FE0)' : hatch,
          shadow: now ? '0 14px 34px rgba(11,111,224,0.45), inset 0 1px 0 rgba(255,255,255,0.35)' : 'inset 0 0 0 1px rgba(255,255,255,0.06)',
          chip, chipBg: up ? 'rgba(92,211,148,0.12)' : 'rgba(255,122,122,0.10)', chipInk: up ? '#5CD394' : '#FF9A9A',
          fw: now ? '600' : '400', labelInk: now ? '#FFFFFF' : '#8A93A3' };
      }),
      avgR: (mean / wMax).toFixed(3), avgLabel: nfD(mean),
      shareLabel: src.scope ? $T('Part de sa niche', "Share of its niche") : $T('Part du Radar', "Share of the Radar"), share: this.num(src.share > 0 && src.share < 0.005 ? '< 1\u202f%' : Math.round(src.share * 100) + '\u202f%'), shareW: Math.min(100, Math.round(src.share * 100)) + '%',
      rank: src.rank ? $T('N°{n}', "#{n}", { n: src.rank }) : '—', rankOf: src.rank ? (src.scope ? (/^[AEÉÈÊIÎOUYH]/.test(src.scope) ? $P('sur {n} app d’{niche}', 'sur {n} apps d’{niche}', "of {n} {niche} app", "of {n} {niche} apps", src.rankOf, { niche: this.trd(src.scope) }) : $P('sur {n} app de {niche}', 'sur {n} apps de {niche}', "of {n} {niche} app", "of {n} {niche} apps", src.rankOf, { niche: this.trd(src.scope) })) : $P('sur {n} app du Radar', 'sur {n} apps du Radar', "of {n} Radar app", "of {n} Radar apps", src.rankOf)) : '',
      rankBadge: src.scope && src.rank && src.rank <= 3 ? $T('N°{n} de sa niche', "#{n} in its niche", { n: src.rank }) : '',
      acc: grp(src.accounts), accLabel: $P('compte', 'comptes', "account", "accounts", src.accounts), ppw: $P('{n} vidéo / sem.', '{n} vidéos / sem.', "{n} video / wk", "{n} videos / wk", src.ppw, { n: grp(src.ppw) }),
      hasTop10: src.top10 !== null && src.accounts > 10, top10: this.num(Math.round((src.top10 || 0) * 100) + '\u202f%'), top10W: Math.round((src.top10 || 0) * 100) + '%',
      othersLine: $T('les {n} autres : {p}\u202f%', "the other {n}: {p}%", { n: src.accounts - 10, p: 100 - Math.round((src.top10 || 0) * 100) }),
      hasTop: !!src.top || !(this.props && this.props.data), noTop: !src.top && !!(this.props && this.props.data),
      top: src.top ? { cover: src.top.cover, href: src.top.href, views: $T('{v} vues', "{v} views", { v: nfD(src.top.views) }), x: src.top.x ? $T('{x} sa normale', "{x} its usual", { x: xfD(src.top.x) }) : '',
        who: '@' + src.top.handle + ' · ' + new Date(src.top.at).toLocaleDateString($loc(), { day: '2-digit', month: '2-digit' }), aria: $T('Lire la vidéo de @{h}', "Play @{h}’s video", { h: src.top.handle }) }
        : { cover: vids[0] ? vids[0].src : '', href: '/app/videos', views: vids[0] ? $T('{v} vues', "{v} views", { v: this.num(vids[0].v) }) : '', x: '', who: vids[0] ? vids[0].h : '', aria: $T('Lire la vidéo', "Play video") },
      vid30: grp(src.videoCount), best: src.bestX ? xfD(src.bestX) : '—',
    };

    vids = vids.map((v) => Object.assign({ href: '/app/videos' }, v));
    formats = formats.map((f) => Object.assign({ href: '/app/formats', xs: String(f.x || '').replace(' en médiane', '') }, f));
    creators = creators.map((c) => Object.assign({ page: true, href: '/app/createurs', vTitle: '', cap: false }, c));

    const P = W.map((v, j) => [70 + j * 110, 200 - v / top * 180]);
    const vm = (m) => { const n = (m || 0) * 1e6; return n >= 999500 ? (n / 1e6).toFixed(1).replace('.', ',') + '\u202fM' : n >= 999.5 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n)); };
    const line = 'M' + P.map((p) => p[0] + ' ' + p[1].toFixed(1)).join(' L');
    const chart = {
      line, area: line + ' L620 200 L70 200 Z', top: vm(top), mid: vm(top / 2),
      aria: $T('Vues par semaine de publication sur 6 semaines : {w} millions', "Views by posting week over 6 weeks: {w} million", { w: this.num(W.map((w) => w.toFixed(1).replace('.', ',')).join(this.lang === 'en' ? '; ' : ' ; ')) }),
      pts: P.map((p, j) => ({ x: p[0], y: p[1].toFixed(1), ty: (p[1] - 14).toFixed(1), v: vm(W[j]), label: L[j], lx: j === 5 ? 636 : p[0], anchor: j === 5 ? 'end' : 'middle', r: j === 5 ? 6 : 4, fill: j === 5 ? '#4C9AFF' : '#0D111A', ink: j === 5 ? '#FFFFFF' : '#9AA3B2', fw: j === 5 ? 700 : 500 }))
    };
    return { nav, tabs, chart, vids, formats, mk, creators, app, dash };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw", "style": "display: flex; flex-wrap: wrap; min-height: 1900px; background: var(--surface); color: var(--ink); font-family: var(--font-body);" },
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
        $h("main", { "class": "fi-main", "style": "flex: 999 1 560px; min-width: 0; padding: 22px 32px 56px; display: flex; flex-direction: column; gap: 20px;" },
          $h("nav", { "aria-label": $T("Fil d’Ariane", "Breadcrumb"), "style": "display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-faint);" },
            $h("a", { "class": "sw-link-quiet", "href": $p("/app/apps") },
              $T("Apps", "Apps")
            ),
            ($v.app?.niche) ? [
              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
              ),
              $h("a", { "class": "sw-link-quiet", "href": $p($u($v.app?.nicheHref)) },
                $t($v.app?.niche)
              )
            ] : null,
            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
            ),
            $h("span", { "style": "color: var(--ink-soft);" },
              $t($v.app?.name)
            )
          ),
          $h("header", { "style": "display: flex; align-items: center; gap: 18px; flex-wrap: wrap;" },
            $h("span", { "class": "sw-app-icon", "style": "width: 64px; height: 64px; border-radius: 18px; display: inline-flex; align-items: center; justify-content: center; background: var(--track); box-shadow: 0 14px 30px rgba(0,0,0,0.45);" },
              ($v.app?.icon) ? [
                $h("img", { "class": "sw-logo-img", "src": $u($v.app?.icon), "alt": "", "loading": "lazy", "decoding": "async" })
              ] : null,
              ($v.app?.noIcon) ? [
                $h("svg", { "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--ink-faint);" },
                  $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linejoin": "round" })
                )
              ] : null
            ),
            $h("div", { "style": "flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 8px;" },
              $h("h1", { "style": "margin: 0; font-family: var(--font-display); font-size: 34px; line-height: 1.05; font-weight: 700; letter-spacing: -0.04em;" },
                $t($v.app?.name)
              ),
              $h("div", { "style": "display: flex; align-items: center; gap: 6px; flex-wrap: wrap;" },
                ($v.app?.niche) ? [
                  $h("span", { "class": "fi-chip" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M3 12V4h8l10 10-8 8zM7.5 7.5h.01", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $t($v.app?.niche)
                  )
                ] : null,
                ($v.app?.kind) ? [
                  $h("span", { "class": "fi-chip" },
                    $t($v.app?.kind)
                  )
                ] : null,
                ($v.dash?.rankBadge) ? [
                  $h("span", { "class": "fi-chip is-on" },
                    $t($v.dash?.rankBadge)
                  )
                ] : null,
                $h("span", { "class": "fi-meta", "style": "display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: 6px; font-size: 13px; color: var(--ink-faint);" },
                  ($v.app?.store) ? [
                    $h("span", { "aria-hidden": "true" },
                      "·"
                    ),
                    $h("a", { "class": "sw-link-quiet", "href": $p($u($v.app?.store)), "target": "_blank", "rel": "noopener" },
                      $T("App Store", "App Store")
                    )
                  ] : null,
                  ($l($v.kept)).map((k) => [
                    $h("span", { "aria-hidden": "true" },
                      "·"
                    ),
                    $h("a", { "class": "sw-link-quiet", "href": $p($u(k?.href)), "title": $T("Dans ton dossier « {0} »", "In your folder “{0}”", [$t(k?.name)]), "style": "display: inline-flex; align-items: center; gap: 6px; max-width: 220px;" },
                      $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                        $h("path", { "d": "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $h("span", { "style": "min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" },
                        $t(k?.name)
                      )
                    )
                  ])
                )
              )
            ),
            $h("div", { "style": "display: flex; gap: 8px; align-items: center;" },
              $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": $v.copyLink, "aria-label": $v.copyAria, "title": $v.copyAria, "style": `background: ${$t($v.copyBg)};` },
                $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round" })
                )
              ),
              $h("span", { "style": "position: relative; display: inline-flex;" },
                $h("button", { "data-aj-trigger": "true", "onClick": $v.toggleAj, "aria-expanded": $v.ajOpen, "aria-haspopup": "dialog", "class": "sw-btn sw-btn-icon", "type": "button", "aria-label": $T("Garder dans un dossier", "Save to a folder"), "title": $T("Garder", "Save"), "style": "background: var(--track);" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M7 4h10v16l-5-3.5L7 20z", "fill": $v.keptFill, "stroke": "currentColor", "stroke-width": "1.8", "stroke-linejoin": "round" })
                  )
                ),
                ($v.aj) ? [
                  $h("span", { "style": "position: absolute; top: calc(100% + 10px); right: 0; z-index: 45;" },
                    $h(AjoutDossier, { "onClose": $v.closeAj, "item": $v.ajItem, "saved": $v.savedFn, "save": $v.saveFn })
                  )
                ] : null
              ),
              ($v.followNo) ? [
                $h("button", { "class": "sw-btn sw-btn-ghost sw-btn-sm", "type": "button", "onClick": $v.toggleFollow, "aria-pressed": "false", "aria-label": $v.followLabel, "title": $v.followTitle, "style": "gap: 8px;" },
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M12 5v14M5 12h14", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round" })
                  ),
                  $T("Suivre", "Follow")
                )
              ] : null,
              ($v.followYes) ? [
                $h("button", { "class": "sw-btn sw-btn-ghost sw-btn-sm sw-follow", "type": "button", "onClick": $v.toggleFollow, "aria-pressed": "true", "aria-label": $v.followAria, "title": $v.followTitle, "style": "min-width: 150px; gap: 8px;" },
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--accent);" },
                    $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  ),
                  $h("span", { "class": "sw-follow-now" },
                    $T("Suivie", "Following")
                  ),
                  $h("span", { "class": "sw-follow-stop" },
                    $T("Ne plus suivre", "Unfollow")
                  )
                )
              ] : null,
              ($v.copyOn) ? [
                $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm", "type": "button", "onClick": $v.openCopy, "aria-haspopup": "dialog", "aria-expanded": $v.cpOpen },
                  $T("Copier le site", "Copy site"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M8 8h11v11H8zM5 16V5h11", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              ] : null
            )
          ),
          ($v.cp) ? [
            $h(CopierA, { "app": $v.cpApp, "kit": $v.cpKit, "request": $v.cpRequest, "copyPrompt": $v.cpCopy, "download": $v.cpDownload, "onClose": $v.closeCopy })
          ] : null,
          $h("div", { "class": "fi-bar", "data-fi-bar": "true" },
            $h("nav", { "class": "fi-tabs", "aria-label": $T("Sections de la fiche", "Page sections") },
              ($l($v.tabs)).map((t) => [
                $h("a", { "class": "fi-tab", "data-fi-tab": "true", "href": $p($u(t?.href)) },
                  $t(t?.label),
                  (t?.n) ? [
                    $h("b", null,
                      $t(t?.n)
                    )
                  ] : null
                )
              ])
            )
          ),
          $h("div", { "id": "fa-ov", "class": "fi-sec", "tabindex": "-1", "style": "display: flex; flex-direction: column; gap: 16px; margin-top: -4px;" },
            $h("div", { "class": "fa-top" },
              $h("section", { "class": "fi-card", "aria-labelledby": "fa-vr", "style": "padding: 20px 22px 16px;" },
                $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 12px;" },
                  $h("h2", { "id": "fa-vr", "class": "fi-ct" },
                    $T("Vues par semaine", "Views per week")
                  ),
                  ($v.dash?.delta) ? [
                    $h("span", { "class": "fi-delta", "style": `background: ${$t($v.dash?.deltaBg)}; color: ${$t($v.dash?.deltaInk)};` },
                      $t($v.dash?.delta)
                    )
                  ] : null
                ),
                $h("div", { "style": "display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; margin-top: 8px;" },
                  $h("span", { "style": "display: flex; align-items: baseline; gap: 10px; min-width: 0; flex-wrap: wrap;" },
                    $h("span", { "class": "fi-big", "style": "font-size: 40px;" },
                      $t($v.dash?.v30)
                    ),
                    $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                      $t($v.dash?.v30Sub)
                    )
                  ),
                  $h("span", { "style": "display: inline-flex; align-items: center; gap: 8px; padding-bottom: 4px; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.04em; color: var(--ink-faint); white-space: nowrap;" },
                    $h("span", { "aria-hidden": "true", "style": "width: 18px; border-top: 1.5px dashed rgba(255,255,255,0.4);" }),
                    $T("MOYENNE {0}", "AVERAGE {0}", [$t($v.dash?.avgLabel)])
                  )
                ),
                $h("div", { "style": "position: relative; flex: 1; min-height: 150px; margin-top: 14px; display: flex; align-items: stretch; gap: 12px;" },
                  $h("span", { "aria-hidden": "true", "style": `position: absolute; left: 0; right: 0; bottom: calc((100% - 58px) * ${$t($v.dash?.avgR)}); border-top: 1.5px dashed rgba(255,255,255,0.28);` }),
                  ($l($v.dash?.weeks)).map((w) => [
                    $h("div", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 6px;" },
                      (w?.isNow) ? [
                        $h("span", { "style": "padding: 4px 9px; border-radius: 9px; background: #161B26; box-shadow: 0 8px 20px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.10); font-family: var(--font-display); font-size: 14px; font-weight: 700; white-space: nowrap;" },
                          $t(w?.val)
                        )
                      ] : null,
                      (w?.chip) ? [
                        $h("span", { "style": `display: inline-flex; align-items: center; height: 20px; padding: 0 7px; border-radius: 999px; background: ${$t(w?.chipBg)}; font-size: 11px; font-weight: 600; color: ${$t(w?.chipInk)}; white-space: nowrap;` },
                          $t(w?.chip)
                        )
                      ] : null,
                      $h("span", { "title": w?.title, "style": `display: block; width: 100%; height: calc((100% - 58px) * ${$t(w?.r)}); min-height: 6px; border-radius: 8px 8px 3px 3px; background: ${$t(w?.bg)}; box-shadow: ${$t(w?.shadow)};` })
                    )
                  ])
                ),
                $h("div", { "style": "display: flex; gap: 12px; margin-top: 8px;" },
                  ($l($v.dash?.weeks)).map((w) => [
                    $h("span", { "style": `flex: 1; min-width: 0; text-align: center; white-space: nowrap; font-size: 11px; font-weight: ${$t(w?.fw)}; color: ${$t(w?.labelInk)};` },
                      $t(w?.label)
                    )
                  ])
                )
              ),
              $h("section", { "class": "fi-card", "aria-labelledby": "fa-place" },
                $h("h2", { "id": "fa-place", "class": "fi-ct" },
                  $T("Sa place", "Its rank")
                ),
                $h("span", { "style": "margin-top: 8px; display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap;" },
                  $h("span", { "class": "fi-big", "style": "font-size: 34px;" },
                    $t($v.dash?.rank)
                  ),
                  $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                    $t($v.dash?.rankOf)
                  )
                ),
                $h("div", { "style": "margin-top: auto; padding-top: 14px; display: flex; flex-direction: column; gap: 7px;" },
                  $h("div", { "style": "display: flex; justify-content: space-between; gap: 10px; font-size: 12px; white-space: nowrap;" },
                    $h("span", { "style": "color: var(--ink-muted); overflow: hidden; text-overflow: ellipsis;" },
                      $t($v.dash?.shareLabel), " ",
                      $h("span", { "style": "color: var(--ink-faint);" },
                        $T("· vues sur 30 j", "· 30-day views")
                      )
                    ),
                    $h("span", { "style": "font-size: 13px; font-weight: 600;" },
                      $t($v.dash?.share)
                    )
                  ),
                  $h("span", { "class": "fi-meter", "aria-hidden": "true" },
                    $h("i", { "style": `width: ${$t($v.dash?.shareW)};` })
                  )
                )
              ),
              $h("section", { "class": "fi-card", "aria-labelledby": "fa-res" },
                $h("h2", { "id": "fa-res", "class": "fi-ct" },
                  $T("Son réseau", "Its network")
                ),
                $h("span", { "style": "margin-top: 8px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap;" },
                  $h("span", { "class": "fi-big", "style": "font-size: 34px;" },
                    $t($v.dash?.acc)
                  ),
                  $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                    $t($v.dash?.accLabel), " · ", $t($v.dash?.ppw)
                  )
                ),
                ($v.dash?.hasTop10) ? [
                  $h("div", { "style": "margin-top: auto; padding-top: 14px; display: flex; flex-direction: column; gap: 7px;" },
                    $h("div", { "style": "display: flex; justify-content: space-between; gap: 10px; font-size: 12px; white-space: nowrap;" },
                      $h("span", { "style": "color: var(--ink-muted); overflow: hidden; text-overflow: ellipsis;" },
                        $T("Part des 10 premiers", "Top 10 share"), " ",
                        $h("span", { "style": "color: var(--ink-faint);" },
                          "· ", $t($v.dash?.othersLine)
                        )
                      ),
                      $h("span", { "style": "font-size: 13px; font-weight: 600;" },
                        $t($v.dash?.top10)
                      )
                    ),
                    $h("span", { "class": "fi-meter", "aria-hidden": "true" },
                      $h("i", { "style": `width: ${$t($v.dash?.top10W)};` })
                    )
                  )
                ] : null
              )
            ),
            $h("div", { "class": "fa-mid" },
              $h("section", { "class": "fi-card fa-v1", "aria-labelledby": "fa-top" },
                $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 10px;" },
                  $h("h2", { "id": "fa-top", "class": "fi-ct" },
                    $T("Sa vidéo n°1", "Its #1 video")
                  ),
                  $h("span", { "style": "font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.08em; color: var(--ink-faint);" },
                    $T("30 JOURS", "30 DAYS")
                  )
                ),
                $h("div", { "class": "fa-v1-body" },
                  ($v.dash?.hasTop) ? [
                    $h("a", { "class": "fa-v1-cover", "href": $p($u($v.dash?.top?.href)), "aria-label": $v.dash?.top?.aria },
                      $h("img", { "src": $u($v.dash?.top?.cover), "alt": "", "loading": "lazy", "decoding": "async" }),
                      $h("span", { "aria-hidden": "true", "style": "position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.3), transparent 32%, transparent 70%, rgba(0,0,0,0.35));" }),
                      ($v.dash?.top?.x) ? [
                        $h("span", { "style": "position: absolute; top: 10px; left: 10px; display: inline-flex; align-items: center; height: 24px; padding: 0 9px; border-radius: 999px; background: rgba(76,154,255,0.85); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25); font-size: 12px; font-weight: 700; color: #FFFFFF; white-space: nowrap;" },
                          $t($v.dash?.top?.x)
                        )
                      ] : null,
                      $h("span", { "aria-hidden": "true", "style": "position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 44px; height: 44px; border-radius: 50%; background: rgba(255,255,255,0.22); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center;" },
                        $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 12 12", "aria-hidden": "true" },
                          $h("path", { "d": "M4 2.5v7l5.5-3.5z", "fill": "#FFFFFF" })
                        )
                      )
                    )
                  ] : null,
                  ($v.dash?.noTop) ? [
                    $h("span", { "class": "fa-v1-cover", "style": "display: flex; align-items: center; justify-content: center; padding: 16px; text-align: center; font-size: 13px; color: var(--ink-faint);" },
                      $T("Pas de vidéo relevée ces 30 jours.", "No videos tracked in the last 30 days.")
                    )
                  ] : null,
                  $h("div", { "class": "fa-v1-info" },
                    ($v.dash?.hasTop) ? [
                      $h("span", { "style": "display: flex; flex-direction: column; gap: 3px; min-width: 0;" },
                        $h("span", { "class": "fi-big", "style": "font-size: 24px; white-space: nowrap;" },
                          $t($v.dash?.top?.views)
                        ),
                        $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                          $t($v.dash?.top?.who)
                        )
                      )
                    ] : null,
                    $h("div", { "class": "fa-v1-tiles" },
                      $h("div", { "class": "fa-v1-tile" },
                        $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap;" },
                          $T("Vidéos · 30 j", "Videos · 30d")
                        ),
                        $h("span", { "class": "fi-big", "style": "font-size: 20px;" },
                          $t($v.dash?.vid30)
                        )
                      ),
                      $h("div", { "class": "fa-v1-tile" },
                        $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap;" },
                          $T("Meilleure · 7 j", "Best · 7d")
                        ),
                        $h("span", { "class": "fi-big", "style": "font-size: 20px; color: var(--accent);" },
                          $t($v.dash?.best)
                        )
                      )
                    )
                  )
                )
              ),
              $h("section", { "class": "fi-card", "aria-labelledby": "fa-f3", "style": "padding: 18px 20px 8px;" },
                $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px;" },
                  $h("h2", { "id": "fa-f3", "class": "fi-ct" },
                    $T("Ses formats", "Its formats")
                  ),
                  ($v.fmtMore) ? [
                    $h("a", { "class": "fi-more", "href": "#fa-fmt", "data-fi-go": "true" },
                      $t($v.fmtMore)
                    )
                  ] : null
                ),
                $h("div", { "class": "fa-list" },
                  ($l($v.fmt3)).map((f) => [
                    $h("a", { "class": "fa-li", "href": $p($u(f?.href)) },
                      $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                        $h("span", { "class": "fa-li-t" },
                          $t(f?.t)
                        ),
                        $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                          $t(f?.meta), " · ", $t(f?.ok)
                        )
                      ),
                      (f?.xs) ? [
                        $h("span", { "title": f?.x, "style": "flex-shrink: 0; font-size: 12px; font-weight: 600; color: #6FB0FF; white-space: nowrap;" },
                          $t(f?.xs)
                        )
                      ] : null
                    )
                  ]),
                  ($v.noFmt) ? [
                    $h("p", { "style": "margin: 10px 0 14px; font-size: 13px; color: var(--ink-faint);" },
                      $T("Aucun format repris chez ses comptes pour l’instant.", "No formats used by its accounts yet.")
                    )
                  ] : null
                )
              ),
              $h("section", { "class": "fi-card", "aria-labelledby": "fa-c3", "style": "padding: 18px 20px 8px;" },
                $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px;" },
                  $h("h2", { "id": "fa-c3", "class": "fi-ct" },
                    $T("Ses créateurs", "Its creators")
                  ),
                  ($v.crMore) ? [
                    $h("a", { "class": "fi-more", "href": "#fa-cr", "data-fi-go": "true" },
                      $t($v.crMore)
                    )
                  ] : null
                ),
                $h("div", { "class": "fa-list" },
                  ($l($v.cr3)).map((c) => [
                    $h("a", { "class": "fa-li", "href": $p($u(c?.href)) },
                      $h("span", { "style": "position: relative; flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%; overflow: hidden; background: #1B2333; display: flex; align-items: center; justify-content: center;" },
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("circle", { "cx": "12", "cy": "9", "r": "4", "fill": "#3A4558" }),
                          $h("path", { "d": "M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4", "fill": "#3A4558" })
                        ),
                        (c?.av) ? [
                          $h("img", { "src": $u(c?.av), "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;", "loading": "lazy", "decoding": "async" })
                        ] : null
                      ),
                      $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                        $h("span", { "style": "font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                          $t(c?.h)
                        ),
                        $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                          $T("{0} abonnés", "{0} followers", [$t(c?.fans)])
                        )
                      ),
                      $h("span", { "title": $T("Vues d’habitude (médiane de ses vidéos)", "Usual views (median of its videos)"), "style": "flex-shrink: 0; font-family: var(--font-display); font-size: 15px; font-weight: 700; white-space: nowrap;" },
                        $t(c?.med)
                      )
                    )
                  ]),
                  ($v.noCr) ? [
                    $h("p", { "style": "margin: 10px 0 14px; font-size: 13px; color: var(--ink-faint);" },
                      $T("Aucun compte relevé pour l’instant.", "No accounts tracked yet.")
                    )
                  ] : null
                )
              )
            )
          ),
          $h("section", { "id": "fa-vid", "class": "fi-sec", "tabindex": "-1", "aria-labelledby": "fa-vid-t", "style": "display: flex; flex-direction: column; gap: 14px; margin-top: 16px;" },
            $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;" },
              $h("h2", { "id": "fa-vid-t", "class": "sw-card-title" },
                $T("Leurs vidéos qui cartonnent", "Their videos blowing up")
              ),
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 14px; flex-wrap: wrap;" },
                ($v.vfOn) ? [
                  $h("span", { "role": "tablist", "aria-label": $T("Placements payés", "Paid placements"), "style": "display: inline-flex; padding: 4px; border-radius: 12px; background: var(--track);" },
                    ($l($v.vfTabs)).map((f) => [
                      $h("button", { "type": "button", "role": "tab", "aria-selected": f?.on, "onClick": f?.pick, "style": `display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 12px; border: 0; border-radius: 9px; background: ${$t(f?.bg)}; color: ${$t(f?.ink)}; font: inherit; font-size: 13px; font-weight: ${$t(f?.fw)}; cursor: pointer; white-space: nowrap;` },
                        (f?.coin) ? [
                          $h("span", { "aria-hidden": "true", "style": "width: 15px; height: 15px; border-radius: 50%; background: #F5B941; color: #1A1206; font-size: 9px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center;" },
                            "€"
                          )
                        ] : null,
                        $t(f?.l),
                        $h("span", { "style": "color: var(--ink-faint); font-weight: 500;" },
                          $t(f?.n)
                        )
                      )
                    ])
                  )
                ] : null,
                $h("a", { "class": "sw-more", "href": $p($u($v.app?.vidsHref)) },
                  $T("Les regarder une par une", "Watch them one by one"),
                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            ($v.kfOn) ? [
              $h("div", { "role": "tablist", "aria-label": $T("Type de contenu", "Content type"), "style": "display: flex; flex-wrap: wrap; gap: 6px;" },
                ($l($v.kfTabs)).map((k) => [
                  $h("button", { "type": "button", "role": "tab", "aria-selected": k?.on, "onClick": k?.pick, "style": `display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 12px; border: 0; border-radius: 999px; background: ${$t(k?.bg)}; color: ${$t(k?.ink)}; font: inherit; font-size: 13px; font-weight: ${$t(k?.fw)}; cursor: pointer; white-space: nowrap;` },
                    $t(k?.l),
                    $h("span", { "style": "color: var(--ink-faint); font-weight: 500;" },
                      $t(k?.n)
                    )
                  )
                ])
              )
            ] : null,
            $h("div", { "style": "display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px;" },
              ($l($v.vids)).map((v) => [
                $h("a", { "href": $p($u(v?.href)), "style": "display: flex; flex-direction: column; gap: 8px; min-width: 0; text-decoration: none;" },
                  $h("span", { "class": `sw-video ${$t(v?.t)}`, "style": "display: block;" },
                    $h("img", { "class": "sw-cover", "src": $u(v?.src), "alt": v?.hook, "loading": "lazy", "decoding": "async" }),
                    $h("span", { "class": "sw-video-shade" }),
                    (v?.car) ? [
                      $h("span", { "aria-hidden": "true", "style": "position: absolute; top: 7px; left: 10px; right: 10px; z-index: 3; display: flex; gap: 3px;" },
                        ($l(v?.segs)).map((g) => [
                          $h("span", { "style": `flex: 1; height: 3px; border-radius: 2px; background: ${$t(g?.bg)}; box-shadow: 0 1px 3px rgba(0,0,0,0.25);` })
                        ])
                      )
                    ] : null,
                    (v?.car) ? [
                      $h("span", { "title": $T("Carrousel de {0} photos", "{0}-photo carousel", [$t(v?.car)]), "aria-label": $T("Carrousel", "Carousel"), "style": `position: absolute; top: ${$t(v?.bTop)}; right: 10px; z-index: 2; height: 22px; padding: 0 7px; border-radius: 999px; background: rgba(5,7,12,0.62); color: #FFFFFF; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;` },
                        $h("svg", { "width": "11", "height": "11", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M8 8h12v12H8zM4 16V4h12", "fill": "none", "stroke": "currentColor", "stroke-width": "2.6", "stroke-linejoin": "round" })
                        ),
                        $t(v?.car)
                      )
                    ] : null,
                    (v?.paid) ? [
                      $h("span", { "style": `position: absolute; top: ${$t(v?.bTop)}; left: 10px; z-index: 2;` },
                        $h("span", { "style": "display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px 0 4px; border-radius: 999px; background: #F5B941; color: #1A1206; font-size: 10.5px; font-weight: 700; white-space: nowrap;" },
                          $h("span", { "aria-hidden": "true", "style": "width: 13px; height: 13px; border-radius: 50%; background: rgba(26,18,6,0.14); display: inline-flex; align-items: center; justify-content: center; font-size: 9px;" },
                            "€"
                          ),
                          $T("Placement payé", "Paid placement")
                        )
                      ),
                      $h("span", { "class": "sw-badge", "style": `position: absolute; top: ${$t(v?.bTop2)}; left: 10px; height: 20px; font-size: 10.5px; background: rgba(5,7,12,0.55); color: #FFFFFF;` },
                        $t(v?.age)
                      )
                    ] : null,
                    (v?.unpaid) ? [
                      $h("span", { "class": "sw-badge", "style": `position: absolute; top: ${$t(v?.bTop)}; left: 10px; height: 22px; font-size: 11px; background: rgba(5,7,12,0.55); color: #FFFFFF;` },
                        $t(v?.age)
                      )
                    ] : null,
                    $h("span", { "class": "sw-video-foot" },
                      $h("span", { "class": "sw-video-views" },
                        $t(v?.v)
                      )
                    )
                  ),
                  $h("span", { "style": "font-size: 12px; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" },
                    $t(v?.h)
                  )
                )
              ])
            )
          ),
          $h("section", { "id": "fa-fmt", "class": "fi-sec fi-card", "tabindex": "-1", "aria-labelledby": "fa-fmt-t", "style": "margin-top: 16px; padding: 22px 24px 10px;" },
            $h("div", { "class": "sw-card-head", "style": "margin-bottom: 6px;" },
              $h("h2", { "id": "fa-fmt-t", "class": "sw-card-title" },
                $T("Les formats qui cartonnent chez eux", "The formats blowing up for them")
              ),
              $h("a", { "class": "sw-more", "href": $p("/app/formats") },
                $T("Tous les formats", "All formats"),
                $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            ),
            $h("div", { "class": "fa-fmts" },
              ($l($v.formats)).map((f) => [
                $h("a", { "href": $p($u(f?.href)), "style": "text-decoration: none; color: inherit; display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 14px 0; border-top: 1px solid var(--line);" },
                  $h("span", { "style": "width: 32px; height: 32px; border-radius: 10px; background: var(--track); color: var(--ink-muted); display: inline-flex; align-items: center; justify-content: center;" },
                    $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": f?.icon, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "display: flex; flex-direction: column; gap: 3px; min-width: 0;" },
                    $h("span", { "class": "fa-li-t", "style": "font-size: 14px;" },
                      $t(f?.t)
                    ),
                    $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                      $t(f?.meta)
                    )
                  ),
                  $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-end; gap: 4px;" },
                    $h("span", { "style": "font-family: var(--font-mono); font-size: 13px; color: var(--accent); white-space: nowrap;" },
                      $t(f?.x)
                    ),
                    $h("span", { "style": "font-size: 11px; color: var(--ink-faint); white-space: nowrap;" },
                      $t(f?.ok)
                    )
                  )
                )
              ])
            ),
            ($v.noFmt) ? [
              $h("p", { "style": "margin: 6px 0 16px; font-size: 14px; color: var(--ink-muted);" },
                $T("Aucun format repris chez ses comptes pour l’instant.", "No formats used by its accounts yet.")
              )
            ] : null
          ),
          $h("div", { "id": "fa-cr", "class": "fi-sec", "tabindex": "-1", "style": "display: flex; flex-direction: column; gap: 16px; margin-top: 16px;" },
            $h("section", { "class": "fi-card", "aria-labelledby": "fa-cr-t", "style": "padding: 8px 24px 12px;" },
              $h("div", { "class": "sw-card-head", "style": "padding: 16px 0 6px;" },
                $h("h2", { "id": "fa-cr-t", "class": "sw-card-title" },
                  $T("Les créateurs qui le poussent", "The creators promoting it")
                ),
                $h("a", { "class": "sw-more", "href": $p($u($v.app?.crHref)) },
                  $t($v.app?.crLabel),
                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              ),
              $h("div", { "role": "table", "aria-label": $T("Les créateurs qui le poussent", "The creators promoting it"), "style": "margin-top: 18px;" },
                $h("div", { "role": "row", "class": "fa-crt", "style": "padding-bottom: 10px;" },
                  $h("span", { "role": "columnheader", "class": "fa-crt-h", "style": "text-align: left;" },
                    $T("COMPTE", "ACCOUNT")
                  ),
                  $h("span", { "role": "columnheader", "class": "fa-crt-h" },
                    $T("ABONNÉS", "FOLLOWERS")
                  ),
                  $h("span", { "role": "columnheader", "class": "fa-crt-h" },
                    $T("VIDÉOS 7 J", "VIDEOS 7D")
                  ),
                  $h("span", { "role": "columnheader", "class": "fa-crt-h" },
                    $T("VUES D’HABITUDE", "USUAL VIEWS")
                  ),
                  $h("span", { "role": "columnheader", "aria-label": $T("Fiche", "Page") })
                ),
                ($l($v.creators)).map((c) => [
                  $h("div", { "role": "row", "class": "fa-crt", "style": "min-height: 64px; border-top: 1px solid var(--line);" },
                    $h("span", { "role": "cell", "style": "display: inline-flex; align-items: center; gap: 14px; min-width: 0;" },
                      $h("span", { "style": "position: relative; flex-shrink: 0; width: 40px; height: 40px;" },
                        $h("span", { "style": "position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: #1B2333; display: flex; align-items: center; justify-content: center;" },
                          (c?.av) ? [
                            $h("img", { "src": $u(c?.av), "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;", "loading": "lazy", "decoding": "async" })
                          ] : null,
                          (c?.noav) ? [
                            $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("circle", { "cx": "12", "cy": "9", "r": "4", "fill": "#3A4558" }),
                              $h("path", { "d": "M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4", "fill": "#3A4558" })
                            )
                          ] : null
                        ),
                        (c?.mk) ? [
                          $h("span", { "class": "sw-flag", "data-c": c?.mk, "title": c?.mkl, "style": "position: absolute; right: -3px; bottom: -3px; width: 15px; height: 15px; box-shadow: 0 0 0 2px #121722;" })
                        ] : null
                      ),
                      $h("span", { "style": "display: flex; flex-direction: column; gap: 2px; min-width: 0;" },
                        $h("span", { "style": "font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                          $t(c?.h)
                        ),
                        (c?.bio) ? [
                          $h("span", { "style": "font-size: 13px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                            $t(c?.bio)
                          )
                        ] : null
                      )
                    ),
                    $h("span", { "role": "cell", "style": "text-align: right; font-size: 15px; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--ink-soft);" },
                      $t(c?.fans)
                    ),
                    $h("span", { "role": "cell", "style": "text-align: right; font-size: 15px; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--ink-soft);" },
                      $t(c?.v),
                      (c?.cap) ? [
                        " ",
                        $h("span", { "class": "sw-info", "tabindex": "0", "role": "note", "aria-label": c?.vTitle, "data-tip": c?.vTitle },
                          $T("i", "i")
                        )
                      ] : null
                    ),
                    $h("span", { "role": "cell", "style": "text-align: right; font-family: var(--font-display); font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap;" },
                      $t(c?.med)
                    ),
                    $h("span", { "role": "cell", "style": "text-align: right;" },
                      (c?.page) ? [
                        $h("a", { "class": "sw-more", "href": $p($u(c?.href)), "style": "justify-content: flex-end; color: var(--accent); white-space: nowrap;" },
                          $T("Voir la fiche", "View page"),
                          $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      ] : null
                    )
                  )
                ])
              ),
              ($v.noCr) ? [
                $h("p", { "style": "margin: 8px 0 14px; font-size: 14px; color: var(--ink-muted);" },
                  $T("Aucun compte relevé pour l’instant.", "No accounts tracked yet.")
                )
              ] : null
            ),
            ($v.mkHas) ? [
              $h("section", { "class": "fi-card", "aria-labelledby": "fa-mk", "style": "padding: 22px 24px 20px; gap: 16px;" },
                $h("div", { "class": "sw-card-head" },
                  $h("h2", { "id": "fa-mk", "class": "sw-card-title" },
                    $T("D’où publient ses comptes", "Where its accounts post from")
                  ),
                  $h("span", { "class": "sw-card-sub" },
                    $T("Vues 30 j", "Views 30d")
                  )
                ),
                $h("div", { "class": "fa-mks" },
                  ($l($v.mkShown)).map((m) => [
                    $h("div", { "style": "display: grid; grid-template-columns: minmax(0, 1fr) 52px; gap: 12px; align-items: center;" },
                      $h("span", { "style": "display: flex; flex-direction: column; gap: 6px; min-width: 0;" },
                        $h("span", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px;" },
                          $h("span", { "style": "display: inline-flex; align-items: center; gap: 8px; min-width: 0; color: var(--ink-soft);" },
                            $h("span", { "class": "sw-flag", "data-c": m?.c, "aria-hidden": "true", "style": "flex-shrink: 0;" }),
                            $h("span", { "style": "min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(m?.l)
                            )
                          ),
                          $h("span", { "style": "flex-shrink: 0; white-space: nowrap; color: var(--ink-faint);" },
                            $t(m?.v)
                          )
                        ),
                        $h("span", { "style": "height: 6px; border-radius: 3px; background: var(--track); overflow: hidden;" },
                          $h("span", { "style": `display: block; height: 6px; width: ${$t(m?.w)}; background: ${$t(m?.bg)}; border-radius: 3px;` })
                        )
                      ),
                      $h("span", { "style": "text-align: right; white-space: nowrap; font-family: var(--font-display); font-size: 17px; font-weight: 700;" },
                        $t(m?.p)
                      )
                    )
                  ])
                ),
                ($v.mkMore) ? [
                  $h("button", { "type": "button", "onClick": $v.toggleMk, "aria-expanded": $v.mkOpen, "style": "align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: transparent; color: var(--accent); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;" },
                    $t($v.mkMoreLabel),
                    $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": `transform: ${$t($v.mkRot)};` },
                      $h("path", { "d": "M6 9l6 6 6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ] : null
              )
            ] : null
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
