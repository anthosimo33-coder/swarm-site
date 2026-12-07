// Généré par scripts/dc2preact.py depuis design/Inscription.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $lang, $langOn, $goLang } from '../runtime.js';

export default class Inscription extends DCLogic {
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
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") par la phrase dans la langue de la page.
  tr = $tr;
  pageVals() {
    // Le bras A revu (maquettes « ArmA-1 » et « ArmAD-1 », 07/12/2026) : la promesse et les idées avant même le compte,
    // l'e-mail seul et « Je veux vivre de mon business ». Le compte se crée par un code à 6 chiffres reçu par mail
    // (src/auth.js, codeRequest puis codeVerify, comme l'inscription de /plan) : vérifié, le pont (AuthPage) inscrit
    // le compte au test A/B et ouvre l'app. Les apps et leurs chiffres sont ceux de l'aperçu (design/app/MApercuApps).
    const st = this.state || {};
    const en = this.lang === 'en';
    const NB = '\u202f';
    const APPS = [
      { nom: 'Wing AI', logo: '/media/plan/pw-wing-ai.jpg', cover: '/media/plan/pw-wing-ai-v.jpg', pos: 'center 30%', vues: 67, argent: [170, 240] },
      { nom: 'Knowunity', logo: '/media/plan/pw-knowunity.jpg', cover: '/media/plan/pw-knowunity-v.jpg', pos: 'center 40%', vues: 57, argent: [300, 500] },
      { nom: 'HelloTalk', logo: '/media/plan/pw-hellotalk.jpg', cover: '/media/plan/pw-hellotalk-v.jpg', pos: 'center 30%', vues: 51, argent: [130, 180] }
    ];
    const sel = Math.min(APPS.length - 1, st.sel || 0);
    const apps = APPS.map((a, i) => {
      const lo = a.argent[0], hi = a.argent[1];
      return {
        nom: a.nom, logo: a.logo, cover: a.cover, pos: a.pos, alt: $T('Vidéo de {a}', "{a} video", { a: a.nom }),
        vues: en ? a.vues + 'M' : a.vues + NB + 'M', argent: en ? '$' + lo + 'K–$' + hi + 'K' : lo + ' à ' + hi + NB + 'k€',
        sel: i === sel ? 'true' : 'false', pick: () => this.setState({ sel: i })
      };
    });
    const on = Math.min(apps.length - 1, st.slide || 0);
    const auth = this.props && this.props.auth;
    const code = st.code || '';
    const focusCode = () => { if (typeof document !== 'undefined') { const el = document.querySelector('.ins-otpi'); if (el) el.focus(); } };
    const verify = (c) => {
      if (!auth) return;
      this.setState({ busy: true, error: '' });
      auth.codeVerify((this.state || {}).codeTo, c).then((failed) => {
        // Réussi : la page attend, le pont l'emmène dans l'app.
        if (failed) this.setState({ busy: false, error: failed.message, code: '' }, focusCode);
      });
    };
    return {
      apps, hero: apps[sel],
      dots: apps.map((_, i) => ({ cls: 'ins-dot' + (i === on ? ' is-on' : '') })),
      onRail: (e) => { const el = e && e.currentTarget; if (!el) return; const i = Math.round(el.scrollLeft / 310); if (i !== (st.slide || 0)) this.setState({ slide: i }); },
      askMail: !st.codeTo, askCode: !!st.codeTo, codeTo: st.codeTo || '',
      mail: st.mail || '', code,
      otp: Array.from({ length: 6 }, (_, i) => ({ c: code[i] || '', cls: 'ins-otpc' + (code[i] ? ' is-full' : i === code.length ? ' is-next' : '') })),
      busy: !!st.busy, error: st.error || '', hasError: !!st.error,
      mailCls: 'ins-input' + (st.error && !st.codeTo ? ' is-err' : ''),
      resendLbl: st.resent ? $T('Code renvoyé', "Code sent again") : $T('Renvoyer le code', "Resend the code"),
      // Google : seulement s'il est branché (src/auth.js, GOOGLE_ON) ; la maquette n'en a pas.
      googleOn: auth ? !!auth.googleOn : false,
      google: () => {
        if (!auth) return;
        this.setState({ busy: true, error: '' });
        auth.google().then((failed) => { if (failed) this.setState({ busy: false, error: failed.message }); });
      },
      onMail: (e) => this.setState({ mail: e.currentTarget.value, error: '' }),
      // L'adresse d'abord, le code part par e-mail. Sur le canevas (sans `auth`), l'étape suivante.
      submit: (e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get('email') || '').trim();
        if (!auth) { this.setState({ codeTo: email || 'toi@exemple.fr', mail: email, error: '' }); return; }
        this.setState({ busy: true, error: '', mail: email });
        auth.codeRequest(email).then((failed) => {
          if (failed) this.setState({ busy: false, error: failed.message });
          else this.setState({ busy: false, codeTo: email.toLowerCase(), code: '', resent: false }, focusCode);
        });
      },
      // Les 6 chiffres tapés (ou collés, ou proposés par le téléphone) : vérifiés tout de suite, sans bouton.
      onCode: (e) => {
        const c = String(e.currentTarget.value || '').replace(/\D/g, '').slice(0, 6);
        this.setState({ code: c, error: c ? '' : st.error || '' });
        if (c.length === 6 && !(this.state || {}).busy) verify(c);
      },
      editMail: () => this.setState({ codeTo: '', code: '', error: '', resent: false }),
      resend: () => {
        if (!auth) { this.setState({ resent: true }); return; }
        this.setState({ busy: true, error: '' });
        auth.codeRequest((this.state || {}).codeTo).then((failed) => {
          this.setState(failed ? { busy: false, error: failed.message } : { busy: false, resent: true, code: '' }, focusCode);
        });
      }
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "ins" },
        ($v.lg?.on) ? [
          $h("header", { "class": "ins-hdr" },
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
            $h("span", { "class": "ins-hdrr" },
              $h("span", { "class": "ins-lang", "style": "position: relative; display: inline-flex;", "onKeyDown": $v.lg?.key },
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
              ),
              $h("a", { "class": "ins-login", "href": $p("/connexion") },
                $T("Se connecter", "Log in")
              )
            )
          )
        ] : null,
        ($v.lg?.off) ? [
          $h("header", { "class": "ins-hdr" },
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
            $h("a", { "class": "ins-login", "href": $p("/connexion") },
              $T("Se connecter", "Log in")
            )
          )
        ] : null,
        $h("main", { "class": "ins-main" },
          $h("section", { "class": "ins-left" },
            $h("h1", { "class": "ins-h1" },
              $T("Ton idée d’app, prête à lancer.", "Your app idea, ready to launch.")
            ),
            $h("p", { "class": "ins-sub" },
              $T("Sans montrer ton visage, 1 h par jour.", "Without showing your face, 1 hour a day.")
            ),
            $h("div", { "class": "ins-hero" },
              $h("div", { "class": "ins-himg" },
                $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.hero?.cover), "alt": $v.hero?.alt, "style": `object-position: ${$t($v.hero?.pos)}` })
              ),
              $h("div", { "class": "ins-htxt" },
                $h("div", { "class": "ins-happ" },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.hero?.logo), "alt": "" }),
                  $h("span", null,
                    $t($v.hero?.nom)
                  )
                ),
                $h("div", { "class": "ins-hnum" },
                  $t($v.hero?.vues)
                ),
                $h("div", { "class": "ins-hsub" },
                  $T("de vues par mois, soit", "views a month, or")
                ),
                $h("div", { "class": "ins-hmoney" },
                  $T("{0} estimés", "{0} estimated", [$t($v.hero?.argent)])
                )
              )
            ),
            $h("div", { "class": "ins-tabs" },
              ($l($v.apps)).map((a) => [
                $h("button", { "type": "button", "class": "ins-tab", "aria-pressed": a?.sel, "onClick": a?.pick },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.logo), "alt": "" }),
                  $h("span", null,
                    $h("b", null,
                      $t(a?.nom)
                    ),
                    $h("small", null,
                      $h("span", null,
                        $t(a?.vues)
                      ),
                      " ", $T("de vues", "views")
                    )
                  )
                )
              ])
            ),
            $h("div", { "class": "ins-rail", "role": "list", "onscroll": $v.onRail },
              ($l($v.apps)).map((a) => [
                $h("div", { "class": "ins-card", "role": "listitem" },
                  $h("div", { "class": "ins-cimg" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.cover), "alt": a?.alt, "style": `object-position: ${$t(a?.pos)}` })
                  ),
                  $h("div", { "class": "ins-ctxt" },
                    $h("div", { "class": "ins-capp" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.logo), "alt": "" }),
                      $h("span", null,
                        $t(a?.nom)
                      )
                    ),
                    $h("div", { "class": "ins-cnum" },
                      $t(a?.vues)
                    ),
                    $h("div", { "class": "ins-csub" },
                      $T("de vues par mois, soit", "views a month, or")
                    ),
                    $h("div", { "class": "ins-cmoney" },
                      $T("{0} estimés", "{0} estimated", [$t(a?.argent)])
                    )
                  )
                )
              ])
            ),
            $h("div", { "class": "ins-dots", "aria-hidden": "true" },
              ($l($v.dots)).map((d) => [
                $h("span", { "class": d?.cls })
              ])
            )
          ),
          $h("section", { "class": "ins-form" },
            ($v.askMail) ? [
              $h("form", { "onSubmit": $v.submit, "novalidate": "novalidate" },
                $h("div", { "class": "ins-tick" },
                  $h("i", { "aria-hidden": "true" },
                    $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#7DB5FF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $T("Compte gratuit, sans carte bancaire", "Free account, no credit card")
                ),
                ($v.googleOn) ? [
                  $h("button", { "class": "sw-btn sw-btn-provider", "type": "button", "onClick": $v.google, "disabled": $v.busy },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 48 48", "aria-hidden": "true" },
                      $h("path", { "fill": "#FFC107", "d": "M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" }),
                      $h("path", { "fill": "#FF3D00", "d": "M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" }),
                      $h("path", { "fill": "#4CAF50", "d": "M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" }),
                      $h("path", { "fill": "#1976D2", "d": "M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" })
                    ),
                    $T("Continuer avec Google", "Continue with Google")
                  ),
                  $h("div", { "class": "sw-divider" },
                    $T("Ou avec ton e-mail", "Or with your email")
                  )
                ] : null,
                $h("input", { "class": $v.mailCls, "name": "email", "type": "email", "inputmode": "email", "autocomplete": "email", "placeholder": $T("Ton e-mail", "Your email"), "aria-label": $T("Ton e-mail", "Your email"), "value": $v.mail, "onInput": $v.onMail }),
                ($v.hasError) ? [
                  $h("p", { "class": "ins-err", "role": "alert" },
                    $t($v.error)
                  )
                ] : null,
                $h("button", { "type": "submit", "class": "ins-cta", "disabled": $v.busy, "aria-busy": $v.busy },
                  $T("Je veux vivre de mon business", "I want to live off my business"),
                  $h("i", { "aria-hidden": "true" },
                    $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("p", { "class": "ins-legal" },
                  $T("En continuant, tu acceptes nos", "By continuing, you agree to our"), " ",
                  $h("a", { "href": $p("/cgv") },
                    $T("CGV", "Terms")
                  ),
                  " ", $T("et notre", "and our"), " ",
                  $h("a", { "href": $p("/confidentialite") },
                    $T("politique de confidentialité", "Privacy Policy")
                  ),
                  "."
                )
              )
            ] : null,
            ($v.askCode) ? [
              $h("div", { "class": "ins-code", "role": "group", "aria-label": $T("Entre le code reçu par mail.", "Enter the code we emailed you.") },
                $h("h2", { "class": "ins-codeh" },
                  $T("Entre le code reçu par mail.", "Enter the code we emailed you.")
                ),
                $h("p", { "class": "ins-codep" },
                  $T("Envoyé à", "Sent to"), " ",
                  $h("b", null,
                    $t($v.codeTo)
                  ),
                  " · ",
                  $h("button", { "type": "button", "class": "ins-inl", "onClick": $v.editMail },
                    $T("Modifier", "Change")
                  )
                ),
                $h("label", { "class": "ins-otp" },
                  $h("input", { "class": "ins-otpi", "name": "code", "type": "text", "inputmode": "numeric", "pattern": "[0-9]*", "autocomplete": "one-time-code", "maxlength": "6", "aria-label": $T("Code à 6 chiffres", "6-digit code"), "value": $v.code, "onInput": $v.onCode, "disabled": $v.busy }),
                  ($l($v.otp)).map((d) => [
                    $h("span", { "class": d?.cls, "aria-hidden": "true" },
                      $t(d?.c)
                    )
                  ])
                ),
                ($v.hasError) ? [
                  $h("p", { "class": "ins-err", "role": "alert" },
                    $t($v.error)
                  )
                ] : null,
                $h("button", { "type": "button", "class": "ins-link", "onClick": $v.resend, "disabled": $v.busy },
                  $t($v.resendLbl)
                )
              )
            ] : null
          )
        )
      )
    ];
  }
}
