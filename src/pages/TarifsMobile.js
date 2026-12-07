// Généré par scripts/dc2preact.py depuis design/TarifsMobile.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $loc, $lang, $langOn, $goLang } from '../runtime.js';

export default class TarifsMobile extends DCLogic {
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
  componentDidMount() {
    this.t0 = Date.now();
    this.timer = setInterval(() => {
      const el = Date.now() - this.t0;
      this.setState({ now: Date.now() });
      if (el > 1800) clearInterval(this.timer);
    }, 60);
  }
  componentWillUnmount() {
    clearInterval(this.timer);
  }
  pageVals() {
    const S0 = (this.props && this.props.stats) || { apps: 190, accounts: 4900 };
    const rs = { apps: S0.apps.toLocaleString(this.loc), accounts: S0.accounts.toLocaleString(this.loc) };

    const st = this.state || {};
    // Black Friday (19/11) : jusqu’au 30 novembre minuit, heure de Paris (même fin que TrendTrack). Bandeau et
    // décompte disparaissent d’eux-mêmes ensuite.
    const bfLeft = Math.max(0, Date.parse('2026-12-01T00:00:00+01:00') - (st.now || Date.now()));
    // Le test de prix (06/12/2026, src/ab.js) : « 19 » montre le mensuel à 19,99 € et l’annuel à 239,88 € ; sans prop (la
    // maquette), les prix d’avant. Le pré-rendu passe `prix: null` : les prix y sont cachés, le JS les montre au bras près.
    const prixP = this.props || {};
    const p19 = prixP.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    // L’annuel à −40 % (décision du fondateur, 07/12/2026 ; convex/whop.ts, ANNUEL_MOINS40_DEPUIS, même date) : 17,99 € par
    // mois, soit 215,88 € par an (11,99 € et 143,88 € au bras « 19 »), au lieu de 12 mois au prix du mensuel.
    const m40 = Date.now() >= Date.parse('2026-12-07T00:00:00+01:00');
    const pAn = m40 ? (p19 ? $T('143,88 €', "$143.88") : $T('215,88 €', "$215.88")) : p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const pMoisAn = m40 ? (p19 ? $T('11,99 €', "$11.99") : $T('17,99 €', "$17.99")) : pMois;
    const pVis = prixP.prix === null ? 'hidden' : 'visible';
    const bf2 = (n) => String(n).padStart(2, '0');
    const bfTime = Math.floor(bfLeft / 864e5) + 'j ' + bf2(Math.floor(bfLeft / 36e5) % 24) + ':' + bf2(Math.floor(bfLeft / 6e4) % 60) + ':' + bf2(Math.floor(bfLeft / 1e3) % 60);
    const el = Math.max(0, (st.now || 0) - (this.t0 || 0));
    const annual = st.bill ? st.bill === 'y' : bfLeft > 0; // Black Friday : l’annuel d’abord
    const openQ = st.q === undefined ? 0 : st.q;
    const menuOpen = !!st.menu;
    const ic = {
      apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      radar: 'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6',
      alertes: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0',
      fiche: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
      videos: 'M4 5h16v14H4zM10 9l5 3-5 3z',
      revenus: 'M17 6.5A6.5 6.5 0 1 0 17 17.5M5 10h9M5 14h9',
      createurs: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
      marches: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9s1.3-6.2 3.8-9z',
      export: 'M12 4v11M7 10l5 5 5-5M5 20h14',
      tarifs: 'M4 12l8-8h8v8l-8 8zM15.5 8.5h.01',
      faq: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.5M12 17h.01'
    };
    const spec = [
      ['01', $T('Spot it', "Spot it"), $T('repérer ce qui explose', "spot what’s blowing up"), [['apps', $T('Les apps qui explosent', "The apps blowing up")], ['radar', $T('Nouvelles apps repérées', "New apps spotted")], ['alertes', $T('Alertes « vidéo qui explose »', "“Video blowing up” alerts")]]],
      ['02', $T('Copy it', "Copy it"), $T('copier ce qui marche', "copy what works"), [['videos', $T('Les formats qui explosent', "The formats blowing up")], ['fiche', $T('Fiches d’app décortiquées', "App pages, broken down")]]],
      ['03', $T('Launch it', "Launch it"), $T('lancer la tienne', "launch your own"), [['createurs', $T('Les créateurs derrière chaque app', "The creators behind every app")], ['marches', $T('Tous les marchés', "Every market")]]]
    ];
    const groups = spec.map((g, gi) => ({
      n: g[0], title: g[1], sub: g[2],
      line: gi === 0 ? '0' : '1px solid #EEF0F3',
      items: g[3].map((f) => ({ d: ic[f[0]], t: f[1] }))
    }));
    const p = Math.min(1, el / 1600);
    const k = 1 - Math.pow(1 - p, 3);
    const fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, this.loc === 'en-US' ? ',' : ' ');
    const faq = [
      [$T('Pourquoi un seul plan ?', "Why just one plan?"), $T('Pour que tu n’aies rien à arbitrer : Pro, c’est tout Kopycat, sans palier ni option.', "So there’s nothing to choose: Pro is all of Kopycat, no tiers, no add-ons.")],
      [$T('Je peux annuler quand je veux ?', "Can I cancel whenever I want?"), $T('Oui, en un clic depuis ton compte. Tu gardes l’accès jusqu’à la fin de la période déjà payée.', "Yes, in one click from your account. You keep access until the end of the period you’ve paid for.")],
      [$T('Ça marche sur quels marchés ?', "Which markets does it cover?"), $T('Sur tous : choisis un pays ou une langue, tu vois les apps, les formats et les créateurs qui y explosent en ce moment.', "All of them. Pick a country or a language and see the apps, formats and creators blowing up there right now.")]
    ];
    const mk = (title, links) => ({ title, links: links.map((l) => ({ t: l[0], href: l[1] })) });
    return {
      // « Passer Pro » (19/11) : l’écran de paiement de l’app, formule choisie ici (connexion demandée d’abord).
      payHref: annual ? '/app/payer/annuel' : '/app/payer/mensuel',
      bfOn: bfLeft > 0, bfOff: bfLeft === 0, bfTime,
      // Après le 30/11 minuit (audit Q1, décision du 20/11) : l’annuel au prix du mensuel, facturé 12 mois (359,88 € ; 239,88 € au bras « 19 »).
      pMois, pVis,
      annualPrice: bfLeft > 0 ? $T('14,99 €', "$14.99") : pMoisAn, annualBilled: bfLeft > 0 ? $T('Facturé 179,88 € par an', "Billed $179.88 a year") : $T('Facturé {p} par an', "Billed {p} a year", { p: pAn }),
      bfGo: (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ bill: 'y' }); const el = typeof document !== 'undefined' && document.getElementById('bf-prix'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
      bfPill: $T('−{n} %', "{n}% off", { n: bfLeft > 0 ? 50 : 40 }), pillOn: bfLeft > 0 || m40, bfBadge: bfLeft > 0 ? 'linear-gradient(180deg, #FFA266, #FF6A2B)' : '#0B6FE0',
      thumbL: annual ? '50%' : '5px',
      isM: !annual, isY: annual,
      inkM: annual ? '#3A3F47' : '#FFFFFF',
      inkY: annual ? '#FFFFFF' : '#3A3F47',
      toM: () => this.setState({ bill: 'm' }),
      toY: () => this.setState({ bill: 'y' }),
      oM: annual ? 0 : 1, trM: annual ? 'translateY(-12px)' : 'translateY(0)',
      oY: annual ? 1 : 0, trY: annual ? 'translateY(0)' : 'translateY(12px)',
      groups,
      nums: [
        { v: $T('+{n}', "{n}+", { n: fmt(1000 * k) }), l: $T('apps suivies', "apps tracked"), line: '0', pl: '0px' },
        { v: $T('+{n}', "{n}+", { n: fmt(100000 * k) }), l: $T('comptes suivis', "accounts tracked"), line: '1px solid #E2E4E9', pl: '14px' },
        { v: $T('Tous', "All"), l: $T('les marchés', "markets"), line: '1px solid #E2E4E9', pl: '14px' }
      ],
      qs: faq.map((f, i) => {
        const o = openQ === i;
        return {
          q: f[0], a: f[1], open: o,
          rows: o ? '1fr' : '0fr',
          rot: o ? 'rotate(45deg)' : 'rotate(0deg)',
          iconBg: o ? '#0B6FE0' : '#E9EBEF',
          iconInk: o ? '#FFFFFF' : '#111216',
          toggle: () => this.setState({ q: o ? -1 : i })
        };
      }),
      menuOpen,
      openMenu: () => this.setState({ menu: true }),
      closeMenu: () => this.setState({ menu: false }),
      mnav: [
        { t: $T('Apps qui explosent', "Apps blowing up"), sub: $T('En ce moment, sur n’importe quel marché', "Right now, in any market"), href: '/#produit', d: ic.apps },
        { t: $T('Formats qui explosent', "Formats blowing up"), sub: $T('Les hooks, les sons et les formats', "The hooks, sounds and formats"), href: '/#exemple', d: ic.videos },
        { t: $T('Créateurs', "Creators"), sub: $T('Les comptes derrière chaque app', "The accounts behind every app"), href: '/#produit', d: ic.createurs },
        { t: $T('Tarifs', "Pricing"), sub: $T('Un seul plan, tout inclus', "One plan, everything included"), href: $p('/tarifs'), d: ic.tarifs },
        { t: 'FAQ', sub: $T('Les questions fréquentes', "Frequently asked questions"), href: '/#faq', d: ic.faq }
      ],
      cols: [
        mk($T('Produit', "Product"), [[$T('Comment ça marche', "How it works"), '/#produit'], [$T('Exemple', "Example"), '/#exemple'], [$T('Tarifs', "Pricing"), $p('/tarifs')], ['FAQ', '/#faq']]),
        mk($T('Fonctionnalités', "Features"), [[$T('Apps qui explosent', "Apps blowing up"), '/#produit'], [$T('Formats qui explosent', "Formats blowing up"), '/#exemple'], [$T('Créateurs', "Creators"), '/#produit'], [$T('Tous les marchés', "Every market"), '/#produit']])
      ]
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "style": "position: relative; display: flex; flex-direction: column; min-height: 100vh; background: linear-gradient(180deg, #B9DCFF 0px, #DCEDFF 340px, #EEF4FB 700px, #F5F6F8 1000px, #F3F3F5 1300px); font-family: Inter, system-ui, sans-serif; color: #111216; font-size: 16px; line-height: 1.5; overflow-x: clip;" },
        $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 0; right: 0; top: 0; height: 900px; overflow: hidden; pointer-events: none;" },
          $h("div", { "style": "position: absolute; left: -30%; top: 80px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,0.85), transparent); animation: tfm-driftA 16s ease-in-out infinite;" }),
          $h("div", { "style": "position: absolute; right: -35%; top: 0; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(closest-side, rgba(76,154,255,0.30), transparent); animation: tfm-driftB 14s ease-in-out infinite;" })
        ),
        $h("div", { "style": "position: relative; display: flex; flex-direction: column;" },
          $h("header", { "style": "position: sticky; top: 0; z-index: 50; padding: 10px 12px 0;" },
            ($v.bfOn) ? [
              $h("a", { "href": "#bf-prix", "class": "bfb", "onClick": $v.bfGo, "aria-label": $T("Black Friday : jusqu’à −50 % sur l’abonnement annuel, fin dans {0}", "Black Friday: up to 50% off the yearly plan, ends in {0}", [$t($v.bfTime)]), "style": "display: flex; align-items: center; justify-content: center; gap: 8px; margin: -10px -12px 8px; height: 38px; padding: 0 12px; background: #0B0E14; border-bottom: 1px solid rgba(255,255,255,0.07); color: #C9CED8; font-size: 13px; font-weight: 500; text-decoration: none; white-space: nowrap; overflow: hidden;" },
                $h("svg", { "width": "14", "height": "16", "viewBox": "0 0 20 23", "aria-hidden": "true", "style": "flex-shrink: 0; filter: drop-shadow(0 0 6px rgba(255,122,61,0.55));" },
                  $h("defs", null,
                    $h("linearGradient", { "id": "bfFlame", "x1": "0", "y1": "0", "x2": "0", "y2": "1" },
                      $h("stop", { "offset": "0", "stop-color": "#FFD08A" }),
                      $h("stop", { "offset": "0.5", "stop-color": "#FF8A4C" }),
                      $h("stop", { "offset": "1", "stop-color": "#FF4F1F" })
                    )
                  ),
                  $h("path", { "d": "M11.2 0.8c.5 3.2-1.3 5.1-3 6.9C6.3 9.7 4 11.9 4 15.4 4 19.4 6.9 22.2 10.3 22.2s6.3-2.8 6.3-6.7c0-2.5-1.1-4.3-2.4-5.8-.3 1.6-1.1 2.9-2.4 3.4.5-4.5-.7-8.7-3.2-12.3z", "fill": "url(#bfFlame)" }),
                  $h("path", { "d": "M10.3 22.2c-2 0-3.5-1.5-3.5-3.6 0-2 1.3-3.2 2.6-4.5.3 1.3 1.1 2 2.1 2.3-.1-1.1.3-2.4.9-3.2 1.4 1.4 2.4 3 2.4 5 0 2.4-1.8 4-4.5 4z", "fill": "#FFE7B3", "opacity": "0.9" })
                ),
                $h("span", { "style": "color: #FFFFFF; font-weight: 700;" },
                  $T("Black Friday", "Black Friday")
                ),
                $h("span", { "aria-hidden": "true", "style": "color: #3A4150;" },
                  "•"
                ),
                $h("span", { "style": "color: #C9CED8;" },
                  ($v.bfOn) ? [
                    $h("span", { "style": "color: #FF8A4C; font-weight: 700;" },
                      $T("−50 %", "50%")
                    )
                  ] : null,
                  " ", $T("sur l’annuel", "off yearly")
                ),
                $h("span", { "aria-hidden": "true", "style": "color: #3A4150;" },
                  "•"
                ),
                $h("span", { "style": "color: #E6E9EF; font-variant-numeric: tabular-nums;" },
                  $t($v.bfTime)
                ),
                $h("span", { "class": "bfc", "style": "color: #FFFFFF; font-weight: 700;" },
                  "→"
                )
              )
            ] : null,
            $h("div", { "style": "display: flex; align-items: center; gap: 2px; height: 56px; padding: 0 6px 0 14px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,0.64); border: 1px solid rgba(255,255,255,0.92); backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%); box-shadow: 0 8px 24px rgba(16,24,40,0.10), inset 0 1px 0 #FFFFFF;" },
              $h("a", { "href": $p("/"), "aria-label": $T("Kopycat, accueil", "Kopycat home"), "style": "display: inline-flex; align-items: center; gap: 8px; margin-right: auto; text-decoration: none; color: #0E0F12;" },
                $h("svg", { "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                  $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#0B6FE0" }),
                  $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                  $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#0E0F12" }),
                  $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#0E0F12" }),
                  $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#0E0F12" }),
                  $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#0E0F12" })
                ),
                $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.03em;" },
                  $T("kopycat", "kopycat")
                )
              ),
              $h("a", { "href": $p("/connexion"), "class": "tap", "style": "display: inline-flex; align-items: center; height: 44px; padding: 0 12px; border-radius: 999px; color: #0E0F12; text-decoration: none; font-size: 15px; font-weight: 600; white-space: nowrap;" },
                $T("Se connecter", "Log in")
              ),
              $h("button", { "type": "button", "class": "tap", "onClick": $v.openMenu, "aria-label": $T("Ouvrir le menu", "Open menu"), "aria-expanded": $v.menuOpen, "style": "width: 44px; height: 44px; flex-shrink: 0; border: 0; border-radius: 50%; background: #0E0F12; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 6px 14px rgba(14,15,18,0.22);" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 18 18", "aria-hidden": "true" },
                  $h("path", { "d": "M3 6.5h12M3 11.5h12", "stroke": "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round" })
                )
              )
            )
          ),
          $h("section", { "style": "padding: 32px 20px 28px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px;" },
            ($v.bfOn) ? [
              $h("div", { "role": "timer", "aria-label": $T("Black Friday : −50 % sur l’abonnement annuel, fin dans {0}", "Black Friday: 50% off the yearly plan, ends in {0}", [$t($v.bfTime)]), "style": "display: flex; flex-direction: column; align-items: center; animation: tfm-blurIn 0.8s ease-out both;" },
                $h("span", { "aria-hidden": "true", "style": "position: relative; z-index: 1; margin-bottom: -1px; padding: 8px 18px 7px; border-radius: 12px 12px 0 0; background: #0B0E14; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 500; letter-spacing: 0.1em; color: #FF8A4C;" },
                  $T("BLACK FRIDAY", "BLACK FRIDAY")
                ),
                $h("div", { "aria-hidden": "true", "style": "padding: 12px 18px 11px; border-radius: 16px; background-color: #07090D; background-image: radial-gradient(rgba(255,255,255,0.055) 1px, transparent 1.5px); background-size: 7px 7px; box-shadow: 0 0 0 5px #0B0E14, 0 24px 60px rgba(11,14,20,0.35), inset 0 0 30px rgba(0,0,0,0.7); display: flex; flex-direction: column; align-items: center; gap: 4px;" },
                  $h("span", { "style": "font-family: 'Doto', 'JetBrains Mono', monospace; font-weight: 800; font-size: 34px; line-height: 1; letter-spacing: 0.02em; color: #FF9C57; text-shadow: 0 0 14px rgba(255,122,61,0.6);" },
                    $T("-50% ANNUEL", "50% OFF YEARLY")
                  ),
                  $h("span", { "style": "font-family: 'Doto', 'JetBrains Mono', monospace; font-weight: 800; font-size: 34px; line-height: 1; letter-spacing: 0.02em; color: #E9ECF2; text-shadow: 0 0 12px rgba(255,255,255,0.28); font-variant-numeric: tabular-nums;" },
                    $t($v.bfTime)
                  )
                )
              )
            ] : null,
            ($v.bfOff) ? [
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #3A3F47; animation: tfm-blurIn 0.8s ease-out both;" },
                $h("span", { "style": "color: #0B6FE0;" },
                  "["
                ),
                " ", $T("TARIFS", "PRICING"), " ",
                $h("span", { "style": "color: #0B6FE0;" },
                  "]"
                )
              )
            ] : null,
            $h("h1", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(36px, 11vw, 46px); line-height: 1.04; letter-spacing: -0.05em; animation: tfm-blurIn 1s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: 0.1s;" },
              $T("Un seul plan.", "One plan."), " ",
              $h("span", { "style": "color: #0B6FE0;" },
                $T("Tout Kopycat.", "All of Kopycat.")
              )
            ),
            $h("p", { "style": "margin: 0; font-size: 16px; line-height: 1.55; color: #3A3F47; animation: tfm-blurIn 0.9s ease-out both; animation-delay: 0.25s;" },
              $T("Les apps et les formats qui explosent en ce moment sur TikTok et Instagram, sur n'importe quel marché, et les créateurs derrière.", "The apps and formats blowing up right now on TikTok and Instagram, in any market, and the creators behind them.")
            ),
            $h("div", { "role": "group", "aria-label": $T("Facturation", "Billing"), "style": "position: relative; width: 100%; margin-top: 6px; display: flex; padding: 5px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,0.6); border: 1px solid rgba(255,255,255,0.95); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: 0 8px 24px rgba(16,24,40,0.08); animation: tfm-blurIn 0.9s ease-out both; animation-delay: 0.4s;" },
              $h("span", { "aria-hidden": "true", "style": `position: absolute; top: 5px; bottom: 5px; left: ${$t($v.thumbL)}; width: calc(50% - 5px); border-radius: 999px; background: #0E0F12; box-shadow: 0 6px 16px rgba(14,15,18,0.25); transition: left 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);` }),
              $h("button", { "type": "button", "aria-pressed": $v.isM, "onClick": $v.toM, "style": `position: relative; flex: 1 1 0; height: 46px; border: 0; background: transparent; color: ${$t($v.inkM)}; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; transition: color 0.3s ease;` },
                $T("Mensuel", "Monthly")
              ),
              $h("button", { "type": "button", "aria-pressed": $v.isY, "onClick": $v.toY, "style": `position: relative; flex: 1 1 0; height: 46px; border: 0; background: transparent; color: ${$t($v.inkY)}; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: color 0.3s ease;` },
                $T("Annuel", "Yearly"),
                ($v.pillOn) ? [
                  $h("span", { "style": `font-size: 11px; font-weight: 700; color: #FFFFFF; background: ${$t($v.bfBadge)}; border-radius: 999px; padding: 2px 7px;` },
                    $t($v.bfPill)
                  )
                ] : null
              )
            )
          ),
          $h("section", { "id": "bf-prix", "aria-label": $T("Kopycat Pro", "Kopycat Pro"), "style": "padding: 0 16px;" },
            $h("div", { "style": "position: relative; border-radius: 28px; padding: 1.5px; overflow: hidden; box-shadow: 0 2px 4px rgba(16,24,40,0.06), 0 40px 90px rgba(11,40,90,0.22); animation: tfm-riseIn 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: 0.5s;" },
              $h("span", { "aria-hidden": "true", "style": "position: absolute; left: 50%; top: 50%; width: 260%; aspect-ratio: 1 / 1; background: conic-gradient(from 0deg, rgba(11,111,224,0.18) 0deg, rgba(11,111,224,0.18) 230deg, #4C9AFF 300deg, #FFFFFF 335deg, rgba(11,111,224,0.18) 360deg); animation: tfm-spinC 6s linear infinite;" }),
              $h("div", { "style": "position: relative; border-radius: 26.5px; overflow: hidden; background: #FFFFFF;" },
                $h("div", { "class": "dk", "style": "position: relative; overflow: hidden; padding: 28px 22px 24px; background: linear-gradient(180deg, #0E1730 0%, #090D17 100%); color: #FFFFFF; display: flex; flex-direction: column; gap: 22px;" },
                  $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 100%; top: 100%; width: 560px; height: 560px; border-radius: 50%; background: conic-gradient(from 0deg, transparent 0deg, transparent 290deg, rgba(76,154,255,0.05) 300deg, rgba(76,154,255,0.30) 360deg); animation: tfm-spinC 9s linear infinite; pointer-events: none;" }),
                  $h("div", { "style": "position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px;" },
                    $h("span", { "style": "display: inline-flex; align-items: center; gap: 9px;" },
                      $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                        $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#4C9AFF" }),
                        $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                        $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF" })
                      ),
                      $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-size: 20px; font-weight: 700; letter-spacing: -0.03em;" },
                        $T("Kopycat Pro", "Kopycat Pro")
                      )
                    ),
                    $h("span", { "style": "font-size: 11px; font-weight: 700; color: #FFFFFF; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); border-radius: 999px; padding: 4px 10px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.35);" },
                      $T("Tout inclus", "Everything included")
                    )
                  ),
                  $h("div", { "style": "position: relative; height: 128px;" },
                    $h("div", { "style": `position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding-top: 32px; box-sizing: border-box; opacity: ${$t($v.oM)}; transform: ${$t($v.trM)}; transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                      $h("span", { "style": "display: flex; align-items: baseline; gap: 8px;" },
                        $h("span", { "style": `font-family: 'Inter Tight', sans-serif; font-size: 64px; font-weight: 700; letter-spacing: -0.06em; line-height: 0.95; visibility: ${$t($v.pVis)};` },
                          $t($v.pMois)
                        ),
                        $h("span", { "style": "font-size: 16px; color: #9AA3B2;" },
                          $T("/ mois", "/ month")
                        )
                      ),
                      $h("span", { "style": "font-size: 14px; color: #9AA3B2;" },
                        $T("Facturé chaque mois.", "Billed monthly.")
                      )
                    ),
                    $h("div", { "style": `position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; opacity: ${$t($v.oY)}; transform: ${$t($v.trY)}; transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                      $h("span", { "style": "display: flex; align-items: center; gap: 8px;" },
                        ($v.bfOn) ? [
                          $h("span", { "style": "font-size: 17px; font-weight: 600; color: #6B7385; text-decoration: line-through; text-decoration-color: rgba(255,138,76,0.9); text-decoration-thickness: 2px;" },
                            $t($v.pMois)
                          )
                        ] : null,
                        ($v.bfOn) ? [
                          $h("span", { "style": "font-size: 12px; font-weight: 700; color: #FF9C57; background: rgba(255,122,61,0.14); box-shadow: inset 0 0 0 1px rgba(255,122,61,0.32); border-radius: 8px; padding: 3px 8px;" },
                            $T("Économise 50 %", "Save 50%")
                          )
                        ] : null
                      ),
                      $h("span", { "style": "display: flex; align-items: baseline; gap: 8px; white-space: nowrap;" },
                        $h("span", { "style": `font-family: 'Inter Tight', sans-serif; font-size: 64px; font-weight: 700; letter-spacing: -0.06em; line-height: 0.95; visibility: ${$t($v.pVis)};` },
                          $t($v.annualPrice)
                        ),
                        $h("span", { "style": "font-size: 16px; color: #9AA3B2;" },
                          $T("/ mois", "/ month")
                        )
                      ),
                      $h("span", { "style": `font-size: 14px; color: #9AA3B2; visibility: ${$t($v.pVis)};` },
                        $t($v.annualBilled), "."
                      )
                    )
                  ),
                  $h("a", { "href": $p($u($v.payHref)), "class": "tap", "style": "position: relative; display: flex; align-self: center; width: -webkit-fit-content; width: fit-content; margin-left: auto; margin-right: auto; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                    $T("Passer Pro", "Go Pro"),
                    $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  ),
                  $h("div", { "style": "position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 16px; font-size: 13px; color: #C9CED6;" },
                    $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px;" },
                      $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Annulable en un clic", "Cancel in one click")
                    ),
                    $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px;" },
                      $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Sans engagement", "No commitment")
                    ),
                    $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px;" },
                      $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      ),
                      $T("Paiement sécurisé", "Secure checkout")
                    )
                  )
                ),
                $h("div", { "style": "padding: 22px 22px 10px; display: flex; flex-direction: column;" },
                  $h("span", { "style": "font-size: 15px; font-weight: 600;" },
                    $T("Tout ce que tu débloques", "Everything you unlock")
                  ),
                  ($l($v.groups)).map((g) => [
                    $h("div", { "style": `padding: 16px 0; border-top: ${$t(g?.line)}; display: flex; flex-direction: column; gap: 4px;` },
                      $h("span", { "style": "display: flex; align-items: baseline; gap: 8px; padding-bottom: 4px;" },
                        $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #0B6FE0;" },
                          $t(g?.n)
                        ),
                        $h("span", { "style": "font-size: 14px; font-weight: 700;" },
                          $t(g?.title)
                        ),
                        $h("span", { "style": "font-size: 13px; color: #5F656E;" },
                          $t(g?.sub)
                        )
                      ),
                      ($l(g?.items)).map((f) => [
                        $h("div", { "style": "display: flex; align-items: center; gap: 12px; min-height: 44px;" },
                          $h("span", { "style": "width: 32px; height: 32px; border-radius: 10px; background: #EEF4FF; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;" },
                            $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": f?.d, "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          ),
                          $h("span", { "style": "font-size: 15px; font-weight: 500; line-height: 1.35;" },
                            $t(f?.t)
                          )
                        )
                      ])
                    )
                  ])
                )
              )
            )
          ),
          $h("section", { "aria-label": $T("Le Radar en chiffres", "The Radar by the numbers"), "style": "padding: 40px 20px 0;" },
            $h("div", { "style": "display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid #E2E4E9; border-bottom: 1px solid #E2E4E9;" },
              ($l($v.nums)).map((n) => [
                $h("div", { "style": `padding: 18px 0 18px ${$t(n?.pl)}; border-left: ${$t(n?.line)}; display: flex; flex-direction: column; gap: 4px;` },
                  $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-size: clamp(17px, 5.6vw, 24px); font-weight: 700; letter-spacing: -0.04em; line-height: 1; white-space: nowrap;" },
                    $t(n?.v)
                  ),
                  $h("span", { "style": "font-size: 12px; line-height: 1.35; color: #5F656E;" },
                    $t(n?.l)
                  )
                )
              ])
            )
          ),
          $h("section", { "aria-labelledby": "qt", "style": "padding: 64px 20px 72px; display: flex; flex-direction: column; gap: 14px;" },
            $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #5F656E;" },
              $h("span", { "style": "color: #0B6FE0;" },
                "["
              ),
              " ", $T("QUESTIONS", "QUESTIONS"), " ",
              $h("span", { "style": "color: #0B6FE0;" },
                "]"
              )
            ),
            $h("h2", { "id": "qt", "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 32px; letter-spacing: -0.045em; line-height: 1.05;" },
              $T("Avant de passer Pro.", "Before you go Pro.")
            ),
            $h("div", { "style": "margin-top: 6px; border-top: 1px dashed #D3D7DE;" },
              ($l($v.qs)).map((f) => [
                $h("div", { "style": "border-bottom: 1px dashed #D3D7DE;" },
                  $h("button", { "type": "button", "onClick": f?.toggle, "aria-expanded": f?.open, "style": "width: 100%; min-height: 64px; background: transparent; border: 0; padding: 16px 0; box-sizing: border-box; display: flex; align-items: center; gap: 14px; font: inherit; color: #111216; text-align: left; cursor: pointer;" },
                    $h("span", { "style": "flex: 1 1 auto; font-size: 17px; font-weight: 500; line-height: 1.35;" },
                      $t(f?.q)
                    ),
                    $h("span", { "aria-hidden": "true", "style": `width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: ${$t(f?.iconBg)}; transition: background 0.3s ease;` },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 14 14", "style": `transform: ${$t(f?.rot)}; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                        $h("path", { "d": "M7 2v10M2 7h10", "stroke": f?.iconInk, "stroke-width": "1.8", "stroke-linecap": "round" })
                      )
                    )
                  ),
                  $h("div", { "style": `display: grid; grid-template-rows: ${$t(f?.rows)}; transition: grid-template-rows 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                    $h("div", { "style": "overflow: hidden;" },
                      $h("p", { "style": "margin: 0; padding: 0 0 20px; font-size: 15px; line-height: 1.6; color: #4A4F57;" },
                        $t(f?.a)
                      )
                    )
                  )
                )
              ])
            )
          )
        ),
        $h("footer", { "class": "dk", "style": "position: relative; overflow: hidden; flex: 1 0 auto; display: flex; flex-direction: column; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF;" },
          $h("div", { "style": "flex: 1 0 auto; padding: 48px 20px 24px; display: flex; flex-direction: column; gap: 36px;" },
            $h("div", { "style": "display: flex; flex-direction: column; gap: 12px;" },
              $h("a", { "href": $p("/"), "style": "display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #FFFFFF;" },
                $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                  $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#4C9AFF" }),
                  $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                  $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF" }),
                  $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF" }),
                  $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF" }),
                  $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF" })
                ),
                $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-weight: 800; font-size: 22px; letter-spacing: -0.03em; color: #FFFFFF;" },
                  $T("kopycat", "kopycat")
                )
              ),
              $h("p", { "style": "margin: 0; font-size: 15px; line-height: 1.55; color: #9AA3B2;" },
                $T("Les apps et les formats qui explosent sur TikTok et Instagram, et les créateurs derrière.", "The apps and formats blowing up on TikTok and Instagram, and the creators behind them.")
              )
            ),
            $h("nav", { "aria-label": $T("Pied de page", "Footer"), "style": "display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 16px;" },
              ($l($v.cols)).map((c) => [
                $h("div", { "style": "display: flex; flex-direction: column; gap: 2px;" },
                  $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #8A93A3; padding-bottom: 6px;" },
                    $t(c?.title)
                  ),
                  ($l(c?.links)).map((l) => [
                    $h("a", { "href": $p($u(l?.href)), "style": "font-size: 15px; text-decoration: none; min-height: 40px; display: flex; align-items: center;" },
                      $t(l?.t)
                    )
                  ])
                )
              ])
            ),
            $h("div", { "style": "display: flex; flex-wrap: wrap; gap: 4px 20px; font-size: 14px;" },
              $h("a", { "href": $p("/cgv"), "style": "text-decoration: none; min-height: 40px; display: inline-flex; align-items: center;" },
                $T("CGV", "Terms")
              ),
              $h("a", { "href": $p("/confidentialite"), "style": "text-decoration: none; min-height: 40px; display: inline-flex; align-items: center;" },
                $T("Confidentialité", "Privacy")
              ),
              $h("a", { "href": $p("/mentions-legales"), "style": "text-decoration: none; min-height: 40px; display: inline-flex; align-items: center;" },
                $T("Mentions légales", "Legal notice")
              ),
              $h("a", { "href": $p("/mentions-legales#contact"), "style": "text-decoration: none; min-height: 40px; display: inline-flex; align-items: center;" },
                $T("Contact", "Contact")
              )
            ),
            ($v.lg?.on) ? [
              $h("div", { "style": "display: flex;" },
                $h("span", { "style": "position: relative; display: inline-flex;", "onKeyDown": $v.lg?.key },
                  ($v.lg?.open) ? [
                    $h("span", { "aria-hidden": "true", "onClick": $v.lg?.close, "style": "position: fixed; inset: 0; z-index: 4;" })
                  ] : null,
                  $h("button", { "type": "button", "ref": $v.lg?.setBtn, "aria-haspopup": "menu", "aria-expanded": $v.lg?.expanded, "aria-label": $T("Langue : {0}", "Language: {0}", [$t($v.lg?.label)]), "onClick": $v.lg?.toggle, "style": `position: relative; z-index: 5; appearance: none; margin: 0; display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px 0 10px; box-sizing: border-box; border-radius: 999px; border: 0; font: inherit; font-size: 15px; font-weight: 500; white-space: nowrap; cursor: pointer; ${$t($v.lg?.btnStyle)}` },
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
                    $h("div", { "role": "menu", "aria-label": $T("Langue", "Language"), "style": "position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 6; width: 208px; box-sizing: border-box; padding: 6px; border-radius: 14px; background: #121722; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10), 0 24px 60px rgba(0,0,0,0.55); display: flex; flex-direction: column; gap: 2px;" },
                      $h("button", { "type": "button", "role": "menuitemradio", "aria-checked": $v.lg?.frOn, "lang": "fr", "onClick": $v.lg?.pickFr, "style": `appearance: none; border: 0; margin: 0; width: 100%; height: 48px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; cursor: pointer; text-align: left; ${$t($v.lg?.frStyle)}` },
                        $T("Français", "Français"),
                        ($v.lg?.isFr) ? [
                          $h("span", { "style": "display: flex; color: #4C9AFF;" },
                            $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null
                      ),
                      $h("button", { "type": "button", "role": "menuitemradio", "aria-checked": $v.lg?.enOn, "lang": "en", "onClick": $v.lg?.pickEn, "style": `appearance: none; border: 0; margin: 0; width: 100%; height: 48px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; cursor: pointer; text-align: left; ${$t($v.lg?.enStyle)}` },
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
            $h("div", { "style": "margin-top: auto; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 18px; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; color: #8A93A3;" },
              $h("span", null,
                $T("© 2026 Kopycat", "© 2026 Kopycat")
              ),
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; letter-spacing: 0.02em;" },
                $T("Spot it. Copy it. Launch it.", "Spot it. Copy it. Launch it.")
              )
            )
          )
        ),
        ($v.menuOpen) ? [
          $h("div", { "style": "position: fixed; inset: 0; z-index: 80; background: rgba(5,7,12,0.42); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);" },
            $h("div", { "role": "dialog", "aria-modal": "true", "aria-label": $T("Menu", "Menu"), "style": "margin: 10px 12px 0; border-radius: 28px; background: rgba(255,255,255,0.97); box-shadow: 0 30px 70px rgba(16,24,40,0.28); padding: 6px 6px 16px; animation: tfm-sheetDown 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;" },
              $h("div", { "style": "display: flex; align-items: center; height: 56px; padding: 0 0 0 14px;" },
                $h("span", { "style": "display: inline-flex; align-items: center; gap: 8px; margin-right: auto;" },
                  $h("svg", { "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                    $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#0B6FE0" }),
                    $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                    $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#0E0F12" }),
                    $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#0E0F12" }),
                    $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#0E0F12" }),
                    $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#0E0F12" })
                  ),
                  $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.03em; color: #0E0F12;" },
                    $T("kopycat", "kopycat")
                  )
                ),
                $h("button", { "type": "button", "class": "tap", "onClick": $v.closeMenu, "aria-label": $T("Fermer le menu", "Close menu"), "style": "width: 44px; height: 44px; border: 0; border-radius: 50%; background: #F1F3F6; display: inline-flex; align-items: center; justify-content: center; cursor: pointer;" },
                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 14 14", "aria-hidden": "true" },
                    $h("path", { "d": "M3 3l8 8M11 3l-8 8", "stroke": "#0E0F12", "stroke-width": "1.8", "stroke-linecap": "round" })
                  )
                )
              ),
              $h("nav", { "aria-label": $T("Menu", "Menu"), "style": "display: flex; flex-direction: column; padding: 4px 10px 0;" },
                ($l($v.mnav)).map((m) => [
                  $h("a", { "href": $p($u(m?.href)), "class": "tap", "onClick": $v.closeMenu, "style": "display: flex; align-items: center; gap: 14px; min-height: 60px; padding: 0 6px; border-bottom: 1px solid #EEF0F3; text-decoration: none; color: #0E0F12;" },
                    $h("span", { "style": "width: 36px; height: 36px; border-radius: 11px; background: #EAF2FF; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": m?.d, "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "style": "flex: 1 1 auto; display: flex; flex-direction: column;" },
                      $h("span", { "style": "font-size: 17px; font-weight: 600;" },
                        $t(m?.t)
                      ),
                      $h("span", { "style": "font-size: 13px; color: #5F656E;" },
                        $t(m?.sub)
                      )
                    ),
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 16 16", "aria-hidden": "true" },
                      $h("path", { "d": "M6 3.5L10.5 8 6 12.5", "fill": "none", "stroke": "#9AA0A8", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ])
              ),
              $h("div", { "style": "display: flex; flex-direction: column; gap: 8px; padding: 16px 10px 0;" },
                $h("a", { "href": $p("/inscription"), "class": "tap", "onClick": $v.closeMenu, "style": "display: flex; align-self: center; width: -webkit-fit-content; width: fit-content; margin-left: auto; margin-right: auto; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                  $T("Trouver mon app", "Find my app"),
                  $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("a", { "href": $p("/connexion"), "class": "tap", "onClick": $v.closeMenu, "style": "display: flex; align-self: center; align-items: center; justify-content: center; height: 52px; padding: 0 28px; border-radius: 999px; border: 1px solid #D3D7DE; color: #0E0F12; text-decoration: none; font-size: 16px; font-weight: 600;" },
                  $T("Se connecter", "Log in")
                )
              )
            )
          )
        ] : null
      )
    ];
  }
}
