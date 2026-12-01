// Généré par scripts/dc2preact.py depuis design/app/MDossier.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $loc, $lang, $num } from '../../runtime.js';
import MAjout from './MAjout.js';
import MPalette from './MPalette.js';

export default class MDossier extends DCLogic {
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
    return {
      me, getFn: this.props && this.props.get, savedFn: this.props && this.props.saved, saveFn: this.props && this.props.save, ajItem: null, pal: !!st.pal, openPal: () => this.setState({ pal: true }), closePal: () => this.setState({ pal: false }),
      aj: !!st.aj, openAj: () => this.setState({ aj: true }), closeAj: () => this.setState({ aj: false })
    };
  }
  extraVals(b) {
    const st = this.state || {};
    const P = this.props || {};
    const live = typeof P.saved === 'function' && typeof P.save === 'function';
    const DAY = 86400000;
    // « modifié / Ajouté / Ajoutée aujourd’hui, hier, le 12/11 » : des phrases entières (l'anglais dit « Added on 11/12 »).
    const days = (ms) => { const d = new Date(ms), z = new Date();
      return Math.round((new Date(z.getFullYear(), z.getMonth(), z.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / DAY); };
    const dd = (ms) => new Date(ms).toLocaleDateString($loc(), { day: '2-digit', month: '2-digit' });
    const edited = (ms) => { const n = days(ms); return n <= 0 ? $T('modifié aujourd’hui', "updated today") : n === 1 ? $T('modifié hier', "updated yesterday") : $T('modifié le {d}', "updated on {d}", { d: dd(ms) }); };
    const made = (ms) => { const n = days(ms); return n <= 0 ? $T('créé aujourd’hui', "created today") : n === 1 ? $T('créé hier', "created yesterday") : $T('créé le {d}', "created on {d}", { d: dd(ms) }); };
    const addedM = (ms) => { if (!ms) return $T('Ajouté', "Added"); const n = days(ms); return n <= 0 ? $T('Ajouté aujourd’hui', "Added today") : n === 1 ? $T('Ajouté hier', "Added yesterday") : $T('Ajouté le {d}', "Added on {d}", { d: dd(ms) }); };
    const addedF = (ms) => { if (!ms) return $T('Ajoutée', "Added"); const n = days(ms); return n <= 0 ? $T('Ajoutée aujourd’hui', "Added today") : n === 1 ? $T('Ajoutée hier', "Added yesterday") : $T('Ajoutée le {d}', "Added on {d}", { d: dd(ms) }); };
    const nf = (n) => this.num((n >= 999500 ? (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + '\u202fM' : n >= 999.5 ? Math.round(n / 1e3) + '\u202fk' : String(Math.round(n || 0))));
    const xf = (x) => this.num((x >= 100 ? Math.round(x).toLocaleString('en-US').replace(/,/g, '\u202f') : x >= 10 ? String(Math.round(x)) : String(Math.round(x * 10) / 10).replace('.', ',')) + '×');
    const ICO = { app: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', format: 'M5 6h14M12 6v13M9 19h6', sound: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
      creator: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6', video: 'M8 5.5l11 6.5-11 6.5z' };
    // Sur le canevas : le dossier d'exemple, en état local.
    const EX = [{ id: 'etudes', name: 'Études, ce qui marche', createdAt: 0, items: []
      .concat((b.apps || []).map((a) => ({ kind: 'app', id: a.n, label: a.n, cover: a.logo || null, at: 0, s: a.niche + ' · ' + a.v })))
      .concat((b.fmts || []).map((f) => ({ kind: 'format', id: f.raw, label: f.quote, cover: ((f.cov || [])[0] || {}).src || null, at: 0, s: $T('{n} comptes', "{n} accounts", { n: f.n }) + ' · ' + $T('{x} la normale', "{x} usual", { x: f.med }) })))
      .concat(b.joel ? [{ kind: 'creator', id: 'learnwithjoel1', label: b.joel.h, cover: b.joel.av || null, at: 0, s: b.joel.s }] : [])
      .concat(b.vid ? [{ kind: 'video', id: b.vid.id, label: b.vid.h, cover: b.vid.src || null, at: 0, s: b.vid.app + ' · ' + b.vid.when }] : []) }];
    const read = () => (live ? P.saved('folders') : ((this.state || {}).local || EX));
    const change = (fn) => { const cur = read(); if (cur === undefined) return; const next = fn(Array.isArray(cur) ? cur : []); if (live) P.save('folders', next); else this.setState({ local: next }); };
    const raw = read();
    const loading = raw === undefined;
    const all = Array.isArray(raw) ? raw : [];
    // Le dossier de l'adresse (/app/dossiers/<id>) ; sur le canevas, ?d=<id> ou le dossier d'exemple.
    let id = P.params && P.params.id;
    if (!id && !live) { try { id = new URLSearchParams(location.search).get('d'); } catch (e) {} }
    let folder = all.filter((f) => f.id === id)[0] || null;
    if (!folder && !live) folder = all[0] || null;
    const gone = !loading && !folder;
    const goneText = st.deleted ? $T('Dossier supprimé.', "Folder deleted.") : $T('Ce dossier n’existe plus.', "This folder no longer exists.");
    if (!folder) return { has: false, gone, goneText, folderName: st.deleted ? $T('Dossier supprimé', "Folder deleted") : $T('Dossier', "Folder"), metaLabel: '', secs: [], tabs: [], empty: false };
    const G = (k) => (live && typeof P.get === 'function' ? P.get(k) : undefined);
    const byKey = (doc, list, key) => { const m = {}; ((doc && doc[list]) || []).forEach((x) => { m[x[key]] = x; }); return m; };
    const A = byKey(G('apps'), 'apps', 'slug'), F = byKey(G('formats'), 'formats', 'id');
    const items = folder.items || [];
    const drop = (it) => change((fs) => fs.map((f) => (f.id !== folder.id ? f : Object.assign({}, f, { items: (f.items || []).filter((x) => !(x.kind === it.kind && x.id === it.id)) }))));
    const row = (x) => {
      let t = x.label || x.id, s = x.s || '', src = x.cover || '', ico = ICO[x.kind] || ICO.video, href = '/app/videos/' + x.id;
      if (x.kind === 'app') { const a = A[x.id]; t = a ? a.name : t; s = a ? this.trd(a.niche) + ' · ' + $T('{v} vues en 30 j', "{v} views in 30d", { v: nf(a.views30) }) : s || $T('App', "App"); src = (a && a.icon) || src; href = live ? '/app/apps/' + x.id : '/app/apps'; }
      else if (x.kind === 'format') { const f = F[x.id]; if (f) { t = f.kind === 'sound' ? $T('Son « {x} »', "Sound “{x}”", { x: f.label }) : $T('« {x} »', "“{x}”", { x: f.label }); ico = f.kind === 'sound' ? ICO.sound : ICO.format;
          s = $T('{n} comptes', "{n} accounts", { n: f.accounts }) + (f.medX ? ' · ' + $T('{x} la normale', "{x} usual", { x: xf(f.medX) }) : ''); src = src || ((f.members || []).filter((m) => m.cover)[0] || {}).cover || ''; }
        s = s || $T('Format', "Format"); href = live ? '/app/formats/' + x.id : '/app/formats'; }
      else if (x.kind === 'creator') { s = s || addedM(x.at); href = live ? '/app/createurs/' + x.id : '/app/createurs'; }
      else { s = s || addedF(x.at); }
      return { t, s, src, ico, href, rad: x.kind === 'creator' ? '50%' : '12px', remove: () => drop(x), rmLabel: $T('Retirer {x} du dossier', "Remove {x} from folder", { x: t }) };
    };
    const GR = [['app', 'Apps'], ['format', 'Formats'], ['creator', 'Créateurs'], ['video', 'Vidéos']];
    const tab = st.tab || 'Tout';
    const TL = { Apps: 'app', Formats: 'format', 'Créateurs': 'creator', 'Vidéos': 'video' };
    // Les onglets et les titres : la clé (française) reste dans l'état et choisit l'icône (data-i), le libellé suit la langue.
    const TABL = { Tout: $T('Tout', "All"), Apps: $T('Apps', "Apps"), Formats: $T('Formats', "Formats"), 'Créateurs': $T('Créateurs', "Creators"), 'Vidéos': $T('Vidéos', "Videos") };
    const secs = GR.filter((g) => tab === 'Tout' || TL[tab] === g[0]).map((g) => { const its = items.filter((x) => x.kind === g[0]).map(row);
      return { ki: g[1], title: TABL[g[1]], n: String(its.length), items: its.map((r, i) => Object.assign(r, { sep: i === 0 ? 'transparent' : 'var(--line)' })) }; }).filter((g) => g.items.length);
    const last = Math.max(folder.createdAt || 0, ...items.map((x) => x.at || 0));
    const name = folder.name, draft = st.draft == null ? name : st.draft;
    const saveName = () => { const n = draft.trim(); if (!n) return; change((fs) => fs.map((f) => (f.id === folder.id ? Object.assign({}, f, { name: n }) : f))); this.setState({ renaming: false, draft: null }); };
    return { has: true, gone: false, goneText, folderName: name, empty: items.length === 0, secs,
      metaLabel: $P('{n} élément', '{n} éléments', "{n} item", "{n} items", items.length) + (last ? ' · ' + (items.length ? edited : made)(last) : ''),
      tabs: [['Tout', items.length]].concat(GR.map((g) => [g[1], items.filter((x) => x.kind === g[0]).length])).filter((t, i) => i === 0 || t[1] > 0)
        .map((t) => ({ l: TABL[t[0]], n: t[1], on: t[0] === tab ? 'true' : 'false', pick: () => this.setState({ tab: t[0] }) })),
      renaming: !!st.renaming, draft, startRename: () => this.setState({ renaming: true, confirming: false, draft: name }), cancelRename: () => this.setState({ renaming: false, draft: null }),
      onDraft: (e) => this.setState({ draft: e.target.value }), saveName,
      draftKeys: (e) => { if (e.key === 'Enter') { e.preventDefault(); saveName(); } else if (e.key === 'Escape') { e.preventDefault(); this.setState({ renaming: false, draft: null }); } },
      setDraft: (el) => { if (el && el !== this.draftEl) { this.draftEl = el; el.focus(); el.select(); } },
      confirming: !!st.confirming, confirmText: $T('Supprimer « {name} » ?', "Delete “{name}”?", { name }),
      confirmSub: items.length ? $P('L’élément qu’il range ne sera plus gardé ici.', 'Les {n} éléments qu’il range ne seront plus gardés ici.', "The item in it won’t be saved here anymore.", "The {n} items in it won’t be saved here anymore.", items.length) : $T('Il est vide.', "It’s empty."),
      askDelete: () => this.setState({ confirming: true, renaming: false }), cancelDelete: () => this.setState({ confirming: false }),
      doDelete: () => { change((fs) => fs.filter((f) => f.id !== folder.id)); this.setState({ confirming: false, deleted: true }); } };
  }

  baseVals() {
    const tabs = [{"l": "Tout", "n": 7, "on": "true"}, {"l": "Apps", "n": 3, "on": "false"}, {"l": "Formats", "n": 2, "on": "false"}, {"l": "Créateurs", "n": 1, "on": "false"}, {"l": "Vidéos", "n": 1, "on": "false"}];
    const apps = (globalThis.__dcSample?.["MDossier"]?.["apps"] ?? []);
    const fmts = (globalThis.__dcSample?.["MDossier"]?.["fmts"] ?? []);
    const joel = (globalThis.__dcSample?.["MDossier"]?.["joel"] ?? {"av":"","noav":false,"h":"","s":"","x":""});
    const vkey = (s) => { const m = String(s).match(/v-(\d+)\.jpg/) || String(s).match(/_blob\/([0-9a-f]{32})/); return m ? m[1] : ''; };
    let vid = (globalThis.__dcSample?.["MDossier"]?.["vid"] ?? {"src":"","h":"","app":"","v":"","x":"","id":"","mk":"","date":"","when":""});
    vid = Object.assign({}, vid, { href: '/app/videos/' + vkey(vid.src) });
    return { tabs, apps, fmts, joel, vid };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw ", "style": "position: relative; width: 100%; min-height: 100vh; padding-bottom: calc(96px + env(safe-area-inset-bottom)); box-sizing: border-box; overflow-x: clip; background: var(--surface); color: var(--ink); font-family: var(--font-body);" },
        $h("header", { "style": "position: sticky; top: 0; z-index: 6; height: 56px; padding: 0 14px 0 20px; display: flex; align-items: center; gap: 4px; background: rgba(8,11,18,0.86); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-bottom: 1px solid var(--line);" },
          $h("span", { "style": "flex: 1; min-width: 0; display: flex; align-items: center; gap: 4px;" },
            $h("a", { "class": "sw-btn sw-btn-icon", "href": $p("/app/dossiers"), "aria-label": $T("Retour", "Back"), "style": "flex-shrink: 0; width: 44px; height: 44px; margin-left: -10px;" },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M15 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $h("span", { "style": "flex: 1; min-width: 0; font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
              $t($v.folderName)
            )
          )
        ),
        ($v.gone) ? [
          $h("div", { "style": "padding: 56px 24px 0; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center;" },
            $h("p", { "style": "margin: 0; font-size: 17px; font-weight: 600;" },
              $t($v.goneText)
            ),
            $h("a", { "class": "sw-link", "href": $p("/app/dossiers"), "style": "min-height: 44px; display: inline-flex; align-items: center;" },
              $T("Voir mes dossiers", "Go to my folders")
            )
          )
        ] : null,
        ($v.has) ? [
          $h("div", { "style": "padding: 14px 20px 0; display: flex; align-items: center; justify-content: space-between;" },
            $h("span", { "style": "font-size: 13px; color: var(--ink-faint);" },
              $t($v.metaLabel)
            ),
            $h("span", { "style": "display: flex; gap: 2px;" },
              $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": $v.startRename, "aria-label": $T("Renommer le dossier", "Rename folder"), "style": "width: 44px; height: 44px; flex-shrink: 0;" },
                $h("svg", { "width": "19", "height": "19", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": $v.askDelete, "aria-label": $T("Supprimer le dossier", "Delete folder"), "style": "width: 44px; height: 44px; flex-shrink: 0;" },
                $h("svg", { "width": "19", "height": "19", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            )
          ),
          ($v.renaming) ? [
            $h("div", { "class": "sw-card is-featured", "style": "margin: 12px 20px 0; border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 12px;" },
              $h("label", { "class": "sw-label", "for": "m-rn" },
                $T("Nouveau nom", "New name")
              ),
              $h("input", { "ref": $v.setDraft, "class": "sw-input", "id": "m-rn", "type": "text", "value": $v.draft, "onInput": $v.onDraft, "onKeyDown": $v.draftKeys, "autocomplete": "off", "style": "font-size: 16px;" }),
              $h("div", { "style": "display: flex; justify-content: flex-end; align-items: center; gap: 14px;" },
                $h("button", { "type": "button", "onClick": $v.cancelRename, "style": "min-height: 44px; border: 0; background: transparent; color: var(--ink-muted); font-family: inherit; font-size: 15px; cursor: pointer;" },
                  $T("Annuler", "Cancel")
                ),
                $h("button", { "class": "sw-btn sw-btn-primary", "type": "button", "onClick": $v.saveName },
                  $T("Enregistrer", "Save"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          ] : null,
          ($v.confirming) ? [
            $h("div", { "class": "sw-card is-featured", "style": "margin: 12px 20px 0; border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 10px;" },
              $h("span", { "style": "font-size: 16px; font-weight: 600; line-height: 1.4;" },
                $t($v.confirmText)
              ),
              $h("span", { "style": "font-size: 14px; line-height: 1.5; color: var(--ink-muted);" },
                $t($v.confirmSub)
              ),
              $h("div", { "style": "display: flex; justify-content: flex-end; align-items: center; gap: 14px;" },
                $h("button", { "type": "button", "onClick": $v.cancelDelete, "style": "min-height: 44px; border: 0; background: transparent; color: var(--ink-muted); font-family: inherit; font-size: 15px; cursor: pointer;" },
                  $T("Annuler", "Cancel")
                ),
                $h("button", { "class": "sw-btn sw-btn-primary", "type": "button", "onClick": $v.doDelete },
                  $T("Supprimer", "Delete"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          ] : null,
          $h("div", { "style": "padding-top: 8px; display: flex; gap: 10px; overflow-x: auto; padding: 0 20px; scrollbar-width: none; -webkit-overflow-scrolling: touch;" },
            ($l($v.tabs)).map((t) => [
              $h("button", { "class": "sw-pill", "type": "button", "aria-pressed": t?.on, "onClick": t?.pick, "style": "height: 44px; flex-shrink: 0;" },
                $t(t?.l),
                $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                  $t(t?.n)
                )
              )
            ])
          ),
          ($v.empty) ? [
            $h("p", { "style": "margin: 24px 20px 0; font-size: 15px; line-height: 1.5; color: var(--ink-muted);" },
              $T("Ce dossier est vide. Range-y une app, un format, un créateur ou une vidéo depuis sa fiche, avec le bouton dossier.", "This folder is empty. Add an app, a format, a creator or a video from its page with the folder button.")
            )
          ] : null,
          ($l($v.secs)).map((g) => [
            $h("div", { "style": "padding: 22px 20px 10px; display: flex; align-items: baseline; gap: 8px;" },
              $h("h2", { "style": "display: flex; align-items: center; gap: 8px; margin: 0; font-size: 17px; font-weight: 700;" },
                $h("span", { "class": "m-ic", "data-i": g?.ki, "aria-hidden": "true", "style": "width: 16px; height: 16px;" }),
                $t(g?.title)
              ),
              $h("span", { "style": "font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint);" },
                $t(g?.n)
              )
            ),
            $h("div", { "class": "sw-card", "style": "margin: 0 20px; border-radius: 20px; padding: 0; overflow: hidden;" },
              ($l(g?.items)).map((x) => [
                $h("div", { "style": `display: flex; align-items: center; gap: 4px; padding: 0 6px 0 14px; border-top: 1px solid ${$t(x?.sep)};` },
                  $h("a", { "href": $p($u(x?.href)), "style": "flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; min-height: 64px; text-decoration: none; color: inherit;" },
                    $h("span", { "style": `position: relative; width: 44px; height: 44px; border-radius: ${$t(x?.rad)}; overflow: hidden; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(150deg, #28405E, #0A0C12 58%, #28405E 130%); color: #E4E7EC;` },
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": x?.ico, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      (x?.src) ? [
                        $h("img", { "class": "sw-cover", "src": $u(x?.src), "alt": "", "loading": "lazy", "decoding": "async" })
                      ] : null
                    ),
                    $h("span", { "style": "min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                      $h("span", { "style": "font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                        $t(x?.t)
                      ),
                      $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                        $t(x?.s)
                      )
                    )
                  ),
                  $h("button", { "class": "sw-btn sw-btn-icon", "type": "button", "onClick": x?.remove, "aria-label": x?.rmLabel, "style": "width: 44px; height: 44px; flex-shrink: 0;" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              ])
            )
          ])
        ] : null,
        ($v.pal) ? [
          $h("div", { "style": "position: fixed; inset: 0; z-index: 60;" },
            $h(MPalette, { "onClose": $v.closePal, "get": $v.getFn })
          )
        ] : null,
        ($v.aj) ? [
          $h("div", { "style": "position: fixed; inset: 0; z-index: 70;" },
            $h(MAjout, { "onClose": $v.closeAj, "item": $v.ajItem, "saved": $v.savedFn, "save": $v.saveFn })
          )
        ] : null
      )
    ];
  }
}
