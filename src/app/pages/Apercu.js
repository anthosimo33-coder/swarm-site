// Généré par scripts/dc2preact.py depuis design/app/ApercuA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $lang, $num } from '../../runtime.js';

export default class Apercu extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  renderVals() {
    // Le bras A revu sur ordinateur (maquettes « ArmAD-2 », 07/12/2026) : la même chose que MApercuApps — trois idées
    // ouvertes, une carte fermée, la frise et « Lancer mon idée » — en grille. Mêmes apps et mêmes chiffres que le
    // paywall D (« Toutes les niches ») ; leurs fiches sont les seules ouvertes sans abonnement (APERCU_SLUGS de
    // convex/radarModels.ts, vérifié par scripts/apercu.test.mjs).
    const p = this.props || {};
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
    const locked = [[$T('Formats', "Formats"), '/app/formats'], [$T('Créateurs', "Creators"), '/app/createurs'], [$T('Alertes', "Alerts"), '/app/alertes'], [$T('Dossiers', "Folders"), '/app/dossiers']].map((x) => ({ label: x[0], href: x[1] }));
    return {
      me, apps, locked,
      lockLogos: ['/media/plan/pw-rizz-app.jpg', '/media/plan/pw-deengo.jpg', '/media/plan/pw-pixverse.jpg', '/media/plan/pw-praktika.jpg'],
      moreTxt: $T('{n} autres idées', "{n} more ideas", { n: this.num(String(more).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')) }),
      openPlans,
      openGarantie: (e) => { if (e && e.preventDefault) e.preventDefault(); if (p.onPlans) p.onPlans('garantie'); }
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw dia" },
        $h("nav", { "class": "sw-sidebar", "aria-label": $T("Navigation principale", "Main navigation") },
          $h("a", { "class": "sw-side-logo", "href": $p("/app/apps"), "aria-label": $T("Kopycat, apps", "Kopycat apps") },
            $h("span", { "class": "sw-app-tile" },
              $h("svg", { "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" })
              )
            )
          ),
          $h("a", { "class": "sw-side-item", "href": $p("/app/apps"), "aria-current": "page" },
            $h("span", { "class": "sw-side-ico" },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $T("Apps", "Apps")
          ),
          ($l($v.locked)).map((n) => [
            $h("a", { "class": "sw-side-item apr-lock", "href": $p($u(n?.href)), "aria-current": "false", "aria-label": $T("{0}, avec Kopycat Pro", "{0}, with Kopycat Pro", [$t(n?.label)]) },
              $h("span", { "class": "sw-side-ico" },
                $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $t(n?.label)
            )
          ]),
          $h("div", { "class": "sw-side-foot" },
            $h("a", { "class": "sw-avatar", "href": $p("/app/compte"), "aria-label": $T("Mon compte", "My account"), "style": "text-decoration: none;" },
              $t($v.me?.initiale)
            )
          )
        ),
        $h("main", { "class": "dia-main" },
          $h("h1", { "class": "dia-h1" },
            $T("Tes idées à copier.", "Your ideas to copy.")
          ),
          $h("div", { "class": "dia-grid", "role": "list", "aria-label": $T("Tes idées à copier", "Your ideas to copy") },
            ($l($v.apps)).map((a) => [
              $h("a", { "class": "dia-card", "role": "listitem", "href": $p($u(a?.href)), "onClick": a?.go, "aria-label": a?.aria },
                $h("img", { "src": $u(a?.cover), "alt": "", "style": `object-position: ${$t(a?.pos)}`, "loading": "lazy", "decoding": "async" }),
                $h("span", { "class": "dia-sh" }),
                $h("span", { "class": "dia-t" },
                  $h("span", { "class": "dia-app" },
                    $h("img", { "src": $u(a?.logo), "alt": "", "loading": "lazy", "decoding": "async" }),
                    $h("span", null,
                      $t(a?.nom)
                    ),
                    $h("span", { "class": "dia-open", "aria-hidden": "true" },
                      $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24" },
                        $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  ),
                  $h("span", { "class": "dia-num" },
                    $t(a?.vues)
                  ),
                  $h("span", { "class": "dia-sub" },
                    $T("de vues par mois, soit", "views a month, or")
                  ),
                  $h("span", { "class": "dia-money" },
                    $t(a?.argent)
                  )
                ),
                $h("span", { "class": "dia-ring" })
              )
            ]),
            $h("button", { "type": "button", "class": "dia-lock", "role": "listitem", "onClick": $v.openPlans },
              $h("span", { "class": "dia-logos" },
                $h("span", null,
                  ($l($v.lockLogos)).map((l) => [
                    $h("img", { "src": $u(l), "alt": "", "loading": "lazy", "decoding": "async" })
                  ])
                ),
                $h("svg", { "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#9AA3B2", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("span", { "class": "dia-more" },
                $t($v.moreTxt)
              ),
              $h("span", { "class": "dia-unlock" },
                $T("Tout débloquer", "Unlock everything")
              ),
              $h("span", { "class": "dia-ring" })
            )
          ),
          $h("div", { "class": "dia-frise" },
            $h("div", { "class": "dia-st" },
              $h("span", { "class": "dia-dot" }),
              $h("span", { "class": "dia-ln" }),
              $h("span", { "class": "dia-lab" },
                $T("Aujourd’hui", "Today")
              ),
              $h("span", { "class": "dia-mainl" },
                $h("span", null,
                  $T("Tu montes ton site, à ton nom", "You build your site, under your name")
                )
              ),
              $h("span", { "class": "dia-desc" },
                $T("Avec le pas à pas, Stripe encaisse pour toi.", "With the step-by-step guide, Stripe collects for you.")
              )
            ),
            $h("div", { "class": "dia-st" },
              $h("span", { "class": "dia-dot" }),
              $h("span", { "class": "dia-ln" }),
              $h("span", { "class": "dia-lab" },
                $T("Chaque jour", "Every day")
              ),
              $h("span", { "class": "dia-mainl" },
                $h("span", null,
                  $T("Tu postes 6 vidéos, sans visage", "You post 6 videos, no face")
                )
              ),
              $h("span", { "class": "dia-desc" },
                $T("10 min chacune, soit 1 h par jour.", "10 min each, so 1 hour a day.")
              )
            ),
            $h("button", { "type": "button", "class": "dia-st", "onClick": $v.openGarantie, "aria-haspopup": "dialog" },
              $h("span", { "class": "dia-dot" }),
              $h("span", { "class": "dia-lab" },
                $T("Jour 30", "Day 30")
              ),
              $h("span", { "class": "dia-mainl is-acc" },
                $h("span", null,
                  $T("Rien vendu ? Remboursé + 100 €", "Nothing sold? Refunded + $100")
                ),
                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                  $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("span", { "class": "dia-desc" },
                $T("Si tu as posté 2 vidéos par jour.", "If you posted 2 videos a day.")
              )
            ),
            $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg dia-cta", "onClick": $v.openPlans },
              $T("Lancer mon idée", "Launch my idea"),
              $h("span", { "class": "sw-btn-tile" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            )
          )
        )
      )
    ];
  }
}
