// Généré par scripts/dc2preact.py depuis design/app/FicheApercuA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $lang } from '../../runtime.js';

export default class FicheApercu extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
  lang = $lang(); // la langue de la page (src/i18n.js)
  renderVals() {
    // La fiche d'une app sans abonnement sur ordinateur (maquettes « FicheApercuD », 08/12/2026) : la même chose que
    // MFicheApercu en deux colonnes — le chiffre à gauche avec « Lancer mon idée », ses vidéos et ce qui reste fermé à
    // droite. Le serveur n'envoie que ces chiffres (convex/boards.ts, ficheApercu). Sur le canevas : Knowunity, 08/12/2026.
    const p = this.props || {};
    const en = this.lang === 'en';
    const NB = ' ';
    const d = p.data || {
      slug: 'knowunity', name: 'Knowunity', icon: '/media/plan/pw-knowunity.jpg', niche: 'Études', views30: 44699955,
      standing: { rank: 1, of: 88, niche: 'Études' }, videoCount: 1486, formats: 8, accounts: 156, markets: 19,
      videos: [8000000, 2100000, 1500000, 1500000].map((v) => ({ cover: '/media/plan/pw-knowunity-v.jpg', views: v }))
    };
    const openPlans = (e) => { if (e && e.preventDefault) e.preventDefault(); if (p.onPlans) p.onPlans(); };
    const n0 = (x) => (typeof x === 'number' && isFinite(x) && x > 0 ? x : 0);
    const grp = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : ' ');
    // « 44,7 M », « 8 M », « 744 k » (44.7M, 8M, 744K sur le site anglais).
    const fmt = (n) => {
      if (n >= 1e6) { const x = n / 1e6; const s = String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10); return (en ? s : s.replace('.', ',')) + (en ? 'M' : NB + 'M'); }
      if (n >= 1e3) return Math.round(n / 1e3) + (en ? 'K' : NB + 'k');
      return String(Math.round(n));
    };
    // L'argent estimé : les chiffres des cartes de l'aperçu et du paywall D (ceux du fondateur pour Knowunity), sinon la
    // règle des cartes : vues sur 30 jours × 2,50 à 3,50 € pour 1 000 vues, arrondi à 10 k€.
    const ARGENT = { wingaiapp: [170, 240], knowunity: [300, 500], hellotalk: [130, 180] };
    const v30 = n0(d.views30);
    const r10 = (x) => Math.max(10, Math.round(x / 10000) * 10);
    const ar = ARGENT[d.slug] || [r10(v30 / 1000 * 2.5), r10(v30 / 1000 * 3.5)];
    const argent = en ? '$' + ar[0] + 'K–$' + ar[1] + 'K' : ar[0] + ' à ' + ar[1] + NB + 'k€';
    // Son rang, dans sa niche s'il y en a une (convex/radarModels.ts, standingOf) ; absent juste après un déploiement.
    const s = d.standing && n0(d.standing.rank) && n0(d.standing.of) ? d.standing : null;
    const de = (w) => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(w) ? 'd’' : 'de ') + w;
    const rangT = !s ? '' : s.niche ? $T('des {n} apps {niche}', "of {n} {niche} apps", { n: grp(s.of), niche: en ? this.trd(s.niche) : de(s.niche) }) : $T('des {n} apps suivies', "of {n} tracked apps", { n: grp(s.of) });
    const nv = n0(d.videoCount);
    // Quatre vidéos en vignettes, les plus vues : le téléphone les fait glisser, l'ordinateur les pose en ligne.
    const videos = (d.videos || []).filter((v) => v && v.cover).slice(0, 4).map((v) => ({ cover: v.cover, vues: fmt(n0(v.views)), aria: $T('Vidéo à {v} vues, avec Kopycat Pro', "Video with {v} views, with Kopycat Pro", { v: fmt(n0(v.views)) }) }));
    // Son site : seulement si le kit existe (convex/kits.ts répond `available` sans abonnement) ; tant qu'on ne sait pas, montré.
    const kit = p.copier && d.slug ? p.copier.kit(d.slug) : undefined;
    const site = !kit || kit.available !== false;
    const nf = n0(d.formats), nc = n0(d.accounts), np = n0(d.markets);
    const tiles = [
      nf ? { a: $P('{n} format', '{n} formats', "{n} format", "{n} formats", nf, { n: grp(nf) }), b: $T('Ses accroches', "Its hooks") } : null,
      nc ? { a: $P('{n} compte', '{n} comptes', "{n} account", "{n} accounts", nc, { n: grp(nc) }), b: $T('Qui la poussent', "Pushing it") } : null,
      np ? { a: $P('{n} pays', '{n} pays', "{n} countries", "{n} countries", np, { n: grp(np) }), b: $T('D’où ils publient', "Where they post from") } : null,
      site ? { a: $T('Son site', "Its website"), b: $T('À copier, à ton nom', "Yours to copy, under your name") } : null
    ].filter(Boolean).map((t) => Object.assign(t, { aria: $T('{a}, {b}, avec Kopycat Pro', "{a}, {b}, with Kopycat Pro", { a: t.a, b: t.b }) }));
    const u = p.user;
    const me = { initiale: (Array.from(String((u && (u.initiale || u.prenom || u.email)) || '?'))[0] || '?').toUpperCase() };
    const locked = [[$T('Formats', "Formats"), '/app/formats'], [$T('Créateurs', "Creators"), '/app/createurs'], [$T('Alertes', "Alerts"), '/app/alertes'], [$T('Dossiers', "Folders"), '/app/dossiers']].map((x) => ({ label: x[0], href: x[1] }));
    return {
      me, locked,
      name: d.name || '', icon: d.icon || '/media/plan/pw-knowunity.jpg',
      vues: fmt(v30), argent: $T('{m} estimés', "{m} estimated", { m: argent }), hasArgent: !!ARGENT[d.slug] || v30 >= 1e6, hasVideos: videos.length > 0,
      hasRang: !!s, rangN: s ? (en ? '#' : 'N°') + s.rank : '', rangT,
      nbVideos: grp(nv), videosT: $P('vidéo', 'vidéos', "video", "videos", nv),
      videos, tiles, openPlans
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw dfa" },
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
            $h("a", { "class": "sw-side-item fap-lock", "href": $p($u(n?.href)), "aria-current": "false", "aria-label": $T("{0}, avec Kopycat Pro", "{0}, with Kopycat Pro", [$t(n?.label)]) },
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
        $h("main", { "class": "dfa-main" },
          $h("div", { "class": "dfa-top" },
            $h("a", { "class": "dfa-back", "href": $p("/app/apps"), "aria-label": $T("Revenir aux apps", "Back to apps") },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M15 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $h("img", { "src": $u($v.icon), "alt": "", "loading": "lazy", "decoding": "async" }),
            $h("h1", { "class": "dfa-name" },
              $t($v.name)
            )
          ),
          $h("div", { "class": "dfa-cols" },
            $h("div", null,
              $h("div", { "class": "dfa-num" },
                $t($v.vues)
              ),
              $h("div", { "class": "dfa-sub" },
                $T("de vues sur 30 jours, soit", "views in 30 days, or")
              ),
              ($v.hasArgent) ? [
                $h("div", { "class": "dfa-money" },
                  $t($v.argent)
                )
              ] : null,
              $h("div", { "class": "dfa-facts" },
                ($v.hasRang) ? [
                  $h("span", null,
                    $h("b", null,
                      $t($v.rangN)
                    ),
                    " ", $t($v.rangT)
                  )
                ] : null,
                $h("span", null,
                  $h("b", null,
                    $t($v.nbVideos)
                  ),
                  " ", $t($v.videosT)
                )
              ),
              $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg dfa-cta", "onClick": $v.openPlans },
                $T("Lancer mon idée", "Launch my idea"),
                $h("span", { "class": "sw-btn-tile" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            $h("div", null,
              ($v.hasVideos) ? [
                $h("h2", { "class": "dfa-h2" },
                  $T("Ses vidéos qui cartonnent", "Its top videos")
                ),
                $h("div", { "class": "dfa-thumbs", "role": "list", "aria-label": $T("Ses vidéos qui cartonnent", "Its top videos") },
                  ($l($v.videos)).map((v) => [
                    $h("button", { "type": "button", "class": "dfa-th", "role": "listitem", "onClick": $v.openPlans, "aria-label": v?.aria },
                      $h("img", { "src": $u(v?.cover), "alt": "", "loading": "lazy" }),
                      $h("span", { "class": "dfa-sh" }),
                      $h("span", { "class": "dfa-v" },
                        $t(v?.vues)
                      ),
                      $h("span", { "class": "dfa-lk" },
                        $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#C7CDD8", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $h("span", { "class": "dfa-ring" })
                    )
                  ])
                )
              ] : null,
              $h("div", { "class": "dfa-grid" },
                ($l($v.tiles)).map((t) => [
                  $h("button", { "type": "button", "class": "dfa-tile", "onClick": $v.openPlans, "aria-label": t?.aria },
                    $h("span", { "class": "dfa-tt" },
                      $h("b", null,
                        $t(t?.a)
                      ),
                      $h("span", null,
                        $t(t?.b)
                      )
                    ),
                    $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#9AA3B2", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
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
