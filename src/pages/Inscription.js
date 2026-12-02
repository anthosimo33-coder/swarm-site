// Généré par scripts/dc2preact.py depuis design/Inscription.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $T, $p, $tr, $lang, $langOn, $goLang } from '../runtime.js';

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
  // Langue : sur le site, scripts/dc2preact.py remplace chaque '…' par la phrase dans la langue de la page.
  tr = $tr;
  pageVals() {
    // Avis : pris tels quels dans le mur d'avis de la landing (la page LP, liste « briefs ») — scripts/check.mjs refuse
    // tout avis qui n'y est pas mot pour mot.
    const avis = [
      [$T('« J’ai repris un format qui tournait sur l’app d’un concurrent. Ma première vidéo a fait 54k vues et j’ai eu une centaine de téléchargements dans la semaine. »', "“I took a format that was working for a competitor’s app. My first video got 54K views and I got about a hundred downloads that week.”"), 'Lucas', ''],
      [$T('« Je n’aurais jamais testé l’Amérique du Sud. Kopycat m’a montré que les apps d’études y explosaient avec des formats très simples. On a lancé une version locale, résultat on a triplé notre CA. »', "“I never would have tried South America. Kopycat showed me study apps were blowing up there with really simple formats. We launched a local version and tripled our revenue.”"), 'Julien', ''],
      [$T('« Avant, je passais mes soirées à scroller TikTok sans rien noter. Maintenant, j’ouvre Kopycat 30 minutes le matin et je sais ce qui marche. »', "“I used to spend my evenings scrolling TikTok without writing anything down. Now I open Kopycat for 30 minutes in the morning and I know what works.”"), 'Luis', '']
    ].map((a, i) => ({ q: a[0], name: a[1], role: a[2], cls: (i === 1 ? 'is-featured ' : '') + (i === 2 ? 'auth-x2' : i === 1 ? 'auth-x1' : ''), delay: (0.2 + i * 0.12).toFixed(2) + 's' }));
    const q = typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('q') || '').trim().slice(0, 80) : '';
    const st = this.state || {};
    // Sur le site, src/auth.js passe `auth` (Convex Auth) et l'inscription ouvre l'app.
    // Sur le canevas, il n'y a ni backend ni app : une note le dit.
    const auth = this.props && this.props.auth;
    const run = async (action) => {
      if (!auth) { this.setState({ error: '', errorCode: '', notice: 'Maquette : sur le site, ce bouton crée le compte et ouvre l’app.' }); return; }
      this.setState({ busy: true, error: '', errorCode: '' });
      const failed = await action();
      // Réussi : le pont emmène la personne aux tarifs, le bouton reste désactivé d'ici là.
      if (failed) this.setState({ busy: false, error: failed.message, errorCode: failed.code || '' });
    };
    return {
      avis,
      q, qq: $T('« {q} »', "“{q}”", { q }),
      // Le rappel de la recherche cède la place au message d'erreur : les deux ne tiennent pas sur un petit écran.
      showQ: !!q && !st.error,
      busy: !!st.busy,
      error: st.error || '',
      hasError: !!st.error,
      exists: st.errorCode === 'COMPTE_EXISTANT',
      notice: st.notice || '',
      hasNotice: !!st.notice,
      // Google : seulement s'il est branché (src/auth.js, GOOGLE_ON) ; sur le canevas, montré comme validé.
      googleOn: auth ? !!auth.googleOn : true,
      google: () => run(() => auth.google()),
      submit: (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        run(() => auth.password('signUp', form.get('email'), form.get('password')));
      }
    };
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
            $h("form", { "onSubmit": $v.submit, "aria-labelledby": "t-signup", "style": "width: 100%; max-width: 400px; margin: auto 0; display: flex; flex-direction: column; gap: clamp(12px, 2.1vh, 20px);" },
              $h("h1", { "id": "t-signup", "style": "margin: 0 0 4px; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2;" },
                $T("Créer un compte", "Create an account")
              ),
              ($v.showQ) ? [
                $h("p", { "class": "auth-notice" },
                  $T("Ta recherche :", "Your search:"), " ",
                  $h("span", { "style": "color: var(--ink); font-weight: 600;" },
                    $t($v.qq)
                  ),
                  ".",
                  $h("span", { "class": "auth-q-more" },
                    " ", $T("Crée ton compte pour voir ce qui explose dans ce créneau.", "Create your account to see what’s blowing up in this niche.")
                  )
                )
              ] : null,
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
              $h("div", { "class": "sw-field" },
                $h("label", { "class": "sw-label", "for": "sa-mail" },
                  $T("E-mail", "Email")
                ),
                $h("input", { "class": "sw-input", "id": "sa-mail", "name": "email", "type": "email", "required": true, "autocomplete": "email", "placeholder": $T("toi@exemple.fr", "you@example.com") })
              ),
              $h("div", { "class": "sw-field" },
                $h("label", { "class": "sw-label", "for": "sa-pass" },
                  $T("Mot de passe", "Password")
                ),
                $h("input", { "class": "sw-input", "id": "sa-pass", "name": "password", "type": "password", "required": true, "minlength": "8", "autocomplete": "new-password", "placeholder": $T("8 caractères minimum", "At least 8 characters") })
              ),
              ($v.hasNotice) ? [
                $h("p", { "class": "auth-notice", "role": "status" },
                  $t($v.notice)
                )
              ] : null,
              ($v.hasError) ? [
                $h("p", { "class": "auth-error", "role": "alert" },
                  $t($v.error),
                  ($v.exists) ? [
                    " ",
                    $h("a", { "class": "sw-link", "href": $p("/connexion") },
                      $T("Se connecter", "Log in")
                    )
                  ] : null
                )
              ] : null,
              $h("button", { "type": "submit", "class": "cta", "disabled": $v.busy, "aria-busy": $v.busy, "style": "align-self: center; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; margin: 2px 0 0; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; font-family: Inter, system-ui, sans-serif; font-size: 17px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Créer mon compte", "Create my account"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              ),
              $h("p", { "style": "margin: 0; text-align: center; font-size: 13px; line-height: 1.6; color: var(--ink-faint);" },
                $T("En continuant, tu acceptes nos", "By continuing, you agree to our"), " ",
                $h("a", { "class": "sw-link-quiet", "href": $p("/cgv") },
                  $T("CGV", "Terms")
                ),
                " ", $T("et notre", "and our"), " ",
                $h("a", { "class": "sw-link-quiet", "href": $p("/confidentialite") },
                  $T("politique de confidentialité", "Privacy Policy")
                ),
                "."
              ),
              $h("p", { "style": "margin: 0; text-align: center; font-size: 14px; color: var(--ink-muted);" },
                $T("Déjà un compte ?", "Already have an account?"), " ",
                $h("a", { "class": "sw-link", "href": $p("/connexion") },
                  $T("Se connecter", "Log in")
                )
              )
            )
          ),
          $h("section", { "class": "auth-side", "aria-label": $T("Ce qu'en disent les membres", "What members say"), "style": "position: relative; min-height: 0; overflow: hidden; border-radius: 24px; background: var(--ground); border: 1px solid var(--line); padding: clamp(24px, 5vh, 56px) clamp(28px, 4vw, 56px); display: flex; flex-direction: column; justify-content: center; gap: clamp(16px, 3.4vh, 36px);" },
            $h("div", { "aria-hidden": "true", "class": "sw-dots-bg", "style": "position: absolute; inset: 0; -webkit-mask-image: radial-gradient(80% 70% at 30% 10%, #000, transparent); mask-image: radial-gradient(80% 70% at 30% 10%, #000, transparent);" }),
            $h("div", { "aria-hidden": "true", "style": "position: absolute; left: -160px; bottom: -260px; width: 680px; height: 680px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.28), transparent); animation: sw-drift 16s ease-in-out infinite;" }),
            $h("div", { "style": "position: relative; display: flex; flex-direction: column; gap: clamp(10px, 1.8vh, 16px);" },
              $h("h2", { "class": "sw-enter", "style": "position: relative; margin: 0; max-width: 560px; font-family: var(--font-display); font-size: clamp(34px, 5.4vh, 54px); line-height: 1.04; font-weight: 700; letter-spacing: -0.05em; color: var(--ink);" },
                $T("Ta prochaine app", "Your next app"), " ",
                $h("span", { "style": "color: var(--accent);" },
                  $T("explose déjà sur les réseaux.", "is already blowing up on social.")
                )
              ),
              $h("span", { "style": "font-size: 15px; color: var(--ink-muted);" },
                $T("Rejoins les membres qui repèrent les apps avant tout le monde.", "Join the members who spot apps before anyone else."), " ",
                $h("span", { "style": "white-space: nowrap;" },
                  $h("span", { "style": "color: #F5B941;" },
                    "★★★★★"
                  ),
                  " ",
                  $h("span", { "style": "color: var(--ink); font-weight: 600;" },
                    $T("4,8 / 5", "4.8 / 5")
                  )
                )
              )
            ),
            $h("div", { "style": "position: relative; display: flex; flex-direction: column; gap: 12px;" },
              ($l($v.avis)).map((r) => [
                $h("figure", { "class": `sw-card sw-enter ${$t(r?.cls)}`, "style": `margin: 0; padding: clamp(14px, 2vh, 22px) 22px; border-radius: 18px; display: flex; flex-direction: column; gap: 12px; animation-delay: ${$t(r?.delay)};` },
                  $h("blockquote", { "style": "margin: 0; font-size: 15px; line-height: 1.5; color: var(--ink-soft);" },
                    $t(r?.q)
                  ),
                  $h("figcaption", { "style": "display: flex; align-items: center; gap: 12px;" },
                    $h("span", { "style": "display: flex; flex-direction: column;" },
                      $h("span", { "style": "font-size: 14px; font-weight: 600;" },
                        $t(r?.name)
                      ),
                      $h("span", { "style": "font-size: 13px; color: var(--ink-faint);" },
                        $t(r?.role)
                      )
                    )
                  )
                )
              ])
            )
          )
        )
      )
    ];
  }
}
