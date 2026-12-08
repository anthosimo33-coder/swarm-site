// Généré par scripts/dc2preact.py depuis design/Plan.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $lang, $num } from '../runtime.js';

export default class Plan extends DCLogic {
  // L'onboarding B du test A/B (26/11/2026), refait sur ordinateur d'après les maquettes du 07/12 (canevas, rangée
  // « Bras B sur ordinateur ») : les mêmes écrans que le téléphone (PlanMobile), en deux colonnes, des
  // fenêtres centrées à la place des feuilles et les apps en grille à la place du carrousel. L'accueil, 5 questions
  // (objectif, niche, temps, visage, blocage), le calcul qui demande le marché, l'inscription par code e-mail (fenêtre sur
  // les apps floutées), les apps à copier, la signature et le paywall D. Les données sont dans la page : aucun appel au
  // backend avant l'inscription.
  // Sur le site (src/main-plan.js), la page reçoit :
  //   auth        { codeRequest(email), codeVerify(email, code), google() } : rend null si réussi, sinon { code, message }
  //   authed      vrai une fois le compte créé (la suite du parcours s'ouvre)
  //   user        { prenom } quand on le connaît (Google)
  //   saved       l'état gardé dans le navigateur (reprise après un rechargement ou le retour de Google)
  //   save(état)  le garde ; track(événement, propriétés) l'envoie à la mesure ; onPay(formule) ; onLater()
  // Sur le canevas : ecran, etat, montant, onglet (l'app montrée en grand sur le paywall) : écrans figés.
  static K = (() => {
    // Langue (scripts/dc2preact.py) : sur le site, $T('…', "…") devient la phrase de la page, LANG() et NUM() suivent la langue.
    const tr = $tr;
    const trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
    const LANG = $lang; // la langue de la page, lue à chaque appel (src/i18n.js)
    const NUM = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
    const DATA = {"releve":"01/12/2026","niches":[{"id":"sante","nom":"Santé et physique","apps":114,"vpv":4598,"liste":[{"nom":"MenuFit","logo":"/media/simulateur/menufit.jpg","quoi":"Manger sain au restaurant","comptes":71,"fr":0,"videos":800,"note":"4,8","prix":{"min":"9,99","max":"49,00"},"cover":"/media/plan/v-7711490828803394830.jpg","vues":"1,3 M","compte":"jerriettedubay","formats":3,"reseau":6,"en":{"quoi":"Healthy Eating Out","note":"4.8","prix":{"min":"9.99","max":"48.00"},"us":67}},{"nom":"PSL","logo":"/media/simulateur/psl.jpg","quoi":"Coach looksmaxxing","comptes":66,"fr":0,"videos":479,"note":"4,5","prix":{"min":"5,99","max":"59,99"},"cover":"/media/plan/v-7710495062987214094.jpg","vues":"1,3 M","compte":"vitobsso","formats":3,"reseau":6,"en":{"quoi":"Looksmax & Ascend","note":"4.7","prix":{"min":"4.99","max":"49.99"},"us":19}},{"nom":"Ladder","logo":"/media/simulateur/ladder.jpg","quoi":"Programmes de musculation","comptes":36,"fr":0,"videos":234,"note":"4,9","prix":{"min":"15,99","max":"499,99"},"cover":"/media/plan/v-7704688123195788557.jpg","vues":"574 k","compte":"carlyfromladder","formats":3,"reseau":6,"en":{"quoi":"Strength Training Plans","note":"5.0","prix":{"min":"29.99","max":"479.99"},"us":25}}]},{"id":"social","nom":"Social et loisirs","apps":174,"vpv":10460,"liste":[{"nom":"Projeto Grau","logo":"/media/simulateur/projeto-grau.jpg","quoi":"Jeu de motos","comptes":271,"fr":0,"videos":1160,"note":null,"prix":null,"cover":"/media/plan/v-7706712857898994945.jpg","vues":"1,8 M","compte":"dutra.pj2","formats":3,"reseau":6,"en":{"quoi":"Motorcycle stunt game","note":"4.6","prix":{"min":"1.99","max":"1.99"},"us":0}},{"nom":"Wattpad","logo":"/media/simulateur/wattpad.jpg","quoi":"Lire et écrire des histoires","comptes":242,"fr":68,"videos":1263,"note":"4,7","prix":{"min":"4,99","max":"99,99"},"cover":"/media/plan/v-7707817765389831438.jpg","vues":"1,2 M","compte":"zeily.tn","formats":3,"reseau":6,"en":{"quoi":"Read & Write Stories","note":"4.7","prix":{"min":"3.99","max":"89.99"},"us":21}},{"nom":"PolyBuzz","logo":"/media/simulateur/polybuzz.jpg","quoi":"Chat avec des personnages IA","comptes":115,"fr":9,"videos":328,"note":null,"prix":null,"cover":"/media/plan/v-7709845897533754632.jpg","vues":"1,1 M","compte":"daredevww1","formats":3,"reseau":6,"en":{"quoi":"AI character chat","note":null,"prix":null,"us":28}}]},{"id":"etudes","nom":"Études","apps":82,"vpv":4542,"liste":[{"nom":"Nomad Education","logo":"/media/simulateur/nomad-education.jpg","quoi":"Révisions du brevet au bac","comptes":7,"fr":5,"videos":34,"note":"4,6","prix":{"min":"29,99","max":"119,99"},"cover":"/media/plan/v-7707219175831293217.jpg","vues":"1,6 M","compte":"elana.study","formats":3,"reseau":6,"en":{"quoi":"Exam prep, middle to high school","note":"4.5","prix":{"min":"10.99","max":"99.99"},"us":0}},{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":155,"fr":0,"videos":955,"note":"4,7","prix":{"min":"8,99","max":"54,99"},"cover":"/media/plan/v-7704339168003984646.jpg","vues":"16,4 M","compte":"im_ana_.f","formats":3,"reseau":6,"en":{"quoi":"AI Study & Homework","note":"4.7","prix":{"min":"9.99","max":"49.99"},"us":21}},{"nom":"Proxus","logo":"/media/simulateur/proxus.jpg","quoi":"Révisions pour la fac","comptes":80,"fr":0,"videos":508,"note":null,"prix":null,"cover":"/media/plan/v-7702594866563321121.jpg","vues":"775 k","compte":"soyzurabii","formats":3,"reseau":6,"en":{"quoi":"University exam prep","note":null,"prix":null,"us":0}}]},{"id":"langues","nom":"Langues","apps":57,"vpv":6669,"liste":[{"nom":"HelloTalk","logo":"/media/simulateur/hellotalk.jpg","quoi":"Apprendre une langue","comptes":147,"fr":0,"videos":1131,"note":"4,6","prix":{"min":"0,29","max":"78,99"},"cover":"/media/plan/v-7712378538023816478.jpg","vues":"1,5 M","compte":"elizabethanderson713","formats":3,"reseau":6,"en":{"quoi":"Language Learning","note":"4.6","prix":{"min":"0.99","max":"149.99"},"us":17}},{"nom":"Lingopanda","logo":"/media/simulateur/lingopanda.jpg","quoi":"Parler anglais","comptes":71,"fr":0,"videos":390,"note":"4,7","prix":{"min":"5,99","max":"69,99"},"cover":"/media/plan/v-7708913116637515029.jpg","vues":"2,6 M","compte":"english.with.sevda","formats":3,"reseau":6,"en":{"quoi":"Speak English","note":"4.8","prix":{"min":"6.99","max":"99.99"},"us":13}},{"nom":"LingoTok","logo":"/media/simulateur/lingotok.jpg","quoi":"Prof de langue IA","comptes":44,"fr":0,"videos":61,"note":"4,1","prix":{"min":"7,99","max":"229,99"},"cover":"/media/plan/v-7702136917155908895.jpg","vues":"3,2 M","compte":"sky.learning.kore5","formats":3,"reseau":6,"en":{"quoi":"AI Language Tutor","note":"4.5","prix":{"min":"6.99","max":"199.99"},"us":43}}]},{"id":"side","nom":"Side hustle","apps":77,"vpv":1405,"liste":[{"nom":"Wyndy","logo":"/media/simulateur/wyndy.jpg","quoi":"Baby-sitting de confiance","comptes":76,"fr":0,"videos":431,"note":null,"prix":null,"cover":"/media/plan/v-7702242603340680461.jpg","vues":"2,6 M","compte":"wyndywithnat","formats":3,"reseau":6,"en":{"quoi":"Trusted Babysitting","note":"4.6","prix":{"min":"13.99","max":"191.99"},"us":69}},{"nom":"SnapDub","logo":"/media/simulateur/snapdub.jpg","quoi":"Traduction de vidéos","comptes":23,"fr":0,"videos":99,"note":null,"prix":{"min":"5,99","max":"39,99"},"cover":"/media/plan/v-7711405801780432159.jpg","vues":"53,1 k","compte":"ggcliipsss","formats":3,"reseau":6,"en":{"quoi":"Video Translate","note":null,"prix":{"min":"4.99","max":"39.99"},"us":7}}]},{"id":"creation","nom":"Création de contenu","apps":68,"vpv":19873,"liste":[{"nom":"Higgsfield","logo":"/media/simulateur/higgsfield.jpg","quoi":"Vidéos par IA","comptes":238,"fr":2,"videos":969,"note":null,"prix":null,"cover":"/media/plan/v-7707747489402621204.jpg","vues":"13,1 M","compte":"mr.porkpie_","formats":3,"reseau":6,"en":{"quoi":"AI video generation","note":null,"prix":null,"us":62}},{"nom":"PixVerse","logo":"/media/plan/pw-pixverse.jpg","quoi":"Vidéos par IA en un clic","comptes":88,"fr":18,"videos":385,"note":"4,4","prix":null,"cover":"/media/plan/v-7710455689063255316.jpg","vues":"5,3 M","compte":"frutitaenlatada","formats":3,"reseau":6,"en":{"quoi":"One-tap AI videos","note":"4.3","prix":null,"us":10}},{"nom":"Kapi Cam","logo":"/media/simulateur/kapi-cam.jpg","quoi":"Appareil photo rétro","comptes":18,"fr":0,"videos":16,"note":"4,6","prix":null,"cover":"/media/plan/v-7710185389377555725.jpg","vues":"2,6 M","compte":"isadoravioletta2","formats":3,"reseau":6,"en":{"quoi":"Y2K & CCD Camera","note":"4.7","prix":null,"us":3}}]},{"id":"foi","nom":"Foi","apps":31,"vpv":4871,"liste":[{"nom":"Deengo","logo":"/media/plan/pw-deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"fr":9,"videos":46,"note":"4,8","prix":null,"cover":"/media/plan/v-7707471743123852575.jpg","vues":"2,2 M","compte":"my.deen.diary4","formats":3,"reseau":6,"en":{"quoi":"Learn Islam","note":"4.7","prix":null,"us":6}},{"nom":"Scroll The Bible","logo":"/media/simulateur/scroll-the-bible.jpg","quoi":"La Bible à faire défiler","comptes":31,"fr":0,"videos":149,"note":"4,8","prix":null,"cover":"/media/plan/v-7711219585697058062.jpg","vues":"824 k","compte":"juless4jesus","formats":3,"reseau":6,"en":{"quoi":"Scroll the Bible","note":"4.8","prix":null,"us":31}},{"nom":"Creed","logo":"/media/plan/pw-creed.jpg","quoi":"Un ami IA inspiré de la Bible","comptes":26,"fr":0,"videos":33,"note":"4,8","prix":null,"cover":"/media/plan/v-7713672202016591117.jpg","vues":"1,7 M","compte":"victoria.blessed70","formats":3,"reseau":6,"en":{"quoi":"Bible-based AI friend","note":"4.9","prix":null,"us":26}}]}],"tout":{"id":"tout","nom":"Toutes les niches","apps":1156,"vpv":7400,"liste":[{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":155,"fr":0,"videos":955,"note":"4,7","prix":{"min":"8,99","max":"54,99"},"cover":"/media/plan/v-7704339168003984646.jpg","vues":"16,4 M","compte":"im_ana_.f","formats":3,"reseau":6,"en":{"quoi":"AI Study & Homework","note":"4.7","prix":{"min":"9.99","max":"49.99"},"us":21}},{"nom":"LingoTok","logo":"/media/simulateur/lingotok.jpg","quoi":"Prof de langue IA","comptes":44,"fr":0,"videos":61,"note":"4,1","prix":{"min":"7,99","max":"229,99"},"cover":"/media/plan/v-7702136917155908895.jpg","vues":"3,2 M","compte":"sky.learning.kore5","formats":3,"reseau":6,"en":{"quoi":"AI Language Tutor","note":"4.5","prix":{"min":"6.99","max":"199.99"},"us":43}},{"nom":"Lingopanda","logo":"/media/simulateur/lingopanda.jpg","quoi":"Parler anglais","comptes":71,"fr":0,"videos":390,"note":"4,7","prix":{"min":"5,99","max":"69,99"},"cover":"/media/plan/v-7708913116637515029.jpg","vues":"2,6 M","compte":"english.with.sevda","formats":3,"reseau":6,"en":{"quoi":"Speak English","note":"4.8","prix":{"min":"6.99","max":"99.99"},"us":13}}]},"releveUS":"01/12/2026"};
    const NN = " ", NB = " ";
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
    // Une vidéo sans visage se fait en 10 min : 3 en 30 min, 6 en 1 h (la promesse du paywall D).
    const TIMES = [{ v: 30, l: $T("30 min", "30 min"), vids: 3 }, { v: 60, l: $T("1 h", "1 hr"), vids: 6 }, { v: 120, l: $T("2 h", "2 hrs"), vids: 12 }, { v: 180, l: $T("3 h et +", "3+ hrs"), vids: 18 }];
    const M = "/media/plan/v-";
    const VISAGES = [
      { id: "face", l: $T("Oui, face caméra", "Yes, on camera"), short: $T("Face caméra", "On camera"), icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
        r: $T("Face caméra, c'est ce qui crée le plus de lien. Voici des accroches parlées qui tournent en ce moment.", "Being on camera builds the strongest connection. Here are talking-head hooks that are working right now."),
        covers: [{ src: M + "7707745824872156448.jpg", v: NUM("1" + NN + "M"), app: "SideShift" }, { src: M + "7708363079444155681.jpg", v: NUM("96,6" + NN + "k"), app: "Solaia" }, { src: M + "7710994709463715105.jpg", v: NUM("109" + NN + "k"), app: "Diane AI" }] },
      { id: "sans", l: $T("Sans montrer mon visage", "Without showing my face"), short: $T("Sans visage", "Faceless"), icon: "M4 5h16v14H4zM8 10h8M8 14h5",
        r: $T("Aucun visage dans ces 3 vidéos, et plus de 800 000 vues à elles trois.", "No face in these 3 videos, and over 800K views between them."),
        covers: [{ src: M + "7710020762337365268.jpg", v: NUM("492" + NN + "k"), app: "Liggo" }, { src: M + "7710313265775054112.jpg", v: NUM("258" + NN + "k"), app: "Amorly" }, { src: M + "7708731515743604001.jpg", v: NUM("71,8" + NN + "k"), app: "Diane AI" }] },
      { id: "crea", l: $T("Je préfère payer des créateurs", "I’d rather pay creators"), short: $T("Avec des créateurs", "With creators"), icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c1-3 3.3-4.5 6-4.5s5 1.5 6 4.5M16 11a3 3 0 1 0 0-6M18 15.5c1.5.6 2.5 2 3 4.5",
        r: $T("Ton plan comptera des créateurs payés à la vidéo, autour de 5 € chacune. Voici ce qu'ils tournent pour ces apps.", "Your plan will include creators paid per video, around $5 each. Here’s what they film for these apps."),
        covers: [{ src: M + "7709915874399964448.jpg", v: NUM("1,7" + NN + "M"), app: "Solaia" }, { src: M + "7710412757409041694.jpg", v: NUM("289" + NN + "k"), app: "Musa" }, { src: M + "7711038070874819872.jpg", v: NUM("270" + NN + "k"), app: "Finzee" }] }
    ];
    const BLOCAGES = [
      { id: "idee", l: $T("Je n'ai pas trouvé d'idée", "I haven’t found an idea"), r: $T("C'est la première chose que le Radar te donne : une app qui marche déjà dans ta niche.", "That’s the first thing the Radar gives you: an app that’s already working in your niche.") },
      { id: "poster", l: $T("Je ne sais pas quoi poster", "I don’t know what to post"), r: $T("Tu n'as rien à inventer : les formats qui font déjà des vues, à refaire tels quels.", "No need to invent anything: the formats already getting views, ready to remake as is.") },
      { id: "vues", l: $T("Mes vidéos ne font pas de vues", "My videos don’t get views"), r: $T("Souvent, ce n'est pas toi, c'est le format. On part de ceux qui font déjà des vues.", "Often it’s not you, it’s the format. We start with the ones already getting views.") },
      { id: "lache", l: $T("J'abandonne vite", "I give up too fast"), r: $T("Un plan court, une vidéo à la fois : tu sais toujours quoi poster demain.", "A short plan, one video at a time: you always know what to post tomorrow.") }
    ];
    const POPS = [
      { at: 70, key: "marche", q: $T("Tu vises la France ou partout ?", "Are you targeting the US or everywhere?"), t: $T("Kopycat suit les comptes de 169 marchés.", "Kopycat tracks accounts in 169 markets."), no: $T("Partout", "Everywhere"), yes: $T("La France", "The US") }
    ];
    const ORDER = ["accueil", "objectif", "niche", "temps", "visage", "blocage", "calcul", "inscription", "app", "engagement", "paywall"];
    // L'accueil (maquette BD-01) : trois vidéos qui ont fait des vues, sans visage (celle du milieu en dernier, au-dessus).
    const HERO = [
      { cls: "pd-hc pd-hl", src: M + "7709845897533754632.jpg", v: NUM("1,1" + NN + "M"), app: "PolyBuzz" },
      { cls: "pd-hc pd-hr", src: "/media/plan/pw-rizz-app-v.jpg", v: NUM("899" + NN + "k"), app: "Rizz App" },
      { cls: "pd-hc pd-hm", src: "/media/plan/pw-wing-ai-v.jpg", v: NUM("4" + NN + "M"), app: "Wing AI" }
    ];
    const QUESTIONS = { niche: 1, temps: 1, visage: 1, blocage: 1 };
    // La niche choisie (« tout » : toutes les niches).
    const niche = (id) => (id === "tout" ? DATA.tout : DATA.niches.find((n) => n.id === id) || DATA.niches[0]);
    // Les apps à copier de chaque niche, les mêmes que sur téléphone (PlanMobile, paywall D du 07/12/2026) :
    // leurs vues des 30 derniers jours (relevé du Radar du 07/12/2026, en millions), l'argent estimé (vues × 2,50 à
    // 3,50 € pour 1 000 vues, en milliers ; fixé à la main pour Knowunity, Diane AI, SideShift, Wyndy, Scroll The Bible
    // et Creed), les comptes qui les poussent, les vues de la vidéo montrée et ce que fait l'app. En France, Deengo
    // d'abord en Social, en Foi et dans « Toutes les niches ».
    const PW_APPS = {
      wing: { nom: "Wing AI", logo: "/media/plan/pw-wing-ai.jpg", cover: "/media/plan/pw-wing-ai-v.jpg", pos: "center 30%", vues: 67, argent: [170, 240], comptes: 287, vv: NUM("4" + NN + "M"), quoi: $T("Coach de drague par IA", "AI dating coach") },
      rizz: { nom: "Rizz App", logo: "/media/plan/pw-rizz-app.jpg", cover: "/media/plan/pw-rizz-app-v.jpg", pos: "center 30%", vues: 49, argent: [120, 170], comptes: 131, vv: NUM("899" + NN + "k"), quoi: $T("Réponses de drague par IA", "AI dating replies") },
      plug: { nom: "Plug AI", logo: "/media/plan/pw-plug-ai.jpg", cover: "/media/plan/pw-plug-ai-v.jpg", pos: "center 40%", vues: 29, argent: [73, 100], comptes: 204, vv: NUM("725" + NN + "k"), quoi: $T("Assistant de messages par IA", "AI texting assistant") },
      deengo: { nom: "Deengo", logo: "/media/plan/pw-deengo.jpg", cover: "/media/plan/pw-deengo-v.jpg", pos: "center 40%", vues: 30, argent: [75, 105], comptes: 15, vv: NUM("2,2" + NN + "M"), quoi: $T("Apprendre l'islam", "Learn Islam") },
      psl: { nom: "PSL", logo: "/media/plan/pw-psl.jpg", cover: "/media/plan/pw-psl-v.jpg", pos: "center 30%", vues: 57, argent: [140, 200], comptes: 64, vv: NUM("1,1" + NN + "M"), quoi: $T("Coach looksmaxxing", "Looksmaxxing coach") },
      mise: { nom: "mise", logo: "/media/plan/pw-mise.jpg", cover: "/media/plan/pw-mise-v.jpg", pos: "center 50%", vues: 34, argent: [85, 120], comptes: 132, vv: NUM("372" + NN + "k"), quoi: $T("Planning de repas", "Meal planner") },
      exposr: { nom: "Exposr", logo: "/media/plan/pw-exposr.jpg", cover: "/media/plan/pw-exposr-v.jpg", pos: "center 45%", vues: 23, argent: [59, 82], comptes: 10, vv: NUM("6,4" + NN + "M"), quoi: $T("Scanner d'aliments", "Food scanner") },
      know: { nom: "Knowunity", logo: "/media/plan/pw-knowunity.jpg", cover: "/media/plan/pw-knowunity-v.jpg", pos: "center 40%", vues: 57, argent: [300, 500], comptes: 156, vv: NUM("12" + NN + "M"), quoi: $T("Révisions avec l'IA", "AI study help") },
      astra: { nom: "Astra AI", logo: "/media/plan/pw-astra-ai.jpg", cover: "/media/plan/pw-astra-ai-v.jpg", pos: "center 35%", vues: 44, argent: [110, 150], comptes: 290, vv: NUM("166" + NN + "k"), quoi: $T("Révisions d'examens par IA", "AI exam revision") },
      diane: { nom: "Diane AI", logo: "/media/plan/pw-diane-ai.jpg", cover: "/media/plan/pw-diane-ai-v.jpg", pos: "center 35%", vues: 5.5, argent: [60], comptes: 62, vv: NUM("75,7" + NN + "k"), quoi: $T("Fiches de révision par IA", "AI flashcards") },
      hello: { nom: "HelloTalk", logo: "/media/plan/pw-hellotalk.jpg", cover: "/media/plan/pw-hellotalk-v.jpg", pos: "center 30%", vues: 51, argent: [130, 180], comptes: 162, vv: NUM("1,9" + NN + "M"), quoi: $T("Apprendre une langue", "Learn a language") },
      pingo: { nom: "Pingo AI", logo: "/media/plan/pw-pingo-ai.jpg", cover: "/media/plan/pw-pingo-ai-v.jpg", pos: "center 40%", vues: 33, argent: [83, 120], comptes: 147, vv: NUM("500" + NN + "k"), quoi: $T("Parler une langue avec l'IA", "Speak a language with AI") },
      prak: { nom: "Praktika", logo: "/media/plan/pw-praktika.jpg", cover: "/media/plan/pw-praktika-v.jpg", pos: "center 78%", vues: 29, argent: [73, 100], comptes: 134, vv: NUM("3,5" + NN + "M"), quoi: $T("Parler anglais avec l'IA", "Speak English with AI") },
      side: { nom: "SideShift", logo: "/media/plan/pw-sideshift.jpg", cover: "/media/plan/pw-sideshift-v.jpg", pos: "center 45%", vues: 28, argent: [100, 500], comptes: 181, vv: NUM("6,1" + NN + "M"), quoi: $T("Gagner de l'argent", "Earn money") },
      wyndy: { nom: "Wyndy", logo: "/media/plan/pw-wyndy.jpg", cover: "/media/plan/pw-wyndy-v.jpg", pos: "center 40%", vues: 15, argent: [150, 155], comptes: 75, vv: NUM("479" + NN + "k"), quoi: $T("Baby-sitting de confiance", "Trusted babysitting") },
      higgs: { nom: "Higgsfield", logo: "/media/plan/pw-higgsfield.jpg", cover: "/media/plan/pw-higgsfield-v.jpg", pos: "center 40%", vues: 222, argent: [550, 780], comptes: 238, vv: NUM("13,1" + NN + "M"), quoi: $T("Vidéos par IA", "AI video generation") },
      pixverse: { nom: "PixVerse", logo: "/media/plan/pw-pixverse.jpg", cover: "/media/plan/pw-pixverse-v.jpg", pos: "center 30%", vues: 105, argent: [260, 370], comptes: 88, vv: NUM("5,3" + NN + "M"), quoi: $T("Vidéos par IA en un clic", "One-tap AI videos") },
      kapi: { nom: "Kapi Cam", logo: "/media/plan/pw-kapi-cam.jpg", cover: "/media/plan/pw-kapi-cam-v.jpg", pos: "center 45%", vues: 22, argent: [54, 76], comptes: 18, vv: NUM("2,6" + NN + "M"), quoi: $T("Appareil photo rétro", "Retro camera") },
      scroll: { nom: "Scroll The Bible", logo: "/media/plan/pw-scroll-the-bible.jpg", cover: "/media/plan/pw-scroll-the-bible-v.jpg", pos: "center 40%", vues: 8.1, argent: [500, 700], comptes: 31, vv: NUM("824" + NN + "k"), quoi: $T("La Bible à faire défiler", "Scroll the Bible") },
      creed: { nom: "Creed", logo: "/media/plan/pw-creed.jpg", cover: "/media/plan/pw-creed-v.jpg", pos: "center 40%", vues: 11, argent: [75, 100], comptes: 26, vv: NUM("1,1" + NN + "M"), quoi: $T("Un ami IA inspiré de la Bible", "Bible-based AI friend") }
    };
    const PW_NICHES = {
      sante: ["psl", "mise", "exposr"], social: ["wing", "rizz", "plug"], etudes: ["know", "astra", "diane"], langues: ["hello", "pingo", "prak"],
      side: ["side", "wyndy"], creation: ["higgs", "pixverse", "kapi"], foi: ["scroll", "deengo", "creed"], tout: ["wing", "know", "hello"]
    };
    // Des apps qu'on ne montre pas (pas simples à refaire) : hors des logos et de « La plus copiée », même en tête du relevé.
    const HIDDEN = new Set(["Wattpad", "Projeto Grau"]);
    // Les logos d'une niche : ses apps à copier (PW_NICHES), celles de la grille après l'inscription.
    const logosOf = (id) => (PW_NICHES[id] || PW_NICHES.tout).map((k) => PW_APPS[k].logo);
    const PW_FRANCE = { social: ["deengo", "wing", "rizz"], foi: ["deengo", "scroll", "creed"], tout: ["deengo", "wing", "rizz"] };
    // Le titre du paywall, selon ce qui a bloqué jusqu'ici.
    const PW_TITRES = { idee: $T("Ton idée, prête à lancer.", "Your idea, ready to launch."), poster: $T("Tes vidéos, déjà écrites.", "Your videos, already written."), vues: $T("Copie ce qui fait des vues.", "Copy what gets views."), lache: $T("Tes 30 jours, déjà écrits.", "Your 30 days, already written.") };
    return { DATA, NN, NB, grp, fr, big, parseV, sp, AMOUNTS, TIMES, VISAGES, BLOCAGES, POPS, ORDER, QUESTIONS, HERO, niche, tr, trd, LANG, NUM, PW_APPS, PW_NICHES, PW_FRANCE, PW_TITRES, HIDDEN, logosOf };
  })();

  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") par la phrase dans la langue de la page.
  tr = $tr;
  lang = $lang(); // la langue de la page (src/i18n.js)

  constructor(p) {
    super(p);
    const K = this.constructor.K;
    const s = p.saved && typeof p.saved === "object" ? p.saved : null;
    // Une progression reprise sur la signature déjà signée passe au paywall (go() fait de même) : sinon l'écran restait
    // sur « Signé. On prépare ton plan. » sans suite (08/12/2026). Le canevas (p.ecran) garde son état « signé ».
    const repris = s && K.ORDER.indexOf(s.step) >= 0 ? (s.step === "engagement" && s.signed ? "paywall" : s.step) : "accueil";
    const ecran = K.ORDER.indexOf(p.ecran) >= 0 ? p.ecran : repris;
    const etat = p.etat || "question";
    const answered = s && s.answered ? Object.assign({}, s.answered) : {};
    if (etat === "reponse") answered[ecran] = true;
    const amt = K.AMOUNTS.indexOf(Number(p.montant) || 0);
    this.state = {
      step: ecran === "calcul" && s ? "calcul" : ecran, answered, picked: null,
      amountIdx: s && s.amountIdx >= 0 && s.amountIdx <= 10 ? s.amountIdx : amt >= 0 ? amt : 4,
      niche: s && s.niche ? s.niche : "sante", time: s && s.time ? s.time : 120, visage: s && s.visage ? s.visage : "sans",
      blocage: s && s.blocage ? s.blocage : "poster", marche: s && s.marche ? s.marche : this.lang === "en" ? "us" : "fr",
      pct: etat === "popup" || etat === "popup2" ? 70 : etat === "encours" ? 52 : 0, popup: etat === "popup" || etat === "popup2" ? 1 : 0,
      popDone: {},
      hold: etat === "appui" ? 62 : etat === "signe" ? 100 : 0, holding: false, signed: etat === "signe" || !!(s && s.signed),
      plan: etat === "annuel" ? "annuel" : "mensuel", busy: false, error: "",
      // Paywall : la fenêtre ouverte depuis la frise (site, plan, garantie), ou rien ; l'app montrée en grand (son onglet).
      sheet: ["site", "plan", "garantie"].indexOf(etat) >= 0 ? etat : "", pwTab: Math.max(0, Number(p.onglet) || 0),
      // Inscription par code : l'adresse à qui le code est parti (gardée : on revient de sa boîte mail), le code tapé.
      codeTo: etat === "code" ? "toi@exemple.fr" : s && typeof s.codeTo === "string" ? s.codeTo : "", code: "", mail: "", resent: false,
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
      // L'inscription une fois connecté, la signature une fois signée : on passe à l'écran d'après.
      const step = to === "inscription" && this.props.authed ? "app" : to === "engagement" && this.state.signed ? "paywall" : to;
      this.setState({ step, calme: false, picked: null, popup: 0, pct: step === "calcul" ? 0 : this.state.pct, hold: step === "engagement" && this.state.signed ? 100 : 0, holding: false, error: "", busy: false, code: "", resent: false, codeTo: step === "inscription" ? this.state.codeTo : "" }, () => { if (step === "calcul") this.runCalc(); });
    };
    this.next = () => { const i = K.ORDER.indexOf(this.state.step); if (i < K.ORDER.length - 1) this.go(K.ORDER[i + 1]); };
    this.back = () => {
      const st = this.state;
      if (st.step === "inscription" && st.codeTo) { this.editMail(); return; }
      if (K.QUESTIONS[st.step] && st.answered[st.step]) { const a = Object.assign({}, st.answered); delete a[st.step]; this.setState({ answered: a }); return; }
      let j = K.ORDER.indexOf(st.step) - 1;
      while (j >= 0 && (K.ORDER[j] === "calcul" || (K.ORDER[j] === "inscription" && this.props.authed) || (K.ORDER[j] === "engagement" && st.signed))) j -= 1;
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
      const patch = { popup: 0, popDone: d, marche: yes ? (this.lang === "en" ? "us" : "fr") : "tout" };
      this.track("onboarding_reponse", { question: pop.key, reponse: patch.marche });
      this.auto = true; this.setState(patch, () => this.runCalc());
    };
    this.popYes = () => this.popAnswer(true);
    this.popNo = () => this.popAnswer(false);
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
    // Paywall : chaque étape de la frise ouvre sa fenêtre (mesurée : on saura laquelle rassure), chaque onglet son app.
    this.openSheet = (k) => { this.track("paywall_fiche", { fiche: k }); this.setState({ sheet: k }); };
    this.openSite = () => this.openSheet("site");
    this.openPlan = () => this.openSheet("plan");
    this.openGarantie = () => this.openSheet("garantie");
    this.closeSheet = () => this.setState({ sheet: "" });
    this.sheetKey = (e) => { if (e.key === "Escape") { e.preventDefault(); this.fermerFiche(); } };
    this.pickAnnuel = () => this.setState({ plan: "annuel" });
    this.pickMensuel = () => this.setState({ plan: "mensuel" });
    this.pay = () => {
      // « paiement_commence » part de la page hôte (src/main-plan.js), qui ouvre la feuille de paiement par-dessus.
      if (this.props.onPay) this.props.onPay(this.state.plan);
    };
    this.laterFn = () => { if (this.props.onLater) this.props.onLater(); else this.go("accueil"); };
    // Inscription par code (07/12) : l'adresse d'abord, le code part par e-mail ; les 6 chiffres tapés, le compte est créé
    // (ou retrouvé) et connecté : `authed` passe à vrai et componentDidUpdate mène aux apps. Sans le site (canevas), on
    // montre l'étape suivante.
    this.submit = (e) => {
      e.preventDefault();
      const email = String(new FormData(e.currentTarget).get("email") || "").trim();
      const auth = this.props.auth;
      if (!auth) { this.setState({ codeTo: email || "toi@exemple.fr", mail: email, error: "" }); return; }
      this.setState({ busy: true, error: "", mail: email });
      auth.codeRequest(email).then((failed) => {
        if (failed) this.setState({ busy: false, error: failed.message });
        else this.setState({ busy: false, codeTo: email.toLowerCase(), code: "", resent: false });
      });
    };
    this.verify = (code) => {
      const auth = this.props.auth;
      if (!auth) { this.next(); return; }
      this.setState({ busy: true, error: "" });
      auth.codeVerify(this.state.codeTo, code).then((failed) => {
        if (failed) this.setState({ busy: false, error: failed.message, code: "" }, this.focusCode);
      });
    };
    this.onCode = (e) => {
      const code = String(e.currentTarget.value || "").replace(/\D/g, "").slice(0, 6);
      this.setState({ code, error: code ? "" : this.state.error });
      if (code.length === 6 && !this.state.busy) this.verify(code);
    };
    this.onMail = (e) => this.setState({ mail: e.currentTarget.value });
    this.editMail = () => this.setState({ codeTo: "", code: "", error: "", resent: false });
    this.resend = () => {
      const auth = this.props.auth;
      if (!auth) { this.setState({ resent: true }); return; }
      this.setState({ busy: true, error: "" });
      auth.codeRequest(this.state.codeTo).then((failed) => {
        this.setState(failed ? { busy: false, error: failed.message } : { busy: false, resent: true, code: "" }, this.focusCode);
      });
    };
    this.focusCode = () => { if (typeof document !== "undefined") { const el = document.querySelector(".pd-otpi"); if (el) el.focus(); } };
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
        if (pct >= 100) { clearInterval(id); this.later(() => this.go("inscription"), 500); }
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
    // Le geste retour (08/12/2026) : chaque écran a son entrée dans l'historique du navigateur, que tient le pilote
    // `nav` (src/plan-retour.js, passé par src/main-plan.js). La clé d'un écran : l'étape, « :r » pour une question
    // répondue, « :code » pour l'inscription au code, « #fiche » pour une fiche ouverte du paywall. La flèche, la croix
    // d'une fiche et « Modifier » reculent par l'historique, comme le geste ; sans `nav` (canevas) ou sur l'écran
    // d'arrivée, directement.
    this.cle = () => {
      const st = this.state;
      return st.step + (K.QUESTIONS[st.step] && st.answered[st.step] ? ":r" : "") + (st.step === "inscription" && st.codeTo ? ":code" : "") + (st.step === "paywall" && st.sheet ? "#" + st.sheet : "");
    };
    this.sansPile = false; // vrai : le prochain écran remplace l'entrée courante au lieu d'en ajouter une
    this.recule = (seul) => { if (this.props.nav && this.props.nav.retour()) return; this.sansPile = true; seul(); };
    this.retour = () => this.recule(this.back);
    this.fermerFiche = () => this.recule(this.closeSheet);
    this.modifierMail = () => this.recule(this.editMail);
    // Les écrans que la flèche saute : le calcul en arrière (il se rejoue en avançant), l'inscription une fois connecté,
    // la signature une fois signée.
    this.passe = (cle, sens) => { const step = String(cle).split(/[:#]/)[0]; return (step === "calcul" && sens < 0) || (step === "inscription" && !!this.props.authed) || (step === "engagement" && !!this.state.signed); };
    // Remet l'écran d'une entrée d'historique : les réponses d'après sont rendues (comme la flèche les rend une à une).
    this.montrer = (cle) => {
      const m = /^([a-z]+)(:r)?(:code)?(?:#([a-z]+))?$/.exec(String(cle || ""));
      const i = m ? K.ORDER.indexOf(m[1]) : -1;
      if (i < 0 || cle === this.cle()) return;
      const st = this.state, step = m[1], answered = {};
      Object.keys(st.answered).forEach((k) => { if (K.ORDER.indexOf(k) >= 0 && K.ORDER.indexOf(k) < i) answered[k] = true; });
      if (m[2] && K.QUESTIONS[step]) answered[step] = true;
      const codeTo = step === "inscription" && m[3] && !this.props.authed ? st.codeTo || st.mail.trim().toLowerCase() : "";
      const sheet = step === "paywall" && ["site", "plan", "garantie"].indexOf(m[4]) >= 0 ? m[4] : "";
      this.sansPile = true;
      if (step !== st.step) this.go(step); else this.clear();
      const patch = { answered, sheet, codeTo, picked: null };
      if (codeTo !== st.codeTo) Object.assign(patch, { code: "", error: "", resent: false });
      this.setState(patch);
    };
  }
  componentDidMount() {
    if (this.state.step === "calcul" && this.auto) this.runCalc();
    if (this.state.step === "inscription" && this.props.authed) this.go("app");
    else if (this.props.track) this.seen(this.state.step);
    if (this.props.nav) this.props.nav.monter(this);
  }
  componentDidUpdate(prevProps, prevState) {
    const st = this.state;
    if (st.step === "inscription" && this.props.authed && !prevProps.authed) this.go("app");
    if (st.step !== prevState.step) this.seen(st.step);
    if (st.codeTo && !prevState.codeTo) this.focusCode();
    if (st.sheet && !prevState.sheet && typeof document !== "undefined") { const el = document.querySelector(".pd-pwm"); if (el) el.focus(); }
    if (this.props.save) {
      const keep = { step: st.step, answered: st.answered, amountIdx: st.amountIdx, niche: st.niche, time: st.time, visage: st.visage, blocage: st.blocage, marche: st.marche, signed: st.signed, codeTo: st.codeTo };
      const was = { step: prevState.step, answered: prevState.answered, amountIdx: prevState.amountIdx, niche: prevState.niche, time: prevState.time, visage: prevState.visage, blocage: prevState.blocage, marche: prevState.marche, signed: prevState.signed, codeTo: prevState.codeTo };
      if (JSON.stringify(keep) !== JSON.stringify(was)) this.props.save(keep);
    }
    // L'historique suit l'écran : un appui ajoute une entrée ; quitter le calcul, ou l'inscription une fois connecté,
    // remplace la sienne (la flèche les saute) ; un écran remis par l'historique ou reculé seul aussi.
    if (this.props.nav) {
      const remplace = this.sansPile || (prevState.step === "calcul" && st.step !== "calcul") || (prevState.step === "inscription" && st.step !== "inscription" && !!this.props.authed);
      this.sansPile = false;
      this.props.nav.ecran(this.cle(), remplace);
    }
  }
  componentWillUnmount() { this.clear(); if (this.props.nav) this.props.nav.demonter(this); }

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
    const vidTxt = vidMin === vidMax ? String(vidMin) : $T("{a} à {b}", "{a} to {b}", { a: vidMin, b: vidMax });
    const timeD = K.TIMES.find((t) => t.v === st.time) || K.TIMES[2];
    const cap = timeD.vids;
    const tier = amount <= 1500 ? { badge: $T("RÉALISTE", "REALISTIC"), text: $T("Un compte bien tenu, une app qui marche déjà : c'est un bon premier objectif.", "One well-run account and an app that’s already working: a solid first goal.") }
      : amount <= 5000 ? { badge: $T("ACCESSIBLE", "DOABLE"), text: $T("Deux ou trois comptes qui copient une app qui marche déjà dans ta niche.", "Two or three accounts copying an app that’s already working in your niche.") }
      : amount <= 15000 ? { badge: $T("AMBITIEUX", "AMBITIOUS"), text: $T("Plusieurs comptes et des créateurs dès le premier mois.", "Several accounts and creators from the first month.") }
      : { badge: $T("TRÈS AMBITIEUX", "VERY AMBITIOUS"), text: $T("Une équipe de comptes. Vise une première marche, puis monte.", "A team of accounts. Hit a first milestone, then scale up.") };
    const answered = !!st.answered[st.step];
    const isQ = !!K.QUESTIONS[st.step];
    const optCls = (base, sel) => base + (sel ? " is-sel" : "") + " pd-in";
    const niches = K.DATA.niches.map((n, i) => ({ id: n.id, nom: K.trd(n.nom), apps: n.apps, aria: $T("{n}, {a} apps suivies", "{n}, {a} apps tracked", { n: K.trd(n.nom), a: n.apps }), logos: K.logosOf(n.id), i: i + 1, sel: st.niche === n.id && answered, cls: optCls("pd-tile", st.picked === n.id), pick: () => this.answer("niche", n.id) }));
    const times = K.TIMES.map((t, i) => ({ l: t.l, aria: t.l.replace(/ /g, " ") + ", " + vpd(t.vids), i: i + 1, sel: st.time === t.v, cls: optCls("pd-tcard", st.picked === t.v), sub: vpd(t.vids), bars: [1, 2, 3, 4].map((b) => "pd-bar" + (b <= i + 1 ? " on" : "")), pick: () => this.answer("time", t.v) }));
    const visages = K.VISAGES.map((o, i) => ({ l: o.l, icon: o.icon, i: i + 1, sel: st.visage === o.id && answered, cls: optCls("pd-opt", st.picked === o.id), pick: () => this.answer("visage", o.id) }));
    const blocages = K.BLOCAGES.map((o, i) => ({ l: o.l, i: i + 1, sel: st.blocage === o.id, cls: optCls("pd-opt", st.picked === o.id), pick: () => this.answer("blocage", o.id) }));
    const visageD = K.VISAGES.find((o) => o.id === st.visage) || K.VISAGES[1];
    const blocD = K.BLOCAGES.find((o) => o.id === st.blocage) || K.BLOCAGES[1];
    const timeReact = cap >= vidMin
      ? $T("{v}, à 10 minutes chacune. Pour {m} €, il en faut {r} : ça passe.", "{v}, at 10 minutes each. For ${m}, you need {r}: that works.", { v: vpd(timeD.vids), m: K.grp(amount), r: vidTxt })
      : $T("{v}, à 10 minutes chacune. Pour {m} €, il en faut {r} : on comblera avec des créateurs.", "{v}, at 10 minutes each. For ${m}, you need {r}: creators will fill the gap.", { v: vpd(timeD.vids), m: K.grp(amount), r: vidTxt });
    const top = N.liste.filter((a) => !K.HIDDEN.has(a.nom)).sort((a, b) => b.videos - a.videos)[0];
    const nicheD = { nom: N.id === "tout" ? $T("Toutes les niches", "All niches") : K.trd(N.nom), apps: N.apps, logos: K.logosOf(N.id), top: { nom: top.nom, logo: top.logo, vid: K.grp(top.videos) } };
    const pctC = Math.min(100, st.pct);
    // Le calcul (maquette BD-06) : trois lignes cochées à mesure, le marché demandé à 70 %.
    const checks = [
      { t: N.id === "tout" ? $T("Les apps de toutes les niches passées au crible", "Apps in every niche, screened") : $T("Les apps de ta niche passées au crible", "Apps in your niche, screened"), at: 25 },
      { t: $T("Les formats qui font des vues", "The formats that get views"), at: 55 },
      { t: $T("Les comptes qui marchent sur ton marché", "Finding the accounts winning in your market"), at: 95 }
    ].map((c, i, arr) => ({ t: c.t, cls: "pd-ck" + (pctC >= c.at ? " done" : (i === 0 || pctC >= arr[i - 1].at) ? " run" : "") }));
    const pop = st.popup ? K.POPS[st.popup - 1] : K.POPS[0];
    // Les apps à copier : celles de la niche choisie (en France, Deengo d'abord en Social, en Foi et partout).
    const enFrance = st.marche === "fr";
    const pwKeys = (enFrance && K.PW_FRANCE[N.id]) || K.PW_NICHES[N.id] || K.PW_NICHES.tout;
    const tab = Math.min(st.pwTab, pwKeys.length - 1);
    const pwApps = pwKeys.map((k, i) => {
      const a = K.PW_APPS[k], v = String(a.vues), lo = a.argent[0], hi = a.argent[1];
      const vues = en ? v + "M" : v.replace(".", ",") + K.NB + "M";
      return {
        nom: a.nom, logo: a.logo, cover: a.cover, pos: a.pos, alt: $T("Vidéo de {a}", "{a} video", { a: a.nom }), quoi: a.quoi, vv: a.vv, comptes: K.grp(a.comptes),
        vues, vuesL: $T("{v} de vues", "{v} views", { v: vues }),
        argent: en ? (hi ? "$" + lo + "K–$" + hi + "K" : "$" + lo + "K") : (hi ? lo + " à " + hi : lo) + K.NB + "k€",
        sel: i === tab, cls: "pd-pwtab" + (i === tab ? " is-sel" : ""), pick: () => this.setState({ pwTab: i })
      };
    });
    // Blocage « pas d'idée » (maquette BD-05) : le nombre d'apps, et celles de la niche.
    const ideeOn = st.blocage === "idee";
    const nicheApps = (K.PW_NICHES[N.id] || K.PW_NICHES.tout).map((k) => K.PW_APPS[k]);
    const blocR = !ideeOn ? blocD.r : N.id === "tout" ? $T("Des idées, il y en a plus de 1 100 dans Kopycat.", "Ideas? Kopycat has over 1,100.")
      : $T("Des idées, il y en a plus de 1 100 dans Kopycat, dont {n} en {x}.", "Ideas? Kopycat has over 1,100, including {n} in {x}.", { n: K.grp(N.apps), x: K.trd(N.nom) });
    const idee = { on: ideeOn, logos: nicheApps.map((a) => a.logo), noms: nicheApps.map((a) => a.nom).join(", ") + "…" };
    // L'inscription (maquette BD-07) : la première app de la niche (en France, celle que des comptes français poussent).
    const top1 = K.PW_APPS[pwKeys[0]];
    const ins = {
      titre: $T("Ton idée d'app fait déjà {v} millions de vues par mois.", "Your app idea already gets {v} million views a month.", { v: en ? String(top1.vues) : String(top1.vues).replace(".", ",") }),
      sub: $T("{n} comptes la poussent. Crée ton compte pour voir laquelle.", "{n} accounts are pushing it. Create your account to see which one.", { n: K.grp(top1.comptes) })
    };
    // Le code (maquette BD-07b) : six cases, la prochaine à remplir montre le curseur.
    const otp = Array.from({ length: 6 }, (_, i) => ({ c: st.code[i] || "", cls: "pd-otpc" + (st.code[i] ? " is-full" : i === st.code.length ? " is-next" : "") }));
    // La grille (maquette BD-08) : leurs vues par mois additionnées, puis les autres apps de la niche.
    const vuesTot = Math.round(pwKeys.reduce((t, k) => t + K.PW_APPS[k].vues, 0));
    const reste = Math.max(0, N.apps - pwKeys.length);
    const more = { n: (en ? "+" : "+ ") + K.grp(reste), tot: N.id !== "tout",
      l: N.id === "tout" ? $T("autres apps dans Kopycat", "more apps in Kopycat") : $T("autres apps en {x}", "more apps in {x}", { x: K.trd(N.nom) }) };
    // Paywall D (maquettes PaywallDD) : l'app de l'onglet choisi en grand, ses vues par mois et l'argent estimé.
    // La frise. Une vidéo sans visage se fait en 10 min (6 en 1 h) ; face caméra, en 20 min (3 en 1 h).
    const face = st.visage === "face", parCrea = st.visage === "crea";
    const pwCap = face ? 3 : 6;
    const e1 = enFrance
      ? [$T("Tu montes ton site, à ton nom", "You build your site, under your name"), $T("Avec le pas à pas, Stripe encaisse pour toi.", "With the step-by-step guide, Stripe collects for you."), $T("Tu le montes avec Claude, une IA comme ChatGPT, en suivant le pas à pas : à ton nom, avec tes couleurs.", "You build it with Claude, an AI like ChatGPT, following the guide: under your name, in your colors.")]
      : [$T("Tu copies son site, à ton nom", "You copy their site, under your name"), $T("Notre prompt le refait, Stripe encaisse pour toi.", "Our prompt rebuilds it, Stripe collects for you."), $T("Tu colles notre prompt dans Claude, une IA comme ChatGPT : même mise en page, à ton nom, avec tes couleurs.", "You paste our prompt into Claude, an AI like ChatGPT: same layout, under your name, in your colors.")];
    const e2 = face ? [$T("Tu postes 3 vidéos, face caméra", "You post 3 videos, on camera"), $T("20 min chacune, soit 1 h par jour.", "20 min each, so 1 hour a day."), $T("20 min chacune, sur 1 compte.", "20 min each, on 1 account.")]
      : parCrea ? [$T("Des créateurs filment, tu postes", "Creators film, you post"), $T("Payés à la vidéo, 1 h par jour pour toi.", "Paid per video, 1 hour a day for you."), $T("Tournées par des créateurs, sur 2 comptes.", "Filmed by creators, on 2 accounts.")]
      : [$T("Tu postes 6 vidéos, sans visage", "You post 6 videos, no face"), $T("10 min chacune, soit 1 h par jour.", "10 min each, so 1 hour a day."), $T("10 min chacune, sur 2 comptes.", "10 min each, on 2 accounts.")];
    // La fenêtre « Ton plan » : l'objectif donné à la question 1, avec le même calcul que l'écran du temps. Ce qui dépasse
    // l'heure se comble avec des créateurs payés (2 vidéos chacun par jour).
    const pwM = K.grp(amount);
    const cMin = Math.ceil((vidMin - pwCap) / 2), cMax = Math.ceil((vidMax - pwCap) / 2);
    const vTxt = vidMin === vidMax ? $T("{n} vidéos", "{n} videos", { n: vidMin }) : $T("{a} à {b} vidéos", "{a} to {b} videos", { a: vidMin, b: vidMax });
    const cTxt = cMax <= 1 ? $T("1 créateur payé", "1 paid creator") : cMin === cMax ? $T("{n} créateurs payés", "{n} paid creators", { n: cMin }) : $T("{a} à {b} créateurs payés", "{a} to {b} paid creators", { a: cMin, b: cMax });
    const pwObj = vidMin <= pwCap ? $T("Pour viser {m} € par mois, ça tient dans ton heure.", "To aim for ${m} a month, it fits in your hour.", { m: pwM })
      : $T("Pour viser {m} € par mois : {v} par jour, avec {c}.", "To aim for ${m} a month: {v} a day, with {c}.", { m: pwM, v: vTxt, c: cTxt });
    const pw = {
      titre: K.PW_TITRES[st.blocage] || K.PW_TITRES.idee, apps: pwApps, cur: pwApps[tab], n: pwApps.length,
      e1: e1[0], e1s: e1[1], siteP: e1[2], e2: e2[0], e2s: e2[1], cap: pwCap, capS: e2[2], obj: pwObj,
      // Poster aux États-Unis depuis la France : seulement pour qui vise « Partout » sur le site français.
      us: !en && st.marche === "tout",
      open: !!st.sheet, isSite: st.sheet === "site", isPlan: st.sheet === "plan", isGar: st.sheet === "garantie",
      sheetLbl: st.sheet === "site" ? $T("Ton site", "Your site") : st.sheet === "plan" ? $T("Ton plan", "Your plan") : $T("La garantie", "The guarantee")
    };
    const planA = { sel: st.plan === "annuel", cls: "pd-pwplan" + (st.plan === "annuel" ? " is-sel" : "") };
    const planM = { sel: st.plan === "mensuel", cls: "pd-pwplan" + (st.plan === "mensuel" ? " is-sel" : "") };
    // Le Black Friday (−50 % sur l'annuel) a pris fin le 1er décembre 2026 à minuit, heure de Paris : la même date que le
    // paiement (convex/whop.ts, BF_END) et que les Formules de l'app. Après, l'annuel au prix facturé : 12 mois au prix du mensuel.
    // Le test de prix (06/12/2026, src/ab.js) : « 19 » montre le mensuel à 19,99 € et l’annuel à 239,88 € ; sans prop (la
    // maquette), les prix d’avant. (Le paywall n’est pas dans le pré-rendu.)
    const prixP = this.props || {};
    const p19 = prixP.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    // L’annuel à −40 % (décision du fondateur, 07/12/2026 ; convex/whop.ts, ANNUEL_MOINS40_DEPUIS, même date) : 17,99 € par
    // mois, soit 215,88 € par an (11,99 € et 143,88 € au bras « 19 »), au lieu de 12 mois au prix du mensuel.
    const m40 = Date.now() >= Date.parse('2026-12-07T00:00:00+01:00');
    const pAn = m40 ? (p19 ? $T('143,88 €', "$143.88") : $T('215,88 €', "$215.88")) : p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const pMoisAn = m40 ? (p19 ? $T('11,99 €', "$11.99") : $T('17,99 €', "$17.99")) : pMois;
    const bf = Date.now() < Date.parse("2026-12-01T00:00:00+01:00");
    const annuel = { bf, billed: bf ? $T("179,88 € par an", "$179.88 a year") : $T("{p} par an", "{p} a year", { p: pAn }), month: bf ? $T("14,99 €", "$14.99") : pMoisAn, m40: !bf && m40 };
    return {
      v: {
        pMois,
        s, pct, progW: pct + "%", hasBack: idx > 0,
        asking: isQ ? !answered : false, answered: isQ ? answered : false,
        amountIdx: st.amountIdx, amountP: (st.amountIdx / 10).toFixed(3), amountTxt: K.grp(amount), tier,
        amtCls: "pd-amt pd-pop-in" + (amount >= 10000 ? " is-long" : ""),
        vuesTxt: en ? ((/M$/.test(K.big(vMin)) && /M$/.test(K.big(vMax)) ? K.big(vMin).slice(0, -1) : K.big(vMin)) + "–" + K.big(vMax)) : K.big(vMin).replace(/ M$/, "") + " à " + K.big(vMax), vpvTxt: K.grp(N.vpv),
        niches, nicheD, times, timeD, timeReact, visages, visageD, blocages, blocD,
        hero: K.HERO.map((c) => Object.assign({ alt: $T("Vidéo de {a}", "{a} video", { a: c.app }) }, c)), blocR, idee,
        checks, calcTxt: en ? pctC + "%" : pctC + K.NN + "%", popOpen: !!st.popup, pop,
        fpCls: "pd-fp pd-in" + (st.holding ? " is-down" : "") + (st.signed ? " is-signed" : ""), holdOff: (427.3 * (1 - st.hold / 100)).toFixed(1),
        holdLbl: st.signed ? $T("Signé. On prépare ton plan.", "Signed. Getting your plan ready.") : $T("Maintiens appuyé pour signer", "Press and hold to sign"), holdCls: "pd-holdl pd-in" + (st.signed ? " is-signed" : ""),
        ins, askMail: !st.codeTo, askCode: !!st.codeTo, codeTo: st.codeTo, code: st.code, mail: st.mail, otp,
        resendLbl: st.resent ? $T("Code renvoyé", "Code sent again") : $T("Renvoyer le code", "Resend the code"),
        appsTitre: $T("Ces apps font {n} millions de vues par mois.", "These apps get {n} million views a month.", { n: K.grp(vuesTot) }), more,
        pw, planA, planM, annuel, showProg: !s.paywall,
        busy: st.busy, error: st.error, hasError: !!st.error
      },
      rootCls: (this.props.nu ? "pd pd-nu" : "pd") + (st.calme ? " pd-calme" : ""),
      next: this.next, back: this.retour, onAmount: this.onAmount, pickNicheAll: this.pickNicheAll,
      popYes: this.popYes, popNo: this.popNo, editMail: this.modifierMail, onMail: this.onMail, onCode: this.onCode, resend: this.resend,
      holdStart: this.holdStart, holdEnd: this.holdEnd, holdKey: this.holdKey, pickAnnuel: this.pickAnnuel, pickMensuel: this.pickMensuel,
      pay: this.pay, later: this.laterFn, submit: this.submit, google: this.google,
      openSite: this.openSite, openPlan: this.openPlan, openGarantie: this.openGarantie, closeSheet: this.fermerFiche, sheetKey: this.sheetKey,
      // Google : seulement s'il est branché (src/auth.js, GOOGLE_ON) ; sur le canevas, caché comme sur la maquette BD-07.
      googleOn: this.props.auth ? !!this.props.auth.googleOn : false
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
          ($v.v?.hasBack) ? [
            $h("button", { "type": "button", "class": "pd-back", "aria-label": $T("Retour", "Back"), "onClick": $v.back },
              $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("path", { "d": "M19 12H5M11 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            )
          ] : null,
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
          ),
          $h("div", { "class": "pd-sp" }),
          ($v.v?.s?.inscription) ? [
            $h("a", { "href": $p("/connexion"), "class": "pd-conn" },
              $T("Se connecter", "Log in")
            )
          ] : null,
          ($v.v?.showProg) ? [
            $h("div", { "class": "pd-prog", "role": "progressbar", "aria-label": $T("Avancement", "Progress"), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": $v.v?.pct },
              $h("div", { "class": "pd-progf", "style": `width: ${$t($v.v?.progW)}` })
            )
          ] : null,
          ($v.v?.s?.paywall) ? [
            $h("button", { "type": "button", "class": "pd-later", "onClick": $v.later },
              $T("Plus tard", "Later")
            )
          ] : null
        ),
        ($v.v?.s?.accueil) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
                $h("b", null,
                  "["
                ),
                " ", $T("PLUS DE 1 100 APPS SUIVIES", "1,100+ APPS TRACKED"), " ",
                $h("b", null,
                  "]"
                )
              ),
              $h("h1", { "class": "pd-h1 pd-hxl pd-in", "style": "--i: 1" },
                $T("Ton idée d'app, prête à lancer.", "Your app idea, ready to launch.")
              ),
              $h("p", { "class": "pd-lead pd-in", "style": "--i: 2; max-width: 600px" },
                $T("On te trouve une app que des comptes poussent déjà sur TikTok et Instagram. Tu refais sa page d'accueil sous ta marque, puis ses vidéos sans montrer ton visage, en 1 h par jour.", "We find you an app that accounts are already pushing on TikTok and Instagram. You remake its homepage under your brand, then its videos without showing your face, in 1 hour a day.")
              ),
              $h("div", { "class": "pd-foot pd-in", "style": "--i: 3; margin-top: 14px" },
                $h("span", { "class": "pd-cta" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.next },
                    $T("Trouver mon idée", "Find my idea"),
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
              $h("div", { "class": "pd-hero pd-pop-in", "style": "--i: 2" },
                ($l($v.v?.hero)).map((c) => [
                  $h("div", { "class": c?.cls },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(c?.src), "alt": c?.alt }),
                    $h("div", { "class": "pd-herov" },
                      $h("b", null,
                        $t(c?.v)
                      ),
                      $t(c?.app)
                    )
                  )
                ])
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
                $T("Tu es prêt à te montrer en vidéo ?", "Ready to show your face on video?")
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
                ),
                $h("div", { "class": "pd-foot pd-in", "style": "--i: 2; margin-top: 22px" },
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
                $h("div", { "class": "pd-react pd-in", "style": "--i: 1" },
                  $h("svg", { "class": "pd-spark", "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" })
                  ),
                  $h("p", { "class": "pd-rtxt" },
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
                )
              ] : null
            )
          )
        ] : null,
        ($v.v?.s?.blocage) ? [
          $h("section", { "class": "pd-scr" },
            $h("div", { "class": "pd-l" },
              $h("h1", { "class": "pd-h1 pd-in", "style": "--i: 0" },
                $T("Qu'est-ce qui t'a bloqué jusqu'ici ?", "What’s held you back so far?")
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
                ),
                $h("div", { "class": "pd-foot pd-in", "style": "--i: 2; margin-top: 22px" },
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
                    $t($v.v?.blocR)
                  ),
                  ($v.v?.idee?.on) ? [
                    $h("div", { "class": "pd-idee" },
                      $h("div", { "class": "pd-ideel" },
                        ($l($v.v?.idee?.logos)).map((lg) => [
                          $h("img", { "loading": "lazy", "decoding": "async", "src": $u(lg), "alt": "" })
                        ])
                      ),
                      $h("span", null,
                        $t($v.v?.idee?.noms)
                      )
                    )
                  ] : null
                )
              ] : null
            )
          )
        ] : null,
        ($v.v?.s?.calcul) ? [
          $h("section", { "class": "pd-scr pd-one" },
            $h("div", { "class": "pd-calcw" },
              $h("div", { "class": "pd-pct pd-pop-in", "style": "--i: 0" },
                $t($v.v?.calcTxt)
              ),
              $h("p", { "class": "pd-lead pd-in", "style": "--i: 1; margin-top: 18px; font-size: 21px" },
                $T("On prépare tes apps à copier.", "Getting your apps to copy ready.")
              ),
              $h("div", { "class": "pd-checks pd-in", "style": "--i: 2; margin-top: 30px" },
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
            )
          ),
          ($v.v?.popOpen) ? [
            $h("div", { "class": "pd-veil", "aria-hidden": "true" }),
            $h("div", { "class": "pd-pop", "role": "dialog", "aria-modal": "true", "aria-label": $v.v?.pop?.q },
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
                $h("button", { "type": "button", "onClick": $v.popYes },
                  $t($v.v?.pop?.yes)
                )
              )
            )
          ] : null
        ] : null,
        ($v.v?.s?.inscription) ? [
          $h("section", { "class": "pd-scr pd-one pd-ghosts", "aria-hidden": "true" },
            $h("div", { "class": "pd-agrid" },
              ($l($v.v?.pw?.apps)).map((a) => [
                $h("div", { "class": "pd-acard" },
                  $h("div", { "class": "pd-acov" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.cover), "alt": "", "style": `object-position: ${$t(a?.pos)}` })
                  ),
                  $h("div", { "class": "pd-ainfo" },
                    $h("div", { "class": "pd-ahead" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.logo), "alt": "" }),
                      $h("div", { "style": "min-width: 0" },
                        $h("div", { "class": "pd-an" },
                          $t(a?.nom)
                        ),
                        $h("div", { "class": "pd-aq" },
                          $t(a?.quoi)
                        )
                      )
                    ),
                    $h("div", { "class": "pd-astats" },
                      $h("div", null,
                        $h("b", null,
                          $t(a?.comptes)
                        )
                      ),
                      $h("div", null,
                        $h("b", null,
                          $t(a?.vues)
                        )
                      )
                    )
                  )
                )
              ]),
              $h("div", { "class": "pd-acard pd-amore" },
                $h("b", null,
                  $t($v.v?.more?.n)
                )
              )
            )
          ),
          $h("div", { "class": "pd-veil", "style": "z-index: 4; background: rgba(3,5,10,0.55); -webkit-backdrop-filter: none; backdrop-filter: none", "aria-hidden": "true" }),
          ($v.v?.askMail) ? [
            $h("div", { "class": "pd-win", "role": "dialog", "aria-modal": "true", "aria-label": $T("Créer ton compte", "Create your account") },
              $h("h2", { "class": "pd-wt" },
                $t($v.v?.ins?.titre)
              ),
              $h("p", { "class": "pd-wp" },
                $t($v.v?.ins?.sub)
              ),
              $h("div", { "class": "pd-perk" },
                $h("span", { "class": "pd-perki" },
                  $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#7DB5FF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $T("Compte gratuit, sans carte bancaire", "Free account, no credit card")
              ),
              ($v.googleOn) ? [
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
                )
              ] : null,
              $h("form", { "class": "pd-form", "onSubmit": $v.submit, "novalidate": "novalidate" },
                $h("input", { "class": "pd-input pd-mail", "name": "email", "type": "email", "placeholder": $T("Ton e-mail", "Your email"), "autocomplete": "email", "aria-label": $T("Ton e-mail", "Your email"), "value": $v.v?.mail, "onInput": $v.onMail }),
                ($v.v?.hasError) ? [
                  $h("p", { "class": "pd-err", "role": "alert" },
                    $t($v.v?.error)
                  )
                ] : null,
                $h("button", { "type": "submit", "class": "sw-btn sw-btn-primary sw-btn-lg sw-btn-block pd-btn", "disabled": $v.v?.busy },
                  $T("Voir mon idée", "See my idea"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              ),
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
              )
            )
          ] : null,
          ($v.v?.askCode) ? [
            $h("div", { "class": "pd-win", "role": "dialog", "aria-modal": "true", "aria-label": $T("Entre le code reçu par mail.", "Enter the code we emailed you.") },
              $h("h2", { "class": "pd-wt" },
                $T("Entre le code reçu par mail.", "Enter the code we emailed you.")
              ),
              $h("p", { "class": "pd-wp" },
                $T("Envoyé à", "Sent to"), " ",
                $h("b", null,
                  $t($v.v?.codeTo)
                ),
                " · ",
                $h("button", { "type": "button", "class": "pd-inl", "onClick": $v.editMail },
                  $T("Modifier", "Change")
                )
              ),
              $h("label", { "class": "pd-otp" },
                $h("input", { "class": "pd-otpi", "name": "code", "type": "text", "inputmode": "numeric", "pattern": "[0-9]*", "autocomplete": "one-time-code", "maxlength": "6", "aria-label": $T("Code à 6 chiffres", "6-digit code"), "value": $v.v?.code, "onInput": $v.onCode, "disabled": $v.v?.busy }),
                ($l($v.v?.otp)).map((d) => [
                  $h("span", { "class": d?.cls, "aria-hidden": "true" },
                    $t(d?.c)
                  )
                ])
              ),
              ($v.v?.hasError) ? [
                $h("p", { "class": "pd-err", "role": "alert" },
                  $t($v.v?.error)
                )
              ] : null,
              $h("button", { "type": "button", "class": "pd-link", "onClick": $v.resend, "disabled": $v.v?.busy },
                $t($v.v?.resendLbl)
              )
            )
          ] : null
        ] : null,
        ($v.v?.s?.app) ? [
          $h("section", { "class": "pd-scr pd-one pd-apps" },
            $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              " ", $T("TES APPS À COPIER", "YOUR APPS TO COPY"), " ",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pd-h1 pd-hsm pd-in", "style": "--i: 1; margin-top: 14px" },
              $t($v.v?.appsTitre)
            ),
            $h("div", { "class": "pd-agrid pd-in", "style": "--i: 2" },
              ($l($v.v?.pw?.apps)).map((a) => [
                $h("div", { "class": "pd-acard" },
                  $h("div", { "class": "pd-acov" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.cover), "alt": a?.alt, "style": `object-position: ${$t(a?.pos)}` }),
                    $h("div", { "class": "pd-acovv" },
                      $h("b", null,
                        $t(a?.vv)
                      ),
                      " ", $T("de vues", "views")
                    )
                  ),
                  $h("div", { "class": "pd-ainfo" },
                    $h("div", { "class": "pd-ahead" },
                      $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.logo), "alt": "" }),
                      $h("div", { "style": "min-width: 0" },
                        $h("div", { "class": "pd-an" },
                          $t(a?.nom)
                        ),
                        $h("div", { "class": "pd-aq" },
                          $t(a?.quoi)
                        )
                      )
                    ),
                    $h("div", { "class": "pd-astats" },
                      $h("div", null,
                        $h("b", null,
                          $t(a?.comptes)
                        ),
                        $h("span", null,
                          $T("comptes la poussent", "accounts pushing it")
                        )
                      ),
                      $h("div", null,
                        $h("b", null,
                          $t(a?.vues)
                        ),
                        $h("span", null,
                          $T("vues par mois", "views a month")
                        )
                      )
                    )
                  )
                )
              ]),
              $h("div", { "class": "pd-acard pd-amore" },
                $h("b", null,
                  $t($v.v?.more?.n)
                ),
                $h("span", null,
                  $t($v.v?.more?.l)
                ),
                ($v.v?.more?.tot) ? [
                  $h("p", null,
                    $T("Plus de 1 100 dans Kopycat.", "Over 1,100 in Kopycat.")
                  )
                ] : null
              )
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
          )
        ] : null,
        ($v.v?.s?.engagement) ? [
          $h("section", { "class": "pd-scr pd-one pd-sign" },
            $h("div", { "class": "pd-eb pd-in", "style": "--i: 0" },
              $h("b", null,
                "["
              ),
              " ", $T("DERNIÈRE ÉTAPE", "LAST STEP"), " ",
              $h("b", null,
                "]"
              )
            ),
            $h("h1", { "class": "pd-h1 pd-hsm pd-in", "style": "--i: 1; margin-top: 16px" },
              $T("Avant ton plan, signe ta part.", "Before your plan, sign your part.")
            ),
            $h("div", { "class": "pd-pact pd-in", "style": "--i: 2" },
              $h("svg", { "width": "32", "height": "25", "viewBox": "0 0 28 22", "aria-hidden": "true" },
                $h("path", { "d": "M0 22V12C0 5 4 1 11 0l1 3c-4 1-6 4-6 8h6v11zm16 0V12c0-7 4-11 11-12l1 3c-4 1-6 4-6 8h6v11z", "fill": "#4C9AFF" })
              ),
              $h("p", null,
                $T("Je poste au moins 2 vidéos par jour pendant 30 jours.", "I post at least 2 videos a day for 30 days."), " ",
                $h("span", null,
                  $T("Même quand une vidéo fait 200 vues.", "Even when a video gets 200 views.")
                )
              )
            ),
            $h("button", { "type": "button", "class": $v.v?.fpCls, "onPointerDown": $v.holdStart, "onpointerup": $v.holdEnd, "onpointerleave": $v.holdEnd, "onpointercancel": $v.holdEnd, "onKeyDown": $v.holdKey, "aria-label": $T("Maintenir appuyé pour signer", "Press and hold to sign") },
              $h("svg", { "class": "pd-ring", "viewBox": "0 0 148 148", "aria-hidden": "true" },
                $h("circle", { "cx": "74", "cy": "74", "r": "68", "fill": "none", "stroke": "rgba(255,255,255,0.12)", "stroke-width": "4" }),
                $h("circle", { "cx": "74", "cy": "74", "r": "68", "fill": "none", "stroke": "#4C9AFF", "stroke-width": "4", "stroke-linecap": "round", "stroke-dasharray": "427.3", "style": `stroke-dashoffset: ${$t($v.v?.holdOff)}` })
              ),
              $h("span", { "class": "pd-fpi" },
                $h("svg", { "width": "68", "height": "68", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M7.5 19.5c1.2-2 1.8-4.3 1.8-6.8a2.7 2.7 0 0 1 5.4 0c0 1.3-.1 2.6-.4 3.8M12 12.7c0 3.2-.9 6.1-2.4 8.3M16.6 18.6c.4-1.8.6-3.8.6-5.9a5.2 5.2 0 0 0-8.9-3.7M4.9 15.6c.4-.9.6-1.9.6-2.9a6.5 6.5 0 0 1 11.5-4.1M19.4 15.2c.1-.8.1-1.6.1-2.5a7.5 7.5 0 0 0-.6-2.9", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            ),
            $h("div", { "class": $v.v?.holdCls },
              $t($v.v?.holdLbl)
            )
          )
        ] : null,
        ($v.v?.s?.paywall) ? [
          $h("section", { "class": "pd-scr pd-pw" },
            $h("div", { "class": "pd-pwl" },
              $h("h1", { "class": "pd-pwt pd-in", "style": "--i: 0" },
                $t($v.v?.pw?.titre)
              ),
              $h("div", { "class": "pd-pwhero pd-in", "style": "--i: 1" },
                $h("div", { "class": "pd-pwimg" },
                  $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.pw?.cur?.cover), "alt": $v.v?.pw?.cur?.alt, "style": `object-position: ${$t($v.v?.pw?.cur?.pos)}` })
                ),
                $h("div", { "class": "pd-pwtxt" },
                  $h("div", { "class": "pd-pwapp" },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u($v.v?.pw?.cur?.logo), "alt": "" }),
                    $h("span", null,
                      $t($v.v?.pw?.cur?.nom)
                    )
                  ),
                  $h("div", { "class": "pd-pwnum" },
                    $t($v.v?.pw?.cur?.vues)
                  ),
                  $h("div", { "class": "pd-pwsub" },
                    $T("de vues par mois, soit", "views a month, or")
                  ),
                  $h("div", { "class": "pd-pwmoney" },
                    $T("{0} estimés", "{0} estimated", [$t($v.v?.pw?.cur?.argent)])
                  )
                )
              ),
              $h("div", { "class": "pd-pwtabs pd-in", "style": `--i: 2; --n: ${$t($v.v?.pw?.n)}`, "role": "group", "aria-label": $T("Apps à copier", "Apps to copy") },
                ($l($v.v?.pw?.apps)).map((a) => [
                  $h("button", { "type": "button", "class": a?.cls, "onClick": a?.pick, "aria-pressed": a?.sel },
                    $h("img", { "loading": "lazy", "decoding": "async", "src": $u(a?.logo), "alt": "" }),
                    $h("span", null,
                      $h("b", null,
                        $t(a?.nom)
                      ),
                      $h("small", null,
                        $t(a?.vuesL)
                      )
                    )
                  )
                ])
              )
            ),
            $h("div", { "class": "pd-pwr" },
              $h("div", { "class": "pd-pwsteps pd-in", "style": "--i: 1" },
                $h("button", { "type": "button", "class": "pd-pwstep", "onClick": $v.openSite, "aria-haspopup": "dialog" },
                  $h("span", { "class": "pd-pwline" }),
                  $h("span", { "class": "pd-pwdot" }),
                  $h("span", { "class": "pd-pwbody" },
                    $h("span", { "class": "pd-pwlab" },
                      $T("Aujourd’hui", "Today")
                    ),
                    $h("span", { "class": "pd-pwmain" },
                      $h("span", null,
                        $t($v.v?.pw?.e1)
                      ),
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                        $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "class": "pd-pwdesc" },
                      $t($v.v?.pw?.e1s)
                    )
                  )
                ),
                $h("button", { "type": "button", "class": "pd-pwstep", "onClick": $v.openPlan, "aria-haspopup": "dialog" },
                  $h("span", { "class": "pd-pwline" }),
                  $h("span", { "class": "pd-pwdot" }),
                  $h("span", { "class": "pd-pwbody" },
                    $h("span", { "class": "pd-pwlab" },
                      $T("Chaque jour", "Every day")
                    ),
                    $h("span", { "class": "pd-pwmain" },
                      $h("span", null,
                        $t($v.v?.pw?.e2)
                      ),
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                        $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "class": "pd-pwdesc" },
                      $t($v.v?.pw?.e2s)
                    )
                  )
                ),
                $h("button", { "type": "button", "class": "pd-pwstep", "onClick": $v.openGarantie, "aria-haspopup": "dialog" },
                  $h("span", { "class": "pd-pwdot" }),
                  $h("span", { "class": "pd-pwbody" },
                    $h("span", { "class": "pd-pwlab" },
                      $T("Jour 30", "Day 30")
                    ),
                    $h("span", { "class": "pd-pwmain is-acc" },
                      $h("span", null,
                        $T("Rien vendu ? Remboursé + 100 €", "Nothing sold? Refunded + $100")
                      ),
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0" },
                        $h("path", { "d": "M9 6l6 6-6 6", "fill": "none", "stroke": "#6B7385", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "class": "pd-pwdesc" },
                      $T("Si tu as posté 2 vidéos par jour.", "If you posted 2 videos a day.")
                    )
                  )
                )
              ),
              $h("div", { "class": "pd-pwplans pd-in", "style": "--i: 2" },
                $h("button", { "type": "button", "class": $v.v?.planM?.cls, "onClick": $v.pickMensuel, "aria-pressed": $v.v?.planM?.sel },
                  $h("span", { "class": "pd-pwpn" },
                    $T("Mensuel", "Monthly")
                  ),
                  $h("span", null,
                    $h("span", { "class": "pd-pwpp" },
                      $t($v.v?.pMois)
                    ),
                    $h("span", { "class": "pd-pwpu" },
                      " ", $T("/ mois", "/ month")
                    )
                  ),
                  $h("span", { "class": "pd-pwps" },
                    $T("Sans engagement", "No commitment")
                  )
                ),
                $h("button", { "type": "button", "class": $v.v?.planA?.cls, "onClick": $v.pickAnnuel, "aria-pressed": $v.v?.planA?.sel },
                  $h("span", { "class": "pd-pwpn" },
                    $T("Annuel", "Yearly"),
                    ($v.v?.annuel?.bf) ? [
                      $h("span", { "class": "pd-pwbadge" },
                        $T("−50 %", "50% OFF")
                      )
                    ] : null,
                    ($v.v?.annuel?.m40) ? [
                      $h("span", { "class": "pd-pwbadge" },
                        $T("−40 %", "−40%")
                      )
                    ] : null
                  ),
                  $h("span", null,
                    $h("span", { "class": "pd-pwpp" },
                      $t($v.v?.annuel?.month)
                    ),
                    $h("span", { "class": "pd-pwpu" },
                      " ", $T("/ mois", "/ month")
                    )
                  ),
                  $h("span", { "class": "pd-pwps" },
                    $t($v.v?.annuel?.billed)
                  )
                )
              ),
              $h("div", { "class": "pd-pwgo pd-in", "style": "--i: 3" },
                $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg pd-btn", "onClick": $v.pay },
                  $T("Lancer mon idée", "Launch my idea"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          ),
          ($v.v?.pw?.open) ? [
            $h("div", { "class": "pd-pwov", "onClick": $v.closeSheet }),
            $h("div", { "class": "pd-win pd-pwm", "role": "dialog", "aria-modal": "true", "aria-label": $v.v?.pw?.sheetLbl, "tabindex": "-1", "onKeyDown": $v.sheetKey },
              $h("button", { "type": "button", "class": "pd-x", "aria-label": $T("Fermer", "Close"), "onClick": $v.closeSheet },
                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round" })
                )
              ),
              ($v.v?.pw?.isSite) ? [
                $h("div", { "class": "pd-mt" },
                  $t($v.v?.pw?.e1)
                ),
                $h("p", { "class": "pd-mp" },
                  $t($v.v?.pw?.siteP)
                ),
                $h("div", { "class": "pd-msep" }),
                $h("div", { "class": "pd-m2" },
                  $T("Puis tu encaisses", "Then you get paid")
                ),
                $h("p", { "class": "pd-mp2" },
                  $T("Tu le branches à Stripe ou à Whop. Le pas à pas t’arrive par mail dès le paiement.", "You connect it to Stripe or Whop. The step-by-step guide lands in your inbox as soon as you pay.")
                )
              ] : null,
              ($v.v?.pw?.isPlan) ? [
                $h("div", { "class": "pd-mk" },
                  $T("Ton plan, pour 1 h par jour", "Your plan, for 1 hour a day")
                ),
                $h("div", { "class": "pd-mbig" },
                  $h("span", { "class": "pd-mbign" },
                    $t($v.v?.pw?.cap)
                  ),
                  $h("span", { "class": "pd-mbigu" },
                    $T("vidéos par jour", "videos a day")
                  )
                ),
                $h("div", { "class": "pd-mbigs" },
                  $t($v.v?.pw?.capS)
                ),
                $h("p", { "class": "pd-mobj" },
                  $t($v.v?.pw?.obj)
                ),
                ($v.v?.pw?.us) ? [
                  $h("div", { "class": "pd-msep" }),
                  $h("div", { "class": "pd-m2" },
                    $T("Tu postes aux États-Unis, depuis la France", "You post in the US, from France")
                  ),
                  $h("p", { "class": "pd-mp2" },
                    $T("Il te faut un téléphone réinitialisé en anglais américain et un proxy. La méthode t’arrive par mail.", "You need a phone reset to US English and a proxy. The method lands in your inbox.")
                  )
                ] : null
              ] : null,
              ($v.v?.pw?.isGar) ? [
                $h("div", { "class": "pd-gk" },
                  $T("Tu as signé ta part. Voici la nôtre.", "You signed your part. Here’s ours.")
                ),
                $h("div", { "class": "pd-gt" },
                  $T("Remboursé + 100 €", "Refunded + $100")
                ),
                $h("p", { "class": "pd-mp" },
                  $T("Poste au moins 2 vidéos par jour pendant 30 jours. Si aucun client n’a payé ce que tu as lancé, envoie-nous tes liens : on les vérifie, puis on te rembourse tout, même l’annuel, et on te vire 100 € en plus sous 14 jours.", "Post at least 2 videos a day for 30 days. If no customer has paid for what you launched, send us your links: we check them, then refund everything, even the annual plan, and send you $100 on top within 14 days.")
                ),
                $h("a", { "class": "pd-pwcgv", "href": $p("/cgv#garantie") },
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
