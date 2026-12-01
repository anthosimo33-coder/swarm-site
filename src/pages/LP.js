// Généré par scripts/dc2preact.py depuis design/LP.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $loc, $lang, $langOn, $goLang } from '../runtime.js';

export default class LP extends DCLogic {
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
      // 1 600 pixels réels ou en mode économie de données.
      const small = window.innerWidth * (window.devicePixelRatio || 1) < 1600 || !!(navigator.connection && navigator.connection.saveData);
      if (small) film.src = this.filmVals().filmSrc720;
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
    const blue = this.props.blue ?? '#0B6FE0';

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
    const words = [$T('une app de couple', "a couples app"), $T('une app pour les études', "a study app"), $T('une app de séduction IA', "an AI rizz app"), $T('une app de foi', "a faith app"), $T('une app de sport', "a fitness app")];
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

    const pos = (deg) => {
      const a = deg * Math.PI / 180;
      return { x: (50 + 50 * Math.sin(a)).toFixed(2) + '%', y: (50 - 50 * Math.cos(a)).toFixed(2) + '%' };
    };
    const styles = [
      { bg: '#111216', ink: '#FFFFFF' },
      { bg: '#FFFFFF', ink: '#111216' },
      { bg: blue, ink: '#FFFFFF' },
      { bg: '#3D4450', ink: '#FFFFFF' }
    ];
    const mkO = (list) => list.map((x) => Object.assign({ t: x[0], icon: ICON[x[0]] }, pos(x[1])));
    const bgs = [
      'linear-gradient(150deg, #5A2E45 0%, #16090F 55%, #3A1D2C 100%)',
      'linear-gradient(150deg, #28405E 0%, #0B1424 55%, #1B2C44 100%)',
      'linear-gradient(150deg, #4B3A33 0%, #1A1412 55%, #2E241F 100%)',
      'linear-gradient(150deg, #2F4A3A 0%, #0B140F 55%, #203328 100%)',
      'linear-gradient(150deg, #4A3F6E 0%, #120E1F 55%, #2E2747 100%)',
      'linear-gradient(150deg, #6A4A2B 0%, #170F08 55%, #43301C 100%)'
    ];
    const thumbViews = [$T('5,6 M', "5.6M"), $T('2,6 M', "2.6M"), $T('2,6 M', "2.6M"), $T('2,4 M', "2.4M"), $T('2,3 M', "2.3M"), $T('2,0 M', "2.0M"), $T('1,2 M', "1.2M"), $T('809 k', "809K")];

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
    const N = arcData.length;
    const D = 106;
    let best = 0;
    let bestD = 2;
    const arc = arcData.map((d, i) => {
      const ph0 = ((0.5 - i / N) % 1 + 1) % 1;
      const ph = (ph0 + el / 1000 / D) % 1;
      const dist = Math.abs(ph - 0.5);
      if (dist < bestD) { bestD = dist; best = i; }
      return {
        app: d[0], views: d[2], handle: d[3], img: d[6], icon: ICON[d[0]],
        bg: bgs[i % bgs.length],
        dur: (8 + (i % 4) * 3) + 's',
        delay: '-' + (ph0 * D).toFixed(2) + 's'
      };
    });
    const c = arcData[best];

// Avis de membres (donnés par le fondateur le 19/11), mot pour mot ; prénom seul. Une colonne = 3 avis de longueurs différentes.
    const briefs = [
      [$T('« Je cherchais une idée depuis des mois et je tournais en rond. J’ai choisi les États-Unis, la niche beauté, et je suis tombé sur une app qui faisait beaucoup de vues par vidéo. Personne ne la faisait encore en français, donc j’ai foncé. »', "“I’d been looking for an idea for months and going in circles. I picked the US and the beauty niche, and found an app pulling tons of views per video. Nobody was doing it in French yet, so I went for it.”"), 'Mattheo', ''],
      [$T('« Avant, je passais mes soirées à scroller TikTok sans rien noter. Maintenant, j’ouvre Kopycat 30 minutes le matin et je sais ce qui marche. »', "“I used to spend my evenings scrolling TikTok without writing anything down. Now I open Kopycat for 30 minutes in the morning and I know what works.”"), 'Luis', ''],
      [$T('« C’est juste génial, merci, on voit tout. »', "“It’s just amazing, thank you. You can see everything.”"), 'David', ''],
      [$T('« Ce qui m’a surpris, c’est le nombre de comptes derrière une seule app. Astra AI tourne avec 200 comptes actifs alors que j’en imaginais vingt. Ça m’a fait revoir tout mon plan de recrutement. »', "“What surprised me was how many accounts are behind a single app. Astra AI runs on 200 active accounts when I pictured twenty. It made me rethink my whole recruiting plan.”"), 'Lucien', ''],
      [$T('« Si t’hésites, prends un mois et regarde juste les apps qui explosent dans ton pays. Tu vas voir qu’il y a de la place partout. »', "“If you’re on the fence, take one month and just look at the apps blowing up in your country. You’ll see there’s room everywhere.”"), 'Elio', ''],
      [$T('« Le gain de temps et d’argent est massif, le produit est top. »', "“It saves a massive amount of time and money. The product is great.”"), 'Dimitri', ''],
      [$T('« Je n’aurais jamais testé l’Amérique du Sud. Kopycat m’a montré que les apps d’études y explosaient avec des formats très simples. On a lancé une version locale, résultat on a triplé notre CA. »', "“I never would have tried South America. Kopycat showed me study apps were blowing up there with really simple formats. We launched a local version and tripled our revenue.”"), 'Julien', ''],
      [$T('« J’ai repris un format qui tournait sur l’app d’un concurrent. Ma première vidéo a fait 54k vues et j’ai eu une centaine de téléchargements dans la semaine. »', "“I took a format that was working for a competitor’s app. My first video got 54K views and I got about a hundred downloads that week.”"), 'Lucas', ''],
      [$T('« Ma routine, c’est de filtrer par marché, de regarder les vidéos repérées dans leurs premières heures, puis les hooks. Comme ça, je vois un format avant qu’il soit saturé. »', "“My routine: filter by market, watch the videos spotted in their first hours, then the hooks. That way I catch a format before it’s saturated.”"), 'Eric', '']
    ];
    const avis = [0, 1, 2].map((ci) => {
      const cards = [];
      for (let r = 0; r < 3; r++) {
        const b = briefs[(ci * 3 + r) % briefs.length];
        const featured = (ci + r) % 4 === 1;
        cards.push({
          q: b[0], name: b[1], role: b[2],
          border: featured ? 'rgba(76,154,255,0.45)' : 'rgba(255,255,255,0.09)',
          glow: featured ? '0 0 0 4px rgba(76,154,255,0.06), 0 24px 60px rgba(11,111,224,0.18)' : '0 20px 50px rgba(0,0,0,0.30)'
        });
      }
      return { cards: cards.concat(cards), anim: (ci % 2 === 0 ? 'lp-colUp ' : 'lp-colDown ') + (52 + ci * 9) + 's linear infinite' };
    });

    const open = st.open === undefined ? 0 : st.open;
    const faqData = [
      [$T('Ça marche sur quels marchés ?', "Which markets does it cover?"), $T('Sur tous : choisis un pays ou une langue, tu vois les apps, les formats et les créateurs qui y explosent en ce moment.', "All of them. Pick a country or a language and see the apps, formats and creators blowing up there right now.")],
      [$T('Je débute, est-ce que c’est pour moi ?', "I’m just starting out. Is this for me?"), $T('Oui. Tu choisis un marché et une niche, Kopycat te montre les apps et les formats qui y explosent en ce moment, et les créateurs qui les portent. Pas besoin de savoir coder.', "Yes. Pick a market and a niche, and Kopycat shows you the apps and formats blowing up there right now, plus the creators driving them. No coding needed.")],
      [$T('C’est légal de copier une app ?', "Is it legal to copy an app?"), $T('Copier une niche, un modèle, une stratégie de contenu : oui, tout le marché le fait. Copier une marque ou du code : non, et on ne t’y aide pas.', "Copying a niche, a business model or a content strategy: yes, the whole market does it. Copying a brand or code: no, and we won’t help you do it.")],
      [$T('Les données sont à jour ?', "Is the data up to date?"), $T('Les comptes sont relus en continu, et une vidéo qui explose est repérée dès ses premières heures.', "Accounts are re-checked around the clock, and a video that’s blowing up gets spotted in its first hours.")],
      [$T('Y a-t-il une limite d’utilisation ?', "Are there usage limits?"), $T('Non. Avec Pro, tu as toutes les apps, tous les marchés, toutes les fiches et toutes les vidéos, sans limite.', "No. Pro gets you every app, every market, every breakdown and every video, with no limits.")],
      [$T('Je peux annuler à tout moment ?', "Can I cancel anytime?"), $T('Oui, en un clic depuis ton compte. Aucun engagement sur l’offre mensuelle.', "Yes, in one click from your account. No commitment on the monthly plan.")]
    ];
    const faqs = faqData.map((d, i) => {
      const on = open === i;
      return {
        q: d[0], a: d[1], open: on,
        rows: on ? '1fr' : '0fr',
        bg: on ? 'linear-gradient(180deg, rgba(76,154,255,0.12), rgba(76,154,255,0.04))' : 'rgba(255,255,255,0.03)',
        border: on ? 'rgba(76,154,255,0.45)' : 'rgba(255,255,255,0.08)',
        shadow: on ? '0 0 0 4px rgba(76,154,255,0.08), 0 20px 50px rgba(11,111,224,0.20), inset 0 1px 0 rgba(255,255,255,0.08)' : 'inset 0 1px 0 rgba(255,255,255,0.04)',
        rot: on ? 'rotate(180deg)' : 'rotate(0deg)',
        chev: on ? '#4C9AFF' : '#9AA3B2',
        toggle: () => this.setState({ open: on ? -1 : i })
      };
    });

    const ticks = [
      { app: 'Luv or Pop', text: $T('repérée à H+26', "spotted 26h in") },
      { app: 'Love8', text: $T('+69 comptes', "+69 accounts") },
      { app: 'Astra AI', text: $T('une vidéo à 2 333× sa normale', "a video at 2,333× its usual views") },
      { app: 'DJ Kartier', text: $T('repérée à H+43', "spotted 43h in") }
    ];
    const mkCol = (title, links) => ({ title, links: links.map((l) => ({ t: l[0], href: l[1] })) });

    // Navbar : méga-menu de « Produit »
    const menuOpen = !!st.menu;
    const ic = {
      apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      videos: 'M4 5h16v14H4zM10 9l5 3-5 3z',
      radar: 'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6',
      createurs: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
      alertes: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0'
    };
    const menu = [
      { t: $T('Apps qui explosent', "Apps blowing up"), sub: $T('En ce moment, sur n’importe quel marché', "Right now, in any market"), href: '#produit', d: ic.apps },
      { t: $T('Formats qui explosent', "Formats blowing up"), sub: $T('Les hooks, les sons et les formats qui font les vues', "The hooks, sounds and formats that drive views"), href: '#exemple', d: ic.videos },
      { t: $T('Créateurs', "Creators"), sub: $T('Les comptes qui font exploser chaque app', "The accounts making every app blow up"), href: '#produit', d: ic.createurs }
    ];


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
      blue,
      menuOpen,
      menu,
      prodBg: menuOpen ? 'rgba(255,255,255,0.90)' : 'transparent',
      chev: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
      toggleMenu: () => this.setState({ menu: !menuOpen }),
      closeMenu: () => this.setState({ menu: false }),
      typed: w.slice(0, Math.max(0, n)),
      q: search.q, ph: search.ph, animO: search.animO, onQ: search.onQ, onFocus: search.onFocus, onBlur: search.onBlur, submitSearch: search.submitSearch,
      niches: [{ t: $T('Couple', "Couples") }, { t: $T('Études', "Study") }, { t: $T('Séduction IA', "AI Rizz") }, { t: $T('Foi', "Faith") }, { t: $T('Sport', "Fitness") }, { t: $T('IA & productivité', "AI & Productivity") }],
      o1: mkO([['Astra AI', 300], ['Luv or Pop', 60]]),
      o2: mkO([['Love8', 320], ['Praktika', 20], ['Plug AI', 75]]),
      o3: mkO([['Knowunity', 295], ['Flo', 335], ['DJ Kartier', 15], ['Creed', 55]]),
      thumbs: [
        { v: $T('2,7 M', "2.7M"), img: '/media/v-7700392351268752661.jpg' },
        { v: $T('2,6 M', "2.6M"), img: '/media/v-7697654738124442896.jpg' },
        { v: $T('2,4 M', "2.4M"), img: '/media/v-7697326930328030497.jpg' },
        { v: $T('2,3 M', "2.3M"), img: '/media/v-7702743575934684437.jpg' },
        { v: $T('2,0 M', "2.0M"), img: '/media/v-7705368869250075925.jpg' },
        { v: $T('1,9 M', "1.9M"), img: '/media/v-7696248791560703252.jpg' },
        { v: $T('1,9 M', "1.9M"), img: '/media/v-7705929733220994337.jpg' },
        { v: $T('1,2 M', "1.2M"), img: '/media/v-7704074126801046804.jpg' }
      ],
      pills: [{ t: $T('+{apps} apps, +{accounts} comptes', "{apps}+ apps, {accounts}+ accounts", rs) }, { t: $T('Tous les marchés', "Every market") }, { t: $T('En ce moment, en continu', "Right now, around the clock") }, { t: $T('Les créateurs derrière chaque app', "The creators behind every app") }],
      arc,
      cur: { app: c[0], label: c[4], value: c[5] },
      avis,
      faqs,
      tick: ticks[Math.floor(el / 3200) % ticks.length],
      tickO: (el % 3200) < 2900 ? 1 : 0,
      cols: [
        mkCol($T('Produit', "Product"), [[$T('Comment ça marche', "How it works"), '#produit'], [$T('Exemple', "Example"), '#exemple'], [$T('Tarifs', "Pricing"), $p('/tarifs')], ['FAQ', '#faq']]),
        mkCol($T('Fonctionnalités', "Features"), [[$T('Apps qui explosent', "Apps blowing up"), '#produit'], [$T('Formats qui explosent', "Formats blowing up"), '#exemple'], [$T('Hooks qui gagnent', "Winning hooks"), '#exemple'], [$T('Créateurs derrière chaque app', "Creators behind every app"), '#produit'], [$T('Tous les marchés', "Every market"), '#produit']]),
        mkCol($T('Légal', "Legal"), [[$T('CGV', "Terms"), '/cgv'], [$T('Confidentialité', "Privacy"), '/confidentialite'], [$T('Mentions légales', "Legal notice"), '/mentions-legales'], [$T('Contact', "Contact"), '/mentions-legales#contact']])
      ]
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "style": "position: relative; display: flex; flex-direction: column; min-height: 100vh; background: linear-gradient(180deg, #B9DCFF 0px, #DCEDFF 440px, #EEF4FB 820px, #F5F6F8 1260px, #F3F3F5 1560px); font-family: Inter, system-ui, sans-serif; color: #111216; font-size: 16px; line-height: 1.5; overflow-x: clip;" },
        $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 0; right: 0; top: 0; height: 1500px; overflow: hidden; pointer-events: none;" },
          $h("div", { "style": "position: absolute; left: 4%; top: 140px; width: 640px; height: 640px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,0.80), transparent); animation: lp-driftA 18s ease-in-out infinite;" }),
          $h("div", { "style": "position: absolute; right: 2%; top: 20px; width: 600px; height: 600px; border-radius: 50%; background: radial-gradient(closest-side, rgba(76,154,255,0.28), transparent); animation: lp-driftB 15s ease-in-out infinite;" }),
          $h("div", { "style": "position: absolute; inset: 0; background-image: linear-gradient(rgba(11,111,224,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(11,111,224,0.06) 1px, transparent 1px); background-size: 64px 64px; -webkit-mask-image: radial-gradient(48% 38% at 50% 26%, #000, transparent); mask-image: radial-gradient(48% 38% at 50% 26%, #000, transparent);" })
        ),
        $h("header", { "style": "position: sticky; top: 0; z-index: 50; padding: 22px 24px 0;" },
          ($v.bfOn) ? [
            $h("a", { "href": $p("/tarifs"), "class": "bfb", "aria-label": $T("Black Friday : jusqu’à −50 % sur l’abonnement annuel, fin dans {0}", "Black Friday: up to 50% off the yearly plan, ends in {0}", [$t($v.bfTime)]), "style": "display: flex; align-items: center; justify-content: center; gap: 12px; margin: -22px -24px 14px; height: 42px; padding: 0 16px; background: #0B0E14; border-bottom: 1px solid rgba(255,255,255,0.07); color: #C9CED8; font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap; overflow: hidden;" },
              $h("svg", { "width": "16", "height": "18", "viewBox": "0 0 20 23", "aria-hidden": "true", "style": "flex-shrink: 0; filter: drop-shadow(0 0 6px rgba(255,122,61,0.55));" },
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
                $T("Jusqu’à", "Up to"), " ",
                $h("span", { "style": "color: #FF8A4C; font-weight: 700;" },
                  $T("−50 %", "−50%")
                ),
                " ", $T("sur l’abonnement annuel", "off the yearly plan")
              ),
              $h("span", { "aria-hidden": "true", "style": "color: #3A4150;" },
                "•"
              ),
              $h("span", { "style": "color: #8A93A3;" },
                $T("Fin dans", "Ends in"), " ",
                $h("span", { "style": "color: #E6E9EF; font-variant-numeric: tabular-nums;" },
                  $t($v.bfTime)
                )
              ),
              $h("span", { "aria-hidden": "true", "style": "color: #3A4150;" },
                "•"
              ),
              $h("span", { "class": "bfc", "style": "color: #FFFFFF; font-weight: 700; transition: color 0.2s ease;" },
                $T("J’en profite →", "Grab it →")
              )
            )
          ] : null,
          $h("div", { "style": "position: relative; max-width: 1240px; margin: 0 auto; display: flex; justify-content: center; align-items: center; gap: 10px; flex-wrap: wrap;" },
            $h("a", { "href": "#top", "style": "display: flex; align-items: center; gap: 9px; text-decoration: none; height: 52px; padding: 0 20px 0 16px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,0.58); border: 1px solid rgba(255,255,255,0.85); backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%); box-shadow: 0 8px 24px rgba(16,24,40,0.08), inset 0 1px 0 #FFFFFF;" },
              $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#0B6FE0" }),
                $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#0E0F12" }),
                $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#0E0F12" }),
                $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#0E0F12" }),
                $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#0E0F12" })
              ),
              $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-weight: 800; font-size: 21px; letter-spacing: -0.03em; color: #0E0F12;" },
                $T("kopycat", "kopycat")
              )
            ),
            $h("nav", { "aria-label": $T("Principal", "Main"), "style": "display: flex; align-items: center; gap: 4px; height: 52px; padding: 0 6px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,0.58); border: 1px solid rgba(255,255,255,0.85); backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%); box-shadow: 0 8px 24px rgba(16,24,40,0.08), inset 0 1px 0 #FFFFFF;" },
              $h("button", { "type": "button", "class": "nh", "onClick": $v.toggleMenu, "aria-expanded": $v.menuOpen, "style": `display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px 0 16px; border: 0; border-radius: 999px; background: ${$t($v.prodBg)}; color: #0E0F12; font: inherit; font-size: 15px; font-weight: 500; cursor: pointer;` },
                $T("Produit", "Product"),
                $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 12 12", "aria-hidden": "true", "style": `transform: ${$t($v.chev)}; transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                  $h("path", { "d": "M3 4.5l3 3 3-3", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              ),
              $h("a", { "href": "#exemple", "class": "nh", "style": "display: inline-flex; align-items: center; height: 40px; padding: 0 16px; border-radius: 999px; color: #4A4F57; text-decoration: none; font-size: 15px; font-weight: 500;" },
                $T("Exemple", "Example")
              ),
              $h("a", { "href": $p("/tarifs"), "class": "nh", "style": "display: inline-flex; align-items: center; height: 40px; padding: 0 16px; border-radius: 999px; color: #4A4F57; text-decoration: none; font-size: 15px; font-weight: 500;" },
                $T("Tarifs", "Pricing")
              ),
              $h("a", { "href": "#faq", "class": "nh", "style": "display: inline-flex; align-items: center; height: 40px; padding: 0 16px; border-radius: 999px; color: #4A4F57; text-decoration: none; font-size: 15px; font-weight: 500;" },
                $T("FAQ", "FAQ")
              )
            ),
            $h("div", { "style": "display: flex; align-items: center; gap: 4px; height: 52px; padding: 0 5px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,0.58); border: 1px solid rgba(255,255,255,0.85); backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%); box-shadow: 0 8px 24px rgba(16,24,40,0.08), inset 0 1px 0 #FFFFFF;" },
              $h("a", { "href": $p("/connexion"), "class": "nh", "style": "display: inline-flex; align-items: center; height: 42px; padding: 0 18px; border-radius: 999px; color: #0E0F12; text-decoration: none; font-size: 15px; font-weight: 600; white-space: nowrap;" },
                $T("Se connecter", "Log in")
              ),
              $h("a", { "href": $p("/inscription"), "class": "cta", "style": "display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 42px; box-sizing: border-box; padding: 0 4px 0 18px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 15px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Trouver mon app", "Find my app"),
                $h("span", { "aria-hidden": "true", "style": "width: 32px; height: 32px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            ($v.menuOpen) ? [
              $h("div", { "style": "position: absolute; top: calc(100% + 12px); left: 50%; width: 700px; max-width: calc(100vw - 48px); transform: translateX(-50%); box-sizing: border-box; border-radius: 24px; padding: 10px; background: rgba(255,255,255,0.72); border: 1px solid rgba(255,255,255,0.92); backdrop-filter: blur(26px) saturate(180%); -webkit-backdrop-filter: blur(26px) saturate(180%); box-shadow: 0 30px 70px rgba(16,24,40,0.20), inset 0 1px 0 #FFFFFF; display: flex; flex-wrap: wrap; gap: 10px; animation: lp-menuIn 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;" },
                $h("div", { "style": "flex: 1 1 320px; display: flex; flex-direction: column; gap: 2px;" },
                  ($l($v.menu)).map((m) => [
                    $h("a", { "href": $p($u(m?.href)), "class": "mi", "onClick": $v.closeMenu, "style": "display: flex; align-items: flex-start; gap: 14px; padding: 14px; border-radius: 16px; text-decoration: none;" },
                      $h("span", { "style": "width: 40px; height: 40px; border-radius: 12px; background: #EAF2FF; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;" },
                        $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": m?.d, "fill": "none", "stroke": $v.blue, "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $h("span", { "style": "display: flex; flex-direction: column; gap: 2px;" },
                        $h("span", { "style": "font-size: 15px; font-weight: 600; color: #0E0F12;" },
                          $t(m?.t)
                        ),
                        $h("span", { "style": "font-size: 13px; color: #4A4F57; line-height: 1.45;" },
                          $t(m?.sub)
                        )
                      )
                    )
                  ])
                ),
                $h("div", { "style": "flex: 0 0 220px; position: relative; border-radius: 18px; overflow: hidden; background: #111216; color: #FFFFFF; padding: 16px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; min-height: 236px;" },
                  $h("img", { "src": "/media/v-7705876324832791821.jpg", "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;" }),
                  $h("span", { "style": "position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.30), transparent 35%, transparent 50%, rgba(0,0,0,0.78));" }),
                  $h("span", { "style": "position: relative; align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.92); color: #111216; border-radius: 999px; padding: 3px 10px 3px 3px; font-size: 11px; font-weight: 700;" },
                    $h("img", { "src": "/media/app-luv-or-pop.jpg", "alt": "", "style": "width: 18px; height: 18px; border-radius: 5px; display: block;" }),
                    $T("Repérée à H+26", "Spotted 26h in")
                  ),
                  $h("span", { "style": "position: relative; display: flex; flex-direction: column;" },
                    $h("span", { "style": "font-size: 13px; color: #E4E7EC;" },
                      $T("Luv or Pop", "Luv or Pop")
                    ),
                    $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1;" },
                      $T("7,5 M vues", "7.5M views")
                    )
                  )
                )
              )
            ] : null
          )
        ),
        $h("section", { "id": "top", "style": "position: relative; z-index: 2; max-width: 1160px; margin: 0 auto; padding: 64px 24px 0; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 30px;" },
          $h("div", { "style": "display: inline-flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.60); border: 1px solid rgba(255,255,255,0.95); border-radius: 999px; padding: 8px 18px; font-size: 14px; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); animation: lp-blurIn 0.8s ease-out both;" },
            $h("span", { "style": `width: 8px; height: 8px; border-radius: 50%; background: ${$t($v.blue)}; animation: lp-pulse 1.8s infinite;` }),
            $h("span", null,
              $h("span", { "style": "font-weight: 600;" },
                $T("+{0} comptes", "{0}+ accounts", [$t($v.rs?.accounts)])
              ),
              " ", $T("passés au crible chaque jour", "screened every day")
            )
          ),
          $h("h1", { "style": "margin: 0; max-width: 1100px; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(44px, 6vw, 84px); line-height: 1.1; letter-spacing: -0.05em; animation: lp-blurIn 1s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: 0.15s;" },
            $T("Lance ton premier business en copiant une app", "Launch your first business by copying an app"),
            $h("span", { "aria-hidden": "true", "style": "display: inline-block; position: relative; vertical-align: -0.06em; width: 1.5em; height: 0.82em; margin: 0 0.14em;" },
              $h("span", { "style": "position: absolute; left: 0; top: 0; width: 0.82em; height: 0.82em; border-radius: 0.22em; background: #0E0F12; color: #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.08em 0.22em rgba(16,24,40,0.28); animation: lp-fanA 4s ease-in-out infinite;" },
                $h("img", { "src": "/media/app-astra-ai.jpg", "alt": "", "style": "width: 100%; height: 100%; display: block; border-radius: 0.22em; object-fit: cover;" })
              ),
              $h("span", { "style": `position: absolute; left: 0.34em; top: 0; width: 0.82em; height: 0.82em; border-radius: 0.22em; background: ${$t($v.blue)}; color: #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.08em 0.22em rgba(11,111,224,0.35); animation: lp-fanB 4s ease-in-out infinite;` },
                $h("img", { "src": "/media/app-love8.jpg", "alt": "", "style": "width: 100%; height: 100%; display: block; border-radius: 0.22em; object-fit: cover;" })
              ),
              $h("span", { "style": "position: absolute; left: 0.68em; top: 0; width: 0.82em; height: 0.82em; border-radius: 0.22em; background: #3D4450; color: #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 0.08em 0.22em rgba(16,24,40,0.28); animation: lp-fanC 4s ease-in-out infinite;" },
                $h("img", { "src": "/media/app-luv-or-pop.jpg", "alt": "", "style": "width: 100%; height: 100%; display: block; border-radius: 0.22em; object-fit: cover;" })
              )
            ),
            $T("qui explose en ce moment", "that’s blowing up right now"),
            $h("span", { "aria-hidden": "true", "style": `display: inline-flex; align-items: center; gap: 0.1em; vertical-align: 0.08em; margin-left: 0.16em; height: 0.74em; padding: 0 0.24em 0 0.18em; border-radius: 999px; background: ${$t($v.blue)}; color: #FFFFFF; box-shadow: 0 0.1em 0.3em rgba(11,111,224,0.35);` },
              $h("svg", { "viewBox": "0 0 40 20", "style": "height: 0.4em; width: 0.8em;" },
                $h("path", { "d": "M2 16 L12 11 L20 13 L30 5 L38 3", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "60", "style": "animation: lp-drawS 3.2s ease-in-out infinite;" })
              ),
              $h("span", { "style": "font-family: Inter, sans-serif; font-size: 0.3em; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap;" },
                $T("7,5 M vues", "7.5M views")
              )
            )
          ),
          $h("p", { "style": "margin: 0; max-width: 640px; font-size: 19px; line-height: 1.55; color: #3A3F47; animation: lp-blurIn 0.9s ease-out both; animation-delay: 0.35s;" },
            $T("Repère les apps et les formats qui explosent en ce moment sur les réseaux, sur n'importe quel marché, et les créateurs qui les font exploser.", "Spot the apps and formats blowing up on social right now, in any market, and the creators behind them."), " ",
            $h("span", { "style": "color: rgb(14, 15, 18); font-weight: 600" },
              $T("Tu copies ce qui marche, tu lances la tienne.", "Copy what works. Launch your own.")
            )
          ),
          $h("form", { "role": "search", "aria-label": $T("Trouver mon app", "Find my app"), "onSubmit": $v.submitSearch, "style": "margin: 0; width: 100%; max-width: 680px; display: flex; align-items: center; gap: 14px; padding: 8px 8px 8px 24px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,0.66); border: 1px solid rgba(255,255,255,0.98); backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); box-shadow: 0 24px 60px rgba(16,24,40,0.14), 0 0 0 6px rgba(255,255,255,0.35), inset 0 1px 0 #FFFFFF; color: #0E0F12; animation: lp-blurIn 0.9s ease-out both; animation-delay: 0.5s;" },
            $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 20 20", "aria-hidden": "true", "style": "flex-shrink: 0;" },
              $h("circle", { "cx": "9", "cy": "9", "r": "5.8", "fill": "none", "stroke": "#656B74", "stroke-width": "1.8" }),
              $h("path", { "d": "M13.4 13.4L17 17", "stroke": "#656B74", "stroke-width": "1.8", "stroke-linecap": "round" })
            ),
            $h("label", { "style": "position: relative; flex: 1 1 auto; min-width: 0; height: 48px; display: flex; align-items: center; cursor: text;" },
              $h("span", { "style": "position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;" },
                $T("Quelle app veux-tu lancer ?", "What app do you want to launch?")
              ),
              $h("input", { "type": "text", "name": "q", "value": $v.q, "onInput": $v.onQ, "onInput": $v.onQ, "onFocus": $v.onFocus, "onBlur": $v.onBlur, "placeholder": $v.ph, "autocomplete": "off", "enterkeyhint": "search", "style": "position: absolute; inset: 0; width: 100%; height: 100%; box-sizing: border-box; border: 0; outline: none; background: transparent; padding: 0; margin: 0; font-family: inherit; font-size: 17px; font-weight: 600; color: #0E0F12; -webkit-appearance: none; appearance: none;" }),
              $h("span", { "aria-hidden": "true", "style": `pointer-events: none; opacity: ${$t($v.animO)}; transition: opacity 0.2s ease; text-align: left; font-size: 17px; color: #656B74; white-space: nowrap; overflow: hidden;` },
                $T("Je veux lancer", "I want to launch"), " ",
                $h("span", { "style": "color: #0E0F12; font-weight: 600;" },
                  $t($v.typed)
                ),
                $h("span", { "style": `display: inline-block; width: 2px; height: 1.1em; background: ${$t($v.blue)}; vertical-align: -0.2em; margin-left: 2px; animation: lp-caret 1s steps(1) infinite;` })
              )
            ),
            $h("button", { "type": "submit", "class": "cta", "style": "flex-shrink: 0; cursor: pointer; margin: 0; font-family: inherit; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
              $T("Trouver mon app", "Find my app"),
              $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                  $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            )
          )
        ),
        $h("section", { "aria-label": $T("Vidéo de présentation", "Intro video"), "style": "position: relative; z-index: 2; padding: 64px 24px 0;" },
          $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 50%; top: 56%; width: 1200px; height: 600px; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.18), transparent); pointer-events: none;" }),
          $h("div", { "style": "position: relative; max-width: 1160px; margin: 0 auto; padding: 10px; border-radius: 36px; background: linear-gradient(180deg, #1C2230 0%, #0B0E15 100%); box-shadow: 0 2px 4px rgba(16,24,40,0.10), 0 50px 110px rgba(16,24,40,0.28), inset 0 1px 0 rgba(255,255,255,0.12); animation: lp-blurIn 1s ease-out both; animation-delay: 0.7s;" },
            $h("div", { "data-film": "", "style": "position: relative; aspect-ratio: 16 / 9; border-radius: 27px; overflow: hidden; background: #05070C;" },
              $h("video", { "src": $u($v.filmSrc), "poster": $u($v.filmPoster), "muted": $v.filmMuted, "loop": $v.filmOn, "playsinline": "", "preload": "none", "aria-label": $T("Film de présentation de Kopycat, 1 minute", "Kopycat intro film, 1 minute"), "style": "display: block; width: 100%; height: 100%; object-fit: cover;" }),
              $h("button", { "type": "button", "onClick": $v.toggleSound, "aria-pressed": $v.soundOn, "style": "position: absolute; top: 22px; right: 22px; display: inline-flex; align-items: center; gap: 10px; height: 42px; padding: 0 18px 0 14px; border: 0; border-radius: 999px; background: rgba(14,15,18,0.45); color: #FFFFFF; font-family: inherit; font-size: 15px; font-weight: 500; cursor: pointer; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M4 9h4l5-4v14l-5-4H4z", "fill": "#FFFFFF" }),
                  $h("path", { "d": "M17 9.5l4 5M21 9.5l-4 5", "stroke": "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round", "style": `opacity: ${$t($v.muteIco)};` }),
                  $h("path", { "d": "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", "stroke": "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round", "fill": "none", "style": `opacity: ${$t($v.soundIco)};` })
                ),
                $t($v.soundLabel)
              )
            )
          )
        ),
        $h("section", { "aria-label": $T("Plateformes incluses", "Platforms included"), "style": "position: relative; z-index: 2; padding: 44px 24px 104px; display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center;" },
          $h("span", { "style": "font-size: 18px; color: #4A4F57;" },
            $T("Toutes les plateformes incluses", "Every platform included")
          ),
          $h("div", { "style": "display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 14px 44px; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; color: #0E0F12;" },
            $h("span", { "style": "display: inline-flex; align-items: center; gap: 12px;" },
              $h("svg", { "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z", "fill": "#25F4EE", "transform": "translate(-0.7 -0.7)" }),
                $h("path", { "d": "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z", "fill": "#FE2C55", "transform": "translate(0.7 0.7)" }),
                $h("path", { "d": "M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z", "fill": "#0E0F12" })
              ),
              $T("TikTok", "TikTok")
            ),
            $h("span", { "style": "display: inline-flex; align-items: center; gap: 12px;" },
              $h("svg", { "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("defs", null,
                  $h("linearGradient", { "id": "igD", "x1": "0", "y1": "1", "x2": "1", "y2": "0" },
                    $h("stop", { "offset": "0%", "stop-color": "#FEDA75" }),
                    $h("stop", { "offset": "30%", "stop-color": "#FA7E1E" }),
                    $h("stop", { "offset": "60%", "stop-color": "#D62976" }),
                    $h("stop", { "offset": "100%", "stop-color": "#4F5BD5" })
                  )
                ),
                $h("rect", { "x": "3", "y": "3", "width": "18", "height": "18", "rx": "5.5", "fill": "none", "stroke": "url(#igD)", "stroke-width": "2.2" }),
                $h("circle", { "cx": "12", "cy": "12", "r": "4.1", "fill": "none", "stroke": "url(#igD)", "stroke-width": "2.2" }),
                $h("circle", { "cx": "17.2", "cy": "6.8", "r": "1.3", "fill": "url(#igD)" })
              ),
              $T("Instagram", "Instagram")
            )
          )
        ),
        $h("div", { "id": "produit", "style": "background-color: #F3F3F5; background-image: repeating-linear-gradient(135deg, rgba(14,15,18,0.05) 0 1px, transparent 1px 9px);" },
          $h("div", { "style": "max-width: 1320px; margin: 0 auto; background: #FAFAFA; border-left: 1px solid #E6E6EA; border-right: 1px solid #E6E6EA; box-sizing: border-box;" },
            $h("section", { "style": "padding: 96px 72px 80px; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 40px 56px; border-top: 1px solid #E6E6EA;" },
              $h("div", { "style": "flex: 1 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 22px;" },
                $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 15px; letter-spacing: 0.04em; color: #5F656E;" },
                  $h("span", { "style": `color: ${$t($v.blue)};` },
                    "["
                  ),
                  " ", $T("RADAR", "RADAR"), " ",
                  $h("span", { "style": `color: ${$t($v.blue)};` },
                    "]"
                  )
                ),
                $h("h2", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(44px, 5.6vw, 84px); line-height: 1.02; letter-spacing: -0.05em;" },
                  $T("Les apps qui explosent, en ce moment.", "The apps blowing up, right now.")
                ),
                $h("p", { "style": "margin: 0; max-width: 700px; font-size: 20px; line-height: 1.55; color: #4A4F57;" },
                  $T("Plus de {0} apps et {1} comptes suivis en continu sur TikTok et Instagram, sur tous les marchés. Choisis un marché, une niche, et plonge dans les formats et les créateurs de n'importe quelle app.", "Over {0} apps and {1} accounts tracked around the clock on TikTok and Instagram, in every market. Pick a market and a niche, then dig into the formats and creators behind any app.", [$t($v.rs?.apps), $t($v.rs?.accounts)])
                )
              ),
              $h("a", { "href": $p("/inscription"), "class": "cta", "style": "display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Voir ce qui explose", "See what’s blowing up"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            $h("div", { "style": "border-top: 1px solid #E6E6EA; display: flex; flex-wrap: wrap;" },
              $h("div", { "style": "flex: 1 1 560px; min-width: 0; border-right: 1px solid #E6E6EA; padding: 40px 56px 52px; box-sizing: border-box; display: flex; flex-direction: column; gap: 32px;" },
                $h("div", { "aria-hidden": "true", "style": "position: relative; height: 460px; overflow: hidden;" },
                  $h("div", { "style": "position: absolute; left: 50%; top: 82%; width: 820px; height: 820px; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle, rgba(14,15,18,0.035) 0%, rgba(14,15,18,0.02) 45%, transparent 70%);" }),
                  $h("div", { "style": "position: absolute; left: 50%; top: 82%; width: 560px; height: 560px; transform: translate(-50%, -50%); border-radius: 50%; background: rgba(14,15,18,0.025);" }),
                  $h("div", { "style": "position: absolute; left: 50%; top: 82%; width: 320px; height: 320px; transform: translate(-50%, -50%); border-radius: 50%; background: rgba(14,15,18,0.03);" }),
                  $h("div", { "style": "position: absolute; left: 50%; top: 82%; width: 0; height: 0;" },
                    $h("div", { "style": "position: absolute; left: -160px; top: -160px; width: 320px; height: 320px; animation: lp-spin 46s linear infinite;" },
                      ($l($v.o1)).map((b) => [
                        $h("div", { "style": `position: absolute; left: ${$t(b?.x)}; top: ${$t(b?.y)}; transform: translate(-50%, -50%);` },
                          $h("div", { "style": "width: 60px; height: 60px; border-radius: 18px; border: 3px solid #FFFFFF; box-sizing: border-box; overflow: hidden; background: #FFFFFF; box-shadow: 0 10px 24px rgba(16,24,40,0.16); animation: lp-spinRev 46s linear infinite;" },
                            $h("img", { "loading": "lazy", "decoding": "async", "src": $u(b?.icon), "alt": b?.t, "style": "width: 100%; height: 100%; display: block; object-fit: cover;" })
                          )
                        )
                      ])
                    ),
                    $h("div", { "style": "position: absolute; left: -280px; top: -280px; width: 560px; height: 560px; animation: lp-spinRev 70s linear infinite;" },
                      ($l($v.o2)).map((b) => [
                        $h("div", { "style": `position: absolute; left: ${$t(b?.x)}; top: ${$t(b?.y)}; transform: translate(-50%, -50%);` },
                          $h("div", { "style": "width: 60px; height: 60px; border-radius: 18px; border: 3px solid #FFFFFF; box-sizing: border-box; overflow: hidden; background: #FFFFFF; box-shadow: 0 10px 24px rgba(16,24,40,0.16); animation: lp-spin 70s linear infinite;" },
                            $h("img", { "loading": "lazy", "decoding": "async", "src": $u(b?.icon), "alt": b?.t, "style": "width: 100%; height: 100%; display: block; object-fit: cover;" })
                          )
                        )
                      ])
                    ),
                    $h("div", { "style": "position: absolute; left: -410px; top: -410px; width: 820px; height: 820px; animation: lp-spin 96s linear infinite;" },
                      ($l($v.o3)).map((b) => [
                        $h("div", { "style": `position: absolute; left: ${$t(b?.x)}; top: ${$t(b?.y)}; transform: translate(-50%, -50%);` },
                          $h("div", { "style": "width: 60px; height: 60px; border-radius: 18px; border: 3px solid #FFFFFF; box-sizing: border-box; overflow: hidden; background: #FFFFFF; box-shadow: 0 10px 24px rgba(16,24,40,0.16); animation: lp-spinRev 96s linear infinite;" },
                            $h("img", { "loading": "lazy", "decoding": "async", "src": $u(b?.icon), "alt": b?.t, "style": "width: 100%; height: 100%; display: block; object-fit: cover;" })
                          )
                        )
                      ])
                    ),
                    $h("div", { "style": `position: absolute; left: -48px; top: -48px; width: 96px; height: 96px; border-radius: 50%; background: linear-gradient(180deg, #4C9AFF 0%, ${$t($v.blue)} 100%); box-shadow: 0 0 0 10px rgba(11,111,224,0.08), 0 22px 50px rgba(11,111,224,0.45), inset 0 1px 0 rgba(255,255,255,0.5); display: flex; align-items: center; justify-content: center;` },
                      $h("svg", { "width": "44", "height": "44", "viewBox": "0 0 24 24" },
                        $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.75" }),
                        $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.75" }),
                        $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.75" }),
                        $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.75" })
                      )
                    )
                  )
                ),
                $h("div", { "style": "display: flex; flex-direction: column; gap: 10px;" },
                  $h("h3", { "style": "margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.02em;" },
                    $T("Les apps qui explosent, marché par marché", "The apps blowing up, market by market")
                  ),
                  $h("p", { "style": "margin: 0; font-size: 19px; line-height: 1.55; color: #4A4F57;" },
                    $T("Chaque jour, les apps qui décollent sur les réseaux dans chaque pays, avec leurs comptes et leurs vidéos. Tu les vois avant tout le monde.", "Every day, the apps taking off on social in every country, with their accounts and their videos. You see them before anyone else.")
                  )
                )
              ),
              $h("div", { "style": "flex: 1 1 560px; min-width: 0; padding: 40px 56px 52px; box-sizing: border-box; display: flex; flex-direction: column; gap: 32px;" },
                $h("div", { "aria-hidden": "true", "style": "height: 460px; background: #FFFFFF; border: 1px solid #E6E6EA; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 20px 50px rgba(16,24,40,0.06);" },
                  $h("div", { "style": "height: 46px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; border-bottom: 1px solid #F0F0F3;" },
                    $h("span", { "style": `width: 26px; height: 26px; border-radius: 8px; background: ${$t($v.blue)}; display: inline-flex; align-items: center; justify-content: center;` },
                      $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24" },
                        $h("circle", { "cx": "5", "cy": "8", "r": "2.4", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "11", "cy": "5", "r": "2.4", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "17", "cy": "8", "r": "2.4", "fill": "#FFFFFF" }),
                        $h("circle", { "cx": "11", "cy": "16", "r": "2.4", "fill": "#FFFFFF" })
                      )
                    ),
                    $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px; background: #F4F5F7; border-radius: 8px; padding: 4px 14px; font-size: 12px; color: #5F656E;" },
                      $T("kopycat.app/apps/astra-ai", "kopycat.app/apps/astra-ai")
                    ),
                    $h("span", { "style": "width: 26px;" })
                  ),
                  $h("div", { "style": "flex: 1 1 auto; display: flex; min-height: 0;" },
                    $h("div", { "style": "width: 44px; flex-shrink: 0; border-right: 1px solid #F0F0F3; display: flex; flex-direction: column; align-items: center; gap: 16px; padding-top: 16px;" },
                      $h("span", { "style": "width: 16px; height: 16px; border-radius: 4px; background: #E3E5E9;" }),
                      $h("span", { "style": `width: 16px; height: 16px; border-radius: 4px; background: ${$t($v.blue)};` }),
                      $h("span", { "style": "width: 16px; height: 16px; border-radius: 4px; background: #E3E5E9;" }),
                      $h("span", { "style": "width: 16px; height: 16px; border-radius: 4px; background: #E3E5E9;" })
                    ),
                    $h("div", { "style": "flex: 1 1 auto; min-width: 0; padding: 16px; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 16px;" },
                      $h("div", { "style": "display: flex; flex-direction: column; gap: 10px; min-width: 0;" },
                        $h("div", { "style": "display: flex; justify-content: space-between; align-items: center; gap: 8px;" },
                          $h("span", { "style": "font-size: 14px; color: #4A4F57;" },
                            $T("Sa meilleure vidéo", "Its top video")
                          ),
                          $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 16px;" },
                            $h("span", { "style": `width: 7px; height: 7px; border-radius: 50%; background: ${$t($v.blue)}; animation: lp-pulse 1.8s infinite;` }),
                            $T("2,0 M", "2.0M")
                          )
                        ),
                        $h("svg", { "viewBox": "0 0 360 150", "width": "100%", "height": "170", "preserveAspectRatio": "none" },
                          $h("defs", null,
                            $h("linearGradient", { "id": "lpA", "x1": "0", "y1": "0", "x2": "0", "y2": "1" },
                              $h("stop", { "offset": "0%", "stop-color": "#0B6FE0", "stop-opacity": "0.22" }),
                              $h("stop", { "offset": "100%", "stop-color": "#0B6FE0", "stop-opacity": "0" })
                            )
                          ),
                          $h("path", { "d": "M0 109.4 C 25 108.5, 35 107.6, 51.4 107.1 S 110 92, 144 85.4 S 300 30, 360 19.4 L 360 150 L 0 150 Z", "fill": "url(#lpA)", "style": "animation: lp-areaIn 7s ease-in-out infinite;" }),
                          $h("path", { "d": "M0 109.4 C 25 108.5, 35 107.6, 51.4 107.1 S 110 92, 144 85.4 S 300 30, 360 19.4", "fill": "none", "stroke": $v.blue, "stroke-width": "2.5", "stroke-linecap": "round", "stroke-dasharray": "520", "style": "animation: lp-draw 7s ease-in-out infinite;" })
                        ),
                        $h("div", { "style": "display: flex; justify-content: space-between; font-size: 11px; color: #5F656E;" },
                          $h("span", null,
                            $T("1,76 M à H+79", "1.76M by hour 79")
                          ),
                          $h("span", { "style": "font-weight: 700; color: #111216;" },
                            $T("2,0 M à H+114", "2.0M by hour 114")
                          )
                        ),
                        $h("div", { "style": "margin-top: auto; display: flex; flex-direction: column; gap: 8px; border-top: 1px solid #F0F0F3; padding-top: 12px;" },
                          $h("div", { "style": "display: flex; justify-content: space-between; font-size: 14px;" },
                            $h("span", { "style": "color: #4A4F57;" },
                              $T("Comptes actifs", "Active accounts")
                            ),
                            $h("span", { "style": "font-weight: 700;" },
                              "269 / 272"
                            )
                          ),
                          $h("span", { "style": "display: block; height: 6px; border-radius: 999px; background: #EEF0F3; overflow: hidden;" },
                            $h("span", { "style": `display: block; width: 98.9%; height: 6px; background: ${$t($v.blue)}; border-radius: 999px;` })
                          )
                        )
                      ),
                      $h("div", { "style": "display: flex; flex-direction: column; gap: 8px; min-width: 0;" },
                        $h("span", { "style": "font-size: 14px; color: #4A4F57;" },
                          $T("Son réseau", "Its network")
                        ),
                        $h("div", { "style": "display: flex; justify-content: space-between; align-items: center; background: #F6F7F9; border-radius: 10px; padding: 9px 12px; font-size: 13px;" },
                          $h("span", { "style": "color: #4A4F57;" },
                            $T("Comptes suivis", "Tracked accounts")
                          ),
                          $h("span", { "style": "font-weight: 700;" },
                            "272"
                          )
                        ),
                        $h("div", { "style": "display: flex; justify-content: space-between; align-items: center; background: #F6F7F9; border-radius: 10px; padding: 9px 12px; font-size: 13px;" },
                          $h("span", { "style": "color: #4A4F57;" },
                            $T("Vidéos / sem.", "Videos / wk")
                          ),
                          $h("span", { "style": "font-weight: 700;" },
                            $T("1 350", "1,350")
                          )
                        ),
                        $h("div", { "style": "display: flex; justify-content: space-between; align-items: center; margin-top: 6px;" },
                          $h("span", { "style": "font-size: 14px; color: #4A4F57;" },
                            $T("Vidéos qui explosent", "Videos blowing up")
                          ),
                          $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 14px;" },
                            $h("span", { "style": `width: 7px; height: 7px; border-radius: 50%; background: ${$t($v.blue)}; animation: lp-pulse 1.8s infinite;` }),
                            "225"
                          )
                        ),
                        $h("div", { "style": "display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;" },
                          ($l($v.thumbs)).map((t) => [
                            $h("span", { "style": "position: relative; aspect-ratio: 3 / 4; border-radius: 8px; overflow: hidden; background: #111216; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 3px; box-sizing: border-box; color: #FFFFFF; font-size: 9px; font-weight: 700;" },
                              $h("img", { "loading": "lazy", "decoding": "async", "src": $u(t?.img), "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;" }),
                              $h("span", { "style": "position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 45%, rgba(0,0,0,0.7));" }),
                              $h("span", { "style": "position: relative;" },
                                $t(t?.v)
                              )
                            )
                          ])
                        )
                      )
                    )
                  )
                ),
                $h("div", { "style": "display: flex; flex-direction: column; gap: 10px;" },
                  $h("h3", { "style": "margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.02em;" },
                    $T("Les créateurs et les formats derrière chaque app", "Every app’s creators and formats")
                  ),
                  $h("p", { "style": "margin: 0; font-size: 19px; line-height: 1.55; color: #4A4F57;" },
                    $T("Ses créateurs, ses vidéos qui explosent, ses hooks et ses sons. Tout ce qu'il faut pour la copier.", "Its creators, its videos blowing up, its hooks and its sounds. Everything you need to copy it.")
                  )
                )
              )
            ),
            $h("div", { "style": "border-top: 1px solid #E6E6EA; padding: 28px 40px; display: flex; flex-wrap: wrap; justify-content: center; gap: 16px;" },
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 12px; background: #FFFFFF; border: 1px solid #EDEDF0; border-radius: 14px; padding: 12px 20px; font-size: 17px; font-weight: 500; box-shadow: 0 6px 16px rgba(16,24,40,0.05);" },
                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 20 20", "aria-hidden": "true" },
                  $h("rect", { "x": "3", "y": "3", "width": "5.5", "height": "5.5", "rx": "1.5", "fill": $v.blue }),
                  $h("rect", { "x": "11.5", "y": "3", "width": "5.5", "height": "5.5", "rx": "1.5", "fill": $v.blue, "fill-opacity": "0.45" }),
                  $h("rect", { "x": "3", "y": "11.5", "width": "5.5", "height": "5.5", "rx": "1.5", "fill": $v.blue, "fill-opacity": "0.45" }),
                  $h("rect", { "x": "11.5", "y": "11.5", "width": "5.5", "height": "5.5", "rx": "1.5", "fill": $v.blue })
                ),
                $T("+{0} apps, +{1} comptes", "{0}+ apps, {1}+ accounts", [$t($v.rs?.apps), $t($v.rs?.accounts)])
              ),
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 12px; background: #FFFFFF; border: 1px solid #EDEDF0; border-radius: 14px; padding: 12px 20px; font-size: 17px; font-weight: 500; box-shadow: 0 6px 16px rgba(16,24,40,0.05);" },
                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 20 20", "aria-hidden": "true" },
                  $h("path", { "d": "M3 4h14l-5.5 6.5V16l-3-1.5v-4z", "fill": "none", "stroke": $v.blue, "stroke-width": "1.8", "stroke-linejoin": "round" })
                ),
                $T("Tous les marchés", "Every market")
              ),
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 12px; background: #FFFFFF; border: 1px solid #EDEDF0; border-radius: 14px; padding: 12px 20px; font-size: 17px; font-weight: 500; box-shadow: 0 6px 16px rgba(16,24,40,0.05);" },
                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 20 20", "aria-hidden": "true" },
                  $h("path", { "d": "M16 10a6 6 0 1 1-1.8-4.3", "fill": "none", "stroke": $v.blue, "stroke-width": "1.8", "stroke-linecap": "round" }),
                  $h("path", { "d": "M16 3.5v3.2h-3.2", "fill": "none", "stroke": $v.blue, "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $T("En ce moment, en continu", "Right now, around the clock")
              ),
              $h("span", { "style": "display: inline-flex; align-items: center; gap: 12px; background: #FFFFFF; border: 1px solid #EDEDF0; border-radius: 14px; padding: 12px 20px; font-size: 17px; font-weight: 500; box-shadow: 0 6px 16px rgba(16,24,40,0.05);" },
                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 20 20", "aria-hidden": "true" },
                  $h("path", { "d": "M3 15l4.5-4.5 3 3L17 7", "fill": "none", "stroke": $v.blue, "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" }),
                  $h("path", { "d": "M12.5 7H17v4.5", "fill": "none", "stroke": $v.blue, "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $T("Les créateurs derrière chaque app", "The creators behind every app")
              )
            )
          )
        ),
        $h("div", { "id": "exemple", "style": "background-color: #F3F3F5; background-image: repeating-linear-gradient(135deg, rgba(14,15,18,0.05) 0 1px, transparent 1px 9px); overflow: hidden;" },
          $h("div", { "style": "max-width: 1320px; margin: 0 auto; background: #FAFAFA; border-left: 1px solid #E6E6EA; border-right: 1px solid #E6E6EA; box-sizing: border-box;" },
            $h("section", { "style": "padding: 104px 48px 80px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 24px; border-top: 1px solid #E6E6EA;" },
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 15px; letter-spacing: 0.04em; color: #5F656E;" },
                $h("span", { "style": `color: ${$t($v.blue)};` },
                  "["
                ),
                " ", $T("PLAYBOOK", "PLAYBOOK"), " ",
                $h("span", { "style": `color: ${$t($v.blue)};` },
                  "]"
                )
              ),
              $h("h2", { "style": "margin: 0; max-width: 1060px; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(44px, 5.6vw, 84px); line-height: 1.02; letter-spacing: -0.05em;" },
                $T("Les formats qui explosent, décortiqués.", "The formats blowing up, broken down.")
              ),
              $h("p", { "style": "margin: 0; max-width: 640px; font-size: 20px; line-height: 1.55; color: #4A4F57;" },
                $T("Les hooks, les sons et les formats qui font exploser les vues en ce moment, et les créateurs qui les tournent. Tu sais quoi poster dès demain.", "The hooks, sounds and formats driving views right now, and the creators filming them. You’ll know what to post tomorrow.")
              ),
              $h("a", { "href": $p("/inscription"), "class": "cta", "style": "margin-top: 16px; display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $T("Voir les formats", "See the formats"),
                $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          ),
          $h("div", { "style": "position: relative; background: radial-gradient(900px 420px at 50% 40%, rgba(11,111,224,0.07), transparent 70%), #FAFAFA; border-top: 1px solid #E6E6EA; border-bottom: 1px solid #E6E6EA; padding: 24px 0 72px;" },
            $h("div", { "aria-hidden": "true", "style": "position: relative; height: 520px; perspective: 1400px; -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%); mask-image: linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%);" },
              $h("div", { "style": "position: absolute; inset: 0; transform-style: preserve-3d;" },
                ($l($v.arc)).map((v) => [
                  $h("div", { "style": `position: absolute; left: 50%; top: 50%; width: 236px; height: 420px; margin-left: -118px; margin-top: -210px; animation: lp-arcMove 106s linear infinite; animation-delay: ${$t(v?.delay)};` },
                    $h("div", { "style": `position: relative; width: 100%; height: 100%; border-radius: 22px; overflow: hidden; background: #111216; outline: 2px solid rgba(11,111,224,0); outline-offset: 4px; animation: lp-arcRing 106s linear infinite; animation-delay: ${$t(v?.delay)};` },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(v?.img), "alt": "", "style": "position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;" }),
                      $h("div", { "style": "position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.30), transparent 28%, transparent 58%, rgba(0,0,0,0.65));" }),
                      $h("span", { "style": "position: absolute; top: 12px; left: 12px; display: inline-flex; align-items: center; gap: 7px; background: rgba(255,255,255,0.9); color: #111216; border-radius: 999px; padding: 4px 10px 4px 4px; font-size: 12px; font-weight: 600;" },
                        $h("img", { "loading": "lazy", "decoding": "async", "src": $u(v?.icon), "alt": "", "style": "width: 20px; height: 20px; border-radius: 6px; display: block;" }),
                        $t(v?.app)
                      ),
                      $h("div", { "style": "position: absolute; left: 14px; right: 14px; bottom: 16px; display: flex; justify-content: space-between; align-items: center; gap: 8px; color: #FFFFFF;" },
                        $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px; font-family: 'Inter Tight', sans-serif; font-size: 21px; font-weight: 700;" },
                          $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 12 12" },
                            $h("path", { "d": "M3 1.5v9l7-4.5z", "fill": "#FFFFFF" })
                          ),
                          $t(v?.views)
                        ),
                        $h("span", { "style": "font-size: 11px; color: #E4E7EC; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" },
                          $t(v?.handle)
                        )
                      ),
                      $h("span", { "style": `position: absolute; left: 0; bottom: 0; height: 3px; background: rgba(255,255,255,0.9); animation: lp-progress ${$t(v?.dur)} linear infinite;` })
                    )
                  )
                ])
              )
            )
          )
        ),
        $h("div", { "class": "dk", "style": "position: relative; overflow: hidden; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF;" },
          $h("div", { "aria-hidden": "true", "style": "position: absolute; left: -12%; top: 4%; width: 900px; height: 700px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.26), transparent); animation: lp-driftA 16s ease-in-out infinite; pointer-events: none;" }),
          $h("div", { "style": "position: relative; max-width: 1320px; margin: 0 auto; background: rgba(8,11,18,0.92); border-left: 1px solid rgba(255,255,255,0.08); border-right: 1px solid rgba(255,255,255,0.08); box-sizing: border-box;" },
            $h("section", { "style": "padding: 104px 48px 56px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 22px;" },
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 15px; letter-spacing: 0.04em; color: #9AA3B2;" },
                $h("span", { "style": "color: #4C9AFF;" },
                  "["
                ),
                " ", $T("MUR D'AVIS", "REVIEWS"), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  "]"
                )
              ),
              $h("h2", { "style": "margin: 0; max-width: 980px; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(44px, 5.4vw, 80px); line-height: 1.02; letter-spacing: -0.05em;" },
                $T("Ils ont trouvé leur app.", "They found their app."), " ",
                $h("span", { "style": "color: #4C9AFF;" },
                  $T("Pourquoi pas toi ?", "Why not you?")
                )
              ),
              $h("p", { "style": "margin: 0; max-width: 560px; font-size: 19px; line-height: 1.55; color: #9AA3B2;" },
                $T("Rejoins les membres qui savent déjà ce qui explose sur les réseaux, avant tout le monde.", "Join the members who already know what’s blowing up on social, before anyone else.")
              ),
              $h("div", { "role": "img", "aria-label": $T("Note moyenne des membres : 4,8 sur 5", "Average member rating: 4.8 out of 5"), "style": "display: inline-flex; align-items: center; border-radius: 999px; padding: 12px 22px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.10);" },
                $h("span", { "style": "font-size: 15px; color: #E6E9EF;" },
                  $h("span", { "style": "color: #F5B941;" },
                    "★★★★★"
                  ),
                  " ",
                  $h("span", { "style": "font-weight: 700;" },
                    $T("4,8 / 5", "4.8 / 5")
                  ),
                  $h("span", { "style": "color: #8A93A3;" },
                    " ", $T("· note moyenne des membres", "· average member rating")
                  )
                )
              )
            ),
            $h("div", { "aria-label": $T("Avis des membres", "Member reviews"), "style": "position: relative; height: 640px; overflow: hidden; padding: 0 48px; -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 14%, #000 82%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0%, #000 14%, #000 82%, transparent 100%);" },
              $h("div", { "style": "display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; max-width: 1180px; margin: 0 auto;" },
                ($l($v.avis)).map((c) => [
                  $h("div", { "style": `display: flex; flex-direction: column; gap: 20px; animation: ${$t(c?.anim)};` },
                    ($l(c?.cards)).map((r) => [
                      $h("figure", { "style": `margin: 0; border-radius: 24px; padding: 28px; background: linear-gradient(180deg, rgba(255,255,255,0.065), rgba(255,255,255,0.02)); border: 1px solid ${$t(r?.border)}; box-shadow: inset 0 1px 0 rgba(255,255,255,0.07), ${$t(r?.glow)}; display: flex; flex-direction: column; gap: 20px;` },
                        $h("blockquote", { "style": "margin: 0; font-size: 19px; line-height: 1.55; color: #E6E9EF;" },
                          $t(r?.q)
                        ),
                        $h("figcaption", { "style": "display: flex; align-items: center; gap: 12px;" },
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
                  )
                ])
              )
            ),
            $h("div", { "aria-hidden": "true", "style": "height: 104px;" })
          )
        ),
        $h("div", { "class": "dk", "style": "position: relative; overflow: hidden; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF;" },
          $h("div", { "aria-hidden": "true", "style": "position: absolute; right: -10%; top: -20%; width: 900px; height: 700px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.30), transparent); animation: lp-driftB 14s ease-in-out infinite; pointer-events: none;" }),
          $h("div", { "style": "position: relative; max-width: 1320px; margin: 0 auto; background: rgba(8,11,18,0.92); border-left: 1px solid rgba(255,255,255,0.08); border-right: 1px solid rgba(255,255,255,0.08); border-top: 1px solid rgba(255,255,255,0.06); box-sizing: border-box;" },
            $h("div", { "aria-hidden": "true", "style": "position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px); background-size: 64px 64px; -webkit-mask-image: radial-gradient(70% 60% at 70% 30%, #000, transparent); mask-image: radial-gradient(70% 60% at 70% 30%, #000, transparent); pointer-events: none;" }),
            $h("section", { "id": "faq", "style": "position: relative; padding: 112px 72px 120px; display: flex; flex-wrap: wrap; gap: 56px 80px; align-items: flex-start;" },
              $h("div", { "style": "flex: 1 1 400px; min-width: 0; display: flex; flex-direction: column; gap: 22px;" },
                $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 15px; letter-spacing: 0.04em; color: #9AA3B2;" },
                  $h("span", { "style": "color: #4C9AFF;" },
                    "["
                  ),
                  " ", $T("FAQ", "FAQ"), " ",
                  $h("span", { "style": "color: #4C9AFF;" },
                    "]"
                  )
                ),
                $h("h2", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(44px, 5vw, 76px); line-height: 1.02; letter-spacing: -0.05em;" },
                  $T("Les questions", "Frequently asked"), " ",
                  $h("span", { "style": "color: #4C9AFF;" },
                    $T("fréquentes", "questions")
                  ),
                  "."
                ),
                $h("p", { "style": "margin: 0; max-width: 420px; font-size: 19px; line-height: 1.55; color: #9AA3B2;" },
                  $T("Tout ce qu'il faut savoir avant de trouver ton app. Le reste, on en parle par e-mail.", "Everything to know before you find your app. Anything else, we’ll talk by email.")
                ),
                $h("div", { "style": "margin-top: 28px; max-width: 420px; border-radius: 22px; padding: 24px; background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02)); border: 1px solid rgba(255,255,255,0.10); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 30px 60px rgba(0,0,0,0.4); display: flex; flex-direction: column; gap: 18px;" },
                  $h("div", { "style": "display: flex; align-items: center; gap: 12px;" },
                    $h("span", { "style": "width: 10px; height: 10px; border-radius: 50%; background: #4C9AFF; animation: lp-pulseDk 1.8s infinite;" }),
                    $h("span", { "style": "font-weight: 600; font-size: 17px;" },
                      $T("Une autre question ?", "Still have a question?")
                    )
                  ),
                  $h("p", { "style": "margin: 0; font-size: 15px; color: #9AA3B2; line-height: 1.55;" },
                    $T("Écris-nous, on te répond par e-mail.", "Write to us and we’ll get back to you by email.")
                  ),
                  $h("div", { "style": "display: flex; gap: 10px; flex-wrap: wrap;" },
                    $h("a", { "href": $p("/mentions-legales#contact"), "class": "cta", "style": "display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 50px; box-sizing: border-box; padding: 0 4px 0 20px; border-radius: 999px; background: #FFFFFF; border: 1px solid #FFFFFF; color: #05070C; text-decoration: none; font-size: 15px; font-weight: 600; white-space: nowrap;" },
                      $T("Écrire à l'équipe", "Email the team"),
                      $h("span", { "aria-hidden": "true", "style": "width: 40px; height: 40px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: #05070C; display: grid; place-items: center;" },
                        $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ),
              $h("div", { "style": "flex: 1.45 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 10px;" },
                ($l($v.faqs)).map((f) => [
                  $h("div", { "style": `border-radius: 18px; background: ${$t(f?.bg)}; border: 1px solid ${$t(f?.border)}; box-shadow: ${$t(f?.shadow)}; transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;` },
                    $h("button", { "type": "button", "onClick": f?.toggle, "aria-expanded": f?.open, "style": "width: 100%; background: transparent; border: 0; padding: 22px 24px; display: flex; align-items: center; gap: 18px; font: inherit; color: #FFFFFF; text-align: left; cursor: pointer;" },
                      $h("span", { "style": "flex: 1 1 auto; font-size: 19px; font-weight: 500; letter-spacing: -0.01em;" },
                        $t(f?.q)
                      ),
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 18 18", "aria-hidden": "true", "style": `flex-shrink: 0; transform: ${$t(f?.rot)}; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                        $h("path", { "d": "M4.5 7l4.5 4.5L13.5 7", "fill": "none", "stroke": f?.chev, "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("div", { "style": `display: grid; grid-template-rows: ${$t(f?.rows)}; transition: grid-template-rows 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);` },
                      $h("div", { "style": "overflow: hidden;" },
                        $h("p", { "style": "margin: 0; padding: 0 56px 24px 24px; font-size: 16px; line-height: 1.65; color: #B7BFCC;" },
                          $t(f?.a)
                        )
                      )
                    )
                  )
                ])
              )
            )
          )
        ),
        $h("footer", { "class": "dk", "style": "position: relative; overflow: hidden; flex: 1 0 auto; display: flex; flex-direction: column; background-color: #05070C; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px); color: #FFFFFF;" },
          $h("div", { "style": "position: relative; flex: 1 0 auto; width: 100%; max-width: 1320px; margin: 0 auto; background: rgba(8,11,18,0.94); border-left: 1px solid rgba(255,255,255,0.08); border-right: 1px solid rgba(255,255,255,0.08); border-top: 1px solid rgba(255,255,255,0.06); box-sizing: border-box;" },
            $h("div", { "style": "padding: 88px 56px 0;" },
              $h("div", { "style": "position: relative; overflow: hidden; border-radius: 32px; padding: 72px 64px; background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.015)); border: 1px solid rgba(255,255,255,0.10); box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 40px 90px rgba(0,0,0,0.45); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 40px;" },
                $h("div", { "aria-hidden": "true", "style": "position: absolute; left: 82%; top: 50%; width: 820px; height: 820px; border-radius: 50%; background: conic-gradient(from 0deg, transparent 0deg, transparent 290deg, rgba(76,154,255,0.04) 300deg, rgba(76,154,255,0.32) 360deg); animation: lp-spinC 8s linear infinite; pointer-events: none;" }),
                $h("div", { "aria-hidden": "true", "style": "position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px); background-size: 48px 48px; -webkit-mask-image: radial-gradient(60% 80% at 80% 50%, #000, transparent); mask-image: radial-gradient(60% 80% at 80% 50%, #000, transparent); pointer-events: none;" }),
                $h("div", { "style": "position: relative; flex: 1 1 520px; display: flex; flex-direction: column; gap: 16px;" },
                  $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 14px; letter-spacing: 0.04em; color: #9AA3B2;" },
                    $h("span", { "style": "color: #4C9AFF;" },
                      "["
                    ),
                    " ", $T("DERNIER APPEL", "LAST CALL"), " ",
                    $h("span", { "style": "color: #4C9AFF;" },
                      "]"
                    )
                  ),
                  $h("h2", { "style": "margin: 0; font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: clamp(40px, 4.6vw, 64px); line-height: 1.03; letter-spacing: -0.05em;" },
                    $T("Ta prochaine app explose déjà sur les réseaux.", "Your next app is already blowing up on social.")
                  ),
                  $h("p", { "style": "margin: 0; font-size: 19px; color: #9AA3B2;" },
                    $T("Trouve-la avant les autres.", "Find it before everyone else.")
                  )
                ),
                $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 12px;" },
                  $h("a", { "href": $p("/inscription"), "class": "cta", "style": "display: inline-flex; align-items: center; justify-content: flex-start; gap: 12px; height: 56px; box-sizing: border-box; padding: 0 5px 0 26px; border-radius: 999px; background: linear-gradient(180deg, #4C9AFF 0%, #0B6FE0 100%); border: 1px solid #0A63C9; color: #FFFFFF; text-decoration: none; font-size: 17px; font-weight: 600; white-space: nowrap; box-shadow: 0 10px 24px rgba(11,111,224,0.28), inset 0 1px 0 rgba(255,255,255,0.45);" },
                    $T("Trouver mon app", "Find my app"),
                    $h("span", { "aria-hidden": "true", "style": "width: 44px; height: 44px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.45); display: grid; place-items: center;" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "display: block;" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ),
            $h("div", { "style": "padding: 72px 72px 48px; display: flex; flex-wrap: wrap; gap: 48px 64px; justify-content: space-between;" },
              $h("div", { "style": "flex: 1 1 300px; max-width: 360px; display: flex; flex-direction: column; gap: 18px;" },
                $h("a", { "href": "#top", "style": "display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #FFFFFF;" },
                  $h("svg", { "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                    $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#4C9AFF" }),
                    $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                    $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF" }),
                    $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF" }),
                    $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF" }),
                    $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF" })
                  ),
                  $h("span", { "style": "font-family: 'Inter Tight', sans-serif; font-weight: 800; font-size: 24px; letter-spacing: -0.03em; color: #FFFFFF;" },
                    $T("kopycat", "kopycat")
                  )
                ),
                $h("p", { "style": "margin: 0; font-size: 16px; line-height: 1.6; color: #9AA3B2;" },
                  $T("Les apps et les formats qui explosent sur TikTok et Instagram, et les créateurs derrière.", "The apps and formats blowing up on TikTok and Instagram, and the creators behind them.")
                )
              ),
              $h("nav", { "aria-label": $T("Pied de page", "Footer"), "style": "flex: 1 1 600px; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 40px;" },
                ($l($v.cols)).map((c) => [
                  $h("div", { "style": "display: flex; flex-direction: column; gap: 14px;" },
                    $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #8A93A3;" },
                      $t(c?.title)
                    ),
                    ($l(c?.links)).map((l) => [
                      $h("a", { "href": $p($u(l?.href)), "style": "font-size: 15px; text-decoration: none; min-height: 28px; display: inline-flex; align-items: center;" },
                        $t(l?.t)
                      )
                    ])
                  )
                ])
              )
            ),
            $h("div", { "style": "margin: 0 72px; border-top: 1px solid rgba(255,255,255,0.08); padding: 22px 0 30px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; font-size: 14px; color: #8A93A3;" },
              ($v.lg?.on) ? [
                $h("span", { "style": "display: inline-flex; align-items: center; gap: 24px;" },
                  $h("span", null,
                    $T("© 2026 Kopycat", "© 2026 Kopycat")
                  ),
                  $h("span", { "style": "position: relative; display: inline-flex;", "onKeyDown": $v.lg?.key },
                    ($v.lg?.open) ? [
                      $h("span", { "aria-hidden": "true", "onClick": $v.lg?.close, "style": "position: fixed; inset: 0; z-index: 4;" })
                    ] : null,
                    $h("button", { "type": "button", "ref": $v.lg?.setBtn, "aria-haspopup": "menu", "aria-expanded": $v.lg?.expanded, "aria-label": $T("Langue : {0}", "Language: {0}", [$t($v.lg?.label)]), "onClick": $v.lg?.toggle, "style": `position: relative; z-index: 5; appearance: none; margin: 0; display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px 0 10px; box-sizing: border-box; border-radius: 999px; border: 0; font: inherit; font-size: 14px; font-weight: 500; white-space: nowrap; cursor: pointer; ${$t($v.lg?.btnStyle)}` },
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
                $h("span", null,
                  $T("© 2026 Kopycat", "© 2026 Kopycat")
                )
              ] : null,
              $h("span", { "style": "font-family: 'JetBrains Mono', monospace; font-size: 13px; letter-spacing: 0.04em; color: #8A93A3;" },
                $T("Spot it. Copy it. Launch it.", "Spot it. Copy it. Launch it.")
              )
            )
          )
        )
      )
    ];
  }
}
