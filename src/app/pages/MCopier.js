// Généré par scripts/dc2preact.py depuis design/app/MCopier.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $tr, $lang } from '../../runtime.js';

export default class MCopier extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  lang = $lang(); // la langue de la page (src/i18n.js)
  componentDidMount() { this.back = document.activeElement; if (this.root) this.root.focus({ preventScroll: true }); }
  componentWillUnmount() { if (this.back && this.back.focus) try { this.back.focus({ preventScroll: true }); } catch (e) {} }
  // « Copier le site » sur téléphone (maquette MA, 02/12) : la feuille en trois étapes, sans le choix de l'outil
  // (on colle dans l'app Claude). Mêmes états que la fenêtre de l’ordinateur (CopierA).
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
    const langs = [['fr', 'Français'], ['en', 'English']].map(([k, l]) => ({ label: l, on: site === k ? 'true' : 'false', bg: site === k ? 'rgba(255,255,255,0.10)' : 'transparent', ink: site === k ? '#FFFFFF' : 'var(--ink-muted)', pick: () => this.setState({ site: k }) }));
    const copied = e === 'copie';
    const num = (done) => (done ? { bg: 'var(--accent-soft)', ink: 'var(--accent)' } : { bg: 'var(--track)', ink: 'var(--ink-muted)' });
    const after = (K.step || 'capture') !== 'capture';
    const prep = [
      [$T('Page ouverte sur ordinateur et téléphone', "Page opened on desktop and phone"), after ? 'done' : 'now'],
      [K.sections ? $P('{n} section mesurée', '{n} sections mesurées', "{n} section measured", "{n} sections measured", K.sections) : $T('Sections mesurées', "Sections measured"), after ? 'done' : 'todo'],
      [$T('Plans de la page, sans texte ni image', "Page wireframes, no text or images"), after ? 'now' : 'todo'],
      [$T('Prompt écrit', "Prompt written"), 'todo'],
    ].map(([t, s]) => ({ t, done: s === 'done', now: s === 'now', todo: s === 'todo', ink: s === 'todo' ? 'var(--ink-faint)' : 'var(--ink-soft)' }));
    const close = () => { if (P.onClose) P.onClose(); };
    return {
      app: { icon: A.icon || null, noIcon: !A.icon },
      title: $T('Copie le site de {name}', "Copy {name}’s site", { name: A.name }),
      lead: $T('Claude refait la page de {site} au pixel, sous ta marque : ton nom, tes couleurs, tes images, tes textes.', "Claude rebuilds {site}’s page pixel for pixel, under your brand: your name, your colors, your images, your copy.", { site: host }),
      prepTitle: $T('On prépare le kit de {site}', "Preparing the kit for {site}", { site: host }),
      isPrep: e === 'prepare', isSteps: e === 'pret' || e === 'copie', isErr: e === 'erreur' || e === 'nosite',
      showSettings: e === 'prepare' || e === 'pret' || e === 'copie',
      notCopied: !copied, isCopied: copied, prep, langs, dlBusy: !!st.dlBusy,
      s1: Object.assign({ n: st.dl ? '✓' : '1', label: st.dl ? $T('Téléchargées', "Downloaded") : $T('Télécharger', "Download") }, num(!!st.dl)),
      s2: Object.assign({ n: copied ? '✓' : '2' }, num(copied)),
      s3: copied ? { bg: 'linear-gradient(180deg, #4C9AFF, #0B6FE0)', ink: '#FFFFFF', rowBg: 'var(--accent-soft)', rowEdge: 'inset 0 0 0 1px rgba(76,154,255,0.45)' }
        : { bg: 'var(--track)', ink: 'var(--ink-muted)', rowBg: 'transparent', rowEdge: 'none' },
      errTitle: e === 'nosite' ? $T('{name} n’a pas de site à copier', "{name} has no site to copy", { name: A.name }) : $T('On n’arrive pas à lire {site}', "We can’t read {site}", { site: host }),
      errText: e === 'nosite' ? $T('Sa fiche App Store ne donne pas l’adresse de son site.', "Its App Store listing doesn’t give a website address.")
        : $T('Le site n’a pas répondu à temps. Il est peut-être en panne, ou il bloque les visites automatiques.', "The site didn’t respond in time. It may be down, or it may block automated visits."),
      canRetry: e === 'erreur',
      setRoot: (el) => { this.root = el; },
      close,
      onKey: (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); close(); } },
      retry: () => { if (live) P.request(); },
      copy: () => {
        if (!live) return this.setState({ copied: true });
        Promise.resolve(P.copyPrompt({ site, tool: 'web' })).then((ok) => { if (ok) this.setState({ copied: true }, () => this.refocus()); });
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
      $h("div", { "class": "sw", "style": "position: fixed; inset: 0; z-index: 70; color: var(--ink); font-family: var(--font-body);" },
        $h("button", { "data-sheet-veil": "", "type": "button", "aria-label": $T("Fermer", "Close"), "tabindex": "-1", "onClick": $v.close, "style": "position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; cursor: default; background: rgba(5,7,12,0.66); touch-action: none; -webkit-tap-highlight-color: transparent;" }),
        $h("section", { "data-sheet": "", "ref": $v.setRoot, "role": "dialog", "aria-modal": "true", "aria-labelledby": "mcp-t", "tabindex": "-1", "onKeyDown": $v.onKey, "style": "position: absolute; left: 0; right: 0; bottom: 0; max-height: 92vh; max-height: 92dvh; overflow-y: auto; overscroll-behavior: contain; box-sizing: border-box; border-radius: 28px 28px 0 0; background: #0D111A; box-shadow: inset 0 1px 0 rgba(255,255,255,0.10), 0 -20px 60px rgba(0,0,0,0.55); padding: 0 20px max(28px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 18px; outline: none;" },
          $h("div", { "data-sheet-handle": "", "style": "display: flex; justify-content: center; padding: 10px 0 0;" },
            $h("span", { "aria-hidden": "true", "style": "width: 40px; height: 5px; border-radius: 3px; background: rgba(255,255,255,0.22);" })
          ),
          $h("div", { "style": "display: flex; align-items: center; gap: 12px;" },
            $h("span", { "style": "width: 40px; height: 40px; border-radius: 12px; overflow: hidden; flex-shrink: 0; background: var(--track); display: inline-flex; align-items: center; justify-content: center;" },
              ($v.app?.icon) ? [
                $h("img", { "src": $u($v.app?.icon), "alt": "", "style": "display: block; width: 40px; height: 40px;", "loading": "lazy", "decoding": "async" })
              ] : null,
              ($v.app?.noIcon) ? [
                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--ink-faint);" },
                  $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linejoin": "round" })
                )
              ] : null
            ),
            $h("h2", { "id": "mcp-t", "style": "flex: 1; min-width: 0; margin: 0; font-family: var(--font-display); font-size: 23px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em;" },
              $t($v.title)
            ),
            $h("button", { "type": "button", "onClick": $v.close, "aria-label": $T("Fermer", "Close"), "style": "width: 44px; height: 44px; margin-right: -10px; border: 0; border-radius: 50%; background: transparent; color: var(--ink-muted); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;" },
              $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
              )
            )
          ),
          $h("p", { "style": "margin: -6px 0 0; font-size: 15px; line-height: 1.5; color: var(--ink-muted);" },
            $t($v.lead)
          ),
          ($v.showSettings) ? [
            $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);" },
              $h("span", { "id": "mcp-lg", "style": "font-size: 15px; font-weight: 600;" },
                $T("Langue", "Language")
              ),
              $h("span", { "class": "mcp-seg", "role": "radiogroup", "aria-labelledby": "mcp-lg", "style": "display: inline-flex; padding: 4px; border-radius: 12px; background: var(--track);" },
                ($l($v.langs)).map((o) => [
                  $h("button", { "type": "button", "role": "radio", "aria-checked": o?.on, "onClick": o?.pick, "style": `height: 36px; padding: 0 14px; border: 0; border-radius: 9px; background: ${$t(o?.bg)}; color: ${$t(o?.ink)}; font: inherit; font-size: 14px; font-weight: 600;` },
                    $t(o?.label)
                  )
                ])
              )
            )
          ] : null,
          ($v.isPrep) ? [
            $h("div", { "role": "status", "aria-live": "polite", "style": "display: flex; flex-direction: column; gap: 14px; padding-bottom: 6px;" },
              $h("span", { "style": "font-size: 15px; font-weight: 600;" },
                $t($v.prepTitle)
              ),
              $h("span", { "aria-hidden": "true", "style": "position: relative; display: block; height: 4px; border-radius: 4px; overflow: hidden; background: var(--track);" },
                $h("span", { "class": "mcp-anim", "style": "position: absolute; top: 0; bottom: 0; width: 40%; border-radius: 4px; background: linear-gradient(90deg, #4C9AFF, #0B6FE0); animation: m-cop-mcp-bar 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;" })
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
                      $h("span", { "class": "mcp-anim", "aria-hidden": "true", "style": "flex-shrink: 0; width: 16px; height: 16px; margin: 2px; box-sizing: border-box; border-radius: 50%; border: 2px solid rgba(76,154,255,0.25); border-top-color: #4C9AFF; animation: m-cop-mcp-spin 0.8s linear infinite;" })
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
              $h("li", { "style": "display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--line);" },
                $h("span", { "aria-hidden": "true", "style": `flex-shrink: 0; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 12px; background: ${$t($v.s1?.bg)}; color: ${$t($v.s1?.ink)};` },
                  $t($v.s1?.n)
                ),
                $h("span", { "style": "flex: 1; min-width: 0; font-size: 15px; font-weight: 600;" },
                  $T("Les captures", "The wireframes")
                ),
                $h("button", { "class": "mcp-dl", "type": "button", "onClick": $v.download, "disabled": $v.dlBusy, "style": "flex-shrink: 0; display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--track); color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 600;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 4v11M7 10l5 5 5-5M5 20h14", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  ),
                  $t($v.s1?.label)
                )
              ),
              $h("li", { "style": "display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--line);" },
                $h("span", { "aria-hidden": "true", "style": `flex-shrink: 0; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 12px; background: ${$t($v.s2?.bg)}; color: ${$t($v.s2?.ink)};` },
                  $t($v.s2?.n)
                ),
                $h("span", { "style": "flex: 1; min-width: 0; font-size: 15px; font-weight: 600;" },
                  $T("Le prompt", "The prompt")
                ),
                ($v.notCopied) ? [
                  $h("button", { "class": "sw-btn sw-btn-primary sw-btn-sm", "type": "button", "onClick": $v.copy },
                    $T("Copier", "Copy"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M8 8h11v11H8zM5 16V5h11", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ] : null,
                ($v.isCopied) ? [
                  $h("button", { "class": "mcp-done", "type": "button", "onClick": $v.copy, "aria-label": $T("Prompt copié, le copier à nouveau", "Prompt copied. Copy it again"), "style": "flex-shrink: 0; height: 44px; padding: 0 16px 0 12px; display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; border: 1px solid var(--accent-edge); background: var(--accent-soft); color: #FFFFFF; font: inherit; font-size: 15px; font-weight: 600;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--accent);" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("Copié", "Copied")
                  )
                ] : null
              ),
              $h("li", { "style": `display: flex; align-items: center; gap: 12px; padding: 12px; margin: 8px -12px 0; border-radius: 16px; background: ${$t($v.s3?.rowBg)}; box-shadow: ${$t($v.s3?.rowEdge)};` },
                $h("span", { "aria-hidden": "true", "style": `flex-shrink: 0; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 12px; background: ${$t($v.s3?.bg)}; color: ${$t($v.s3?.ink)};` },
                  "3"
                ),
                $h("span", { "style": "flex: 1; min-width: 0; font-size: 15px; font-weight: 600;" },
                  $T("Colle-le dans Claude", "Paste it into Claude")
                ),
                $h("a", { "href": "https://claude.ai/new", "target": "_blank", "rel": "noopener", "aria-label": $T("Ouvrir Claude", "Open Claude"), "style": "flex-shrink: 0; width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--accent);" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M7 17L17 7M9 7h8v8", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          ] : null,
          ($v.isErr) ? [
            $h("div", { "role": "alert", "style": "display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 18px 0 6px; text-align: center;" },
              $h("span", { "aria-hidden": "true", "style": "width: 52px; height: 52px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(255,122,122,0.10); color: var(--danger);" },
                $h("svg", { "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M12 8v5M12 16.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("span", { "style": "font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -0.02em;" },
                $t($v.errTitle)
              ),
              $h("span", { "style": "font-size: 15px; line-height: 1.5; color: var(--ink-muted);" },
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
