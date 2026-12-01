// Généré par scripts/dc2preact.py depuis design/Plan.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $lang, $num } from '../runtime.js';

export default class Plan extends DCLogic {
  // L'onboarding B du test A/B (26/11/2026), parcours B1 retenu par le fondateur : 5 questions, le calcul, le plan, puis
  // l'inscription (version C, feuille sur l'app floutée), l'app à copier, la signature et le paywall. Les données sont
  // dans la page (relevé du Radar du 26/11, les 6 niches de la maquette) : aucun appel au backend avant l'inscription.
  // Sur le site (src/main-plan.js), la page reçoit :
  //   auth        { password(flow, email, mdp), google() } : rend null si réussi, sinon { code, message }
  //   authed      vrai une fois le compte créé (la suite du parcours s'ouvre)
  //   user        { prenom } quand on le connaît (Google)
  //   saved       l'état gardé dans le navigateur (reprise après un rechargement ou le retour de Google)
  //   save(état)  le garde ; track(événement, propriétés) l'envoie à la mesure ; onPay(formule) ; onLater()
  // Sur le canevas : ecran, etat, montant, prenom (écrans figés).
  static K = (() => {
    // Langue (scripts/dc2preact.py) : sur le site, $T('…', "…") devient la phrase de la page, LANG() et NUM() suivent la langue.
    const tr = $tr;
    const trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
    const LANG = $lang; // la langue de la page, lue à chaque appel (src/i18n.js)
    const NUM = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
    const DATA = {"releve":"26/11/2026","niches":[{"id":"sante","nom":"Santé et physique","apps":70,"vpv":4598,"liste":[{"nom":"Mise","logo":"/media/simulateur/mise.jpg","quoi":"Meal planner","comptes":130,"fr":7,"videos":1353,"note":"4,5","prix":{"min":"9,99","max":"59,99"},"cover":"/media/plan/v-7710492306742283528.jpg","vues":"1,3 M","compte":"paula.eatss","formats":3,"reseau":6,"en":{"quoi":"Meal planner","note":"4.7","prix":{"min":"9.99","max":"59.99"},"us":56}},{"nom":"Musa","logo":"/media/simulateur/musa.jpg","quoi":"Period & Pregnancy","comptes":32,"fr":2,"videos":526,"note":"4,7","prix":{"min":"6,99","max":"34,99"},"cover":"/media/plan/v-7710412757409041694.jpg","vues":"289 k","compte":"marina.pragnancy","formats":3,"reseau":6,"en":{"quoi":"Period & Pregnancy","note":"4.8","prix":{"min":"5.99","max":"39.99"},"us":14}},{"nom":"Solaia","logo":"/media/simulateur/solaia.jpg","quoi":"Équilibre hormonal","comptes":64,"fr":52,"videos":453,"note":"4,6","prix":{"min":"8,99","max":"79,99"},"cover":"/media/plan/v-7709915874399964448.jpg","vues":"1,7 M","compte":"byelizen","formats":3,"reseau":6,"en":{"quoi":"Hormonal Balance","note":"4.1","prix":{"min":"8.99","max":"79.99"},"us":2}}]},{"id":"social","nom":"Social et loisirs","apps":111,"vpv":10460,"liste":[{"nom":"MoboReels","logo":"/media/simulateur/moboreels.jpg","quoi":"Short Drama Series","comptes":98,"fr":0,"videos":1252,"note":"4,5","prix":{"min":"6,99","max":"59,99"},"cover":"/media/plan/v-7710617508012756231.jpg","vues":"12,7 k","compte":"austinobest1","formats":3,"reseau":6,"en":{"quoi":"Short Drama Series","note":"4.5","prix":{"min":"1.99","max":"69.99"},"us":129}},{"nom":"SlowRead","logo":"/media/simulateur/slowread.jpg","quoi":"Bibliothèque & PAL","comptes":70,"fr":0,"videos":792,"note":"3,8","prix":{"min":"7,79","max":"129,99"},"cover":"/media/plan/v-7706174306748845334.jpg","vues":"35,8 k","compte":"andrea.booktoker","formats":3,"reseau":6,"en":{"quoi":"Book Tracker & TBR","note":"4.6","prix":{"min":"8.39","max":"149.99"},"us":73}},{"nom":"DramaBox","logo":"/media/simulateur/dramabox.jpg","quoi":"Film et Drame Court","comptes":88,"fr":0,"videos":618,"note":"4,6","prix":{"min":"0,99","max":"14,99"},"cover":"/media/plan/v-7709357476939877646.jpg","vues":"260 k","compte":"j3w3lz.rose","formats":3,"reseau":6,"en":{"quoi":"Stream Drama Shorts","note":"4.8","prix":{"min":"4.99","max":"19.99"},"us":60}}]},{"id":"etudes","nom":"Études","apps":35,"vpv":4542,"liste":[{"nom":"Aistote","logo":"/media/simulateur/aistote.jpg","quoi":"QUIZ IA","comptes":46,"fr":6,"videos":532,"note":"4,5","prix":{"min":"8,99","max":"49,99"},"cover":"/media/plan/v-7711615369651277087.jpg","vues":"206 k","compte":"wow_its_clifford","formats":3,"reseau":6,"en":{"quoi":"AI QUIZ","note":"4.5","prix":{"min":"10.99","max":"69.99"},"us":33}},{"nom":"NurseMind","logo":"/media/simulateur/nursemind.jpg","quoi":"AI Nursing Guide","comptes":112,"fr":0,"videos":435,"note":null,"prix":{"min":"9,99","max":"34,99"},"cover":"/media/plan/v-7711442404619881742.jpg","vues":"2 k","compte":"learninghacks4u","formats":3,"reseau":6,"en":{"quoi":"AI Nursing Guide","note":"4.3","prix":{"min":"9.99","max":"29.99"},"us":95}},{"nom":"Diane AI","logo":"/media/simulateur/diane-ai.jpg","quoi":"Flashcards","comptes":53,"fr":49,"videos":403,"note":"4,6","prix":{"min":"19,99","max":"89,99"},"cover":"/media/plan/v-7710371564923014432.jpg","vues":"51,8 k","compte":"el1ott_lapt","formats":3,"reseau":6,"en":{"quoi":"Flashcards","note":"4.0","prix":{"min":"17.99","max":"99.99"},"us":2}}]},{"id":"langues","nom":"Langues","apps":36,"vpv":6669,"liste":[{"nom":"Vocabulary","logo":"/media/simulateur/vocabulary.jpg","quoi":"Apprenez mots","comptes":71,"fr":0,"videos":637,"note":"4,7","prix":{"min":"5,99","max":"59,99"},"cover":"/media/plan/v-7710309824344460566.jpg","vues":"4,2 k","compte":"edforyou6","formats":3,"reseau":6,"en":{"quoi":"Learn words daily","note":"4.8","prix":{"min":"9.99","max":"69.99"},"us":62}},{"nom":"Pingo AI","logo":"/media/simulateur/pingo-ai.jpg","quoi":"Application d'apprentissage des langues par IA qui corrige les phrases et répond aux questions de vocabulaire","comptes":147,"fr":7,"videos":480,"note":"4,6","prix":{"min":"14,99","max":"119,99"},"cover":"/media/plan/v-7711006014425795861.jpg","vues":"78,3 k","compte":"nadiaspeaksgerman","formats":3,"reseau":6,"en":{"quoi":"Language Learning","note":"4.6","prix":{"min":"14.99","max":"99.99"},"us":52}},{"nom":"Bunpo","logo":"/media/simulateur/bunpo.jpg","quoi":"Apprendre les langues","comptes":86,"fr":0,"videos":206,"note":"4,8","prix":{"min":"9,99","max":"99,99"},"cover":"/media/plan/v-7709922289172647201.jpg","vues":"18,9 k","compte":"frenchwithlars","formats":3,"reseau":6,"en":{"quoi":"Language Learning","note":"4.9","prix":{"min":"9.99","max":"99.99"},"us":16}}]},{"id":"prod","nom":"Productivité","apps":27,"vpv":4020,"liste":[{"nom":"TapCook","logo":"/media/simulateur/tapcook.jpg","quoi":"Budget Meal Plans","comptes":184,"fr":0,"videos":3342,"note":"4,5","prix":{"min":"9,99","max":"34,99"},"cover":"/media/plan/v-7711485707772054792.jpg","vues":"31,7 k","compte":"mealprepsteve","formats":3,"reseau":6,"en":{"quoi":"Budget Meal Plans","note":"4.8","prix":{"min":"9.99","max":"29.99"},"us":128}},{"nom":"FocusTown","logo":"/media/simulateur/focustown.jpg","quoi":"Minuteur Pomodoro","comptes":50,"fr":0,"videos":432,"note":"4,7","prix":{"min":"0,99","max":"34,99"},"cover":"/media/plan/v-7707246180899573025.jpg","vues":"165 k","compte":"yellen_forellen","formats":3,"reseau":6,"en":{"quoi":"Pomodoro Timer","note":"4.8","prix":{"min":"0.99","max":"39.99"},"us":16}},{"nom":"EcoGPT","logo":"/media/simulateur/ecogpt.jpg","quoi":"Application d'IA conversationnelle présentée par les créatrices comme un moyen d'agir pour la planète à travers ses usages quotidiens","comptes":130,"fr":0,"videos":426,"note":"4,7","prix":{"min":"6,99","max":"79,99"},"cover":"/media/plan/v-7710416614897880340.jpg","vues":"901 k","compte":"ecologiacongaby","formats":3,"reseau":6,"en":{"quoi":"Conversational AI app that creators pitch as a way to help the planet through everyday use","note":"4.8","prix":{"min":"5.99","max":"59.99"},"us":55}}]},{"id":"side","nom":"Side hustle","apps":50,"vpv":1405,"liste":[{"nom":"SideShift","logo":"/media/simulateur/sideshift.jpg","quoi":"Earn Money","comptes":158,"fr":19,"videos":1339,"note":"4,8","prix":{"min":"0,99","max":"89,99"},"cover":"/media/plan/v-7710695480325311765.jpg","vues":"4,3 M","compte":"prankswithgenn_","formats":3,"reseau":6,"en":{"quoi":"Earn Money","note":"4.8","prix":{"min":"0.99","max":"79.99"},"us":46}},{"nom":"Hub Capture","logo":"/media/simulateur/hub-capture.jpg","quoi":"Plateforme de revenus en ligne par parrainage, avec dropshipping et création de contenu UGC pour TikTok Shop","comptes":54,"fr":0,"videos":180,"note":null,"prix":null,"cover":"/media/plan/v-7711010891512171784.jpg","vues":"79,2 k","compte":"tamiresrrosati","formats":3,"reseau":6,"en":{"quoi":"Referral-based online income platform, with dropshipping and UGC content for TikTok Shop","note":"4.0","prix":null,"us":2}},{"nom":"TikAlyzer","logo":"/media/simulateur/tikalyzer.jpg","quoi":"Deviens Viral","comptes":51,"fr":0,"videos":87,"note":"4,2","prix":{"min":"6,99","max":"69,99"},"cover":"/media/plan/v-7711334652664974622.jpg","vues":"1,1 k","compte":"viviana.tikalyzr","formats":0,"reseau":6,"en":{"quoi":"Go Viral Faster","note":"4.5","prix":{"min":"6.99","max":"49.99"},"us":42}}]}],"tout":{"id":"tout","nom":"Toutes les niches","apps":653,"vpv":7400,"liste":[{"nom":"SideShift","logo":"/media/simulateur/sideshift.jpg","quoi":"Earn Money","comptes":158,"fr":19,"videos":1339,"note":"4,8","prix":{"min":"0,99","max":"89,99"},"cover":"/media/plan/v-7710695480325311765.jpg","vues":"4,3 M","compte":"prankswithgenn_","formats":3,"reseau":6,"en":{"quoi":"Earn Money","note":"4.8","prix":{"min":"0.99","max":"79.99"},"us":46}},{"nom":"Solaia","logo":"/media/simulateur/solaia.jpg","quoi":"Équilibre hormonal","comptes":64,"fr":52,"videos":453,"note":"4,6","prix":{"min":"8,99","max":"79,99"},"cover":"/media/plan/v-7709915874399964448.jpg","vues":"1,7 M","compte":"byelizen","formats":3,"reseau":6,"en":{"quoi":"Hormonal Balance","note":"4.1","prix":{"min":"8.99","max":"79.99"},"us":2}},{"nom":"Mise","logo":"/media/simulateur/mise.jpg","quoi":"Meal planner","comptes":130,"fr":7,"videos":1353,"note":"4,5","prix":{"min":"9,99","max":"59,99"},"cover":"/media/plan/v-7710492306742283528.jpg","vues":"1,3 M","compte":"paula.eatss","formats":3,"reseau":6,"en":{"quoi":"Meal planner","note":"4.7","prix":{"min":"9.99","max":"59.99"},"us":56}}]},"releveUS":"01/12/2026"};
    const NN = " ", NB = " ";
    const grp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, LANG() === "en" ? "," : NN);
    const fr = (x, d) => { let s = x.toFixed(d); if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, ""); return LANG() === "en" ? s : s.replace(".", ","); };
    const big = (n) => LANG() === "en"
      ? (n >= 1e6 ? fr(n / 1e6, n >= 1e7 ? 0 : 2).replace(/\.(\d)0$/, ".$1") + "M" : n >= 1e3 ? fr(n / 1e3, 0) + "K" : String(Math.round(n)))
      : n >= 1e6 ? fr(n / 1e6, n >= 1e7 ? 0 : 2).replace(/,(\d)0$/, ",$1") + NN + "M" : n >= 1e3 ? fr(n / 1e3, 0) + NN + "k" : String(Math.round(n));
    const parseV = (t) => {
      const m = String(t || "").replace(/\s/g, "").match(/^([\d,]+)([kM]?)$/);
      if (!m) return 0;
      const x = parseFloat(m[1].replace(",", "."));
      return m[2] === "M" ? x * 1e6 : m[2] === "k" ? x * 1e3 : x;
    };
    const sp = (t) => LANG() === "en" ? NUM(String(t || "")).replace(/\s/g, "") : String(t || "").replace(/\s/g, NN);
    const AMOUNTS = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000];
    const TIMES = [{ v: 30, l: $T("30 min", "30 min"), vids: 1 }, { v: 60, l: $T("1 h", "1 hr"), vids: 3 }, { v: 120, l: $T("2 h", "2 hrs"), vids: 6 }, { v: 180, l: $T("3 h et +", "3+ hrs"), vids: 9 }];
    const M = "/media/plan/v-";
    const VISAGES = [
      { id: "face", l: $T("Oui, face caméra", "Yes, on camera"), short: $T("Face caméra", "On camera"), icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
        r: $T("Face caméra, c'est ce qui crée le plus de lien. Voici des accroches parlées qui tournent en ce moment.", "Being on camera builds the strongest connection. Here are talking-head hooks that are working right now."),
        covers: [{ src: M + "7707745824872156448.jpg", v: NUM("1" + NN + "M"), app: "SideShift" }, { src: M + "7708363079444155681.jpg", v: NUM("96,6" + NN + "k"), app: "Solaia" }, { src: M + "7710994709463715105.jpg", v: NUM("109" + NN + "k"), app: "Diane AI" }] },
      { id: "sans", l: $T("Sans montrer mon visage", "Without showing my face"), short: $T("Sans visage", "Faceless"), icon: "M4 5h16v14H4zM8 10h8M8 14h5",
        r: $T("Aucun souci. Beaucoup de formats se tournent sans visage : texte à l'écran, voix off, captures. En voici trois qui tournent.", "No problem. Lots of formats work without showing your face: on-screen text, voiceover, screen recordings. Here are three that are working."),
        covers: [{ src: M + "7710020762337365268.jpg", v: NUM("492" + NN + "k"), app: "Liggo" }, { src: M + "7710313265775054112.jpg", v: NUM("258" + NN + "k"), app: "Amorly" }, { src: M + "7708731515743604001.jpg", v: NUM("71,8" + NN + "k"), app: "Diane AI" }] },
      { id: "crea", l: $T("Je préfère payer des créatrices", "I’d rather pay creators"), short: $T("Avec des créatrices", "With creators"), icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c1-3 3.3-4.5 6-4.5s5 1.5 6 4.5M16 11a3 3 0 1 0 0-6M18 15.5c1.5.6 2.5 2 3 4.5",
        r: $T("Ton plan comptera des créatrices payées à la vidéo, autour de 5 € chacune. Voici ce qu'elles tournent pour ces apps.", "Your plan will include creators paid per video, around $5 each. Here’s what they film for these apps."),
        covers: [{ src: M + "7709915874399964448.jpg", v: NUM("1,7" + NN + "M"), app: "Solaia" }, { src: M + "7710412757409041694.jpg", v: NUM("289" + NN + "k"), app: "Musa" }, { src: M + "7711038070874819872.jpg", v: NUM("270" + NN + "k"), app: "Finzee" }] }
    ];
    const BLOCAGES = [
      { id: "idee", l: $T("Je n'ai pas trouvé d'idée", "I haven’t found an idea"), r: $T("C'est la première chose que le Radar te donne : une app qui marche déjà dans ta niche.", "That’s the first thing the Radar gives you: an app that’s already working in your niche."), manque: $T("Il te manque une idée qui a déjà fait ses preuves.", "You’re missing an idea that’s already proven.") },
      { id: "poster", l: $T("Je ne sais pas quoi poster", "I don’t know what to post"), r: $T("Tu n'as rien à inventer : les formats qui font déjà des vues, à refaire tels quels.", "No need to invent anything: the formats already getting views, ready to remake as is."), manque: $T("Il te manque des formats qui marchent déjà.", "You’re missing formats that already work.") },
      { id: "vues", l: $T("Mes vidéos ne font pas de vues", "My videos don’t get views"), r: $T("Souvent, ce n'est pas toi, c'est le format. On part de ceux qui font déjà des vues.", "Often it’s not you, it’s the format. We start with the ones already getting views."), manque: $T("Il te manque les formats qui font des vues.", "You’re missing the formats that get views.") },
      { id: "lache", l: $T("J'abandonne vite", "I give up too fast"), r: $T("Un plan court, une vidéo à la fois : tu sais toujours quoi poster demain.", "A short plan, one video at a time: you always know what to post tomorrow."), manque: $T("Il te manque un plan simple, jour après jour.", "You’re missing a simple plan, day by day.") }
    ];
    const POPS = [
      { at: 30, key: "engage", q: $T("Prêt à poster chaque jour pendant 30 jours ?", "Ready to post every day for 30 days?"), t: $T("On règle ton plan sur ta réponse.", "We’ll tailor your plan to your answer."), no: $T("Pas encore", "Not yet"), yes: $T("Oui", "Yes") },
      { at: 70, key: "marche", q: $T("Tu vises la France ou partout ?", "Are you targeting the US or everywhere?"), t: $T("Le Radar suit les comptes de chaque marché.", "The Radar tracks accounts in every market."), no: $T("Partout", "Everywhere"), yes: $T("La France", "The US") }
    ];
    const ORDER = ["accueil", "objectif", "niche", "temps", "visage", "blocage", "preuve", "calcul", "plan", "manque", "inscription", "app", "engagement", "paywall"];
    const QUESTIONS = { niche: 1, temps: 1, visage: 1, blocage: 1 };
    // Le top de la niche, l'app à copier selon le marché (France : la plus poussée par des comptes français), les autres.
    const niche = (id) => (id === "tout" ? DATA.tout : DATA.niches.find((n) => n.id === id) || DATA.niches[0]);
    // Marché « fr » : les comptes français ; « us » (site anglais) : les comptes américains (relevé du 01/12/2026).
    const local = (a, marche) => (marche === "us" ? (a.en ? a.en.us : 0) : a.fr);
    const pick = (n, marche) => {
      const L = n.liste.slice();
      if (marche !== "tout" && L.some((a) => local(a, marche) > 0)) L.sort((a, b) => local(b, marche) - local(a, marche) || b.comptes - a.comptes);
      else L.sort((a, b) => b.comptes - a.comptes);
      return { app: L[0], others: L.slice(1) };
    };
    return { DATA, NN, NB, grp, fr, big, parseV, sp, AMOUNTS, TIMES, VISAGES, BLOCAGES, POPS, ORDER, QUESTIONS, niche, pick, tr, trd, LANG, NUM };
  })();

  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") par la phrase dans la langue de la page.
  tr = $tr;
  lang = $lang(); // la langue de la page (src/i18n.js)

  constructor(p) {
    super(p);
    const K = this.constructor.K;
    const s = p.saved && typeof p.saved === "object" ? p.saved : null;
    const ecran = K.ORDER.indexOf(p.ecran) >= 0 ? p.ecran : s && K.ORDER.indexOf(s.step) >= 0 ? s.step : "accueil";
    const etat = p.etat || "question";
    const answered = s && s.answered ? Object.assign({}, s.answered) : {};
    if (etat === "reponse") answered[ecran] = true;
    const amt = K.AMOUNTS.indexOf(Number(p.montant) || 0);
    this.state = {
      step: ecran === "calcul" && s ? "calcul" : ecran, answered, picked: null,
      amountIdx: s && s.amountIdx >= 0 && s.amountIdx <= 10 ? s.amountIdx : amt >= 0 ? amt : 4,
      niche: s && s.niche ? s.niche : "sante", time: s && s.time ? s.time : 120, visage: s && s.visage ? s.visage : "sans",
      blocage: s && s.blocage ? s.blocage : "poster", marche: s && s.marche ? s.marche : this.lang === "en" ? "us" : "fr", engage: s ? s.engage : null,
      pct: etat === "popup" ? 30 : etat === "popup2" ? 70 : etat === "encours" ? 52 : 0, popup: etat === "popup" ? 1 : etat === "popup2" ? 2 : 0,
      popDone: etat === "popup2" ? { 0: true } : {},
      hold: etat === "appui" ? 62 : etat === "signe" ? 100 : 0, holding: false, signed: etat === "signe" || !!(s && s.signed),
      plan: "mensuel", calcOpen: false, busy: false, error: "", exists: false,
      // Premier écran déjà dessiné par le pré-rendu (plan.html) : il ne rejoue pas son entrée. Faux dès qu'on avance.
      calme: !!p.calme
    };
    if (!s && ecran === "temps" && etat === "question") this.state.time = 0;
    if (!s && ecran === "blocage" && etat === "question") this.state.blocage = "";
    this.auto = !p.ecran;
    this.timers = [];
    this.later = (fn, ms) => { const id = setTimeout(fn, ms); this.timers.push({ t: id }); };
    this.clear = () => { this.timers.forEach((x) => { if (x.i) clearInterval(x.i); if (x.t) clearTimeout(x.t); }); this.timers = []; };
    this.go = (to) => {
      this.auto = true;
      this.clear();
      const step = to === "inscription" && this.props.authed ? "app" : to;
      this.setState({ step, calme: false, picked: null, popup: 0, pct: step === "calcul" ? 0 : this.state.pct, hold: step === "engagement" && this.state.signed ? 100 : 0, holding: false, error: "", busy: false }, () => { if (step === "calcul") this.runCalc(); });
    };
    this.next = () => { const i = K.ORDER.indexOf(this.state.step); if (i < K.ORDER.length - 1) this.go(K.ORDER[i + 1]); };
    this.back = () => {
      const st = this.state;
      if (K.QUESTIONS[st.step] && st.answered[st.step]) { const a = Object.assign({}, st.answered); delete a[st.step]; this.setState({ answered: a }); return; }
      let j = K.ORDER.indexOf(st.step) - 1;
      while (j >= 0 && (K.ORDER[j] === "calcul" || (K.ORDER[j] === "inscription" && this.props.authed))) j -= 1;
      if (j >= 0) this.go(K.ORDER[j]);
    };
    this.answer = (key, val) => {
      const st = this.state; const a = Object.assign({}, st.answered); a[st.step] = true;
      const patch = { picked: val, calme: false }; patch[key] = val; this.setState(patch);
      this.track("onboarding_reponse", { question: st.step, reponse: String(val) });
      this.later(() => this.setState({ answered: a, picked: null }), 380);
    };
    this.onAmount = (e) => { const i = Math.max(0, Math.min(10, Number(e.target.value) || 0)); this.setState({ amountIdx: i }); };
    this.pickNicheAll = () => this.answer("niche", "tout");
    this.popAnswer = (yes) => {
      const st = this.state; const pop = K.POPS[st.popup - 1]; const d = Object.assign({}, st.popDone); d[st.popup - 1] = true;
      const patch = { popup: 0, popDone: d };
      if (pop.key === "engage") patch.engage = yes;
      else patch.marche = yes ? (this.lang === "en" ? "us" : "fr") : "tout";
      this.track("onboarding_reponse", { question: pop.key, reponse: pop.key === "engage" ? (yes ? "oui" : "pas encore") : patch.marche });
      this.auto = true; this.setState(patch, () => this.runCalc());
    };
    this.popYes = () => this.popAnswer(true);
    this.popNo = () => this.popAnswer(false);
    this.toggleCalc = () => this.setState({ calcOpen: !this.state.calcOpen });
    this.holdStart = (e) => {
      if (this.state.signed) return;
      try { if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
      this.clear(); this.setState({ holding: true });
      const t0 = Date.now(), from = this.state.hold;
      const id = setInterval(() => {
        const h = Math.min(100, from + (Date.now() - t0) / 14);
        this.setState({ hold: h });
        if (h >= 100) { clearInterval(id); this.setState({ signed: true, holding: false }); this.later(() => this.next(), 900); }
      }, 30);
      this.timers.push({ i: id });
    };
    this.holdEnd = () => {
      if (!this.state.holding || this.state.signed) return;
      this.clear();
      const id = setInterval(() => { const h = Math.max(0, this.state.hold - 6); this.setState({ hold: h, holding: false }); if (h <= 0) clearInterval(id); }, 30);
      this.timers.push({ i: id });
    };
    // Au clavier : Entrée ou Espace signe d'un coup (l'appui long ne se fait qu'au doigt ou à la souris).
    this.holdKey = (e) => {
      if (this.state.signed || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault(); this.setState({ hold: 100, signed: true }); this.later(() => this.next(), 900);
    };
    this.pickAnnuel = () => this.setState({ plan: "annuel" });
    this.pickMensuel = () => this.setState({ plan: "mensuel" });
    this.pay = () => {
      // « paiement_commence » part de l'app, à l'arrivée sur /app/payer/<formule> (une seule source pour les deux bras).
      if (this.props.onPay) this.props.onPay(this.state.plan);
    };
    this.laterFn = () => { if (this.props.onLater) this.props.onLater(); else this.go("accueil"); };
    // Inscription : sans le site (canevas), on passe à la suite.
    this.submit = (e) => {
      e.preventDefault();
      const auth = this.props.auth;
      if (!auth) { this.next(); return; }
      const f = new FormData(e.currentTarget);
      this.setState({ busy: true, error: "", exists: false });
      auth.password("signUp", String(f.get("email") || ""), String(f.get("password") || "")).then((failed) => {
        if (failed) this.setState({ busy: false, error: failed.message, exists: failed.code === "COMPTE_EXISTANT" });
      });
    };
    this.google = () => {
      const auth = this.props.auth;
      if (!auth) { this.next(); return; }
      this.setState({ busy: true, error: "" });
      auth.google().then((failed) => { if (failed) this.setState({ busy: false, error: failed.message }); });
    };
    this.track = (event, props) => { if (this.props.track) this.props.track(event, props); };
    this.runCalc = () => {
      if (!this.auto || this.state.step !== "calcul") return;
      const id = setInterval(() => {
        const st = this.state;
        if (st.step !== "calcul" || st.popup) { clearInterval(id); return; }
        const pct = Math.min(100, st.pct + 1);
        const k = K.POPS.findIndex((pp, j) => pp.at === pct && !st.popDone[j]);
        if (k >= 0) { clearInterval(id); this.setState({ pct, popup: k + 1 }); return; }
        this.setState({ pct });
        if (pct >= 100) { clearInterval(id); this.later(() => this.go("plan"), 500); }
      }, 75);
      this.timers.push({ i: id });
    };
    this.seen = (step) => {
      const i = K.ORDER.indexOf(step);
      this.track("onboarding_vu", { etape: i + 1, ecran: step });
      if (step === "paywall") this.track("paywall_vu", { ecran: "plan" });
    };
  }
  componentDidMount() {
    if (this.state.step === "calcul" && this.auto) this.runCalc();
    if (this.state.step === "inscription" && this.props.authed) this.go("app");
    else if (this.props.track) this.seen(this.state.step);
  }
  componentDidUpdate(prevProps, prevState) {
    const st = this.state;
    if (st.step === "inscription" && this.props.authed && !prevProps.authed) this.go("app");
    if (st.step !== prevState.step) this.seen(st.step);
    if (this.props.save) {
      const keep = { step: st.step, answered: st.answered, amountIdx: st.amountIdx, niche: st.niche, time: st.time, visage: st.visage, blocage: st.blocage, marche: st.marche, engage: st.engage, signed: st.signed };
      const was = { step: prevState.step, answered: prevState.answered, amountIdx: prevState.amountIdx, niche: prevState.niche, time: prevState.time, visage: prevState.visage, blocage: prevState.blocage, marche: prevState.marche, engage: prevState.engage, signed: prevState.signed };
      if (JSON.stringify(keep) !== JSON.stringify(was)) this.props.save(keep);
    }
  }
  componentWillUnmount() { this.clear(); }

  renderVals() {
    const K = this.constructor.K, st = this.state;
    const tr = this.tr, en = this.lang === "en";
    const vpd = (n) => ((en ? n !== 1 : n > 1) ? $T("{n} vidéos par jour", "{n} videos a day", { n: n }) : $T("{n} vidéo par jour", "{n} video a day", { n: n }));
    const s = {}; K.ORDER.forEach((k) => { s[k] = st.step === k; });
    const idx = K.ORDER.indexOf(st.step);
    const pct = Math.round(((idx + 1) / K.ORDER.length) * 100);
    const amount = K.AMOUNTS[st.amountIdx];
    const N = K.niche(st.niche);
    const vMin = amount / 3.5 * 1000, vMax = amount / 2.5 * 1000;
    const vidMin = Math.max(1, Math.round(vMin / N.vpv / 30)), vidMax = Math.max(1, Math.round(vMax / N.vpv / 30));
    const comptes = Math.max(1, Math.ceil(vidMax / 3));
    const vidTxt = vidMin === vidMax ? String(vidMin) : $T("{a} à {b}", "{a} to {b}", { a: vidMin, b: vidMax });
    const vidUnit = (en ? vidMax !== 1 : vidMax > 1) ? $T("vidéos", "videos") : $T("vidéo", "video");
    const comptesTxt = comptes > 1 ? $T("{n} comptes", "{n} accounts", { n: comptes }) : $T("1 compte", "1 account");
    const timeD = K.TIMES.find((t) => t.v === st.time) || K.TIMES[2];
    const cap = timeD.vids;
    const crea = Math.max(0, Math.ceil((vidMin - cap) / 2));
    const verdict = cap >= vidMin ? $T("Faisable avec ton temps", "Doable with the time you have") : crea > 1 ? $T("Avec {n} créatrices en plus", "With {n} extra creators", { n: crea }) : $T("Avec {n} créatrice en plus", "With {n} extra creator", { n: crea });
    const tier = amount <= 1500 ? { badge: $T("RÉALISTE", "REALISTIC"), text: $T("Un compte bien tenu, une app qui marche déjà : c'est un bon premier objectif.", "One well-run account and an app that’s already working: a solid first goal.") }
      : amount <= 5000 ? { badge: $T("ACCESSIBLE", "DOABLE"), text: $T("Deux ou trois comptes qui copient une app qui marche déjà dans ta niche.", "Two or three accounts copying an app that’s already working in your niche.") }
      : amount <= 15000 ? { badge: $T("AMBITIEUX", "AMBITIOUS"), text: $T("Plusieurs comptes et des créatrices dès le premier mois.", "Several accounts and creators from the first month.") }
      : { badge: $T("TRÈS AMBITIEUX", "VERY AMBITIOUS"), text: $T("Une équipe de comptes. Vise une première marche, puis monte.", "A team of accounts. Hit a first milestone, then scale up.") };
    const answered = !!st.answered[st.step];
    const isQ = !!K.QUESTIONS[st.step];
    const optCls = (base, sel) => base + (sel ? " is-sel" : "") + " pd-in";
    const niches = K.DATA.niches.map((n, i) => ({ id: n.id, nom: K.trd(n.nom), apps: n.apps, aria: $T("{n}, {a} apps suivies", "{n}, {a} apps tracked", { n: K.trd(n.nom), a: n.apps }), logos: n.liste.map((a) => a.logo), i: i + 1, sel: st.niche === n.id && answered, cls: optCls("pd-tile", st.picked === n.id), pick: () => this.answer("niche", n.id) }));
    const times = K.TIMES.map((t, i) => ({ l: t.l, aria: t.l.replace(/\u00A0/g, " ") + ", " + vpd(t.vids), i: i + 1, sel: st.time === t.v, cls: optCls("pd-tcard", st.picked === t.v), sub: vpd(t.vids), bars: [1, 2, 3, 4].map((b) => "pd-bar" + (b <= i + 1 ? " on" : "")), pick: () => this.answer("time", t.v) }));
    const visages = K.VISAGES.map((o, i) => ({ l: o.l, icon: o.icon, i: i + 1, sel: st.visage === o.id && answered, cls: optCls("pd-opt", st.picked === o.id), pick: () => this.answer("visage", o.id) }));
    const blocages = K.BLOCAGES.map((o, i) => ({ l: o.l, i: i + 1, sel: st.blocage === o.id, cls: optCls("pd-opt", st.picked === o.id), pick: () => this.answer("blocage", o.id) }));
    const visageD = K.VISAGES.find((o) => o.id === st.visage) || K.VISAGES[1];
    const blocD = K.BLOCAGES.find((o) => o.id === st.blocage) || K.BLOCAGES[1];
    const timeReact = cap >= vidMin
      ? $T("{v}, à 20 minutes chacune. Pour {m} €, il en faut {r} : ça passe.", "{v}, at 20 minutes each. For ${m}, you need {r}: that works.", { v: vpd(timeD.vids), m: K.grp(amount), r: vidTxt })
      : $T("{v}, à 20 minutes chacune. Pour {m} €, il en faut {r} : on comblera avec des créatrices.", "{v}, at 20 minutes each. For ${m}, you need {r}: creators will fill the gap.", { v: vpd(timeD.vids), m: K.grp(amount), r: vidTxt });
    const top = N.liste.slice().sort((a, b) => b.videos - a.videos)[0];
    const nicheD = { nom: N.id === "tout" ? $T("Toutes les niches", "All niches") : K.trd(N.nom), apps: N.apps, logos: N.liste.map((a) => a.logo), top: { nom: top.nom, logo: top.logo, vid: K.grp(top.videos) } };
    const byViews = N.liste.filter((a) => a.cover).sort((a, b) => K.parseV(b.vues) - K.parseV(a.vues));
    const fanOf = (a, cls) => ({ cls, src: a.cover, logo: a.logo, app: a.nom, v: K.sp(a.vues), h: a.compte });
    const fan = [byViews[1] && fanOf(byViews[1], "pd-card pd-c2"), byViews[2] && fanOf(byViews[2], "pd-card pd-c3"), byViews[0] && fanOf(byViews[0], "pd-card pd-c1")].filter(Boolean);
    const pctC = Math.min(100, st.pct);
    const checks = [
      { t: $T("Tes réponses lues", "Reading your answers"), at: 15 },
      { t: $T("{n} apps de {x} passées au crible", "Screening {n} apps in {x}", { n: K.grp(N.apps), x: N.id === "tout" ? $T("toutes les niches", "all niches") : K.trd(N.nom) }), at: 60 },
      { t: $T("Les comptes qui marchent sur ton marché", "Finding the accounts winning in your market"), at: 95 }
    ].map((c, i, arr) => ({ t: c.t, cls: "pd-ck" + (pctC >= c.at ? " done" : (i === 0 || pctC >= arr[i - 1].at) ? " run" : "") }));
    const shown = Math.min(comptes, 3);
    const accts = Array.from({ length: shown }, (_, i) => {
      const per = Math.min(3, Math.ceil(vidMax / comptes));
      const minPer = Math.min(per, Math.max(1, Math.floor(vidMin / comptes)));
      return { n: i + 1, lbl: $T("Compte {n}", "Account {n}", { n: i + 1 }), vids: Array.from({ length: per }, (_, j) => ({ cls: "pd-vid" + (j < minPer ? "" : " opt"), d: (300 + i * 120 + j * 70) + "ms" })) };
    });
    const pop = st.popup ? K.POPS[st.popup - 1] : K.POPS[0];
    const chosen = K.pick(N, st.marche);
    // Sur le site anglais, la fiche App Store américaine de l'app (sous-titre, note, prix en dollars).
    const A = en && chosen.app.en ? Object.assign({}, chosen.app, { quoi: chosen.app.en.quoi, note: chosen.app.en.note, prix: chosen.app.en.prix }) : chosen.app;
    const prix = A.prix && A.prix.min && A.prix.max ? (en ? $T("${a} à ${b}", "${a} to ${b}", { a: A.prix.min, b: A.prix.max }) : A.prix.min + " à " + A.prix.max + " €") : "";
    const app = {
      nom: A.nom, logo: A.logo, cover: A.cover, vues: K.sp(A.vues), quoi: A.note ? A.quoi + " · App Store " + A.note : A.quoi,
      titre: N.id === "tout" ? $T("{a} cartonne en ce moment.", "{a} is blowing up right now.", { a: A.nom }) : $T("{a} cartonne dans ta niche.", "{a} is blowing up in your niche.", { a: A.nom }),
      comptes: K.grp(A.comptes), comptesL: en
        ? ((A.en && A.en.us) > 0 ? $T("comptes la poussent, dont {n} aux États-Unis", "accounts pushing it, including {n} in the US", { n: K.grp(A.en.us) }) : $T("comptes la poussent", "accounts pushing it"))
        : (A.fr > 0 ? $T("comptes la poussent, dont {n} en France", "accounts pushing it, including {n} in France", { n: K.grp(A.fr) }) : $T("comptes la poussent", "accounts pushing it")),
      videos: K.grp(A.videos), prix, hasPrix: !!prix
    };
    const others = chosen.others.map((a, i) => ({ logo: a.logo, w1: (42 - i * 6) + "%", w2: (70 - i * 8) + "%" }));
    const counts = { apps: N.liste.length, formats: N.liste.reduce((t, a) => t + a.formats, 0), comptes: N.liste.reduce((t, a) => t + a.reseau, 0) };
    const strip = byViews.slice(0, 3).map((a) => a.cover);
    const planA = { sel: st.plan === "annuel", cls: "pd-plan" + (st.plan === "annuel" ? " is-sel" : "") };
    const planM = { sel: st.plan === "mensuel", cls: "pd-plan" + (st.plan === "mensuel" ? " is-sel" : "") };
    // Le Black Friday (−50 % sur l'annuel) a pris fin le 1er décembre 2026 à minuit, heure de Paris : la même date que le
    // paiement (convex/whop.ts, BF_END) et que les Formules de l'app. Après, l'annuel au prix facturé : 359,88 € par an.
    const bf = Date.now() < Date.parse("2026-12-01T00:00:00+01:00");
    const annuel = { bf, billed: bf ? $T("179,88 € par an", "$179.88 a year") : $T("359,88 € par an", "$359.88 a year"), month: bf ? $T("14,99 €", "$14.99") : $T("29,99 €", "$29.99") };
    const prenom = (this.props.user && this.props.user.prenom) || this.props.prenom || "";
    return {
      v: {
        s, pct, progW: pct + "%",
        asking: isQ ? !answered : false, answered: isQ ? answered : false,
        amountIdx: st.amountIdx, amountP: (st.amountIdx / 10).toFixed(3), amountTxt: K.grp(amount), tier,
        amtCls: "pd-amt pd-pop-in" + (amount >= 10000 ? " is-long" : ""),
        vuesTxt: en ? ((/M$/.test(K.big(vMin)) && /M$/.test(K.big(vMax)) ? K.big(vMin).slice(0, -1) : K.big(vMin)) + "–" + K.big(vMax)) : K.big(vMin).replace(/ M$/, "") + " à " + K.big(vMax), vpvTxt: K.grp(N.vpv),
        vidMin, vidMax, vidTxt, vidUnit, comptes, comptesTxt, verdict, accts, moreAccts: comptes > 3, moreN: comptes - 3,
        niches, nicheD, times, timeD, timeReact, visages, visageD, blocages, blocD,
        fan, checks, gaugeOff: (540.4 * (1 - pctC / 100)).toFixed(1), popOpen: !!st.popup, pop, calcOpen: st.calcOpen,
        fpCls: "pd-fp pd-in" + (st.holding ? " is-down" : "") + (st.signed ? " is-signed" : ""), holdOff: (427.3 * (1 - st.hold / 100)).toFixed(1),
        holdLbl: st.signed ? $T("Signé. On prépare ton plan.", "Signed. Getting your plan ready.") : $T("Maintiens appuyé pour signer", "Press and hold to sign"),
        app, others, counts, strip, planA, planM, annuel,
        payTitle: prenom ? $T("Débloque ton plan, {p}.", "Unlock your plan, {p}.", { p: prenom }) : $T("Débloque ton plan.", "Unlock your plan."),
        busy: st.busy, error: st.error, hasError: !!st.error, exists: st.exists
      },
      rootCls: (this.props.nu ? "pd pd-nu" : "pd") + (st.calme ? " pd-calme" : ""),
      next: this.next, back: this.back, onAmount: this.onAmount, pickNicheAll: this.pickNicheAll,
      popYes: this.popYes, popNo: this.popNo, toggleCalc: this.toggleCalc,
      holdStart: this.holdStart, holdEnd: this.holdEnd, holdKey: this.holdKey, pickAnnuel: this.pickAnnuel, pickMensuel: this.pickMensuel,
      pay: this.pay, later: this.laterFn, submit: this.submit, google: this.google
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": $v.rootCls, "role": "main" },
        $h("div", { "class": "pd-bg", "aria-hidden": "true" }),
        $h("div", { "class": "pd-dots", "aria-hidden": "true" }),
        $h("div", { "class": "pd-blob pd-b1", "aria-hidden": "true" }),
        $h("div", { "class": "pd-blob pd-b2", "aria-hidden": "true" }),
        $h("header", { "class": "pd-head" },
          $h("div", { "class": "pd-hl" },
            $h("button", { "type": "button", "class": "pd-back", "aria-label": $T("Retour", "Back"), "onClick": $v.back },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M19 12H5M11 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            $h("div", { "class": "pd-logo" },
              $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#4C9AFF" }),
                $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
                $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF" }),
                $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF" })
              ),
              $h("span", { "class": "pd-word" },
                $T("kopycat", "kopycat")
              )
            )
          ),
          $h("div", { "class": "pd-prog", "role": "progressbar", "aria-label": $T("Avancement", "Progress"), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": $v.v?.pct },
            $h("div", { "class": "pd-progf", "style": `width: ${$t($v.v?.progW)}` })
          ),
          $h("div", { "class": "pd-hr" },
            ($v.v?.s?.inscription) ? [
              $h("button", { "type": "button", "class": "pd-link" },
                $T("Se connecter", "Log in")
              )
            ] : null
          )
        ),
        ($v.v?.s?.accueil) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("BIENVENUE", "WELCOME"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 1; font-size: 76px" },
                $T("Trouve l'app à copier dans ta niche.", "Find the app to copy in your niche.")
              ),
              $h("p", { "class": "pd-lead pd-in", "style": "--i: 2" },
                $T("Cinq questions, et le Radar te sort ton plan : l'app qui marche, ses formats et ton rythme.", "Five questions, and the Radar builds your plan: the app that’s working, its formats and your pace.")
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 3" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Construire mon plan", "Build my plan"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ),
            $h("div", { "class": "pd-r" },
              $h("div", { "class": "pd-panel pd-in", "style": "--i: 2; padding: 40px" },
                $h("div", { "style": "position: relative; display: flex; align-items: flex-start; justify-content: space-between" },
                  $h("div", { "style": "position: absolute; left: 50px; right: 50px; top: 39px; height: 2px; background: rgba(255,255,255,0.10)" }),
                  $h("div", { "style": "position: absolute; left: 50px; top: 39px; height: 2px; width: 22%; background: linear-gradient(90deg,#4C9AFF,#0B6FE0); box-shadow: 0 0 14px rgba(76,154,255,0.7)" }),
                  $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100px" },
                    $h("div", { "style": "width: 80px; height: 80px; border-radius: 50%; background: #FFFFFF; color: #05070C; display: grid; place-items: center; box-shadow: 0 0 0 8px rgba(255,255,255,0.08), 0 16px 40px rgba(76,154,255,0.45)" },
                      $h("svg", { "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "style": "font-size: 17px; font-weight: 600" },
                      $T("Toi", "You")
                    )
                  ),
                  $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100px" },
                    $h("div", { "style": "width: 80px; height: 80px; border-radius: 50%; background: #0D111A; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.14); color: #9AA3B2; display: grid; place-items: center" },
                      $h("svg", { "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "style": "font-size: 17px; color: #8A93A3" },
                      $T("Ta niche", "Your niche")
                    )
                  ),
                  $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100px" },
                    $h("div", { "style": "width: 80px; height: 80px; border-radius: 50%; background: #0D111A; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.14); color: #9AA3B2; display: grid; place-items: center" },
                      $h("svg", { "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M3 17l5.5-5.5 3.5 3.5L20 7M14 7h6v6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "style": "font-size: 17px; color: #8A93A3" },
                      $T("Ton plan", "Your plan")
                    )
                  )
                ),
                $h("div", { "style": "position: relative; display: flex; flex-direction: column; margin-top: 36px" },
                  $h("div", { "style": "display: flex; align-items: center; gap: 18px; padding: 20px 0; border-top: 1px solid rgba(255,255,255,0.08)" },
                    $h("img", { "loading": "lazy", "decoding": "async", "class": "pd-logo-s", "src": "/media/simulateur/solaia.jpg", "alt": "" }),
                    $h("span", { "style": "font-size: 19px; color: #E6E9EF" },
                      $T("L'app qui marche déjà dans ta niche", "The app already working in your niche")
                    )
                  ),
                  $h("div", { "style": "display: flex; align-items: center; gap: 18px; padding: 20px 0; border-top: 1px solid rgba(255,255,255,0.08)" },
                    $h("span", { "class": "pd-ico", "style": "width: 40px; height: 40px; border-radius: 11px" },
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M4 5h16v14H4zM10 9l5 3-5 3z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "style": "font-size: 19px; color: #E6E9EF" },
                      $T("Ses formats, à refaire tels quels", "Its formats, ready to remake as is")
                    )
                  ),
                  $h("div", { "style": "display: flex; align-items: center; gap: 18px; padding: 20px 0; border-top: 1px solid rgba(255,255,255,0.08)" },
                    $h("span", { "class": "pd-ico", "style": "width: 40px; height: 40px; border-radius: 11px" },
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M3 17l5.5-5.5 3.5 3.5L20 7M14 7h6v6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "style": "font-size: 19px; color: #E6E9EF" },
                      $T("Combien de vidéos par jour pour ton objectif", "How many videos a day for your goal")
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.objectif) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $T("Combien tu veux gagner par mois ?", "How much do you want to make a month?")
              ),
              $h("div", { "class": "pd-badge pd-in", "style": "--i: 1" },
                $t($v.v?.tier?.badge)
              ),
              $h("p", { "class": "pd-lead pd-in", "style": "--i: 2" },
                $t($v.v?.tier?.text)
              )
            ),
            $h("div", { "class": "pd-r", "style": "gap: 24px" },
              $h("div", { "class": $v.v?.amtCls, "style": "--i: 1" },
                $T("{0} €", "${0}", [$t($v.v?.amountTxt)])
              ),
              $h("div", { "class": "pd-in", "style": "--i: 2" },
                $h("input", { "class": "pd-range", "type": "range", "min": "0", "max": "10", "step": "1", "value": $v.v?.amountIdx, "onInput": $v.onAmount, "aria-label": $T("Montant visé par mois", "Monthly goal"), "style": `--p: ${$t($v.v?.amountP)}` }),
                $h("div", { "class": "pd-scale" },
                  $h("span", null,
                    $T("500 €", "$500")
                  ),
                  $h("span", null,
                    $T("30 000 €", "$30,000")
                  )
                )
              ),
              $h("div", { "class": "pd-live pd-in", "style": "--i: 3" },
                $h("span", { "class": "pd-livel" },
                  $T("Il te faut", "You need")
                ),
                $h("b", null,
                  $T("{0} de vues par mois", "{0} views a month", [$t($v.v?.vuesTxt)])
                )
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 4" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.niche) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $T("Quelle niche te parle ?", "Which niche speaks to you?")
              ),
              ($v.v?.asking) ? [
                $h("button", { "type": "button", "class": "pd-quiet pd-in", "style": "--i: 1", "onClick": $v.pickNicheAll },
                  $T("Je ne sais pas encore", "I don’t know yet")
                )
              ] : null,
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-chip pd-pop-in", "style": "--i: 1" },
                  $h("span", { "class": "pd-tick" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", null,
                    $t($v.v?.nicheD?.nom)
                  )
                )
              ] : null
            ),
            $h("div", { "class": "pd-r" },
              ($v.v?.asking) ? [
                $h("div", { "class": "pd-ngrid" },
                  ($l($v.v?.niches)).map((n) => [
                    $h("button", { "type": "button", "class": n?.cls, "style": `--i: ${$t(n?.i)}`, "onClick": n?.pick, "aria-pressed": n?.sel, "aria-label": n?.aria },
                      $h("div", { "class": "pd-stack" },
                        ($l(n?.logos)).map((lg) => [
                          $h("img", { "loading": "lazy", "decoding": "async", "class": "pd-logo-s", "src": $u(lg), "alt": "" })
                        ])
                      ),
                      $h("div", null,
                        $h("div", { "class": "pd-tn" },
                          $t(n?.nom)
                        ),
                        $h("div", { "class": "pd-ts" },
                          $T("{0} apps suivies", "{0} apps tracked", [$t(n?.apps)])
                        )
                      )
                    )
                  ])
                )
              ] : null,
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-react pd-in", "style": "--i: 1" },
                  $h("div", { "class": "pd-stack", "style": "position: relative" },
                    ($l($v.v?.nicheD?.logos)).map((lg) => [
                      $h("img", { "loading": "lazy", "decoding": "async", "class": "pd-logo-s", "src": $u(lg), "alt": "", "style": "width: 60px; height: 60px; border-radius: 16px" })
                    ])
                  ),
                  $h("div", { "class": "pd-napps" },
                    $t($v.v?.nicheD?.apps),
                    $h("span", { "style": "font-size: 38px; letter-spacing: -0.02em; color: #9AA3B2" },
                      " ", $T("apps", "apps")
                    )
                  ),
                  $h("p", { "class": "pd-rtxt", "style": "margin-top: 12px" },
                    $T("poussées par des comptes en ce moment, dans ta niche.", "pushed by accounts right now, in your niche.")
                  ),
                  $h("div", { "class": "pd-sep" }),
                  $h("div", { "style": "position: relative; display: flex; align-items: center; gap: 16px" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.nicheD?.top?.logo), "alt": "", "style": "width: 48px; height: 48px; border-radius: 13px; background: #FFFFFF" }),
                    $h("div", { "style": "font-size: 17px; line-height: 1.45; color: #C7CDD8" },
                      $T("La plus copiée :", "Most copied:"), " ",
                      $h("b", { "style": "color: #FFFFFF" },
                        $t($v.v?.nicheD?.top?.nom)
                      ),
                      $h("br", null),
                      $T("{0} vidéos cette semaine", "{0} videos this week", [$t($v.v?.nicheD?.top?.vid)])
                    )
                  )
                ),
                $h("div", { "class": "pd-foot pd-in", "style": "--i: 2" },
                  $h("span", { "class": "pd-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                      $T("Continuer", "Continue"),
                      $h("span", { "class": "sw-btn-tile" },
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ] : null
            )
          )
        ] : null,
        ($v.v?.s?.temps) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $T("Combien de temps par jour ?", "How much time per day?")
              ),
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-chip pd-pop-in", "style": "--i: 1" },
                  $h("span", { "class": "pd-tick" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", null,
                    $T("{0} par jour", "{0} a day", [$t($v.v?.timeD?.l)])
                  )
                )
              ] : null
            ),
            $h("div", { "class": "pd-r" },
              ($v.v?.asking) ? [
                $h("div", { "class": "pd-tgrid" },
                  ($l($v.v?.times)).map((t) => [
                    $h("button", { "type": "button", "class": t?.cls, "style": `--i: ${$t(t?.i)}`, "onClick": t?.pick, "aria-pressed": t?.sel, "aria-label": t?.aria },
                      $h("div", { "class": "pd-bars", "aria-hidden": "true" },
                        ($l(t?.bars)).map((b) => [
                          $h("span", { "class": b })
                        ])
                      ),
                      $h("div", null,
                        $h("div", { "class": "pd-tl" },
                          $t(t?.l)
                        ),
                        $h("div", { "class": "pd-ts", "style": "font-size: 15px; margin-top: 8px" },
                          $t(t?.sub)
                        )
                      )
                    )
                  ])
                )
              ] : null,
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-react pd-in", "style": "--i: 1" },
                  $h("svg", { "class": "pd-spark", "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" })
                  ),
                  $h("p", { "class": "pd-rtxt" },
                    $t($v.v?.timeReact)
                  )
                ),
                $h("div", { "class": "pd-foot pd-in", "style": "--i: 2" },
                  $h("span", { "class": "pd-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                      $T("Continuer", "Continue"),
                      $h("span", { "class": "sw-btn-tile" },
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ] : null
            )
          )
        ] : null,
        ($v.v?.s?.visage) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $T("Tu es prêt à te montrer en vidéo ?", "Ready to show your face on video?")
              ),
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-chip pd-pop-in", "style": "--i: 1" },
                  $h("span", { "class": "pd-tick" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", null,
                    $t($v.v?.visageD?.l)
                  )
                )
              ] : null
            ),
            $h("div", { "class": "pd-r" },
              ($v.v?.asking) ? [
                $h("div", { "class": "pd-list" },
                  ($l($v.v?.visages)).map((o) => [
                    $h("button", { "type": "button", "class": o?.cls, "style": `--i: ${$t(o?.i)}`, "onClick": o?.pick, "aria-pressed": o?.sel, "aria-label": o?.l },
                      $h("span", { "class": "pd-ico" },
                        $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": o?.icon, "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $h("span", null,
                        $t(o?.l)
                      )
                    )
                  ])
                )
              ] : null,
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-react pd-in", "style": "--i: 1; padding: 32px" },
                  $h("p", { "class": "pd-rtxt", "style": "margin-top: 0; font-size: 26px" },
                    $t($v.v?.visageD?.r)
                  ),
                  $h("div", { "style": "position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 24px" },
                    ($l($v.v?.visageD?.covers)).map((c) => [
                      $h("div", { "class": "pd-vcov" },
                        $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c?.src), "alt": "", "style": "display: block; width: 100%; height: 100%; object-fit: cover" }),
                        $h("div", { "style": "position: absolute; inset: 0; background: linear-gradient(180deg, rgba(5,7,12,0) 45%, rgba(5,7,12,0.9))" }),
                        $h("div", { "style": "position: absolute; left: 14px; right: 14px; bottom: 14px; font-size: 14px; line-height: 1.3; color: #C7CDD8" },
                          $h("b", { "style": "display: block; font-family: var(--font-display); font-size: 22px; color: #FFFFFF" },
                            $t(c?.v)
                          ),
                          $h("span", null,
                            $t(c?.app)
                          )
                        )
                      )
                    ])
                  )
                ),
                $h("div", { "class": "pd-foot pd-in", "style": "--i: 2" },
                  $h("span", { "class": "pd-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                      $T("Continuer", "Continue"),
                      $h("span", { "class": "sw-btn-tile" },
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ] : null
            )
          )
        ] : null,
        ($v.v?.s?.blocage) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $T("Qu'est-ce qui t'a bloqué jusqu'ici ?", "What’s held you back so far?")
              ),
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-chip pd-pop-in", "style": "--i: 1" },
                  $h("span", { "class": "pd-tick" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", null,
                    $t($v.v?.blocD?.l)
                  )
                )
              ] : null
            ),
            $h("div", { "class": "pd-r" },
              ($v.v?.asking) ? [
                $h("div", { "class": "pd-list" },
                  ($l($v.v?.blocages)).map((o) => [
                    $h("button", { "type": "button", "class": o?.cls, "style": `--i: ${$t(o?.i)}`, "onClick": o?.pick, "aria-pressed": o?.sel, "aria-label": o?.l },
                      $h("span", null,
                        $t(o?.l)
                      )
                    )
                  ])
                )
              ] : null,
              ($v.v?.answered) ? [
                $h("div", { "class": "pd-react pd-in", "style": "--i: 1" },
                  $h("svg", { "class": "pd-spark", "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" })
                  ),
                  $h("p", { "class": "pd-rtxt" },
                    $t($v.v?.blocD?.r)
                  )
                ),
                $h("div", { "class": "pd-foot pd-in", "style": "--i: 2" },
                  $h("span", { "class": "pd-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                      $T("Continuer", "Continue"),
                      $h("span", { "class": "sw-btn-tile" },
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ] : null
            )
          )
        ] : null,
        ($v.v?.s?.preuve) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("CETTE SEMAINE DANS TA NICHE", "THIS WEEK IN YOUR NICHE"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 1" },
                $T("Ça poste déjà. Et ça fait des vues.", "They’re already posting. And getting views.")
              ),
              $h("p", { "class": "pd-lead pd-in", "style": "--i: 2" },
                $T("Des petits comptes, une app derrière chaque vidéo. Le Radar les suit tous.", "Small accounts, an app behind every video. The Radar tracks them all.")
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 3" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ),
            $h("div", { "class": "pd-r" },
              $h("div", { "class": "pd-fan" },
                ($l($v.v?.fan)).map((c) => [
                  $h("div", { "class": c?.cls },
                    $h("img", { "loading": "lazy", "decoding": "async", "class": "pd-cv", "src": $u(c?.src), "alt": "" }),
                    $h("span", { "class": "pd-play", "aria-hidden": "true" },
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24" },
                        $h("path", { "d": "M8 5l11 7-11 7z", "fill": "#FFFFFF" })
                      )
                    ),
                    $h("div", { "class": "pd-cardm" },
                      $h("span", { "class": "pd-applbl" },
                        $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c?.logo), "alt": "" }),
                        $h("span", null,
                          $t(c?.app)
                        )
                      ),
                      $h("span", { "class": "pd-views" },
                        $t(c?.v)
                      ),
                      $h("span", { "class": "pd-handle" },
                        "@", $t(c?.h)
                      )
                    )
                  )
                ])
              )
            )
          )
        ] : null,
        ($v.v?.s?.calcul) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("RADAR", "RADAR"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 1" },
                $T("On fouille ta niche.", "Searching your niche.")
              ),
              $h("div", { "class": "pd-checks pd-in", "style": "--i: 2" },
                ($l($v.v?.checks)).map((c) => [
                  $h("div", { "class": c?.cls },
                    $h("span", { "class": "pd-ckd" },
                      $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", null,
                      $t(c?.t)
                    )
                  )
                ])
              )
            ),
            $h("div", { "class": "pd-r", "style": "align-items: center" },
              $h("div", { "class": "pd-gauge pd-pop-in", "style": "--i: 2" },
                $h("div", { "class": "pd-sweep", "aria-hidden": "true" }),
                $h("svg", { "viewBox": "0 0 200 200", "aria-hidden": "true" },
                  $h("circle", { "cx": "100", "cy": "100", "r": "86", "fill": "none", "stroke": "rgba(255,255,255,0.10)", "stroke-width": "8" }),
                  $h("circle", { "cx": "100", "cy": "100", "r": "86", "fill": "none", "stroke": "url(#kgd)", "stroke-width": "8", "stroke-linecap": "round", "stroke-dasharray": "540.4", "style": `stroke-dashoffset: ${$t($v.v?.gaugeOff)}; transition: stroke-dashoffset .2s linear` }),
                  $h("defs", null,
                    $h("linearGradient", { "id": "kgd", "x1": "0", "y1": "0", "x2": "1", "y2": "1" },
                      $h("stop", { "offset": "0", "stop-color": "#4C9AFF" }),
                      $h("stop", { "offset": "1", "stop-color": "#0B6FE0" })
                    )
                  )
                ),
                $h("div", { "class": "pd-gnum" },
                  $h("span", null,
                    $t($v.v?.pct),
                    $h("small", null,
                      "%"
                    )
                  )
                )
              )
            ),
            ($v.v?.popOpen) ? [
              $h("div", { "class": "pd-veil", "aria-hidden": "true" }),
              $h("div", { "class": "pd-pop", "role": "dialog", "aria-modal": "true", "aria-label": $v.v?.pop?.q },
                $h("div", { "class": "pd-eb" },
                  $h("b", null,
                    "["
                  ),
                  "\u00a0", $T("PENDANT QUE ÇA TOURNE", "WHILE YOU WAIT"), "\u00a0",
                  $h("b", null,
                    "]"
                  )
                ),
                $h("h2", null,
                  $t($v.v?.pop?.q)
                ),
                $h("p", null,
                  $t($v.v?.pop?.t)
                ),
                $h("div", { "class": "pd-two" },
                  $h("button", { "type": "button", "onClick": $v.popNo },
                    $t($v.v?.pop?.no)
                  ),
                  $h("button", { "type": "button", "class": "yes", "onClick": $v.popYes },
                    $t($v.v?.pop?.yes)
                  )
                )
              )
            ] : null
          )
        ] : null,
        ($v.v?.s?.plan) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l", "style": "gap: 18px" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("TON PLAN · CALCULÉ SUR TES RÉPONSES", "YOUR PLAN · BUILT FROM YOUR ANSWERS"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("div", { "class": "pd-lbl pd-in", "style": "--i: 1; margin-top: 10px" },
                $T("POUR VISER {0} € PAR MOIS", "TO HIT ${0} A MONTH", [$t($v.v?.amountTxt)])
              ),
              $h("div", { "class": "pd-big pd-in", "style": "--i: 2" },
                $t($v.v?.vidTxt), " ", $t($v.v?.vidUnit)
              ),
              $h("div", { "class": "pd-sub pd-in", "style": "--i: 3" },
                $T("par jour, sur {0}", "a day, across {0}", [$t($v.v?.comptesTxt)])
              ),
              $h("span", { "class": "pd-ok pd-in", "style": "--i: 4; margin-top: 8px" },
                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $h("span", null,
                  $t($v.v?.verdict)
                )
              )
            ),
            $h("div", { "class": "pd-r" },
              $h("div", { "class": "pd-panel pd-in", "style": "--i: 2" },
                $h("div", { "class": "pd-accts", "style": "position: relative" },
                  ($l($v.v?.accts)).map((a) => [
                    $h("div", { "class": "pd-acct" },
                      $h("div", { "class": "pd-acctl" },
                        $t(a?.lbl)
                      ),
                      $h("div", { "class": "pd-vids" },
                        ($l(a?.vids)).map((vd) => [
                          $h("i", { "class": vd?.cls, "style": `--d: ${$t(vd?.d)}` })
                        ])
                      )
                    )
                  ])
                ),
                ($v.v?.moreAccts) ? [
                  $h("div", { "style": "position: relative; margin-top: 14px; font-size: 16px; color: #9AA3B2" },
                    $T("et {0} autres comptes au même rythme", "and {0} more accounts at the same pace", [$t($v.v?.moreN)])
                  )
                ] : null,
                $h("div", { "class": "pd-rows", "style": "position: relative; margin-top: 22px" },
                  $h("div", { "class": "pd-row" },
                    $h("span", null,
                      $T("Vues à faire par mois", "Views needed per month")
                    ),
                    $h("b", null,
                      $t($v.v?.vuesTxt)
                    )
                  ),
                  $h("div", { "class": "pd-row" },
                    $h("span", null,
                      $T("Vues par vidéo dans ta niche", "Views per video in your niche")
                    ),
                    $h("b", null,
                      $t($v.v?.vpvTxt)
                    )
                  ),
                  $h("div", { "class": "pd-row" },
                    $h("span", null,
                      $T("Ton temps", "Your time")
                    ),
                    $h("b", null,
                      $T("{0} par jour", "{0} a day", [$t($v.v?.timeD?.l)])
                    )
                  )
                ),
                $h("div", { "style": "position: relative; margin-top: 6px" },
                  $h("button", { "type": "button", "class": "pd-calcbtn", "onClick": $v.toggleCalc, "aria-expanded": $v.v?.calcOpen },
                    $T("Voir le calcul", "See the math")
                  ),
                  ($v.v?.calcOpen) ? [
                    $h("div", { "class": "pd-calc" },
                      $T("{0} € ÷ 2,50 à 3,50 € les 1 000 vues = {1} de vues", "${0} ÷ $2.50–$3.50 per 1,000 views = {1} views", [$t($v.v?.amountTxt), $t($v.v?.vuesTxt)]),
                      $h("br", null),
                      $T("÷ {0} vues par vidéo ÷ 30 jours = {1} {2} par jour", "÷ {0} views per video ÷ 30 days = {1} {2} a day", [$t($v.v?.vpvTxt), $t($v.v?.vidTxt), $t($v.v?.vidUnit)]),
                      $h("br", null),
                      $T("÷ 3 vidéos par compte = {0}", "÷ 3 videos per account = {0}", [$t($v.v?.comptesTxt)])
                    )
                  ] : null
                )
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 3" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.manque) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $t($v.v?.blocD?.manque)
              ),
              $h("div", { "class": "pd-note pd-in", "style": "--i: 1" },
                $h("svg", { "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: #7DB5FF" },
                  $h("path", { "d": "M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $h("span", null,
                  $T("C'est exactement ce que le Radar te donne.", "That’s exactly what the Radar gives you.")
                )
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 2" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ),
            $h("div", { "class": "pd-r" },
              $h("div", { "class": "pd-cmp" },
                $h("div", { "class": "pd-col pd-in", "style": "--i: 1" },
                  $h("div", { "class": "pd-colh", "style": "color: #9AA3B2" },
                    $T("Seul", "On your own")
                  ),
                  $h("div", { "class": "pd-li" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 7l10 10M17 7L7 17", "fill": "none", "stroke": "#8A93A3", "stroke-width": "2.2", "stroke-linecap": "round" })
                    ),
                    $T("Tu postes au hasard", "You post at random")
                  ),
                  $h("div", { "class": "pd-li" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 7l10 10M17 7L7 17", "fill": "none", "stroke": "#8A93A3", "stroke-width": "2.2", "stroke-linecap": "round" })
                    ),
                    $T("200 vues, tu lâches", "200 views and you quit")
                  ),
                  $h("div", { "class": "pd-li" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 7l10 10M17 7L7 17", "fill": "none", "stroke": "#8A93A3", "stroke-width": "2.2", "stroke-linecap": "round" })
                    ),
                    $T("Tu ne sais pas quoi copier", "You don’t know what to copy")
                  )
                ),
                $h("div", { "class": "pd-col win pd-in", "style": "--i: 2" },
                  $h("div", { "class": "pd-colh" },
                    $T("Avec Kopycat", "With Kopycat")
                  ),
                  $h("div", { "class": "pd-li", "style": "color: #FFFFFF" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("L'app qui marche dans ta niche", "The app that’s working in your niche")
                  ),
                  $h("div", { "class": "pd-li", "style": "color: #FFFFFF" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("Ses formats, à refaire", "Its formats, ready to remake")
                  ),
                  $h("div", { "class": "pd-li", "style": "color: #FFFFFF" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("Les comptes derrière, à suivre", "The accounts behind it, worth following")
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.inscription) ? [
          $h("section", { "class": "pd-scr", "aria-hidden": "true", "style": "filter: blur(12px); opacity: .6; pointer-events: none" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("L'APP À COPIER", "THE APP TO COPY"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1" },
                $t($v.v?.app?.titre)
              )
            ),
            $h("div", { "class": "pd-r" },
              $h("div", { "class": "pd-app" },
                $h("div", { "class": "pd-apph" },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.logo), "alt": "" }),
                  $h("div", null,
                    $h("div", { "class": "pd-appn" },
                      $t($v.v?.app?.nom)
                    ),
                    $h("div", { "class": "pd-appq" },
                      $t($v.v?.app?.quoi)
                    )
                  )
                ),
                $h("div", { "class": "pd-appb" },
                  $h("div", { "class": "pd-mini" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.cover), "alt": "" })
                  ),
                  $h("div", { "class": "pd-stats" },
                    $h("div", { "class": "pd-stat" },
                      $h("b", null,
                        $t($v.v?.app?.comptes)
                      )
                    ),
                    $h("div", { "class": "pd-stat" },
                      $h("b", null,
                        $t($v.v?.app?.videos)
                      )
                    )
                  )
                )
              )
            )
          ),
          $h("div", { "class": "pd-veil", "style": "background: rgba(5,7,12,0.35); top: 96px", "aria-hidden": "true" }),
          $h("div", { "class": "pd-modal", "role": "dialog", "aria-modal": "true", "aria-label": $T("Créer ton compte", "Create your account") },
            $h("div", { "style": "display: flex; align-items: flex-start; justify-content: space-between; gap: 16px" },
              $h("h2", null,
                $T("Dernière étape avant ton app.", "Last step before your app.")
              ),
              $h("span", { "class": "pd-lock", "style": "width: 48px; height: 48px; color: #9AC4FF" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            ),
            $h("button", { "type": "button", "class": "pd-google", "onClick": $v.google, "disabled": $v.v?.busy },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z", "fill": "#4285F4" }),
                $h("path", { "d": "M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z", "fill": "#34A853" }),
                $h("path", { "d": "M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z", "fill": "#FBBC05" }),
                $h("path", { "d": "M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z", "fill": "#EA4335" })
              ),
              $T("Continuer avec Google", "Continue with Google")
            ),
            $h("div", { "class": "pd-or" },
              $h("span", null,
                $T("ou", "or")
              )
            ),
            $h("form", { "class": "pd-form", "onSubmit": $v.submit, "novalidate": "novalidate" },
              $h("label", { "class": "pd-field" },
                $h("span", { "class": "pd-flbl" },
                  $T("E-mail", "Email")
                ),
                $h("input", { "class": "pd-input", "name": "email", "type": "email", "placeholder": $T("toi@exemple.fr", "you@example.com"), "autocomplete": "email" })
              ),
              $h("label", { "class": "pd-field" },
                $h("span", { "class": "pd-flbl" },
                  $T("Mot de passe", "Password")
                ),
                $h("input", { "class": "pd-input", "name": "password", "type": "password", "placeholder": $T("8 caractères minimum", "At least 8 characters"), "autocomplete": "new-password" })
              ),
              ($v.v?.hasError) ? [
                $h("p", { "class": "pd-err", "role": "alert" },
                  $t($v.v?.error)
                )
              ] : null,
              $h("p", { "class": "pd-legal" },
                $T("En continuant, tu acceptes nos", "By continuing, you agree to our"), " ",
                $h("a", { "href": $p("/cgv") },
                  $T("CGV", "Terms")
                ),
                " ", $T("et notre", "and our"), " ",
                $h("a", { "href": $p("/confidentialite") },
                  $T("politique de confidentialité", "Privacy Policy")
                ),
                "."
              ),
              $h("span", { "class": "pd-cta", "style": "align-self: center" },
                $h("button", { "type": "submit", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "disabled": $v.v?.busy },
                  $T("Débloquer mon app", "Unlock my app"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            ),
            $h("a", { "href": $p("/connexion"), "class": "pd-link", "style": "align-self: center" },
              $T("J'ai déjà un compte", "I already have an account")
            )
          )
        ] : null,
        ($v.v?.s?.app) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("L'APP À COPIER", "THE APP TO COPY"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 1" },
                $t($v.v?.app?.titre)
              ),
              $h("div", { "class": "pd-in", "style": "--i: 2; display: flex; flex-direction: column; gap: 12px" },
                $h("div", { "class": "pd-lbl" },
                  $T("ET 2 AUTRES APPS POUR TOI", "AND 2 MORE APPS FOR YOU")
                ),
                ($l($v.v?.others)).map((o) => [
                  $h("div", { "class": "pd-locked" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(o?.logo), "alt": "" }),
                    $h("div", { "class": "pd-blur" },
                      $h("i", { "style": `width: ${$t(o?.w1)}` }),
                      $h("i", { "style": `width: ${$t(o?.w2)}` })
                    ),
                    $h("span", { "class": "pd-lock" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ])
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 3" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Voir mon plan", "See my plan"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ),
            $h("div", { "class": "pd-r" },
              $h("div", { "class": "pd-app pd-in", "style": "--i: 2" },
                $h("div", { "class": "pd-apph" },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.logo), "alt": "" }),
                  $h("div", null,
                    $h("div", { "class": "pd-appn" },
                      $t($v.v?.app?.nom)
                    ),
                    $h("div", { "class": "pd-appq" },
                      $t($v.v?.app?.quoi)
                    )
                  )
                ),
                $h("div", { "class": "pd-appb" },
                  $h("div", { "class": "pd-mini" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.cover), "alt": $T("Sa meilleure vidéo", "Its top video") }),
                    $h("span", { "class": "pd-play", "aria-hidden": "true" },
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24" },
                        $h("path", { "d": "M8 5l11 7-11 7z", "fill": "#FFFFFF" })
                      )
                    ),
                    $h("span", { "class": "pd-views" },
                      $t($v.v?.app?.vues)
                    )
                  ),
                  $h("div", { "class": "pd-stats" },
                    $h("div", { "class": "pd-stat" },
                      $h("b", null,
                        $t($v.v?.app?.comptes)
                      ),
                      $h("span", { "class": "pd-statl" },
                        $t($v.v?.app?.comptesL)
                      )
                    ),
                    $h("div", { "class": "pd-stat" },
                      $h("b", null,
                        $t($v.v?.app?.videos)
                      ),
                      $h("span", { "class": "pd-statl" },
                        $T("vidéos cette semaine", "videos this week")
                      )
                    ),
                    ($v.v?.app?.hasPrix) ? [
                      $h("div", { "class": "pd-stat" },
                        $h("b", { "style": "font-size: 34px; white-space: nowrap" },
                          $t($v.v?.app?.prix)
                        ),
                        $h("span", { "class": "pd-statl" },
                          $T("dans l'app", "in-app")
                        )
                      )
                    ] : null
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.engagement) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("DERNIÈRE ÉTAPE", "LAST STEP"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 1" },
                $T("Avant ton plan, engage-toi.", "Commit before you see your plan.")
              ),
              $h("div", { "class": "pd-quote pd-in", "style": "--i: 2" },
                $T("« Je poste chaque jour pendant 30 jours. Même quand une vidéo fait 200 vues. »", "“I’ll post every day for 30 days. Even when a video gets 200 views.”")
              )
            ),
            $h("div", { "class": "pd-r", "style": "align-items: center" },
              $h("div", { "class": "pd-fpw pd-in", "style": "--i: 3" },
                $h("button", { "type": "button", "class": $v.v?.fpCls, "onPointerDown": $v.holdStart, "onpointerup": $v.holdEnd, "onpointerleave": $v.holdEnd, "onpointercancel": $v.holdEnd, "onKeyDown": $v.holdKey, "aria-label": $T("Maintenir appuyé pour signer", "Press and hold to sign") },
                  $h("svg", { "class": "pd-ring", "viewBox": "0 0 148 148", "aria-hidden": "true" },
                    $h("circle", { "cx": "74", "cy": "74", "r": "68", "fill": "none", "stroke": "rgba(255,255,255,0.12)", "stroke-width": "3" }),
                    $h("circle", { "cx": "74", "cy": "74", "r": "68", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-dasharray": "427.3", "style": `stroke-dashoffset: ${$t($v.v?.holdOff)}` })
                  ),
                  $h("span", { "class": "pd-fpi" },
                    $h("svg", { "width": "110", "height": "110", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7.5 19.5c1.2-2 1.8-4.3 1.8-6.8a2.7 2.7 0 0 1 5.4 0c0 1.3-.1 2.6-.4 3.8M12 12.7c0 3.2-.9 6.1-2.4 8.3M16.6 18.6c.4-1.8.6-3.8.6-5.9a5.2 5.2 0 0 0-8.9-3.7M4.9 15.6c.4-.9.6-1.9.6-2.9a6.5 6.5 0 0 1 11.5-4.1M19.4 15.2c.1-.8.1-1.6.1-2.5a7.5 7.5 0 0 0-.6-2.9", "fill": "none", "stroke": "currentColor", "stroke-width": "1.3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("span", { "class": "pd-fpl" },
                  $t($v.v?.holdLbl)
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.paywall) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l", "style": "gap: 22px" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("TON PLAN EST PRÊT", "YOUR PLAN IS READY"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 1" },
                $t($v.v?.payTitle)
              ),
              $h("div", { "class": "pd-recap pd-in", "style": "--i: 2" },
                $h("span", { "class": "pd-pill" },
                  $t($v.v?.nicheD?.nom)
                ),
                $h("span", { "class": "pd-pill" },
                  $h("span", null,
                    $T("{0} € / mois", "${0} / month", [$t($v.v?.amountTxt)])
                  )
                ),
                $h("span", { "class": "pd-pill" },
                  $h("span", null,
                    $T("{0} / jour", "{0} / day", [$t($v.v?.timeD?.l)])
                  )
                ),
                $h("span", { "class": "pd-pill" },
                  $t($v.v?.visageD?.short)
                )
              ),
              $h("div", { "class": "pd-inside pd-in", "style": "--i: 3" },
                $h("div", { "class": "pd-irow" },
                  $h("b", null,
                    $t($v.v?.counts?.apps)
                  ),
                  $h("span", null,
                    $T("apps à copier", "apps to copy")
                  ),
                  $h("span", { "class": "pd-stack", "style": "margin-left: auto" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.logo), "alt": "" }),
                    ($l($v.v?.others)).map((o) => [
                      $h("img", { "loading": "lazy", "decoding": "async", "class": "bl", "src": $u(o?.logo), "alt": "" })
                    ])
                  )
                ),
                $h("div", { "class": "pd-irow" },
                  $h("b", null,
                    $t($v.v?.counts?.formats)
                  ),
                  $h("span", null,
                    $T("formats qui font des vues", "formats that get views")
                  ),
                  $h("span", { "class": "pd-strip" },
                    ($l($v.v?.strip)).map((c) => [
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c), "alt": "" })
                    ])
                  )
                ),
                $h("div", { "class": "pd-irow" },
                  $h("b", null,
                    $t($v.v?.counts?.comptes)
                  ),
                  $h("span", null,
                    $T("comptes à suivre", "accounts to follow")
                  ),
                  $h("span", { "class": "pd-lock", "style": "margin-left: auto; width: 32px; height: 32px" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                ),
                $h("div", { "class": "pd-irow" },
                  $h("b", null,
                    "4"
                  ),
                  $h("span", null,
                    $T("semaines de plan, jour par jour", "weeks, planned day by day")
                  ),
                  $h("span", { "class": "pd-lock", "style": "margin-left: auto; width: 32px; height: 32px" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            ),
            $h("div", { "class": "pd-r", "style": "gap: 24px" },
              $h("div", { "class": "pd-plans pd-in", "style": "--i: 2" },
                $h("button", { "type": "button", "class": $v.v?.planA?.cls, "onClick": $v.pickAnnuel, "aria-pressed": $v.v?.planA?.sel },
                  ($v.v?.annuel?.bf) ? [
                    $h("span", { "class": "pd-save" },
                      $T("−50 %", "50% OFF")
                    )
                  ] : null,
                  $h("span", { "class": "pd-radio" }),
                  $h("div", null,
                    $h("div", { "class": "pd-pn" },
                      $T("Annuel", "Yearly")
                    ),
                    $h("div", { "class": "pd-ps" },
                      $t($v.v?.annuel?.billed)
                    )
                  ),
                  $h("div", { "class": "pd-pp" },
                    $t($v.v?.annuel?.month),
                    $h("small", null,
                      $T("par mois", "a month")
                    )
                  )
                ),
                $h("button", { "type": "button", "class": $v.v?.planM?.cls, "onClick": $v.pickMensuel, "aria-pressed": $v.v?.planM?.sel },
                  $h("span", { "class": "pd-radio" }),
                  $h("div", null,
                    $h("div", { "class": "pd-pn" },
                      $T("Mensuel", "Monthly")
                    ),
                    $h("div", { "class": "pd-ps" },
                      $T("Sans engagement", "No commitment")
                    )
                  ),
                  $h("div", { "class": "pd-pp" },
                    $T("29,99 €", "$29.99"),
                    $h("small", null,
                      $T("par mois", "a month")
                    )
                  )
                )
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 3; gap: 28px" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.pay },
                    $T("Tout débloquer", "Unlock everything"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ),
                $h("button", { "type": "button", "class": "pd-quiet", "style": "align-self: center", "onClick": $v.later },
                  $T("Plus tard", "Later")
                )
              )
            )
          )
        ] : null
      )
    ];
  }
}
