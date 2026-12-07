// Généré par scripts/dc2preact.py depuis design/app/FormulesA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $lang, $num } from '../../runtime.js';

export default class Formules extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  componentDidMount() {
    this.onKey = (e) => { if (e.key === 'Escape' && this.props && this.props.onClose) this.props.onClose(); };
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.onKey);
      this.overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }
  componentWillUnmount() {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKey);
      document.body.style.overflow = this.overflow || '';
    }
  }
  renderVals() {
    // La fenêtre des formules sur ordinateur, bras A revu (maquettes « ArmAD-3 », 07/12/2026) : comme MFormules, centrée — les deux
    // formules, la garantie, « Lancer mon idée » vers le paiement de la formule cochée. « vue » = 'garantie' l'ouvre sur la
    // garantie (la frise de l'aperçu, « Jour 30 »).
    const p = this.props || {};
    const st = this.state || {};
    const close = () => { if (p.onClose) p.onClose(); };
    // Le test de prix (06/12/2026, src/app/main.js) : le bras du compte, « 19 » montre le mensuel à 19,99 € et l’annuel à
    // 239,88 € ; sans prop (la maquette, un compte d’avant le test), 29,99 €. Le tarif Whop suit le même bras. L’annuel est
    // au prix du mensuel, facturé 12 mois (décision du 20/11, audit Q1), comme sur le paywall D.
    const p19 = p.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    // L’annuel à −40 % (décision du fondateur, 07/12/2026 ; convex/whop.ts, ANNUEL_MOINS40_DEPUIS, même date) : 17,99 € par
    // mois, soit 215,88 € par an (11,99 € et 143,88 € au bras « 19 »), au lieu de 12 mois au prix du mensuel.
    const m40 = Date.now() >= Date.parse('2026-12-07T00:00:00+01:00');
    const pAn = m40 ? (p19 ? $T('143,88 €', "$143.88") : $T('215,88 €', "$215.88")) : p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const pMoisAn = m40 ? (p19 ? $T('11,99 €', "$11.99") : $T('17,99 €', "$17.99")) : pMois;
    const plan = st.plan === 'annuel' ? 'annuel' : 'mensuel';
    const vue = st.vue || (p.vue === 'garantie' ? 'garantie' : 'formules');
    const checkout = p.checkout || {};
    const card = (on) => ({ cls: 'for-plan' + (on ? ' is-sel' : ''), sel: on ? 'true' : 'false' });
    return {
      pMois, pMoisAn, m40, annualBilled: $T('{p} par an', "{p} per year", { p: pAn }),
      planM: card(plan === 'mensuel'), planA: card(plan === 'annuel'),
      pickMensuel: () => this.setState({ plan: 'mensuel' }), pickAnnuel: () => this.setState({ plan: 'annuel' }),
      payHref: (plan === 'annuel' ? checkout.annuel : checkout.mensuel) || '/tarifs',
      isFormules: vue === 'formules', isGarantie: vue === 'garantie',
      titleId: vue === 'garantie' ? 'for-garantie' : 'for-titre',
      showGarantie: () => this.setState({ vue: 'garantie' }),
      close,
      bg: (e) => { if (e && e.target === e.currentTarget) close(); }
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw for-bg", "onClick": $v.bg },
        $h("div", { "class": "for-box", "role": "dialog", "aria-modal": "true", "aria-labelledby": $v.titleId },
          $h("button", { "type": "button", "class": "for-x", "onClick": $v.close, "aria-label": $T("Fermer", "Close") },
            $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round" })
            )
          ),
          ($v.isFormules) ? [
            $h("h2", { "id": "for-titre", "class": "for-t" },
              $T("Choisis ta formule", "Choose your plan")
            ),
            $h("div", { "class": "for-plans" },
              $h("button", { "type": "button", "class": $v.planM?.cls, "onClick": $v.pickMensuel, "aria-pressed": $v.planM?.sel },
                $h("span", { "class": "for-pn" },
                  $T("Mensuel", "Monthly")
                ),
                $h("span", null,
                  $h("span", { "class": "for-pp" },
                    $t($v.pMois)
                  ),
                  $h("span", { "class": "for-pu" },
                    " ", $T("/ mois", "/ month")
                  )
                ),
                $h("span", { "class": "for-ps" },
                  $T("Sans engagement", "No commitment")
                )
              ),
              $h("button", { "type": "button", "class": $v.planA?.cls, "onClick": $v.pickAnnuel, "aria-pressed": $v.planA?.sel },
                $h("span", { "class": "for-pn", "style": "display: flex; align-items: center" },
                  $T("Annuel", "Yearly"),
                  ($v.m40) ? [
                    $h("span", { "style": "margin-left: 8px; padding: 2px 8px; border-radius: 999px; background: #4C9AFF; color: #05070C; font-size: 12px; font-weight: 700; line-height: 1.4" },
                      $T("−40 %", "−40%")
                    )
                  ] : null
                ),
                $h("span", null,
                  $h("span", { "class": "for-pp" },
                    $t($v.pMoisAn)
                  ),
                  $h("span", { "class": "for-pu" },
                    " ", $T("/ mois", "/ month")
                  )
                ),
                $h("span", { "class": "for-ps" },
                  $t($v.annualBilled)
                )
              )
            ),
            $h("button", { "type": "button", "class": "for-gar", "onClick": $v.showGarantie },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                $h("path", { "d": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
              ),
              $h("span", null,
                $T("Rien vendu en 30 jours, à 2 vidéos par jour ?", "Nothing sold in 30 days, at 2 videos a day?"), " ",
                $h("b", null,
                  $T("Remboursé + 100 €.", "Refunded + $100.")
                )
              ),
              $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg sw-btn-block for-cta", "href": $p($u($v.payHref)) },
              $T("Lancer mon idée", "Launch my idea"),
              $h("span", { "class": "sw-btn-tile" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            )
          ] : null,
          ($v.isGarantie) ? [
            $h("div", { "class": "for-lab" },
              $T("Jour 30", "Day 30")
            ),
            $h("h2", { "id": "for-garantie", "class": "for-gt" },
              $T("Remboursé + 100 €", "Refunded + $100")
            ),
            $h("p", { "class": "for-gp" },
              $T("Poste au moins 2 vidéos par jour pendant 30 jours. Si aucun client n’a payé ce que tu as lancé, envoie-nous tes liens : on les vérifie, puis on te rembourse tout, même l’annuel, et on te vire 100 € en plus sous 14 jours.", "Post at least 2 videos a day for 30 days. If no customer has paid for what you launched, send us your links: we check them, then refund everything, even the annual plan, and send you $100 on top within 14 days.")
            ),
            $h("a", { "class": "for-cgv", "href": $p("/cgv#garantie") },
              $T("Conditions complètes dans les CGV", "Full terms in the Terms of Sale")
            )
          ] : null
        )
      )
    ];
  }
}
