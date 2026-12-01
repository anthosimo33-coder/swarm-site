// Généré par scripts/dc2preact.py depuis design/SimulateurMobile.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $lang, $num } from '../runtime.js';

export default class SimulateurMobile extends DCLogic {
  // Données du simulateur (relevé du 26/11/2026), constantes et petites fonctions. Rangées dans la classe : la conversion
  // du site (scripts/dc2preact.py) n'accepte aucun code hors de la classe. Chaque méthode reprend ce qu'elle lit.
  static K = (() => {
    // Langue (scripts/dc2preact.py) : sur le site, $T('…', "…") devient la phrase de la page, LANG() et NUM() suivent la langue.
    const tr = $tr;
    const trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
    const LANG = $lang; // la langue de la page, lue à chaque appel (src/i18n.js)
    const NUM = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
    const DATA = {"releve":"01/12/2026","releveUS":"01/12/2026","niches":[{"nom":"Social et loisirs","apps":174,"vuesParVideo":10460,"top":[{"nom":"Wattpad","store":"Wattpad","logo":"/media/simulateur/wattpad.jpg","comptes":242,"comptesFR":68,"videosSemaine":1263,"meilleure":{"vues":"1,1 M","compte":"zeily.tn","video":"7707817765389831438"},"note":{"note":"4,7","avis":"164 k"},"prix":{"min":"4,99","max":"99,99"},"accroches":[{"texte":"Vistiendo a T/N ꒰˶˙ . . ˙˶꒱ ୨ৎ esposa del jefe de la mafia","vuesTxt":"1,1 M","compte":"zeily.tn","comptes":1,"video":"7707817765389831438"},{"texte":"La clave está en hacerlos tan ENEMIES que tengas que hacer que fxllen sin el lovers.","vuesTxt":"1,1 M","compte":"hillary_book","comptes":14,"video":"7698102764609604916"},{"texte":"LE PARI SAISON 3 EPISODE 1","vuesTxt":"874 k","compte":"92istory","comptes":3,"video":"7700662994899864864"}],"quoi":"Application de lecture de fictions et histoires écrites publiées par des auteurs amateurs, avec communauté de lecteurs","reseau":[{"pseudo":"episodezerooo","abonnes":"90,6 k","vuesMed":"334 k","pays":"FR"},{"pseudo":"chronique_wtppp","abonnes":"192 k","vuesMed":"313 k","pays":"FR"},{"pseudo":"92istory","abonnes":"144 k","vuesMed":"257 k","pays":"FR"},{"pseudo":"bazookahh","abonnes":"47,5 k","vuesMed":"169 k","pays":"CA"},{"pseudo":"chronique_de_lina_","abonnes":"236 k","vuesMed":"164 k","pays":"FR"},{"pseudo":"zeily.tn","abonnes":"55,1 k","vuesMed":"117 k","pays":"US"}],"en":{"quoi":"Read & Write Stories","note":{"note":"4.7","avis":"706K"},"prix":{"min":"3.99","max":"89.99"},"comptesUS":21}},{"nom":"EMOCHI","store":"EMOCHI World: AI Story Chat","logo":"/media/simulateur/emochi.jpg","comptes":65,"comptesFR":0,"videosSemaine":108,"meilleure":{"vues":"6,1 M","compte":"deboranevee","video":"7697350611867684117"},"note":{"note":"4,5","avis":"2 k"},"prix":{"min":"1,79","max":"49,99"},"accroches":[{"texte":"pov: aquele bot com memória de peixe","vuesTxt":"6,1 M","compte":"deboranevee","comptes":2,"video":"7697350611867684117"},{"texte":"o c.ai pode sair do ar até dezembro! O PolyBuzz também? Entenda:","vuesTxt":"304 k","compte":"deboranevee","comptes":2,"video":"7696929702749031701"},{"texte":"Yo levantándome y viendo todo lo que está pasando con mi Jikook AHHHHHHHHH DIOSSSSS sean serios que primero me cachetean y luego me levantan","vuesTxt":"245 k","compte":"kikadragonss","comptes":2,"video":"7705799378891492615"}],"quoi":"AI Story Chat","reseau":[{"pseudo":"ilrsmur","abonnes":"303 k","vuesMed":"409 k","pays":"PL"},{"pseudo":"debymarvete","abonnes":"66,8 k","vuesMed":"151 k","pays":"BR"},{"pseudo":"kikadragonss","abonnes":"84,6 k","vuesMed":"91,5 k","pays":"NI"},{"pseudo":"deboranevee","abonnes":"945 k","vuesMed":"47,9 k","pays":"BR"},{"pseudo":"nuthynella","abonnes":"1,7 M","vuesMed":"35,6 k","pays":"CO"},{"pseudo":"empch8.ai","abonnes":"3,4 k","vuesMed":"29,6 k","pays":"TR"}],"en":{"quoi":"AI Story Chat","note":{"note":"4.6","avis":"22.3K"},"prix":{"min":"4.99","max":"55.99"},"comptesUS":13}},{"nom":"Gentle Mates","store":"Gentle Mates","logo":"/media/simulateur/gentle-mates.jpg","comptes":71,"comptesFR":50,"videosSemaine":329,"meilleure":{"vues":"470 k","compte":"vibefactorya","video":"7713561984830147879"},"note":{"note":"4,9","avis":"1,3 k"},"prix":null,"accroches":[{"texte":"Y'a pas a perdre 9-1 aussi...","vuesTxt":"356 k","compte":"xylay1__2","comptes":1,"video":"7704449352021871905"},{"texte":"Fortnite chapters are officialy ending next week","vuesTxt":"334 k","compte":"noxy.goaty","comptes":1,"video":"7713359455433362721"},{"texte":"C'est le grand jour pour Gotaga","vuesTxt":"230 k","compte":"gentlemates","comptes":1,"video":"7712225639931071783"}],"quoi":"Organisation esport qui publie des clips et du contenu de jeux vidéo comme Warzone, Counter-Strike, Valorant et Fortnite","reseau":[{"pseudo":"mrju070","abonnes":"15,3 k","vuesMed":"130 k","pays":"FR"},{"pseudo":"gentlemates","abonnes":"661 k","vuesMed":"114 k","pays":"FR"},{"pseudo":"louis_fnr5","abonnes":"128 k","vuesMed":"73,3 k","pays":"DE"},{"pseudo":"zacknani","abonnes":"863 k","vuesMed":"68,7 k","pays":"FR"},{"pseudo":"hshoyo_","abonnes":"79,7 k","vuesMed":"56,6 k","pays":"GB"},{"pseudo":"scrollszn","abonnes":"28,4 k","vuesMed":"54,8 k","pays":"NL"}],"en":{"quoi":"Esports organization that posts clips and gaming content from Warzone, Counter-Strike, Valorant and Fortnite","note":{"note":"5.0","avis":"9"},"prix":null,"comptesUS":6}}]},{"nom":"Santé et physique","apps":114,"vuesParVideo":4598,"top":[{"nom":"MenuFit","store":"MenuFit - Healthy Eating Out","logo":"/media/simulateur/menufit.jpg","comptes":71,"comptesFR":0,"videosSemaine":800,"meilleure":{"vues":"5,4 M","compte":"thetacofiend","video":"7704121607068863758"},"note":{"note":"4,8","avis":"29"},"prix":{"min":"9,99","max":"49,00"},"accroches":[{"texte":"2720 E Plaza Blvd Ste q, National City, CA 91950 · Papis Birria San Diego","vuesTxt":"5,4 M","compte":"thetacofiend","comptes":2,"video":"7704121607068863758"},{"texte":"Watch me try to eat 4 Big Macs from McDonald’s in 60 seconds","vuesTxt":"1,8 M","compte":"zonaeats","comptes":1,"video":"7699170478153387294"},{"texte":"so I got her this scooter it is purple and it has light up wheels","vuesTxt":"1,2 M","compte":"sammiebry","comptes":1,"video":"7710271182833995038"}],"quoi":"Healthy Eating Out","reseau":[{"pseudo":"yourtrainerjay","abonnes":"22 k","vuesMed":"30,9 M","pays":"US"},{"pseudo":"thetacofiend","abonnes":"968 k","vuesMed":"282 k","pays":"US"},{"pseudo":"sammiebry","abonnes":"494 k","vuesMed":"222 k","pays":"US"},{"pseudo":"ethanbenardlive","abonnes":"667 k","vuesMed":"153 k","pays":"US"},{"pseudo":"jerriettedubay","abonnes":"1,3 M","vuesMed":"131 k","pays":"US"},{"pseudo":"benjixavier","abonnes":"4,2 M","vuesMed":"79,5 k","pays":"US"}],"en":{"quoi":"Healthy Eating Out","note":{"note":"4.8","avis":"54.6K"},"prix":{"min":"9.99","max":"48.00"},"comptesUS":67}},{"nom":"Ladder","store":"LADDER Strength Training Plans","logo":"/media/simulateur/ladder.jpg","comptes":36,"comptesFR":0,"videosSemaine":234,"meilleure":{"vues":"574 k","compte":"carlyfromladder","video":"7704688123195788557"},"note":{"note":"4,9","avis":"356"},"prix":{"min":"15,99","max":"499,99"},"accroches":[{"texte":"DON'T WAIT UNTIL JANUARY TO JOIN LADDER","vuesTxt":"574 k","compte":"carlyfromladder","comptes":4,"video":"7704688123195788557"},{"texte":"I did not expect this to happen","vuesTxt":"554 k","compte":"carlyfromladder","comptes":1,"video":"7699466191311605005"},{"texte":"5 signs you need to join the · Ladder Sustain Series","vuesTxt":"232 k","compte":"cabrinafromladder","comptes":5,"video":"7705172142605733150"}],"quoi":"Application d'entraînement sportif avec un plan de séances et un coach qui envoie des messages de motivation chaque semaine","reseau":[{"pseudo":"dani_fromladder","abonnes":"2,6 k","vuesMed":"124 k","pays":"US"},{"pseudo":"joinladder","abonnes":"50,8 k","vuesMed":"1,5 k","pays":"US"},{"pseudo":"kendallfromladder","abonnes":"3,1 k","vuesMed":"980","pays":"CA"},{"pseudo":"kp_mom_journey","abonnes":"4,3 k","vuesMed":"757","pays":"US"},{"pseudo":"kirawithladder","abonnes":"187","vuesMed":"660","pays":"GB"},{"pseudo":"kezyscafe","abonnes":"1 k","vuesMed":"604","pays":"US"}],"en":{"quoi":"Strength training app with a workout plan and a coach who sends motivation messages every week","note":{"note":"5.0","avis":"229K"},"prix":{"min":"29.99","max":"479.99"},"comptesUS":25}},{"nom":"Cal AI","store":"Cal AI - Calorie Tracker","logo":"/media/simulateur/cal-ai.jpg","comptes":15,"comptesFR":0,"videosSemaine":63,"meilleure":{"vues":"1,7 M","compte":"leiithegoat","video":"7706689490567417101"},"note":{"note":"4,7","avis":"12,1 k"},"prix":{"min":"0,99","max":"44,99"},"accroches":[{"texte":"I want to get buff","vuesTxt":"1,7 M","compte":"leiithegoat","comptes":1,"video":"7706689490567417101"},{"texte":"me, a non-Spanish person living in Barcelona, telling tourists/expats to go home","vuesTxt":"221 k","compte":"sandrosamm","comptes":1,"video":"7696868320959581462"},{"texte":"built by Lidl","vuesTxt":"200 k","compte":"sandrosamm","comptes":1,"video":"7697272102910561558"}],"quoi":"Calorie Tracker","reseau":[{"pseudo":"sharongambu","abonnes":"1,4 M","vuesMed":"272 k","pays":"ZA"},{"pseudo":"efewissie","abonnes":"4,5 M","vuesMed":"239 k","pays":"TR"},{"pseudo":"marcianobrunette","abonnes":"209 k","vuesMed":"209 k","pays":"US"},{"pseudo":"dom_copp","abonnes":"103 k","vuesMed":"186 k","pays":"US"},{"pseudo":"getfitwfola","abonnes":"204 k","vuesMed":"140 k","pays":"US"},{"pseudo":"leiithegoat","abonnes":"161 k","vuesMed":"106 k","pays":"US"}],"en":{"quoi":"Calorie Tracker","note":{"note":"4.8","avis":"378K"},"prix":{"min":"0.99","max":"29.99"},"comptesUS":8}}]},{"nom":"Side hustle","apps":77,"vuesParVideo":1405,"top":[{"nom":"SnapDub","store":"Snapdub - Video Translate","logo":"/media/simulateur/snapdub.jpg","comptes":23,"comptesFR":0,"videosSemaine":99,"meilleure":{"vues":"862 k","compte":"justcliipssss","video":"7712177467410124046"},"note":null,"prix":{"min":"5,99","max":"39,99"},"accroches":[{"texte":"LA REACCION DE XOKAS A LA CRÍTICA DE WILLYREX SOBRE GTA VI","vuesTxt":"862 k","compte":"justcliipssss","comptes":1,"video":"7712177467410124046"},{"texte":"EL PARTIDO AL QUE VOTARA JORDI WILD","vuesTxt":"681 k","compte":"ggcliipsss","comptes":1,"video":"7711404784632270111"},{"texte":"LA REALIDAD SOBRE EL NUEVO GTA VI","vuesTxt":"176 k","compte":"ggcliipsss","comptes":1,"video":"7711404926034808095"}],"quoi":"Video Translate","reseau":[{"pseudo":"justcliipssss","abonnes":"5,1 k","vuesMed":"19,4 k","pays":"LT"},{"pseudo":"ggcliipsss","abonnes":"104 k","vuesMed":"14 k","pays":"PL"},{"pseudo":"imijoshua","abonnes":"4,7 k","vuesMed":"5 k","pays":"UG"},{"pseudo":"casmdubs","abonnes":"100","vuesMed":"1,4 k","pays":"PH"},{"pseudo":"clip.the.world_","abonnes":"3","vuesMed":"571","pays":"IT"},{"pseudo":"axlclipsz","abonnes":"53","vuesMed":"502","pays":"PH"}],"en":{"quoi":"Video Translate","note":{"note":"5.0","avis":"1"},"prix":{"min":"4.99","max":"39.99"},"comptesUS":7}},{"nom":"Payhip","store":"Payhip","logo":"/media/simulateur/payhip.jpg","comptes":86,"comptesFR":5,"videosSemaine":313,"meilleure":{"vues":"180 k","compte":"fatima_hennaartist","video":"7712843677403499798"},"note":{"note":"2,7","avis":"7"},"prix":null,"accroches":[{"texte":"Trying to make the impossible possible","vuesTxt":"180 k","compte":"fatima_hennaartist","comptes":1,"video":"7712843677403499798"},{"texte":"ON THIS DAY · 26 Nov 2025","vuesTxt":"173 k","compte":"fatima_hennaartist","comptes":3,"video":"7712391561581038870"},{"texte":"your sign to make your portfolio fun","vuesTxt":"172 k","compte":"lt4ylor","comptes":3,"video":"7698348632424140054"}],"quoi":"Plateforme en ligne pour vendre des produits numériques comme des livres de recettes, modèles ou ressources de montage","reseau":[{"pseudo":"oddeyecams","abonnes":"37,4 k","vuesMed":"89,6 k","pays":"GB"},{"pseudo":"starrygrimes.ig","abonnes":"74,8 k","vuesMed":"67,4 k","pays":"US"},{"pseudo":"samfamily6826","abonnes":"267 k","vuesMed":"61,9 k","pays":"US"},{"pseudo":"rhianikko","abonnes":"2,8 k","vuesMed":"44,6 k","pays":"ID"},{"pseudo":"erin_p_15","abonnes":"277 k","vuesMed":"18,1 k","pays":"US"},{"pseudo":"morimoritales","abonnes":"738","vuesMed":"6,5 k","pays":"GB"}],"en":{"quoi":"Online platform to sell digital products like recipe books, templates or editing resources","note":{"note":"2.0","avis":"41"},"prix":null,"comptesUS":28}},{"nom":"ZZEND","store":"ZZEND: Get Your Ex Back","logo":"/media/simulateur/zzend.jpg","comptes":4,"comptesFR":0,"videosSemaine":5,"meilleure":{"vues":"1,4 M","compte":"zzend_edits","video":"7699492049673784609"},"note":null,"prix":{"min":"2,99","max":"69,99"},"accroches":[{"texte":"Dad now: · Dad prime:","vuesTxt":"1,4 M","compte":"zzend_edits","comptes":1,"video":"7699492049673784609"},{"texte":"How me and Bro start acting as soon as we‘re back together","vuesTxt":"666 k","compte":"zzend_edits","comptes":1,"video":"7711001940498337056"},{"texte":"Realising me and Bro are the same but one‘s just shorter","vuesTxt":"135 k","compte":"zzend_edits","comptes":1,"video":"7711767426739801383"}],"quoi":"Get Your Ex Back","reseau":[{"pseudo":"zzenddl","abonnes":"4,5 k","vuesMed":"1 k","pays":"DE"},{"pseudo":"zzend_edits","abonnes":"886","vuesMed":"840","pays":"DE"},{"pseudo":"zzend01","abonnes":"524","vuesMed":"367","pays":"PH"},{"pseudo":"tjrclips658","abonnes":"0","vuesMed":null,"pays":"NG"}],"en":{"quoi":"Get Your Ex Back","note":null,"prix":{"min":"2.99","max":"59.99"},"comptesUS":0}}]},{"nom":"Création de contenu","apps":68,"vuesParVideo":19873,"top":[{"nom":"Kapi Cam","store":"Kapi Cam - Y2K & CCD Camera","logo":"/media/simulateur/kapi-cam.jpg","comptes":21,"comptesFR":0,"videosSemaine":33,"meilleure":{"vues":"3,3 M","compte":"isadoravioletta2","video":"7701161268576619790"},"note":{"note":"4,6","avis":"82"},"prix":{"min":"1,99","max":"179,99"},"accroches":[{"texte":"When I take a bunch of photos and want to give them more Halloween vibes, I open Kapicam!","vuesTxt":"3,3 M","compte":"isadoravioletta2","comptes":2,"video":"7701161268576619790"},{"texte":"POV: how I turn my vacation pics into miniature world with Kapicam","vuesTxt":"2,6 M","compte":"isadoravioletta2","comptes":1,"video":"7710185389377555725"},{"texte":"ẢNH LIVE KAPI CAM","vuesTxt":"2,6 M","compte":"irisday01","comptes":3,"video":"7710166399410375944"}],"quoi":"Y2K & CCD Camera","reseau":[{"pseudo":"maioney5","abonnes":"9,6 k","vuesMed":"80,6 k","pays":"AU"},{"pseudo":"isadoravioletta2","abonnes":"38,7 k","vuesMed":"59,3 k","pays":"US"},{"pseudo":"siimipie","abonnes":"22,9 k","vuesMed":"27,2 k","pays":"BD"},{"pseudo":"rahelthebarbiee","abonnes":"32,2 k","vuesMed":"15 k","pays":"NP"},{"pseudo":"_bkeii","abonnes":"11,3 k","vuesMed":"8 k","pays":"PH"},{"pseudo":"sh1zukis","abonnes":"1,4 k","vuesMed":"7 k","pays":"PH"}],"en":{"quoi":"Y2K & CCD Camera","note":{"note":"4.7","avis":"1.7K"},"prix":{"min":"4.99","max":"149.00"},"comptesUS":2}},{"nom":"Suno","store":"Suno - IA Musique & Chanson","logo":"/media/simulateur/suno.jpg","comptes":217,"comptesFR":22,"videosSemaine":1098,"meilleure":{"vues":"1,5 M","compte":"uchewallywallyy","video":"7704069736337804574"},"note":{"note":"4,8","avis":"60,3 k"},"prix":{"min":"2,99","max":"299,00"},"accroches":[{"texte":"Harmonies you can use to impress your friends · rihanna - umbrella","vuesTxt":"1,5 M","compte":"uchewallywallyy","comptes":1,"video":"7704069736337804574"},{"texte":"texts from my CRAZY aunt","vuesTxt":"689 k","compte":"vivs.jamz","comptes":1,"video":"7712254066532896030"},{"texte":"My friend doesn’t want to get a permanent tattoo on her body to commemorate someone else’s wedding… · Song made on suno","vuesTxt":"646 k","compte":"riley_jamz1","comptes":1,"video":"7713124491890543886"}],"quoi":"IA Musique & Chanson","reseau":[{"pseudo":"uchewallywallyy","abonnes":"37,7 k","vuesMed":"252 k","pays":"US"},{"pseudo":"eliyau1122","abonnes":"3,6 k","vuesMed":"163 k","pays":"IL"},{"pseudo":"artemysia.ai","abonnes":"94,6 k","vuesMed":"159 k","pays":"IT"},{"pseudo":"elodielavoixdescoms","abonnes":"63,9 k","vuesMed":"152 k","pays":"FR"},{"pseudo":"sound0fcomments","abonnes":"27 k","vuesMed":"96 k","pays":"FR"},{"pseudo":"michelle.jamz","abonnes":"318 k","vuesMed":"76,3 k","pays":"CA"}],"en":{"quoi":"AI Songs, Music, Lyrics","note":{"note":"4.9","avis":"410K"},"prix":{"min":"2.99","max":"289.00"},"comptesUS":78}},{"nom":"Product Photo AI","store":"Photo Produit IA: Catalogue","logo":"/media/simulateur/product-photo-ai.jpg","comptes":50,"comptesFR":2,"videosSemaine":180,"meilleure":{"vues":"5,7 M","compte":"digital.factor.media","video":"7706090603934715167"},"note":null,"prix":{"min":"9,99","max":"69,99"},"accroches":[{"texte":"Alexa for Shopping","vuesTxt":"5,7 M","compte":"digital.factor.media","comptes":1,"video":"7706090603934715167"},{"texte":"POV: my camera roll is full, but my TikTok drafts are empty · CapCut X ChatGPT","vuesTxt":"920 k","compte":"constancezhang93","comptes":1,"video":"7702056513443106056"},{"texte":"With CapCut x Dreamina","vuesTxt":"229 k","compte":"digital.factor.media","comptes":2,"video":"7713194589661826335"}],"quoi":"Catalogue","reseau":[{"pseudo":"elowen.hu","abonnes":"70,2 k","vuesMed":"140 k","pays":"GB"},{"pseudo":"elura.ai","abonnes":"737 k","vuesMed":"122 k","pays":"PK"},{"pseudo":"evanbuild","abonnes":"62,9 k","vuesMed":"67,8 k","pays":"US"},{"pseudo":"digital.factor.media","abonnes":"79,1 k","vuesMed":"62,8 k","pays":"AE"},{"pseudo":"constancezhang93","abonnes":"325 k","vuesMed":"54,1 k","pays":"US"},{"pseudo":"hustle.faceless","abonnes":"388 k","vuesMed":"46,3 k","pays":"MA"}],"en":{"quoi":"Catalog PDF","note":null,"prix":{"min":"9.99","max":"59.99"},"comptesUS":22}}]},{"nom":"Langues","apps":57,"vuesParVideo":6669,"top":[{"nom":"HelloTalk","store":"HelloTalk: Apprendre la langue","logo":"/media/simulateur/hellotalk.jpg","comptes":147,"comptesFR":0,"videosSemaine":1131,"meilleure":{"vues":"1,6 M","compte":"opsitsangel","video":"7706993986543586561"},"note":{"note":"4,6","avis":"9,3 k"},"prix":{"min":"0,29","max":"78,99"},"accroches":[{"texte":"O que tu quer preparar um encontro romântico em casa pra minha namorada com o que ja temos em casa, ok? Tenho que ser batata frita e uma mal","vuesTxt":"1,6 M","compte":"opsitsangel","comptes":1,"video":"7706993986543586561"},{"texte":"wow you are so amazing wow cậu hay vữ luôn á","vuesTxt":"1,1 M","compte":"yenyenluong11","comptes":1,"video":"7705767966045916422"},{"texte":"How many watermelon seeds can you see? Four 四颗？？ Four? Where did you get four from?","vuesTxt":"1,1 M","compte":"alice.wang480","comptes":4,"video":"7701547618693811463"}],"quoi":"Apprendre la langue","reseau":[{"pseudo":"opsitsangel","abonnes":"94,9 k","vuesMed":"327 k","pays":"BR"},{"pseudo":"anes_salmi","abonnes":"9,4 k","vuesMed":"242 k","pays":"DZ"},{"pseudo":"shadderals_art","abonnes":"20,1 k","vuesMed":"186 k","pays":"PH"},{"pseudo":"erenahanami","abonnes":"11 k","vuesMed":"77,2 k","pays":"ES"},{"pseudo":"colacola.here","abonnes":"596 k","vuesMed":"56,5 k","pays":"VN"},{"pseudo":"xiaoyuhoctiengtrung","abonnes":"128 k","vuesMed":"48,8 k","pays":"VN"}],"en":{"quoi":"Language Learning","note":{"note":"4.6","avis":"44.4K"},"prix":{"min":"0.99","max":"149.99"},"comptesUS":17}},{"nom":"Lingopanda","store":"Lingopanda: Parlez anglais","logo":"/media/simulateur/lingopanda.jpg","comptes":71,"comptesFR":0,"videosSemaine":390,"meilleure":{"vues":"2,4 M","compte":"ngocmyhoctienganh","video":"7707804832278514964"},"note":{"note":"4,7","avis":"903"},"prix":{"min":"5,99","max":"69,99"},"accroches":[{"texte":"Sao tiếng Anh khó thế này?! rice please","vuesTxt":"2,4 M","compte":"ngocmyhoctienganh","comptes":1,"video":"7707804832278514964"},{"texte":"Yurt dışında McDonald's'ta sipariş verirken rezil olma!","vuesTxt":"2,4 M","compte":"english.with.sevda","comptes":14,"video":"7708913116637515029"},{"texte":"Tu inglés cuando vas de compras YES LET'S GO","vuesTxt":"411 k","compte":"inglesconlau","comptes":14,"video":"7705126469718084897"}],"quoi":"Parlez anglais","reseau":[{"pseudo":"buseyleingilizce","abonnes":"1,4 k","vuesMed":"10,4 k","pays":"TR"},{"pseudo":"lauralerntenglisc","abonnes":"713","vuesMed":"7,6 k","pays":"DE"},{"pseudo":"ngocmyhoctienganh","abonnes":"4,3 k","vuesMed":"7,4 k","pays":"VN"},{"pseudo":"sevdayla.almanca","abonnes":"948","vuesMed":"6 k","pays":"TR"},{"pseudo":"english.with.sevda","abonnes":"2,4 k","vuesMed":"5,7 k","pays":"TR"},{"pseudo":"ingles.con.vivi","abonnes":"12,7 k","vuesMed":"4,6 k","pays":"MX"}],"en":{"quoi":"Language Learning","note":{"note":"4.8","avis":"21.8K"},"prix":{"min":"6.99","max":"99.99"},"comptesUS":13}},{"nom":"LingoTok","store":"LingoTok - AI Language Tutor","logo":"/media/simulateur/lingotok.jpg","comptes":44,"comptesFR":0,"videosSemaine":61,"meilleure":{"vues":"5,2 M","compte":"anispanish.expert","video":"7698465158015880462"},"note":{"note":"4,1","avis":"75"},"prix":{"min":"7,99","max":"229,99"},"accroches":[{"texte":"How do you say \"sure\" in Spanish?","vuesTxt":"5,2 M","compte":"anispanish.expert","comptes":7,"video":"7698465158015880462"},{"texte":"pão · mão · chão · cão · não · são · Não, são as mãos do cão! Põe no chão!","vuesTxt":"643 k","compte":"britttttlearnsportuguese","comptes":1,"video":"7697904446910713119"},{"texte":"so how would you say “little Pablo nailed a little nail into the head of a little bald man. · Into the bald head of a little bald man, a lit","vuesTxt":"394 k","compte":"anispanish.expert","comptes":1,"video":"7699207877390535949"}],"quoi":"AI Language Tutor","reseau":[{"pseudo":"britttttlearnsportuguese","abonnes":"23,9 k","vuesMed":"119 k","pays":"US"},{"pseudo":"imalingoholic","abonnes":"33,9 k","vuesMed":"92,7 k","pays":"US"},{"pseudo":"sami.learns.german.again","abonnes":"1,8 k","vuesMed":"55,2 k","pays":"US"},{"pseudo":"katie.speaks.swed","abonnes":"901","vuesMed":"51,9 k","pays":"US"},{"pseudo":"sky.learning.kore5","abonnes":"14,8 k","vuesMed":"45,1 k","pays":"US"},{"pseudo":"sky.learns.spanis","abonnes":"117 k","vuesMed":"20,3 k","pays":"US"}],"en":{"quoi":"AI Language Tutor","note":{"note":"4.5","avis":"10.4K"},"prix":{"min":"6.99","max":"199.99"},"comptesUS":43}}]},{"nom":"Études","apps":82,"vuesParVideo":4542,"top":[{"nom":"Nomad Education","store":"Nomad Education Brevet Bac Sup","logo":"/media/simulateur/nomad-education.jpg","comptes":7,"comptesFR":5,"videosSemaine":34,"meilleure":{"vues":"1,8 M","compte":"elana.study","video":"7698390983553174817"},"note":{"note":"4,6","avis":"61,2 k"},"prix":{"min":"29,99","max":"119,99"},"accroches":[{"texte":"POV : tu as fini d’étudier 3 heures plus tôt parce que tu as suivi les conseils de cette terminale qui avait une moyenne de 18 et qui t’a re","vuesTxt":"1,8 M","compte":"elana.study","comptes":1,"video":"7698390983553174817"},{"texte":"‼ 20/20 à ton DS de spé ‼","vuesTxt":"1,6 M","compte":"elana.study","comptes":5,"video":"7707219175831293217"},{"texte":"en terminale il te reste que 3h par jour pour réviser ⏳","vuesTxt":"1,1 M","compte":"elana.study","comptes":4,"video":"7709599766241447201"}],"quoi":"App de révisions gratuite avec fiches, exercices et annales pour le collège au lycée","reseau":[{"pseudo":"elana.study","abonnes":"2,9 k","vuesMed":"409 k","pays":"FR"},{"pseudo":"johan.study","abonnes":"3,4 k","vuesMed":"64,7 k","pays":"FR"},{"pseudo":"nomad_education","abonnes":"150 k","vuesMed":"22 k","pays":"FR"},{"pseudo":"victor.studyy","abonnes":"31","vuesMed":"1,2 k","pays":"BE"},{"pseudo":"studywithlilou","abonnes":"11","vuesMed":"946","pays":"FR"},{"pseudo":"samuelstudieux","abonnes":"8","vuesMed":"886","pays":"FR"}],"en":{"quoi":"Free study app with revision sheets, exercises and past exams from middle to high school","note":{"note":"4.5","avis":"326"},"prix":{"min":"10.99","max":"99.99"},"comptesUS":0}},{"nom":"Knowunity","store":"Knowunity: Appli d'étude IA","logo":"/media/simulateur/knowunity.jpg","comptes":155,"comptesFR":0,"videosSemaine":955,"meilleure":{"vues":"3 M","compte":"im_ana_.f","video":"7698981257497201926"},"note":{"note":"4,7","avis":"41,2 k"},"prix":{"min":"8,99","max":"54,99"},"accroches":[{"texte":"Un día antes del examen y lo acabo de encontrar","vuesTxt":"3 M","compte":"im_ana_.f","comptes":1,"video":"7698981257497201926"},{"texte":"haciendome una pared de Victoria's Secret","vuesTxt":"2,4 M","compte":"lisacheby","comptes":1,"video":"7699222667882220822"},{"texte":"Organizador gráfico de los valores democráticos, tarea escolar creativa con diseño de Snoopy sosteniendo globos. Ideas para hacer apuntes bo","vuesTxt":"966 k","compte":"david.se10","comptes":1,"video":"7710404392679361812"}],"quoi":"Appli d'étude IA","reseau":[{"pseudo":"alejandrogmt7","abonnes":"185 k","vuesMed":"490 k","pays":"BR"},{"pseudo":"estudio2bach","abonnes":"926","vuesMed":"390 k","pays":"ES"},{"pseudo":"mahekstudies","abonnes":"577","vuesMed":"372 k","pays":"US"},{"pseudo":"lisacheby","abonnes":"199 k","vuesMed":"278 k","pays":"ES"},{"pseudo":".vargasluv_","abonnes":"35 k","vuesMed":"156 k","pays":"MX"},{"pseudo":"miree.asmr","abonnes":"141 k","vuesMed":"152 k","pays":"ES"}],"en":{"quoi":"AI Study & Homework","note":{"note":"4.7","avis":"18.2K"},"prix":{"min":"2.99","max":"48.99"},"comptesUS":21}},{"nom":"Proxus","store":"ProxUs","logo":"/media/simulateur/proxus.jpg","comptes":80,"comptesFR":0,"videosSemaine":508,"meilleure":{"vues":"775 k","compte":"soyzurabii","video":"7702594866563321121"},"note":null,"prix":null,"accroches":[{"texte":"COMO SACARSE EL CARNET DE CONDUCIR EN 1-2 SEMANAS","vuesTxt":"775 k","compte":"soyzurabii","comptes":1,"video":"7702594866563321121"},{"texte":"El mejor canal para INGENIERÍA MATEMÁTICAS FÍSICA · Ahora te recomiendo un par de vídeos BUENÍSIMOS: · ESTUDIANTES SECUNDARIA BACHILLERATO U","vuesTxt":"583 k","compte":"patricialeonors","comptes":1,"video":"7712849360169553174"},{"texte":"1 2 3 · TOP 3 PEORES CARRERAS QUE NO HARÍA · · Medicina · Ingeniería · Magisterio","vuesTxt":"519 k","compte":"itspaula.lifestyle","comptes":15,"video":"7709589838504135968"}],"quoi":"Application de révision avec résumés de notes, tests et conseils pour réussir les examens universitaires, gratuite en version de base","reseau":[{"pseudo":"nosoyadrisancho","abonnes":"1,9 k","vuesMed":"71,5 k","pays":"ES"},{"pseudo":"patricialeonors","abonnes":"178 k","vuesMed":"34,4 k","pays":"ES"},{"pseudo":"studyywithsofi","abonnes":"4 k","vuesMed":"12,6 k","pays":"ES"},{"pseudo":"sof.medvlog","abonnes":"859","vuesMed":"11,8 k","pays":"CL"},{"pseudo":"lucassotodeney.study","abonnes":"332","vuesMed":"10,8 k","pays":"CL"},{"pseudo":"baul.sandriitox","abonnes":"956","vuesMed":"9 k","pays":"CL"}],"en":{"quoi":"Study app with note summaries, tests and tips to pass university exams, free in its basic version","note":{"note":"4.2","avis":"5"},"prix":null,"comptesUS":0}}]},{"nom":"Productivité","apps":54,"vuesParVideo":4020,"top":[{"nom":"LockedIn AI","store":"LockedIn AI: Entretiens IA","logo":"/media/simulateur/lockedin-ai.jpg","comptes":63,"comptesFR":0,"videosSemaine":315,"meilleure":{"vues":"178 k","compte":"saurvision0","video":"7707941060328082708"},"note":{"note":"1,0","avis":"1"},"prix":{"min":"79,99","max":"249,99"},"accroches":[{"texte":"This is why my generation is messed up","vuesTxt":"178 k","compte":"saurvision0","comptes":2,"video":"7707941060328082708"},{"texte":"This job market got people doing crazy things","vuesTxt":"119 k","compte":"saurvision0","comptes":2,"video":"7711293009693805845"},{"texte":"The craziest interview hack","vuesTxt":"112 k","compte":"lockedinaiash","comptes":7,"video":"7710694316066245909"}],"quoi":"Entretiens IA","reseau":[{"pseudo":"thandolockedin","abonnes":"26,4 k","vuesMed":"46,3 k","pays":"ZA"},{"pseudo":"techwithlondiwe","abonnes":"717","vuesMed":"21,9 k","pays":"ZA"},{"pseudo":"musfikur.nayeem69","abonnes":"831","vuesMed":"8,3 k","pays":"BD"},{"pseudo":"lockedinaiash","abonnes":"1,5 k","vuesMed":"7,1 k","pays":"PK"},{"pseudo":"techie.mohit","abonnes":"19","vuesMed":"4,4 k","pays":"BY"},{"pseudo":"careerwithfiza","abonnes":"7,7 k","vuesMed":"4,3 k","pays":"PK"}],"en":{"quoi":"Interview Prep","note":{"note":"4.4","avis":"26"},"prix":{"min":"69.99","max":"239.99"},"comptesUS":13}},{"nom":"EcoGPT","store":"EcoGPT","logo":"/media/simulateur/ecogpt.jpg","comptes":138,"comptesFR":0,"videosSemaine":496,"meilleure":{"vues":"399 k","compte":"helpthewild","video":"7699167349177355552"},"note":{"note":"4,7","avis":"1,3 k"},"prix":{"min":"6,99","max":"79,99"},"accroches":[{"texte":". · . · once it hits 0 you have officially helped towards a real cause","vuesTxt":"399 k","compte":"helpthewild","comptes":1,"video":"7699167349177355552"},{"texte":"toma sua água cê não tá com sede","vuesTxt":"120 k","compte":"ella.ecogpt","comptes":2,"video":"7712081219789360405"},{"texte":"Their last Hope is… You!","vuesTxt":"92,2 k","compte":"newxnorth","comptes":1,"video":"7703346197989166350"}],"quoi":"Application d'IA conversationnelle présentée par les créatrices comme un moyen d'agir pour la planète à travers ses usages quotidiens","reseau":[{"pseudo":"blueforgood","abonnes":"526 k","vuesMed":"555 k","pays":"GB"},{"pseudo":"devix516","abonnes":"96,9 k","vuesMed":"161 k","pays":"DE"},{"pseudo":"plainachos","abonnes":"51,6 k","vuesMed":"79,8 k","pays":"US"},{"pseudo":"earthsimpact","abonnes":"64,6 k","vuesMed":"45,6 k","pays":"GB"},{"pseudo":"savetheplanettoday1","abonnes":"138 k","vuesMed":"43,1 k","pays":"GB"},{"pseudo":"help.this.earth","abonnes":"84,4 k","vuesMed":"34,9 k","pays":"AE"}],"en":{"quoi":"Conversational AI app that creators present as a way to help the planet through everyday use","note":{"note":"4.8","avis":"13K"},"prix":{"min":"5.99","max":"59.99"},"comptesUS":55}},{"nom":"Memo AI","store":"Memo AI: Flashcards & Notes","logo":"/media/simulateur/memo-ai.jpg","comptes":18,"comptesFR":0,"videosSemaine":61,"meilleure":{"vues":"36,1 k","compte":"studywithmaja0","video":"7712899756179115286"},"note":null,"prix":{"min":"9,99","max":"264,99"},"accroches":[{"texte":"Trd in napet?","vuesTxt":"36,1 k","compte":"studywithmaja0","comptes":1,"video":"7712899756179115286"},{"texte":"· MAJA50 za 50% off pri memo ai","vuesTxt":"34,1 k","compte":"studywithmaja0","comptes":1,"video":"7713627757044927766"},{"texte":"Najtežje mature · po mojem mnenju · 3. kemija · 2. fizika · MAJA50 za 50% popusta · 2. fizika · 3. kemija · 1. matematika (visji nivo)","vuesTxt":"17,4 k","compte":"studywithmaja0","comptes":2,"video":"7703228070869601538"}],"quoi":"Flashcards & Notes","reseau":[{"pseudo":"study_hacks_by_vi","abonnes":"1,3 k","vuesMed":"17,3 k","pays":"SI"},{"pseudo":"studywithpija","abonnes":"2,2 k","vuesMed":"13,7 k","pays":"SI"},{"pseudo":"studywith_zan","abonnes":"82","vuesMed":"11,7 k","pays":"SI"},{"pseudo":"memo_ai54","abonnes":"4,5 k","vuesMed":"6,9 k","pays":"MA"},{"pseudo":"studywithtija","abonnes":"328","vuesMed":"4,9 k","pays":"SI"},{"pseudo":"study.by.mija","abonnes":"312","vuesMed":"4,7 k","pays":"SI"}],"en":{"quoi":"Flashcards & Notes","note":{"note":"5.0","avis":"2"},"prix":{"min":"8.99","max":"300.00"},"comptesUS":0}}]},{"nom":"Foi","apps":31,"vuesParVideo":4871,"top":[{"nom":"Follow Jesus","store":"Follow Jesus: Obey","logo":"/media/simulateur/follow-jesus.jpg","comptes":51,"comptesFR":0,"videosSemaine":347,"meilleure":{"vues":"567 k","compte":"chloehoop","video":"7710333525228047647"},"note":{"note":"4,8","avis":"42"},"prix":{"min":"3,99","max":"69,99"},"accroches":[{"texte":"“islam is what people act like Christianity is”","vuesTxt":"567 k","compte":"chloehoop","comptes":3,"video":"7710333525228047647"},{"texte":"GOD WANTS YOU TO PRAY FOR YOUR RELATIONSHIP","vuesTxt":"495 k","compte":"theprayerguy777","comptes":6,"video":"7702843526337416479"},{"texte":"WARNING FROM GOD FOR A YOUNG WOMAN","vuesTxt":"341 k","compte":"theprayerguy777","comptes":2,"video":"7701132940398415134"}],"quoi":"Obey","reseau":[{"pseudo":"warriorchick73","abonnes":"22,5 k","vuesMed":"40,2 k","pays":"AU"},{"pseudo":"deborahpaulenenche","abonnes":"244 k","vuesMed":"39,9 k","pays":"NG"},{"pseudo":"trust1god100","abonnes":"45,1 k","vuesMed":"24,6 k","pays":"SE"},{"pseudo":"followandlovegod","abonnes":"1,5 k","vuesMed":"18,1 k","pays":"RS"},{"pseudo":"theprayerguy777","abonnes":"50,1 k","vuesMed":"15,5 k","pays":"US"},{"pseudo":"jesus_love_everyone25","abonnes":"29 k","vuesMed":"15 k","pays":"PH"}],"en":{"quoi":"Obey","note":{"note":"4.9","avis":"7.4K"},"prix":{"min":"3.99","max":"59.99"},"comptesUS":28}},{"nom":"Pravoslavlje","store":"Pravoslavlje","logo":"/media/simulateur/pravoslavlje.jpg","comptes":92,"comptesFR":0,"videosSemaine":288,"meilleure":{"vues":"988 k","compte":"marko.ilic946","video":"7709202751082777876"},"note":null,"prix":null,"accroches":[{"texte":"NIKADA nemojte govoriti loše o svojoj deci","vuesTxt":"988 k","compte":"marko.ilic946","comptes":6,"video":"7709202751082777876"},{"texte":"Никада није срећа, увек је Бог. ︎","vuesTxt":"651 k","compte":"verujuboga3","comptes":13,"video":"7703301642141158676"},{"texte":"Najkraća molitva za decu pred spavanje","vuesTxt":"329 k","compte":"marko.ilic946","comptes":7,"video":"7705862610746363188"}],"quoi":"Application de prière et de contenu orthodoxe, pour suivre la vie de l'Église et les fêtes religieuses","reseau":[{"pseudo":"nanncyy08","abonnes":"15,3 k","vuesMed":"889 k","pays":"GR"},{"pseudo":"sestresantrac","abonnes":"44,9 k","vuesMed":"104 k","pays":"BA"},{"pseudo":"matori_daco","abonnes":"8,9 k","vuesMed":"97,2 k","pays":"RS"},{"pseudo":"mirkapisic","abonnes":"30,2 k","vuesMed":"72,7 k","pays":"BA"},{"pseudo":"s0methiingg","abonnes":"852","vuesMed":"63,7 k","pays":"RS"},{"pseudo":"stefanovpecat","abonnes":"37,2 k","vuesMed":"46,8 k","pays":"ME"}],"en":{"quoi":"Orthodox prayer and content app to follow the life of the Church and religious holidays","note":null,"prix":null,"comptesUS":0}},{"nom":"Tarteel","store":"Tarteel: Coran et Mémorisation","logo":"/media/simulateur/tarteel.jpg","comptes":56,"comptesFR":5,"videosSemaine":253,"meilleure":{"vues":"489 k","compte":"ceoarshad_","video":"7697984607593008386"},"note":{"note":"4,7","avis":"2,9 k"},"prix":{"min":"14,99","max":"249,99"},"accroches":[{"texte":"How to desensitize your cat","vuesTxt":"489 k","compte":"ceoarshad_","comptes":1,"video":"7697984607593008386"},{"texte":"أنا فركشت و خصمت الحرام","vuesTxt":"448 k","compte":"_tarteelx._","comptes":1,"video":"7712866626994998580"},{"texte":"Pov: every asian guy’s profile picture","vuesTxt":"212 k","compte":"ceoarshad_","comptes":1,"video":"7709825472946900246"}],"quoi":"Coran et Mémorisation","reseau":[{"pseudo":"islamic.clips113","abonnes":"4,9 k","vuesMed":"113 k","pays":"EG"},{"pseudo":"iqbalrajasaa","abonnes":"389 k","vuesMed":"68,1 k","pays":"ID"},{"pseudo":"nassim_2510","abonnes":"76,9 k","vuesMed":"61,5 k","pays":"FR"},{"pseudo":"jalal1din","abonnes":"107 k","vuesMed":"54,3 k","pays":"BY"},{"pseudo":"muhammadibrahim007458","abonnes":"102 k","vuesMed":"42 k","pays":"GH"},{"pseudo":"sanasidiabasse","abonnes":"971 k","vuesMed":"29,1 k","pays":"EG"}],"en":{"quoi":"AI Quran Memorization","note":{"note":"4.7","avis":"11.2K"},"prix":{"min":"12.99","max":"239.99"},"comptesUS":6}}]},{"nom":"Beauté IA","apps":43,"vuesParVideo":11777,"top":[{"nom":"Hypic","store":"Hypic - Photo Editor & AI Art","logo":"/media/simulateur/hypic.jpg","comptes":288,"comptesFR":15,"videosSemaine":3033,"meilleure":{"vues":"792 k","compte":"sofia3336665","video":"7713005198138035474"},"note":{"note":"4,6","avis":"3,5 k"},"prix":{"min":"5,99","max":"64,99"},"accroches":[{"texte":"کس کس نے بنانی ہے ویڈیو","vuesTxt":"449 k","compte":"fioz9g8","comptes":1,"video":"7712521733235920149"},{"texte":"ချစ်သူ့ အနားမှာပဲ ရှိနေချင်တာ ခြေလက်တွေ အမြဲ အေးတတ်တဲ့သူမို့လို့ ချစ်သူ့ လက်လေးကိုပဲ ဆုတ်ကိုင်ထားချင်မိတယ် ထွေးဖက်မှုတွေကို အရမ်း မြတ်နိုးတတ","vuesTxt":"114 k","compte":"gwamarchar","comptes":1,"video":"7712844862831332629"},{"texte":"हुजुर ले देख्नु भाछ र ममि मेले हुजुर गएसि के के भोन्दै छु मलाई एक्चोटि मात्र भए नि ये अंगालो आएर दिनुन","vuesTxt":"113 k","compte":"lux40347","comptes":1,"video":"7712058465560104244"}],"quoi":"Photo Editor & AI Art","reseau":[{"pseudo":"md1_10_10","abonnes":"362 k","vuesMed":"101 k","pays":"MX"},{"pseudo":"hypic_global","abonnes":"254 k","vuesMed":"90,5 k","pays":"US"},{"pseudo":"zero.zone_0","abonnes":"5,5 k","vuesMed":"86 k","pays":"GB"},{"pseudo":"gqdxa42","abonnes":"35,2 k","vuesMed":"64,2 k","pays":"GB"},{"pseudo":"mikayla.lexi","abonnes":"142 k","vuesMed":"57,9 k","pays":"NG"},{"pseudo":"rmraedkfo5","abonnes":"23 k","vuesMed":"42 k","pays":"MX"}],"en":{"quoi":"Photo Editor & AI Art","note":{"note":"4.5","avis":"17.4K"},"prix":{"min":"6.99","max":"69.99"},"comptesUS":63}},{"nom":"Renoza","store":"Renoza - Design d'intérieur","logo":"/media/simulateur/renoza.jpg","comptes":9,"comptesFR":0,"videosSemaine":29,"meilleure":{"vues":"1,4 M","compte":"casa_.design","video":"7706132260000419094"},"note":{"note":"4,6","avis":"5"},"prix":{"min":"7,99","max":"59,99"},"accroches":[{"texte":"NON POSIZIONARE IL LETTO AL CENTRO","vuesTxt":"1,4 M","compte":"casa_.design","comptes":3,"video":"7706132260000419094"},{"texte":"und diese Wohnung hat wirklich die Form des Buchstabens B","vuesTxt":"189 k","compte":"raum_design","comptes":1,"video":"7700936081780362518"},{"texte":"Perché questa camera sembra economica ?","vuesTxt":"45,4 k","compte":"casa_.design","comptes":3,"video":"7705009073288154401"}],"quoi":"Design d'intérieur","reseau":[{"pseudo":"casa_.design","abonnes":"374 k","vuesMed":"48,8 k","pays":"BE"},{"pseudo":"raum_design","abonnes":"15,2 k","vuesMed":"5,7 k","pays":"BE"},{"pseudo":"le_prisme","abonnes":"188 k","vuesMed":"5,1 k","pays":"BE"},{"pseudo":"renozavr_group","abonnes":"1,9 k","vuesMed":"2,1 k","pays":"MD"},{"pseudo":"room_design8","abonnes":"388","vuesMed":"798","pays":"BE"},{"pseudo":"renozalifestyle","abonnes":"13","vuesMed":"205","pays":"BD"}],"en":{"quoi":"AI Interior Design","note":null,"prix":{"min":"7.99","max":"49.99"},"comptesUS":0}},{"nom":"WayShot","store":"WayShot:Aesthetic Photo Editor","logo":"/media/simulateur/wayshot.jpg","comptes":25,"comptesFR":0,"videosSemaine":17,"meilleure":{"vues":"744 k","compte":"chloe.camera","video":"7712361390916259092"},"note":{"note":"4,6","avis":"317"},"prix":{"min":"9,99","max":"149,99"},"accroches":[{"texte":"wdym you’re lana del rey million dollar man 2012 live performance for halloween","vuesTxt":"99 k","compte":"swandollyy","comptes":1,"video":"7703115996411759894"},{"texte":"the way all the coquette girlies will be buying gta 6 just to hear lana del rey talk","vuesTxt":"25,1 k","compte":"swandollyy","comptes":1,"video":"7700332483128200470"},{"texte":"i’m the sweetest girl in town","vuesTxt":"17,5 k","compte":"swandollyy","comptes":1,"video":"7704695494756322582"}],"quoi":"Aesthetic Photo Editor","reseau":[{"pseudo":"_editwithchloe","abonnes":"4,8 k","vuesMed":"114 k","pays":"PH"},{"pseudo":"manfisa_","abonnes":"71,6 k","vuesMed":"30,6 k","pays":"FR"},{"pseudo":"atomyy.aa","abonnes":"11,4 k","vuesMed":"21,7 k","pays":"TH"},{"pseudo":"wayshot_app","abonnes":"42,1 k","vuesMed":"14,8 k","pays":"US"},{"pseudo":"agirlsprivatelife","abonnes":"32,5 k","vuesMed":"10,5 k","pays":"US"},{"pseudo":"mayokalalala","abonnes":"2,8 k","vuesMed":"10,2 k","pays":"JP"}],"en":{"quoi":"Aesthetic Photo Editor","note":{"note":"4.7","avis":"6.9K"},"prix":{"min":"9.99","max":"69.99"},"comptesUS":7}}]},{"nom":"Jalousie et ex","apps":27,"vuesParVideo":4219,"top":[{"nom":"Followpeek","store":"Followpeek: Follow Tracker","logo":"/media/simulateur/followpeek.jpg","comptes":23,"comptesFR":0,"videosSemaine":217,"meilleure":{"vues":"780 k","compte":"amarafindnow","video":"7712709814903655693"},"note":null,"prix":{"min":"7,99","max":"59,99"},"accroches":[{"texte":"Letting go is hard. But, staying with a man who makes you explain every day how you want to be loved is draining.","vuesTxt":"780 k","compte":"amarafindnow","comptes":2,"video":"7712709814903655693"},{"texte":"no revenge because while you were too busy cheating on me i was telling everyone how in love i was with you","vuesTxt":"581 k","compte":"maddygirlsgirl","comptes":1,"video":"7713563652778888479"},{"texte":"i want a cheater to explain to me why they cheated.","vuesTxt":"513 k","compte":"chels.forthegirlies","comptes":1,"video":"7697405626753830152"}],"quoi":"Follow Tracker","reseau":[{"pseudo":"kaylynmarie10","abonnes":"1,7 k","vuesMed":"9 k","pays":"US"},{"pseudo":"amarafindnow","abonnes":"2,5 k","vuesMed":"9 k","pays":"US"},{"pseudo":"maddygirlsgirl","abonnes":"4,8 k","vuesMed":"8 k","pays":"US"},{"pseudo":"mia.girltalkk","abonnes":"2 k","vuesMed":"6,7 k","pays":"US"},{"pseudo":"bayyxoxo_","abonnes":"1,4 k","vuesMed":"5,7 k","pays":"US"},{"pseudo":"caiaaaxoxo","abonnes":"1,1 k","vuesMed":"5,6 k","pays":"US"}],"en":{"quoi":"Follow Tracker","note":{"note":"3.5","avis":"6"},"prix":{"min":"6.99","max":"49.99"},"comptesUS":13}},{"nom":"RecentFollow","store":"Recent Follow","logo":"/media/simulateur/recentfollow.jpg","comptes":39,"comptesFR":0,"videosSemaine":435,"meilleure":{"vues":"1,6 M","compte":"kia.girlhacks","video":"7712825025065225494"},"note":null,"prix":null,"accroches":[{"texte":"When ppl in a relationship for years & never post their partner, then break up, start a new relationship, & immediately flood their feed wit","vuesTxt":"1,6 M","compte":"kia.girlhacks","comptes":2,"video":"7712825025065225494"},{"texte":"I dated a married man without knowing he has a wife. When I found out, I t3rminated the pregnancy and moved on. 9 months later, he contacted","vuesTxt":"804 k","compte":"kia.girlhacks","comptes":1,"video":"7713881978046631190"},{"texte":"Hot take: If this is a safe space to be a hater. I don’t think men should be allowed to be in bad moods. Why are you irritable??? Your hormo","vuesTxt":"216 k","compte":"kia.girlhacks","comptes":1,"video":"7713961248500485398"}],"quoi":"Outil qui affiche les nouveaux abonnements et suivis récents du partenaire pour vérifier sa fidélité","reseau":[{"pseudo":"alex.broreceipts","abonnes":"594","vuesMed":"36,9 k","pays":"US"},{"pseudo":"guada_2204","abonnes":"1,3 k","vuesMed":"11,1 k","pays":"UY"},{"pseudo":"laura45851","abonnes":"859","vuesMed":"9,9 k","pays":"FR"},{"pseudo":"giuligirlcode","abonnes":"494","vuesMed":"8,7 k","pays":"AR"},{"pseudo":"kia.girlhacks","abonnes":"5,7 k","vuesMed":"8,5 k","pays":"GB"},{"pseudo":"maddy.girlhacks","abonnes":"416","vuesMed":"8,5 k","pays":"US"}],"en":{"quoi":"Tool that shows a partner's new follows and recent activity to check their loyalty","note":{"note":"2.0","avis":"4"},"prix":null,"comptesUS":10}},{"nom":"DeepFind","store":"DeepFind AI Search Agent","logo":"/media/simulateur/deepfind.jpg","comptes":17,"comptesFR":0,"videosSemaine":82,"meilleure":{"vues":"1,1 M","compte":"detective.ellie","video":"7713647805046279454"},"note":null,"prix":{"min":"9,99","max":"44,99"},"accroches":[{"texte":"when the stalking is so serious we can’t afford to accidentally press any buttons","vuesTxt":"1,1 M","compte":"detective.ellie","comptes":4,"video":"7713647805046279454"},{"texte":"when I uploaded his picture to the WorldScan app and found out he had a gf","vuesTxt":"216 k","compte":"my.daily.edit","comptes":2,"video":"7698907828529974542"},{"texte":"yeah leaving him is scary but imagine 10 years down the line and you’re still checking the following list of the father to your children","vuesTxt":"39 k","compte":"detective.ellie","comptes":5,"video":"7713604302962494734"}],"quoi":"Outil qui fouille le web pour retrouver les traces numériques et publications d'une personne, par exemple un partenaire ou un ex","reseau":[{"pseudo":"user024562456","abonnes":"2,6 k","vuesMed":"1,6 k","pays":"US"},{"pseudo":"annasdeepdive","abonnes":"276","vuesMed":"1,2 k","pays":"US"},{"pseudo":"khloe.claire6","abonnes":"76","vuesMed":"1,1 k","pays":"DE"},{"pseudo":"maria.datesandtea","abonnes":"368","vuesMed":"954","pays":"FI"},{"pseudo":"my.daily.edit","abonnes":"345","vuesMed":"742","pays":"US"},{"pseudo":"ally63471","abonnes":"93","vuesMed":"734","pays":"US"}],"en":{"quoi":"Tool that searches the web for a person's digital traces and posts, for example a partner or an ex","note":{"note":"4.7","avis":"7.6K"},"prix":{"min":"9.99","max":"39.99"},"comptesUS":14}}]},{"nom":"Bien-être mental","apps":32,"vuesParVideo":1580,"top":[{"nom":"No Contact","store":"No Contact","logo":"/media/simulateur/no-contact.jpg","comptes":26,"comptesFR":0,"videosSemaine":63,"meilleure":{"vues":"1,5 M","compte":"healwith.katara","video":"7703295745717259550"},"note":null,"prix":null,"accroches":[{"texte":"guys I can confirm the November theory is 100% real ·","vuesTxt":"1,5 M","compte":"healwith.katara","comptes":2,"video":"7703295745717259550"},{"texte":"girl to girl, what's the thing you did after a breakup that lowke healed you? i need tips that seriously work · remembering the reality of u","vuesTxt":"988 k","compte":"itsemily2768","comptes":4,"video":"7703386135552167198"},{"texte":"trying not to cry during no contact bc i remembered theres a 3 month rule and im almost there","vuesTxt":"605 k","compte":"healwith.jord","comptes":5,"video":"7699679568805842207"}],"quoi":"App de plan de guérison après une rupture qui accompagne le no contact et le suivi émotionnel au quotidien","reseau":[{"pseudo":"healingwithteesha","abonnes":"2 k","vuesMed":"26,8 k","pays":"GB"},{"pseudo":"itsemily2768","abonnes":"882","vuesMed":"15,7 k","pays":"US"},{"pseudo":"kylie.healingjourney","abonnes":"616","vuesMed":"13,5 k","pays":"PH"},{"pseudo":"karims.journey","abonnes":"8,9 k","vuesMed":"8,6 k","pays":"GB"},{"pseudo":"krissy.single.era","abonnes":"2,6 k","vuesMed":"6 k","pays":"US"},{"pseudo":"heal.with.izzy","abonnes":"464","vuesMed":"5,6 k","pays":"US"}],"en":{"quoi":"Breakup healing plan app that supports no contact and daily emotional tracking","note":{"note":"5.0","avis":"2"},"prix":null,"comptesUS":19}},{"nom":"Daimon","store":"Daimon: Honest Advice","logo":"/media/simulateur/daimon.jpg","comptes":71,"comptesFR":0,"videosSemaine":199,"meilleure":{"vues":"2,6 M","compte":"_alexa.20_","video":"7702767680083856660"},"note":{"note":"4,9","avis":"923"},"prix":{"min":"0,99","max":"9,99"},"accroches":[{"texte":"hình xăm dán thời trang thôi","vuesTxt":"2,6 M","compte":"_alexa.20_","comptes":1,"video":"7702767680083856660"},{"texte":"nurse x (2026) doctor x (2012) doctor x (2026)","vuesTxt":"827 k","compte":"r860169","comptes":1,"video":"7698141495445982484"},{"texte":"bayaran nagih sendiri","vuesTxt":"581 k","compte":"r860169","comptes":1,"video":"7698495726929644852"}],"quoi":"Honest Advice","reseau":[{"pseudo":"r860169","abonnes":"220","vuesMed":"373 k","pays":"ID"},{"pseudo":"_alexa.20_","abonnes":"8,1 k","vuesMed":"280 k","pays":"VN"},{"pseudo":"damohp7","abonnes":"2,9 k","vuesMed":"72,8 k","pays":"JP"},{"pseudo":"heerabutt81","abonnes":"24,6 k","vuesMed":"43,8 k","pays":"IT"},{"pseudo":"wirarin0","abonnes":"63","vuesMed":"42,7 k","pays":"ID"},{"pseudo":"fiannd1","abonnes":"68","vuesMed":"30,5 k","pays":"ID"}],"en":{"quoi":"Honest Advice","note":{"note":"4.9","avis":"96.4K"},"prix":{"min":"0.99","max":"9.99"},"comptesUS":23}},{"nom":"Innie","store":"Innie: Self Discovery & Care","logo":"/media/simulateur/innie.jpg","comptes":29,"comptesFR":1,"videosSemaine":83,"meilleure":{"vues":"2,9 M","compte":"carmen.selfcare","video":"7703160418931330312"},"note":{"note":"4,8","avis":"42"},"prix":{"min":"0,99","max":"149,99"},"accroches":[{"texte":"baddie to baddie, what's something that's made your mental health go from \"i hate my life\" to \"i can't wait for tomorrow\" ??? i don't mean, ","vuesTxt":"2,9 M","compte":"carmen.selfcare","comptes":15,"video":"7703160418931330312"},{"texte":"Ranking ways to get over a breakup · 6. Staying busy · 5. Deleting pictures · 4. Crying · 3. No contact · 2. Blocking them · 1. Innie","vuesTxt":"159 k","compte":"carmen.selfcare","comptes":6,"video":"7703641103785790738"},{"texte":"serious question, how long does it take to heal from the person you talked to every day for years when you thought they would always be part","vuesTxt":"157 k","compte":"kitalksss","comptes":14,"video":"7707358896536522006"}],"quoi":"Self Discovery & Care","reseau":[{"pseudo":"kitalksss","abonnes":"530","vuesMed":"1,5 k","pays":"EE"},{"pseudo":"selfcarewithalexandra","abonnes":"88","vuesMed":"1,5 k","pays":"US"},{"pseudo":"selfcarediariesb","abonnes":"11","vuesMed":"1,3 k","pays":"US"},{"pseudo":"innietalk","abonnes":"4","vuesMed":"1,1 k","pays":"US"},{"pseudo":"wellnesswithvaleriia","abonnes":"18","vuesMed":"1,1 k","pays":"US"},{"pseudo":"kennyselfcare","abonnes":"637","vuesMed":"894","pays":"DE"}],"en":{"quoi":"Self Discovery & Care","note":{"note":"4.9","avis":"1.8K"},"prix":{"min":"0.99","max":"129.99"},"comptesUS":25}}]},{"nom":"Séduction IA","apps":19,"vuesParVideo":18550,"top":[{"nom":"Wing AI","store":"WingAI: Your AI Wingman","logo":"/media/simulateur/wing-ai.jpg","comptes":275,"comptesFR":17,"videosSemaine":1012,"meilleure":{"vues":"765 k","compte":"pixeltales45","video":"7712944738558643478"},"note":{"note":"4,6","avis":"486"},"prix":{"min":"3,99","max":"89,99"},"accroches":[{"texte":"Nolan proposed. The wedding is Saturday.","vuesTxt":"765 k","compte":"pixeltales45","comptes":1,"video":"7712944738558643478"},{"texte":"your half is nine hundred now. landlord raised it","vuesTxt":"479 k","compte":"quicktales528","comptes":1,"video":"7712478635529096470"},{"texte":"Good morning. Before you read anything from Josh","vuesTxt":"170 k","compte":"pixeltales45","comptes":1,"video":"7712219220548783382"}],"quoi":"Your AI Wingman","reseau":[{"pseudo":"chatsvirales","abonnes":"22,2 k","vuesMed":"542 k","pays":"AR"},{"pseudo":"chat.de.medianoche","abonnes":"82,2 k","vuesMed":"255 k","pays":"AR"},{"pseudo":"historias.texteadas","abonnes":"314 k","vuesMed":"226 k","pays":"AR"},{"pseudo":"chatt.historiass","abonnes":"42,9 k","vuesMed":"180 k","pays":"FR"},{"pseudo":"mensajify","abonnes":"230 k","vuesMed":"143 k","pays":"AR"},{"pseudo":"pixeltales45","abonnes":"23,5 k","vuesMed":"89 k","pays":"US"}],"en":{"quoi":"Your AI Wingman","note":{"note":"4.8","avis":"25.8K"},"prix":{"min":"3.99","max":"79.99"},"comptesUS":64}},{"nom":"Rizz App","store":"RIZZ","logo":"/media/simulateur/rizz-app.jpg","comptes":136,"comptesFR":0,"videosSemaine":766,"meilleure":{"vues":"794 k","compte":"textgone","video":"7711412856494787854"},"note":{"note":"4,7","avis":"671"},"prix":{"min":"3,99","max":"99,99"},"accroches":[{"texte":"Why have you liked every picture my girlfriend posted since 2018? Because I've known her way longer than that Cool, stop","vuesTxt":"794 k","compte":"textgone","comptes":2,"video":"7711412856494787854"},{"texte":"you have to save my life in seventeen days","vuesTxt":"434 k","compte":"textgone","comptes":1,"video":"7710282105598545165"},{"texte":"we actually did it. we both graduated caps in the air and everything you know what comes next, right don't say it the wedding, cassie. it's ","vuesTxt":"132 k","compte":"textgone","comptes":1,"video":"7710631659325984014"}],"quoi":"Application qui aide à trouver les mots pour répondre dans une conversation par message avec un crush","reseau":[{"pseudo":"paper.texts","abonnes":"3 k","vuesMed":"310 k","pays":"US"},{"pseudo":"uk27657","abonnes":"2,9 k","vuesMed":"286 k","pays":"GB"},{"pseudo":"universe.texts","abonnes":"6,8 k","vuesMed":"256 k","pays":"US"},{"pseudo":"povestimacabre","abonnes":"11,8 k","vuesMed":"256 k","pays":"HU"},{"pseudo":"okaygesture","abonnes":"151 k","vuesMed":"218 k","pays":"DE"},{"pseudo":"textgenie01","abonnes":"5,3 k","vuesMed":"209 k","pays":"FR"}],"en":{"quoi":"App that helps you find the right words to reply when texting a crush","note":{"note":"4.8","avis":"40.4K"},"prix":{"min":"3.99","max":"99.99"},"comptesUS":60}},{"nom":"Plug AI","store":"Plug AI: Texting Assistant","logo":"/media/simulateur/plug-ai.jpg","comptes":206,"comptesFR":0,"videosSemaine":637,"meilleure":{"vues":"611 k","compte":"reignmedia84","video":"7706220986831473938"},"note":{"note":"4,3","avis":"125"},"prix":{"min":"5,99","max":"69,99"},"accroches":[{"texte":"my ex might text you...","vuesTxt":"74,3 k","compte":"love.xo57","comptes":1,"video":"7711695474968874253"},{"texte":"who is this? why are you saved in my phone as \"Player 2 \"?","vuesTxt":"20,7 k","compte":"j_marshal25","comptes":1,"video":"7712165151692049695"},{"texte":"Clara please don't block this number too","vuesTxt":"15,5 k","compte":"texty.stories.daily","comptes":2,"video":"7712585440259263766"}],"quoi":"Texting Assistant","reseau":[{"pseudo":"reverserizzler","abonnes":"302 k","vuesMed":"248 k","pays":"ZA"},{"pseudo":"azred123","abonnes":"10,3 k","vuesMed":"136 k","pays":"PH"},{"pseudo":"dr.rizziology","abonnes":"14,2 k","vuesMed":"93,7 k","pays":"FR"},{"pseudo":"ray.texts","abonnes":"1 k","vuesMed":"86,8 k","pays":"US"},{"pseudo":"xtext.storyz","abonnes":"6,2 k","vuesMed":"73,7 k","pays":"US"},{"pseudo":"xtext.storiesxs","abonnes":"3,6 k","vuesMed":"62,8 k","pays":"US"}],"en":{"quoi":"Texting Assistant","note":{"note":"4.6","avis":"16.1K"},"prix":{"min":"4.99","max":"59.99"},"comptesUS":59}}]},{"nom":"Rencontres","apps":22,"vuesParVideo":9647,"top":[{"nom":"Hily","store":"Hily: App de dating. Rencontre","logo":"/media/simulateur/hily.jpg","comptes":15,"comptesFR":1,"videosSemaine":16,"meilleure":{"vues":"1,1 M","compte":"lukas.juodkunaitis","video":"7703326532646833410"},"note":{"note":"4,3","avis":"33,9 k"},"prix":{"min":"6,49","max":"27,49"},"accroches":[{"texte":"The whole world can’t be on a career mode, someone’s gotta hold down their la la land arc and be on Hily","vuesTxt":"1,1 M","compte":"lukas.juodkunaitis","comptes":1,"video":"7703326532646833410"},{"texte":"Playing it cool on the outside while internally screaming bc my Hily match just said exactly what I had in mind","vuesTxt":"262 k","compte":"lukas.juodkunaitis","comptes":1,"video":"7703327097254645014"},{"texte":"When you finally get the information you need to move on and get on Hily","vuesTxt":"224 k","compte":"lukas.juodkunaitis","comptes":3,"video":"7703327250644552982"}],"quoi":"App de dating. Rencontre","reseau":[{"pseudo":"lukas.juodkunaitis","abonnes":"99,6 k","vuesMed":"324 k","pays":"US"},{"pseudo":"yungsmexy","abonnes":"40 k","vuesMed":"83,5 k","pays":"US"},{"pseudo":"camilledlg.smr","abonnes":"12 k","vuesMed":"12,8 k","pays":"FR"},{"pseudo":"emilybmontgomery","abonnes":"23,9 k","vuesMed":"5,9 k","pays":"US"},{"pseudo":"majtasyy","abonnes":"2,2 k","vuesMed":"4,4 k","pays":"PL"},{"pseudo":"jexxstar","abonnes":"159 k","vuesMed":"2,4 k","pays":"GB"}],"en":{"quoi":"Meet. Date.","note":{"note":"4.4","avis":"397K"},"prix":{"min":"4.99","max":"24.99"},"comptesUS":8}},{"nom":"MeYo","store":"MeYo : soyez amis","logo":"/media/simulateur/meyo.jpg","comptes":55,"comptesFR":0,"videosSemaine":255,"meilleure":{"vues":"518 k","compte":"imeyokhaela","video":"7706245869338643719"},"note":{"note":"4,7","avis":"102"},"prix":{"min":"0,99","max":"99,99"},"accroches":[{"texte":"my moon my maaaa","vuesTxt":"518 k","compte":"imeyokhaela","comptes":1,"video":"7706245869338643719"},{"texte":"When GTA6 radio plays an absolute masterpiece","vuesTxt":"443 k","compte":"goldmeyo","comptes":1,"video":"7711037110043675926"},{"texte":"Ni idea mana, es diciembre y yo ahorita resuelvo con el candycrush ya después en enero vemos que hacemos","vuesTxt":"156 k","compte":"itsvannygle","comptes":3,"video":"7712174289788620053"}],"quoi":"Soyez amis","reseau":[{"pseudo":"solsitom2","abonnes":"22 k","vuesMed":"317 k","pays":"AR"},{"pseudo":"meyo314","abonnes":"122 k","vuesMed":"37,9 k","pays":"US"},{"pseudo":"imeyokhaela","abonnes":"5,8 k","vuesMed":"15,1 k","pays":"ID"},{"pseudo":"itsvannygle","abonnes":"6,7 k","vuesMed":"13,8 k","pays":"VE"},{"pseudo":"gissellgames","abonnes":"11,4 k","vuesMed":"10,5 k","pays":"EC"},{"pseudo":"goldmeyo","abonnes":"992 k","vuesMed":"10 k","pays":"SE"}],"en":{"quoi":"Be friends","note":{"note":"4.6","avis":"1.4K"},"prix":{"min":"0.99","max":"99.99"},"comptesUS":5}},{"nom":"Taimi","store":"Taimi: Appli de Rencontre LGBT","logo":"/media/simulateur/taimi.jpg","comptes":45,"comptesFR":0,"videosSemaine":176,"meilleure":{"vues":"170 k","compte":"kimbliss_","video":"7711718437667556628"},"note":{"note":"4,2","avis":"7,4 k"},"prix":{"min":"2,99","max":"39,99"},"accroches":[{"texte":"Imagine your best friend being the love of your life","vuesTxt":"170 k","compte":"kimbliss_","comptes":2,"video":"7711718437667556628"},{"texte":"Just had coffee with this amazing guy that I met on Taimi","vuesTxt":"149 k","compte":"jaimedfcarvalho","comptes":10,"video":"7709523379262426400"},{"texte":"Como sonaba cuando tuve que escoger carrera pero lo que yo quería ser era put4","vuesTxt":"108 k","compte":"_juaco_0","comptes":1,"video":"7710368182942354708"}],"quoi":"Appli de Rencontre LGBT","reseau":[{"pseudo":"lilbodybenz","abonnes":"78,2 k","vuesMed":"63,9 k","pays":"US"},{"pseudo":"afelipefitness","abonnes":"75,1 k","vuesMed":"18,8 k","pays":"AR"},{"pseudo":"jaimedfcarvalho","abonnes":"40,3 k","vuesMed":"18,7 k","pays":"DK"},{"pseudo":"curryinlove","abonnes":"44,4 k","vuesMed":"16,9 k","pays":"US"},{"pseudo":"djpedrocarvalho","abonnes":"22,3 k","vuesMed":"16,3 k","pays":"BR"},{"pseudo":"_juaco_0","abonnes":"22,5 k","vuesMed":"13,2 k","pays":"CO"}],"en":{"quoi":"LGBTQ dating app","note":{"note":"4.4","avis":"219K"},"prix":{"min":"0.99","max":"34.99"},"comptesUS":15}}]},{"nom":"Finance","apps":37,"vuesParVideo":4049,"top":[{"nom":"Cashea","store":"Cashea","logo":"/media/simulateur/cashea.jpg","comptes":132,"comptesFR":0,"videosSemaine":752,"meilleure":{"vues":"959 k","compte":"valeriamarquezmakeup","video":"7698429945579638034"},"note":{"note":"5,0","avis":"2"},"prix":null,"accroches":[{"texte":"La catrina más fácil · TATTOOS DE CATRINA","vuesTxt":"959 k","compte":"valeriamarquezmakeup","comptes":1,"video":"7698429945579638034"},{"texte":"QUE PASA SI NO LE PAGAS A","vuesTxt":"889 k","compte":"fagustradamusfr","comptes":2,"video":"7708975628103552288"},{"texte":"El combo mas viral De toda maracaibo Y san francisco!!!","vuesTxt":"598 k","compte":"supermarketayg","comptes":1,"video":"7696931421545368853"}],"quoi":"App de paiement en plusieurs fois pour acheter des produits en magasin au Venezuela","reseau":[{"pseudo":"cashealo123","abonnes":"33 k","vuesMed":"441 k","pays":"VE"},{"pseudo":"cashealo200","abonnes":"63,6 k","vuesMed":"270 k","pays":"VE"},{"pseudo":"valeriamarquezmakeup","abonnes":"747 k","vuesMed":"97,3 k","pays":"VE"},{"pseudo":"arixloyo","abonnes":"108 k","vuesMed":"72,5 k","pays":"VE"},{"pseudo":"luisasesoremprendimiento","abonnes":"22,4 k","vuesMed":"64,5 k","pays":"VE"},{"pseudo":"clermont_store","abonnes":"458 k","vuesMed":"49,9 k","pays":"VE"}],"en":{"quoi":"Buy now, pay later app for in-store purchases in Venezuela","note":{"note":"4.7","avis":"2.2K"},"prix":null,"comptesUS":0}},{"nom":"Bloom","store":"Bloom","logo":"/media/simulateur/bloom.jpg","comptes":32,"comptesFR":0,"videosSemaine":139,"meilleure":{"vues":"1,7 M","compte":"lifewithliaj","video":"7713349147025280270"},"note":{"note":"4,9","avis":"13"},"prix":null,"accroches":[{"texte":"i’m 20 with $2,100 in savings, $198 in checking and $0 in debt, am i fineeee?","vuesTxt":"1,7 M","compte":"lifewithliaj","comptes":22,"video":"7713349147025280270"},{"texte":"had a good day until another couple our age said they have $5k invested and they’re planning a trip to italy. we’re still debating if we sho","vuesTxt":"1,3 M","compte":"madi.andchris","comptes":2,"video":"7697374469198859550"},{"texte":"we're 21 and wanna have 15k saved by summer 2027 give us ur most unhinged ways you've saved money","vuesTxt":"514 k","compte":"investingwithta","comptes":14,"video":"7709587639661235487"}],"quoi":"Application de conseils financiers pour apprendre à gérer son argent, épargner et investir","reseau":[{"pseudo":"beainvests","abonnes":"3,4 k","vuesMed":"9 k","pays":"US"},{"pseudo":"kaitlyn.madeleine","abonnes":"1,2 k","vuesMed":"8,9 k","pays":"US"},{"pseudo":"investedinlyric","abonnes":"554","vuesMed":"8,5 k","pays":"US"},{"pseudo":"itsirisarchive","abonnes":"423","vuesMed":"8,3 k","pays":"US"},{"pseudo":"itsscheyennee","abonnes":"2,3 k","vuesMed":"7,9 k","pays":"US"},{"pseudo":"investingwithta","abonnes":"518","vuesMed":"7,2 k","pays":"US"}],"en":{"quoi":"Financial advice app to learn how to manage money, save and invest","note":{"note":"4.8","avis":"99"},"prix":null,"comptesUS":30}},{"nom":"Bpay by Barita","store":"Bpay by Barita","logo":"/media/simulateur/bpay-by-barita.jpg","comptes":18,"comptesFR":0,"videosSemaine":10,"meilleure":{"vues":"302 k","compte":"iheart.cher","video":"7714019876842507572"},"note":null,"prix":null,"accroches":[{"texte":"Follow and drop some comments guys","vuesTxt":"43,1 k","compte":"paulsimpson.bup","comptes":1,"video":"7699949647250410760"},{"texte":"Low effort vlog:","vuesTxt":"37,2 k","compte":"iheart.cher","comptes":1,"video":"7709004911450541320"},{"texte":"TODAYYYY!!! · Your share","vuesTxt":"32,4 k","compte":"iheart.cher","comptes":1,"video":"7709911131715849480"}],"quoi":"Application de paiement et d'épargne visant à donner accès aux services financiers en Jamaïque","reseau":[{"pseudo":"paulsimpson.ja","abonnes":"59,9 k","vuesMed":"49 k","pays":"JM"},{"pseudo":"iheart.cher","abonnes":"147 k","vuesMed":"29,6 k","pays":"JM"},{"pseudo":"paulsimpson.bup","abonnes":"4,9 k","vuesMed":"5,3 k","pays":"JM"},{"pseudo":"bpayscammeeee","abonnes":"227","vuesMed":"2,7 k","pays":"JM"},{"pseudo":"wrek_it_ralf","abonnes":"1,1 k","vuesMed":"940","pays":"JM"},{"pseudo":"jeremiah.legacy","abonnes":"2,1 k","vuesMed":"856","pays":"JM"}],"en":{"quoi":"Payment and savings app that brings financial services to people in Jamaica","note":{"note":"4.2","avis":"74"},"prix":null,"comptesUS":0}}]},{"nom":"Couple","apps":17,"vuesParVideo":5149,"top":[{"nom":"Couple360","store":"Couple360 – App de couple","logo":"/media/simulateur/couple360.jpg","comptes":43,"comptesFR":0,"videosSemaine":276,"meilleure":{"vues":"927 k","compte":"yanandyanathings","video":"7699407562843901205"},"note":{"note":"4,4","avis":"54"},"prix":{"min":"2,99","max":"44,99"},"accroches":[{"texte":"rich in life because this is my boyfriends lockscreen","vuesTxt":"927 k","compte":"yanandyanathings","comptes":11,"video":"7699407562843901205"},{"texte":"quando o meu mundo colide com o do meu namorado: · 1345 dias vivendo isso..","vuesTxt":"597 k","compte":"couplematsumoto","comptes":1,"video":"7701155082489892103"},{"texte":"\"Us cuddling till we fall asleep?!!\"","vuesTxt":"432 k","compte":"yuyoyouu","comptes":5,"video":"7707985917729869076"}],"quoi":"App de couple","reseau":[{"pseudo":"yuyoyouu","abonnes":"168 k","vuesMed":"10,4 k","pays":"PH"},{"pseudo":"oriiiii9113","abonnes":"1,1 k","vuesMed":"5,8 k","pays":"VE"},{"pseudo":"vapime360","abonnes":"1,2 k","vuesMed":"5,6 k","pays":"MX"},{"pseudo":"takoyakat","abonnes":"217","vuesMed":"4,2 k","pays":"PH"},{"pseudo":"yanandyanathings","abonnes":"4,6 k","vuesMed":"4,1 k","pays":"US"},{"pseudo":"lourdailyheart","abonnes":"1,2 k","vuesMed":"3,2 k","pays":"AR"}],"en":{"quoi":"Couples app","note":{"note":"4.6","avis":"3.7K"},"prix":{"min":"0.59","max":"29.99"},"comptesUS":8}},{"nom":"Love8","store":"Love8 - Appli pour les couples","logo":"/media/simulateur/love8.jpg","comptes":138,"comptesFR":9,"videosSemaine":493,"meilleure":{"vues":"521 k","compte":"solove8___","video":"7711729918475865377"},"note":{"note":"4,5","avis":"1,7 k"},"prix":{"min":"0,99","max":"29,99"},"accroches":[{"texte":"มันน่ารักตรงไหนรู้ไหม ตรงที่เราทั้งคู่เลือกกันและกัน ตั้งแต่ยัง ไม่ได้ตกลงเป็นแฟนกัน","vuesTxt":"451 k","compte":"tynsmx","comptes":1,"video":"7698587787599039765"},{"texte":"หาให้เจอนะ ผู้ชายที่เห็นดอกไม้ แล้วนึกถึงคุณ และไม่ลืมที่จะซื้อติดมือมาฝาก","vuesTxt":"446 k","compte":"tynsmx","comptes":2,"video":"7710860624749792532"},{"texte":"\"Biết mình được thương nên em mới hay nhõng nhẽo. Cả thế giới này có thể bảo em trẻ con, nhưng em biết anh sẽ luôn mỉm cười xoa đầu em.\" · c","vuesTxt":"399 k","compte":"nhii_.love8","comptes":6,"video":"7711360989463153926"}],"quoi":"Appli pour les couples","reseau":[{"pseudo":"mamtv.13","abonnes":"1,1 M","vuesMed":"326 k","pays":"VN"},{"pseudo":"tynsmx","abonnes":"646","vuesMed":"184 k","pays":"TH"},{"pseudo":"love8_allforlove","abonnes":"1,8 k","vuesMed":"130 k","pays":"US"},{"pseudo":"le_lelekk","abonnes":"18,8 k","vuesMed":"113 k","pays":"PH"},{"pseudo":"numnumlove8","abonnes":"1,1 k","vuesMed":"45,3 k","pays":"JP"},{"pseudo":"opal__99","abonnes":"68 k","vuesMed":"42,6 k","pays":"TH"}],"en":{"quoi":"App for Couples","note":{"note":"4.6","avis":"8.4K"},"prix":{"min":"1.99","max":"39.99"},"comptesUS":29}},{"nom":"Yope","store":"yope : jeu social entre amis","logo":"/media/simulateur/yope.jpg","comptes":171,"comptesFR":0,"videosSemaine":1290,"meilleure":{"vues":"2,2 M","compte":"virgi.lifestyle","video":"7713045439079107862"},"note":{"note":"4,6","avis":"8,8 k"},"prix":{"min":"3,99","max":"3,99"},"accroches":[{"texte":"mi ex me bloqueo asi que le mande un ultimo recuerdito","vuesTxt":"540 k","compte":"yis.lifestyle","comptes":6,"video":"7706770572331535668"},{"texte":"con ơi xử nữ thì đừng thiên bình song tử mẹ mừng cho con · gửi đến bạch dương:","vuesTxt":"356 k","compte":"hdhuy_","comptes":1,"video":"7708759300587523335"},{"texte":"Em trao anh quan silít màu xanh","vuesTxt":"292 k","compte":"taisuan","comptes":1,"video":"7710136034213858581"}],"quoi":"Jeu social entre amis","reseau":[{"pseudo":"joseppppp0_","abonnes":"155 k","vuesMed":"132 k","pays":"ID"},{"pseudo":"dndrhma05","abonnes":"272 k","vuesMed":"109 k","pays":"ID"},{"pseudo":"ushna353","abonnes":"12,6 k","vuesMed":"43,2 k","pays":"BD"},{"pseudo":"taisuan","abonnes":"401 k","vuesMed":"33,3 k","pays":"VN"},{"pseudo":"notzabir","abonnes":"2 k","vuesMed":"32,9 k","pays":"BD"},{"pseudo":"annaaa147_","abonnes":"20 k","vuesMed":"31,1 k","pays":"VN"}],"en":{"quoi":"Friends-only photos","note":{"note":"4.7","avis":"11.5K"},"prix":{"min":"3.99","max":"3.99"},"comptesUS":22}}]}]};
    const NICHES = DATA.niches;
    const NNBSP = " ", NBSP = " ";
    const AMOUNTS = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000];
    const QUICK = [1000, 3000, 5000, 10000];
    const TIMES = [{ v: 30, label: $T("30 min", "30 min"), vids: 1 }, { v: 60, label: $T("1 h", "1 hr"), vids: 3 }, { v: 120, label: $T("2 h", "2 hrs"), vids: 6 }, { v: 180, label: $T("3 h +", "3+ hrs"), vids: 9 }];
    const BUDGETS = [{ v: "0", label: $T("0 €", "$0"), coins: 1 }, { v: "lt100", label: $T("Moins de 100 €", "Under $100"), coins: 2 }, { v: "100-500", label: $T("100 à 500 €", "$100–$500"), coins: 3 }, { v: "gt500", label: $T("Plus de 500 €", "Over $500"), coins: 4 }];
    const CODES = ["non", "outils", "oui"];
    const MARKETS = ["FR", "US", "GB", "ES", "BR", "ALL"];
    const RADAR_BIG = [{ l: 66.5, t: 26.3, d: 0.5 }, { l: 66.3, t: 78.3, d: 1.2 }, { l: 25.8, t: 56.5, d: 1.9 }];
    const RADAR_SMALL = [{ l: 16.7, t: 30.8, d: 0.25 }, { l: 43.1, t: 31, d: 0.6 }, { l: 85.8, t: 29.3, d: 0.9 }, { l: 90.8, t: 42.9, d: 1.4 }, { l: 35.9, t: 88.8, d: 2.1 }, { l: 16.9, t: 77.9, d: 2.5 }];
    const PARTICLES = Array.from({ length: 24 }, (_, i) => {
      const a = i * (360 / 24) + ((i * 37) % 11) - 5;
      const r = 140 + ((i * 53) % 90);
      const sz = 6 + ((i * 7) % 6);
      const c = ["#4C9AFF", "#0B6FE0", "#7CC4FF"][i % 3];
      return { st: "--a: " + a.toFixed(1) + "deg; --r: " + r + "px; --s: " + sz + "px; --c: " + c + "; animation-delay: " + ((i % 4) * 30) + "ms;" };
    });

    function grp(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, LANG() === "en" ? "," : NNBSP); }
    function fr(x, d) { let s = x.toFixed(d); if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, ""); return LANG() === "en" ? s : s.replace(".", ","); }
    function fmtDur(m) { const h = Math.floor(m / 60), r = m % 60; if (!h) return r + NBSP + "min"; if (LANG() === "en") return h + "h" + (r ? NBSP + r + "m" : ""); return h + NBSP + "h" + (r ? NBSP + String(r).padStart(2, "0") : ""); }
    function parseV(t) {
      if (!t) return 0;
      const m = String(t).replace(/\s/g, "").match(/^([\d,]+)([kM]?)$/);
      if (!m) return 0;
      const x = parseFloat(m[1].replace(",", "."));
      return m[2] === "M" ? x * 1e6 : m[2] === "k" ? x * 1e3 : x;
    }
    function vuesTxt(t) { if (LANG() === "en") return NUM(String(t)).replace(/\s/g, "") + " views"; const s = String(t).replace(/\s/g, NBSP); return /M$/.test(s) ? s + " de vues" : s + " vues"; }
    function clean(t) {
      return String(t || "")
        .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{FE0E}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu, "")
        .replace(/\s+/g, " ").replace(/\s+([,.;:…])/g, "$1").trim();
    }
    function bgOf(u) { return u ? "background-image: url(" + u + ");" : ""; }
    // Le lecteur TikTok de la fiche vidéo de l'app (src/app/pages/MVideo.js), sans lecture automatique.
    function embed(id) { return /^\d+$/.test(String(id || "")) ? "https://www.tiktok.com/player/v1/" + id + "?rel=0&description=0&music_info=0&native_context_menu=0" : ""; }
    function profil(p) { return /^[A-Za-z0-9._]{1,64}$/.test(String(p || "")) ? "https://www.tiktok.com/@" + p : ""; }
    // Le relevé coupe les accroches à 140 caractères : on coupe au dernier mot, avec « … ».
    function cut(t) {
      if (t.length < 140) return t;
      const sp = t.lastIndexOf(" ", 139);
      return t.slice(0, sp > 80 ? sp : 139).replace(/[\s,.;:·\-–—]+$/, "") + "…";
    }
    // « 15,8 k abonnés », « 6,2 M d’abonnés », « 1 abonné ».
    function count(v, one, many, deMany) {
      const s = String(v == null ? "" : v).trim();
      if (!s) return "";
      if (LANG() === "en") return NUM(s).replace(/\s/g, "") + NBSP + (parseV(s) === 1 ? one : many).replace(/ /g, NBSP);
      const n = s.replace(/\s/g, NBSP);
      if (/M$/.test(n)) return n + NBSP + deMany.replace(/ /g, NBSP);
      return n + NBSP + (parseV(s) <= 1 ? one : many).replace(/ /g, NBSP);
    }
    const REGIONS = {};
    function paysNom(c) {
      const k = String(c || "").toUpperCase();
      if (!/^[A-Z]{2}$/.test(k)) return "";
      const l = LANG();
      try { REGIONS[l] = REGIONS[l] || new Intl.DisplayNames([l], { type: "region" }); return REGIONS[l].of(k) || k; } catch (e) { return k; }
    }
    function range(n) { return Array.from({ length: n }, (_, i) => i); }
    function plural(n, one, many) { return n + " " + ((LANG() === "en" ? n !== 1 : n > 1) ? many : one); }

    const ALL_TOP = NICHES.reduce((acc, n) => acc.concat(n.top), []).filter((a) => a.meilleure)
      .sort((a, b) => parseV(b.meilleure.vues) - parseV(a.meilleure.vues)).slice(0, 3);
    const ALL = { nom: "toutes les niches", apps: 1156, vuesParVideo: 7400, top: ALL_TOP, all: true };
    return { DATA, NICHES, NNBSP, NBSP, AMOUNTS, QUICK, TIMES, BUDGETS, CODES, MARKETS, RADAR_BIG, RADAR_SMALL, PARTICLES, grp, fr, fmtDur, parseV, vuesTxt, clean, bgOf, embed, profil, cut, count, paysNom, range, plural, ALL_TOP, ALL, tr, trd, LANG, NUM };
  })();

  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") par la phrase dans la langue de la page.
  tr = $tr;
  lang = $lang(); // la langue de la page (src/i18n.js)

  constructor(p) {
    super(p);
    const { AMOUNTS } = this.constructor.K;
    this.state = {
      step: 1, prevStep: 1, amount: 3000, niche: "Santé et physique", time: 120, budget: "lt100", code: "non", market: this.lang === "en" ? "US" : "FR",
      app: 0, showCalc: false, paywallOpen: false, pwOut: false, sheet: false, shOut: false, leaving: false, leaveY: 380,
      armed: false, picked: false, touched: false, ripple: null, bump: 0, phase: 0, seen: {}, scrolled: false, hookHit: -1, hookN: 0,
    };
    this.timers = [];
    this.pending = [];
    this.rip = 0;
    this.scrollRef = (el) => {
      this.scroller = el || null;
      if (el) { this.ensureIO(); const p = this.pending; this.pending = []; p.forEach((x) => this.observe(x)); }
    };
    this.rvRef = (el) => { if (el) this.observe(el); };
    this.onScroll = (e) => {
      const sc = !!(e && e.currentTarget && e.currentTarget.scrollTop > 6);
      if (sc !== this.state.scrolled) this.setState({ scrolled: sc });
    };
    this.onAmount = (e) => {
      const i = Math.max(0, Math.min(10, Number(e.target.value) || 0));
      if (AMOUNTS[i] === this.state.amount) return;
      this.setState({ amount: AMOUNTS[i], bump: this.state.bump + 1, ripple: null, touched: true });
    };
    this.back = () => { const s = this.state.step; if (s === 9) this.go(8); else if (s > 1 && s <= 6) this.go(s - 1); };
    this.restart = () => this.go(1);
    this.next = () => { const s = this.state.step; if (s >= 1 && s <= 6) this.go(s + 1); };
    this.toggleCalc = () => this.setState({ showCalc: !this.state.showCalc });
    this.openPaywall = () => { if (this.isPaywall()) this.setState({ paywallOpen: true, pwOut: false }); };
    this.closePaywall = () => {
      if (!this.state.paywallOpen || this.state.pwOut) return;
      this.setState({ pwOut: true });
      this.later(() => this.setState({ paywallOpen: false, pwOut: false }), this.rm ? 0 : 220);
    };
    // Résultat : la meilleure vidéo de l'app en clair, dans une feuille qui monte du bas (croix, fond ou Échap).
    this.openSheet = () => {
      try { this.sheetFrom = document.activeElement; } catch (e) { this.sheetFrom = null; }
      this.setState({ sheet: true, shOut: false });
    };
    this.closeSheet = () => {
      if (!this.state.sheet || this.state.shOut) return;
      this.setState({ shOut: true });
      this.later(() => {
        this.setState({ sheet: false, shOut: false });
        const el = this.sheetFrom; this.sheetFrom = null;
        if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { /* rien */ } }
      }, this.rm ? 0 : 260);
    };
    this.onSheetKey = (e) => { if (e && e.key === "Escape") { e.preventDefault(); this.closeSheet(); } };
    this.sheetX = (el) => { if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { /* rien */ } } };
    this.nextApp = () => { const n = this.sortedApps(this.nicheData()).length || 1; this.go(9, { app: ((this.state.app || 0) + 1) % n }); };
    this.toPlan = () => this.go(8);
  }

  componentDidMount() {
    try { this.rm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { this.rm = false; }
    this.onEnter(this.state.step);
  }
  componentWillUnmount() {
    this.clearTimers();
    clearTimeout(this.pickT);
    if (this.io) this.io.disconnect();
  }

  later(fn, ms) { const t = setTimeout(() => { this.timers = this.timers.filter((x) => x !== t); fn(); }, ms); this.timers.push(t); return t; }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }
  isPaywall() { return this.props.paywall ?? true; }

  ensureIO() {
    if (this.io || this.noIO) return;
    if (typeof IntersectionObserver === "undefined") { this.noIO = true; return; }
    this.io = new IntersectionObserver((entries) => {
      const add = {}; let any = false;
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const k = en.target.getAttribute("data-rv");
        if (k && !this.state.seen[k]) { add[k] = true; any = true; }
        this.io.unobserve(en.target);
      });
      if (any) this.setState({ seen: Object.assign({}, this.state.seen, add) });
    }, { root: this.scroller || null, rootMargin: "0px 0px -8% 0px", threshold: 0 });
  }
  observe(el) {
    if (this.noIO) { const k = el.getAttribute("data-rv"); if (k && !this.state.seen[k]) this.setState({ seen: Object.assign({}, this.state.seen, { [k]: true }) }); return; }
    if (!this.scroller) { this.pending.push(el); return; }
    this.ensureIO();
    if (this.io) this.io.observe(el);
    else { const k = el.getAttribute("data-rv"); if (k) this.setState({ seen: Object.assign({}, this.state.seen, { [k]: true }) }); }
  }

  go(n, patch) {
    if (this.state.leaving) return;
    this.clearTimers();
    clearTimeout(this.pickT);
    const sc = this.scroller;
    const y = sc ? sc.scrollTop + 380 : 380;
    this.setState({ leaving: true, leaveY: y, paywallOpen: false, pwOut: false, sheet: false, shOut: false });
    const swap = () => {
      if (this.io) this.io.disconnect();
      if (this.scroller) this.scroller.scrollTop = 0;
      const base = Object.assign({ leaving: false, picked: false, touched: false, ripple: null, showCalc: false, scrolled: false, phase: 0, seen: {}, armed: false, hookHit: -1 }, patch || {});
      if (n === this.state.step) {
        this.setState(Object.assign(base, { step: 0, prevStep: n }));
        this.later(() => { this.setState({ step: n }); this.onEnter(n); }, 40);
      } else {
        this.setState(Object.assign(base, { step: n, prevStep: n }));
        this.onEnter(n);
      }
    };
    this.later(swap, this.rm ? 0 : 300);
  }

  onEnter(n) {
    const at = n === 1 ? 420 : n === 8 ? 320 : 260;
    this.later(() => this.setState({ armed: true }), this.rm ? 0 : at);
    if (n === 7) this.runCalc();
  }

  runCalc() {
    const f = this.rm ? 0 : 1;
    this.later(() => this.setState({ phase: 1 }), 1100 * f);
    this.later(() => this.setState({ phase: 2 }), 2000 * f);
    this.later(() => this.setState({ phase: 3 }), 2800 * f);
    this.later(() => this.setState({ phase: 4 }), 2960 * f);
    this.later(() => this.go(8), this.rm ? 1200 : 4500);
  }

  rippleFrom(e, key) {
    const el = e && e.currentTarget;
    if (!el || !el.getBoundingClientRect) return null;
    const r = el.getBoundingClientRect();
    const w = el.offsetWidth || r.width || 1, h = el.offsetHeight || r.height || 1;
    const k = r.width ? r.width / w : 1;
    let x = w / 2, y = h / 2;
    if (e.detail !== 0 && (e.clientX || e.clientY)) { x = (e.clientX - r.left) / k; y = (e.clientY - r.top) / k; }
    x = Math.max(0, Math.min(w, x)); y = Math.max(0, Math.min(h, y));
    const size = 2 * Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    this.rip += 1;
    return { key, n: this.rip, x, y, size };
  }

  choose(group, val, e) {
    if (this.state.leaving) return;
    const rp = this.rippleFrom(e, group + ":" + val);
    if (group === "amount") {
      this.setState({ amount: val, ripple: rp, touched: true, bump: val === this.state.amount ? this.state.bump : this.state.bump + 1 });
      return;
    }
    this.setState({ [group]: val, ripple: rp, picked: true, touched: true });
    clearTimeout(this.pickT);
    const from = this.state.step;
    this.pickT = setTimeout(() => { this.pickT = null; if (this.state.step === from) this.go(from + 1); }, this.rm ? 200 : 650);
  }

  tapHook(i) { this.setState({ hookHit: i, hookN: this.state.hookN + 1 }); }

  nicheData() {
    const { NICHES, ALL } = this.constructor.K;
    const s = this.state;
    if (s.niche === "all") return ALL;
    return NICHES.find((n) => n.nom === s.niche) || NICHES[1];
  }
  // Une app des données, telle que la page la montre : sur le site anglais, sa fiche App Store américaine (sous-titre, note,
  // prix en dollars) ; partout, ses comptes américains (relevé du 01/12/2026, DATA.releveUS).
  local(a) {
    const en = this.lang === "en" && a.en ? { quoi: a.en.quoi, note: a.en.note, prix: a.en.prix } : {};
    return Object.assign({}, a, en, { comptesUS: a.en ? a.en.comptesUS : 0 });
  }
  sortedApps(nd) {
    const k = this.state.market === "FR" ? "comptesFR" : this.state.market === "US" ? "comptesUS" : null;
    return nd.top.map((a) => this.local(a)).sort((a, b) => k
      ? ((b[k] || 0) - (a[k] || 0)) || ((b.videosSemaine || 0) - (a.videosSemaine || 0))
      : ((b.videosSemaine || 0) - (a.videosSemaine || 0)));
  }
  plan(nd) {
    const { fmtDur } = this.constructor.K;
    const s = this.state, A = s.amount, vpv = nd.vuesParVideo;
    const vMin = A / 3.5 * 1000, vMax = A / 2.5 * 1000;
    const mn = Math.max(1, Math.round(vMin / vpv / 30));
    const mx = Math.max(mn, Math.ceil(vMax / vpv / 30), 1);
    const comptes = Math.max(1, Math.ceil(mx / 3));
    // tConseil = moyenne(mini, maxi) × 20 min, arrondi à la demi-heure.
    const tmin = Math.max(30, Math.round(((mn + mx) / 2) * 20 / 30) * 30);
    const cap = Math.floor(s.time / 20);
    const manque = Math.max(0, mn - cap);
    const crea = Math.ceil(manque / 2); // hypothèse : une créatrice fait 2 vidéos par jour
    const cout = manque * 5 * 30;
    let kind;
    if (manque === 0) kind = "A";
    // « Plus de 500 € » : sans plafond ; « 100 à 500 € » : les créatrices doivent tenir dans 500 €.
    else if (s.budget === "gt500" || (s.budget === "100-500" && cout <= 500)) kind = "B";
    else kind = "C";
    const creaTxt = crea === 1 ? $T("une créatrice", "one creator") : $T("{n} créatrices", "{n} creators", { n: crea });
    const verdict = kind === "A" ? $T("Faisable avec ton temps", "Doable with the time you have") : kind === "B" ? $T("Faisable avec {c}", "Doable with {c}", { c: creaTxt }) : $T("Trop juste avec {d}", "Too tight with {d}", { d: fmtDur(s.time) });
    // 2e pastille : jamais plus de 10 h affichées.
    const pillTime = kind === "A" || (kind === "C" && tmin <= 600);
    return { A, vpv, vMin, vMax, mn, mx, comptes, tmin, cap, manque, crea, cout, kind, verdict, ok: kind !== "C", pillTime, perAcc: Math.max(1, Math.ceil(mx / comptes)) };
  }
  viewsTxt(a, b) {
    const { NBSP, fr, LANG } = this.constructor.K;
    if (LANG() === "en") {
      if (b >= 1e6) { const f = (v) => { const m = v / 1e6; return m < 1 ? fr(m, 2) : fr(m, 1); }; return f(a) + "–" + f(b) + "M views"; }
      return Math.round(a / 1000) + "–" + Math.round(b / 1000) + "K views";
    }
    if (b >= 1e6) { const f = (v) => { const m = v / 1e6; return m < 1 ? fr(m, 2) : fr(m, 1); }; return f(a) + " à " + f(b) + NBSP + "M de vues"; }
    return Math.round(a / 1000) + " à " + Math.round(b / 1000) + NBSP + "k vues";
  }

  roller(str, tpl, armed, delay) {
    const chars = Array.from(str);
    const T = Array.from(tpl || str.replace(/\d/g, "#"));
    const flat = [{ isD: false, isS: true, ch: str, cls: "kpm-sl kpm-sep", st: "" }];
    if (chars.length > T.length) return flat;
    const pad = T.length - chars.length;
    for (let i = 0; i < chars.length; i++) { if (/\d/.test(chars[i]) !== (T[pad + i] === "#")) return flat; }
    return T.map((t, i) => {
      const on = i >= pad;
      const ch = on ? chars[i - pad] : "";
      const isD = t === "#";
      const k = T.length - 1 - i;
      // Avant armement, la colonne montre déjà le bon chiffre un tour plus haut : à l'armement elle fait un tour complet.
      const d = isD && on ? Number(ch) + (armed ? 0 : 10) : 0;
      return {
        isD, isS: !isD,
        ch: isD || t === "_" ? "" : (on ? ch : t),
        cls: "kpm-sl" + (isD ? " is-d" : t === "_" ? " kpm-gap" : " kpm-sep") + (on ? "" : " is-off"),
        st: "transform: translateY(" + (-d) + "em); transition-delay: " + ((delay || 0) + k * 45) + "ms;",
      };
    });
  }

  opt(group, val, i, iBase, base) {
    const s = this.state;
    const sel = s[group] === val;
    const key = group + ":" + val;
    const rp = s.ripple && s.ripple.key === key ? s.ripple : null;
    const ii = iBase + i;
    const hd = s.touched ? 0 : ii * 55 + 80 + 560;
    return {
      sel, aria: sel ? "true" : "false",
      cls: (base || "kpm-opt") + (sel ? " is-sel" : "") + (sel && rp ? " is-hit" : ""),
      wrapStyle: "--i: " + ii + "; --hd: " + hd + "ms; --hf: " + (s.touched ? 0 : ii * 55 + 240) + "ms;",
      rA: !!rp && rp.n % 2 === 0, rB: !!rp && rp.n % 2 === 1,
      rStyle: rp ? "left: " + (rp.x - rp.size / 2).toFixed(1) + "px; top: " + (rp.y - rp.size / 2).toFixed(1) + "px; width: " + rp.size.toFixed(1) + "px; height: " + rp.size.toFixed(1) + "px;" : "",
      pick: (e) => this.choose(group, val, e),
    };
  }

  rv(k, extra) { return "kpm-rv" + (extra ? " " + extra : "") + (this.state.seen[k] ? " is-seen" : ""); }

  renderVals() {
    const { NICHES, NNBSP, NBSP, AMOUNTS, QUICK, TIMES, BUDGETS, CODES, MARKETS, RADAR_BIG, RADAR_SMALL, PARTICLES, grp, fmtDur, vuesTxt, clean, bgOf, embed, profil, cut, count, paysNom, range, plural, trd, LANG, NUM } = this.constructor.K;
    const tr = this.tr;
    const en = this.lang === "en";
    const s = this.state;
    const pw = this.isPaywall();
    const step = s.step;
    const shown = step || s.prevStep || 1;
    const nd = this.nicheData();
    const apps = this.sortedApps(nd);
    const nTop = apps.length;
    const P = this.plan(nd);
    const v = {};
    for (let i = 1; i <= 9; i++) v["isStep" + i] = step === i;
    v.paywall = pw; v.film = !pw;
    v.scrollRef = this.scrollRef; v.rvRef = this.rvRef; v.onScroll = this.onScroll;
    v.stageCls = "kpm-stage" + (s.leaving ? " is-leaving" : "");
    v.stageStyle = "transform-origin: 50% " + Math.round(s.leaveY || 380) + "px;";
    v.headCls = "kpm-head" + (s.scrolled ? " is-scrolled" : "");
    v.dotsStyle = "transform: translate(" + (-shown * 5) + "px, " + (-shown * 8) + "px);";
    v.segs = range(6).map((i) => {
      const q = i + 1;
      let c = "kpm-seg";
      if (shown >= 7 || q < shown) c += " is-done";
      else if (q === shown) c += " is-cur";
      return { cls: c };
    });
    v.progNow = String(Math.min(6, shown));
    v.hasBack = (shown >= 2 && shown <= 6) || shown === 9;
    v.backLabel = shown === 9 ? $T("Retour au plan", "Back to my plan") : $T("Question précédente", "Previous question");
    // Les questions, mot par mot (--w : rang du mot pour l'animation) : l'ordre des mots change avec la langue.
    const words = (q) => q.split(" ").map((w, i) => ({ w: w, sp: i ? " " : "", st: "--w: " + i + ";" }));
    v.qw1 = words($T("Combien tu veux gagner par mois ?", "How much do you want to make a month?"));
    v.qw2 = words($T("Quelle niche te parle ?", "Which niche speaks to you?"));
    v.qw3 = words($T("Combien de temps par jour ?", "How much time per day?"));
    v.qw4 = words($T("Ton budget par mois ?", "Your monthly budget?"));
    v.qw5 = words($T("Tu sais coder ?", "Can you code?"));
    v.qw6 = words($T("Où tu veux lancer ?", "Where do you want to launch?"));
    v.back = this.back; v.restart = this.restart; v.next = this.next;
    v.groupCls = s.picked ? "has-picked" : "";

    // 1 — Montant
    const ai = Math.max(0, AMOUNTS.indexOf(s.amount));
    v.amtIdx = ai;
    v.rangeStyle = "--p: " + (ai / 10) + ";";
    v.rangeCls = "kpm-range" + (s.bump ? (s.bump % 2 ? " kpm-tA" : " kpm-tB") : "");
    v.numCls = "kpm-roll kpm-num" + (s.bump ? (s.bump % 2 ? " kpm-bA" : " kpm-bB") : "");
    v.numStyle = "--k: " + (s.amount >= 10000 ? "var(--kbig)" : 1) + ";";
    v.amtRoll = this.roller(grp(s.amount), en ? "##,###" : "##_###", s.armed, 0);
    v.dayRoll = this.roller(grp(Math.round(s.amount / 30)), en ? "#,###" : "#_###", s.armed, 160);
    v.amtText = $T("{n} € par mois", "${n} a month", { n: grp(s.amount) });
    v.amtSr = $T("{n} €", "${n}", { n: grp(s.amount) });
    v.daySr = $T("{n} €", "${n}", { n: grp(Math.round(s.amount / 30)) });
    v.usd = en; v.eur = !en;
    v.onAmount = this.onAmount;
    v.quick = QUICK.map((a, i) => Object.assign(this.opt("amount", a, i, 5), { label: $T("{n} €", "${n}", { n: grp(a) }) }));
    v.toStep2 = () => this.go(2);

    // 2 — Niche
    v.nicheItems = NICHES.map((n, i) => {
      const o = this.opt("niche", n.nom, i, 2, "kpm-opt kpm-tile");
      o.nom = trd(n.nom);
      o.logos = n.top.slice(0, 3).map((a, j) => ({ bg: bgOf(a.logo), st: "--j: " + j + "; --r: " + [-10, 0, 10][j] + "deg; z-index: " + (3 - j) + ";" }));
      // 3 colonnes : une dernière tuile seule sur sa ligne prendrait toute la largeur.
      if (i === NICHES.length - 1 && NICHES.length % 3 === 1) o.wrapStyle += " grid-column: 1 / -1;";
      return o;
    });
    v.nsp = this.opt("niche", "all", NICHES.length, 2, "kpm-nsp");

    // 3 — Temps
    v.timeItems = TIMES.map((t, i) => {
      const o = this.opt("time", t.v, i, 2, "kpm-opt kpm-tcard");
      o.label = t.label;
      o.sub = plural(t.vids, $T("vidéo par jour", "video a day"), $T("vidéos par jour", "videos a day"));
      o.sr = t.label + ", " + o.sub;
      o.subStyle = "--n: " + t.vids + ";";
      o.thumbs = range(t.vids).map((j) => ({ st: "--j: " + j + ";" }));
      return o;
    });

    // 4 — Budget
    v.budgetItems = BUDGETS.map((b, i) => {
      const o = this.opt("budget", b.v, i, 2, "kpm-opt kpm-bcard");
      o.label = b.label;
      o.coins = range(b.coins).map((j) => ({ cls: "kpm-coin" + (j === b.coins - 1 ? " is-top" : ""), st: "--j: " + j + "; z-index: " + (j + 1) + ";" }));
      return o;
    });

    // 5 — Code / 6 — Marché
    CODES.forEach((c, i) => { v["cd" + i] = this.opt("code", c, i, 2, "kpm-opt kpm-crow"); });
    MARKETS.forEach((m, i) => { v["mk" + i] = this.opt("market", m, i, 2, "kpm-opt kpm-mcard"); });

    // 7 — Calcul
    const ph = s.phase || 0;
    const cnt = ph >= 4 ? nTop : ph >= 1 ? nd.apps : 653;
    v.calcRollA = this.roller(String(cnt), "###", true, 0);
    v.calcRollB = this.roller(String(ph >= 4 ? nTop : nd.apps), "###", true, 0);
    v.lineACls = "kpm-lineA kpm-c7f" + (ph >= 3 ? " is-out" : "");
    v.phase3 = ph >= 3;
    v.burst = ph >= 4;
    v.foundWord = nTop > 1 ? $T("apps trouvées", "apps found") : $T("app trouvée", "app found");
    v.foundSr = String(nTop);
    v.ck0 = "kpm-ckli" + (ph >= 1 ? " is-done" : "");
    v.ck1 = "kpm-ckli" + (ph >= 2 ? " is-done" : "");
    v.ck2 = "kpm-ckli" + (ph >= 3 ? " is-done" : "");
    v.calcPct = String(Math.min(100, ph * 25));
    v.radarBig = apps.slice(0, 3).map((a, i) => {
      const b = RADAR_BIG[i];
      return {
        bg: bgOf(a.logo),
        st: "left: " + b.l + "%; top: " + b.t + "%; width: 40px; height: 40px; margin: -20px 0 0 -20px; animation-delay: " + b.d + "s;",
        pingSt: "animation-delay: " + (b.d + 0.2) + "s;",
        ping2St: "animation-delay: " + (b.d + 1.2) + "s;",
        imgCls: "kpm-rbig kpm-img" + (ph >= 4 ? " is-found" : ""),
      };
    });
    const bigSet = {};
    apps.forEach((a) => { bigSet[a.logo] = 1; });
    v.radarSmall = NICHES.filter((n) => nd.all || n.nom !== nd.nom).map((n) => n.top[0] && n.top[0].logo).filter((l) => l && !bigSet[l]).slice(0, 6)
      .map((l, i) => { const b = RADAR_SMALL[i]; return { bg: bgOf(l), st: "left: " + b.l + "%; top: " + b.t + "%; width: 22px; height: 22px; margin: -11px 0 0 -11px; animation-delay: " + b.d + "s;" }; });
    v.particles = PARTICLES;

    // 8 — Résultat
    v.resRollMin = this.roller(String(P.mn), "###", s.armed, 0);
    v.resRollMax = this.roller(String(P.mx), "###", s.armed, 90);
    v.resRange = P.mn !== P.mx;
    v.resSr = v.resRange ? $T("{a} à {b}", "{a} to {b}", { a: P.mn, b: P.mx }) : String(P.mn);
    v.resUnit = (en ? P.mx !== 1 : P.mx > 1) ? $T("vidéos par jour", "videos a day") : $T("vidéo par jour", "video a day");
    const nd8 = String(P.mn).length + (v.resRange ? String(P.mx).length : 0);
    const fs8 = nd8 <= 2 ? 80 : nd8 === 3 ? 76 : nd8 === 4 ? 66 : nd8 === 5 ? 56 : 50;
    v.resNumStyle = "font-size: " + fs8 + "px;";
    v.resAStyle = "font-size: " + Math.round(fs8 * 0.45) + "px; margin: " + Math.round(fs8 * 0.26) + "px " + Math.round(fs8 * 0.15) + "px 0 " + Math.round(fs8 * 0.1) + "px;";
    v.comptesTxt = plural(P.comptes, $T("compte", "account"), $T("comptes", "accounts"));
    // 2e pastille : A -> temps conseillé ; B -> coût des créatrices ; C -> temps conseillé (≤ 10 h) sinon nombre de créatrices.
    v.pill2Cost = P.kind === "B";
    v.pill2Time = P.pillTime; v.pill2Crea = !P.pillTime && !v.pill2Cost;
    v.pill2Txt = v.pill2Cost ? $T("{n} € par mois", "${n} a month", { n: grp(P.cout) }) : P.pillTime ? $T("{d} par jour", "{d} a day", { d: fmtDur(P.tmin) }) : plural(P.crea, $T("créatrice", "creator"), $T("créatrices", "creators"));
    v.verdict = P.verdict; v.vOk = P.ok; v.vWarn = !P.ok;
    v.calcCls = "kpm-acc" + (s.showCalc ? " is-open" : "");
    v.calcAria = s.showCalc ? "true" : "false";
    v.toggleCalc = this.toggleCalc;
    v.calc1 = $T("{n} € ÷ 2,50 à 3,50 € pour 1 000 vues", "${n} ÷ $2.50–$3.50 per 1,000 views", { n: grp(P.A) });
    v.calc2 = $T("= {v} par mois", "= {v} a month", { v: this.viewsTxt(P.vMin, P.vMax) });
    v.calc3 = $T("÷ {n} vues par vidéo ÷ 30 jours", "÷ {n} views per video ÷ 30 days", { n: grp(P.vpv) });
    v.calc4 = "= " + v.resSr + " " + v.resUnit;
    v.calcCrea = P.kind !== "A";
    v.calc5 = $T("Créatrices : {m} × 5 € × 30 = {n} € par mois", "Creators: {m} × $5 × 30 = ${n} a month", { m: P.manque, n: grp(P.cout) });
    v.nApps = nTop;
    const a0 = apps[0];
    const best0 = a0.meilleure ? embed(a0.meilleure.video) : "";
    v.f = {
      bg: bgOf(a0.logo), nom: a0.nom, quoi: a0.quoi || "",
      hasBest: !!a0.meilleure,
      // Avec sa vidéo, le chiffre l'ouvre (feuille du bas) ; sans, il reste un simple chiffre.
      bestVid: !!best0, bestTxt: !!a0.meilleure && !best0, play: this.openSheet,
      bestSr: a0.meilleure ? NUM(String(a0.meilleure.vues)) : "",
      best: a0.meilleure ? this.roller(en ? NUM(String(a0.meilleure.vues)).replace(/\s/g, "") : String(a0.meilleure.vues).replace(/\s/g, NBSP), null, s.armed, 650) : [],
      comptesTxt: plural(a0.comptes, $T("compte", "account"), $T("comptes", "accounts")),
      open: () => this.go(9, { app: 0 }),
    };
    v.others = apps.slice(1).map((a, i) => ({
      bg: bgOf(a.logo), nom: a.nom, quoi: a.quoi || "",
      line: a.meilleure ? $T("{v} sur sa meilleure vidéo", "{v} on its top video", { v: vuesTxt(a.meilleure.vues) }) : (a.quoi || ""),
      aria: $T("Voir la stratégie de {a}", "See {a}’s strategy", { a: a.nom }),
      open: () => this.go(9, { app: i + 1 }),
      rvKey: "s8-row" + i,
      rowCls: "kpm-row " + this.rv("s8-row" + i, "kpm-rv3"),
      rowStyle: "--d: " + (i * 90) + "ms;",
    }));
    v.lockedGrid = "grid-template-columns: repeat(" + Math.max(1, Math.min(2, nTop - 1)) + ", minmax(0, 1fr));";
    v.rvLocked = this.rv("s8-locked", "kpm-rv3");
    v.rvBand = this.rv("s8-band");
    const moreN = Math.max(0, nd.apps - nTop);
    v.moreTxt = $T("+ {n} autres apps", "+ {n} other apps", { n: grp(moreN) });
    v.moreFilm = v.moreTxt + " " + (nd.all ? $T("sur le Radar", "on the Radar") : $T("dans {n}", "in {n}", { n: trd(nd.nom) }));
    v.openPaywall = this.openPaywall;
    v.showPaywall = pw && s.paywallOpen;
    v.pwCls = "kpm-pw" + (s.pwOut ? " is-out" : "");
    v.closePaywall = this.closePaywall;
    v.showSheet = !!(s.sheet && best0);
    v.sheetCls = "kpm-sh" + (s.shOut ? " is-out" : "");
    v.closeSheet = this.closeSheet; v.onSheetKey = this.onSheetKey; v.sheetX = this.sheetX;
    const pc0 = a0.meilleure ? profil(a0.meilleure.compte) : "";
    v.sh = {
      titre: $T("Sa meilleure vidéo", "Its top video"),
      embed: best0,
      title: a0.meilleure ? $T("Vidéo TikTok de @{c}, la plus vue pour {a}", "TikTok video by @{c}, the most viewed for {a}", { c: a0.meilleure.compte, a: a0.nom }) : "",
      vues: a0.meilleure ? vuesTxt(a0.meilleure.vues) : "",
      compte: a0.meilleure ? "@" + a0.meilleure.compte : "",
      profil: pc0, hasProfil: !!pc0,
      profilAria: a0.meilleure ? $T("Profil TikTok de @{c}", "@{c}’s TikTok profile", { c: a0.meilleure.compte }) : "",
    };

    // 9 — Stratégie
    // Version normale : seule l'app en clair a sa stratégie ; les vidéos et les comptes des autres ne sont jamais chargés.
    const ix = pw ? 0 : Math.min(Math.max(0, s.app || 0), nTop - 1);
    const a = apps[ix];
    const hooksRaw = (a.accroches || []).map((h) => Object.assign({}, h, { texte: clean(h.texte) })).filter((h) => h.texte);
    const hasHooks = hooksRaw.length > 0;
    const rots = [-2, 1, 2.5];
    // Une carte du carrousel : la vraie vidéo (lecteur TikTok, droite, 224 px de large) ou, sans vidéo, la carte texte.
    const card = (i, vid, rot) => ({
      isVid: !!vid, isCard: !vid, embed: vid,
      st: "--k: " + i + "; --rot: " + (vid ? 0 : rot) + "deg; --kx: " + (vid ? 236 : 162) + "px; z-index: " + (3 - i) + "; width: " + (vid ? 224 : 150) + "px;",
      cls: "kpm-hook" + (s.hookHit === i ? (s.hookN % 2 ? " kpm-hA" : " kpm-hB") : ""),
      tap: () => this.tapHook(i),
    });
    const who = (c) => { const u = profil(c); return { compte: "@" + c, profil: u, hasProfil: !!u, noProfil: !u, profilAria: $T("Profil TikTok de @{c}", "@{c}’s TikTok profile", { c: c }) }; };
    let hooks = hooksRaw.slice(0, 3).map((h, i) => {
      const vid = embed(h.video);
      const L = h.texte.length;
      const fs = L <= 30 ? 19 : L <= 55 ? 17 : L <= 80 ? 15 : 14;
      return Object.assign(card(i, vid, rots[i]), who(h.compte), {
        isHook: true, isBest: false, hasCap: true, texte: vid ? cut(h.texte) : h.texte, big: "",
        title: $T("Vidéo TikTok de @{c} : {t}", "TikTok video by @{c}: {t}", { c: h.compte, t: cut(h.texte) }),
        textSt: "font-size: " + fs + "px;",
        vues: vuesTxt(h.vuesTxt),
      });
    });
    if (!hasHooks && a.meilleure) {
      const vid = embed(a.meilleure.video);
      hooks = [Object.assign(card(0, vid, -2), who(a.meilleure.compte), {
        isHook: false, isBest: true, hasCap: false, texte: "", big: en ? NUM(String(a.meilleure.vues)).replace(/\s/g, "") : String(a.meilleure.vues).replace(/\s/g, NBSP), textSt: "",
        title: $T("Vidéo TikTok de @{c}, la plus vue pour {a}", "TikTok video by @{c}, the most viewed for {a}", { c: a.meilleure.compte, a: a.nom }),
        vues: vid ? vuesTxt(a.meilleure.vues) : "",
      })];
    }
    // Ses vrais comptes (6 au plus) : pseudo, abonnés, vues médianes par vidéo, pays.
    const reseau = (a.reseau || []).filter((r) => r && profil(r.pseudo)).slice(0, 6).map((r, j) => {
      const m = String(r.pseudo).match(/[A-Za-z0-9]/);
      const abo = count(r.abonnes, $T("abonné", "follower"), $T("abonnés", "followers"), $T("d’abonnés", "followers"));
      const vues = count(r.vuesMed, $T("vue par vidéo", "view per video"), $T("vues par vidéo", "views per video"), $T("de vues par vidéo", "views per video"));
      const pays = paysNom(r.pays);
      const stats = [abo, vues].filter(Boolean).join(NBSP + "· ");
      return {
        handle: "@" + r.pseudo, href: profil(r.pseudo), ini: m ? m[0].toUpperCase() : "@", pays, stats,
        aria: $T("{c} : ouvrir son profil TikTok", "{c}: open their TikTok profile", { c: ["@" + r.pseudo, abo, vues, pays].filter(Boolean).join(", ") }),
        st: "--j: " + j + ";",
      };
    });
    const codeTxt = s.code === "oui" ? $T("en code", "in code") : s.code === "outils" ? $T("avec des outils sans code", "with no-code tools") : $T("sans coder", "without coding");
    const pub = Math.max(1, P.perAcc - 1);
    const pMinS = a.prix ? String(a.prix.min) : "", pMaxS = a.prix ? String(a.prix.max) : "";
    const pLen = pMinS.length + pMaxS.length;
    const pfs = pLen <= 9 ? 44 : pLen <= 10 ? 40 : 36;
    const priceSeen = !!s.seen["s9-price"];
    v.s9 = {
      bg: bgOf(a.logo), nom: a.nom, alt: $T("Logo de {a}", "{a} logo", { a: a.nom }),
      sub: [a.quoi, a.note && a.note.note ? $T("{n} sur l’App Store", "{n} on the App Store", { n: NUM(a.note.note) }) : ""].filter(Boolean).join(NBSP + "·" + NBSP),
      hasHooks: hooks.length > 0,
      hooksTitle: hasHooks ? $T("Les accroches qui marchent", "Hooks that work") : $T("Sa meilleure vidéo", "Its top video"),
      hooks,
      hasRes: reseau.length > 0, reseau,
      planA: $T("Ouvre {c} comme eux", "Start {c} like theirs", { c: plural(P.comptes, $T("compte", "account"), $T("comptes", "accounts")) }),
      planB: P.comptes > 1 ? plural(P.perAcc, $T("vidéo par jour chacun", "video a day each"), $T("vidéos par jour chacun", "videos a day each")) : plural(P.perAcc, $T("vidéo par jour", "video a day"), $T("vidéos par jour", "videos a day")),
      appComptes: grp(a.comptes),
      weeks: [
        { n: "1", k: $T("Construire", "Build"), t: $T("Ta version de l’app, {c}", "Your version of the app, {c}", { c: codeTxt }) },
        { n: "2", k: $T("Chauffer", "Warm up"), t: $T("{c} : regarde et like la niche", "{c}: watch and like videos in the niche", { c: plural(P.comptes, $T("compte", "account"), $T("comptes", "accounts")) }) },
        { n: "3", k: $T("Publier", "Post"), t: plural(pub, $T("vidéo par jour et par compte", "video a day per account"), $T("vidéos par jour et par compte", "videos a day per account")) },
        { n: "4", k: $T("Doubler", "Double down"), t: $T("Ce qui marche, à {v}", "More of what works: {v}", { v: plural(P.perAcc, $T("vidéo par jour", "video a day"), $T("vidéos par jour", "videos a day")) }) },
      ].map((w, j) => Object.assign(w, { st: "--j: " + j + ";" })),
      hasPrice: !!a.prix,
      priceSr: a.prix ? (en ? $T("${a} à ${b}", "${a} to ${b}", { a: pMinS, b: pMaxS }) : pMinS + " à " + pMaxS + " €") : "",
      priceStyle: "font-size: " + pfs + "px;",
      priceAStyle: "font-size: " + Math.round(pfs * 0.5) + "px; margin: " + Math.round(pfs * 0.28) + "px " + Math.round(pfs * 0.2) + "px 0 " + Math.round(pfs * 0.16) + "px;",
      pMin: a.prix ? this.roller(pMinS, null, priceSeen, 250) : [],
      pMax: a.prix ? this.roller(pMaxS, null, priceSeen, 420) : [],
      lockN: $T("{n} autres apps", "{n} other apps", { n: grp(Math.max(0, nd.apps - 1)) }),
      lockTitle: apps.length > 1 ? $T("Copie {a}", "Copy {a}", { a: apps[ix === 0 ? 1 : 0].nom }) : $T("Copie", "Copy"),
      lockLogos: apps.filter((x, j) => j !== ix).slice(0, 2).map((x, j) => ({ st: bgOf(x.logo) + " margin-left: " + (j ? -12 : 0) + "px;" })),
    };
    v.rvHooks = this.rv("s9-hooks");
    v.rvAcc = this.rv("s9-acc");
    v.rvWeeks = this.rv("s9-weeks");
    v.rvPrice = this.rv("s9-price");
    v.rvEnd = this.rv("s9-end");
    v.nextApp = this.nextApp;
    v.toPlan = this.toPlan;
    return v;
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw kpm-root", "data-theme": "light", "style": "--kpm-rest: inset 0 0 0 1px #E6E7EC, 0 1px 2px rgba(16,24,40,0.04), 0 10px 28px rgba(16,24,40,0.06); --kpm-sel: inset 0 0 0 2px #0B6FE0, 0 1px 2px rgba(16,24,40,0.04), 0 16px 38px rgba(11,111,224,0.22); position: relative; width: 100%; height: 100vh; height: 100svh; box-sizing: border-box; overflow: hidden; background: #F6F7F9; color: #0E0F12; font-family: var(--font-body);" },
        $h("div", { "aria-hidden": "true", "style": "position: absolute; inset: 0; overflow: hidden; pointer-events: none;" },
          $h("span", { "class": "kpm-blob kpm-b1" }),
          $h("span", { "class": "kpm-blob kpm-b2" }),
          $h("span", { "class": "kpm-blob kpm-b3" }),
          $h("span", { "class": "kpm-dots", "style": $v.dotsStyle })
        ),
        $h("div", { "class": "kpm-scroll", "ref": $v.scrollRef, "onscroll": $v.onScroll, "style": "position: absolute; inset: 0; overflow-x: hidden; overflow-y: auto;" },
          $h("div", { "class": $v.stageCls, "style": $v.stageStyle },
            ($v.isStep1) ? [
              $h("main", { "class": "kpm-q" },
                $h("h1", { "class": "kpm-qh" },
                  ($l($v.qw1)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-qm" },
                  $h("div", { "style": "position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center;" },
                    $h("span", { "aria-hidden": "true", "class": "kpm-halo", "style": "position: absolute; z-index: -1; left: 50%; top: 44%; width: 440px; height: 440px; margin: -220px 0 0 -220px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.16), rgba(11,111,224,0.07) 52%, rgba(11,111,224,0) 100%); pointer-events: none;" }),
                    $h("output", { "for": "montant", "class": "kpm-in kpm-amt", "style": "--i: 2; display: block; padding-left: 0.06em; font-family: var(--font-display); font-weight: 800; letter-spacing: -0.06em; color: #0E0F12;" },
                      $h("span", { "class": "visually-hidden" },
                        $t($v.amtSr)
                      ),
                      $h("span", { "aria-hidden": "true", "class": $v.numCls, "style": $v.numStyle },
                        ($v.usd) ? [
                          $h("span", { "style": "display: block; background: linear-gradient(180deg, #4C9AFF 10%, #0B6FE0 90%); -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 .12em; margin: 0 -.12em;" },
                            "$"
                          )
                        ] : null,
                        ($l($v.amtRoll)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ]),
                        $h("span", { "class": "kpm-sl kpm-gap" }),
                        ($v.eur) ? [
                          $h("span", { "style": "display: block; background: linear-gradient(180deg, #4C9AFF 10%, #0B6FE0 90%); -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 .12em; margin: 0 -.12em;" },
                            "€"
                          )
                        ] : null
                      )
                    ),
                    $h("span", { "class": "kpm-in kpm-day", "style": "--i: 3; display: inline-flex; align-items: center; height: 36px; padding: 0 16px; border-radius: 999px; background: #FFFFFF; box-shadow: var(--kpm-rest); font-size: 15px; color: #4A4F57; white-space: nowrap;" },
                      $h("span", { "class": "visually-hidden" },
                        $t($v.daySr)
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kpm-roll", "style": "font-weight: 600; color: #0E0F12;" },
                        ($v.usd) ? [
                          $h("span", { "class": "kpm-sl kpm-sep" },
                            "$"
                          )
                        ] : null,
                        ($l($v.dayRoll)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ]),
                        ($v.eur) ? [
                          $h("span", { "class": "kpm-sl kpm-sep" },
                            " €"
                          )
                        ] : null
                      ),
                      $h("span", { "style": "margin-left: 5px; line-height: 1;" },
                        $T("par jour", "a day")
                      )
                    )
                  ),
                  $h("div", { "class": "kpm-in kpm-slide", "style": "--i: 4; width: 100%; padding: 0 4px; box-sizing: border-box;" },
                    $h("label", { "for": "montant", "class": "visually-hidden" },
                      $T("Ton objectif par mois, de 500 € à 30 000 €", "Your monthly goal, from $500 to $30,000")
                    ),
                    $h("input", { "id": "montant", "class": $v.rangeCls, "type": "range", "min": "0", "max": "10", "step": "1", "value": $v.amtIdx, "aria-valuetext": $v.amtText, "onInput": $v.onAmount, "onChange": $v.onAmount, "style": $v.rangeStyle })
                  ),
                  $h("div", { "role": "radiogroup", "aria-label": $T("Montants rapides", "Quick amounts"), "class": "kpm-quick", "style": "width: 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));" },
                    ($l($v.quick)).map((o) => [
                      $h("div", { "class": "kpm-in", "style": o?.wrapStyle },
                        $h("button", { "type": "button", "role": "radio", "aria-checked": o?.aria, "class": o?.cls, "onClick": o?.pick, "style": "display: flex; align-items: center; justify-content: center; gap: 10px; padding: 0 16px; border-radius: 999px; font-size: 17px; font-weight: 600; color: #0E0F12; font-variant-numeric: tabular-nums; white-space: nowrap;" },
                          (o?.sel) ? [
                            $h("span", { "aria-hidden": "true", "class": "kpm-tick kpm-tick-in" },
                              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          ] : null,
                          $h("span", { "style": "position: relative;" },
                            $t(o?.label)
                          ),
                          (o?.rA) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null,
                          (o?.rB) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null
                        )
                      )
                    ])
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 9;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.toStep2 },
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
            ($v.isStep2) ? [
              $h("main", { "class": `kpm-q ${$t($v.groupCls)}` },
                $h("h1", { "id": "q-niche", "class": "kpm-qh" },
                  ($l($v.qw2)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-qm" },
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q-niche", "class": "kpm-ngrid" },
                    ($l($v.nicheItems)).map((o) => [
                      $h("div", { "class": "kpm-in nb", "style": o?.wrapStyle },
                        $h("button", { "type": "button", "role": "radio", "aria-checked": o?.aria, "class": o?.cls, "onClick": o?.pick },
                          $h("span", { "aria-hidden": "true", "style": "position: relative; display: flex;" },
                            ($l(o?.logos)).map((l) => [
                              $h("span", { "class": "kpm-lg", "style": l?.st },
                                $h("span", { "class": "kpm-logo kpm-img", "style": l?.bg })
                              )
                            ])
                          ),
                          $h("span", { "class": "kpm-tname" },
                            $t(o?.nom)
                          ),
                          (o?.sel) ? [
                            $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          ] : null,
                          (o?.rA) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null,
                          (o?.rB) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null
                        )
                      )
                    ])
                  ),
                  $h("div", { "class": "kpm-in kpm-nspw", "style": $v.nsp?.wrapStyle },
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.nsp?.aria, "class": $v.nsp?.cls, "onClick": $v.nsp?.pick },
                      ($v.nsp?.sel) ? [
                        $h("span", { "aria-hidden": "true", "class": "kpm-tick kpm-tick-in" },
                          $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      ] : null,
                      $h("span", { "class": "kpm-ul", "style": "position: relative;" },
                        $T("Je ne sais pas encore", "I don’t know yet")
                      ),
                      ($v.nsp?.rA) ? [
                        $h("span", { "class": "kpm-ripple", "style": $v.nsp?.rStyle })
                      ] : null,
                      ($v.nsp?.rB) ? [
                        $h("span", { "class": "kpm-ripple", "style": $v.nsp?.rStyle })
                      ] : null
                    )
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 19;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.next },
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
            ($v.isStep3) ? [
              $h("main", { "class": `kpm-q ${$t($v.groupCls)}` },
                $h("h1", { "id": "q-temps", "class": "kpm-qh" },
                  ($l($v.qw3)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-qm" },
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q-temps", "class": "kpm-g2" },
                    ($l($v.timeItems)).map((o) => [
                      $h("div", { "class": "kpm-in", "style": o?.wrapStyle },
                        $h("button", { "type": "button", "role": "radio", "aria-checked": o?.aria, "aria-label": o?.sr, "class": o?.cls, "onClick": o?.pick },
                          $h("span", { "class": "kpm-tlbl" },
                            $t(o?.label)
                          ),
                          $h("span", { "aria-hidden": "true", "style": "position: relative; margin-top: auto; display: flex; gap: 3px;" },
                            ($l(o?.thumbs)).map((t) => [
                              $h("span", { "class": "kpm-v" },
                                $h("span", { "class": "kpm-vf", "style": t?.st })
                              )
                            ])
                          ),
                          $h("span", { "aria-hidden": "true", "class": "kpm-tsub" },
                            (o?.sel) ? [
                              $h("span", { "class": "kpm-sub", "style": `${$t(o?.subStyle)} font-size: 15px; line-height: 18px; font-weight: 600; color: #0A63C9; white-space: nowrap;` },
                                $t(o?.sub)
                              )
                            ] : null
                          ),
                          (o?.sel) ? [
                            $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          ] : null,
                          (o?.rA) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null,
                          (o?.rB) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null
                        )
                      )
                    ])
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 7;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.next },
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
            ($v.isStep4) ? [
              $h("main", { "class": `kpm-q ${$t($v.groupCls)}` },
                $h("h1", { "id": "q-budget", "class": "kpm-qh" },
                  ($l($v.qw4)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-qm" },
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q-budget", "class": "kpm-g2" },
                    ($l($v.budgetItems)).map((o) => [
                      $h("div", { "class": "kpm-in", "style": o?.wrapStyle },
                        $h("button", { "type": "button", "role": "radio", "aria-checked": o?.aria, "class": o?.cls, "onClick": o?.pick },
                          $h("span", { "aria-hidden": "true", "class": "kpm-coins" },
                            ($l(o?.coins)).map((c) => [
                              $h("svg", { "class": c?.cls, "style": c?.st, "width": "88", "height": "88", "viewBox": "0 0 56 56", "aria-hidden": "true" },
                                $h("g", { "fill": "#FFFFFF", "stroke": "currentColor", "stroke-width": "1.15", "stroke-linecap": "round", "stroke-linejoin": "round" },
                                  $h("path", { "d": "M10 41V48A18 5.5 0 0 0 46 48V41" }),
                                  $h("ellipse", { "cx": "28", "cy": "41", "rx": "18", "ry": "5.5" }),
                                  $h("ellipse", { "class": "kpm-face", "cx": "28", "cy": "41", "rx": "11", "ry": "3.2" })
                                )
                              )
                            ])
                          ),
                          $h("span", { "class": "kpm-blbl" },
                            $t(o?.label)
                          ),
                          (o?.sel) ? [
                            $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          ] : null,
                          (o?.rA) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null,
                          (o?.rB) ? [
                            $h("span", { "class": "kpm-ripple", "style": o?.rStyle })
                          ] : null
                        )
                      )
                    ])
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 7;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.next },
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
            ($v.isStep5) ? [
              $h("main", { "class": `kpm-q ${$t($v.groupCls)}` },
                $h("h1", { "id": "q-code", "class": "kpm-qh" },
                  ($l($v.qw5)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-qm" },
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q-code", "class": "kpm-clist" },
                    $h("div", { "class": "kpm-in", "style": $v.cd0?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.cd0?.aria, "class": $v.cd0?.cls, "onClick": $v.cd0?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-plate" },
                          $h("svg", { "width": "48", "height": "48", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("g", { "class": "kpm-draw", "fill": "none", "stroke": "currentColor", "stroke-width": "1.2", "stroke-linecap": "round", "stroke-linejoin": "round" },
                              $h("path", { "d": "M5.4 3.6a4.2 4.2 0 0 1 6 0" }),
                              $h("g", { "transform": "translate(1.2 2.6) scale(0.9)", "stroke-width": "1.33" },
                                $h("path", { "d": "M22 14a8 8 0 0 1-8 8" }),
                                $h("path", { "d": "M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" }),
                                $h("path", { "d": "M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" }),
                                $h("path", { "d": "M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" }),
                                $h("path", { "d": "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" })
                              )
                            )
                          )
                        ),
                        $h("span", { "class": "kpm-clbl" },
                          $T("Pas du tout", "Not at all")
                        ),
                        ($v.cd0?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick", "style": "top: 50%; right: 18px; margin-top: -11px;" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.cd0?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.cd0?.rStyle })
                        ] : null,
                        ($v.cd0?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.cd0?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.cd1?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.cd1?.aria, "class": $v.cd1?.cls, "onClick": $v.cd1?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-plate" },
                          $h("svg", { "width": "48", "height": "48", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("g", { "class": "kpm-draw", "fill": "none", "stroke": "currentColor", "stroke-width": "1.2", "stroke-linecap": "round", "stroke-linejoin": "round" },
                              $h("rect", { "x": "14", "y": "3", "width": "7", "height": "7", "rx": "1" }),
                              $h("path", { "d": "M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3" })
                            )
                          )
                        ),
                        $h("span", { "class": "kpm-clbl" },
                          $T("Avec des outils sans code", "With no-code tools")
                        ),
                        ($v.cd1?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick", "style": "top: 50%; right: 18px; margin-top: -11px;" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.cd1?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.cd1?.rStyle })
                        ] : null,
                        ($v.cd1?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.cd1?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.cd2?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.cd2?.aria, "class": $v.cd2?.cls, "onClick": $v.cd2?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-plate" },
                          $h("svg", { "width": "48", "height": "48", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("g", { "class": "kpm-draw", "fill": "none", "stroke": "currentColor", "stroke-width": "1.2", "stroke-linecap": "round", "stroke-linejoin": "round" },
                              $h("path", { "d": "M18 16l4-4-4-4" }),
                              $h("path", { "d": "M6 8l-4 4 4 4" }),
                              $h("path", { "d": "M14.5 4l-5 16" })
                            )
                          )
                        ),
                        $h("span", { "class": "kpm-clbl" },
                          $T("Oui, je code", "Yes, I code")
                        ),
                        ($v.cd2?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick", "style": "top: 50%; right: 18px; margin-top: -11px;" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.cd2?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.cd2?.rStyle })
                        ] : null,
                        ($v.cd2?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.cd2?.rStyle })
                        ] : null
                      )
                    )
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 6;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.next },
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
            ($v.isStep6) ? [
              $h("main", { "class": `kpm-q ${$t($v.groupCls)}` },
                $h("h1", { "id": "q-marche", "class": "kpm-qh" },
                  ($l($v.qw6)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-qm" },
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q-marche", "class": "kpm-g2" },
                    $h("div", { "class": "kpm-in", "style": $v.mk0?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.mk0?.aria, "class": $v.mk0?.cls, "onClick": $v.mk0?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-flag" },
                          $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                            $h("rect", { "width": "40", "height": "40", "fill": "#FFFFFF" }),
                            $h("rect", { "width": "13.4", "height": "40", "fill": "#0055A4" }),
                            $h("rect", { "x": "26.6", "width": "13.4", "height": "40", "fill": "#EF4135" })
                          )
                        ),
                        $h("span", { "class": "kpm-mlbl" },
                          $T("France", "France")
                        ),
                        ($v.mk0?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.mk0?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk0?.rStyle })
                        ] : null,
                        ($v.mk0?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk0?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.mk1?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.mk1?.aria, "class": $v.mk1?.cls, "onClick": $v.mk1?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-flag" },
                          $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                            $h("rect", { "width": "40", "height": "40", "fill": "#FFFFFF" }),
                            $h("rect", { "y": "0", "width": "40", "height": "5.72", "fill": "#B22234" }),
                            $h("rect", { "y": "11.43", "width": "40", "height": "5.72", "fill": "#B22234" }),
                            $h("rect", { "y": "22.86", "width": "40", "height": "5.72", "fill": "#B22234" }),
                            $h("rect", { "y": "34.29", "width": "40", "height": "5.72", "fill": "#B22234" }),
                            $h("rect", { "width": "21", "height": "22.86", "fill": "#3C3B6E" })
                          )
                        ),
                        $h("span", { "class": "kpm-mlbl" },
                          $T("États-Unis", "United States")
                        ),
                        ($v.mk1?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.mk1?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk1?.rStyle })
                        ] : null,
                        ($v.mk1?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk1?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.mk2?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.mk2?.aria, "class": $v.mk2?.cls, "onClick": $v.mk2?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-flag" },
                          $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                            $h("rect", { "width": "40", "height": "40", "fill": "#012169" }),
                            $h("path", { "d": "M0 0L40 40M40 0L0 40", "stroke": "#FFFFFF", "stroke-width": "8" }),
                            $h("path", { "d": "M0 0L40 40M40 0L0 40", "stroke": "#C8102E", "stroke-width": "2.6" }),
                            $h("path", { "d": "M20 0V40M0 20H40", "stroke": "#FFFFFF", "stroke-width": "11" }),
                            $h("path", { "d": "M20 0V40M0 20H40", "stroke": "#C8102E", "stroke-width": "6" })
                          )
                        ),
                        $h("span", { "class": "kpm-mlbl" },
                          $T("Royaume-Uni", "United Kingdom")
                        ),
                        ($v.mk2?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.mk2?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk2?.rStyle })
                        ] : null,
                        ($v.mk2?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk2?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.mk3?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.mk3?.aria, "class": $v.mk3?.cls, "onClick": $v.mk3?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-flag" },
                          $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                            $h("rect", { "width": "40", "height": "40", "fill": "#F1BF00" }),
                            $h("rect", { "width": "40", "height": "10", "fill": "#AA151B" }),
                            $h("rect", { "y": "30", "width": "40", "height": "10", "fill": "#AA151B" })
                          )
                        ),
                        $h("span", { "class": "kpm-mlbl" },
                          $T("Espagne", "Spain")
                        ),
                        ($v.mk3?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.mk3?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk3?.rStyle })
                        ] : null,
                        ($v.mk3?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk3?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.mk4?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.mk4?.aria, "class": $v.mk4?.cls, "onClick": $v.mk4?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-flag" },
                          $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                            $h("rect", { "width": "40", "height": "40", "fill": "#009C3B" }),
                            $h("path", { "d": "M20 6L36 20L20 34L4 20Z", "fill": "#FFDF00" }),
                            $h("circle", { "cx": "20", "cy": "20", "r": "7.5", "fill": "#002776" })
                          )
                        ),
                        $h("span", { "class": "kpm-mlbl" },
                          $T("Brésil", "Brazil")
                        ),
                        ($v.mk4?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.mk4?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk4?.rStyle })
                        ] : null,
                        ($v.mk4?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk4?.rStyle })
                        ] : null
                      )
                    ),
                    $h("div", { "class": "kpm-in", "style": $v.mk5?.wrapStyle },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.mk5?.aria, "class": $v.mk5?.cls, "onClick": $v.mk5?.pick },
                        $h("span", { "aria-hidden": "true", "class": "kpm-flag", "style": "background: #EAF2FF; display: grid; place-items: center;" },
                          $h("svg", { "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "width: 26px; height: 26px;" },
                            $h("g", { "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" },
                              $h("circle", { "cx": "12", "cy": "12", "r": "9.5" }),
                              $h("path", { "d": "M12 2.5a13.5 13.5 0 0 0 0 19a13.5 13.5 0 0 0 0-19" }),
                              $h("path", { "d": "M2.5 12h19" })
                            )
                          )
                        ),
                        $h("span", { "class": "kpm-mlbl" },
                          $T("Partout", "Everywhere")
                        ),
                        ($v.mk5?.sel) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-tick" },
                            $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        ] : null,
                        ($v.mk5?.rA) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk5?.rStyle })
                        ] : null,
                        ($v.mk5?.rB) ? [
                          $h("span", { "class": "kpm-ripple", "style": $v.mk5?.rStyle })
                        ] : null
                      )
                    )
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 9;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.next },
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
            ($v.isStep7) ? [
              $h("main", { "class": "kpm-q kpm-q7" },
                $h("div", { "aria-hidden": "true", "class": "kpm-in kpm-radar", "style": "--i: 0;" },
                  $h("div", { "class": "kpm-halo", "style": "position: absolute; left: -36.7%; top: -36.7%; width: 173.4%; height: 173.4%; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.16), rgba(11,111,224,0.06) 55%, rgba(11,111,224,0) 100%);" }),
                  $h("div", { "style": "position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FBFCFE 62%, #F2F6FD 100%); box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 20px 50px rgba(16,24,40,0.10), inset 0 0 0 1px #E6E6EA;" },
                    $h("span", { "class": "kpm-sweep", "style": "position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 0deg, rgba(11,111,224,0) 0deg, rgba(11,111,224,0) 250deg, rgba(11,111,224,0.07) 310deg, rgba(11,111,224,0.22) 356deg, rgba(11,111,224,0.85) 359.4deg, rgba(11,111,224,0) 360deg);" }),
                    $h("span", { "style": "position: absolute; left: 12.5%; top: 12.5%; width: 75%; height: 75%; box-sizing: border-box; border-radius: 50%; border: 1px solid #E3E7EE;" }),
                    $h("span", { "style": "position: absolute; left: 25%; top: 25%; width: 50%; height: 50%; box-sizing: border-box; border-radius: 50%; border: 1px solid #E3E7EE;" }),
                    $h("span", { "style": "position: absolute; left: 37.5%; top: 37.5%; width: 25%; height: 25%; box-sizing: border-box; border-radius: 50%; border: 1px solid #E3E7EE;" }),
                    $h("span", { "style": "position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: #EEF0F4;" }),
                    $h("span", { "style": "position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: #EEF0F4;" }),
                    $h("span", { "style": "position: absolute; left: 20%; top: 45%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 55%; top: 12%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 78%; top: 66%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 48%; top: 72%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 30%; top: 18%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 84%; top: 80%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 60%; top: 92%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" }),
                    $h("span", { "style": "position: absolute; left: 10%; top: 62%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: #C9CFD8;" })
                  ),
                  ($v.burst) ? [
                    $h("span", { "class": "kpm-flash" }),
                    $h("span", { "class": "kpm-wave" }),
                    $h("span", { "class": "kpm-wave kpm-wave2" })
                  ] : null,
                  ($l($v.radarSmall)).map((r) => [
                    $h("span", { "class": "kpm-rpop", "style": r?.st },
                      $h("span", { "class": "kpm-img", "style": `${$t(r?.bg)} display: block; width: 22px; height: 22px; border-radius: 6px; opacity: 0.42;` })
                    )
                  ]),
                  ($l($v.radarBig)).map((r) => [
                    $h("span", { "class": "kpm-rpop", "style": r?.st },
                      $h("span", { "class": "kpm-ping", "style": r?.pingSt }),
                      $h("span", { "class": "kpm-ping kpm-ping2", "style": r?.ping2St }),
                      $h("span", { "class": r?.imgCls, "style": r?.bg })
                    )
                  ]),
                  $h("span", { "class": "kpm-core", "style": "position: absolute; left: 50%; top: 50%; width: 48px; height: 48px; margin: -24px 0 0 -24px; border-radius: 50%; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); box-shadow: 0 0 0 7px rgba(11,111,224,0.08), 0 12px 28px rgba(11,111,224,0.35), inset 0 1px 0 rgba(255,255,255,0.45); display: grid; place-items: center;" },
                    $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                      $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#FFFFFF" }),
                      $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                      $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                      $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                      $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                      $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" })
                    )
                  ),
                  ($v.burst) ? [
                    $h("span", { "style": "position: absolute; left: 50%; top: 50%; width: 0; height: 0;" },
                      ($l($v.particles)).map((p) => [
                        $h("span", { "class": "kpm-part", "style": p?.st })
                      ])
                    )
                  ] : null
                ),
                $h("div", { "class": "kpm-in kpm-c7t", "style": "--i: 2; position: relative; width: 100%; display: grid; justify-items: center; align-items: center; text-align: center;" },
                  $h("p", { "class": $v.lineACls, "aria-hidden": "true", "style": "grid-area: 1 / 1; margin: 0; display: flex; flex-direction: column; align-items: center; gap: 5px; font-family: var(--font-display); font-weight: 700; letter-spacing: -0.04em; color: #0E0F12;" },
                    $h("span", { "style": "display: flex; align-items: flex-start; line-height: 1;" },
                      $h("span", null,
                        $T("On fouille", "Searching"), "\u00a0"
                      ),
                      $h("span", { "class": "kpm-roll kpm-grad", "style": "font-weight: 800;" },
                        ($l($v.calcRollA)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ])
                      ),
                      $h("span", null,
                        "\u00a0", $T("apps", "apps")
                      )
                    ),
                    $h("span", { "style": "display: block; line-height: 1.1;" },
                      $T("pour toi", "for you")
                    )
                  ),
                  ($v.phase3) ? [
                    $h("h1", { "class": "kpm-found kpm-c7f", "style": "grid-area: 1 / 1; margin: 0; display: flex; align-items: flex-start; line-height: 1; font-family: var(--font-display); font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; white-space: nowrap;" },
                      $h("span", { "class": "visually-hidden" },
                        $t($v.foundSr)
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kpm-roll kpm-grad", "style": "font-weight: 800;" },
                        ($l($v.calcRollB)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ])
                      ),
                      $h("span", null,
                        " ", $t($v.foundWord)
                      )
                    )
                  ] : null
                ),
                $h("ul", { "class": "kpm-in kpm-c7l", "style": "--i: 3; position: relative; list-style: none; margin-bottom: 0; margin-left: 0; margin-right: 0; padding: 0; display: flex; align-items: center;" },
                  $h("li", { "class": $v.ck0, "style": "display: flex; align-items: center; gap: 7px;" },
                    $h("span", { "aria-hidden": "true", "class": "kpm-ck" },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kpm-ckp", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "class": "kpm-cklbl", "style": "font-size: 15px; font-weight: 500;" },
                      $T("Ta niche", "Your niche")
                    )
                  ),
                  $h("li", { "class": $v.ck1, "style": "display: flex; align-items: center; gap: 7px;" },
                    $h("span", { "aria-hidden": "true", "class": "kpm-ck" },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kpm-ckp", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "class": "kpm-cklbl", "style": "font-size: 15px; font-weight: 500;" },
                      $T("Ton marché", "Your market")
                    )
                  ),
                  $h("li", { "class": $v.ck2, "style": "display: flex; align-items: center; gap: 7px;" },
                    $h("span", { "aria-hidden": "true", "class": "kpm-ck" },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kpm-ckp", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("span", { "class": "kpm-cklbl", "style": "font-size: 15px; font-weight: 500;" },
                      $T("Ton temps", "Your time")
                    )
                  )
                ),
                $h("div", { "role": "progressbar", "aria-label": $T("Recherche", "Searching"), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": $v.calcPct, "class": "kpm-in kpm-c7p", "style": "--i: 4; position: relative; width: 220px; height: 4px; border-radius: 2px; overflow: hidden; background: #E3E5EA;" },
                  $h("span", { "class": "kpm-bar" })
                )
              )
            ] : null,
            ($v.isStep8) ? [
              $h("main", { "style": "position: relative; overflow-x: clip; flex: 1 0 auto; padding: 0 20px 64px; box-sizing: border-box;" },
                $h("section", { "aria-labelledby": "plan-titre", "style": "position: relative; padding-top: 40px; display: flex; flex-direction: column; align-items: center; text-align: center;" },
                  $h("div", { "aria-hidden": "true", "class": "kpm-halo", "style": "position: absolute; left: 50%; top: -20px; width: 520px; height: 420px; margin-left: -260px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.16), rgba(11,111,224,0.05) 60%, rgba(11,111,224,0) 100%); pointer-events: none;" }),
                  $h("span", { "class": "kpm-in", "style": "--i: 0; position: relative; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 6px 16px rgba(16,24,40,0.05); font-size: 15px; font-weight: 600; color: var(--ink-soft);" },
                    $h("span", { "aria-hidden": "true", "style": "width: 7px; height: 7px; border-radius: 50%; background: #0B6FE0;" }),
                    $T("Ton plan", "Your plan")
                  ),
                  $h("h1", { "id": "plan-titre", "style": "position: relative; margin: 16px 0 0; display: flex; flex-direction: column; align-items: center;" },
                    $h("span", { "class": "visually-hidden" },
                      $t($v.resSr)
                    ),
                    $h("span", { "aria-hidden": "true", "class": "kpm-in", "style": "--i: 1; display: block;" },
                      $h("span", { "class": "kpm-roll", "style": `${$t($v.resNumStyle)} font-family: var(--font-display); font-weight: 800; letter-spacing: -0.06em; color: #0E0F12;` },
                        ($l($v.resRollMin)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ]),
                        ($v.resRange) ? [
                          $h("span", { "style": `${$t($v.resAStyle)} display: block; line-height: 1; font-weight: 700; letter-spacing: -0.03em;` },
                            $h("span", { "class": "kpm-gt" },
                              $T("à", "to")
                            )
                          ),
                          ($l($v.resRollMax)).map((r) => [
                            $h("span", { "class": r?.cls },
                              (r?.isD) ? [
                                $h("span", { "class": "kpm-stack", "style": r?.st },
                                  "0",
                                  $h("br", null),
                                  "1",
                                  $h("br", null),
                                  "2",
                                  $h("br", null),
                                  "3",
                                  $h("br", null),
                                  "4",
                                  $h("br", null),
                                  "5",
                                  $h("br", null),
                                  "6",
                                  $h("br", null),
                                  "7",
                                  $h("br", null),
                                  "8",
                                  $h("br", null),
                                  "9",
                                  $h("br", null),
                                  "0",
                                  $h("br", null),
                                  "1",
                                  $h("br", null),
                                  "2",
                                  $h("br", null),
                                  "3",
                                  $h("br", null),
                                  "4",
                                  $h("br", null),
                                  "5",
                                  $h("br", null),
                                  "6",
                                  $h("br", null),
                                  "7",
                                  $h("br", null),
                                  "8",
                                  $h("br", null),
                                  "9"
                                )
                              ] : null,
                              (r?.isS) ? [
                                $t(r?.ch)
                              ] : null
                            )
                          ])
                        ] : null
                      )
                    ),
                    $h("span", { "class": "kpm-in", "style": "--i: 2; display: block; margin-top: 8px; font-family: var(--font-display); font-size: 22px; line-height: 1.2; font-weight: 600; letter-spacing: -0.02em; color: var(--ink-soft);" },
                      $t($v.resUnit)
                    )
                  ),
                  $h("ul", { "style": "position: relative; list-style: none; margin: 24px 0 0; padding: 0; display: flex; gap: 8px;" },
                    $h("li", { "class": "kpm-slL", "style": "display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px 0 14px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 8px 20px rgba(16,24,40,0.06); font-size: 15px; font-weight: 600; color: var(--ink); white-space: nowrap;" },
                      $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("circle", { "cx": "12", "cy": "8", "r": "4", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                        $h("path", { "d": "M4.5 20.5c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                      ),
                      $t($v.comptesTxt)
                    ),
                    $h("li", { "class": "kpm-slR", "style": "display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px 0 14px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 8px 20px rgba(16,24,40,0.06); font-size: 15px; font-weight: 600; color: var(--ink); white-space: nowrap;" },
                      ($v.pill2Time) ? [
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("circle", { "cx": "12", "cy": "12", "r": "9", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                          $h("path", { "d": "M12 7v5l3.2 2", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ] : null,
                      ($v.pill2Crea) ? [
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("circle", { "cx": "9", "cy": "8", "r": "3.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                          $h("path", { "d": "M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" }),
                          $h("path", { "d": "M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 13.9c1.8 0.9 3 2.8 3 5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                        )
                      ] : null,
                      ($v.pill2Cost) ? [
                        $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M17.5 6.2a7 7 0 1 0 0 11.6", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" }),
                          $h("path", { "d": "M4.5 10.2h9M4.5 13.8h9", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                        )
                      ] : null,
                      $t($v.pill2Txt)
                    )
                  ),
                  $h("p", { "class": "kpm-in kpm-badge", "style": "--i: 5; position: relative; margin: 16px 0 0; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px 0 10px; border-radius: 999px; background: #EEF5FF; box-shadow: inset 0 0 0 1px rgba(11,111,224,0.22); font-size: 15px; font-weight: 600; color: #0A63C9; white-space: nowrap;" },
                    $h("span", { "aria-hidden": "true", "style": "width: 22px; height: 22px; border-radius: 50%; background: #0B6FE0; display: grid; place-items: center;" },
                      ($v.vOk) ? [
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ] : null,
                      ($v.vWarn) ? [
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("circle", { "cx": "12", "cy": "12", "r": "8", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.6" }),
                          $h("path", { "d": "M12 8v4.5l2.6 1.6", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ] : null
                    ),
                    $t($v.verdict)
                  ),
                  $h("div", { "class": "kpm-in", "style": "--i: 6; position: relative; margin-top: 8px; width: 100%; display: flex; flex-direction: column; align-items: center;" },
                    $h("button", { "type": "button", "class": "kpm-calcbtn", "aria-expanded": $v.calcAria, "aria-controls": "kpm-calc", "onClick": $v.toggleCalc, "style": "display: inline-flex; align-items: center; gap: 6px; height: 44px; padding: 0 12px; font-size: 15px; font-weight: 600; color: var(--ink-muted);" },
                      $T("Voir le calcul", "See the math"),
                      $h("svg", { "class": "kpm-chev", "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M6 9l6 6 6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ),
                    $h("div", { "id": "kpm-calc", "class": $v.calcCls, "style": "width: 100%;" },
                      $h("div", null,
                        $h("div", { "class": "kpm-accin", "style": "margin-top: 8px; margin-bottom: 4px; padding: 20px; border-radius: 20px; background: #FFFFFF; box-shadow: var(--shadow-card); text-align: left; font-family: var(--font-mono); font-size: 15px; line-height: 1.6; color: var(--ink-faint);" },
                          $h("span", { "style": "display: block;" },
                            $t($v.calc1)
                          ),
                          $h("span", { "style": "display: block; font-size: 13px;" },
                            $T("(hypothèse, pas une promesse de gain)", "(an assumption, not a promise of earnings)")
                          ),
                          $h("span", { "style": "display: block; margin-top: 8px;" },
                            $t($v.calc2)
                          ),
                          $h("span", { "style": "display: block;" },
                            $t($v.calc3)
                          ),
                          $h("span", { "style": "display: block; margin-top: 8px; color: var(--ink); font-weight: 500;" },
                            $t($v.calc4)
                          ),
                          ($v.calcCrea) ? [
                            $h("span", { "style": "display: block; margin-top: 8px;" },
                              $t($v.calc5)
                            )
                          ] : null
                        )
                      )
                    )
                  )
                ),
                $h("section", { "aria-labelledby": "apps-titre", "style": "position: relative; margin-top: 48px;" },
                  $h("h2", { "id": "apps-titre", "class": "kpm-in", "style": "--i: 7; margin: 0; font-family: var(--font-display); font-size: 28px; line-height: 1.15; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                    $T("Tes {0} apps à copier", "Your {0} apps to copy", [$t($v.nApps)])
                  ),
                  $h("div", { "class": "kpm-in3", "style": "--i: 8; margin-top: 24px;" },
                    $h("div", { "class": "kpm-float" },
                      $h("div", { "class": "kpm-ring" },
                        $h("span", { "aria-hidden": "true", "class": "kpm-conic" }),
                        $h("article", { "aria-labelledby": "f-nom", "style": "position: relative; padding: 24px; border-radius: 23px; background: #FFFFFF;" },
                          $h("div", { "style": "display: flex; align-items: center; gap: 16px;" },
                            $h("span", { "aria-hidden": "true", "class": "kpm-img", "style": `${$t($v.f?.bg)} display: block; width: 72px; height: 72px; border-radius: 18px; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2, 0 8px 20px rgba(16,24,40,0.10);` }),
                            $h("div", { "style": "min-width: 0; text-align: left;" },
                              $h("h3", { "id": "f-nom", "style": "margin: 0; font-family: var(--font-display); font-size: 28px; line-height: 1.05; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                                $t($v.f?.nom)
                              ),
                              $h("p", { "style": "margin: 6px 0 0; font-size: 15px; line-height: 1.4; color: var(--ink-muted);" },
                                $t($v.f?.quoi)
                              )
                            )
                          ),
                          ($v.f?.bestTxt) ? [
                            $h("p", { "style": "margin: 32px 0 0; text-align: left;" },
                              $h("span", { "class": "visually-hidden" },
                                $t($v.f?.bestSr)
                              ),
                              $h("span", { "aria-hidden": "true", "style": "display: block; margin-left: -4px;" },
                                $h("span", { "class": "kpm-roll", "style": "font-family: var(--font-display); font-size: 72px; font-weight: 800; letter-spacing: -0.06em; color: var(--ink);" },
                                  ($l($v.f?.best)).map((r) => [
                                    $h("span", { "class": r?.cls },
                                      (r?.isD) ? [
                                        $h("span", { "class": "kpm-stack", "style": r?.st },
                                          "0",
                                          $h("br", null),
                                          "1",
                                          $h("br", null),
                                          "2",
                                          $h("br", null),
                                          "3",
                                          $h("br", null),
                                          "4",
                                          $h("br", null),
                                          "5",
                                          $h("br", null),
                                          "6",
                                          $h("br", null),
                                          "7",
                                          $h("br", null),
                                          "8",
                                          $h("br", null),
                                          "9",
                                          $h("br", null),
                                          "0",
                                          $h("br", null),
                                          "1",
                                          $h("br", null),
                                          "2",
                                          $h("br", null),
                                          "3",
                                          $h("br", null),
                                          "4",
                                          $h("br", null),
                                          "5",
                                          $h("br", null),
                                          "6",
                                          $h("br", null),
                                          "7",
                                          $h("br", null),
                                          "8",
                                          $h("br", null),
                                          "9"
                                        )
                                      ] : null,
                                      (r?.isS) ? [
                                        $t(r?.ch)
                                      ] : null
                                    )
                                  ])
                                )
                              ),
                              $h("span", { "style": "display: block; margin-top: 10px; font-size: 15px; line-height: 1.4; color: var(--ink-soft);" },
                                $T("de vues sur sa meilleure vidéo", "views on its top video")
                              )
                            )
                          ] : null,
                          ($v.f?.bestVid) ? [
                            $h("button", { "type": "button", "class": "kpm-best", "aria-haspopup": "dialog", "onClick": $v.f?.play },
                              $h("span", { "class": "visually-hidden" },
                                $T("{0} de vues sur sa meilleure vidéo : la regarder", "{0} views on its top video: watch it", [$t($v.f?.bestSr)])
                              ),
                              $h("span", { "aria-hidden": "true", "style": "display: flex; align-items: center; gap: 16px;" },
                                $h("span", { "style": "display: block; margin-left: -4px;" },
                                  $h("span", { "class": "kpm-roll", "style": "font-family: var(--font-display); font-size: 72px; font-weight: 800; letter-spacing: -0.06em; color: var(--ink);" },
                                    ($l($v.f?.best)).map((r) => [
                                      $h("span", { "class": r?.cls },
                                        (r?.isD) ? [
                                          $h("span", { "class": "kpm-stack", "style": r?.st },
                                            "0",
                                            $h("br", null),
                                            "1",
                                            $h("br", null),
                                            "2",
                                            $h("br", null),
                                            "3",
                                            $h("br", null),
                                            "4",
                                            $h("br", null),
                                            "5",
                                            $h("br", null),
                                            "6",
                                            $h("br", null),
                                            "7",
                                            $h("br", null),
                                            "8",
                                            $h("br", null),
                                            "9",
                                            $h("br", null),
                                            "0",
                                            $h("br", null),
                                            "1",
                                            $h("br", null),
                                            "2",
                                            $h("br", null),
                                            "3",
                                            $h("br", null),
                                            "4",
                                            $h("br", null),
                                            "5",
                                            $h("br", null),
                                            "6",
                                            $h("br", null),
                                            "7",
                                            $h("br", null),
                                            "8",
                                            $h("br", null),
                                            "9"
                                          )
                                        ] : null,
                                        (r?.isS) ? [
                                          $t(r?.ch)
                                        ] : null
                                      )
                                    ])
                                  )
                                ),
                                $h("span", { "class": "kpm-playb" },
                                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 3px;" },
                                    $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "#FFFFFF" })
                                  )
                                )
                              ),
                              $h("span", { "aria-hidden": "true", "style": "display: block; margin-top: 10px; font-size: 15px; line-height: 1.4; color: var(--ink-soft);" },
                                $T("de vues sur sa meilleure vidéo", "views on its top video")
                              )
                            )
                          ] : null,
                          $h("p", { "style": "margin: 24px 0 0; display: flex; align-items: center; gap: 8px; padding-top: 20px; border-top: 1px solid #EEF0F3; font-size: 15px; color: var(--ink-soft); text-align: left;" },
                            $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("circle", { "cx": "9", "cy": "8", "r": "3.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                              $h("path", { "d": "M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" }),
                              $h("path", { "d": "M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 13.9c1.8 0.9 3 2.8 3 5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                            ),
                            $h("span", null,
                              $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                                $t($v.f?.comptesTxt)
                              ),
                              " ", $T("la poussent", "pushing it")
                            )
                          ),
                          $h("div", { "style": "margin-top: 24px; display: flex; justify-content: center;" },
                            $h("span", { "class": "kpm-cta" },
                              $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.f?.open },
                                $T("Voir sa stratégie", "See its strategy"),
                                $h("span", { "class": "sw-btn-tile" },
                                  $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                    $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                  )
                                )
                              )
                            )
                          )
                        )
                      )
                    )
                  ),
                  ($v.paywall) ? [
                    $h("div", { "class": $v.rvLocked, "data-rv": "s8-locked", "ref": $v.rvRef, "style": `${$t($v.lockedGrid)} margin-top: 20px; display: grid; gap: 16px;` },
                      ($l($v.others)).map((o) => [
                        $h("button", { "type": "button", "class": "kpm-locked", "onClick": $v.openPaywall, "aria-label": $T("App verrouillée : tout débloquer", "Locked app: unlock everything"), "style": "position: relative; display: block; width: 100%; height: 148px; padding: 20px; border-radius: 24px; background: #FFFFFF; box-shadow: var(--shadow-card); overflow: hidden;" },
                          $h("span", { "aria-hidden": "true", "class": "kpm-blur kpm-img", "style": `${$t(o?.bg)} display: block; width: 48px; height: 48px; border-radius: 12px; box-shadow: 0 0 0 1px #ECEEF2;` }),
                          $h("span", { "aria-hidden": "true", "class": "kpm-blur", "style": "display: block; margin-top: 14px; font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                            $t(o?.nom)
                          ),
                          $h("span", { "aria-hidden": "true", "class": "kpm-blur", "style": "display: block; margin-top: 2px; font-size: 15px; color: var(--ink-muted); white-space: nowrap; overflow: hidden;" },
                            $t(o?.quoi)
                          ),
                          $h("span", { "aria-hidden": "true", "class": "kpm-lockb", "style": "position: absolute; left: 50%; top: 50%; width: 48px; height: 48px; margin: -24px 0 0 -24px; border-radius: 50%; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.08), 0 12px 28px rgba(16,24,40,0.14); display: grid; place-items: center;" },
                            $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8" }),
                              $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8", "stroke-linecap": "round" })
                            )
                          )
                        )
                      ])
                    ),
                    $h("div", { "class": $v.rvBand, "data-rv": "s8-band", "ref": $v.rvRef, "style": "margin-top: 16px; padding: 24px 20px; border-radius: 24px; background: #FFFFFF; box-shadow: var(--shadow-card); display: flex; flex-direction: column; align-items: center; text-align: center;" },
                      $h("span", { "aria-hidden": "true", "style": "display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #EEF5FF;" },
                        $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                          $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                        )
                      ),
                      $h("p", { "style": "margin: 12px 0 0; font-size: 17px; font-weight: 700; color: var(--ink);" },
                        $t($v.moreTxt)
                      ),
                      $h("p", { "style": "margin: 4px 0 0; font-size: 15px; color: var(--ink-muted);" },
                        $T("29,99 € par mois, sans engagement", "$29.99 a month, no commitment")
                      ),
                      $h("span", { "class": "kpm-cta", "style": "margin-top: 20px;" },
                        $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "href": $p("/inscription") },
                          $T("Tout débloquer", "Unlock everything"),
                          $h("span", { "class": "sw-btn-tile" },
                            $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        )
                      )
                    )
                  ] : null,
                  ($v.film) ? [
                    $h("div", { "style": "margin-top: 20px; display: flex; flex-direction: column; gap: 12px;" },
                      ($l($v.others)).map((o) => [
                        $h("button", { "type": "button", "class": o?.rowCls, "data-rv": o?.rvKey, "ref": $v.rvRef, "onClick": o?.open, "aria-label": o?.aria, "style": `${$t(o?.rowStyle)} position: relative; display: flex; align-items: center; gap: 16px; width: 100%; padding: 18px 18px 18px 18px; border-radius: 24px; background: #FFFFFF; box-shadow: var(--shadow-card);` },
                          $h("span", { "aria-hidden": "true", "class": "kpm-img", "style": `${$t(o?.bg)} display: block; width: 56px; height: 56px; border-radius: 14px; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2, 0 6px 16px rgba(16,24,40,0.08);` }),
                          $h("span", { "style": "flex: 1 1 auto; min-width: 0;" },
                            $h("span", { "style": "display: block; font-family: var(--font-display); font-size: 22px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                              $t(o?.nom)
                            ),
                            $h("span", { "style": "display: block; margin-top: 4px; font-size: 15px; line-height: 1.35; color: var(--ink-muted);" },
                              $t(o?.line)
                            ),
                            $h("span", { "style": "display: block; margin-top: 8px; font-size: 15px; font-weight: 600; color: #0A63C9;" },
                              $T("Voir sa stratégie", "See its strategy")
                            )
                          ),
                          $h("span", { "aria-hidden": "true", "style": "flex-shrink: 0; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: #EEF5FF; color: #0B6FE0;" },
                            $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        )
                      ])
                    ),
                    $h("div", { "class": $v.rvBand, "data-rv": "s8-band", "ref": $v.rvRef, "style": "margin-top: 16px; padding: 20px; border-radius: 24px; background: rgba(255,255,255,0.7); box-shadow: inset 0 0 0 1px #E6E7EC; display: flex; align-items: center; gap: 14px;" },
                      $h("span", { "aria-hidden": "true", "style": "flex-shrink: 0; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #EEF5FF;" },
                        $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("circle", { "cx": "12", "cy": "12", "r": "8.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                          $h("circle", { "cx": "12", "cy": "12", "r": "4.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                          $h("circle", { "cx": "12", "cy": "12", "r": "1.4", "fill": "#0B6FE0" })
                        )
                      ),
                      $h("p", { "style": "margin: 0; font-size: 16px; line-height: 1.35; font-weight: 600; color: var(--ink);" },
                        $t($v.moreFilm)
                      )
                    )
                  ] : null
                )
              )
            ] : null,
            ($v.isStep9) ? [
              $h("main", { "style": "position: relative; overflow-x: clip; flex: 1 0 auto; padding: 0 20px 64px; box-sizing: border-box;" },
                $h("section", { "aria-labelledby": "strat-titre", "style": "position: relative; padding-top: 40px; display: flex; flex-direction: column; align-items: center; text-align: center;" },
                  $h("div", { "aria-hidden": "true", "class": "kpm-halo", "style": "position: absolute; left: 50%; top: -40px; width: 480px; height: 380px; margin-left: -240px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.16), rgba(11,111,224,0.05) 60%, rgba(11,111,224,0) 100%); pointer-events: none;" }),
                  $h("span", { "class": "kpm-in", "style": "--i: 0; position: relative; display: block;" },
                    $h("span", { "role": "img", "aria-label": $v.s9?.alt, "class": "kpm-img", "style": `${$t($v.s9?.bg)} display: block; width: 88px; height: 88px; border-radius: 22px; box-shadow: 0 0 0 1px #ECEEF2, 0 16px 36px rgba(16,24,40,0.12);` })
                  ),
                  $h("h1", { "id": "strat-titre", "style": "position: relative; margin: 24px 0 0; max-width: 340px; font-family: var(--font-display); font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink); text-wrap: balance;" },
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": "--w: 2;" },
                        $T("Copie", "Copy")
                      )
                    ),
                    " ",
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": "--w: 3;" },
                        $t($v.s9?.nom)
                      )
                    )
                  ),
                  $h("p", { "class": "kpm-in", "style": "--i: 3; position: relative; margin: 8px 0 0; max-width: 320px; font-size: 15px; line-height: 1.4; color: var(--ink-muted); text-wrap: balance;" },
                    $t($v.s9?.sub)
                  )
                ),
                ($v.s9?.hasHooks) ? [
                  $h("section", { "class": $v.rvHooks, "data-rv": "s9-hooks", "ref": $v.rvRef, "aria-labelledby": "accroches-titre", "style": "margin-top: 56px;" },
                    $h("h2", { "id": "accroches-titre", "style": "margin: 0; font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                      $t($v.s9?.hooksTitle)
                    ),
                    $h("ul", { "class": "kpm-rail", "aria-label": $T("Accroches", "Hooks"), "style": "list-style: none; margin: 0 -20px; padding: 30px 20px 12px; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 20px;" },
                      ($l($v.s9?.hooks)).map((h) => [
                        $h("li", { "class": "kpm-deal", "style": `${$t(h?.st)} flex-shrink: 0; scroll-snap-align: start;` },
                          (h?.isVid) ? [
                            (h?.hasCap) ? [
                              $h("p", { "dir": "auto", "class": "kpm-hcap" },
                                $t(h?.texte)
                              )
                            ] : null,
                            $h("div", { "class": "kpm-vid" },
                              $h("span", { "aria-hidden": "true", "class": "kpm-vidph" },
                                $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 2px;" },
                                  $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "currentColor" })
                                )
                              ),
                              $h("iframe", { "src": $u(h?.embed), "title": h?.title, "loading": "lazy", "allow": "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write", "allowfullscreen": "true", "style": "position: absolute; inset: 0; width: 100%; height: 100%; border: 0;" })
                            )
                          ] : null,
                          (h?.isCard) ? [
                            $h("button", { "type": "button", "class": h?.cls, "onClick": h?.tap, "style": "display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; width: 150px; height: 267px; box-sizing: border-box; padding: 14px; border-radius: 18px; background: #0E0F12; box-shadow: 0 1px 2px rgba(16,24,40,0.10), 0 16px 32px rgba(16,24,40,0.18); text-align: center; color: #FFFFFF;" },
                              (h?.isHook) ? [
                                $h("span", { "dir": "auto", "style": `${$t(h?.textSt)} display: block; line-height: 1.25; font-weight: 700; color: #FFFFFF; overflow-wrap: anywhere;` },
                                  $t(h?.texte)
                                )
                              ] : null,
                              (h?.isBest) ? [
                                $h("span", { "style": "display: block; font-family: var(--font-display); font-size: 44px; line-height: 1; font-weight: 800; letter-spacing: -0.05em; color: #FFFFFF; white-space: nowrap;" },
                                  $t(h?.big)
                                ),
                                $h("span", { "style": "display: block; font-size: 15px; font-weight: 600; color: rgba(255,255,255,0.72);" },
                                  $T("vues", "views")
                                )
                              ] : null
                            )
                          ] : null,
                          $h("span", { "style": "display: block; margin-top: 12px; font-family: var(--font-display); font-size: 19px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                            $t(h?.vues)
                          ),
                          (h?.hasProfil) ? [
                            $h("a", { "class": "kpm-acct", "href": $p($u(h?.profil)), "target": "_blank", "rel": "noopener", "aria-label": h?.profilAria },
                              $h("span", null,
                                $t(h?.compte)
                              )
                            )
                          ] : null,
                          (h?.noProfil) ? [
                            $h("span", { "style": "display: block; margin-top: 2px; font-size: 15px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(h?.compte)
                            )
                          ] : null
                        )
                      ])
                    )
                  )
                ] : null,
                ($v.s9?.hasRes) ? [
                  $h("section", { "class": $v.rvAcc, "data-rv": "s9-acc", "ref": $v.rvRef, "aria-labelledby": "comptes-titre", "style": "margin-top: 48px;" },
                    $h("h2", { "id": "comptes-titre", "style": "margin: 0; font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                      $T("Les comptes qui la poussent", "The accounts pushing it")
                    ),
                    $h("ul", { "style": "list-style: none; margin: 20px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px;" },
                      ($l($v.s9?.reseau)).map((r) => [
                        $h("li", null,
                          $h("a", { "class": "kpm-arow", "href": $p($u(r?.href)), "target": "_blank", "rel": "noopener", "aria-label": r?.aria },
                            $h("span", { "aria-hidden": "true", "class": "kpm-av", "style": `${$t(r?.st)} display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; background: #EAF2FF; box-shadow: inset 0 0 0 1px rgba(11,111,224,0.14); font-family: var(--font-display); font-size: 17px; font-weight: 700; color: #0B6FE0;` },
                              $t(r?.ini)
                            ),
                            $h("span", { "aria-hidden": "true", "style": "flex: 1 1 auto; min-width: 0;" },
                              $h("span", { "style": "display: flex; align-items: baseline; gap: 8px;" },
                                $h("span", { "style": "flex: 0 1 auto; min-width: 0; font-size: 16px; line-height: 1.3; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                  $t(r?.handle)
                                ),
                                $h("span", { "style": "flex-shrink: 0; margin-left: auto; font-size: 13px; color: var(--ink-faint); white-space: nowrap;" },
                                  $t(r?.pays)
                                )
                              ),
                              $h("span", { "style": "display: block; margin-top: 2px; font-size: 14px; line-height: 1.35; color: var(--ink-muted);" },
                                $t(r?.stats)
                              )
                            ),
                            $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: #9AA1AB;" },
                              $h("path", { "d": "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5", "fill": "none", "stroke": "currentColor", "stroke-width": "1.9", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        )
                      ])
                    ),
                    $h("p", { "style": "margin: 16px 0 0; font-size: 17px; line-height: 1.35; font-weight: 600; color: var(--ink);" },
                      $h("span", { "style": "white-space: nowrap;" },
                        $t($v.s9?.planA)
                      ),
                      " · ",
                      $h("span", { "style": "white-space: nowrap;" },
                        $t($v.s9?.planB)
                      )
                    ),
                    $h("p", { "style": "margin: 20px 0 0; padding-top: 16px; border-top: 1px solid #E3E5EA; font-size: 15px; color: var(--ink-faint);" },
                      $T("{0} en fait tourner", "{0} runs", [$t($v.s9?.nom)]), " ",
                      $h("strong", { "style": "font-weight: 700; color: var(--ink-soft);" },
                        $t($v.s9?.appComptes)
                      )
                    )
                  )
                ] : null,
                $h("section", { "class": $v.rvWeeks, "data-rv": "s9-weeks", "ref": $v.rvRef, "aria-labelledby": "semaines-titre", "style": "margin-top: 56px;" },
                  $h("h2", { "id": "semaines-titre", "style": "margin: 0; font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                    $T("Tes 4 semaines", "Your 4 weeks")
                  ),
                  $h("div", { "style": "position: relative; margin-top: 24px;" },
                    $h("span", { "aria-hidden": "true", "class": "kpm-line", "style": "position: absolute; left: 15px; top: 16px; bottom: 40px; width: 2px; border-radius: 1px; background: linear-gradient(180deg, #0B6FE0, #4C9AFF 55%, #CFE2FF);" }),
                    $h("ol", { "style": "position: relative; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 28px;" },
                      ($l($v.s9?.weeks)).map((w) => [
                        $h("li", { "style": `${$t(w?.st)} display: flex; align-items: flex-start; gap: 16px;` },
                          $h("span", { "aria-hidden": "true", "class": "kpm-wdot", "style": "display: grid; place-items: center; width: 32px; height: 32px; flex-shrink: 0; border-radius: 50%; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); box-shadow: 0 0 0 4px #F6F7F9, 0 6px 14px rgba(11,111,224,0.30); font-size: 15px; font-weight: 700; color: #FFFFFF;" },
                            $t(w?.n)
                          ),
                          $h("span", { "class": "kpm-wtxt", "style": "display: block; padding-top: 3px;" },
                            $h("span", { "style": "display: block; font-family: var(--font-display); font-size: 20px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                              $t(w?.k)
                            ),
                            $h("span", { "style": "display: block; margin-top: 4px; font-size: 15px; line-height: 1.45; color: var(--ink-muted);" },
                              $t(w?.t)
                            )
                          )
                        )
                      ])
                    )
                  )
                ),
                ($v.s9?.hasPrice) ? [
                  $h("section", { "class": $v.rvPrice, "data-rv": "s9-price", "ref": $v.rvRef, "aria-labelledby": "prix-titre", "style": "margin-top: 56px;" },
                    $h("h2", { "id": "prix-titre", "style": "margin: 0; font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                      $T("Ce qu’elle facture", "What it charges")
                    ),
                    $h("div", { "style": "margin-top: 20px; padding: 24px; border-radius: 24px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 20px 48px rgba(16,24,40,0.08);" },
                      $h("span", { "class": "visually-hidden" },
                        $t($v.s9?.priceSr)
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kpm-roll", "style": `${$t($v.s9?.priceStyle)} font-family: var(--font-display); font-weight: 800; letter-spacing: -0.06em; color: var(--ink);` },
                        ($v.usd) ? [
                          $h("span", { "class": "kpm-sl kpm-sep" },
                            "$"
                          )
                        ] : null,
                        ($l($v.s9?.pMin)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ]),
                        $h("span", { "style": `${$t($v.s9?.priceAStyle)} display: block; line-height: 1; font-weight: 700; letter-spacing: -0.02em;` },
                          $h("span", { "class": "kpm-gt" },
                            $T("à", "to")
                          )
                        ),
                        ($v.usd) ? [
                          $h("span", { "class": "kpm-sl kpm-sep" },
                            "$"
                          )
                        ] : null,
                        ($l($v.s9?.pMax)).map((r) => [
                          $h("span", { "class": r?.cls },
                            (r?.isD) ? [
                              $h("span", { "class": "kpm-stack", "style": r?.st },
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9",
                                $h("br", null),
                                "0",
                                $h("br", null),
                                "1",
                                $h("br", null),
                                "2",
                                $h("br", null),
                                "3",
                                $h("br", null),
                                "4",
                                $h("br", null),
                                "5",
                                $h("br", null),
                                "6",
                                $h("br", null),
                                "7",
                                $h("br", null),
                                "8",
                                $h("br", null),
                                "9"
                              )
                            ] : null,
                            (r?.isS) ? [
                              $t(r?.ch)
                            ] : null
                          )
                        ]),
                        ($v.eur) ? [
                          $h("span", { "class": "kpm-sl kpm-gap" }),
                          $h("span", { "class": "kpm-sl kpm-sep" },
                            "€"
                          )
                        ] : null
                      ),
                      $h("span", { "style": "display: block; margin-top: 10px; font-size: 17px; font-weight: 600; color: var(--ink-soft);" },
                        $T("achats intégrés sur l’App Store", "in-app purchases on the App Store")
                      )
                    )
                  )
                ] : null,
                ($v.paywall) ? [
                  $h("section", { "class": $v.rvEnd, "data-rv": "s9-end", "ref": $v.rvRef, "aria-labelledby": "pro-titre", "style": "position: relative; margin-top: 64px; height: 380px; border-radius: 28px; overflow: hidden; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 20px 48px rgba(16,24,40,0.08);" },
                    $h("div", { "aria-hidden": "true", "class": "kpm-blur", "style": "position: absolute; inset: 28px 24px; filter: blur(9px);" },
                      $h("div", { "style": "display: flex; align-items: center; gap: 12px;" },
                        $h("span", { "style": "display: flex;" },
                          ($l($v.s9?.lockLogos)).map((l) => [
                            $h("span", { "class": "kpm-img", "style": `${$t(l?.st)} display: block; width: 48px; height: 48px; border-radius: 12px; box-shadow: 0 0 0 2px #FFFFFF;` })
                          ])
                        ),
                        $h("span", { "style": "font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                          $t($v.s9?.lockTitle)
                        )
                      ),
                      $h("div", { "style": "margin-top: 20px; display: flex; gap: 12px;" },
                        $h("span", { "style": "width: 96px; height: 170px; flex-shrink: 0; border-radius: 14px; background: #0E0F12; display: grid; place-items: center;" },
                          $h("span", { "style": "width: 56px; height: 8px; border-radius: 4px; background: #FFFFFF;" })
                        ),
                        $h("span", { "style": "width: 96px; height: 170px; flex-shrink: 0; border-radius: 14px; background: #0E0F12; display: grid; place-items: center;" },
                          $h("span", { "style": "width: 64px; height: 8px; border-radius: 4px; background: #FFFFFF;" })
                        ),
                        $h("span", { "style": "width: 96px; height: 170px; flex-shrink: 0; border-radius: 14px; background: #0E0F12; display: grid; place-items: center;" },
                          $h("span", { "style": "width: 48px; height: 8px; border-radius: 4px; background: #FFFFFF;" })
                        )
                      )
                    ),
                    $h("div", { "style": "position: absolute; inset: 0; padding: 0 24px; background: radial-gradient(70% 58% at 50% 52%, rgba(255,255,255,0.95), rgba(255,255,255,0.72) 60%, rgba(255,255,255,0.2)); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;" },
                      $h("span", { "aria-hidden": "true", "class": "kpm-lockb", "style": "display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.08), 0 12px 28px rgba(16,24,40,0.14);" },
                        $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8" }),
                          $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8", "stroke-linecap": "round" })
                        )
                      ),
                      $h("h2", { "id": "pro-titre", "style": "margin: 20px 0 0; font-family: var(--font-display); font-size: 28px; line-height: 1.12; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                        $T("La stratégie de", "The strategy behind"),
                        $h("br", null),
                        $t($v.s9?.lockN)
                      ),
                      $h("span", { "class": "kpm-cta", "style": "margin-top: 24px;" },
                        $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "href": $p("/inscription") },
                          $T("Tout débloquer", "Unlock everything"),
                          $h("span", { "class": "sw-btn-tile" },
                            $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                              $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                            )
                          )
                        )
                      ),
                      $h("p", { "style": "margin: 14px 0 0; font-size: 15px; color: var(--ink-muted);" },
                        $T("29,99 € par mois, sans engagement", "$29.99 a month, no commitment")
                      )
                    )
                  )
                ] : null,
                ($v.film) ? [
                  $h("div", { "class": $v.rvEnd, "data-rv": "s9-end", "ref": $v.rvRef, "style": "margin-top: 64px; display: flex; flex-direction: column; align-items: center; gap: 8px;" },
                    $h("span", { "class": "kpm-cta" },
                      $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.nextApp },
                        $T("App suivante", "Next app"),
                        $h("span", { "class": "sw-btn-tile" },
                          $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ),
                    $h("button", { "type": "button", "class": "kpm-quiet", "onClick": $v.toPlan, "style": "min-height: 48px; padding: 0 18px; font-size: 16px; font-weight: 600; color: var(--ink-muted);" },
                      $T("Retour au plan", "Back to my plan")
                    )
                  )
                ] : null
              )
            ] : null
          )
        ),
        $h("div", { "class": $v.headCls },
          $h("span", { "aria-hidden": "true", "class": "kpm-headbg" }),
          $h("header", { "style": "position: relative; height: 56px; padding: 0 20px; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between;" },
            $h("a", { "class": "sw-logo kpm-logo-btn", "href": $p("/"), "aria-label": $T("kopycat, accueil", "Kopycat home") },
              $h("svg", { "class": "sw-logo-mark", "width": "26", "height": "26", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#0B6FE0" }),
                $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#0B6FE0" }),
                $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#0E0F12" }),
                $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#0E0F12" }),
                $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#0E0F12" }),
                $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#0E0F12" })
              ),
              $h("span", { "class": "sw-wordmark" },
                $T("kopycat", "kopycat")
              )
            ),
            ($v.hasBack) ? [
              $h("button", { "type": "button", "class": "kpm-back", "aria-label": $v.backLabel, "onClick": $v.back, "style": "width: 44px; height: 44px; padding: 0; box-sizing: border-box; border-radius: 50%; border: 1px solid #E6E6EA; background: #FFFFFF; color: #0E0F12; display: grid; place-items: center;" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M19 12H5M11 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                )
              )
            ] : null
          ),
          $h("div", { "role": "progressbar", "aria-label": $T("Progression", "Progress"), "aria-valuemin": "0", "aria-valuemax": "6", "aria-valuenow": $v.progNow, "style": "position: relative; display: flex; justify-content: center; gap: 6px; padding: 8px 0;" },
            ($l($v.segs)).map((g) => [
              $h("span", { "class": g?.cls },
                $h("span", { "class": "kpm-fill" })
              )
            ])
          )
        ),
        ($v.showSheet) ? [
          $h("div", { "class": $v.sheetCls, "role": "dialog", "aria-modal": "true", "aria-labelledby": "sh-titre", "onKeyDown": $v.onSheetKey, "style": "position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; justify-content: flex-end; align-items: center;" },
            $h("div", { "class": "kpm-sh-bg", "onClick": $v.closeSheet, "style": "position: absolute; inset: 0; background: rgba(14,15,18,0.45); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);" }),
            $h("div", { "class": "kpm-sh-card", "style": "position: relative; width: 100%; max-width: 560px; box-sizing: border-box; padding: 10px 20px calc(16px + env(safe-area-inset-bottom)); border-radius: 28px 28px 0 0; background: #FFFFFF; box-shadow: 0 -20px 60px rgba(14,15,18,0.22); display: flex; flex-direction: column; align-items: center;" },
              $h("span", { "aria-hidden": "true", "style": "display: block; width: 40px; height: 5px; border-radius: 3px; background: #D5DAE1;" }),
              $h("div", { "style": "align-self: stretch; margin-top: 6px; display: flex; align-items: center; justify-content: space-between; gap: 12px;" },
                $h("h2", { "id": "sh-titre", "style": "margin: 0; min-width: 0; font-family: var(--font-display); font-size: 22px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                  $t($v.sh?.titre)
                ),
                $h("button", { "type": "button", "class": "kpm-x", "ref": $v.sheetX, "aria-label": $T("Fermer", "Close"), "onClick": $v.closeSheet, "style": "flex-shrink: 0; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #F1F3F6; color: #0E0F12; display: grid; place-items: center;" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                  )
                )
              ),
              $h("div", { "class": "kpm-shv" },
                $h("span", { "aria-hidden": "true", "class": "kpm-vidph" },
                  $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 2px;" },
                    $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "currentColor" })
                  )
                ),
                $h("iframe", { "src": $u($v.sh?.embed), "title": $v.sh?.title, "allow": "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write", "allowfullscreen": "true", "style": "position: absolute; inset: 0; width: 100%; height: 100%; border: 0;" })
              ),
              $h("p", { "style": "margin: 6px 0 0; max-width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; color: var(--ink-muted);" },
                $h("strong", { "style": "flex-shrink: 0; font-weight: 700; color: #0E0F12; white-space: nowrap;" },
                  $t($v.sh?.vues)
                ),
                ($v.sh?.hasProfil) ? [
                  $h("span", { "aria-hidden": "true" },
                    "·"
                  ),
                  $h("a", { "class": "kpm-acct", "href": $p($u($v.sh?.profil)), "target": "_blank", "rel": "noopener", "aria-label": $v.sh?.profilAria, "style": "min-width: 0;" },
                    $h("span", null,
                      $t($v.sh?.compte)
                    )
                  )
                ] : null
              )
            )
          )
        ] : null,
        ($v.showPaywall) ? [
          $h("div", { "class": $v.pwCls, "role": "dialog", "aria-modal": "true", "aria-labelledby": "pw-titre", "style": "position: absolute; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box;" },
            $h("div", { "class": "kpm-pw-bg", "onClick": $v.closePaywall, "style": "position: absolute; inset: 0; background: rgba(14,15,18,0.4); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);" }),
            $h("div", { "class": "kpm-pw-card", "style": "position: relative; width: 100%; max-width: 350px; box-sizing: border-box; padding: 40px 24px 36px; border-radius: 28px; background: #FFFFFF; box-shadow: 0 30px 80px rgba(14,15,18,0.30); display: flex; flex-direction: column; align-items: center; text-align: center;" },
              $h("button", { "type": "button", "class": "kpm-x", "aria-label": $T("Fermer", "Close"), "onClick": $v.closePaywall, "style": "position: absolute; top: 12px; right: 12px; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #F1F3F6; color: #0E0F12; display: grid; place-items: center;" },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                )
              ),
              $h("span", { "aria-hidden": "true", "class": "kpm-pw-logo", "style": "display: grid; place-items: center; width: 64px; height: 64px; border-radius: 20px; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); box-shadow: 0 14px 30px rgba(11,111,224,0.35), inset 0 1px 0 rgba(255,255,255,0.45);" },
                $h("svg", { "width": "30", "height": "30", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("circle", { "cx": "5", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                  $h("circle", { "cx": "11", "cy": "5", "r": "2.3", "fill": "#FFFFFF" }),
                  $h("circle", { "cx": "17", "cy": "8", "r": "2.3", "fill": "#FFFFFF" }),
                  $h("circle", { "cx": "8", "cy": "14", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                  $h("circle", { "cx": "14", "cy": "13", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                  $h("circle", { "cx": "19", "cy": "17", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" }),
                  $h("circle", { "cx": "11", "cy": "20", "r": "2.3", "fill": "#FFFFFF", "fill-opacity": "0.6" })
                )
              ),
              $h("h2", { "id": "pw-titre", "style": "margin: 20px 0 0; font-family: var(--font-display); font-size: 28px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12;" },
                $T("Kopycat Pro", "Kopycat Pro")
              ),
              $h("p", { "style": "margin: 16px 0 0; display: flex; align-items: baseline; gap: 8px; justify-content: center;" },
                $h("span", { "style": "font-family: var(--font-display); font-size: 56px; line-height: 1; font-weight: 800; letter-spacing: -0.06em; color: #0E0F12; white-space: nowrap;" },
                  ($v.usd) ? [
                    $h("span", { "class": "kpm-gt" },
                      "$"
                    )
                  ] : null,
                  $T("29,99", "29.99"), "\u00a0",
                  ($v.eur) ? [
                    $h("span", { "class": "kpm-gt" },
                      "€"
                    )
                  ] : null
                ),
                $h("span", { "style": "font-size: 17px; font-weight: 600; color: #3A3F47;" },
                  $T("par mois", "a month")
                )
              ),
              $h("p", { "style": "margin: 8px 0 0; font-size: 15px; color: #4A4F57;" },
                $T("sans engagement", "no commitment")
              ),
              $h("span", { "class": "kpm-cta", "style": "margin-top: 28px;" },
                $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "href": $p("/inscription") },
                  $T("Tout débloquer", "Unlock everything"),
                  $h("span", { "class": "sw-btn-tile" },
                    $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                )
              )
            )
          )
        ] : null
      )
    ];
  }
}
