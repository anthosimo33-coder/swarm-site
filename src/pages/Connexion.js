// Généré par scripts/dc2preact.py depuis design/Connexion.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $T, $p, $tr, $loc, $lang, $langOn, $goLang } from '../runtime.js';

export default class Connexion extends DCLogic {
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
    // Connexion par code (08/12/2026) : depuis le 07/12, on s'inscrit avec un code reçu par mail, sans mot de passe
    // (/plan, /inscription). La connexion commence donc par l'e-mail et le code (src/auth.js, codeRequest puis
    // codeVerify, comme l'inscription) ; le mot de passe reste à un clic pour les comptes qui en ont un. Un code vérifié
    // connecte au compte de l'adresse (convex/auth.ts, flow « code-verification ») ; le pont (AuthPage) ouvre l'app.
    // Sur le canevas, sans backend, chaque étape réussit pour qu'on puisse enchaîner les écrans.
    const step = st.step || 'email';
    const auth = this.props && this.props.auth;
    const WAIT = 45000;
    const left = st.sentAt ? Math.max(0, Math.ceil((st.sentAt + WAIT - (st.now || Date.now())) / 1000)) : 0;
    const code = st.code || '';
    const focus = !!st.codeFocus;
    const box = (i) => ({ d: code[i] || '', cls: 'sw-input cx-digit' + (focus && i === Math.min(code.length, 5) ? ' is-focus' : '') });
    const email = (st.email || '').trim();
    const focusCode = () => { if (typeof document !== 'undefined') { const el = document.getElementById('cx-code'); if (el) el.focus(); } };
    // Une action : rend null si elle a réussi, sinon { code, message } (src/auth.js).
    const run = async (action, done) => {
      this.setState({ busy: true, error: '', notice: '', limit: false });
      const failed = auth ? await action() : null;
      if (!failed) { done(); return; }
      if (failed.code === 'CODE_EXPIRE' || failed.code === 'CODE_EPUISE') {
        // Le code ne marche plus : « Renvoyer le code » tout de suite.
        this.setState({ busy: false, code: '', sentAt: 0, dead: true, error: failed.message });
      } else if (failed.code === 'CODE_INVALIDE') {
        this.setState({ busy: false, code: '', error: failed.message }, focusCode);
      } else if (failed.code === 'TROP_DE_TENTATIVES' && (this.state || {}).step === 'code') {
        // Plus de code pour cette adresse avant une heure : le mot de passe est proposé.
        this.setState({ busy: false, limit: true, error: failed.message });
      } else {
        this.setState({ busy: false, error: failed.message });
      }
    };
    const sent = (notice) => this.setState({ busy: false, step: 'code', code: '', dead: false, sentAt: Date.now(), now: Date.now(), notice: notice || '' }, focusCode);
    const verify = (value) => run(() => auth.codeVerify(email, value), () => {
      // Réussi : la page attend, le pont l'emmène dans l'app ; le bouton reste désactivé d'ici là.
      if (!auth) this.setState({ busy: false, notice: 'Maquette : sur le site, le code connecte et ouvre l’app.' });
    });
    const limited = !!st.limit;
    // Le code ne marche plus (trop d'essais, expiré) : le bouton en demande un nouveau, sauf si l'adresse n'a plus droit
    // à un code avant une heure (il ne reste alors que le mot de passe).
    const dead = !!st.dead;
    return {
      tiles,
      busy: !!st.busy,
      isEmail: step === 'email', isCode: step === 'code', isPass: step === 'pass',
      email: st.email || '',
      error: st.error || '', hasError: !!st.error,
      hasCodeError: !!st.error && !limited, hasLimit: !!st.error && limited,
      notice: st.notice || '', hasNotice: !!st.notice,
      // Google : seulement s'il est branché (src/auth.js, GOOGLE_ON) ; sur le canevas, montré comme validé.
      googleOn: auth ? !!auth.googleOn : true,
      google: () => run(() => auth.google(), () => {}),
      onEmail: (e) => this.setState({ email: e.currentTarget.value, error: '' }),
      toPass: () => this.setState({ step: 'pass', error: '', notice: '', limit: false, dead: false, code: '' }),
      toEmail: () => this.setState({ step: 'email', error: '', notice: '' }),
      // L'adresse d'abord : le code part par e-mail, la page passe à sa saisie.
      submitEmail: (e) => {
        e.preventDefault();
        // Le champ tel qu'il est (un e-mail rempli par le navigateur ne passe pas toujours par onInput).
        const typed = String(new FormData(e.currentTarget).get('email') || '').trim() || email;
        const to = typed || 'toi@exemple.fr';
        this.setState({ email: typed });
        run(() => auth.codeRequest(to), () => { this.setState({ email: auth ? to.toLowerCase() : to }); sent(''); });
      },
      changeEmail: () => this.setState({ step: 'email', code: '', error: '', notice: '', limit: false, dead: false }),
      code, alive: !dead, dead: dead && !limited, codeOff: !!st.busy || dead,
      codeField: st.error && !limited && step === 'code' ? 'sw-field is-error' : 'sw-field',
      boxesA: [box(0), box(1), box(2)],
      boxesB: [box(3), box(4), box(5)],
      codeFocus: () => this.setState({ codeFocus: true }),
      codeBlur: () => this.setState({ codeFocus: false }),
      // Les 6 chiffres tapés (ou collés, ou proposés par le téléphone) : vérifiés tout de suite, sans bouton.
      onCode: (e) => {
        const value = e.currentTarget.value.replace(/\D/g, '').slice(0, 6);
        this.setState({ code: value, error: limited ? st.error : '' });
        if (value.length === 6 && !(this.state || {}).busy) verify(value);
      },
      submitCode: (e) => {
        e.preventDefault();
        if (code.length !== 6) { this.setState({ error: $T('Le code a 6 chiffres.', "The code is 6 digits."), limit: false }, focusCode); return; }
        verify(code);
      },
      waiting: left > 0,
      wait: Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'),
      // Plus de code avant une heure : rien à renvoyer.
      canResend: left === 0 && !limited,
      resend: () => run(() => auth.codeRequest(email), () => sent($T('Nouveau code envoyé.', "New code sent."))),
      // « Mot de passe oublié ? » mène à sa page ; l'e-mail déjà tapé l'y suit, par le stockage de l'onglet (jamais par
      // l'adresse de la page, qui finirait dans l'historique et les journaux).
      forgot: (e) => {
        try {
          const field = e.currentTarget.closest('form').elements.email;
          const value = field ? field.value.trim() : '';
          if (value) window.sessionStorage.setItem('kopycat:reset-email', value);
        } catch (err) { /* stockage refusé : la page s'ouvre avec le champ vide */ }
      },
      submitPass: (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        run(() => auth.password('signIn', form.get('email'), form.get('password')), () => {
          if (!auth) this.setState({ busy: false, notice: 'Maquette : sur le site, ce bouton connecte et ouvre l’app.' });
        });
      }
    };
  }

  componentDidMount() {
    this.tick = setInterval(() => {
      const st = this.state || {};
      if (st.step === 'code' && st.sentAt && Date.now() - st.sentAt < 46000) this.setState({ now: Date.now() });
    }, 1000);
  }

  componentWillUnmount() {
    clearInterval(this.tick);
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
            ($v.isEmail) ? [
              $h("form", { "onSubmit": $v.submitEmail, "aria-labelledby": "t-login", "novalidate": "novalidate", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
                $h("h1", { "id": "t-login", "style": "margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                  $T("Content de te revoir", "Good to see you again")
                ),
                $h("p", { "class": "cx-lead" },
                  $T("On t’envoie un code à 6 chiffres par e-mail.", "We’ll email you a 6-digit code.")
                ),
                ($v.googleOn) ? [
                  $h("button", { "class": "sw-btn sw-btn-provider", "type": "button", "onClick": $v.google, "disabled": $v.busy },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 48 48", "aria-hidden": "true" },
                      $h("path", { "fill": "#FFC107", "d": "M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" }),
                      $h("path", { "fill": "#FF3D00", "d": "M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" }),
                      $h("path", { "fill": "#4CAF50", "d": "M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" }),
                      $h("path", { "fill": "#1976D2", "d": "M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" })
                    ),
                    $T("Se connecter avec Google", "Log in with Google")
                  ),
                  $h("div", { "class": "sw-divider" },
                    $T("Ou avec ton e-mail", "Or with your email")
                  )
                ] : null,
                $h("div", { "class": "sw-field" },
                  $h("label", { "class": "sw-label", "for": "a-mail" },
                    $T("E-mail", "Email")
                  ),
                  $h("input", { "class": "sw-input", "id": "a-mail", "name": "email", "type": "email", "required": true, "autocomplete": "email", "inputmode": "email", "placeholder": $T("toi@exemple.fr", "you@example.com"), "value": $v.email, "onInput": $v.onEmail })
                ),
                ($v.hasError) ? [
                  $h("p", { "class": "auth-error", "role": "alert" },
                    $t($v.error)
                  )
                ] : null,
                $h("button", { "type": "submit", "class": "cta", "disabled": $v.busy, "aria-busy": $v.busy, "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                  $T("Recevoir mon code", "Get my code"),
                  $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("button", { "class": "sw-link-quiet cx-alt", "type": "button", "onClick": $v.toPass },
                  $T("Me connecter avec mon mot de passe", "Log in with my password")
                ),
                ($v.hasNotice) ? [
                  $h("p", { "class": "auth-notice", "role": "status" },
                    $t($v.notice)
                  )
                ] : null,
                $h("p", { "style": "margin: 0; text-align: center; font-size: 14px; color: var(--ink-muted);" },
                  $T("Pas encore de compte ?", "Don’t have an account?"), " ",
                  $h("a", { "class": "sw-link", "href": $p("/inscription") },
                    $T("En créer un", "Sign up")
                  )
                )
              )
            ] : null,
            ($v.isCode) ? [
              $h("form", { "onSubmit": $v.submitCode, "aria-labelledby": "t-code", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
                $h("button", { "class": "cx-back", "type": "button", "onClick": $v.changeEmail },
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M19 12H5M11 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  ),
                  $T("Changer d’adresse", "Use a different email")
                ),
                $h("h1", { "id": "t-code", "style": "margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                  $T("Entre le code", "Enter the code")
                ),
                $h("p", { "class": "cx-lead" },
                  $T("Envoyé à", "Sent to"), " ",
                  $h("b", null,
                    $t($v.email)
                  ),
                  $T(". Il marche 15 minutes.", ". It expires in 15 minutes.")
                ),
                $h("div", { "class": $v.codeField },
                  $h("label", { "class": "sw-label", "for": "cx-code" },
                    $T("Code reçu par e-mail", "Code from your email")
                  ),
                  $h("div", { "class": "cx-code" },
                    $h("input", { "class": "cx-otp", "id": "cx-code", "name": "code", "type": "text", "inputmode": "numeric", "pattern": "[0-9]*", "autocomplete": "one-time-code", "maxlength": "6", "required": true, "value": $v.code, "onInput": $v.onCode, "onFocus": $v.codeFocus, "onBlur": $v.codeBlur, "disabled": $v.codeOff }),
                    ($l($v.boxesA)).map((b) => [
                      $h("span", { "class": b?.cls, "aria-hidden": "true" },
                        $t(b?.d)
                      )
                    ]),
                    $h("span", { "class": "cx-sep", "aria-hidden": "true" }),
                    ($l($v.boxesB)).map((b) => [
                      $h("span", { "class": b?.cls, "aria-hidden": "true" },
                        $t(b?.d)
                      )
                    ])
                  ),
                  ($v.hasCodeError) ? [
                    $h("span", { "class": "sw-hint", "role": "alert" },
                      $t($v.error)
                    )
                  ] : null
                ),
                ($v.alive) ? [
                  $h("p", { "class": "cx-row" },
                    $h("span", null,
                      $T("Rien reçu ? Regarde dans les indésirables.", "Nothing yet? Check your spam folder.")
                    ),
                    ($v.waiting) ? [
                      $h("span", { "class": "cx-wait" },
                        $T("Renvoyer dans {0}", "Resend in {0}", [$t($v.wait)])
                      )
                    ] : null,
                    ($v.canResend) ? [
                      $h("button", { "class": "sw-link cx-resend", "type": "button", "onClick": $v.resend, "disabled": $v.busy },
                        $T("Renvoyer le code", "Resend the code")
                      )
                    ] : null
                  )
                ] : null,
                ($v.hasLimit) ? [
                  $h("p", { "class": "auth-error", "role": "alert" },
                    $t($v.error)
                  )
                ] : null,
                ($v.alive) ? [
                  $h("button", { "type": "submit", "class": "cta", "disabled": $v.busy, "aria-busy": $v.busy, "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                    $T("Me connecter", "Log in"),
                    $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ] : null,
                ($v.dead) ? [
                  $h("button", { "type": "button", "class": "cta", "onClick": $v.resend, "disabled": $v.busy, "aria-busy": $v.busy, "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                    $T("Recevoir un nouveau code", "Get a new code"),
                    $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ] : null,
                ($v.hasLimit) ? [
                  $h("button", { "class": "sw-link-quiet cx-alt", "type": "button", "onClick": $v.toPass },
                    $T("Me connecter avec mon mot de passe", "Log in with my password")
                  )
                ] : null,
                ($v.hasNotice) ? [
                  $h("p", { "class": "auth-notice", "role": "status" },
                    $t($v.notice)
                  )
                ] : null
              )
            ] : null,
            ($v.isPass) ? [
              $h("form", { "onSubmit": $v.submitPass, "aria-labelledby": "t-pass", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
                $h("h1", { "id": "t-pass", "style": "margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                  $T("Content de te revoir", "Good to see you again")
                ),
                $h("div", { "class": "sw-field" },
                  $h("label", { "class": "sw-label", "for": "p-mail" },
                    $T("E-mail", "Email")
                  ),
                  $h("input", { "class": "sw-input", "id": "p-mail", "name": "email", "type": "email", "required": true, "autocomplete": "email", "inputmode": "email", "placeholder": $T("toi@exemple.fr", "you@example.com"), "value": $v.email, "onInput": $v.onEmail })
                ),
                $h("div", { "class": "sw-field" },
                  $h("label", { "class": "sw-label", "for": "a-pass" },
                    $T("Mot de passe", "Password")
                  ),
                  $h("input", { "class": "sw-input", "id": "a-pass", "name": "password", "type": "password", "required": true, "autocomplete": "current-password" }),
                  $h("a", { "class": "sw-link-quiet", "href": $p("/mot-de-passe-oublie"), "onClick": $v.forgot, "style": "align-self: flex-end; font-size: 13px; margin-top: 2px;" },
                    $T("Mot de passe oublié ?", "Forgot password?")
                  )
                ),
                ($v.hasError) ? [
                  $h("p", { "class": "auth-error", "role": "alert" },
                    $t($v.error)
                  )
                ] : null,
                $h("button", { "type": "submit", "class": "cta", "disabled": $v.busy, "aria-busy": $v.busy, "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                  $T("Se connecter", "Log in"),
                  $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("button", { "class": "sw-link-quiet cx-alt", "type": "button", "onClick": $v.toEmail },
                  $T("Recevoir un code à la place", "Get a code instead")
                ),
                ($v.hasNotice) ? [
                  $h("p", { "class": "auth-notice", "role": "status" },
                    $t($v.notice)
                  )
                ] : null,
                $h("p", { "style": "margin: 0; text-align: center; font-size: 14px; color: var(--ink-muted);" },
                  $T("Pas encore de compte ?", "Don’t have an account?"), " ",
                  $h("a", { "class": "sw-link", "href": $p("/inscription") },
                    $T("En créer un", "Sign up")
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
