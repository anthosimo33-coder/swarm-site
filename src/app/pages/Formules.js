// Généré par scripts/dc2preact.py depuis design/app/FormulesA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $fonts, $T, $P, $p, $tr, $lang, $num } from '../../runtime.js';
$fonts(["https://fonts.googleapis.com/css2?family=Doto:wght@800&display=swap"]); // polices du canevas absentes de la page HTML (audit Q12)

export default class Formules extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  componentDidMount() {
    this.timer = setInterval(() => this.setState({ now: Date.now() }), 1000);
    this.onKey = (e) => { if (e.key === 'Escape' && this.props && this.props.onClose) this.props.onClose(); };
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.onKey);
      this.overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden'; // la page derrière ne défile pas
    }
  }
  componentWillUnmount() {
    clearInterval(this.timer);
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKey);
      document.body.style.overflow = this.overflow || '';
    }
  }
  renderVals() {
    // La fenêtre des formules (19/11) : ouverte par « J’en profite » (bandeau, carte) et par un onglet verrouillé.
    // Annuel = l’offre Black Friday (−50 %), Mensuel = « Tout débloquer ». Après le 30/11 minuit (audit Q1, décision du
    // 20/11) : le haut Black Friday, le −50 % et le prix barré disparaissent, l’annuel repasse au prix du mensuel, facturé
    // 12 mois (mêmes prix que la page Tarifs ; le serveur choisit le tarif Whop par date, convex/whop.ts).
    const p = this.props || {};
    const st = this.state || {};
    const close = () => { if (p.onClose) p.onClose(); };
    const bfLeft = Math.max(0, Date.parse('2026-12-01T00:00:00+01:00') - (st.now || Date.now()));
    // Le test de prix (06/12/2026, src/app/main.js) : le bras du compte, « 19 » montre le mensuel à 19,99 € et l’annuel à
    // 239,88 € ; sans prop (la maquette, un compte d’avant le test), les prix d’avant. Le tarif Whop suit le même bras.
    const prixP = this.props || {};
    const p19 = prixP.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    const pAn = p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const bf2 = (n) => String(n).padStart(2, '0');
    const dd = Math.floor(bfLeft / 864e5), hh = Math.floor(bfLeft / 36e5) % 24, mm = Math.floor(bfLeft / 6e4) % 60, ss = Math.floor(bfLeft / 1e3) % 60;
    const tiles = [[dd, $T('Jours', "Days")], [hh, $T('Heures', "Hours")], [mm, $T('Min', "Mins")], [ss, $T('Sec', "Secs")]].map((x) => ({ v: bf2(x[0]), l: x[1] }));
    const total = typeof p.total === 'number' ? p.total : 516;
    const checkout = p.checkout || {};
    return {
      pMois,
      bfOn: bfLeft > 0, tiles,
      annualPrice: bfLeft > 0 ? $T('14,99 €', "$14.99") : pMois,
      annualBilled: bfLeft > 0 ? $T('Facturé 179,88 € par an', "Billed $179.88 a year") : $T('Facturé {p} par an', "Billed {p} a year", { p: pAn }),
      bfAria: [$P('{n} jour', '{n} jours', "{n} day", "{n} days", dd), $P('{n} heure', '{n} heures', "{n} hour", "{n} hours", hh), $P('{n} minute', '{n} minutes', "{n} minute", "{n} minutes", mm)].join(', '),
      titleId: bfLeft > 0 ? 'for-sous-titre' : 'for-titre',
      annualCta: bfLeft > 0 ? $T('J’en profite', "Grab it") : $T('Choisir l’annuel', "Choose yearly"),
      annual: checkout.annuel || '/tarifs', monthly: checkout.mensuel || '/tarifs',
      inc: [$T('Les {n} apps', "All {n} apps", { n: this.num(String(total).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')) }), $T('Formats qui explosent', "Formats blowing up"), $T('Créateurs derrière chaque app', "Creators behind every app"), $T('Tous les marchés', "All markets"), $T('Alertes', "Alerts")],
      close,
      bg: (e) => { if (e && e.target === e.currentTarget) close(); }
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw for-bg", "onClick": $v.bg, "style": "position: fixed; inset: 0; z-index: 80; background: rgba(3,4,8,0.62); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 32px; box-sizing: border-box; overflow-y: auto; font-family: var(--font-body); color: var(--ink); animation: a-for-forFade .2s ease both;" },
        $h("div", { "class": "for-box", "role": "dialog", "aria-modal": "true", "aria-labelledby": "for-titre", "style": "position: relative; width: min(880px, 100%); box-sizing: border-box; margin: auto; padding: 12px; border-radius: 28px; background: #0B0E15; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08), 0 40px 120px rgba(0,0,0,0.6); animation: a-for-forIn .28s cubic-bezier(.2,.8,.2,1) both;" },
          ($v.bfOn) ? [
            $h("div", { "style": "position: relative; display: flex; align-items: center; justify-content: space-between; gap: 32px; padding: 36px 40px; border-radius: 20px; overflow: hidden; background: radial-gradient(55% 110% at 82% 100%, rgba(255,184,98,0.95), rgba(255,122,40,0.8) 30%, rgba(196,66,10,0.35) 62%, rgba(0,0,0,0) 84%), radial-gradient(40% 70% at 60% -10%, rgba(255,120,40,0.25), rgba(0,0,0,0) 70%), linear-gradient(100deg, #120502 0%, #260B03 40%, #521B05 70%, #8E330A 100%);" },
              $h("div", { "style": "display: flex; flex-direction: column; align-items: flex-start; gap: 16px; min-width: 0;" },
                $h("h2", { "id": "for-titre", "style": "margin: 0; font-family: var(--font-display); font-size: 64px; font-weight: 800; line-height: 0.92; letter-spacing: -0.05em; color: #FFFFFF; white-space: nowrap;" },
                  $T("BLACK FRIDAY", "BLACK FRIDAY")
                ),
                $h("span", { "style": "display: inline-flex; padding: 8px 16px 7px; transform: rotate(-2deg); transform-origin: left center; background: #FF6A1F; color: #170602; font-family: var(--font-display); font-size: 22px; font-weight: 800; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; box-shadow: 0 10px 28px rgba(255,106,31,0.35);" },
                  $T("JUSQU’À −50 % SUR KOPYCAT PRO", "UP TO 50% OFF KOPYCAT PRO")
                ),
                $h("span", { "style": "font-size: 15px; color: rgba(255,255,255,0.82);" },
                  $T("Fin le 30 novembre à minuit", "Ends November 30 at midnight")
                )
              ),
              $h("div", { "role": "timer", "aria-label": $T("Fin dans {0}", "Ends in {0}", [$t($v.bfAria)]), "style": "display: flex; gap: 8px; flex-shrink: 0;" },
                ($l($v.tiles)).map((t) => [
                  $h("span", { "style": "display: flex; flex-direction: column; align-items: center; gap: 8px;" },
                    $h("span", { "style": "width: 64px; height: 60px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background-color: #07090D; background-image: radial-gradient(rgba(255,255,255,0.07) 1px, rgba(0,0,0,0) 1.4px); background-size: 4px 4px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08), 0 8px 24px rgba(0,0,0,0.35); font-family: 'Doto', var(--font-mono); font-size: 36px; font-weight: 800; color: #FFFFFF; text-shadow: 0 0 10px rgba(255,255,255,0.3); font-variant-numeric: tabular-nums;" },
                      $t(t?.v)
                    ),
                    $h("span", { "style": "font-size: 12px; color: rgba(255,255,255,0.78);" },
                      $t(t?.l)
                    )
                  )
                ])
              )
            )
          ] : null,
          $h("button", { "class": "for-x", "type": "button", "onClick": $v.close, "aria-label": $T("Fermer", "Close"), "style": "position: absolute; top: 24px; right: 24px; z-index: 2; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.85); background: rgba(0,0,0,0.28);" },
            $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round" })
            )
          ),
          $h("div", { "style": "padding: 24px 20px 12px; display: flex; flex-direction: column; gap: 16px;" },
            $h("div", { "style": "display: flex; flex-direction: column; gap: 4px;" },
              $h("span", { "id": $v.titleId, "style": "font-size: 18px; font-weight: 700; letter-spacing: -0.01em;" },
                $T("Choisis ta formule", "Choose your plan")
              ),
              $h("span", { "style": "font-size: 14px; color: var(--ink-muted);" },
                $T("Un seul plan, tout Kopycat.", "One plan, all of Kopycat.")
              )
            ),
            $h("div", { "style": "display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch;" },
              $h("div", { "style": "display: flex; flex-direction: column; gap: 16px; padding: 20px; border-radius: 20px; background: linear-gradient(180deg, rgba(255,106,31,0.14), rgba(255,106,31,0.03) 75%); box-shadow: inset 0 0 0 1px rgba(255,138,76,0.5);" },
                $h("div", { "style": "display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;" },
                  $h("span", { "style": "display: flex; flex-direction: column; gap: 2px;" },
                    $h("span", { "style": "font-size: 16px; font-weight: 700;" },
                      $T("Annuel", "Yearly")
                    ),
                    $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                      $t($v.annualBilled)
                    )
                  ),
                  ($v.bfOn) ? [
                    $h("span", { "style": "height: 26px; padding: 0 10px; border-radius: 999px; display: inline-flex; align-items: center; background: #FF6A1F; color: #FFFFFF; font-size: 12px; font-weight: 700;" },
                      $T("−50 %", "−50%")
                    )
                  ] : null
                ),
                $h("div", { "style": "display: flex; align-items: baseline; gap: 8px;" },
                  ($v.bfOn) ? [
                    $h("span", { "style": "font-size: 16px; color: var(--ink-faint); text-decoration: line-through; font-variant-numeric: tabular-nums;" },
                      $t($v.pMois)
                    )
                  ] : null,
                  $h("span", { "style": "font-family: var(--font-display); font-size: 44px; font-weight: 700; letter-spacing: -0.045em; line-height: 1; font-variant-numeric: tabular-nums;" },
                    $t($v.annualPrice)
                  ),
                  $h("span", { "style": "font-size: 14px; color: var(--ink-muted);" },
                    $T("/ mois", "/ month")
                  )
                ),
                $h("a", { "class": "for-cta", "href": $p($u($v.annual)), "style": "margin-top: auto; display: flex; align-items: center; justify-content: center; gap: 8px; height: 48px; border-radius: 14px; background: linear-gradient(180deg, #FF9A4D, #FF641A); box-shadow: inset 0 1px 0 rgba(255,255,255,0.35), 0 10px 28px rgba(255,106,31,0.3); color: #FFFFFF; font-size: 15px; font-weight: 700; text-decoration: none;" },
                  $t($v.annualCta),
                  $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M7 17L17 7M9 7h8v8", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              ),
              $h("div", { "style": "display: flex; flex-direction: column; gap: 16px; padding: 20px; border-radius: 20px; background: linear-gradient(180deg, var(--card-top), var(--card-bottom)); box-shadow: inset 0 0 0 1px var(--card-edge);" },
                $h("span", { "style": "display: flex; flex-direction: column; gap: 2px;" },
                  $h("span", { "style": "font-size: 16px; font-weight: 700;" },
                    $T("Mensuel", "Monthly")
                  ),
                  $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                    $T("Facturé chaque mois, sans engagement", "Billed monthly, no commitment")
                  )
                ),
                $h("div", { "style": "display: flex; align-items: baseline; gap: 8px;" },
                  $h("span", { "style": "font-family: var(--font-display); font-size: 44px; font-weight: 700; letter-spacing: -0.045em; line-height: 1; font-variant-numeric: tabular-nums;" },
                    $t($v.pMois)
                  ),
                  $h("span", { "style": "font-size: 14px; color: var(--ink-muted);" },
                    $T("/ mois", "/ month")
                  )
                ),
                $h("a", { "class": "for-cta", "href": $p($u($v.monthly)), "style": "margin-top: auto; display: flex; align-items: center; justify-content: center; gap: 8px; height: 48px; border-radius: 14px; background: #F4F5F7; color: #0B0E14; font-size: 15px; font-weight: 700; text-decoration: none;" },
                  $T("Tout débloquer", "Unlock everything"),
                  $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M7 17L17 7M9 7h8v8", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            $h("div", { "style": "display: flex; align-items: center; gap: 16px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 13px; color: var(--ink-soft);" },
              $h("span", { "class": "mono-label", "style": "color: var(--ink-faint);" },
                $T("Inclus", "Included")
              ),
              $h("span", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 16px; flex: 1; flex-wrap: wrap;" },
                ($l($v.inc)).map((i) => [
                  $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px;" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "color: var(--accent); flex-shrink: 0;" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $t(i)
                  )
                ])
              )
            )
          )
        )
      )
    ];
  }
}
