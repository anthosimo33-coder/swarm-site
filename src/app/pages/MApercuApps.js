// Généré par scripts/dc2preact.py depuis design/app/MApercuApps.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $lang, $num } from '../../runtime.js';

export default class MApercuApps extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  renderVals() {
    // Le bras A revu (maquettes « ArmA-2 », 07/12/2026) : les idées ouvertes en grand, une carte fermée pour le reste,
    // la frise du paywall D et « Lancer mon idée ». Les apps et leurs chiffres sont ceux du paywall D (« Toutes les
    // niches », design/PlanMobile) ; leurs fiches sont les seules ouvertes sans abonnement (APERCU_SLUGS de
    // convex/radarModels.ts, vérifié par scripts/apercu.test.mjs).
    const p = this.props || {};
    const st = this.state || {};
    const d = p.data || { total: 516 };
    // Une fiche ne s'ouvre que si le serveur l'ouvre (apps:top, réécrit par la synchro de nuit) : sinon la carte ouvre
    // les formules, jamais « Cette fiche n'est plus dans le Radar » (scripts/check-data.mjs). Sur le canevas, toutes ouvertes.
    const openPlans = (e) => { if (e && e.preventDefault) e.preventDefault(); if (p.onPlans) p.onPlans(); };
    const en = this.lang === 'en';
    const NB = '\u202f';
    const APERCU = [
      { slug: 'wingaiapp', nom: 'Wing AI', logo: '/media/plan/pw-wing-ai.jpg', cover: '/media/plan/pw-wing-ai-v.jpg', pos: 'center 30%', vues: 67, argent: [170, 240] },
      { slug: 'knowunity', nom: 'Knowunity', logo: '/media/plan/pw-knowunity.jpg', cover: '/media/plan/pw-knowunity-v.jpg', pos: 'center 40%', vues: 57, argent: [300, 500] },
      { slug: 'hellotalk', nom: 'HelloTalk', logo: '/media/plan/pw-hellotalk.jpg', cover: '/media/plan/pw-hellotalk-v.jpg', pos: 'center 30%', vues: 51, argent: [130, 180] }
    ];
    const ouvertes = new Set(p.data ? (d.apps || []).map((x) => x && x.slug) : APERCU.map((a) => a.slug));
    const apps = APERCU.map((a) => {
      // Les vues : celles de la base (apps:top, réécrit chaque nuit), arrondies vers le bas comme sur le paywall D, pour
      // que la carte dise le même chiffre que la fiche qu'elle ouvre (08/12/2026 : 57 M écrits, 44,7 M en base) ; sur le
      // canevas, ou tant que le serveur ne les donne pas, celles du paywall D. L'argent reste celui des cartes.
      const live = p.data ? (d.apps || []).find((x) => x && x.slug === a.slug) : null;
      const vues = live && live.views30 >= 1e6 ? Math.floor(live.views30 / 1e6) : a.vues;
      const lo = a.argent[0], hi = a.argent[1];
      const argent = en ? '$' + lo + 'K–$' + hi + 'K' : lo + ' à ' + hi + NB + 'k€';
      return {
        nom: a.nom, logo: a.logo, cover: a.cover, pos: a.pos, href: ouvertes.has(a.slug) ? '/app/apps/' + a.slug : '#formules', go: ouvertes.has(a.slug) ? undefined : openPlans,
        aria: $T('{a} : {v} de vues par mois, soit {m} estimés', "{a}: {v} views a month, or an estimated {m}", { a: a.nom, v: vues + (en ? 'M' : NB + 'M'), m: argent }),
        vues: en ? vues + 'M' : vues + NB + 'M', argent: $T('{m} estimés', "{m} estimated", { m: argent })
      };
    });
    const u = p.user;
    const me = { initiale: (Array.from(String((u && (u.initiale || u.prenom || u.email)) || '?'))[0] || '?').toUpperCase() };
    const total = typeof d.total === 'number' ? d.total : 516;
    const more = Math.max(0, total - apps.length);
    const on = Math.min(apps.length, st.slide || 0);
    const dots = [0, 1, 2, 3].map((i) => ({ cls: 'mia-dot' + (i === on ? ' is-on' : '') }));
    // Accueil n’y est pas : sans abonnement, il mène à cet écran (src/app/main.js).
    const locked = [[$T('Formats', "Formats"), '/app/formats'], [$T('Créateurs', "Creators"), '/app/createurs'], [$T('Alertes', "Alerts"), '/app/alertes'], [$T('Dossiers', "Folders"), '/app/dossiers']].map((x) => ({ label: x[0], href: x[1] }));
    return {
      me, apps, dots, locked,
      lockLogos: ['/media/plan/pw-rizz-app.jpg', '/media/plan/pw-deengo.jpg', '/media/plan/pw-pixverse.jpg', '/media/plan/pw-praktika.jpg'],
      moreTxt: $T('{n} autres idées', "{n} more ideas", { n: this.num(String(more).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')) }),
      onRail: (e) => { const el = e && e.currentTarget; if (!el) return; const i = Math.round(el.scrollLeft / 310); if (i !== (st.slide || 0)) this.setState({ slide: i }); },
      openPlans,
      openGarantie: (e) => { if (e && e.preventDefault) e.preventDefault(); if (p.onPlans) p.onPlans('garantie'); }
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw mia" },
        $h("header", { "class": "mia-hdr" },
          $h("a", { "class": "sw-logo", "href": $p("/app/apps"), "aria-label": $T("Kopycat, apps", "Kopycat apps"), "style": "text-decoration: none;" },
            $h("svg", { "class": "sw-logo-mark on-dark", "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "width: 24px; height: 24px;" },
              $h("circle", { "class": "d-a", "cx": "5", "cy": "8", "r": "2.3" }),
              $h("circle", { "class": "d-a", "cx": "11", "cy": "5", "r": "2.3" }),
              $h("circle", { "class": "d-a", "cx": "17", "cy": "8", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "8", "cy": "14", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "14", "cy": "13", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "19", "cy": "17", "r": "2.3" }),
              $h("circle", { "class": "d-b", "cx": "11", "cy": "20", "r": "2.3" })
            ),
            $h("span", { "class": "sw-wordmark", "style": "font-size: 21px;" },
              $T("kopycat", "kopycat")
            )
          ),
          $h("a", { "href": $p("/app/compte"), "aria-label": $T("Mon compte", "My account"), "style": "width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; text-decoration: none;" },
            $h("span", { "class": "sw-avatar", "style": "width: 34px; height: 34px; font-size: 14px;" },
              $t($v.me?.initiale)
            )
          )
        ),
        $h("h1", { "class": "mia-h1" },
          $T("Tes idées à copier.", "Your ideas to copy.")
        ),
        $h("div", { "class": "mia-rail", "role": "list", "aria-label": $T("Tes idées à copier", "Your ideas to copy"), "onscroll": $v.onRail },
          ($l($v.apps)).map((a) => [
            $h("a", { "class": "mia-card", "role": "listitem", "href": $p($u(a?.href)), "onClick": a?.go, "aria-label": a?.aria },
              $h("span", { "class": "mia-img" },
                $h("img", { "src": $u(a?.cover), "alt": "", "style": `object-position: ${$t(a?.pos)}`, "loading": "lazy", "decoding": "async" })
              ),
              $h("span", { "class": "mia-txt" },
                $h("span", { "class": "mia-app" },
                  $h("img", { "src": $u(a?.logo), "alt": "", "loading": "lazy", "decoding": "async" }),
                  $h("span", null,
                    $t(a?.nom)
                  ),
                  $h("span", { "class": "mia-open", "aria-hidden": "true" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24" },
                      $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("span", { "class": "mia-num" },
                  $t(a?.vues)
                ),
                $h("span", { "class": "mia-sub" },
                  $T("de vues par mois, soit", "views a month, or")
                ),
                $h("span", { "class": "mia-money" },
                  $t(a?.argent)
                )
              )
            )
          ]),
          $h("button", { "type": "button", "class": "mia-lock", "role": "listitem", "onClick": $v.openPlans },
            $h("span", { "class": "mia-logos" },
              $h("span", null,
                ($l($v.lockLogos)).map((l) => [
                  $h("img", { "src": $u(l), "alt": "", "loading": "lazy", "decoding": "async" })
                ])
              ),
              $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#9AA3B2", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $h("span", { "class": "mia-more" },
              $t($v.moreTxt)
            ),
            $h("span", { "class": "mia-unlock" },
              $T("Tout débloquer", "Unlock everything")
            )
          )
        ),
        $h("div", { "class": "mia-dots", "aria-hidden": "true" },
          ($l($v.dots)).map((d) => [
            $h("span", { "class": d?.cls })
          ])
        ),
        $h("div", { "class": "mia-gap" }),
        $h("div", { "class": "mia-steps" },
          $h("div", { "class": "mia-step" },
            $h("span", { "class": "mia-line" }),
            $h("span", { "class": "mia-sdot" }),
            $h("span", { "class": "mia-body" },
              $h("span", { "class": "mia-lab" },
                $T("Aujourd’hui", "Today")
              ),
              $h("span", { "class": "mia-main" },
                $h("span", null,
                  $T("Tu montes ton site, à ton nom", "You build your site, under your name")
                )
              ),
              $h("span", { "class": "mia-desc" },
                $T("Avec le pas à pas, Stripe encaisse pour toi.", "With the step-by-step guide, Stripe collects for you.")
              )
            )
          ),
          $h("div", { "class": "mia-step" },
            $h("span", { "class": "mia-line" }),
            $h("span", { "class": "mia-sdot" }),
            $h("span", { "class": "mia-body" },
              $h("span", { "class": "mia-lab" },
                $T("Chaque jour", "Every day")
              ),
              $h("span", { "class": "mia-main" },
                $h("span", null,
                  $T("Tu postes 6 vidéos, sans visage", "You post 6 videos, no face")
                )
              ),
              $h("span", { "class": "mia-desc" },
                $T("10 min chacune, soit 1 h par jour.", "10 min each, so 1 hour a day.")
              )
            )
          ),
          $h("button", { "type": "button", "class": "mia-step", "onClick": $v.openGarantie, "aria-haspopup": "dialog" },
            $h("span", { "class": "mia-sdot" }),
            $h("span", { "class": "mia-body" },
              $h("span", { "class": "mia-lab" },
                $T("Jour 30", "Day 30")
              ),
              $h("span", { "class": "mia-main is-acc" },
                $h("span", null,
                  $T("Rien vendu ? Remboursé + 100 €", "Nothing sold? Refunded + $100")
                ),
                $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                  $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("span", { "class": "mia-desc" },
                $T("Si tu as posté 2 vidéos par jour.", "If you posted 2 videos a day.")
              )
            )
          )
        ),
        $h("div", { "class": "mia-gap2" }),
        $h("div", { "class": "mia-foot" },
          $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg sw-btn-block", "onClick": $v.openPlans },
            $T("Lancer mon idée", "Launch my idea"),
            $h("span", { "class": "sw-btn-tile" },
              $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            )
          )
        ),
        $h("nav", { "data-tabbar": "", "aria-label": $T("Navigation principale", "Main navigation"), "style": "position: fixed; left: 12px; right: 12px; bottom: max(12px, env(safe-area-inset-bottom)); z-index: 30; height: 64px; padding: 0 6px; box-sizing: border-box; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); align-items: center; border-radius: 32px; background: rgba(22,27,38,0.84); backdrop-filter: blur(20px) saturate(1.4); -webkit-backdrop-filter: blur(20px) saturate(1.4); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10), 0 20px 50px rgba(0,0,0,0.55);" },
          $h("a", { "href": $p("/app/apps"), "data-tab": "", "aria-current": "page", "style": "height: 52px; border-radius: 26px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-decoration: none; -webkit-tap-highlight-color: transparent; color: #FFFFFF; font-size: 10.5px; font-weight: 700;" },
            $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
            ),
            $T("Apps", "Apps")
          ),
          ($l($v.locked)).map((n) => [
            $h("a", { "href": $p($u(n?.href)), "aria-current": "false", "aria-label": $T("{0}, avec Kopycat Pro", "{0}, with Kopycat Pro", [$t(n?.label)]), "style": "min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-decoration: none; -webkit-tap-highlight-color: transparent; color: var(--ink-faint); font-size: 11px; font-weight: 500; opacity: 0.55;" },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
              ),
              $t(n?.label)
            )
          ])
        )
      )
    ];
  }
}
