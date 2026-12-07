// Généré par scripts/dc2preact.py depuis design/PlanMobile.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $lang, $num } from '../runtime.js';

export default class PlanMobile extends DCLogic {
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
    const DATA = {"releve":"01/12/2026","niches":[{"id":"sante","nom":"Santé et physique","apps":114,"vpv":4598,"liste":[{"nom":"MenuFit","logo":"/media/simulateur/menufit.jpg","quoi":"Manger sain au restaurant","comptes":71,"fr":0,"videos":800,"note":"4,8","prix":{"min":"9,99","max":"49,00"},"cover":"/media/plan/v-7711490828803394830.jpg","vues":"1,3 M","compte":"jerriettedubay","formats":3,"reseau":6,"en":{"quoi":"Healthy Eating Out","note":"4.8","prix":{"min":"9.99","max":"48.00"},"us":67}},{"nom":"PSL","logo":"/media/simulateur/psl.jpg","quoi":"Coach looksmaxxing","comptes":66,"fr":0,"videos":479,"note":"4,5","prix":{"min":"5,99","max":"59,99"},"cover":"/media/plan/v-7710495062987214094.jpg","vues":"1,3 M","compte":"vitobsso","formats":3,"reseau":6,"en":{"quoi":"Looksmax & Ascend","note":"4.7","prix":{"min":"4.99","max":"49.99"},"us":19}},{"nom":"Ladder","logo":"/media/simulateur/ladder.jpg","quoi":"Programmes de musculation","comptes":36,"fr":0,"videos":234,"note":"4,9","prix":{"min":"15,99","max":"499,99"},"cover":"/media/plan/v-7704688123195788557.jpg","vues":"574 k","compte":"carlyfromladder","formats":3,"reseau":6,"en":{"quoi":"Strength Training Plans","note":"5.0","prix":{"min":"29.99","max":"479.99"},"us":25}}]},{"id":"social","nom":"Social et loisirs","apps":174,"vpv":10460,"liste":[{"nom":"Projeto Grau","logo":"/media/simulateur/projeto-grau.jpg","quoi":"Jeu de motos","comptes":271,"fr":0,"videos":1160,"note":null,"prix":null,"cover":"/media/plan/v-7706712857898994945.jpg","vues":"1,8 M","compte":"dutra.pj2","formats":3,"reseau":6,"en":{"quoi":"Motorcycle stunt game","note":"4.6","prix":{"min":"1.99","max":"1.99"},"us":0}},{"nom":"Wattpad","logo":"/media/simulateur/wattpad.jpg","quoi":"Lire et écrire des histoires","comptes":242,"fr":68,"videos":1263,"note":"4,7","prix":{"min":"4,99","max":"99,99"},"cover":"/media/plan/v-7707817765389831438.jpg","vues":"1,2 M","compte":"zeily.tn","formats":3,"reseau":6,"en":{"quoi":"Read & Write Stories","note":"4.7","prix":{"min":"3.99","max":"89.99"},"us":21}},{"nom":"PolyBuzz","logo":"/media/simulateur/polybuzz.jpg","quoi":"Chat avec des personnages IA","comptes":115,"fr":9,"videos":328,"note":null,"prix":null,"cover":"/media/plan/v-7709845897533754632.jpg","vues":"1,1 M","compte":"daredevww1","formats":3,"reseau":6,"en":{"quoi":"AI character chat","note":null,"prix":null,"us":28}}]},{"id":"etudes","nom":"Études","apps":82,"vpv":4542,"liste":[{"nom":"Nomad Education","logo":"/media/simulateur/nomad-education.jpg","quoi":"Révisions du brevet au bac","comptes":7,"fr":5,"videos":34,"note":"4,6","prix":{"min":"29,99","max":"119,99"},"cover":"/media/plan/v-7707219175831293217.jpg","vues":"1,6 M","compte":"elana.study","formats":3,"reseau":6,"en":{"quoi":"Exam prep, middle to high school","note":"4.5","prix":{"min":"10.99","max":"99.99"},"us":0}},{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":155,"fr":0,"videos":955,"note":"4,7","prix":{"min":"8,99","max":"54,99"},"cover":"/media/plan/v-7704339168003984646.jpg","vues":"16,4 M","compte":"im_ana_.f","formats":3,"reseau":6,"en":{"quoi":"AI Study & Homework","note":"4.7","prix":{"min":"9.99","max":"49.99"},"us":21}},{"nom":"Proxus","logo":"/media/simulateur/proxus.jpg","quoi":"Révisions pour la fac","comptes":80,"fr":0,"videos":508,"note":null,"prix":null,"cover":"/media/plan/v-7702594866563321121.jpg","vues":"775 k","compte":"soyzurabii","formats":3,"reseau":6,"en":{"quoi":"University exam prep","note":null,"prix":null,"us":0}}]},{"id":"langues","nom":"Langues","apps":57,"vpv":6669,"liste":[{"nom":"HelloTalk","logo":"/media/simulateur/hellotalk.jpg","quoi":"Apprendre une langue","comptes":147,"fr":0,"videos":1131,"note":"4,6","prix":{"min":"0,29","max":"78,99"},"cover":"/media/plan/v-7712378538023816478.jpg","vues":"1,5 M","compte":"elizabethanderson713","formats":3,"reseau":6,"en":{"quoi":"Language Learning","note":"4.6","prix":{"min":"0.99","max":"149.99"},"us":17}},{"nom":"Lingopanda","logo":"/media/simulateur/lingopanda.jpg","quoi":"Parler anglais","comptes":71,"fr":0,"videos":390,"note":"4,7","prix":{"min":"5,99","max":"69,99"},"cover":"/media/plan/v-7708913116637515029.jpg","vues":"2,6 M","compte":"english.with.sevda","formats":3,"reseau":6,"en":{"quoi":"Speak English","note":"4.8","prix":{"min":"6.99","max":"99.99"},"us":13}},{"nom":"LingoTok","logo":"/media/simulateur/lingotok.jpg","quoi":"Prof de langue IA","comptes":44,"fr":0,"videos":61,"note":"4,1","prix":{"min":"7,99","max":"229,99"},"cover":"/media/plan/v-7702136917155908895.jpg","vues":"3,2 M","compte":"sky.learning.kore5","formats":3,"reseau":6,"en":{"quoi":"AI Language Tutor","note":"4.5","prix":{"min":"6.99","max":"199.99"},"us":43}}]},{"id":"side","nom":"Side hustle","apps":77,"vpv":1405,"liste":[{"nom":"Wyndy","logo":"/media/simulateur/wyndy.jpg","quoi":"Baby-sitting de confiance","comptes":76,"fr":0,"videos":431,"note":null,"prix":null,"cover":"/media/plan/v-7702242603340680461.jpg","vues":"2,6 M","compte":"wyndywithnat","formats":3,"reseau":6,"en":{"quoi":"Trusted Babysitting","note":"4.6","prix":{"min":"13.99","max":"191.99"},"us":69}},{"nom":"SnapDub","logo":"/media/simulateur/snapdub.jpg","quoi":"Traduction de vidéos","comptes":23,"fr":0,"videos":99,"note":null,"prix":{"min":"5,99","max":"39,99"},"cover":"/media/plan/v-7711405801780432159.jpg","vues":"53,1 k","compte":"ggcliipsss","formats":3,"reseau":6,"en":{"quoi":"Video Translate","note":null,"prix":{"min":"4.99","max":"39.99"},"us":7}}]},{"id":"creation","nom":"Création de contenu","apps":68,"vpv":19873,"liste":[{"nom":"Higgsfield","logo":"/media/simulateur/higgsfield.jpg","quoi":"Vidéos par IA","comptes":238,"fr":2,"videos":969,"note":null,"prix":null,"cover":"/media/plan/v-7707747489402621204.jpg","vues":"13,1 M","compte":"mr.porkpie_","formats":3,"reseau":6,"en":{"quoi":"AI video generation","note":null,"prix":null,"us":62}},{"nom":"PixVerse","logo":"/media/plan/pw-pixverse.jpg","quoi":"Vidéos par IA en un clic","comptes":88,"fr":18,"videos":385,"note":"4,4","prix":null,"cover":"/media/plan/v-7710455689063255316.jpg","vues":"5,3 M","compte":"frutitaenlatada","formats":3,"reseau":6,"en":{"quoi":"One-tap AI videos","note":"4.3","prix":null,"us":10}},{"nom":"Kapi Cam","logo":"/media/simulateur/kapi-cam.jpg","quoi":"Appareil photo rétro","comptes":18,"fr":0,"videos":16,"note":"4,6","prix":null,"cover":"/media/plan/v-7710185389377555725.jpg","vues":"2,6 M","compte":"isadoravioletta2","formats":3,"reseau":6,"en":{"quoi":"Y2K & CCD Camera","note":"4.7","prix":null,"us":3}}]},{"id":"foi","nom":"Foi","apps":31,"vpv":4871,"liste":[{"nom":"Deengo","logo":"/media/plan/pw-deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"fr":9,"videos":46,"note":"4,8","prix":null,"cover":"/media/plan/v-7707471743123852575.jpg","vues":"2,2 M","compte":"my.deen.diary4","formats":3,"reseau":6,"en":{"quoi":"Learn Islam","note":"4.7","prix":null,"us":6}},{"nom":"Scroll The Bible","logo":"/media/simulateur/scroll-the-bible.jpg","quoi":"La Bible à faire défiler","comptes":31,"fr":0,"videos":149,"note":"4,8","prix":null,"cover":"/media/plan/v-7711219585697058062.jpg","vues":"824 k","compte":"juless4jesus","formats":3,"reseau":6,"en":{"quoi":"Scroll the Bible","note":"4.8","prix":null,"us":31}},{"nom":"Creed","logo":"/media/plan/pw-creed.jpg","quoi":"Un ami IA inspiré de la Bible","comptes":26,"fr":0,"videos":33,"note":"4,8","prix":null,"cover":"/media/plan/v-7713672202016591117.jpg","vues":"1,7 M","compte":"victoria.blessed70","formats":3,"reseau":6,"en":{"quoi":"Bible-based AI friend","note":"4.9","prix":null,"us":26}}]}],"tout":{"id":"tout","nom":"Toutes les niches","apps":1156,"vpv":7400,"liste":[{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":155,"fr":0,"videos":955,"note":"4,7","prix":{"min":"8,99","max":"54,99"},"cover":"/media/plan/v-7704339168003984646.jpg","vues":"16,4 M","compte":"im_ana_.f","formats":3,"reseau":6,"en":{"quoi":"AI Study & Homework","note":"4.7","prix":{"min":"9.99","max":"49.99"},"us":21}},{"nom":"LingoTok","logo":"/media/simulateur/lingotok.jpg","quoi":"Prof de langue IA","comptes":44,"fr":0,"videos":61,"note":"4,1","prix":{"min":"7,99","max":"229,99"},"cover":"/media/plan/v-7702136917155908895.jpg","vues":"3,2 M","compte":"sky.learning.kore5","formats":3,"reseau":6,"en":{"quoi":"AI Language Tutor","note":"4.5","prix":{"min":"6.99","max":"199.99"},"us":43}},{"nom":"Lingopanda","logo":"/media/simulateur/lingopanda.jpg","quoi":"Parler anglais","comptes":71,"fr":0,"videos":390,"note":"4,7","prix":{"min":"5,99","max":"69,99"},"cover":"/media/plan/v-7708913116637515029.jpg","vues":"2,6 M","compte":"english.with.sevda","formats":3,"reseau":6,"en":{"quoi":"Speak English","note":"4.8","prix":{"min":"6.99","max":"99.99"},"us":13}}]},"releveUS":"01/12/2026"};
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
    // Paywall D (07/12/2026) : les apps qui glissent pour la niche choisie, avec leurs vues des 30 derniers jours (relevé du
    // Radar du 07/12/2026, en millions) et l'argent estimé : vues × 2,50 à 3,50 € pour 1 000 vues, en milliers, arrondi.
    // Pour Knowunity, Diane AI, SideShift, Wyndy, Scroll The Bible et Creed, l'argent est fixé à la main (07/12/2026) : le
    // Radar ne voit qu'une partie de leurs comptes. Le quiz ne garde que les niches qui ont des apps à ce niveau
    // (Productivité retirée ; Side hustle n'en a que 2, gardée quand même). Miniature sans visage quand l'app en a une ;
    // PSL, Scroll The Bible et Creed vendent face caméra (gardées quand même). En France,
    // Deengo d'abord en Social, en Foi et dans « Toutes les niches ».
    const PW_APPS = {
      wing: { nom: "Wing AI", logo: "/media/plan/pw-wing-ai.jpg", cover: "/media/plan/pw-wing-ai-v.jpg", pos: "center 30%", vues: 67, argent: [170, 240] },
      rizz: { nom: "Rizz App", logo: "/media/plan/pw-rizz-app.jpg", cover: "/media/plan/pw-rizz-app-v.jpg", pos: "center 30%", vues: 49, argent: [120, 170] },
      plug: { nom: "Plug AI", logo: "/media/plan/pw-plug-ai.jpg", cover: "/media/plan/pw-plug-ai-v.jpg", pos: "center 40%", vues: 29, argent: [73, 100] },
      deengo: { nom: "Deengo", logo: "/media/plan/pw-deengo.jpg", cover: "/media/plan/pw-deengo-v.jpg", pos: "center 40%", vues: 30, argent: [75, 105] },
      psl: { nom: "PSL", logo: "/media/plan/pw-psl.jpg", cover: "/media/plan/pw-psl-v.jpg", pos: "center 30%", vues: 57, argent: [140, 200] },
      mise: { nom: "mise", logo: "/media/plan/pw-mise.jpg", cover: "/media/plan/pw-mise-v.jpg", pos: "center 50%", vues: 34, argent: [85, 120] },
      exposr: { nom: "Exposr", logo: "/media/plan/pw-exposr.jpg", cover: "/media/plan/pw-exposr-v.jpg", pos: "center 45%", vues: 23, argent: [59, 82] },
      know: { nom: "Knowunity", logo: "/media/plan/pw-knowunity.jpg", cover: "/media/plan/pw-knowunity-v.jpg", pos: "center 40%", vues: 57, argent: [300, 500] },
      astra: { nom: "Astra AI", logo: "/media/plan/pw-astra-ai.jpg", cover: "/media/plan/pw-astra-ai-v.jpg", pos: "center 35%", vues: 44, argent: [110, 150] },
      diane: { nom: "Diane AI", logo: "/media/plan/pw-diane-ai.jpg", cover: "/media/plan/pw-diane-ai-v.jpg", pos: "center 35%", vues: 5.5, argent: [60] },
      hello: { nom: "HelloTalk", logo: "/media/plan/pw-hellotalk.jpg", cover: "/media/plan/pw-hellotalk-v.jpg", pos: "center 30%", vues: 51, argent: [130, 180] },
      pingo: { nom: "Pingo AI", logo: "/media/plan/pw-pingo-ai.jpg", cover: "/media/plan/pw-pingo-ai-v.jpg", pos: "center 40%", vues: 33, argent: [83, 120] },
      prak: { nom: "Praktika", logo: "/media/plan/pw-praktika.jpg", cover: "/media/plan/pw-praktika-v.jpg", pos: "center 78%", vues: 29, argent: [73, 100] },
      side: { nom: "SideShift", logo: "/media/plan/pw-sideshift.jpg", cover: "/media/plan/pw-sideshift-v.jpg", pos: "center 45%", vues: 28, argent: [100, 500] },
      wyndy: { nom: "Wyndy", logo: "/media/plan/pw-wyndy.jpg", cover: "/media/plan/pw-wyndy-v.jpg", pos: "center 40%", vues: 15, argent: [150, 155] },
      higgs: { nom: "Higgsfield", logo: "/media/plan/pw-higgsfield.jpg", cover: "/media/plan/pw-higgsfield-v.jpg", pos: "center 40%", vues: 222, argent: [550, 780] },
      pixverse: { nom: "PixVerse", logo: "/media/plan/pw-pixverse.jpg", cover: "/media/plan/pw-pixverse-v.jpg", pos: "center 30%", vues: 105, argent: [260, 370] },
      kapi: { nom: "Kapi Cam", logo: "/media/plan/pw-kapi-cam.jpg", cover: "/media/plan/pw-kapi-cam-v.jpg", pos: "center 45%", vues: 22, argent: [54, 76] },
      scroll: { nom: "Scroll The Bible", logo: "/media/plan/pw-scroll-the-bible.jpg", cover: "/media/plan/pw-scroll-the-bible-v.jpg", pos: "center 40%", vues: 8.1, argent: [500, 700] },
      creed: { nom: "Creed", logo: "/media/plan/pw-creed.jpg", cover: "/media/plan/pw-creed-v.jpg", pos: "center 40%", vues: 11, argent: [75, 100] }
    };
    const PW_NICHES = {
      sante: ["psl", "mise", "exposr"], social: ["wing", "rizz", "plug"], etudes: ["know", "astra", "diane"], langues: ["hello", "pingo", "prak"],
      side: ["side", "wyndy"], creation: ["higgs", "pixverse", "kapi"], foi: ["scroll", "deengo", "creed"], tout: ["wing", "know", "hello"]
    };
    const PW_FRANCE = { social: ["deengo", "wing", "rizz"], foi: ["deengo", "scroll", "creed"], tout: ["deengo", "wing", "rizz"] };
    // Le titre suit le blocage donné à la question 5.
    const PW_TITRES = { idee: $T("Ton idée, prête à lancer.", "Your idea, ready to launch."), poster: $T("Tes vidéos, déjà écrites.", "Your videos, already written."), vues: $T("Copie ce qui fait des vues.", "Copy what gets views."), lache: $T("Tes 30 jours, déjà écrits.", "Your 30 days, already written.") };
    return { DATA, NN, NB, grp, fr, big, parseV, sp, AMOUNTS, TIMES, VISAGES, BLOCAGES, POPS, ORDER, QUESTIONS, niche, pick, tr, trd, LANG, NUM, PW_APPS, PW_NICHES, PW_FRANCE, PW_TITRES };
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
      // Paywall : la fiche ouverte depuis la frise (site, plan, garantie), ou rien.
      sheet: ["site", "plan", "garantie"].indexOf(etat) >= 0 ? etat : "",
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
      this.setState({ step, calme: false, picked: null, popup: 0, sheet: "", pct: step === "calcul" ? 0 : this.state.pct, hold: step === "engagement" && this.state.signed ? 100 : 0, holding: false, error: "", busy: false }, () => { if (step === "calcul") this.runCalc(); });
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
    // Paywall : chaque étape de la frise ouvre sa fiche (mesurée : on saura laquelle rassure).
    this.openSheet = (k) => { this.track("paywall_fiche", { fiche: k }); this.setState({ sheet: k }); };
    this.openSite = () => this.openSheet("site");
    this.openPlan = () => this.openSheet("plan");
    this.openGarantie = () => this.openSheet("garantie");
    this.closeSheet = () => this.setState({ sheet: "" });
    this.sheetKey = (e) => { if (e.key === "Escape") { e.preventDefault(); this.closeSheet(); } };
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
      // L'objectif se règle au curseur, sans bouton de réponse : il part quand on arrive à l'écran suivant (admin › Détail).
      if (step === "niche") this.track("onboarding_reponse", { question: "objectif", reponse: String(K.AMOUNTS[this.state.amountIdx]) });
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
    // Une fiche qui s'ouvre prend le focus (Échap la ferme).
    if (st.sheet && !prevState.sheet && typeof document !== "undefined") { const el = document.querySelector(".pm-pwsh"); if (el) el.focus(); }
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
    const optCls = (base, sel) => base + (sel ? " is-sel" : "") + " pm-in";
    const niches = K.DATA.niches.map((n, i) => ({ id: n.id, nom: K.trd(n.nom), apps: n.apps, aria: $T("{n}, {a} apps suivies", "{n}, {a} apps tracked", { n: K.trd(n.nom), a: n.apps }), logos: n.liste.map((a) => a.logo), i: i + 1, sel: st.niche === n.id && answered, cls: optCls("pm-tile", st.picked === n.id), pick: () => this.answer("niche", n.id) }));
    const times = K.TIMES.map((t, i) => ({ l: t.l, aria: t.l.replace(/\u00A0/g, " ") + ", " + vpd(t.vids), i: i + 1, sel: st.time === t.v, cls: optCls("pm-tcard", st.picked === t.v), sub: vpd(t.vids), bars: [1, 2, 3, 4].map((b) => "pm-bar" + (b <= i + 1 ? " on" : "")), pick: () => this.answer("time", t.v) }));
    const visages = K.VISAGES.map((o, i) => ({ l: o.l, icon: o.icon, i: i + 1, sel: st.visage === o.id && answered, cls: optCls("pm-opt", st.picked === o.id), pick: () => this.answer("visage", o.id) }));
    const blocages = K.BLOCAGES.map((o, i) => ({ l: o.l, i: i + 1, sel: st.blocage === o.id, cls: optCls("pm-opt", st.picked === o.id), pick: () => this.answer("blocage", o.id) }));
    const visageD = K.VISAGES.find((o) => o.id === st.visage) || K.VISAGES[1];
    const blocD = K.BLOCAGES.find((o) => o.id === st.blocage) || K.BLOCAGES[1];
    const timeReact = cap >= vidMin
      ? $T("{v}, à 20 minutes chacune. Pour {m} €, il en faut {r} : ça passe.", "{v}, at 20 minutes each. For ${m}, you need {r}: that works.", { v: vpd(timeD.vids), m: K.grp(amount), r: vidTxt })
      : $T("{v}, à 20 minutes chacune. Pour {m} €, il en faut {r} : on comblera avec des créatrices.", "{v}, at 20 minutes each. For ${m}, you need {r}: creators will fill the gap.", { v: vpd(timeD.vids), m: K.grp(amount), r: vidTxt });
    const top = N.liste.slice().sort((a, b) => b.videos - a.videos)[0];
    const nicheD = { nom: N.id === "tout" ? $T("Toutes les niches", "All niches") : K.trd(N.nom), apps: N.apps, logos: N.liste.map((a) => a.logo), top: { nom: top.nom, logo: top.logo, vid: K.grp(top.videos) } };
    const byViews = N.liste.filter((a) => a.cover).sort((a, b) => K.parseV(b.vues) - K.parseV(a.vues));
    const fanOf = (a, cls) => ({ cls, src: a.cover, logo: a.logo, app: a.nom, v: K.sp(a.vues), h: a.compte });
    const fan = [byViews[1] && fanOf(byViews[1], "pm-card pm-c2"), byViews[2] && fanOf(byViews[2], "pm-card pm-c3"), byViews[0] && fanOf(byViews[0], "pm-card pm-c1")].filter(Boolean);
    const pctC = Math.min(100, st.pct);
    const checks = [
      { t: $T("Tes réponses lues", "Reading your answers"), at: 15 },
      { t: $T("{n} apps de {x} passées au crible", "Screening {n} apps in {x}", { n: K.grp(N.apps), x: N.id === "tout" ? $T("toutes les niches", "all niches") : K.trd(N.nom) }), at: 60 },
      { t: $T("Les comptes qui marchent sur ton marché", "Finding the accounts winning in your market"), at: 95 }
    ].map((c, i, arr) => ({ t: c.t, cls: "pm-ck" + (pctC >= c.at ? " done" : (i === 0 || pctC >= arr[i - 1].at) ? " run" : "") }));
    const shown = Math.min(comptes, 3);
    const accts = Array.from({ length: shown }, (_, i) => {
      const per = Math.min(3, Math.ceil(vidMax / comptes));
      const minPer = Math.min(per, Math.max(1, Math.floor(vidMin / comptes)));
      return { n: i + 1, lbl: $T("Compte {n}", "Account {n}", { n: i + 1 }), vids: Array.from({ length: per }, (_, j) => ({ cls: "pm-vid" + (j < minPer ? "" : " opt"), d: (300 + i * 120 + j * 70) + "ms" })) };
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
    // Le nombre des autres apps de la niche (01/12/2026 : Productivité et Side hustle n'en ont plus que 2 en tout).
    const autres = others.length === 0 ? "" : others.length === 1 ? $T("ET 1 AUTRE APP POUR TOI", "AND 1 MORE APP FOR YOU") : $T("ET {n} AUTRES APPS POUR TOI", "AND {n} MORE APPS FOR YOU", { n: others.length });
    const planA = { sel: st.plan === "annuel", cls: "pm-pwplan" + (st.plan === "annuel" ? " is-sel" : "") };
    const planM = { sel: st.plan === "mensuel", cls: "pm-pwplan" + (st.plan === "mensuel" ? " is-sel" : "") };
    // Paywall D (07/12/2026). Les cartes : les apps de la niche choisie, leurs vues par mois et l'argent estimé (une
    // fourchette, ou un chiffre seul). En France, Deengo d'abord en Social, en Foi et dans « Toutes les niches ».
    const enFrance = st.marche === "fr";
    const pwKeys = (enFrance && K.PW_FRANCE[N.id]) || K.PW_NICHES[N.id] || K.PW_NICHES.tout;
    const pwApps = pwKeys.map((k) => {
      const a = K.PW_APPS[k], v = String(a.vues), lo = a.argent[0], hi = a.argent[1];
      return {
        nom: a.nom, logo: a.logo, cover: a.cover, pos: a.pos, alt: $T("Vidéo de {a}", "{a} video", { a: a.nom }),
        vues: en ? v + "M" : v.replace(".", ",") + K.NB + "M",
        argent: en ? (hi ? "$" + lo + "K–$" + hi + "K" : "$" + lo + "K") : (hi ? lo + " à " + hi : lo) + K.NB + "k€"
      };
    });
    // La frise. Une vidéo sans visage se fait en 10 min (6 en 1 h) ; face caméra, en 20 min (3 en 1 h).
    const face = st.visage === "face", parCrea = st.visage === "crea";
    const pwCap = face ? 3 : 6;
    const e1 = enFrance
      ? [$T("Tu montes ton site, à ton nom", "You build your site, under your name"), $T("Avec le pas à pas, Stripe encaisse pour toi.", "With the step-by-step guide, Stripe collects for you."), $T("Tu le montes avec Claude, une IA comme ChatGPT, en suivant le pas à pas : à ton nom, avec tes couleurs.", "You build it with Claude, an AI like ChatGPT, following the guide: under your name, in your colors.")]
      : [$T("Tu copies son site, à ton nom", "You copy their site, under your name"), $T("Notre prompt le refait, Stripe encaisse pour toi.", "Our prompt rebuilds it, Stripe collects for you."), $T("Tu colles notre prompt dans Claude, une IA comme ChatGPT : même mise en page, à ton nom, avec tes couleurs.", "You paste our prompt into Claude, an AI like ChatGPT: same layout, under your name, in your colors.")];
    const e2 = face ? [$T("Tu postes 3 vidéos, face caméra", "You post 3 videos, on camera"), $T("20 min chacune, soit 1 h par jour.", "20 min each, so 1 hour a day."), $T("20 min chacune, sur 1 compte.", "20 min each, on 1 account.")]
      : parCrea ? [$T("Des créateurs filment, tu postes", "Creators film, you post"), $T("Payés à la vidéo, 1 h par jour pour toi.", "Paid per video, 1 hour a day for you."), $T("Tournées par des créateurs, sur 2 comptes.", "Filmed by creators, on 2 accounts.")]
      : [$T("Tu postes 6 vidéos, sans visage", "You post 6 videos, no face"), $T("10 min chacune, soit 1 h par jour.", "10 min each, so 1 hour a day."), $T("10 min chacune, sur 2 comptes.", "10 min each, on 2 accounts.")];
    // La fiche « Ton plan » : l'objectif donné à la question 1, avec le même calcul que l'écran du plan. Ce qui dépasse
    // l'heure se comble avec des créateurs payés (2 vidéos chacun par jour).
    const pwM = K.grp(amount);
    const cMin = Math.ceil((vidMin - pwCap) / 2), cMax = Math.ceil((vidMax - pwCap) / 2);
    const vTxt = vidMin === vidMax ? $T("{n} vidéos", "{n} videos", { n: vidMin }) : $T("{a} à {b} vidéos", "{a} to {b} videos", { a: vidMin, b: vidMax });
    const cTxt = cMax <= 1 ? $T("1 créateur payé", "1 paid creator") : cMin === cMax ? $T("{n} créateurs payés", "{n} paid creators", { n: cMin }) : $T("{a} à {b} créateurs payés", "{a} to {b} paid creators", { a: cMin, b: cMax });
    const pwObj = vidMin <= pwCap ? $T("Pour viser {m} € par mois, ça tient dans ton heure.", "To aim for ${m} a month, it fits in your hour.", { m: pwM })
      : $T("Pour viser {m} € par mois : {v} par jour, avec {c}.", "To aim for ${m} a month: {v} a day, with {c}.", { m: pwM, v: vTxt, c: cTxt });
    const pw = {
      titre: K.PW_TITRES[st.blocage] || K.PW_TITRES.idee, apps: pwApps,
      e1: e1[0], e1s: e1[1], siteP: e1[2], e2: e2[0], e2s: e2[1], cap: pwCap, capS: e2[2], obj: pwObj,
      // Poster aux États-Unis depuis la France : seulement pour qui vise « Partout » sur le site français.
      us: !en && st.marche === "tout",
      open: !!st.sheet, isSite: st.sheet === "site", isPlan: st.sheet === "plan", isGar: st.sheet === "garantie",
      sheetLbl: st.sheet === "site" ? $T("Ton site", "Your site") : st.sheet === "plan" ? $T("Ton plan", "Your plan") : $T("La garantie", "The guarantee")
    };
    // Le Black Friday (−50 % sur l'annuel) a pris fin le 1er décembre 2026 à minuit, heure de Paris : la même date que le
    // paiement (convex/whop.ts, BF_END) et que les Formules de l'app. Après, l'annuel au prix facturé : 12 mois au prix du mensuel.
    // Le test de prix (06/12/2026, src/ab.js) : « 19 » montre le mensuel à 19,99 € et l’annuel à 239,88 € ; sans prop (la
    // maquette), les prix d’avant. (Le paywall n’est pas dans le pré-rendu.)
    const prixP = this.props || {};
    const p19 = prixP.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    const pAn = p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const bf = Date.now() < Date.parse("2026-12-01T00:00:00+01:00");
    const annuel = { bf, billed: bf ? $T("179,88 € par an", "$179.88 a year") : $T("{p} par an", "{p} a year", { p: pAn }), month: bf ? $T("14,99 €", "$14.99") : pMois };
    return {
      v: {
        pMois,
        s, pct, progW: pct + "%",
        asking: isQ ? !answered : false, answered: isQ ? answered : false,
        amountIdx: st.amountIdx, amountP: (st.amountIdx / 10).toFixed(3), amountTxt: K.grp(amount), tier,
        amtCls: "pm-amt pm-pop-in" + (amount >= 10000 ? " is-long" : ""),
        vuesTxt: en ? ((/M$/.test(K.big(vMin)) && /M$/.test(K.big(vMax)) ? K.big(vMin).slice(0, -1) : K.big(vMin)) + "–" + K.big(vMax)) : K.big(vMin).replace(/ M$/, "") + " à " + K.big(vMax), vpvTxt: K.grp(N.vpv),
        vidMin, vidMax, vidTxt, vidUnit, comptes, comptesTxt, verdict, accts, moreAccts: comptes > 3, moreN: comptes - 3,
        niches, nicheD, times, timeD, timeReact, visages, visageD, blocages, blocD,
        fan, checks, gaugeOff: (540.4 * (1 - pctC / 100)).toFixed(1), popOpen: !!st.popup, pop, calcOpen: st.calcOpen,
        fpCls: "pm-fp pm-in" + (st.holding ? " is-down" : "") + (st.signed ? " is-signed" : ""), holdOff: (427.3 * (1 - st.hold / 100)).toFixed(1),
        holdLbl: st.signed ? $T("Signé. On prépare ton plan.", "Signed. Getting your plan ready.") : $T("Maintiens appuyé pour signer", "Press and hold to sign"),
        app, others, autres, planA, planM, annuel, pw, showProg: !s.paywall,
        busy: st.busy, error: st.error, hasError: !!st.error, exists: st.exists
      },
      rootCls: (this.props.nu ? "pm pm-nu" : "pm") + (st.calme ? " pm-calme" : ""),
      next: this.next, back: this.back, onAmount: this.onAmount, pickNicheAll: this.pickNicheAll,
      popYes: this.popYes, popNo: this.popNo, toggleCalc: this.toggleCalc,
      holdStart: this.holdStart, holdEnd: this.holdEnd, holdKey: this.holdKey, pickAnnuel: this.pickAnnuel, pickMensuel: this.pickMensuel,
      pay: this.pay, later: this.laterFn, submit: this.submit, google: this.google,
      openSite: this.openSite, openPlan: this.openPlan, openGarantie: this.openGarantie, closeSheet: this.closeSheet, sheetKey: this.sheetKey,
      // Google : seulement s'il est branché (src/auth.js, GOOGLE_ON) ; sur le canevas, montré comme validé.
      googleOn: this.props.auth ? !!this.props.auth.googleOn : true
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": $v.rootCls, "role": "main" },
        $h("div", { "class": "pm-bg", "aria-hidden": "true" }),
        $h("div", { "class": "pm-dots", "aria-hidden": "true" }),
        $h("div", { "class": "pm-blob pm-b1", "aria-hidden": "true" }),
        $h("div", { "class": "pm-blob pm-b2", "aria-hidden": "true" }),
        $h("header", { "class": "pm-head" },
          $h("button", { "type": "button", "class": "pm-back", "aria-label": $T("Retour", "Back"), "onClick": $v.back },
            $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M19 12H5M11 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
            )
          ),
          $h("div", { "class": "pm-logo" },
            $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
              $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#4C9AFF" }),
              $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#4C9AFF" }),
              $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF" }),
              $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF" }),
              $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF" }),
              $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF" })
            ),
            $h("span", { "class": "pm-word" },
              $T("kopycat", "kopycat")
            )
          ),
          ($v.v?.showProg) ? [
            $h("div", { "class": "pm-prog", "role": "progressbar", "aria-label": $T("Avancement", "Progress"), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": $v.v?.pct },
              $h("div", { "class": "pm-progf", "style": `width: ${$t($v.v?.progW)}` })
            )
          ] : null,
          ($v.v?.s?.paywall) ? [
            $h("button", { "type": "button", "class": "pm-pwlater", "onClick": $v.later },
              $T("Plus tard", "Later")
            )
          ] : null
        ),
        ($v.v?.s?.accueil) ? [
          $h("section", { "class": "pm-scr" },
            $h("div", { "class": "pm-mid", "style": "gap: 20px; justify-content: flex-start; padding-top: 28px" },
              $h("div", { "class": "pm-eb pm-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                "\u00a0", $T("BIENVENUE", "WELCOME"), "\u00a0",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 1; font-size: 38px" },
                $T("Trouve l'app à copier dans ta niche.", "Find the app to copy in your niche.")
              ),
              $h("p", { "class": "pm-lead pm-in", "style": "--i: 2" },
                $T("Cinq questions, et le Radar te sort ton plan : l'app qui marche, ses formats et ton rythme.", "Five questions, and the Radar builds your plan: the app that’s working, its formats and your pace.")
              ),
              $h("div", { "class": "pm-in pm-journey-gap", "style": "--i: 3; display: flex; align-items: flex-start; justify-content: space-between; margin-top: 18px; position: relative" },
                $h("div", { "style": "position: absolute; left: 34px; right: 34px; top: 27px; height: 2px; background: rgba(255,255,255,0.10)" }),
                $h("div", { "style": "position: absolute; left: 34px; top: 27px; height: 2px; width: 26%; background: linear-gradient(90deg,#4C9AFF,#0B6FE0); box-shadow: 0 0 12px rgba(76,154,255,0.7)" }),
                $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; width: 92px" },
                  $h("div", { "style": "width: 56px; height: 56px; border-radius: 50%; background: #FFFFFF; color: #05070C; display: grid; place-items: center; box-shadow: 0 0 0 6px rgba(255,255,255,0.08), 0 12px 30px rgba(76,154,255,0.45)" },
                    $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "font-size: 14px; font-weight: 600" },
                    $T("Toi", "You")
                  )
                ),
                $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; width: 92px" },
                  $h("div", { "style": "width: 56px; height: 56px; border-radius: 50%; background: #0D111A; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.14); color: #9AA3B2; display: grid; place-items: center" },
                    $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "font-size: 14px; color: #8A93A3" },
                    $T("Ta niche", "Your niche")
                  )
                ),
                $h("div", { "style": "position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; width: 92px" },
                  $h("div", { "style": "width: 56px; height: 56px; border-radius: 50%; background: #0D111A; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.14); color: #9AA3B2; display: grid; place-items: center" },
                    $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M3 17l5.5-5.5 3.5 3.5L20 7M14 7h6v6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "font-size: 14px; color: #8A93A3" },
                    $T("Ton plan", "Your plan")
                  )
                )
              ),
              $h("div", { "class": "pm-in pm-acclist", "style": "--i: 4; display: flex; flex-direction: column; margin-top: 20px; border-top: 1px solid rgba(255,255,255,0.08)" },
                $h("div", { "style": "display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.08)" },
                  $h("img", { "loading": "lazy", "decoding": "async", "class": "pm-logo-s", "src": "/media/simulateur/solaia.jpg", "alt": "" }),
                  $h("span", { "style": "font-size: 15px; color: #E6E9EF" },
                    $T("L'app qui marche déjà dans ta niche", "The app already working in your niche")
                  )
                ),
                $h("div", { "style": "display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.08)" },
                  $h("span", { "class": "pm-ico", "style": "width: 28px; height: 28px; border-radius: 8px" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M4 5h16v14H4zM10 9l5 3-5 3z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "font-size: 15px; color: #E6E9EF" },
                    $T("Ses formats, à refaire tels quels", "Its formats, ready to remake as is")
                  )
                ),
                $h("div", { "style": "display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.08)" },
                  $h("span", { "class": "pm-ico", "style": "width: 28px; height: 28px; border-radius: 8px" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M3 17l5.5-5.5 3.5 3.5L20 7M14 7h6v6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "font-size: 15px; color: #E6E9EF" },
                    $T("Combien de vidéos par jour pour ton objectif", "How many videos a day for your goal")
                  )
                )
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 5" },
              $h("span", { "class": "pm-cta" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                  $T("Construire mon plan", "Build my plan"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.objectif) ? [
          $h("section", { "class": "pm-scr" },
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 0" },
              $T("Combien tu veux gagner par mois ?", "How much do you want to make a month?")
            ),
            $h("div", { "class": "pm-mid", "style": "gap: 18px" },
              $h("div", { "class": $v.v?.amtCls, "style": "--i: 1" },
                $T("{0} €", "${0}", [$t($v.v?.amountTxt)])
              ),
              $h("div", { "class": "pm-badge pm-in", "style": "--i: 2" },
                $t($v.v?.tier?.badge)
              ),
              $h("div", { "class": "pm-in", "style": "--i: 3; margin-top: 10px" },
                $h("input", { "class": "pm-range", "type": "range", "min": "0", "max": "10", "step": "1", "value": $v.v?.amountIdx, "onInput": $v.onAmount, "aria-label": $T("Montant visé par mois", "Monthly goal"), "style": `--p: ${$t($v.v?.amountP)}` }),
                $h("div", { "class": "pm-scale" },
                  $h("span", null,
                    $T("500 €", "$500")
                  ),
                  $h("span", null,
                    $T("30 000 €", "$30,000")
                  )
                )
              ),
              $h("div", { "class": "pm-live pm-in", "style": "--i: 4" },
                $h("span", { "style": "font-size: 13px; color: #9AA3B2" },
                  $T("Il te faut", "You need")
                ),
                $h("b", null,
                  $T("{0} de vues par mois", "{0} views a month", [$t($v.v?.vuesTxt)])
                )
              ),
              $h("p", { "class": "pm-in", "style": "--i: 5; margin: 0; font-size: 15px; line-height: 1.5; color: #C7CDD8" },
                $t($v.v?.tier?.text)
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 6" },
              $h("span", { "class": "pm-cta" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                  $T("Continuer", "Continue"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.niche) ? [
          $h("section", { "class": "pm-scr" },
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 0" },
              $T("Quelle niche te parle ?", "Which niche speaks to you?")
            ),
            ($v.v?.asking) ? [
              $h("div", { "class": "pm-mid pm-top", "style": "gap: 12px" },
                $h("div", { "class": "pm-ngrid" },
                  ($l($v.v?.niches)).map((n) => [
                    $h("button", { "type": "button", "class": n?.cls, "style": `--i: ${$t(n?.i)}`, "onClick": n?.pick, "aria-pressed": n?.sel, "aria-label": n?.aria },
                      $h("div", { "class": "pm-stack" },
                        ($l(n?.logos)).map((lg) => [
                          $h("img", { "loading": "lazy", "decoding": "async", "class": "pm-logo-s", "src": $u(lg), "alt": "" })
                        ])
                      ),
                      $h("div", null,
                        $h("div", { "class": "pm-tn" },
                          $t(n?.nom)
                        ),
                        $h("div", { "class": "pm-ts" },
                          $T("{0} apps suivies", "{0} apps tracked", [$t(n?.apps)])
                        )
                      )
                    )
                  ])
                ),
                $h("button", { "type": "button", "class": "pm-quiet pm-in", "style": "--i: 8", "onClick": $v.pickNicheAll },
                  $T("Je ne sais pas encore", "I don’t know yet")
                )
              )
            ] : null,
            ($v.v?.answered) ? [
              $h("div", { "class": "pm-mid", "style": "gap: 16px; justify-content: flex-start; padding-top: 18px" },
                $h("div", { "class": "pm-chip pm-pop-in", "style": "--i: 0" },
                  $h("span", { "class": "pm-tick" },
                    $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $t($v.v?.nicheD?.nom)
                ),
                $h("div", { "class": "pm-react pm-in", "style": "--i: 1" },
                  $h("div", { "class": "pm-stack", "style": "position: relative" },
                    ($l($v.v?.nicheD?.logos)).map((lg) => [
                      $h("img", { "loading": "lazy", "decoding": "async", "class": "pm-logo-s", "src": $u(lg), "alt": "", "style": "width: 44px; height: 44px; border-radius: 12px" })
                    ])
                  ),
                  $h("div", { "style": "position: relative; margin-top: 18px; font-family: var(--font-display); font-size: 64px; line-height: 1; font-weight: 700; letter-spacing: -0.05em" },
                    $t($v.v?.nicheD?.apps),
                    $h("span", { "style": "font-size: 26px; letter-spacing: -0.02em; color: #9AA3B2" },
                      " ", $T("apps", "apps")
                    )
                  ),
                  $h("p", { "class": "pm-rtxt", "style": "margin-top: 10px" },
                    $T("poussées par des comptes en ce moment, dans ta niche.", "pushed by accounts right now, in your niche.")
                  ),
                  $h("div", { "class": "pm-sep" }),
                  $h("div", { "style": "position: relative; display: flex; align-items: center; gap: 12px" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.nicheD?.top?.logo), "alt": "", "style": "width: 36px; height: 36px; border-radius: 10px; background: #FFFFFF" }),
                    $h("div", { "style": "font-size: 14px; line-height: 1.4; color: #C7CDD8" },
                      $T("La plus copiée :", "Most copied:"), " ",
                      $h("b", { "style": "color: #FFFFFF" },
                        $t($v.v?.nicheD?.top?.nom)
                      ),
                      $h("br", null),
                      $T("{0} vidéos cette semaine", "{0} videos this week", [$t($v.v?.nicheD?.top?.vid)])
                    )
                  )
                )
              ),
              $h("div", { "class": "pm-foot pm-in", "style": "--i: 3" },
                $h("span", { "class": "pm-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ] : null
          )
        ] : null,
        ($v.v?.s?.temps) ? [
          $h("section", { "class": "pm-scr" },
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 0" },
              $T("Combien de temps par jour ?", "How much time per day?")
            ),
            ($v.v?.asking) ? [
              $h("div", { "class": "pm-mid pm-top" },
                $h("div", { "class": "pm-tgrid" },
                  ($l($v.v?.times)).map((t) => [
                    $h("button", { "type": "button", "class": t?.cls, "style": `--i: ${$t(t?.i)}`, "onClick": t?.pick, "aria-pressed": t?.sel, "aria-label": t?.aria },
                      $h("div", { "class": "pm-bars", "aria-hidden": "true" },
                        ($l(t?.bars)).map((b) => [
                          $h("span", { "class": b })
                        ])
                      ),
                      $h("div", null,
                        $h("div", { "class": "pm-tl" },
                          $t(t?.l)
                        ),
                        $h("div", { "class": "pm-ts", "style": "font-size: 13px; margin-top: 6px" },
                          $t(t?.sub)
                        )
                      )
                    )
                  ])
                )
              )
            ] : null,
            ($v.v?.answered) ? [
              $h("div", { "class": "pm-mid", "style": "gap: 16px; justify-content: flex-start; padding-top: 18px" },
                $h("div", { "class": "pm-chip pm-pop-in", "style": "--i: 0" },
                  $h("span", { "class": "pm-tick" },
                    $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", null,
                    $T("{0} par jour", "{0} a day", [$t($v.v?.timeD?.l)])
                  )
                ),
                $h("div", { "class": "pm-react pm-in", "style": "--i: 1" },
                  $h("svg", { "class": "pm-spark", "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" })
                  ),
                  $h("p", { "class": "pm-rtxt" },
                    $t($v.v?.timeReact)
                  )
                )
              ),
              $h("div", { "class": "pm-foot pm-in", "style": "--i: 2" },
                $h("span", { "class": "pm-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ] : null
          )
        ] : null,
        ($v.v?.s?.visage) ? [
          $h("section", { "class": "pm-scr" },
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 0" },
              $T("Tu es prêt à te montrer en vidéo ?", "Ready to show your face on video?")
            ),
            ($v.v?.asking) ? [
              $h("div", { "class": "pm-mid pm-top" },
                $h("div", { "class": "pm-list" },
                  ($l($v.v?.visages)).map((o) => [
                    $h("button", { "type": "button", "class": o?.cls, "style": `--i: ${$t(o?.i)}`, "onClick": o?.pick, "aria-pressed": o?.sel, "aria-label": o?.l },
                      $h("span", { "class": "pm-ico" },
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": o?.icon, "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $t(o?.l)
                    )
                  ])
                )
              )
            ] : null,
            ($v.v?.answered) ? [
              $h("div", { "class": "pm-mid", "style": "gap: 16px; justify-content: flex-start; padding-top: 18px" },
                $h("div", { "class": "pm-chip pm-pop-in", "style": "--i: 0" },
                  $h("span", { "class": "pm-tick" },
                    $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $t($v.v?.visageD?.l)
                ),
                $h("div", { "class": "pm-react pm-in", "style": "--i: 1" },
                  $h("svg", { "class": "pm-spark", "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" })
                  ),
                  $h("p", { "class": "pm-rtxt" },
                    $t($v.v?.visageD?.r)
                  ),
                  $h("div", { "style": "position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 18px" },
                    ($l($v.v?.visageD?.covers)).map((c) => [
                      $h("div", { "class": "pm-vcov" },
                        $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c?.src), "alt": "", "style": "display: block; width: 100%; height: 100%; object-fit: cover" }),
                        $h("div", { "style": "position: absolute; inset: 0; background: linear-gradient(180deg, rgba(5,7,12,0) 45%, rgba(5,7,12,0.9))" }),
                        $h("div", { "style": "position: absolute; left: 8px; right: 8px; bottom: 8px; font-size: 11px; line-height: 1.3; color: #C7CDD8" },
                          $h("b", { "style": "display: block; font-family: var(--font-display); font-size: 15px; color: #FFFFFF" },
                            $t(c?.v)
                          ),
                          $t(c?.app)
                        )
                      )
                    ])
                  )
                )
              ),
              $h("div", { "class": "pm-foot pm-in", "style": "--i: 2" },
                $h("span", { "class": "pm-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ] : null
          )
        ] : null,
        ($v.v?.s?.blocage) ? [
          $h("section", { "class": "pm-scr" },
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 0" },
              $T("Qu'est-ce qui t'a bloqué jusqu'ici ?", "What’s held you back so far?")
            ),
            ($v.v?.asking) ? [
              $h("div", { "class": "pm-mid pm-top" },
                $h("div", { "class": "pm-list" },
                  ($l($v.v?.blocages)).map((o) => [
                    $h("button", { "type": "button", "class": o?.cls, "style": `--i: ${$t(o?.i)}`, "onClick": o?.pick, "aria-pressed": o?.sel, "aria-label": o?.l },
                      $t(o?.l)
                    )
                  ])
                )
              )
            ] : null,
            ($v.v?.answered) ? [
              $h("div", { "class": "pm-mid", "style": "gap: 16px; justify-content: flex-start; padding-top: 18px" },
                $h("div", { "class": "pm-chip pm-pop-in", "style": "--i: 0" },
                  $h("span", { "class": "pm-tick" },
                    $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $t($v.v?.blocD?.l)
                ),
                $h("div", { "class": "pm-react pm-in", "style": "--i: 1" },
                  $h("svg", { "class": "pm-spark", "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" })
                  ),
                  $h("p", { "class": "pm-rtxt" },
                    $t($v.v?.blocD?.r)
                  )
                )
              ),
              $h("div", { "class": "pm-foot pm-in", "style": "--i: 2" },
                $h("span", { "class": "pm-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                    $T("Continuer", "Continue"),
                    $h("span", { "class": "sw-btn-tile" },
                      $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                )
              )
            ] : null
          )
        ] : null,
        ($v.v?.s?.preuve) ? [
          $h("section", { "class": "pm-scr" },
            $h("div", { "class": "pm-eb pm-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              "\u00a0", $T("CETTE SEMAINE DANS TA NICHE", "THIS WEEK IN YOUR NICHE"), "\u00a0",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 1; margin-top: 10px" },
              $T("Ça poste déjà. Et ça fait des vues.", "They’re already posting. And getting views.")
            ),
            $h("div", { "class": "pm-mid" },
              $h("div", { "class": "pm-fan" },
                ($l($v.v?.fan)).map((c) => [
                  $h("div", { "class": c?.cls },
                    $h("img", { "loading": "lazy", "decoding": "async", "class": "pm-cv", "src": $u(c?.src), "alt": "" }),
                    $h("span", { "class": "pm-play", "aria-hidden": "true" },
                      $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24" },
                        $h("path", { "d": "M8 5l11 7-11 7z", "fill": "#FFFFFF" })
                      )
                    ),
                    $h("div", { "class": "pm-cardm" },
                      $h("span", { "class": "pm-applbl" },
                        $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c?.logo), "alt": "" }),
                        $t(c?.app)
                      ),
                      $h("span", { "class": "pm-views" },
                        $t(c?.v)
                      ),
                      $h("span", { "class": "pm-handle" },
                        "@", $t(c?.h)
                      )
                    )
                  )
                ])
              ),
              $h("p", { "class": "pm-lead pm-in", "style": "--i: 5; margin-top: 8px; text-align: center" },
                $T("Des petits comptes, une app derrière chaque vidéo. Le Radar les suit tous.", "Small accounts, an app behind every video. The Radar tracks them all.")
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 6" },
              $h("span", { "class": "pm-cta" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                  $T("Continuer", "Continue"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.calcul) ? [
          $h("section", { "class": "pm-scr" },
            $h("div", { "class": "pm-eb pm-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              "\u00a0", $T("RADAR", "RADAR"), "\u00a0",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 1; margin-top: 10px" },
              $T("On fouille ta niche.", "Searching your niche.")
            ),
            $h("div", { "class": "pm-mid", "style": "gap: 34px" },
              $h("div", { "class": "pm-gauge pm-pop-in", "style": "--i: 2" },
                $h("div", { "class": "pm-sweep", "aria-hidden": "true" }),
                $h("svg", { "width": "200", "height": "200", "viewBox": "0 0 200 200", "aria-hidden": "true" },
                  $h("circle", { "cx": "100", "cy": "100", "r": "86", "fill": "none", "stroke": "rgba(255,255,255,0.10)", "stroke-width": "10" }),
                  $h("circle", { "cx": "100", "cy": "100", "r": "86", "fill": "none", "stroke": "url(#kg)", "stroke-width": "10", "stroke-linecap": "round", "stroke-dasharray": "540.4", "style": `stroke-dashoffset: ${$t($v.v?.gaugeOff)}; transition: stroke-dashoffset .2s linear` }),
                  $h("defs", null,
                    $h("linearGradient", { "id": "kg", "x1": "0", "y1": "0", "x2": "1", "y2": "1" },
                      $h("stop", { "offset": "0", "stop-color": "#4C9AFF" }),
                      $h("stop", { "offset": "1", "stop-color": "#0B6FE0" })
                    )
                  )
                ),
                $h("div", { "class": "pm-gnum" },
                  $h("span", null,
                    $t($v.v?.pct),
                    $h("small", null,
                      "%"
                    )
                  )
                )
              ),
              $h("div", { "class": "pm-checks pm-in", "style": "--i: 3" },
                ($l($v.v?.checks)).map((c) => [
                  $h("div", { "class": c?.cls },
                    $h("span", { "class": "pm-ckd" },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $t(c?.t)
                  )
                ])
              )
            ),
            ($v.v?.popOpen) ? [
              $h("div", { "class": "pm-veil", "aria-hidden": "true" }),
              $h("div", { "class": "pm-pop", "role": "dialog", "aria-modal": "true", "aria-label": $v.v?.pop?.q },
                $h("div", { "class": "pm-eb" },
                  $h("b", null,
                    "["
                  ),
                  "\u00a0", $T("PENDANT QUE ÇA TOURNE", "WHILE YOU WAIT"), "\u00a0",
                  $h("b", null,
                    "]"
                  )
                ),
                $h("h2", { "style": "margin-top: 12px" },
                  $t($v.v?.pop?.q)
                ),
                $h("p", null,
                  $t($v.v?.pop?.t)
                ),
                $h("div", { "class": "pm-two" },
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
          $h("section", { "class": "pm-scr" },
            $h("div", { "class": "pm-eb pm-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              "\u00a0", $T("TON PLAN · CALCULÉ SUR TES RÉPONSES", "YOUR PLAN · BUILT FROM YOUR ANSWERS"), "\u00a0",
              $h("b", null,
                "]"
              )
            ),
            $h("div", { "class": "pm-mid", "style": "gap: 14px" },
              $h("div", { "class": "pm-plancard pm-in", "style": "--i: 1" },
                $h("div", { "class": "pm-lbl", "style": "position: relative" },
                  $T("POUR VISER {0} € PAR MOIS", "TO HIT ${0} A MONTH", [$t($v.v?.amountTxt)])
                ),
                $h("div", { "class": "pm-big", "style": "position: relative" },
                  $t($v.v?.vidTxt), " ", $t($v.v?.vidUnit)
                ),
                $h("div", { "class": "pm-sub", "style": "position: relative" },
                  $T("par jour, sur {0}", "a day, across {0}", [$t($v.v?.comptesTxt)])
                ),
                $h("div", { "class": "pm-accts", "style": "position: relative" },
                  ($l($v.v?.accts)).map((a) => [
                    $h("div", { "class": "pm-acct" },
                      $h("div", { "class": "pm-acctl" },
                        $t(a?.lbl)
                      ),
                      $h("div", { "class": "pm-vids" },
                        ($l(a?.vids)).map((vd) => [
                          $h("i", { "class": vd?.cls, "style": `--d: ${$t(vd?.d)}` })
                        ])
                      )
                    )
                  ])
                ),
                ($v.v?.moreAccts) ? [
                  $h("div", { "class": "pm-sub", "style": "position: relative; margin-top: 10px; font-size: 13px; color: #9AA3B2" },
                    $T("et {0} autres comptes au même rythme", "and {0} more accounts at the same pace", [$t($v.v?.moreN)])
                  )
                ] : null
              ),
              $h("div", { "class": "pm-rows pm-in", "style": "--i: 2" },
                $h("div", { "class": "pm-row" },
                  $h("span", null,
                    $T("Vues à faire par mois", "Views needed per month")
                  ),
                  $h("b", null,
                    $t($v.v?.vuesTxt)
                  )
                ),
                $h("div", { "class": "pm-row" },
                  $h("span", null,
                    $T("Vues par vidéo dans ta niche", "Views per video in your niche")
                  ),
                  $h("b", null,
                    $t($v.v?.vpvTxt)
                  )
                ),
                $h("div", { "class": "pm-row", "style": "align-items: center" },
                  $h("span", null,
                    $T("Avec {0} par jour", "With {0} a day", [$t($v.v?.timeD?.l)])
                  ),
                  $h("span", { "class": "pm-ok" },
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $t($v.v?.verdict)
                  )
                )
              ),
              $h("div", { "class": "pm-in", "style": "--i: 3" },
                $h("button", { "type": "button", "class": "pm-calcbtn", "onClick": $v.toggleCalc, "aria-expanded": $v.v?.calcOpen },
                  $T("Voir le calcul", "See the math")
                ),
                ($v.v?.calcOpen) ? [
                  $h("div", { "class": "pm-calc" },
                    $T("{0} € ÷ 2,50 à 3,50 € les 1 000 vues = {1} de vues", "${0} ÷ $2.50–$3.50 per 1,000 views = {1} views", [$t($v.v?.amountTxt), $t($v.v?.vuesTxt)]),
                    $h("br", null),
                    $T("÷ {0} vues par vidéo ÷ 30 jours = {1} {2} par jour", "÷ {0} views per video ÷ 30 days = {1} {2} a day", [$t($v.v?.vpvTxt), $t($v.v?.vidTxt), $t($v.v?.vidUnit)]),
                    $h("br", null),
                    $T("÷ 3 vidéos par compte = {0}", "÷ 3 videos per account = {0}", [$t($v.v?.comptesTxt)])
                  )
                ] : null
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 4" },
              $h("span", { "class": "pm-cta" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                  $T("Continuer", "Continue"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.manque) ? [
          $h("section", { "class": "pm-scr" },
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 0" },
              $t($v.v?.blocD?.manque)
            ),
            $h("div", { "class": "pm-mid", "style": "gap: 16px" },
              $h("div", { "class": "pm-cmp" },
                $h("div", { "class": "pm-col pm-in", "style": "--i: 1" },
                  $h("div", { "class": "pm-colh", "style": "color: #9AA3B2" },
                    $T("Seul", "On your own")
                  ),
                  $h("div", { "class": "pm-li" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 7l10 10M17 7L7 17", "fill": "none", "stroke": "#8A93A3", "stroke-width": "2.2", "stroke-linecap": "round" })
                    ),
                    $T("Tu postes au hasard", "You post at random")
                  ),
                  $h("div", { "class": "pm-li" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 7l10 10M17 7L7 17", "fill": "none", "stroke": "#8A93A3", "stroke-width": "2.2", "stroke-linecap": "round" })
                    ),
                    $T("200 vues, tu lâches", "200 views and you quit")
                  ),
                  $h("div", { "class": "pm-li" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M7 7l10 10M17 7L7 17", "fill": "none", "stroke": "#8A93A3", "stroke-width": "2.2", "stroke-linecap": "round" })
                    ),
                    $T("Tu ne sais pas quoi copier", "You don’t know what to copy")
                  )
                ),
                $h("div", { "class": "pm-col win pm-in", "style": "--i: 2" },
                  $h("div", { "class": "pm-colh" },
                    $T("Avec Kopycat", "With Kopycat")
                  ),
                  $h("div", { "class": "pm-li", "style": "color: #FFFFFF" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("L'app qui marche dans ta niche", "The app that’s working in your niche")
                  ),
                  $h("div", { "class": "pm-li", "style": "color: #FFFFFF" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("Ses formats, à refaire", "Its formats, ready to remake")
                  ),
                  $h("div", { "class": "pm-li", "style": "color: #FFFFFF" },
                    $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    ),
                    $T("Les comptes derrière, à suivre", "The accounts behind it, worth following")
                  )
                )
              ),
              $h("div", { "class": "pm-note pm-in", "style": "--i: 3" },
                $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: #7DB5FF" },
                  $h("path", { "d": "M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $T("C'est exactement ce que le Radar te donne.", "That’s exactly what the Radar gives you.")
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 4" },
              $h("span", { "class": "pm-cta" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                  $T("Continuer", "Continue"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.inscription) ? [
          $h("section", { "class": "pm-scr", "aria-hidden": "true", "style": "filter: blur(9px); opacity: .7; pointer-events: none" },
            $h("div", { "class": "pm-eb" },
              $h("b", null,
                "["
              ),
              "\u00a0", $T("L'APP À COPIER", "THE APP TO COPY"), "\u00a0",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pm-h1", "style": "margin-top: 10px" },
              $t($v.v?.app?.titre)
            ),
            $h("div", { "class": "pm-app", "style": "margin-top: 18px" },
              $h("div", { "class": "pm-apph" },
                $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.logo), "alt": "" }),
                $h("div", null,
                  $h("div", { "class": "pm-appn" },
                    $t($v.v?.app?.nom)
                  ),
                  $h("div", { "class": "pm-appq" },
                    $t($v.v?.app?.quoi)
                  )
                )
              ),
              $h("div", { "class": "pm-appb" },
                $h("div", { "class": "pm-mini" },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.cover), "alt": "" })
                ),
                $h("div", { "class": "pm-stats" },
                  $h("div", { "class": "pm-stat" },
                    $h("b", null,
                      $t($v.v?.app?.comptes)
                    ),
                    $h("span", { "class": "pm-statl" },
                      $T("comptes", "accounts")
                    )
                  ),
                  $h("div", { "class": "pm-stat" },
                    $h("b", null,
                      $t($v.v?.app?.videos)
                    ),
                    $h("span", { "class": "pm-statl" },
                      $T("vidéos", "videos")
                    )
                  )
                )
              )
            )
          ),
          $h("div", { "class": "pm-veil", "style": "background: rgba(5,7,12,0.35)", "aria-hidden": "true" }),
          $h("div", { "class": "pm-sheet", "role": "dialog", "aria-modal": "true", "aria-label": $T("Créer ton compte", "Create your account") },
            $h("span", { "class": "pm-grab", "aria-hidden": "true" }),
            $h("div", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 12px" },
              $h("h2", { "style": "margin: 0; font-family: var(--font-display); font-size: 26px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em; text-wrap: balance" },
                $T("Dernière étape avant ton app.", "Last step before your app.")
              ),
              $h("span", { "class": "pm-lock", "style": "width: 40px; height: 40px; flex-shrink: 0; color: #9AC4FF" },
                $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            ),
            ($v.googleOn) ? [
              $h("button", { "type": "button", "class": "pm-google", "onClick": $v.google, "disabled": $v.v?.busy },
                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z", "fill": "#4285F4" }),
                  $h("path", { "d": "M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z", "fill": "#34A853" }),
                  $h("path", { "d": "M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z", "fill": "#FBBC05" }),
                  $h("path", { "d": "M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z", "fill": "#EA4335" })
                ),
                $T("Continuer avec Google", "Continue with Google")
              ),
              $h("div", { "class": "pm-or" },
                $h("span", null,
                  $T("ou", "or")
                )
              )
            ] : null,
            $h("form", { "class": "pm-form", "onSubmit": $v.submit, "novalidate": "novalidate" },
              $h("label", { "class": "pm-field" },
                $h("span", { "class": "pm-flbl" },
                  $T("E-mail", "Email")
                ),
                $h("input", { "class": "pm-input", "name": "email", "type": "email", "placeholder": $T("toi@exemple.fr", "you@example.com"), "autocomplete": "email" })
              ),
              $h("label", { "class": "pm-field" },
                $h("span", { "class": "pm-flbl" },
                  $T("Mot de passe", "Password")
                ),
                $h("input", { "class": "pm-input", "name": "password", "type": "password", "placeholder": $T("8 caractères minimum", "At least 8 characters"), "autocomplete": "new-password" })
              ),
              ($v.v?.hasError) ? [
                $h("p", { "class": "pm-err", "role": "alert" },
                  $t($v.v?.error)
                )
              ] : null,
              $h("p", { "class": "pm-legal" },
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
              $h("span", { "class": "pm-cta", "style": "align-self: center" },
                $h("button", { "type": "submit", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "disabled": $v.v?.busy },
                  $T("Débloquer mon app", "Unlock my app"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            ),
            $h("a", { "href": $p("/connexion"), "class": "pm-link", "style": "align-self: center" },
              $T("J'ai déjà un compte", "I already have an account")
            )
          )
        ] : null,
        ($v.v?.s?.app) ? [
          $h("section", { "class": "pm-scr" },
            $h("div", { "class": "pm-eb pm-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              "\u00a0", $T("L'APP À COPIER", "THE APP TO COPY"), "\u00a0",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 1; margin-top: 10px" },
              $t($v.v?.app?.titre)
            ),
            $h("div", { "class": "pm-mid", "style": "gap: 12px" },
              $h("div", { "class": "pm-app pm-in", "style": "--i: 2" },
                $h("div", { "class": "pm-apph" },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.logo), "alt": "" }),
                  $h("div", null,
                    $h("div", { "class": "pm-appn" },
                      $t($v.v?.app?.nom)
                    ),
                    $h("div", { "class": "pm-appq" },
                      $t($v.v?.app?.quoi)
                    )
                  )
                ),
                $h("div", { "class": "pm-appb" },
                  $h("div", { "class": "pm-mini" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.app?.cover), "alt": $T("Sa meilleure vidéo", "Its top video") }),
                    $h("span", { "class": "pm-play", "aria-hidden": "true" },
                      $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24" },
                        $h("path", { "d": "M8 5l11 7-11 7z", "fill": "#FFFFFF" })
                      )
                    ),
                    $h("span", { "class": "pm-views" },
                      $t($v.v?.app?.vues)
                    )
                  ),
                  $h("div", { "class": "pm-stats" },
                    $h("div", { "class": "pm-stat" },
                      $h("b", null,
                        $t($v.v?.app?.comptes)
                      ),
                      $h("span", { "class": "pm-statl" },
                        $t($v.v?.app?.comptesL)
                      )
                    ),
                    $h("div", { "class": "pm-stat" },
                      $h("b", null,
                        $t($v.v?.app?.videos)
                      ),
                      $h("span", { "class": "pm-statl" },
                        $T("vidéos cette semaine", "videos this week")
                      )
                    ),
                    ($v.v?.app?.hasPrix) ? [
                      $h("div", { "class": "pm-stat" },
                        $h("b", null,
                          $t($v.v?.app?.prix)
                        ),
                        $h("span", { "class": "pm-statl" },
                          $T("dans l'app", "in-app")
                        )
                      )
                    ] : null
                  )
                )
              ),
              $h("div", { "class": "pm-in", "style": "--i: 3; display: flex; flex-direction: column; gap: 8px" },
                $h("div", { "class": "pm-lbl" },
                  $t($v.v?.autres)
                ),
                ($l($v.v?.others)).map((o) => [
                  $h("div", { "class": "pm-locked" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(o?.logo), "alt": "" }),
                    $h("div", { "class": "pm-blur" },
                      $h("i", { "style": `width: ${$t(o?.w1)}` }),
                      $h("i", { "style": `width: ${$t(o?.w2)}` })
                    ),
                    $h("span", { "class": "pm-lock" },
                      $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  )
                ])
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 4" },
              $h("span", { "class": "pm-cta" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pm-btn", "onClick": $v.next },
                  $T("Voir mon plan", "See my plan"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null,
        ($v.v?.s?.engagement) ? [
          $h("section", { "class": "pm-scr" },
            $h("div", { "class": "pm-eb pm-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              "\u00a0", $T("DERNIÈRE ÉTAPE", "LAST STEP"), "\u00a0",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pm-h1 pm-in", "style": "--i: 1; margin-top: 10px" },
              $T("Avant ton plan, engage-toi.", "Commit before you see your plan.")
            ),
            $h("div", { "class": "pm-mid", "style": "gap: 36px" },
              $h("div", { "class": "pm-quote pm-in", "style": "--i: 2" },
                $T("« Je poste chaque jour pendant 30 jours. Même quand une vidéo fait 200 vues. »", "“I’ll post every day for 30 days. Even when a video gets 200 views.”")
              ),
              $h("button", { "type": "button", "class": $v.v?.fpCls, "onPointerDown": $v.holdStart, "onpointerup": $v.holdEnd, "onpointerleave": $v.holdEnd, "onpointercancel": $v.holdEnd, "onKeyDown": $v.holdKey, "aria-label": $T("Maintenir appuyé pour signer", "Press and hold to sign") },
                $h("svg", { "class": "pm-ring", "width": "148", "height": "148", "viewBox": "0 0 148 148", "aria-hidden": "true" },
                  $h("circle", { "cx": "74", "cy": "74", "r": "68", "fill": "none", "stroke": "rgba(255,255,255,0.12)", "stroke-width": "4" }),
                  $h("circle", { "cx": "74", "cy": "74", "r": "68", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "4", "stroke-linecap": "round", "stroke-dasharray": "427.3", "style": `stroke-dashoffset: ${$t($v.v?.holdOff)}` })
                ),
                $h("span", { "class": "pm-fpi" },
                  $h("svg", { "width": "64", "height": "64", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M7.5 19.5c1.2-2 1.8-4.3 1.8-6.8a2.7 2.7 0 0 1 5.4 0c0 1.3-.1 2.6-.4 3.8M12 12.7c0 3.2-.9 6.1-2.4 8.3M16.6 18.6c.4-1.8.6-3.8.6-5.9a5.2 5.2 0 0 0-8.9-3.7M4.9 15.6c.4-.9.6-1.9.6-2.9a6.5 6.5 0 0 1 11.5-4.1M19.4 15.2c.1-.8.1-1.6.1-2.5a7.5 7.5 0 0 0-.6-2.9", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            ),
            $h("div", { "class": "pm-foot pm-in", "style": "--i: 3" },
              $h("span", { "style": "font-size: 15px; font-weight: 600; color: #E6E9EF" },
                $t($v.v?.holdLbl)
              )
            )
          )
        ] : null,
        ($v.v?.s?.paywall) ? [
          $h("section", { "class": "pm-scr pm-pw" },
            $h("h1", { "class": "pm-h1 pm-pwt pm-in", "style": "--i: 0" },
              $t($v.v?.pw?.titre)
            ),
            $h("div", { "class": "pm-pwrail pm-in", "style": "--i: 1", "role": "list", "aria-label": $T("Apps à copier", "Apps to copy") },
              ($l($v.v?.pw?.apps)).map((a) => [
                $h("div", { "class": "pm-pwcard", "role": "listitem" },
                  $h("div", { "class": "pm-pwimg" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.cover), "alt": a?.alt, "style": `object-position: ${$t(a?.pos)}` })
                  ),
                  $h("div", { "class": "pm-pwtxt" },
                    $h("div", { "class": "pm-pwapp" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.logo), "alt": "" }),
                      $h("span", null,
                        $t(a?.nom)
                      )
                    ),
                    $h("div", { "class": "pm-pwnum" },
                      $t(a?.vues)
                    ),
                    $h("div", { "class": "pm-pwsub" },
                      $T("de vues par mois, soit", "views a month, or")
                    ),
                    $h("div", { "class": "pm-pwmoney" },
                      $T("{0} estimés", "{0} estimated", [$t(a?.argent)])
                    )
                  )
                )
              ])
            ),
            $h("div", { "class": "pm-pwgap" }),
            $h("div", { "class": "pm-pwsteps pm-in", "style": "--i: 2" },
              $h("button", { "type": "button", "class": "pm-pwstep", "onClick": $v.openSite, "aria-haspopup": "dialog" },
                $h("span", { "class": "pm-pwline" }),
                $h("span", { "class": "pm-pwdot" }),
                $h("span", { "class": "pm-pwbody" },
                  $h("span", { "class": "pm-pwlab" },
                    $T("Aujourd’hui", "Today")
                  ),
                  $h("span", { "class": "pm-pwmain" },
                    $h("span", null,
                      $t($v.v?.pw?.e1)
                    ),
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                      $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "class": "pm-pwdesc" },
                    $t($v.v?.pw?.e1s)
                  )
                )
              ),
              $h("button", { "type": "button", "class": "pm-pwstep", "onClick": $v.openPlan, "aria-haspopup": "dialog" },
                $h("span", { "class": "pm-pwline" }),
                $h("span", { "class": "pm-pwdot" }),
                $h("span", { "class": "pm-pwbody" },
                  $h("span", { "class": "pm-pwlab" },
                    $T("Chaque jour", "Every day")
                  ),
                  $h("span", { "class": "pm-pwmain" },
                    $h("span", null,
                      $t($v.v?.pw?.e2)
                    ),
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                      $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "class": "pm-pwdesc" },
                    $t($v.v?.pw?.e2s)
                  )
                )
              ),
              $h("button", { "type": "button", "class": "pm-pwstep", "onClick": $v.openGarantie, "aria-haspopup": "dialog" },
                $h("span", { "class": "pm-pwdot" }),
                $h("span", { "class": "pm-pwbody" },
                  $h("span", { "class": "pm-pwlab" },
                    $T("Jour 30", "Day 30")
                  ),
                  $h("span", { "class": "pm-pwmain is-acc" },
                    $h("span", null,
                      $T("Rien vendu ? Remboursé + 100 €", "Nothing sold? Refunded + $100")
                    ),
                    $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                      $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "class": "pm-pwdesc" },
                    $T("Si tu as posté 2 vidéos par jour.", "If you posted 2 videos a day.")
                  )
                )
              )
            ),
            $h("div", { "class": "pm-pwgap2" }),
            $h("div", { "class": "pm-pwfoot pm-in", "style": "--i: 3" },
              $h("div", { "class": "pm-pwplans" },
                $h("button", { "type": "button", "class": $v.v?.planM?.cls, "onClick": $v.pickMensuel, "aria-pressed": $v.v?.planM?.sel },
                  $h("span", { "class": "pm-pwpn" },
                    $T("Mensuel", "Monthly")
                  ),
                  $h("span", null,
                    $h("span", { "class": "pm-pwpp" },
                      $t($v.v?.pMois)
                    ),
                    $h("span", { "class": "pm-pwpu" },
                      " ", $T("/ mois", "/ month")
                    )
                  ),
                  $h("span", { "class": "pm-pwps" },
                    $T("Sans engagement", "No commitment")
                  )
                ),
                $h("button", { "type": "button", "class": $v.v?.planA?.cls, "onClick": $v.pickAnnuel, "aria-pressed": $v.v?.planA?.sel },
                  $h("span", { "class": "pm-pwpn" },
                    $T("Annuel", "Yearly"),
                    ($v.v?.annuel?.bf) ? [
                      $h("span", { "class": "pm-pwbadge" },
                        $T("−50 %", "50% OFF")
                      )
                    ] : null
                  ),
                  $h("span", null,
                    $h("span", { "class": "pm-pwpp" },
                      $t($v.v?.annuel?.month)
                    ),
                    $h("span", { "class": "pm-pwpu" },
                      " ", $T("/ mois", "/ month")
                    )
                  ),
                  $h("span", { "class": "pm-pwps" },
                    $t($v.v?.annuel?.billed)
                  )
                )
              ),
              $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg sw-btn-block pm-btn pm-pwbtn", "onClick": $v.pay },
                $T("Lancer mon idée", "Launch my idea"),
                $h("span", { "class": "sw-btn-tile" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                )
              )
            )
          ),
          ($v.v?.pw?.open) ? [
            $h("div", { "class": "pm-pwov", "onClick": $v.closeSheet }),
            $h("div", { "class": "pm-pwsh", "role": "dialog", "aria-modal": "true", "aria-label": $v.v?.pw?.sheetLbl, "tabindex": "-1", "onKeyDown": $v.sheetKey },
              $h("button", { "type": "button", "class": "pm-pwgrab", "aria-label": $T("Fermer", "Close"), "onClick": $v.closeSheet }),
              ($v.v?.pw?.isSite) ? [
                $h("div", { "class": "pm-pwsht" },
                  $t($v.v?.pw?.e1)
                ),
                $h("p", { "class": "pm-pwp" },
                  $t($v.v?.pw?.siteP)
                ),
                $h("div", { "class": "pm-pwsep" }),
                $h("div", { "class": "pm-pwsh2" },
                  $T("Puis tu encaisses", "Then you get paid")
                ),
                $h("p", { "class": "pm-pwp2" },
                  $T("Tu le branches à Stripe ou à Whop. Le pas à pas t’arrive par mail dès le paiement.", "You connect it to Stripe or Whop. The step-by-step guide lands in your inbox as soon as you pay.")
                )
              ] : null,
              ($v.v?.pw?.isPlan) ? [
                $h("div", { "class": "pm-pwk" },
                  $T("Ton plan, pour 1 h par jour", "Your plan, for 1 hour a day")
                ),
                $h("div", { "class": "pm-pwbig" },
                  $h("span", { "class": "pm-pwbign" },
                    $t($v.v?.pw?.cap)
                  ),
                  $h("span", { "class": "pm-pwbigu" },
                    $T("vidéos par jour", "videos a day")
                  )
                ),
                $h("div", { "class": "pm-pwbigs" },
                  $t($v.v?.pw?.capS)
                ),
                $h("p", { "class": "pm-pwobj" },
                  $t($v.v?.pw?.obj)
                ),
                ($v.v?.pw?.us) ? [
                  $h("div", { "class": "pm-pwsep" }),
                  $h("div", { "class": "pm-pwsh2" },
                    $T("Tu postes aux États-Unis, depuis la France", "You post in the US, from France")
                  ),
                  $h("p", { "class": "pm-pwp2" },
                    $T("Il te faut un téléphone réinitialisé en anglais américain et un proxy. La méthode t’arrive par mail.", "You need a phone reset to US English and a proxy. The method lands in your inbox.")
                  )
                ] : null
              ] : null,
              ($v.v?.pw?.isGar) ? [
                $h("div", { "class": "pm-pwgk" },
                  $T("Tu as signé ta part. Voici la nôtre.", "You signed your part. Here’s ours.")
                ),
                $h("div", { "class": "pm-pwgt" },
                  $T("Remboursé + 100 €", "Refunded + $100")
                ),
                $h("p", { "class": "pm-pwp" },
                  $T("Poste au moins 2 vidéos par jour pendant 30 jours. Si aucun client n’a payé ce que tu as lancé, envoie-nous tes liens : on les vérifie, puis on te rembourse tout, même l’annuel, et on te vire 100 € en plus sous 14 jours.", "Post at least 2 videos a day for 30 days. If no customer has paid for what you launched, send us your links: we check them, then refund everything, even the annual plan, and send you $100 on top within 14 days.")
                ),
                $h("a", { "class": "pm-pwcgv", "href": $p("/cgv#garantie") },
                  $T("Conditions complètes dans les CGV", "Full terms in the Terms of Sale")
                )
              ] : null
            )
          ] : null
        ] : null
      )
    ];
  }
}
