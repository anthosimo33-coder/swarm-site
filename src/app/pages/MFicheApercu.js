// Généré par scripts/dc2preact.py depuis design/app/MFicheApercu.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $lang } from '../../runtime.js';

export default class MFicheApercu extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
  lang = $lang(); // la langue de la page (src/i18n.js)
  renderVals() {
    // La fiche d'une app sans abonnement (maquettes « FicheApercu », 08/12/2026) : les chiffres ouverts, la recette
    // fermée. Le serveur n'envoie que ces chiffres (convex/boards.ts, ficheApercu) : vues, rang, nombre de vidéos, de
    // formats, de comptes et de pays, miniatures et vues des meilleures vidéos. Tout ce qui porte un cadenas, et
    // « Lancer mon idée », ouvre la fenêtre des formules. Sur le canevas : Knowunity, base de prod du 08/12/2026.
    const p = this.props || {};
    const en = this.lang === 'en';
    const NB = ' ';
    const d = p.data || {
      slug: 'knowunity', name: 'Knowunity', icon: '/media/plan/pw-knowunity.jpg', niche: 'Études', views30: 44699955,
      standing: { rank: 1, of: 88, niche: 'Études' }, videoCount: 1486, formats: 8, accounts: 156, markets: 19,
      videos: [8000000, 2100000, 1500000, 1500000, 1500000, 1200000, 744000, 733000].map((v) => ({ cover: '/media/plan/pw-knowunity-v.jpg', views: v }))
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
    const videos = (d.videos || []).filter((v) => v && v.cover).map((v) => ({ cover: v.cover, vues: fmt(n0(v.views)), aria: $T('Vidéo à {v} vues, avec Kopycat Pro', "Video with {v} views, with Kopycat Pro", { v: fmt(n0(v.views)) }) }));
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
    return {
      name: d.name || '', icon: d.icon || '/media/plan/pw-knowunity.jpg',
      vues: fmt(v30), argent: $T('{m} estimés', "{m} estimated", { m: argent }), hasArgent: !!ARGENT[d.slug] || v30 >= 1e6, hasVideos: videos.length > 0,
      hasRang: !!s, rangN: s ? (en ? '#' : 'N°') + s.rank : '', rangT,
      nbVideos: grp(nv), videosT: $P('vidéo', 'vidéos', "video", "videos", nv),
      videos, hasMore: nv > videos.length, moreAria: $T('Les {n} vidéos, avec Kopycat Pro', "All {n} videos, with Kopycat Pro", { n: grp(nv) }),
      tiles, openPlans
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw mfa" },
        $h("header", { "class": "mfa-hdr" },
          $h("a", { "class": "mfa-back", "href": $p("/app/apps"), "aria-label": $T("Revenir aux apps", "Back to apps") },
            $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M15 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
            )
          ),
          $h("span", { "class": "mfa-ttl" },
            $h("img", { "src": $u($v.icon), "alt": "", "loading": "lazy", "decoding": "async" }),
            $h("span", null,
              $t($v.name)
            )
          )
        ),
        $h("div", { "class": "mfa-hero" },
          $h("div", { "class": "mfa-num" },
            $t($v.vues)
          ),
          $h("div", { "class": "mfa-sub" },
            $T("de vues sur 30 jours, soit", "views in 30 days, or")
          ),
          ($v.hasArgent) ? [
            $h("div", { "class": "mfa-money" },
              $t($v.argent)
            )
          ] : null,
          $h("div", { "class": "mfa-facts" },
            ($v.hasRang) ? [
              $h("b", null,
                $t($v.rangN)
              ),
              " ", $t($v.rangT), " · "
            ] : null,
            $h("b", null,
              $t($v.nbVideos)
            ),
            " ", $t($v.videosT)
          )
        ),
        ($v.hasVideos) ? [
          $h("h2", { "class": "mfa-h2" },
            $T("Ses vidéos qui cartonnent", "Its top videos")
          ),
          $h("div", { "class": "mfa-rail", "role": "list", "aria-label": $T("Ses vidéos qui cartonnent", "Its top videos") },
            ($l($v.videos)).map((v) => [
              $h("button", { "type": "button", "class": "mfa-th", "role": "listitem", "onClick": $v.openPlans, "aria-label": v?.aria },
                $h("img", { "src": $u(v?.cover), "alt": "", "loading": "lazy" }),
                $h("span", { "class": "mfa-sh" }),
                $h("span", { "class": "mfa-v" },
                  $t(v?.vues)
                ),
                $h("span", { "class": "mfa-lk" },
                  $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#C7CDD8", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("span", { "class": "mfa-ring" })
              )
            ]),
            ($v.hasMore) ? [
              $h("button", { "type": "button", "class": "mfa-th mfa-end", "role": "listitem", "onClick": $v.openPlans, "aria-label": $v.moreAria },
                $h("span", { "class": "mfa-end-lk" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#9AA3B2", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("span", { "class": "mfa-end-n" },
                  $t($v.nbVideos)
                ),
                $h("span", { "class": "mfa-end-t" },
                  $t($v.videosT)
                ),
                $h("span", { "class": "mfa-end-u" },
                  $T("Tout débloquer", "Unlock everything")
                ),
                $h("span", { "class": "mfa-ring" })
              )
            ] : null
          )
        ] : null,
        $h("div", { "class": "mfa-grid" },
          ($l($v.tiles)).map((t) => [
            $h("button", { "type": "button", "class": "mfa-tile", "onClick": $v.openPlans, "aria-label": t?.aria },
              $h("b", null,
                $t(t?.a)
              ),
              $h("span", null,
                $t(t?.b)
              ),
              $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "fill": "none", "stroke": "#9AA3B2", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            )
          ])
        ),
        $h("div", { "class": "mfa-gap" }),
        $h("div", { "class": "mfa-foot" },
          $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg sw-btn-block", "onClick": $v.openPlans },
            $T("Lancer mon idée", "Launch my idea"),
            $h("span", { "class": "sw-btn-tile" },
              $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            )
          )
        )
      )
    ];
  }
}
