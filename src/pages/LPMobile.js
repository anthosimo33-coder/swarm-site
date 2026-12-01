// Généré par scripts/dc2preact.py depuis design/LPMobile.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $loc, $lang, $langOn, $goLang } from '../runtime.js';

export default class LPMobile extends DCLogic {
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
  // Le film de la landing dans la langue de la page (film anglais : textes à l'écran en anglais, mêmes images, même son).
  filmVals() {
    const f = this.lang === 'en' ? '/media/film/swarm-film-en' : '/media/film/swarm-film';
    return { filmSrc: f + '.mp4', filmSrc720: f + '-720.mp4', filmPoster: f + '-affiche.jpg' };
  }
  renderVals() { return Object.assign(this.pageVals(), { lg: this.langVals() }, this.filmVals()); }
  // Langue : sur le site, scripts/dc2preact.py remplace chaque '…' par la phrase dans la langue de la page.
  tr = $tr;
  loc = $loc(); // la locale des nombres de la page (src/i18n.js)
  componentDidMount() {
    this.t0 = Date.now();
    this.timer = setInterval(() => this.setState({ now: Date.now() }), 90);
    const film = document.querySelector('[data-film] video');
    if (film) {
      film.muted = true; film.defaultMuted = true; film.setAttribute('muted', '');
      // Audit F11 : le film (12 Mo en 1080p) ne se télécharge plus avant d’être visible : preload=none (l’affiche reste), pas d’autoplay,
      // lecture quand la moitié du cadre est à l'écran, pause quand il en sort. Le 720p (6 Mo) sur un écran de moins de
      // 1 600 pixels réels ou en mode économie de données : sur téléphone, c'est déjà le 720p.
      // La moitié du cadre est-elle à l'écran ? Mesurée à chaque appel (défilement, observateur, données reçues).
      const half = () => { const r = film.getBoundingClientRect(); return r.height > 0 && Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0) >= r.height / 2; };
      const go = () => { if (film.paused && half()) { const p = film.play(); if (p && p.catch) p.catch(() => {}); } };
      // Lecture à l'entrée dans la vue, pause à la sortie. Pas d'essai au montage : la page n'est pas encore posée
      // (images, polices) et le film peut sembler visible un instant ; l'observateur donne son premier avis ensuite.
      const check = () => { if (half()) go(); else if (!film.paused) film.pause(); };
      film.addEventListener('loadeddata', go); film.addEventListener('canplay', go);
      if ('IntersectionObserver' in window) {
        this.filmObs = new IntersectionObserver(check, { threshold: [0, 0.5] });
        this.filmObs.observe(film);
      } else go();
      // Mode économie d'énergie (iOS) : la lecture muette peut attendre un premier geste ; elle ne part qu'une fois visible.
      this.goFilm = check;
      ['touchstart', 'pointerdown', 'scroll'].forEach((ev) => window.addEventListener(ev, check, { passive: true }));
    }
  }
  componentWillUnmount() {
    clearInterval(this.timer);
    if (this.filmObs) this.filmObs.disconnect();
    if (this.goFilm) ['touchstart', 'pointerdown', 'scroll'].forEach((ev) => window.removeEventListener(ev, this.goFilm));
  }
  pageVals() {
    const S0 = (this.props && this.props.stats) || { apps: 190, accounts: 4900 };
    const rs = { apps: S0.apps.toLocaleString(this.loc), accounts: S0.accounts.toLocaleString(this.loc) };

    const st = this.state || {};
    // Black Friday (19/11) : jusqu’au 30 novembre minuit, heure de Paris (même fin que TrendTrack). Bandeau et
    // décompte disparaissent d’eux-mêmes ensuite.
    const bfLeft = Math.max(0, Date.parse('2026-12-01T00:00:00+01:00') - (st.now || Date.now()));
    const bf2 = (n) => String(n).padStart(2, '0');
    const bfTime = Math.floor(bfLeft / 864e5) + 'j ' + bf2(Math.floor(bfLeft / 36e5) % 24) + ':' + bf2(Math.floor(bfLeft / 6e4) % 60) + ':' + bf2(Math.floor(bfLeft / 1e3) % 60);
    const el = Math.max(0, (st.now || 0) - (this.t0 || 0));
    const blue = '#0B6FE0';

    // Barre de recherche qui s'écrit seule (mots courts : tiennent sur 390 px)
    const q = st.q || '';
    const focused = !!st.focus;
    const search = {
      q,
      ph: focused ? $T('Je veux lancer une app de…', "I want to launch…") : '',
      animO: !focused && !q ? 1 : 0,
      onQ: (e) => this.setState({ q: e.target.value }),
      onFocus: () => this.setState({ focus: true }),
      onBlur: () => this.setState({ focus: false }),
      submitSearch: (e) => {
        e.preventDefault();
        const v = (this.state.q || '').trim();
        window.location.href = $p('/inscription') + (v ? '?q=' + encodeURIComponent(v) : '');
      }
    };
    const words = [$T('une app de couple', "a couples app"), $T('une app d’études', "a study app"), $T('une app de foi', "a faith app"), $T('une app de sport', "a fitness app"), $T('une app IA', "an AI app")];
    const spans = words.map((w) => w.length * 70 + 1400 + w.length * 35 + 300);
    const total = spans.reduce((a, b) => a + b, 0);
    let tt = el % total;
    let wi = 0;
    while (tt >= spans[wi]) { tt -= spans[wi]; wi += 1; }
    const w = words[wi];
    const typeMs = w.length * 70;
    let n;
    if (tt < typeMs) n = Math.floor(tt / 70);
    else if (tt < typeMs + 1400) n = w.length;
    else if (tt < typeMs + 1400 + w.length * 35) n = w.length - Math.floor((tt - typeMs - 1400) / 35);
    else n = 0;


    // Playbook : vidéos qui défilent + celle décortiquée
    const ICON = {
      'Astra AI': '/media/app-astra-ai.jpg',
      'Love8': '/media/app-love8.jpg',
      'Luv or Pop': '/media/app-luv-or-pop.jpg',
      'Knowunity': '/media/app-knowunity.jpg',
      'DJ Kartier': '/media/app-dj-kartier.jpg',
      'SSME': '/media/app-ssme.jpg',
      'Snitchy': '/media/app-snitchy.jpg',
      'The Cringe': '/media/app-the-cringe.jpg',
      'Retain Cards': '/media/app-retain-cards.jpg',
      'Praktika': '/media/app-praktika.jpg',
      'Plug AI': '/media/app-plug-ai.jpg',
      'Flo': '/media/app-flo.jpg',
      'Creed': '/media/app-creed.jpg'
    };
    const arcData = [
      ['Luv or Pop', '', $T('7,5 M', "7.5M"), '@luvorpop', $T('Repérée à', "Spotted"), $T('H+26', "26h in"), '/media/v-7705876324832791821.jpg'],
      ['Praktika', '', $T('6,0 M', "6.0M"), '@englishbarengfajar', $T('Fois ses abonnés', "Times its followers"), '222×', '/media/v-7699904064636783880.jpg'],
      ['Astra AI', '', $T('2,0 M', "2.0M"), '@belajarbersamaespi', $T('Fois sa normale', "Times its usual views"), $T('2 333×', "2,333×"), '/media/v-7705368869250075925.jpg'],
      ['Knowunity', '', $T('5,7 M', "5.7M"), '@estudio2bach', $T('Un compte de', "An account with"), $T('592 abonnés', "592 followers"), '/media/v-7699151144400244000.jpg'],
      ['The Cringe', '', $T('2,5 M', "2.5M"), '@foodandlu', $T('Enregistrée', "Saved"), $T('80 k fois', "80K times"), '/media/v-7703301496879861014.jpg'],
      ['DJ Kartier', '', $T('5,5 M', "5.5M"), '@djkartierapp', $T('Repérée à', "Spotted"), $T('H+43', "43h in"), '/media/v-7704497663609244958.jpg'],
      ['Snitchy', '', $T('2,4 M', "2.4M"), '@_miasecrets', $T('Fois sa normale', "Times its usual views"), '432×', '/media/v-7704060808094829846.jpg'],
      ['Love8', '', $T('1,8 M', "1.8M"), '@hg_love8', $T('Fois sa normale', "Times its usual views"), $T('2 140×', "2,140×"), '/media/v-7701914062296337685.jpg'],
      ['Astra AI', '', $T('2,4 M', "2.4M"), '@isskos_ia', $T('Enregistrée', "Saved"), $T('47 k fois', "47K times"), '/media/v-7697326930328030497.jpg'],
      ['Creed', '', $T('2,1 M', "2.1M"), '@victoria.blessed70', $T('Fois ses abonnés', "Times its followers"), '235×', '/media/v-7696972755480169741.jpg'],
      ['Retain Cards', '', $T('106 k', "106K"), '@studywithdenise', $T('Fois ses abonnés', "Times its followers"), '408×', '/media/v-7706579888727231777.jpg'],
      ['Astra AI', '', $T('2,6 M', "2.6M"), '@ira.belajaryuk', $T('Fois sa normale', "Times its usual views"), $T('4 682×', "4,682×"), '/media/v-7697654738124442896.jpg'],
      ['Knowunity', '', $T('1,5 M', "1.5M"), '@mahekstudies', $T('Fois sa normale', "Times its usual views"), '147×', '/media/v-7701821196131634445.jpg'],
      ['Astra AI', '', $T('2,7 M', "2.7M"), '@ivylearns8', $T('Fois sa normale', "Times its usual views"), '133×', '/media/v-7700392351268752661.jpg']
    ];
    const bgs = [
      'linear-gradient(150deg, #5A2E45 0%, #16090F 55%, #3A1D2C 100%)',
      'linear-gradient(150deg, #28405E 0%, #0B1424 55%, #1B2C44 100%)',
      'linear-gradient(150deg, #4B3A33 0%, #1A1412 55%, #2E241F 100%)',
      'linear-gradient(150deg, #2F4A3A 0%, #0B140F 55%, #203328 100%)',
      'linear-gradient(150deg, #4A3F6E 0%, #120E1F 55%, #2E2747 100%)',
      'linear-gradient(150deg, #6A4A2B 0%, #170F08 55%, #43301C 100%)'
    ];
    const reelOne = arcData.map((d) => ({ app: d[0], views: $T('{v} vues', "{v} views", { v: d[2] }), handle: d[3], img: d[6], icon: ICON[d[0]] }));
    const ci = Math.floor(el / 2600) % arcData.length;
    const c = arcData[ci];

    // Avis de membres (donnés par le fondateur le 19/11), mot pour mot ; prénom seul ; les plus parlants d'abord.
    const briefs = [
      [$T('« J’ai repris un format qui tournait sur l’app d’un concurrent. Ma première vidéo a fait 54k vues et j’ai eu une centaine de téléchargements dans la semaine. »', "“I took a format that was working for a competitor’s app. My first video got 54K views and I got about a hundred downloads that week.”"), 'Lucas', ''],
      [$T('« Je n’aurais jamais testé l’Amérique du Sud. Kopycat m’a montré que les apps d’études y explosaient avec des formats très simples. On a lancé une version locale, résultat on a triplé notre CA. »', "“I never would have tried South America. Kopycat showed me study apps were blowing up there with really simple formats. We launched a local version and tripled our revenue.”"), 'Julien', ''],
      [$T('« Je cherchais une idée depuis des mois et je tournais en rond. J’ai choisi les États-Unis, la niche beauté, et je suis tombé sur une app qui faisait beaucoup de vues par vidéo. Personne ne la faisait encore en français, donc j’ai foncé. »', "“I’d been looking for an idea for months and going in circles. I picked the US and the beauty niche, and found an app pulling tons of views per video. Nobody was doing it in French yet, so I went for it.”"), 'Mattheo', ''],
      [$T('« Ce qui m’a surpris, c’est le nombre de comptes derrière une seule app. Astra AI tourne avec 200 comptes actifs alors que j’en imaginais vingt. Ça m’a fait revoir tout mon plan de recrutement. »', "“What surprised me was how many accounts are behind a single app. Astra AI runs on 200 active accounts when I pictured twenty. It made me rethink my whole recruiting plan.”"), 'Lucien', ''],
      [$T('« Ma routine, c’est de filtrer par marché, de regarder les vidéos repérées dans leurs premières heures, puis les hooks. Comme ça, je vois un format avant qu’il soit saturé. »', "“My routine: filter by market, watch the videos spotted in their first hours, then the hooks. That way I catch a format before it’s saturated.”"), 'Eric', ''],
      [$T('« Avant, je passais mes soirées à scroller TikTok sans rien noter. Maintenant, j’ouvre Kopycat 30 minutes le matin et je sais ce qui marche. »', "“I used to spend my evenings scrolling TikTok without writing anything down. Now I open Kopycat for 30 minutes in the morning and I know what works.”"), 'Luis', ''],
      [$T('« Si t’hésites, prends un mois et regarde juste les apps qui explosent dans ton pays. Tu vas voir qu’il y a de la place partout. »', "“If you’re on the fence, take one month and just look at the apps blowing up in your country. You’ll see there’s room everywhere.”"), 'Elio', ''],
      [$T('« Le gain de temps et d’argent est massif, le produit est top. »', "“It saves a massive amount of time and money. The product is great.”"), 'Dimitri', ''],
      [$T('« C’est juste génial, merci, on voit tout. »', "“It’s just amazing, thank you. You can see everything.”"), 'David', '']
    ];

    const openQ = st.open === undefined ? 0 : st.open;
    const faqData = [
      [$T('Ça marche sur quels marchés ?', "Which markets does it cover?"), $T('Sur tous : choisis un pays ou une langue, tu vois les apps, les formats et les créateurs qui y explosent en ce moment.', "All of them. Pick a country or a language and see the apps, formats and creators blowing up there right now.")],
      [$T('Je débute, est-ce que c’est pour moi ?', "I’m just starting out. Is this for me?"), $T('Oui. Tu choisis un marché et une niche, Kopycat te montre les apps et les formats qui y explosent en ce moment, et les créateurs qui les portent. Pas besoin de savoir coder.', "Yes. Pick a market and a niche, and Kopycat shows you the apps and formats blowing up there right now, plus the creators driving them. No coding needed.")],
      [$T('C’est légal de copier une app ?', "Is it legal to copy an app?"), $T('Copier une niche, un modèle, une stratégie de contenu : oui, tout le marché le fait. Copier une marque ou du code : non, et on ne t’y aide pas.', "Copying a niche, a business model or a content strategy: yes, the whole market does it. Copying a brand or code: no, and we won’t help you do it.")],
      [$T('Les données sont à jour ?', "Is the data up to date?"), $T('Les comptes sont relus en continu, et une vidéo qui explose est repérée dès ses premières heures.', "Accounts are re-checked around the clock, and a video that’s blowing up gets spotted in its first hours.")],
      [$T('Y a-t-il une limite d’utilisation ?', "Are there usage limits?"), $T('Non. Avec Pro, tu as toutes les apps, tous les marchés, toutes les fiches et toutes les vidéos, sans limite.', "No. Pro gets you every app, every market, every breakdown and every video, with no limits.")],
      [$T('Je peux annuler à tout moment ?', "Can I cancel anytime?"), $T('Oui, en un clic depuis ton compte. Aucun engagement sur l’offre mensuelle.', "Yes, in one click from your account. No commitment on the monthly plan.")]
    ];
    const ic = {
      apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      videos: 'M4 5h16v14H4zM10 9l5 3-5 3z',
      createurs: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
      tarifs: 'M4 12l8-8h8v8l-8 8zM15.5 8.5h.01',
      faq: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.5M12 17h.01'
    };
    const menuOpen = !!st.menu;
    const avisOpen = !!st.avis;
    const mk = (title, links) => ({ title, links: links.map((l) => ({ t: l[0], href: l[1] })) });

    return {
      bfOn: bfLeft > 0, bfOff: bfLeft === 0, bfTime,
      filmOn: true,
      filmMuted: !st.sound,
      soundOn: st.sound ? 'true' : 'false',
      soundLabel: st.sound ? $T('Couper le son', "Mute") : $T('Activer le son', "Turn sound on"),
      muteIco: st.sound ? 0 : 1,
      soundIco: st.sound ? 1 : 0,
      toggleSound: (e) => {
        const v = e.currentTarget.parentElement.querySelector('video');
        const on = !this.state.sound;
        if (v) { v.muted = !on; if (on) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }
        this.setState({ sound: on });
      },
      rs,
      typed: w.slice(0, Math.max(0, n)),
      q: search.q, ph: search.ph, animO: search.animO, onQ: search.onQ, onFocus: search.onFocus, onBlur: search.onBlur, submitSearch: search.submitSearch,
      miniApps: [
        { icon: ICON['Luv or Pop'], name: 'Luv or Pop', v: $T('7,5 M · H+26', "7.5M · 26h in"), chip: blue, ink: '#FFFFFF' },
        { icon: ICON['DJ Kartier'], name: 'DJ Kartier', v: $T('5,5 M · H+43', "5.5M · 43h in"), chip: '#EEF4FF', ink: blue },
        { icon: ICON['Astra AI'], name: 'Astra AI', v: $T('2 333×', "2,333×"), chip: '#EEF4FF', ink: blue },
        { icon: ICON['Love8'], name: 'Love8', v: $T('2 140×', "2,140×"), chip: '#EEF4FF', ink: blue }
      ],
      creators: [
        { img: '/media/v-7697654738124442896.jpg', handle: '@ira.belajaryuk', note: $T('4 682× sa normale', "4,682× its usual"), v: $T('2,6 M', "2.6M") },
        { img: '/media/v-7700392351268752661.jpg', handle: '@ivylearns8', note: $T('133× sa normale', "133× its usual"), v: $T('2,7 M', "2.7M") },
        { img: '/media/v-7702743575934684437.jpg', handle: '@studywithruney', note: $T('5 612× sa normale', "5,612× its usual"), v: $T('2,3 M', "2.3M") }
      ],
      reel: reelOne.concat(reelOne),
      cur: { app: c[0], label: c[4], value: c[5] },
      curO: (el % 2600) < 2350 ? 1 : 0,
      avis: briefs.map((b) => ({ q: b[0], name: b[1], role: b[2] })),
      avisOpen,
      avisMax: avisOpen ? '4000px' : '640px',
      avisMask: avisOpen ? 'none' : 'linear-gradient(to bottom, #000 52%, transparent 100%)',
      avisBtnMt: avisOpen ? '20px' : '-84px',
      avisBtn: avisOpen ? $T('Voir moins d’avis', "See fewer reviews") : $T('Voir plus d’avis', "See more reviews"),
      toggleAvis: () => this.setState({ avis: !avisOpen }),
      faqs: faqData.map((d, i) => {
        const on = openQ === i;
        return {
          q: d[0], a: d[1], open: on,
          rows: on ? '1fr' : '0fr',
          bg: on ? 'linear-gradient(180deg, rgba(76,154,255,0.12), rgba(76,154,255,0.04))' : 'rgba(255,255,255,0.03)',
          border: on ? 'rgba(76,154,255,0.45)' : 'rgba(255,255,255,0.08)',
          rot: on ? 'rotate(180deg)' : 'rotate(0deg)',
          chev: on ? '#4C9AFF' : '#9AA3B2',
          toggle: () => this.setState({ open: on ? -1 : i })
        };
      }),
      menuOpen,
      openMenu: () => this.setState({ menu: true }),
      closeMenu: () => this.setState({ menu: false }),
      mnav: [
        { t: $T('Apps qui explosent', "Apps blowing up"), sub: $T('En ce moment, sur n’importe quel marché', "Right now, in any market"), href: '#produit', d: ic.apps },
        { t: $T('Formats qui explosent', "Formats blowing up"), sub: $T('Les hooks, les sons et les formats', "The hooks, sounds and formats"), href: '#exemple', d: ic.videos },
        { t: $T('Créateurs', "Creators"), sub: $T('Les comptes derrière chaque app', "The accounts behind every app"), href: '#produit', d: ic.createurs },
        { t: $T('Tarifs', "Pricing"), sub: $T('Un seul plan, tout inclus', "One plan, everything included"), href: $p('/tarifs'), d: ic.tarifs },
        { t: 'FAQ', sub: $T('Les questions fréquentes', "Frequently asked questions"), href: '#faq', d: ic.faq }
      ],
      cols: [
        mk($T('Produit', "Product"), [[$T('Comment ça marche', "How it works"), '#produit'], [$T('Exemple', "Example"), '#exemple'], [$T('Tarifs', "Pricing"), $p('/tarifs')], ['FAQ', '#faq']]),
        mk($T('Fonctionnalités', "Features"), [[$T('Apps qui explosent', "Apps blowing up"), '#produit'], [$T('Formats qui explosent', "Formats blowing up"), '#exemple'], [$T('Créateurs', "Creators"), '#produit'], [$T('Tous les marchés', "Every market"), '#produit']])
      ]
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "style": "position: relative; display: flex; flex-direction: column; min-height: 100vh; background: linear-gradient(180deg, #B9DCFF 0px, #DCEDFF 360px, #EEF4FB 760px, #F5F6F8 1100px, #F3F3F5 1400px); font-family: Inter, system-ui, sans-serif; color: #111216; font-size: 16px; line-height: 1.5; overflow-x: clip;" },
        $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 0; right: 0; top: 0; height: 1200px; overflow: hidden; pointer-events: none;" },
          $h("div", { "style": "position: absolute; left: -30%; top: 90px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,0.85), transparent); animation: lpm-driftA 16s ease-in-out infinite;" }),
          $h("div", { "style": "position: absolute; right: -35%; top: 10px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(closest-side, rgba(76,154,255,0.30), transparent); animation: lpm-driftB 14s ease-in-out infinite;" })
        ),
        $h("div", { "style": "position: relative; display: flex; flex-direction: column;" },
          $h("header", { "style": "position: sticky; top: 0; z-index: 50; padding: 10px 12px 0;" },
            ($v.bfOn) ? [
              $h("a", { "href": $p("/tarifs"), "class": "bfb", "aria-label": $T("Black Friday : jusqu’à −50 % sur l’abonnement annuel, fin dans {0}", "Black Friday: up to 50% off the yearly plan, ends in {0}", [$t($v.bfTime)]), "style": "display: flex; align-items: center; justify-content: center; gap: 8px; margin: -10px -12px 8px; height: 38px; padding: 0 12px; background: #0B0E14; border-bottom: 1px solid rgba(255,255,255,0.07); color: #C9CED8; font-size: 13px; font-weight: 500; text-decoration: none; white-space: nowrap; overflow: hidden;" },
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
                  $h("span", { "style": "color: #FF8A4C; font-weight: 700;" },
                    $T("−50 %", "−50%")
                  ),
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
              $h("a", { "href": "#top", "aria-label": $T("Kopycat, haut de page", "Kopycat, back to top"), "style": "display: inline-flex; align-items: center; gap: 8px; margin-right: auto; text-decoration: none; color: #0E0F12;" },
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
          $h("section", { "id": "top", "style": "position: relative; padding: 28px 20px 0; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 20px;" },
            $h("div", { "style": "display: inline-flex; align-items: center; gap: 7px; background: rgba(255,255,255,0.62); border: 1px solid rgba(255,255,255,0.95); border-radius: 999px; padding: 4px 11px; font-size: 12px; line-height: 1.4; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); animation: lpm-blurIn 0.8s ease-out both;" },
              $h("span", { "style": "width: 6px; height: 6px; border-radius: 50%; background: #0B6FE0; animation: lpm-pulse 1.8s infinite;" }),
              $h("span", null,
                $h("span", { "style": "font-weight: 600;" },
                  $T("+{0} comptes", "{0}+ accounts", [$t($v.rs?.accounts)])
                ),
                " ", $T("passés au crible", "screened")
              )
            ),
            $h("h1", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(34px, 10.2vw, 46px); line-height: 1.08; letter-spacing: -0.045em; animation: lpm-blurIn 1s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: 0.12s;" },
              $T("Lance ton premier business en copiant une app", "Launch your first business by copying an app"),
              $h("span", { "aria-hidden": "true", "style": "display: inline-block; position: relative; vertical-align: -0.06em; width: 1.5em; height: 0.82em; margin: 0 0.12em;" },
                $h("span", { "style": "position: absolute; left: 0; top: 0; width: 0.82em; height: 0.82em; border-radius: 0.22em; background: #0E0F12; color: #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.08em 0.22em rgba(16,24,40,0.28); animation: lpm-fanA 4s ease-in-out infinite;" },
                  $h("img", { "src": "/media/app-astra-ai.jpg", "alt": "", "style": "width: 100%; height: 100%; display: block; border-radius: 0.22em; object-fit: cover;" })
                ),
                $h("span", { "style": "position: absolute; left: 0.34em; top: 0; width: 0.82em; height: 0.82em; border-radius: 0.22em; background: #0B6FE0; color: #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.08em 0.22em rgba(11,111,224,0.35); animation: lpm-fanB 4s ease-in-out infinite;" },
                  $h("img", { "src": "/media/app-love8.jpg", "alt": "", "style": "width: 100%; height: 100%; display: block; border-radius: 0.22em; object-fit: cover;" })
                ),
                $h("span", { "style": "position: absolute; left: 0.68em; top: 0; width: 0.82em; height: 0.82em; border-radius: 0.22em; background: #3D4450; color: #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.08em 0.22em rgba(16,24,40,0.28); animation: lpm-fanC 4s ease-in-out infinite;" },
                  $h("img", { "src": "/media/app-luv-or-pop.jpg", "alt": "", "style": "width: 100%; height: 100%; display: block; border-radius: 0.22em; object-fit: cover;" })
                )
              ),
              $T("qui explose en ce moment", "that’s blowing up right now"),
              $h("span", { "aria-hidden": "true", "style": "display: inline-flex; align-items: center; gap: 0.1em; vertical-align: 0.08em; margin-left: 0.16em; height: 0.74em; padding: 0 0.24em 0 0.18em; border-radius: 999px; background: #0B6FE0; color: #FFFFFF; box-shadow: 0 0.1em 0.3em rgba(11,111,224,0.35);" },
                $h("svg", { "viewBox": "0 0 40 20", "style": "height: 0.4em; width: 0.8em;" },
                  $h("path", { "d": "M2 16 L12 11 L20 13 L30 5 L38 3", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "60", "style": "animation: lpm-drawS 3.2s ease-in-out infinite;" })
                ),
                $h("span", { "style": "font-family: Inter, sans-serif; font-size: 0.32em; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap;" },
                  $T("7,5 M vues", "7.5M views")
                )
              )
            ),
            $h("p", { "style": "margin: 0; font-size: 17px; line-height: 1.5; color: #3A3F47; animation: lpm-blurIn 0.9s ease-out both; animation-delay: 0.3s;" },
              $T("Repère les apps et les formats qui explosent en ce moment sur les réseaux, sur n'importe quel marché, et les créateurs qui les font exploser.", "Spot the apps and formats blowing up on social right now, in any market, and the creators behind them.")
            ),
            $h("form", { "role": "search", "aria-label": $T("Trouver mon app", "Find my app"), "onSubmit": $v.submitSearch, "style": "margin: 0; width: 100%; display: flex; flex-direction: column; gap: 8px; padding: 8px; box-sizing: border-box; border-radius: 26px; background: rgba(255,255,255,0.72); border: 1px solid #FFFFFF; backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); box-shadow: 0 24px 60px rgba(16,24,40,0.14), 0 0 0 5px rgba(255,255,255,0.35), inset 0 1px 0 #FFFFFF; color: #0E0F12; animation: lpm-blurIn 0.9s ease-out both; animation-delay: 0.45s;" },
              $h("label", { "style": "position: relative; display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 12px; text-align: left; cursor: text;" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 20 20", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                  $h("circle", { "cx": "9", "cy": "9", "r": "5.8", "fill": "none", "stroke": "#656B74", "stroke-width": "1.8" }),
                  $h("path", { "d": "M13.4 13.4L17 17", "stroke": "#656B74", "stroke-width": "1.8", "stroke-linecap": "round" })
                ),
                $h("span", { "style": "position: relative; flex: 1 1 auto; min-width: 0; height: 100%; display: flex; align-items: center;" },
                  $h("span", { "style": "position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;" },
                    $T("Quelle app veux-tu lancer ?", "What app do you want to launch?")
                  ),
                  $h("input", { "type": "text", "name": "q", "value": $v.q, "onInput": $v.onQ, "onInput": $v.onQ, "onFocus": $v.onFocus, "onBlur": $v.onBlur, "placeholder": $v.ph, "autocomplete": "off", "enterkeyhint": "search", "style": "position: absolute; inset: 0; width: 100%; height: 100%; box-sizing: border-box; border: 0; outline: none; background: transparent; padding: 0; margin: 0; font-family: inherit; font-size: 16px; font-weight: 600; color: #0E0F12; -webkit-appearance: none; appearance: none;" }),
                  $h("span", { "aria-hidden": "true", "style": `pointer-events: none; opacity: ${$t($v.animO)}; transition: opacity 0.2s ease; font-size: 16px; color: #656B74; white-space: nowrap; overflow: hidden;` },
                    $T("Je veux lancer", "I want to launch"), " ",
                    $h("span", { "style": "color: #0E0F12; font-weight: 600;" },
                      $t($v.typed)
                    ),
                    $h("span", { "style": "display: inline-block; width: 2px; height: 1.1em; background: #0B6FE0; vertical-align: -0.2em; margin-left: 2px; animation: lpm-caret 1s steps(1) infinite;" })
                  )
                )
              ),
              $h("button", { "type": "submit", "class": "tap", "style": "cursor: pointer; font-family: inherit; display: flex; align-self: center; width: -webkit-fit-content; width: fit-content; margin-left: auto; margin-right: auto; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Trouver mon app", "Find my app"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          ),
          $h("section", { "aria-label": $T("Vidéo de présentation", "Intro video"), "style": "position: relative; padding: 32px 16px 0;" },
            $h("div", { "style": "position: relative; padding: 6px; border-radius: 28px; background: linear-gradient(180deg, #1C2230 0%, #0B0E15 100%); box-shadow: 0 2px 4px rgba(16,24,40,0.10), 0 30px 70px rgba(16,24,40,0.26), inset 0 1px 0 rgba(255,255,255,0.12); animation: lpm-blurIn 1s ease-out both; animation-delay: 0.55s;" },
              $h("div", { "data-film": "", "style": "position: relative; aspect-ratio: 16 / 9; border-radius: 22px; overflow: hidden; background: #05070C;" },
                $h("video", { "src": $u($v.filmSrc720), "poster": $u($v.filmPoster), "muted": $v.filmMuted, "loop": $v.filmOn, "playsinline": "", "preload": "none", "aria-label": $T("Film de présentation de Kopycat, 1 minute", "Kopycat intro film, 1 minute"), "style": "display: block; width: 100%; height: 100%; object-fit: cover;" }),
                $h("button", { "type": "button", "onClick": $v.toggleSound, "aria-pressed": $v.soundOn, "style": "position: absolute; top: 10px; right: 10px; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px 0 10px; border: 0; border-radius: 999px; background: rgba(14,15,18,0.45); color: #FFFFFF; font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);" },
                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M4 9h4l5-4v14l-5-4H4z", "fill": "#FFFFFF" }),
                    $h("path", { "d": "M17 9.5l4 5M21 9.5l-4 5", "stroke": "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round", "style": `opacity: ${$t($v.muteIco)};` }),
                    $h("path", { "d": "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", "stroke": "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round", "fill": "none", "style": `opacity: ${$t($v.soundIco)};` })
                  ),
                  $t($v.soundLabel)
                )
              )
            )
          ),
          $h("section", { "aria-label": $T("Plateformes incluses", "Platforms included"), "style": "padding: 26px 16px 8px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center;" },
            $h("span", { "style": "font-size: 15px; color: #4A4F57;" },
              $T("Toutes les plateformes incluses", "Every platform included")
            ),
            $h("div", { "style": "display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 10px 14px; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; color: #0E0F12; white-space: nowrap;" },
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px;" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z", "fill": "#25F4EE", "transform": "translate(-0.7 -0.7)" }),
                  $h("path", { "d": "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z", "fill": "#FE2C55", "transform": "translate(0.7 0.7)" }),
                  $h("path", { "d": "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z", "fill": "#0E0F12" })
                ),
                $T("TikTok", "TikTok")
              ),
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px;" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("defs", null,
                    $h("linearGradient", { "id": "igM", "x1": "0", "y1": "1", "x2": "1", "y2": "0" },
                      $h("stop", { "offset": "0%", "stop-color": "#FEDA75" }),
                      $h("stop", { "offset": "30%", "stop-color": "#FA7E1E" }),
                      $h("stop", { "offset": "60%", "stop-color": "#D62976" }),
                      $h("stop", { "offset": "100%", "stop-color": "#4F5BD5" })
                    )
                  ),
                  $h("rect", { "x": "3", "y": "3", "width": "18", "height": "18", "rx": "5.5", "fill": "none", "stroke": "url(#igM)", "stroke-width": "2.2" }),
                  $h("circle", { "cx": "12", "cy": "12", "r": "4.1", "fill": "none", "stroke": "url(#igM)", "stroke-width": "2.2" }),
                  $h("circle", { "cx": "17.2", "cy": "6.8", "r": "1.3", "fill": "url(#igM)" })
                ),
                $T("Instagram", "Instagram")
              )
            )
          ),
          $h("section", { "id": "produit", "style": "padding: 72px 0 72px; display: flex; flex-direction: column; gap: 16px;" },
            $h("div", { "style": "padding: 0 20px; display: flex; flex-direction: column; gap: 14px;" },
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #5F656E;" },
                $h("span", { "style": "color: #0B6FE0;" },
                  "["
                ),
                " ", $T("RADAR", "RADAR"), " ",
                $h("span", { "style": "color: #0B6FE0;" },
                  "]"
                )
              ),
              $h("h2", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 34px; line-height: 1.05; letter-spacing: -0.045em;" },
                $T("Les apps qui explosent, en ce moment.", "The apps blowing up, right now.")
              ),
              $h("p", { "style": "margin: 0; font-size: 16px; line-height: 1.55; color: #4A4F57;" },
                $T("Plus de {0} apps et {1} comptes suivis en continu sur TikTok et Instagram, sur tous les marchés. Choisis un marché, une niche, et vois ce qui y explose.", "Over {0} apps and {1} accounts tracked around the clock on TikTok and Instagram, in every market. Pick a market and a niche, and see what’s blowing up there.", [$t($v.rs?.apps), $t($v.rs?.accounts)])
              )
            ),
            $h("div", { "class": "snap", "role": "list", "aria-label": $T("Ce que tu vois dans Kopycat", "What you see in Kopycat"), "style": "margin-top: 12px; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 20px; padding: 0 20px 8px; scrollbar-width: none;" },
              $h("article", { "role": "listitem", "style": "flex: 0 0 84%; scroll-snap-align: start; border-radius: 24px; background: #FFFFFF; border: 1px solid #E6E6EA; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 16px 40px rgba(16,24,40,0.06); overflow: hidden; display: flex; flex-direction: column;" },
                $h("div", { "aria-hidden": "true", "style": "height: 224px; box-sizing: border-box; padding: 16px; background: linear-gradient(180deg, #F4F7FC, #FFFFFF); display: flex; flex-direction: column; gap: 8px;" },
                  $h("span", { "style": "align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 999px; background: #0E0F12; color: #FFFFFF; font-size: 11px; font-weight: 600;" },
                    $T("Tous les marchés", "Every market"),
                    $h("svg", { "width": "9", "height": "9", "viewBox": "0 0 12 12" },
                      $h("path", { "d": "M3 4.5l3 3 3-3", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  ($l($v.miniApps)).map((m) => [
                    $h("div", { "style": "display: flex; align-items: center; gap: 10px; height: 36px;" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(m?.icon), "alt": "", "style": "width: 28px; height: 28px; border-radius: 8px; display: block; flex-shrink: 0;" }),
                      $h("span", { "style": "flex: 1 1 auto; font-size: 13px; font-weight: 600;" },
                        $t(m?.name)
                      ),
                      $h("span", { "style": `font-size: 12px; font-weight: 700; color: ${$t(m?.ink)}; background: ${$t(m?.chip)}; border-radius: 999px; padding: 3px 9px;` },
                        $t(m?.v)
                      )
                    )
                  ])
                ),
                $h("div", { "style": "padding: 18px 20px 22px; display: flex; flex-direction: column; gap: 6px;" },
                  $h("h3", { "style": "margin: 0; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.25;" },
                    $T("Marché par marché", "Market by market")
                  ),
                  $h("p", { "style": "margin: 0; font-size: 15px; line-height: 1.5; color: #5F656E;" },
                    $T("Les apps qui décollent sur les réseaux dans chaque pays. Tu les vois avant tout le monde.", "The apps taking off on social in every country. You see them before anyone else.")
                  )
                )
              ),
              $h("article", { "role": "listitem", "style": "flex: 0 0 84%; scroll-snap-align: start; border-radius: 24px; background: #FFFFFF; border: 1px solid #E6E6EA; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 16px 40px rgba(16,24,40,0.06); overflow: hidden; display: flex; flex-direction: column;" },
                $h("div", { "aria-hidden": "true", "style": "height: 224px; box-sizing: border-box; padding: 16px; background: linear-gradient(180deg, #F4F7FC, #FFFFFF); display: flex; flex-direction: column; gap: 6px;" },
                  $h("span", { "style": "display: flex; align-items: center; gap: 8px; font-size: 12px; color: #5F656E;" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": "/media/app-astra-ai.jpg", "alt": "", "style": "width: 20px; height: 20px; border-radius: 6px; display: block;" }),
                    $T("Les créateurs d'Astra AI", "Astra AI’s creators")
                  ),
                  ($l($v.creators)).map((c) => [
                    $h("div", { "style": "display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 10px; border-radius: 14px; background: #FFFFFF; border: 1px solid #EEF0F3;" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c?.img), "alt": "", "style": "width: 30px; height: 40px; border-radius: 7px; object-fit: cover; display: block; flex-shrink: 0;" }),
                      $h("span", { "style": "flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column;" },
                        $h("span", { "style": "font-size: 13px; font-weight: 600;" },
                          $t(c?.handle)
                        ),
                        $h("span", { "style": "font-size: 11px; color: #6B717B;" },
                          $t(c?.note)
                        )
                      ),
                      $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-size: 15px; font-weight: 700;" },
                        $t(c?.v)
                      )
                    )
                  ])
                ),
                $h("div", { "style": "padding: 18px 20px 22px; display: flex; flex-direction: column; gap: 6px;" },
                  $h("h3", { "style": "margin: 0; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.25;" },
                    $T("Les créateurs derrière", "The creators behind it")
                  ),
                  $h("p", { "style": "margin: 0; font-size: 15px; line-height: 1.5; color: #5F656E;" },
                    $T("Les comptes qui font exploser chaque app, avec leurs vidéos et leurs vues.", "The accounts making every app blow up, with their videos and their views.")
                  )
                )
              ),
              $h("article", { "role": "listitem", "style": "flex: 0 0 84%; scroll-snap-align: start; border-radius: 24px; background: #FFFFFF; border: 1px solid #E6E6EA; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 16px 40px rgba(16,24,40,0.06); overflow: hidden; display: flex; flex-direction: column;" },
                $h("div", { "aria-hidden": "true", "style": "height: 224px; box-sizing: border-box; padding: 16px; background: linear-gradient(180deg, #F4F7FC, #FFFFFF); display: flex; flex-direction: column; gap: 8px;" },
                  $h("span", { "style": "display: flex; justify-content: space-between; align-items: center;" },
                    $h("span", { "style": "display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": "/media/app-astra-ai.jpg", "alt": "", "style": "width: 22px; height: 22px; border-radius: 6px; display: block;" }),
                      $T("Astra AI", "Astra AI")
                    ),
                    $h("span", { "style": "font-size: 11px; font-weight: 700; color: #0B6FE0; background: #EEF4FF; border-radius: 999px; padding: 2px 8px;" },
                      $T("2,0 M à H+114", "2.0M by hour 114")
                    )
                  ),
                  $h("svg", { "viewBox": "0 0 360 150", "width": "100%", "height": "100", "preserveAspectRatio": "none" },
                    $h("defs", null,
                      $h("linearGradient", { "id": "mA", "x1": "0", "y1": "0", "x2": "0", "y2": "1" },
                        $h("stop", { "offset": "0%", "stop-color": "#0B6FE0", "stop-opacity": "0.22" }),
                        $h("stop", { "offset": "100%", "stop-color": "#0B6FE0", "stop-opacity": "0" })
                      )
                    ),
                    $h("path", { "d": "M0 109.4 C 25 108.5, 35 107.6, 51.4 107.1 S 110 92, 144 85.4 S 300 30, 360 19.4 L 360 150 L 0 150 Z", "fill": "url(#mA)", "style": "animation: lpm-areaIn 7s ease-in-out infinite;" }),
                    $h("path", { "d": "M0 109.4 C 25 108.5, 35 107.6, 51.4 107.1 S 110 92, 144 85.4 S 300 30, 360 19.4", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "3", "stroke-linecap": "round", "stroke-dasharray": "520", "style": "animation: lpm-draw 7s ease-in-out infinite;" })
                  ),
                  $h("div", { "style": "display: flex; justify-content: space-between; font-size: 13px; border-top: 1px solid #EEF0F3; padding-top: 8px;" },
                    $h("span", { "style": "color: #4A4F57;" },
                      $T("Comptes actifs", "Active accounts")
                    ),
                    $h("span", { "style": "font-weight: 700;" },
                      "269 / 272"
                    )
                  )
                ),
                $h("div", { "style": "padding: 18px 20px 22px; display: flex; flex-direction: column; gap: 6px;" },
                  $h("h3", { "style": "margin: 0; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.25;" },
                    $T("Chaque app décortiquée", "Every app, broken down")
                  ),
                  $h("p", { "style": "margin: 0; font-size: 15px; line-height: 1.5; color: #5F656E;" },
                    $T("Ses vidéos qui explosent, ses hooks et ses sons.", "Its videos blowing up, its hooks and its sounds.")
                  )
                )
              )
            ),
            $h("div", { "style": "padding: 12px 20px 0;" },
              $h("a", { "href": $p("/inscription"), "class": "tap", "style": "display: flex; align-self: center; width: -webkit-fit-content; width: fit-content; margin-left: auto; margin-right: auto; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Voir ce qui explose", "See what’s blowing up"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          ),
          $h("section", { "id": "exemple", "style": "padding: 72px 0; border-top: 1px solid #E6E6EA; background: radial-gradient(500px 300px at 50% 55%, rgba(11,111,224,0.07), transparent 70%), #FAFAFA; display: flex; flex-direction: column; gap: 16px;" },
            $h("div", { "style": "padding: 0 20px; display: flex; flex-direction: column; gap: 14px;" },
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #5F656E;" },
                $h("span", { "style": "color: #0B6FE0;" },
                  "["
                ),
                " ", $T("PLAYBOOK", "PLAYBOOK"), " ",
                $h("span", { "style": "color: #0B6FE0;" },
                  "]"
                )
              ),
              $h("h2", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 34px; line-height: 1.05; letter-spacing: -0.045em;" },
                $T("Les formats qui explosent, décortiqués.", "The formats blowing up, broken down.")
              ),
              $h("p", { "style": "margin: 0; font-size: 16px; line-height: 1.55; color: #4A4F57;" },
                $T("Les hooks, les sons et les formats qui font exploser les vues en ce moment, et les créateurs qui les tournent.", "The hooks, sounds and formats driving views right now, and the creators filming them.")
              )
            ),
            $h("div", { "aria-hidden": "true", "style": "margin-top: 12px; overflow: hidden; -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%); mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%);" },
              $h("div", { "style": "display: flex; width: max-content; animation: lpm-rowLeft 80s linear infinite;" },
                ($l($v.reel)).map((v) => [
                  $h("div", { "style": "position: relative; flex: 0 0 auto; width: 168px; height: 298px; margin-right: 12px; border-radius: 20px; overflow: hidden; background: #111216; box-shadow: 0 16px 34px rgba(16,24,40,0.18);" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(v?.img), "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;" }),
                    $h("div", { "style": "position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.30), transparent 28%, transparent 58%, rgba(0,0,0,0.65));" }),
                    $h("span", { "style": "position: absolute; top: 10px; left: 10px; max-width: calc(100% - 20px); box-sizing: border-box; background: rgba(255,255,255,0.92); color: #111216; border-radius: 999px; padding: 3px 9px 3px 3px; font-size: 11px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: inline-flex; align-items: center; gap: 6px;" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(v?.icon), "alt": "", "style": "width: 18px; height: 18px; border-radius: 5px; display: block; flex-shrink: 0;" }),
                      $t(v?.app)
                    ),
                    $h("div", { "style": "position: absolute; left: 10px; right: 10px; bottom: 12px; display: flex; flex-direction: column; color: #FFFFFF;" },
                      $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1;" },
                        $t(v?.views)
                      ),
                      $h("span", { "style": "font-size: 11px; opacity: 0.85;" },
                        $t(v?.handle)
                      )
                    )
                  )
                ])
              )
            ),
            $h("div", { "style": "padding: 16px 20px 0;" },
              $h("a", { "href": $p("/inscription"), "class": "tap", "style": "display: flex; align-self: center; width: -webkit-fit-content; width: fit-content; margin-left: auto; margin-right: auto; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Voir les formats", "See the formats"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          ),
          $h("section", { "class": "dk", "aria-labelledby": "avis-t", "style": "position: relative; overflow: hidden; padding: 72px 0; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF; display: flex; flex-direction: column; gap: 16px;" },
            $h("div", { "aria-hidden": "true", "style": "position: absolute; left: -40%; top: 0; width: 520px; height: 420px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.28), transparent); animation: lpm-driftA 16s ease-in-out infinite; pointer-events: none;" }),
            $h("div", { "style": "position: relative; padding: 0 20px; display: flex; flex-direction: column; gap: 14px;" },
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #9AA3B2;" },
                $h("span", { "style": "color: #4C9AFF;" },
                  "["
                ),
                " ", $T("MUR D'AVIS", "REVIEWS"), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  "]"
                )
              ),
              $h("h2", { "id": "avis-t", "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 34px; line-height: 1.05; letter-spacing: -0.045em;" },
                $T("Ils ont trouvé leur app.", "They found their app."), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  $T("Pourquoi pas toi ?", "Why not you?")
                )
              ),
              $h("p", { "style": "margin: 0; font-size: 16px; line-height: 1.55; color: #9AA3B2;" },
                $T("Rejoins les membres qui savent déjà ce qui explose sur les réseaux, avant tout le monde.", "Join the members who already know what’s blowing up on social, before anyone else.")
              ),
              $h("span", { "role": "img", "aria-label": $T("Note moyenne des membres : 4,8 sur 5", "Average member rating: 4.8 out of 5"), "style": "align-self: flex-start; display: inline-flex; align-items: center; border-radius: 999px; padding: 10px 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.10); font-size: 14px; color: #E6E9EF; white-space: nowrap;" },
                $h("span", { "style": "color: #F5B941;" },
                  "★★★★★"
                ),
                "\u00a0",
                $h("span", { "style": "font-weight: 700;" },
                  $T("4,8 / 5", "4.8 / 5")
                ),
                $h("span", { "style": "color: #8A93A3;" },
                  "\u00a0", $T("de moyenne", "on average")
                )
              )
            ),
            $h("div", { "style": "position: relative; margin-top: 12px; padding: 0 16px;" },
              $h("div", { "style": `display: flex; flex-direction: column; gap: 16px; max-height: ${$t($v.avisMax)}; overflow: hidden; -webkit-mask-image: ${$t($v.avisMask)}; mask-image: ${$t($v.avisMask)}; transition: max-height 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                ($l($v.avis)).map((r) => [
                  $h("figure", { "style": "margin: 0; box-sizing: border-box; border-radius: 28px; padding: 24px 22px; background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02)); border: 1px solid rgba(255,255,255,0.09); box-shadow: inset 0 1px 0 rgba(255,255,255,0.07); display: flex; flex-direction: column; gap: 18px;" },
                    $h("blockquote", { "style": "margin: 0; font-size: 18px; line-height: 1.5; color: #E6E9EF;" },
                      $t(r?.q)
                    ),
                    $h("figcaption", { "style": "display: flex; align-items: center; gap: 14px;" },
                      $h("span", { "style": "display: flex; flex-direction: column;" },
                        $h("span", { "style": "font-weight: 600; font-size: 16px;" },
                          $t(r?.name)
                        ),
                        $h("span", { "style": "font-size: 14px; color: #8A93A3;" },
                          $t(r?.role)
                        )
                      )
                    )
                  )
                ])
              ),
              $h("div", { "style": `position: relative; z-index: 2; margin-top: ${$t($v.avisBtnMt)}; display: flex; justify-content: center; transition: margin-top 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                $h("button", { "type": "button", "class": "tap", "onClick": $v.toggleAvis, "aria-expanded": $v.avisOpen, "style": "height: 48px; padding: 0 22px; border-radius: 999px; background: rgba(22,26,36,0.94); border: 1px solid rgba(255,255,255,0.16); color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: 0 12px 30px rgba(0,0,0,0.45); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);" },
                  $t($v.avisBtn)
                )
              )
            )
          ),
          $h("section", { "class": "dk", "id": "faq", "aria-labelledby": "faq-t", "style": "position: relative; padding: 24px 20px 72px; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF; display: flex; flex-direction: column; gap: 14px;" },
            $h("div", { "style": "border-top: 1px solid rgba(255,255,255,0.08); padding-top: 56px; display: flex; flex-direction: column; gap: 14px;" },
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #9AA3B2;" },
                $h("span", { "style": "color: #4C9AFF;" },
                  "["
                ),
                " ", $T("FAQ", "FAQ"), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  "]"
                )
              ),
              $h("h2", { "id": "faq-t", "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 34px; line-height: 1.05; letter-spacing: -0.045em;" },
                $T("Les questions", "Frequently asked"), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  $T("fréquentes", "questions")
                ),
                "."
              )
            ),
            $h("div", { "style": "margin-top: 10px; display: flex; flex-direction: column; gap: 8px;" },
              ($l($v.faqs)).map((f) => [
                $h("div", { "style": `border-radius: 18px; background: ${$t(f?.bg)}; border: 1px solid ${$t(f?.border)}; transition: background 0.35s ease, border-color 0.35s ease;` },
                  $h("button", { "type": "button", "onClick": f?.toggle, "aria-expanded": f?.open, "style": "width: 100%; min-height: 60px; background: transparent; border: 0; padding: 16px 18px; box-sizing: border-box; display: flex; align-items: center; gap: 14px; font: inherit; color: #FFFFFF; text-align: left; cursor: pointer;" },
                    $h("span", { "style": "flex: 1 1 auto; font-size: 16px; font-weight: 500; line-height: 1.35;" },
                      $t(f?.q)
                    ),
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 18 18", "aria-hidden": "true", "style": `flex-shrink: 0; transform: ${$t(f?.rot)}; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                      $h("path", { "d": "M4.5 7l4.5 4.5L13.5 7", "fill": "none", "stroke": f?.chev, "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("div", { "style": `display: grid; grid-template-rows: ${$t(f?.rows)}; transition: grid-template-rows 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                    $h("div", { "style": "overflow: hidden;" },
                      $h("p", { "style": "margin: 0; padding: 0 18px 18px; font-size: 15px; line-height: 1.6; color: #B7BECA;" },
                        $t(f?.a)
                      )
                    )
                  )
                )
              ])
            ),
            $h("p", { "style": "margin: 10px 0 0; font-size: 15px; color: #9AA3B2;" },
              $T("Une autre question ?", "Still have a question?"), " ",
              $h("a", { "href": $p("/mentions-legales#contact"), "style": "color: #FFFFFF; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: rgba(255,255,255,0.35);" },
                $T("Écris-nous", "Email us")
              )
            )
          )
        ),
        $h("footer", { "class": "dk", "style": "position: relative; overflow: hidden; flex: 1 0 auto; display: flex; flex-direction: column; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF; border-top: 1px solid rgba(255,255,255,0.08);" },
          $h("div", { "style": "flex: 1 0 auto; padding: 48px 20px 24px; display: flex; flex-direction: column; gap: 40px;" },
            $h("div", { "style": "position: relative; overflow: hidden; border-radius: 26px; padding: 30px 22px 22px; background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.015)); border: 1px solid rgba(255,255,255,0.10); box-shadow: inset 0 1px 0 rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 14px;" },
              $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 90%; top: 30%; width: 520px; height: 520px; border-radius: 50%; background: conic-gradient(from 0deg, transparent 0deg, transparent 290deg, rgba(76,154,255,0.04) 300deg, rgba(76,154,255,0.30) 360deg); animation: lpm-spinC 8s linear infinite; pointer-events: none;" }),
              $h("span", { "style": "position: relative; font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #9AA3B2;" },
                $h("span", { "style": "color: #4C9AFF;" },
                  "["
                ),
                " ", $T("DERNIER APPEL", "LAST CALL"), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  "]"
                )
              ),
              $h("h2", { "style": "position: relative; margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 32px; line-height: 1.05; letter-spacing: -0.045em;" },
                $T("Ta prochaine app explose déjà sur les réseaux.", "Your next app is already blowing up on social.")
              ),
              $h("p", { "style": "position: relative; margin: 0; font-size: 16px; color: #9AA3B2;" },
                $T("Trouve-la avant les autres.", "Find it before everyone else.")
              ),
              $h("a", { "href": $p("/inscription"), "class": "tap", "style": "position: relative; margin-top: 8px; display: flex; align-self: center; width: -webkit-fit-content; width: fit-content; margin-left: auto; margin-right: auto; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Trouver mon app", "Find my app"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            $h("div", { "style": "display: flex; flex-direction: column; gap: 12px;" },
              $h("a", { "href": "#top", "style": "display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #FFFFFF;" },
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
            $h("div", { "role": "dialog", "aria-modal": "true", "aria-label": $T("Menu", "Menu"), "style": "margin: 10px 12px 0; border-radius: 28px; background: rgba(255,255,255,0.97); box-shadow: 0 30px 70px rgba(16,24,40,0.28); padding: 6px 6px 16px; animation: lpm-sheetDown 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;" },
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
