// Généré par scripts/dc2preact.py depuis design/Adresse.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $T, $p, $tr, $loc, $lang, $langOn, $goLang } from '../runtime.js';

export default class Adresse extends DCLogic {
  // Le sélecteur de langue (maquettes « Langue · A », validées le 01/12/2026). Sur le canevas : montré et inerte ; sur le
  // site, langOn (montré ou non) et goLang (choisir) viennent de src/i18n.js (scripts/dc2preact.py).
  langOn = $langOn(); // le sélecteur de langue se montre-t-il (src/i18n.js)
  goLang = $goLang; // choisir une langue : gardée, puis la page dans cette langue
  lang = $lang(); // la langue de la page (src/i18n.js)
  langVals() {
    const open = !!(this.state || {}).lgOpen;
    const en = this.lang === 'en';
    const close = (focus) => { this.setState({ lgOpen: false }); if (focus && this.lgBtn) this.lgBtn.focus(); };
    const pick = (l) => { close(true); if (l !== (en ? 'en' : 'fr')) this.goLang(l); };
    const item = (on) => (on ? 'font-weight: 600; color: #FFFFFF; background: rgba(255,255,255,0.07);' : 'font-weight: 500; color: #C9CED8; background: transparent;');
    return {
      on: this.langOn, off: !this.langOn, open, expanded: open ? 'true' : 'false', label: en ? 'English' : 'Français', rot: open ? 180 : 0,
      btnStyle: open ? 'box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22); background: rgba(255,255,255,0.08); color: #FFFFFF;'
        : 'box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12); background: rgba(255,255,255,0.04); color: #C9CED8;',
      toggle: () => this.setState({ lgOpen: !open }), close: () => close(false),
      key: (e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); close(true); } },
      setBtn: (el) => { this.lgBtn = el; },
      frOn: en ? 'false' : 'true', enOn: en ? 'true' : 'false', isFr: !en, isEn: en, frStyle: item(!en), enStyle: item(en),
      pickFr: () => pick('fr'), pickEn: () => pick('en'),
    };
  }
  renderVals() { return Object.assign(this.pageVals(), { lg: this.langVals() }); }
  // Langue : sur le site, scripts/dc2preact.py remplace chaque '…' par la phrase dans la langue de la page.
  tr = $tr;
  loc = $loc(); // la locale des nombres de la page (src/i18n.js)
  pageVals() {
    const S0 = (this.props && this.props.stats) || { apps: 190, accounts: 4900 };
    const rs = { apps: S0.apps.toLocaleString(this.loc), accounts: S0.accounts.toLocaleString(this.loc) };

    const ic = {
      apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      createurs: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
      marche: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
      tendance: 'M3 17l5.5-5.5 3.5 3.5L20 7M14 7h6v6',
      radar: 'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6',
      alertes: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0'
    };
    const tiles = [
      ['apps', $T('+{n}', "{n}+", { n: rs.apps }), $T('apps suivies', "apps tracked")],
      ['createurs', $T('+{n}', "{n}+", { n: rs.accounts }), $T('comptes passés au crible', "accounts screened")],
      ['tendance', $T('7,5 M vues', "7.5M views"), $T('Luv or Pop, repérée à H+26', "Luv or Pop, spotted 26h in")],
      ['radar', $T('2 333×', "2,333×"), $T('une vidéo d’Astra AI face à sa normale', "an Astra AI video vs. its usual views")],
      ['marche', $T('Tous', "All"), $T('les marchés, toutes les langues', "markets, all languages")],
      ['alertes', $T('+69 comptes', "+69 accounts"), $T('dans le réseau de Love8', "in Love8’s network")]
    ].map((t, i) => ({ d: ic[t[0]], v: t[1], l: t[2], cls: i >= 4 ? 'auth-x1' : '', delay: (0.15 + i * 0.08).toFixed(2) + 's' }));
    const st = this.state || {};
    const props = this.props || {};
    const api = props.adresse;
    // Sur le canevas, sans backend : un exemple, et la confirmation réussit.
    const sample = { from: 'anthony@exemple.fr', to: 'anthony.pro@exemple.fr' };
    const step = st.step || (api ? 'loading' : 'confirm');
    const taken = st.reason === 'email_pris';
    return {
      tiles,
      busy: !!st.busy,
      isLoading: step === 'loading', isConfirm: step === 'confirm', isDone: step === 'done', isExpired: step === 'expired',
      from: st.from || (api ? '' : sample.from),
      to: st.to || (api ? '' : sample.to),
      error: st.error || '', hasError: !!st.error,
      expiredTitle: taken ? $T('Cette adresse est déjà prise', "This email is already taken") : $T('Ce lien ne marche plus', "This link no longer works"),
      expiredText: taken
        ? $T('Un autre compte Kopycat l’utilise depuis ta demande. Ton adresse n’a pas changé : choisis-en une autre depuis Réglages › Profil.', "Another Kopycat account started using it after your request. Your email hasn’t changed: pick another one in Settings › Profile.")
        : $T('Il a déjà servi, ou il a plus de 24 heures. Si ton adresse n’a pas changé, refais la demande depuis Réglages › Profil.', "It’s already been used, or it’s more than 24 hours old. If your email hasn’t changed, request a new link in Settings › Profile."),
      confirm: async (e) => {
        e.preventDefault();
        if (st.busy) return;
        if (!api) { this.setState({ step: 'done' }); return; }
        this.setState({ busy: true, error: '' });
        try {
          const r = await api.confirm(props.token || '');
          if (r && r.ok) this.setState({ busy: false, step: 'done', to: r.email });
          else this.setState({ busy: false, step: 'expired', reason: (r && r.reason) || 'expire' });
        } catch (err) {
          this.setState({ busy: false, error: $T('Ça n’a pas marché. Réessaie dans un instant.', "That didn’t work. Try again in a moment.") });
        }
      }
    };
  }

  async componentDidMount() {
    const api = this.props && this.props.adresse;
    if (!api) return;
    // Avant le clic : les deux adresses, ou le lien expiré. Rien ne change encore (un antivirus qui ouvre le lien ne
    // confirme rien).
    try {
      const r = this.props.token ? await api.peek(this.props.token) : null;
      if (r && r.ok) this.setState({ step: 'confirm', from: r.from, to: r.to });
      else this.setState({ step: 'expired', reason: 'expire' });
    } catch (err) {
      this.setState({ step: 'expired', reason: 'expire' });
    }
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw sw-ground auth-root", "style": "position: relative; isolation: isolate; height: 100vh; height: 100dvh; overflow: hidden; box-sizing: border-box; padding: clamp(16px, 3vh, 32px) 24px; display: flex; flex-direction: column; align-items: center; gap: clamp(12px, 2.4vh, 24px); color: var(--ink); font-family: var(--font-body);" },
        $h("div", { "aria-hidden": "true", "class": "auth-bg", "style": "position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; background: linear-gradient(180deg, #0A1A35 0%, #071329 46%, #05070C 100%);" },
          $h("div", { "class": "sw-dots-bg", "style": "position: absolute; inset: 0; -webkit-mask-image: radial-gradient(95% 60% at 75% 8%, #000, transparent); mask-image: radial-gradient(95% 60% at 75% 8%, #000, transparent);" }),
          $h("div", { "style": "position: absolute; right: -170px; top: -190px; width: 540px; height: 540px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.40), transparent); animation: sw-drift 16s ease-in-out infinite;" }),
          $h("div", { "style": "position: absolute; left: -220px; bottom: -240px; width: 560px; height: 560px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.18), transparent);" })
        ),
        ($v.lg?.on) ? [
          $h("div", { "style": "position: relative; z-index: 6; width: 100%; max-width: 1240px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; gap: 16px;" },
            $h("a", { "class": "sw-logo", "href": $p("/"), "aria-label": $T("Kopycat, page d'accueil", "Kopycat home"), "style": "flex-shrink: 0;" },
              $h("svg", { "class": "sw-logo-mark on-dark", "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "width: 28px; height: 28px;" },
                $h("circle", { "class": "d-a", "cx": "5", "cy": "8", "r": "2.3" }),
                $h("circle", { "class": "d-a", "cx": "11", "cy": "5", "r": "2.3" }),
                $h("circle", { "class": "d-a", "cx": "17", "cy": "8", "r": "2.3" }),
                $h("circle", { "class": "d-b", "cx": "8", "cy": "14", "r": "2.3" }),
                $h("circle", { "class": "d-b", "cx": "14", "cy": "13", "r": "2.3" }),
                $h("circle", { "class": "d-b", "cx": "19", "cy": "17", "r": "2.3" }),
                $h("circle", { "class": "d-b", "cx": "11", "cy": "20", "r": "2.3" })
              ),
              $h("span", { "class": "sw-wordmark", "style": "font-size: 24px;" },
                $T("kopycat", "kopycat")
              )
            ),
            $h("span", { "style": "position: relative; display: inline-flex;", "onKeyDown": $v.lg?.key },
              ($v.lg?.open) ? [
                $h("span", { "aria-hidden": "true", "onClick": $v.lg?.close, "style": "position: fixed; inset: 0; z-index: 4;" })
              ] : null,
              $h("button", { "type": "button", "ref": $v.lg?.setBtn, "aria-haspopup": "menu", "aria-expanded": $v.lg?.expanded, "aria-label": $T("Langue : {0}", "Language: {0}", [$t($v.lg?.label)]), "onClick": $v.lg?.toggle, "style": `position: relative; z-index: 5; appearance: none; margin: 0; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px 0 10px; box-sizing: border-box; border-radius: 999px; border: 0; font: inherit; font-size: 14px; font-weight: 500; white-space: nowrap; cursor: pointer; ${$t($v.lg?.btnStyle)}` },
                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                  $h("circle", { "cx": "12", "cy": "12", "r": "9", "fill": "none", "stroke": "currentColor", "stroke-width": "1.7" }),
                  $h("path", { "d": "M3 12h18M12 3c2.4 2.5 3.7 5.5 3.7 9s-1.3 6.5-3.7 9c-2.4-2.5-3.7-5.5-3.7-9S9.6 5.5 12 3z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.7", "stroke-linejoin": "round" })
                ),
                $h("span", null,
                  $t($v.lg?.label)
                ),
                $h("span", { "style": `display: flex; transition: transform 0.2s ease; transform: rotate(${$t($v.lg?.rot)}deg);` },
                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M6 9l6 6 6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              ),
              ($v.lg?.open) ? [
                $h("div", { "role": "menu", "aria-label": $T("Langue", "Language"), "style": "position: absolute; top: calc(100% + 8px); right: 0; z-index: 6; width: 208px; box-sizing: border-box; padding: 6px; border-radius: 14px; background: #121722; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10), 0 24px 60px rgba(0,0,0,0.55); display: flex; flex-direction: column; gap: 2px;" },
                  $h("button", { "type": "button", "role": "menuitemradio", "aria-checked": $v.lg?.frOn, "lang": "fr", "onClick": $v.lg?.pickFr, "style": `appearance: none; border: 0; margin: 0; width: 100%; height: 44px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; cursor: pointer; text-align: left; ${$t($v.lg?.frStyle)}` },
                    $T("Français", "Français"),
                    ($v.lg?.isFr) ? [
                      $h("span", { "style": "display: flex; color: #4C9AFF;" },
                        $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ] : null
                  ),
                  $h("button", { "type": "button", "role": "menuitemradio", "aria-checked": $v.lg?.enOn, "lang": "en", "onClick": $v.lg?.pickEn, "style": `appearance: none; border: 0; margin: 0; width: 100%; height: 44px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; cursor: pointer; text-align: left; ${$t($v.lg?.enStyle)}` },
                    $T("English", "English"),
                    ($v.lg?.isEn) ? [
                      $h("span", { "style": "display: flex; color: #4C9AFF;" },
                        $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ] : null
                  )
                )
              ] : null
            )
          )
        ] : null,
        ($v.lg?.off) ? [
          $h("a", { "class": "sw-logo", "href": $p("/"), "aria-label": $T("Kopycat, page d'accueil", "Kopycat home"), "style": "flex-shrink: 0;" },
            $h("svg", { "class": "sw-logo-mark on-dark", "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "width: 28px; height: 28px;" },
              $h("circle", { "class": "d-a", "cx": "5", "cy": "8", "r": "2.3" }),
              $h("circle", { "class": "d-a", "cx": "11", "cy": "5", "r": "2.3" }),
              $h("circle", { "class": "d-a", "cx": "17", "cy": "8", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "8", "cy": "14", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "14", "cy": "13", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "19", "cy": "17", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "11", "cy": "20", "r": "2.3" })
            ),
            $h("span", { "class": "sw-wordmark", "style": "font-size: 24px;" },
              $T("kopycat", "kopycat")
            )
          )
        ] : null,
        $h("div", { "class": "auth-card", "style": "flex: 1 1 auto; min-height: 0; width: 100%; max-width: 1240px; box-sizing: border-box; padding: 16px; border-radius: 32px; background: var(--surface-raised); border: 1px solid var(--line); box-shadow: var(--shadow-float); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px;" },
          $h("section", { "class": "auth-form", "style": "min-height: 0; display: flex; align-items: flex-start; justify-content: center; padding: clamp(16px, 4vh, 48px) 40px;" },
            ($v.isLoading) ? [
              $h("p", { "class": "pw-lead", "role": "status", "style": "margin: auto 0; text-align: center;" },
                $T("Un instant…", "One moment…")
              )
            ] : null,
            ($v.isConfirm) ? [
              $h("form", { "onSubmit": $v.confirm, "aria-labelledby": "t-adr1", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
                $h("span", { "class": "pw-ic", "aria-hidden": "true" },
                  $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24" },
                    $h("rect", { "x": "3", "y": "5", "width": "18", "height": "14", "rx": "3", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8" }),
                    $h("path", { "d": "M4 7l8 6 8-6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("h1", { "id": "t-adr1", "style": "margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                  $T("Confirme ta nouvelle adresse", "Confirm your new email")
                ),
                $h("p", { "class": "pw-lead" },
                  $T("Ton compte Kopycat passera de {0} à", "Your Kopycat account will switch from {0} to", [$t($v.from)]), " ",
                  $h("b", null,
                    $t($v.to)
                  ),
                  "."
                ),
                ($v.hasError) ? [
                  $h("p", { "class": "auth-error", "role": "alert" },
                    $t($v.error)
                  )
                ] : null,
                $h("button", { "type": "submit", "class": "cta", "disabled": $v.busy, "aria-busy": $v.busy, "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                  $T("Confirmer cette adresse", "Confirm this email"),
                  $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("p", { "class": "pw-foot" },
                  $T("Tu te connecteras ensuite avec la nouvelle adresse.", "From then on, you’ll log in with the new email.")
                )
              )
            ] : null,
            ($v.isDone) ? [
              $h("div", { "aria-labelledby": "t-adr2", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
                $h("span", { "class": "pw-ic", "aria-hidden": "true" },
                  $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24" },
                    $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("h1", { "id": "t-adr2", "style": "margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                  $T("Adresse confirmée", "Email confirmed")
                ),
                $h("p", { "class": "pw-lead" },
                  $T("Tu te connectes maintenant avec", "You now log in with"), " ",
                  $h("b", null,
                    $t($v.to)
                  ),
                  $T(". Un e-mail prévient ton ancienne adresse.", ". We’ll let your old address know by email.")
                ),
                $h("a", { "class": "cta", "href": $p("/app"), "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                  $T("Ouvrir Kopycat", "Open Kopycat"),
                  $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            ] : null,
            ($v.isExpired) ? [
              $h("div", { "aria-labelledby": "t-adr3", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
                $h("span", { "class": "pw-ic is-warn", "aria-hidden": "true" },
                  $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24" },
                    $h("circle", { "cx": "12", "cy": "12", "r": "8.5", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8" }),
                    $h("path", { "d": "M12 7.5V12l3 2", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("h1", { "id": "t-adr3", "style": "margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                  $t($v.expiredTitle)
                ),
                $h("p", { "class": "pw-lead" },
                  $t($v.expiredText)
                ),
                $h("a", { "class": "cta", "href": $p("/app/compte"), "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                  $T("Ouvrir Réglages", "Open Settings"),
                  $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            ] : null
          ),
          $h("section", { "class": "auth-side", "aria-label": $T("Ce que suit Kopycat", "What Kopycat tracks"), "style": "position: relative; min-height: 0; overflow: hidden; border-radius: 24px; background: var(--ground); border: 1px solid var(--line); padding: clamp(24px, 5vh, 56px) clamp(28px, 4vw, 56px); display: flex; flex-direction: column; justify-content: center; gap: clamp(16px, 3.4vh, 36px);" },
            $h("div", { "aria-hidden": "true", "class": "sw-dots-bg", "style": "position: absolute; inset: 0; -webkit-mask-image: radial-gradient(80% 70% at 70% 20%, #000, transparent); mask-image: radial-gradient(80% 70% at 70% 20%, #000, transparent);" }),
            $h("div", { "aria-hidden": "true", "style": "position: absolute; right: -180px; top: -200px; width: 620px; height: 620px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.30), transparent); animation: sw-drift 16s ease-in-out infinite;" }),
            $h("h2", { "class": "sw-enter", "style": "position: relative; margin: 0; max-width: 560px; font-family: var(--font-display); font-size: clamp(34px, 5.4vh, 54px); line-height: 1.04; font-weight: 700; letter-spacing: -0.05em; color: var(--ink);" },
              $T("Bon retour.", "Welcome back."), " ",
              $h("span", { "style": "color: var(--accent);" },
                $T("Tout est comme tu l'as laissé.", "Everything’s just how you left it.")
              )
            ),
            $h("div", { "style": "position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;" },
              ($l($v.tiles)).map((t) => [
                $h("div", { "class": `sw-card sw-enter ${$t(t?.cls)}`, "style": `padding: clamp(12px, 1.9vh, 20px) clamp(14px, 1.6vw, 22px); border-radius: 18px; display: flex; flex-direction: column; gap: clamp(8px, 1.3vh, 14px); animation-delay: ${$t(t?.delay)};` },
                  $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--accent);" },
                    $h("path", { "d": t?.d, "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  ),
                  $h("span", { "style": "display: flex; flex-direction: column; gap: 2px;" },
                    $h("span", { "class": "sw-stat", "style": "font-size: clamp(20px, 3.1vh, 28px);" },
                      $t(t?.v)
                    ),
                    $h("span", { "style": "font-size: 14px; line-height: 1.4; color: var(--ink-muted);" },
                      $t(t?.l)
                    )
                  )
                )
              ])
            ),
            $h("span", { "class": "sw-calc auth-x2", "style": "position: relative;" },
              $T("Exemples relevés par le Radar.", "Examples picked up by the Radar.")
            )
          )
        )
      )
    ];
  }
}
