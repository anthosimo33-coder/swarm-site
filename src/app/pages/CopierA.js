// Généré par scripts/dc2preact.py depuis design/app/CopierA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $tr, $lang } from '../../runtime.js';

export default class CopierA extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  lang = $lang(); // la langue de la page (src/i18n.js)
  componentDidMount() {
    // La fenêtre prend le focus (Échap la ferme) ; le focus revient au bouton qui l'a ouverte à la fermeture.
    this.back = document.activeElement;
    if (this.root) this.root.focus();
  }
  componentWillUnmount() { if (this.back && this.back.focus) try { this.back.focus(); } catch (e) {} }
  // « Copier le site » (maquette 2A, 02/12) : la fenêtre en trois étapes. Sur le site, `kit` vient de convex/kits.ts:get
  // (le routeur, src/app/main.js) ; sur le canevas, l'état « prêt ».
  live() { return typeof (this.props || {}).request === 'function'; }
  etat() {
    const P = this.props || {}, st = this.state || {};
    if (!this.live()) return st.copied ? 'copie' : 'pret'; // sur le canevas : prête (chaque état a sa maquette sur le canevas « Copier un site »)
    const K = P.kit;
    if (!K || K.status === 'none' || K.status === 'pending') return 'prepare';
    if (K.status === 'ready') return st.copied ? 'copie' : 'pret';
    return K.status === 'nosite' ? 'nosite' : 'erreur';
  }
  // Le bouton cliqué peut disparaître (« Copier le prompt » devient « Prompt copié ») : le focus revient à la fenêtre,
  // pour qu'Échap la ferme encore.
  refocus() { const a = document.activeElement; if (this.root && (!a || a === document.body || !this.root.contains(a))) this.root.focus({ preventScroll: true }); }
  renderVals() {
    const P = this.props || {}, st = this.state || {};
    const live = this.live();
    const K = (live ? P.kit : null) || {};
    const A = P.app || { name: 'Shortfy', icon: null };
    const e = this.etat();
    // Le site à copier (sur le canevas, l'exemple Shortfy) ; sans adresse connue, le nom de l'app.
    const host = (() => { try { return new URL(K.site || (live ? '' : 'https://shortfy.io/')).hostname.replace(/^www\./, ''); } catch (x) { return A.name; } })();
    const site = st.site || this.lang;
    const tool = st.tool || 'web';
    const seg = (on) => ({ on: on ? 'true' : 'false', bg: on ? 'rgba(255,255,255,0.10)' : 'transparent', sh: on ? 'inset 0 1px 0 rgba(255,255,255,0.10)' : 'none', ink: on ? '#FFFFFF' : 'var(--ink-muted)' });
    const langs = [['fr', 'Français'], ['en', 'English']].map(([k, l]) => Object.assign({ label: l, pick: () => this.setState({ site: k }) }, seg(site === k)));
    const tools = [['web', 'claude.ai'], ['code', 'Claude Code']].map(([k, l]) => Object.assign({ label: l, pick: () => this.setState({ tool: k }) }, seg(tool === k)));
    const copied = e === 'copie';
    const num = (done) => (done ? { bg: 'var(--accent-soft)', ink: 'var(--accent)' } : { bg: 'var(--track)', ink: 'var(--ink-muted)' });
    // La préparation : la capture (page, sections, animations), puis les plans rangés et la fonction de chaque section.
    const step = K.step || 'capture';
    const after = step !== 'capture';
    const counts = K.sections
      ? $P('{n} section mesurée', '{n} sections mesurées', "{n} section measured", "{n} sections measured", K.sections) + (K.animations ? ', ' + $P('{n} animation relevée', '{n} animations relevées', "{n} animation found", "{n} animations found", K.animations) : '')
      : $T('Sections et animations mesurées', "Sections and animations measured");
    const prep = [
      [$T('Page ouverte à 1440 et à 390 px de large', "Page opened at 1440 and 390 px wide"), after ? 'done' : 'now'],
      [counts, after ? 'done' : 'todo'],
      [$T('Plans de la page, sans texte ni image', "Page wireframes, no text or images"), after ? 'now' : 'todo'],
      [$T('Prompt écrit', "Prompt written"), 'todo'],
    ].map(([t, s]) => ({ t, done: s === 'done', now: s === 'now', todo: s === 'todo', ink: s === 'todo' ? 'var(--ink-faint)' : 'var(--ink-soft)' }));
    const shots = K.shots || 10;
    return {
      app: { icon: A.icon || null, noIcon: !A.icon },
      title: $T('Copie le site de {name}', "Copy {name}’s site", { name: A.name }),
      lead: $T('Claude refait la page de {site} au pixel, sous ta marque. Il garde la mise en page, les espacements et les animations. Il change le nom, les couleurs, les images et chaque mot.', "Claude rebuilds {site}’s page pixel for pixel, under your brand. It keeps the layout, the spacing and the animations. It changes the name, the colors, the images and every word.", { site: host }),
      prepTitle: $T('On prépare le kit de {site}', "Preparing the kit for {site}", { site: host }),
      isPrep: e === 'prepare', isSteps: e === 'pret' || e === 'copie', isErr: e === 'erreur' || e === 'nosite',
      showSettings: e === 'prepare' || e === 'pret' || e === 'copie',
      notCopied: !copied, isCopied: copied, prep, langs, tools, isWeb: tool === 'web',
      dlBusy: !!st.dlBusy,
      s1: Object.assign({ n: st.dl ? '✓' : '1', label: st.dl ? $T('Téléchargé', "Downloaded") : $T('Télécharger', "Download"),
        sub: $P('{n} plan, sans texte ni image de {name}', '{n} plans, sans texte ni image de {name}', "{n} wireframe, with no text or images from {name}", "{n} wireframes, with no text or images from {name}", shots, { name: A.name }) }, num(!!st.dl)),
      s2: Object.assign({ n: copied ? '✓' : '2' }, num(copied)),
      s3: Object.assign({ label: tool === 'web' ? $T('Colle-le dans claude.ai avec les captures', "Paste it into claude.ai with the wireframes") : $T('Colle-le dans Claude Code, dans le dossier des captures', "Paste it into Claude Code, in the wireframes folder") },
        copied ? { bg: 'linear-gradient(180deg, #4C9AFF, #0B6FE0)', ink: '#FFFFFF', rowBg: 'var(--accent-soft)', rowEdge: 'inset 0 0 0 1px rgba(76,154,255,0.45)' }
          : { bg: 'var(--track)', ink: 'var(--ink-muted)', rowBg: 'transparent', rowEdge: 'none' }),
      errTitle: e === 'nosite' ? $T('{name} n’a pas de site à copier', "{name} has no site to copy", { name: A.name }) : $T('On n’arrive pas à lire {site}', "We can’t read {site}", { site: host }),
      errText: e === 'nosite' ? $T('Sa fiche App Store ne donne pas l’adresse de son site.', "Its App Store listing doesn’t give a website address.")
        : $T('Le site n’a pas répondu à temps. Il est peut-être en panne, ou il bloque les visites automatiques.', "The site didn’t respond in time. It may be down, or it may block automated visits."),
      canRetry: e === 'erreur',
      setRoot: (el) => { this.root = el; },
      close: () => { if (P.onClose) P.onClose(); },
      onKey: (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); if (P.onClose) P.onClose(); } },
      retry: () => { if (live) P.request(); },
      copy: () => {
        if (!live) return this.setState({ copied: true });
        Promise.resolve(P.copyPrompt({ site, tool })).then((ok) => { if (ok) this.setState({ copied: true }, () => this.refocus()); });
      },
      download: () => {
        if (!live) return this.setState({ dl: true });
        this.setState({ dlBusy: true });
        Promise.resolve(P.download()).then((ok) => this.setState({ dlBusy: false, dl: !!ok || !!(this.state || {}).dl }, () => this.refocus()));
      },
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw", "style": "position: fixed; inset: 0; z-index: 80; color: var(--ink); font-family: var(--font-body);" },
        $h("div", { "aria-hidden": "true", "onClick": $v.close, "style": "position: absolute; inset: 0; background: rgba(5,7,12,0.72); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);" }),
        $h("section", { "ref": $v.setRoot, "class": "cpa-dialog", "role": "dialog", "aria-modal": "true", "aria-labelledby": "cpa-t", "tabindex": "-1", "onKeyDown": $v.onKey, "style": "position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 600px; max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); overflow: auto; box-sizing: border-box; padding: 28px 32px 32px; border-radius: 28px; background: #0D111A; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.09), inset 0 1px 0 rgba(255,255,255,0.08), 0 30px 80px rgba(0,0,0,0.6); display: flex; flex-direction: column; gap: 24px; outline: none;" },
          $h("div", { "style": "display: flex; align-items: center; gap: 14px;" },
            $h("span", { "style": "width: 44px; height: 44px; border-radius: 13px; overflow: hidden; flex-shrink: 0; background: var(--track); display: inline-flex; align-items: center; justify-content: center;" },
              ($v.app?.icon) ? [
                $h("img", { "src": $u($v.app?.icon), "alt": "", "style": "display: block; width: 44px; height: 44px;", "loading": "lazy", "decoding": "async" })
              ] : null,
              ($v.app?.noIcon) ? [
                $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--ink-faint);" },
                  $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linejoin": "round" })
                )
              ] : null
            ),
            $h("h2", { "id": "cpa-t", "style": "flex: 1; min-width: 0; margin: 0; font-family: var(--font-display); font-size: 28px; line-height: 1.1; font-weight: 700; letter-spacing: -0.035em;" },
              $t($v.title)
            ),
            $h("button", { "class": "cpa-x", "type": "button", "onClick": $v.close, "aria-label": $T("Fermer", "Close"), "style": "width: 44px; height: 44px; margin-right: -10px; border: 0; border-radius: 50%; background: transparent; color: var(--ink-muted); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0;" },
              $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
              )
            )
          ),
          $h("p", { "style": "margin: -8px 0 0; font-size: 16px; line-height: 1.55; color: var(--ink-muted);" },
            $t($v.lead)
          ),
          ($v.showSettings) ? [
            $h("div", { "style": "display: flex; flex-direction: column; border-top: 1px solid var(--line);" },
              $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line);" },
                $h("span", { "id": "cpa-lg", "style": "font-size: 15px; font-weight: 600;" },
                  $T("Langue de ton site", "Your site’s language")
                ),
                $h("span", { "class": "cpa-seg", "role": "radiogroup", "aria-labelledby": "cpa-lg", "style": "display: inline-flex; padding: 4px; border-radius: 12px; background: var(--track);" },
                  ($l($v.langs)).map((o) => [
                    $h("button", { "type": "button", "role": "radio", "aria-checked": o?.on, "onClick": o?.pick, "style": `height: 34px; padding: 0 14px; border: 0; border-radius: 9px; background: ${$t(o?.bg)}; box-shadow: ${$t(o?.sh)}; color: ${$t(o?.ink)}; font: inherit; font-size: 14px; font-weight: 600;` },
                      $t(o?.label)
                    )
                  ])
                )
              ),
              $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line);" },
                $h("span", { "id": "cpa-tl", "style": "font-size: 15px; font-weight: 600;" },
                  $T("Tu colles dans", "You’ll paste into")
                ),
                $h("span", { "class": "cpa-seg", "role": "radiogroup", "aria-labelledby": "cpa-tl", "style": "display: inline-flex; padding: 4px; border-radius: 12px; background: var(--track);" },
                  ($l($v.tools)).map((o) => [
                    $h("button", { "type": "button", "role": "radio", "aria-checked": o?.on, "onClick": o?.pick, "style": `height: 34px; padding: 0 14px; border: 0; border-radius: 9px; background: ${$t(o?.bg)}; box-shadow: ${$t(o?.sh)}; color: ${$t(o?.ink)}; font: inherit; font-size: 14px; font-weight: 600;` },
                      $t(o?.label)
                    )
                  ])
                )
              )
            )
          ] : null,
          ($v.isPrep) ? [
            $h("div", { "role": "status", "aria-live": "polite", "style": "display: flex; flex-direction: column; gap: 16px;" },
              $h("span", { "style": "font-size: 15px; font-weight: 600;" },
                $t($v.prepTitle)
              ),
              $h("span", { "aria-hidden": "true", "style": "position: relative; display: block; height: 4px; border-radius: 4px; overflow: hidden; background: var(--track);" },
                $h("span", { "class": "cpa-anim", "style": "position: absolute; top: 0; bottom: 0; width: 40%; border-radius: 4px; background: linear-gradient(90deg, #4C9AFF, #0B6FE0); animation: a-cop-cpa-bar 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;" })
              ),
              $h("ol", { "style": "margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px;" },
                ($l($v.prep)).map((p) => [
                  $h("li", { "style": `display: flex; align-items: center; gap: 12px; font-size: 15px; color: ${$t(p?.ink)};` },
                    (p?.done) ? [
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--accent);" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ] : null,
                    (p?.now) ? [
                      $h("span", { "class": "cpa-anim", "aria-hidden": "true", "style": "flex-shrink: 0; width: 16px; height: 16px; margin: 2px; box-sizing: border-box; border-radius: 50%; border: 2px solid rgba(76,154,255,0.25); border-top-color: #4C9AFF; animation: a-cop-cpa-spin 0.8s linear infinite;" })
                    ] : null,
                    (p?.todo) ? [
                      $h("span", { "aria-hidden": "true", "style": "flex-shrink: 0; width: 8px; height: 8px; margin: 6px; border-radius: 50%; background: var(--line-strong);" })
                    ] : null,
                    "\n", $t(p?.t)
                  )
                ])
              )
            )
          ] : null,
          ($v.isSteps) ? [
            $h("ol", { "style": "margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column;" },
              $h("li", { "style": "display: flex; align-items: center; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line);" },
                $h("span", { "aria-hidden": "true", "style": `flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 13px; background: ${$t($v.s1?.bg)}; color: ${$t($v.s1?.ink)};` },
                  $t($v.s1?.n)
                ),
                $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;" },
                  $h("span", { "style": "font-size: 16px; font-weight: 600;" },
                    $T("Télécharge les captures", "Download the wireframes")
                  ),
                  $h("span", { "style": "font-size: 14px; color: var(--ink-faint);" },
                    $t($v.s1?.sub)
                  )
                ),
                $h("button", { "class": "cpa-dl", "type": "button", "onClick": $v.download, "disabled": $v.dlBusy, "style": "flex-shrink: 0; display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--track); color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 4v11M7 10l5 5 5-5M5 20h14", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  ),
                  $t($v.s1?.label)
                )
              ),
              $h("li", { "style": "display: flex; align-items: center; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line);" },
                $h("span", { "aria-hidden": "true", "style": `flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 13px; background: ${$t($v.s2?.bg)}; color: ${$t($v.s2?.ink)};` },
                  $t($v.s2?.n)
                ),
                $h("span", { "style": "flex: 1; min-width: 0; font-size: 16px; font-weight: 600;" },
                  $T("Copie le prompt", "Copy the prompt")
                ),
                ($v.notCopied) ? [
                  $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm", "type": "button", "onClick": $v.copy },
                    $T("Copier le prompt", "Copy prompt"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M8 8h11v11H8zM5 16V5h11", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ] : null,
                ($v.isCopied) ? [
                  $h("button", { "class": "cpa-done", "type": "button", "onClick": $v.copy, "aria-label": $T("Prompt copié, le copier à nouveau", "Prompt copied. Copy it again"), "style": "flex-shrink: 0; height: 42px; padding: 0 16px 0 12px; display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; border: 1px solid var(--accent-edge); background: var(--accent-soft); color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--accent);" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("Prompt copié", "Prompt copied")
                  )
                ] : null
              ),
              $h("li", { "style": `display: flex; align-items: center; gap: 16px; padding: 16px 14px; margin: 8px -14px 0; border-radius: 16px; background: ${$t($v.s3?.rowBg)}; box-shadow: ${$t($v.s3?.rowEdge)};` },
                $h("span", { "aria-hidden": "true", "style": `flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 13px; background: ${$t($v.s3?.bg)}; color: ${$t($v.s3?.ink)};` },
                  "3"
                ),
                $h("span", { "style": "flex: 1; min-width: 0; font-size: 16px; font-weight: 600;" },
                  $t($v.s3?.label)
                ),
                ($v.isWeb) ? [
                  $h("a", { "class": "cpa-open", "href": "https://claude.ai/new", "target": "_blank", "rel": "noopener", "style": "flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; color: var(--accent); text-decoration: none;" },
                    $T("Ouvrir claude.ai", "Open claude.ai"),
                    $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 17L17 7M9 7h8v8", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ] : null
              )
            )
          ] : null,
          ($v.isErr) ? [
            $h("div", { "role": "alert", "style": "display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 24px 0 4px; text-align: center;" },
              $h("span", { "aria-hidden": "true", "style": "width: 56px; height: 56px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(255,122,122,0.10); color: var(--danger);" },
                $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M12 8v5M12 16.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("span", { "style": "font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -0.02em;" },
                $t($v.errTitle)
              ),
              $h("span", { "style": "max-width: 440px; font-size: 15px; line-height: 1.55; color: var(--ink-muted);" },
                $t($v.errText)
              ),
              ($v.canRetry) ? [
                $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm", "type": "button", "onClick": $v.retry, "style": "margin-top: 8px;" },
                  $T("Réessayer", "Try again"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              ] : null
            )
          ] : null
        )
      )
    ];
  }
}
