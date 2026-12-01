// Généré par scripts/dc2preact.py depuis design/Simulateur.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $p, $tr, $lang, $num } from '../runtime.js';

export default class Simulateur extends DCLogic {
  // Données du simulateur (relevé du 26/11/2026), constantes et petites fonctions. Rangées dans la classe : la conversion
  // du site (scripts/dc2preact.py) n'accepte aucun code hors de la classe. Chaque méthode reprend ce qu'elle lit.
  static K = (() => {
    // Langue (scripts/dc2preact.py) : sur le site, $T('…', "…") devient la phrase de la page, LANG() et NUM() suivent la langue.
    const tr = $tr;
    const trd = $tr; // une valeur des données, dans la langue de la page (src/i18n.js)
    const LANG = $lang; // la langue de la page, lue à chaque appel (src/i18n.js)
    const NUM = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
    const DATA = {"releve":"01/12/2026","releveUS":"01/12/2026","niches":[{"nom":"Social et loisirs","apps":174,"vuesParVideo":10460,"top":[{"nom":"Wattpad","store":"Wattpad","logo":"/media/simulateur/wattpad.jpg","comptes":242,"comptesFR":68,"videosSemaine":1263,"meilleure":{"vues":"1,1 M","compte":"zeily.tn","video":"7707817765389831438"},"note":{"note":"4,7","avis":"164 k"},"prix":{"min":"4,99","max":"99,99"},"accroches":[{"texte":"Vistiendo a T/N ꒰˶˙ . . ˙˶꒱ ୨ৎ esposa del jefe de la mafia","vuesTxt":"1,1 M","compte":"zeily.tn","comptes":1,"video":"7707817765389831438"},{"texte":"La clave está en hacerlos tan ENEMIES que tengas que hacer que fxllen sin el lovers.","vuesTxt":"1,1 M","compte":"hillary_book","comptes":14,"video":"7698102764609604916"},{"texte":"LE PARI SAISON 3 EPISODE 1","vuesTxt":"874 k","compte":"92istory","comptes":3,"video":"7700662994899864864"}],"quoi":"Application de lecture de fictions et histoires écrites publiées par des auteurs amateurs, avec communauté de lecteurs","reseau":[{"pseudo":"episodezerooo","abonnes":"90,6 k","vuesMed":"334 k","pays":"FR"},{"pseudo":"chronique_wtppp","abonnes":"192 k","vuesMed":"313 k","pays":"FR"},{"pseudo":"92istory","abonnes":"144 k","vuesMed":"257 k","pays":"FR"},{"pseudo":"bazookahh","abonnes":"47,5 k","vuesMed":"169 k","pays":"CA"},{"pseudo":"chronique_de_lina_","abonnes":"236 k","vuesMed":"164 k","pays":"FR"},{"pseudo":"zeily.tn","abonnes":"55,1 k","vuesMed":"117 k","pays":"US"}],"en":{"quoi":"Read & Write Stories","note":{"note":"4.7","avis":"706K"},"prix":{"min":"3.99","max":"89.99"},"comptesUS":21}},{"nom":"EMOCHI","store":"EMOCHI World: AI Story Chat","logo":"/media/simulateur/emochi.jpg","comptes":65,"comptesFR":0,"videosSemaine":108,"meilleure":{"vues":"6,1 M","compte":"deboranevee","video":"7697350611867684117"},"note":{"note":"4,5","avis":"2 k"},"prix":{"min":"1,79","max":"49,99"},"accroches":[{"texte":"pov: aquele bot com memória de peixe","vuesTxt":"6,1 M","compte":"deboranevee","comptes":2,"video":"7697350611867684117"},{"texte":"o c.ai pode sair do ar até dezembro! O PolyBuzz também? Entenda:","vuesTxt":"304 k","compte":"deboranevee","comptes":2,"video":"7696929702749031701"},{"texte":"Yo levantándome y viendo todo lo que está pasando con mi Jikook AHHHHHHHHH DIOSSSSS sean serios que primero me cachetean y luego me levantan","vuesTxt":"245 k","compte":"kikadragonss","comptes":2,"video":"7705799378891492615"}],"quoi":"AI Story Chat","reseau":[{"pseudo":"ilrsmur","abonnes":"303 k","vuesMed":"409 k","pays":"PL"},{"pseudo":"debymarvete","abonnes":"66,8 k","vuesMed":"151 k","pays":"BR"},{"pseudo":"kikadragonss","abonnes":"84,6 k","vuesMed":"91,5 k","pays":"NI"},{"pseudo":"deboranevee","abonnes":"945 k","vuesMed":"47,9 k","pays":"BR"},{"pseudo":"nuthynella","abonnes":"1,7 M","vuesMed":"35,6 k","pays":"CO"},{"pseudo":"empch8.ai","abonnes":"3,4 k","vuesMed":"29,6 k","pays":"TR"}],"en":{"quoi":"AI Story Chat","note":{"note":"4.6","avis":"22.3K"},"prix":{"min":"4.99","max":"55.99"},"comptesUS":13}},{"nom":"Gentle Mates","store":"Gentle Mates","logo":"/media/simulateur/gentle-mates.jpg","comptes":71,"comptesFR":50,"videosSemaine":329,"meilleure":{"vues":"470 k","compte":"vibefactorya","video":"7713561984830147879"},"note":{"note":"4,9","avis":"1,3 k"},"prix":null,"accroches":[{"texte":"Y'a pas a perdre 9-1 aussi...","vuesTxt":"356 k","compte":"xylay1__2","comptes":1,"video":"7704449352021871905"},{"texte":"Fortnite chapters are officialy ending next week","vuesTxt":"334 k","compte":"noxy.goaty","comptes":1,"video":"7713359455433362721"},{"texte":"C'est le grand jour pour Gotaga","vuesTxt":"230 k","compte":"gentlemates","comptes":1,"video":"7712225639931071783"}],"quoi":"Organisation esport qui publie des clips et du contenu de jeux vidéo comme Warzone, Counter-Strike, Valorant et Fortnite","reseau":[{"pseudo":"mrju070","abonnes":"15,3 k","vuesMed":"130 k","pays":"FR"},{"pseudo":"gentlemates","abonnes":"661 k","vuesMed":"114 k","pays":"FR"},{"pseudo":"louis_fnr5","abonnes":"128 k","vuesMed":"73,3 k","pays":"DE"},{"pseudo":"zacknani","abonnes":"863 k","vuesMed":"68,7 k","pays":"FR"},{"pseudo":"hshoyo_","abonnes":"79,7 k","vuesMed":"56,6 k","pays":"GB"},{"pseudo":"scrollszn","abonnes":"28,4 k","vuesMed":"54,8 k","pays":"NL"}],"en":{"quoi":"Esports organization that posts clips and gaming content from Warzone, Counter-Strike, Valorant and Fortnite","note":{"note":"5.0","avis":"9"},"prix":null,"comptesUS":6}}]},{"nom":"Santé et physique","apps":114,"vuesParVideo":4598,"top":[{"nom":"MenuFit","store":"MenuFit - Healthy Eating Out","logo":"/media/simulateur/menufit.jpg","comptes":71,"comptesFR":0,"videosSemaine":800,"meilleure":{"vues":"5,4 M","compte":"thetacofiend","video":"7704121607068863758"},"note":{"note":"4,8","avis":"29"},"prix":{"min":"9,99","max":"49,00"},"accroches":[{"texte":"2720 E Plaza Blvd Ste q, National City, CA 91950 · Papis Birria San Diego","vuesTxt":"5,4 M","compte":"thetacofiend","comptes":2,"video":"7704121607068863758"},{"texte":"Watch me try to eat 4 Big Macs from McDonald’s in 60 seconds","vuesTxt":"1,8 M","compte":"zonaeats","comptes":1,"video":"7699170478153387294"},{"texte":"so I got her this scooter it is purple and it has light up wheels","vuesTxt":"1,2 M","compte":"sammiebry","comptes":1,"video":"7710271182833995038"}],"quoi":"Healthy Eating Out","reseau":[{"pseudo":"yourtrainerjay","abonnes":"22 k","vuesMed":"30,9 M","pays":"US"},{"pseudo":"thetacofiend","abonnes":"968 k","vuesMed":"282 k","pays":"US"},{"pseudo":"sammiebry","abonnes":"494 k","vuesMed":"222 k","pays":"US"},{"pseudo":"ethanbenardlive","abonnes":"667 k","vuesMed":"153 k","pays":"US"},{"pseudo":"jerriettedubay","abonnes":"1,3 M","vuesMed":"131 k","pays":"US"},{"pseudo":"benjixavier","abonnes":"4,2 M","vuesMed":"79,5 k","pays":"US"}],"en":{"quoi":"Healthy Eating Out","note":{"note":"4.8","avis":"54.6K"},"prix":{"min":"9.99","max":"48.00"},"comptesUS":67}},{"nom":"Ladder","store":"LADDER Strength Training Plans","logo":"/media/simulateur/ladder.jpg","comptes":36,"comptesFR":0,"videosSemaine":234,"meilleure":{"vues":"574 k","compte":"carlyfromladder","video":"7704688123195788557"},"note":{"note":"4,9","avis":"356"},"prix":{"min":"15,99","max":"499,99"},"accroches":[{"texte":"DON'T WAIT UNTIL JANUARY TO JOIN LADDER","vuesTxt":"574 k","compte":"carlyfromladder","comptes":4,"video":"7704688123195788557"},{"texte":"I did not expect this to happen","vuesTxt":"554 k","compte":"carlyfromladder","comptes":1,"video":"7699466191311605005"},{"texte":"5 signs you need to join the · Ladder Sustain Series","vuesTxt":"232 k","compte":"cabrinafromladder","comptes":5,"video":"7705172142605733150"}],"quoi":"Application d'entraînement sportif avec un plan de séances et un coach qui envoie des messages de motivation chaque semaine","reseau":[{"pseudo":"dani_fromladder","abonnes":"2,6 k","vuesMed":"124 k","pays":"US"},{"pseudo":"joinladder","abonnes":"50,8 k","vuesMed":"1,5 k","pays":"US"},{"pseudo":"kendallfromladder","abonnes":"3,1 k","vuesMed":"980","pays":"CA"},{"pseudo":"kp_mom_journey","abonnes":"4,3 k","vuesMed":"757","pays":"US"},{"pseudo":"kirawithladder","abonnes":"187","vuesMed":"660","pays":"GB"},{"pseudo":"kezyscafe","abonnes":"1 k","vuesMed":"604","pays":"US"}],"en":{"quoi":"Strength training app with a workout plan and a coach who sends motivation messages every week","note":{"note":"5.0","avis":"229K"},"prix":{"min":"29.99","max":"479.99"},"comptesUS":25}},{"nom":"Cal AI","store":"Cal AI - Calorie Tracker","logo":"/media/simulateur/cal-ai.jpg","comptes":15,"comptesFR":0,"videosSemaine":63,"meilleure":{"vues":"1,7 M","compte":"leiithegoat","video":"7706689490567417101"},"note":{"note":"4,7","avis":"12,1 k"},"prix":{"min":"0,99","max":"44,99"},"accroches":[{"texte":"I want to get buff","vuesTxt":"1,7 M","compte":"leiithegoat","comptes":1,"video":"7706689490567417101"},{"texte":"me, a non-Spanish person living in Barcelona, telling tourists/expats to go home","vuesTxt":"221 k","compte":"sandrosamm","comptes":1,"video":"7696868320959581462"},{"texte":"built by Lidl","vuesTxt":"200 k","compte":"sandrosamm","comptes":1,"video":"7697272102910561558"}],"quoi":"Calorie Tracker","reseau":[{"pseudo":"sharongambu","abonnes":"1,4 M","vuesMed":"272 k","pays":"ZA"},{"pseudo":"efewissie","abonnes":"4,5 M","vuesMed":"239 k","pays":"TR"},{"pseudo":"marcianobrunette","abonnes":"209 k","vuesMed":"209 k","pays":"US"},{"pseudo":"dom_copp","abonnes":"103 k","vuesMed":"186 k","pays":"US"},{"pseudo":"getfitwfola","abonnes":"204 k","vuesMed":"140 k","pays":"US"},{"pseudo":"leiithegoat","abonnes":"161 k","vuesMed":"106 k","pays":"US"}],"en":{"quoi":"Calorie Tracker","note":{"note":"4.8","avis":"378K"},"prix":{"min":"0.99","max":"29.99"},"comptesUS":8}}]},{"nom":"Side hustle","apps":77,"vuesParVideo":1405,"top":[{"nom":"SnapDub","store":"Snapdub - Video Translate","logo":"/media/simulateur/snapdub.jpg","comptes":23,"comptesFR":0,"videosSemaine":99,"meilleure":{"vues":"862 k","compte":"justcliipssss","video":"7712177467410124046"},"note":null,"prix":{"min":"5,99","max":"39,99"},"accroches":[{"texte":"LA REACCION DE XOKAS A LA CRÍTICA DE WILLYREX SOBRE GTA VI","vuesTxt":"862 k","compte":"justcliipssss","comptes":1,"video":"7712177467410124046"},{"texte":"EL PARTIDO AL QUE VOTARA JORDI WILD","vuesTxt":"681 k","compte":"ggcliipsss","comptes":1,"video":"7711404784632270111"},{"texte":"LA REALIDAD SOBRE EL NUEVO GTA VI","vuesTxt":"176 k","compte":"ggcliipsss","comptes":1,"video":"7711404926034808095"}],"quoi":"Video Translate","reseau":[{"pseudo":"justcliipssss","abonnes":"5,1 k","vuesMed":"19,4 k","pays":"LT"},{"pseudo":"ggcliipsss","abonnes":"104 k","vuesMed":"14 k","pays":"PL"},{"pseudo":"imijoshua","abonnes":"4,7 k","vuesMed":"5 k","pays":"UG"},{"pseudo":"casmdubs","abonnes":"100","vuesMed":"1,4 k","pays":"PH"},{"pseudo":"clip.the.world_","abonnes":"3","vuesMed":"571","pays":"IT"},{"pseudo":"axlclipsz","abonnes":"53","vuesMed":"502","pays":"PH"}],"en":{"quoi":"Video Translate","note":{"note":"5.0","avis":"1"},"prix":{"min":"4.99","max":"39.99"},"comptesUS":7}},{"nom":"Payhip","store":"Payhip","logo":"/media/simulateur/payhip.jpg","comptes":86,"comptesFR":5,"videosSemaine":313,"meilleure":{"vues":"180 k","compte":"fatima_hennaartist","video":"7712843677403499798"},"note":{"note":"2,7","avis":"7"},"prix":null,"accroches":[{"texte":"Trying to make the impossible possible","vuesTxt":"180 k","compte":"fatima_hennaartist","comptes":1,"video":"7712843677403499798"},{"texte":"ON THIS DAY · 26 Nov 2025","vuesTxt":"173 k","compte":"fatima_hennaartist","comptes":3,"video":"7712391561581038870"},{"texte":"your sign to make your portfolio fun","vuesTxt":"172 k","compte":"lt4ylor","comptes":3,"video":"7698348632424140054"}],"quoi":"Plateforme en ligne pour vendre des produits numériques comme des livres de recettes, modèles ou ressources de montage","reseau":[{"pseudo":"oddeyecams","abonnes":"37,4 k","vuesMed":"89,6 k","pays":"GB"},{"pseudo":"starrygrimes.ig","abonnes":"74,8 k","vuesMed":"67,4 k","pays":"US"},{"pseudo":"samfamily6826","abonnes":"267 k","vuesMed":"61,9 k","pays":"US"},{"pseudo":"rhianikko","abonnes":"2,8 k","vuesMed":"44,6 k","pays":"ID"},{"pseudo":"erin_p_15","abonnes":"277 k","vuesMed":"18,1 k","pays":"US"},{"pseudo":"morimoritales","abonnes":"738","vuesMed":"6,5 k","pays":"GB"}],"en":{"quoi":"Online platform to sell digital products like recipe books, templates or editing resources","note":{"note":"2.0","avis":"41"},"prix":null,"comptesUS":28}},{"nom":"ZZEND","store":"ZZEND: Get Your Ex Back","logo":"/media/simulateur/zzend.jpg","comptes":4,"comptesFR":0,"videosSemaine":5,"meilleure":{"vues":"1,4 M","compte":"zzend_edits","video":"7699492049673784609"},"note":null,"prix":{"min":"2,99","max":"69,99"},"accroches":[{"texte":"Dad now: · Dad prime:","vuesTxt":"1,4 M","compte":"zzend_edits","comptes":1,"video":"7699492049673784609"},{"texte":"How me and Bro start acting as soon as we‘re back together","vuesTxt":"666 k","compte":"zzend_edits","comptes":1,"video":"7711001940498337056"},{"texte":"Realising me and Bro are the same but one‘s just shorter","vuesTxt":"135 k","compte":"zzend_edits","comptes":1,"video":"7711767426739801383"}],"quoi":"Get Your Ex Back","reseau":[{"pseudo":"zzenddl","abonnes":"4,5 k","vuesMed":"1 k","pays":"DE"},{"pseudo":"zzend_edits","abonnes":"886","vuesMed":"840","pays":"DE"},{"pseudo":"zzend01","abonnes":"524","vuesMed":"367","pays":"PH"},{"pseudo":"tjrclips658","abonnes":"0","vuesMed":null,"pays":"NG"}],"en":{"quoi":"Get Your Ex Back","note":null,"prix":{"min":"2.99","max":"59.99"},"comptesUS":0}}]},{"nom":"Création de contenu","apps":68,"vuesParVideo":19873,"top":[{"nom":"Kapi Cam","store":"Kapi Cam - Y2K & CCD Camera","logo":"/media/simulateur/kapi-cam.jpg","comptes":21,"comptesFR":0,"videosSemaine":33,"meilleure":{"vues":"3,3 M","compte":"isadoravioletta2","video":"7701161268576619790"},"note":{"note":"4,6","avis":"82"},"prix":{"min":"1,99","max":"179,99"},"accroches":[{"texte":"When I take a bunch of photos and want to give them more Halloween vibes, I open Kapicam!","vuesTxt":"3,3 M","compte":"isadoravioletta2","comptes":2,"video":"7701161268576619790"},{"texte":"POV: how I turn my vacation pics into miniature world with Kapicam","vuesTxt":"2,6 M","compte":"isadoravioletta2","comptes":1,"video":"7710185389377555725"},{"texte":"ẢNH LIVE KAPI CAM","vuesTxt":"2,6 M","compte":"irisday01","comptes":3,"video":"7710166399410375944"}],"quoi":"Y2K & CCD Camera","reseau":[{"pseudo":"maioney5","abonnes":"9,6 k","vuesMed":"80,6 k","pays":"AU"},{"pseudo":"isadoravioletta2","abonnes":"38,7 k","vuesMed":"59,3 k","pays":"US"},{"pseudo":"siimipie","abonnes":"22,9 k","vuesMed":"27,2 k","pays":"BD"},{"pseudo":"rahelthebarbiee","abonnes":"32,2 k","vuesMed":"15 k","pays":"NP"},{"pseudo":"_bkeii","abonnes":"11,3 k","vuesMed":"8 k","pays":"PH"},{"pseudo":"sh1zukis","abonnes":"1,4 k","vuesMed":"7 k","pays":"PH"}],"en":{"quoi":"Y2K & CCD Camera","note":{"note":"4.7","avis":"1.7K"},"prix":{"min":"4.99","max":"149.00"},"comptesUS":2}},{"nom":"Suno","store":"Suno - IA Musique & Chanson","logo":"/media/simulateur/suno.jpg","comptes":217,"comptesFR":22,"videosSemaine":1098,"meilleure":{"vues":"1,5 M","compte":"uchewallywallyy","video":"7704069736337804574"},"note":{"note":"4,8","avis":"60,3 k"},"prix":{"min":"2,99","max":"299,00"},"accroches":[{"texte":"Harmonies you can use to impress your friends · rihanna - umbrella","vuesTxt":"1,5 M","compte":"uchewallywallyy","comptes":1,"video":"7704069736337804574"},{"texte":"texts from my CRAZY aunt","vuesTxt":"689 k","compte":"vivs.jamz","comptes":1,"video":"7712254066532896030"},{"texte":"My friend doesn’t want to get a permanent tattoo on her body to commemorate someone else’s wedding… · Song made on suno","vuesTxt":"646 k","compte":"riley_jamz1","comptes":1,"video":"7713124491890543886"}],"quoi":"IA Musique & Chanson","reseau":[{"pseudo":"uchewallywallyy","abonnes":"37,7 k","vuesMed":"252 k","pays":"US"},{"pseudo":"eliyau1122","abonnes":"3,6 k","vuesMed":"163 k","pays":"IL"},{"pseudo":"artemysia.ai","abonnes":"94,6 k","vuesMed":"159 k","pays":"IT"},{"pseudo":"elodielavoixdescoms","abonnes":"63,9 k","vuesMed":"152 k","pays":"FR"},{"pseudo":"sound0fcomments","abonnes":"27 k","vuesMed":"96 k","pays":"FR"},{"pseudo":"michelle.jamz","abonnes":"318 k","vuesMed":"76,3 k","pays":"CA"}],"en":{"quoi":"AI Songs, Music, Lyrics","note":{"note":"4.9","avis":"410K"},"prix":{"min":"2.99","max":"289.00"},"comptesUS":78}},{"nom":"Product Photo AI","store":"Photo Produit IA: Catalogue","logo":"/media/simulateur/product-photo-ai.jpg","comptes":50,"comptesFR":2,"videosSemaine":180,"meilleure":{"vues":"5,7 M","compte":"digital.factor.media","video":"7706090603934715167"},"note":null,"prix":{"min":"9,99","max":"69,99"},"accroches":[{"texte":"Alexa for Shopping","vuesTxt":"5,7 M","compte":"digital.factor.media","comptes":1,"video":"7706090603934715167"},{"texte":"POV: my camera roll is full, but my TikTok drafts are empty · CapCut X ChatGPT","vuesTxt":"920 k","compte":"constancezhang93","comptes":1,"video":"7702056513443106056"},{"texte":"With CapCut x Dreamina","vuesTxt":"229 k","compte":"digital.factor.media","comptes":2,"video":"7713194589661826335"}],"quoi":"Catalogue","reseau":[{"pseudo":"elowen.hu","abonnes":"70,2 k","vuesMed":"140 k","pays":"GB"},{"pseudo":"elura.ai","abonnes":"737 k","vuesMed":"122 k","pays":"PK"},{"pseudo":"evanbuild","abonnes":"62,9 k","vuesMed":"67,8 k","pays":"US"},{"pseudo":"digital.factor.media","abonnes":"79,1 k","vuesMed":"62,8 k","pays":"AE"},{"pseudo":"constancezhang93","abonnes":"325 k","vuesMed":"54,1 k","pays":"US"},{"pseudo":"hustle.faceless","abonnes":"388 k","vuesMed":"46,3 k","pays":"MA"}],"en":{"quoi":"Catalog PDF","note":null,"prix":{"min":"9.99","max":"59.99"},"comptesUS":22}}]},{"nom":"Langues","apps":57,"vuesParVideo":6669,"top":[{"nom":"HelloTalk","store":"HelloTalk: Apprendre la langue","logo":"/media/simulateur/hellotalk.jpg","comptes":147,"comptesFR":0,"videosSemaine":1131,"meilleure":{"vues":"1,6 M","compte":"opsitsangel","video":"7706993986543586561"},"note":{"note":"4,6","avis":"9,3 k"},"prix":{"min":"0,29","max":"78,99"},"accroches":[{"texte":"O que tu quer preparar um encontro romântico em casa pra minha namorada com o que ja temos em casa, ok? Tenho que ser batata frita e uma mal","vuesTxt":"1,6 M","compte":"opsitsangel","comptes":1,"video":"7706993986543586561"},{"texte":"wow you are so amazing wow cậu hay vữ luôn á","vuesTxt":"1,1 M","compte":"yenyenluong11","comptes":1,"video":"7705767966045916422"},{"texte":"How many watermelon seeds can you see? Four 四颗？？ Four? Where did you get four from?","vuesTxt":"1,1 M","compte":"alice.wang480","comptes":4,"video":"7701547618693811463"}],"quoi":"Apprendre la langue","reseau":[{"pseudo":"opsitsangel","abonnes":"94,9 k","vuesMed":"327 k","pays":"BR"},{"pseudo":"anes_salmi","abonnes":"9,4 k","vuesMed":"242 k","pays":"DZ"},{"pseudo":"shadderals_art","abonnes":"20,1 k","vuesMed":"186 k","pays":"PH"},{"pseudo":"erenahanami","abonnes":"11 k","vuesMed":"77,2 k","pays":"ES"},{"pseudo":"colacola.here","abonnes":"596 k","vuesMed":"56,5 k","pays":"VN"},{"pseudo":"xiaoyuhoctiengtrung","abonnes":"128 k","vuesMed":"48,8 k","pays":"VN"}],"en":{"quoi":"Language Learning","note":{"note":"4.6","avis":"44.4K"},"prix":{"min":"0.99","max":"149.99"},"comptesUS":17}},{"nom":"Lingopanda","store":"Lingopanda: Parlez anglais","logo":"/media/simulateur/lingopanda.jpg","comptes":71,"comptesFR":0,"videosSemaine":390,"meilleure":{"vues":"2,4 M","compte":"ngocmyhoctienganh","video":"7707804832278514964"},"note":{"note":"4,7","avis":"903"},"prix":{"min":"5,99","max":"69,99"},"accroches":[{"texte":"Sao tiếng Anh khó thế này?! rice please","vuesTxt":"2,4 M","compte":"ngocmyhoctienganh","comptes":1,"video":"7707804832278514964"},{"texte":"Yurt dışında McDonald's'ta sipariş verirken rezil olma!","vuesTxt":"2,4 M","compte":"english.with.sevda","comptes":14,"video":"7708913116637515029"},{"texte":"Tu inglés cuando vas de compras YES LET'S GO","vuesTxt":"411 k","compte":"inglesconlau","comptes":14,"video":"7705126469718084897"}],"quoi":"Parlez anglais","reseau":[{"pseudo":"buseyleingilizce","abonnes":"1,4 k","vuesMed":"10,4 k","pays":"TR"},{"pseudo":"lauralerntenglisc","abonnes":"713","vuesMed":"7,6 k","pays":"DE"},{"pseudo":"ngocmyhoctienganh","abonnes":"4,3 k","vuesMed":"7,4 k","pays":"VN"},{"pseudo":"sevdayla.almanca","abonnes":"948","vuesMed":"6 k","pays":"TR"},{"pseudo":"english.with.sevda","abonnes":"2,4 k","vuesMed":"5,7 k","pays":"TR"},{"pseudo":"ingles.con.vivi","abonnes":"12,7 k","vuesMed":"4,6 k","pays":"MX"}],"en":{"quoi":"Language Learning","note":{"note":"4.8","avis":"21.8K"},"prix":{"min":"6.99","max":"99.99"},"comptesUS":13}},{"nom":"LingoTok","store":"LingoTok - AI Language Tutor","logo":"/media/simulateur/lingotok.jpg","comptes":44,"comptesFR":0,"videosSemaine":61,"meilleure":{"vues":"5,2 M","compte":"anispanish.expert","video":"7698465158015880462"},"note":{"note":"4,1","avis":"75"},"prix":{"min":"7,99","max":"229,99"},"accroches":[{"texte":"How do you say \"sure\" in Spanish?","vuesTxt":"5,2 M","compte":"anispanish.expert","comptes":7,"video":"7698465158015880462"},{"texte":"pão · mão · chão · cão · não · são · Não, são as mãos do cão! Põe no chão!","vuesTxt":"643 k","compte":"britttttlearnsportuguese","comptes":1,"video":"7697904446910713119"},{"texte":"so how would you say “little Pablo nailed a little nail into the head of a little bald man. · Into the bald head of a little bald man, a lit","vuesTxt":"394 k","compte":"anispanish.expert","comptes":1,"video":"7699207877390535949"}],"quoi":"AI Language Tutor","reseau":[{"pseudo":"britttttlearnsportuguese","abonnes":"23,9 k","vuesMed":"119 k","pays":"US"},{"pseudo":"imalingoholic","abonnes":"33,9 k","vuesMed":"92,7 k","pays":"US"},{"pseudo":"sami.learns.german.again","abonnes":"1,8 k","vuesMed":"55,2 k","pays":"US"},{"pseudo":"katie.speaks.swed","abonnes":"901","vuesMed":"51,9 k","pays":"US"},{"pseudo":"sky.learning.kore5","abonnes":"14,8 k","vuesMed":"45,1 k","pays":"US"},{"pseudo":"sky.learns.spanis","abonnes":"117 k","vuesMed":"20,3 k","pays":"US"}],"en":{"quoi":"AI Language Tutor","note":{"note":"4.5","avis":"10.4K"},"prix":{"min":"6.99","max":"199.99"},"comptesUS":43}}]},{"nom":"Études","apps":82,"vuesParVideo":4542,"top":[{"nom":"Nomad Education","store":"Nomad Education Brevet Bac Sup","logo":"/media/simulateur/nomad-education.jpg","comptes":7,"comptesFR":5,"videosSemaine":34,"meilleure":{"vues":"1,8 M","compte":"elana.study","video":"7698390983553174817"},"note":{"note":"4,6","avis":"61,2 k"},"prix":{"min":"29,99","max":"119,99"},"accroches":[{"texte":"POV : tu as fini d’étudier 3 heures plus tôt parce que tu as suivi les conseils de cette terminale qui avait une moyenne de 18 et qui t’a re","vuesTxt":"1,8 M","compte":"elana.study","comptes":1,"video":"7698390983553174817"},{"texte":"‼ 20/20 à ton DS de spé ‼","vuesTxt":"1,6 M","compte":"elana.study","comptes":5,"video":"7707219175831293217"},{"texte":"en terminale il te reste que 3h par jour pour réviser ⏳","vuesTxt":"1,1 M","compte":"elana.study","comptes":4,"video":"7709599766241447201"}],"quoi":"App de révisions gratuite avec fiches, exercices et annales pour le collège au lycée","reseau":[{"pseudo":"elana.study","abonnes":"2,9 k","vuesMed":"409 k","pays":"FR"},{"pseudo":"johan.study","abonnes":"3,4 k","vuesMed":"64,7 k","pays":"FR"},{"pseudo":"nomad_education","abonnes":"150 k","vuesMed":"22 k","pays":"FR"},{"pseudo":"victor.studyy","abonnes":"31","vuesMed":"1,2 k","pays":"BE"},{"pseudo":"studywithlilou","abonnes":"11","vuesMed":"946","pays":"FR"},{"pseudo":"samuelstudieux","abonnes":"8","vuesMed":"886","pays":"FR"}],"en":{"quoi":"Free study app with revision sheets, exercises and past exams from middle to high school","note":{"note":"4.5","avis":"326"},"prix":{"min":"10.99","max":"99.99"},"comptesUS":0}},{"nom":"Knowunity","store":"Knowunity: Appli d'étude IA","logo":"/media/simulateur/knowunity.jpg","comptes":155,"comptesFR":0,"videosSemaine":955,"meilleure":{"vues":"3 M","compte":"im_ana_.f","video":"7698981257497201926"},"note":{"note":"4,7","avis":"41,2 k"},"prix":{"min":"8,99","max":"54,99"},"accroches":[{"texte":"Un día antes del examen y lo acabo de encontrar","vuesTxt":"3 M","compte":"im_ana_.f","comptes":1,"video":"7698981257497201926"},{"texte":"haciendome una pared de Victoria's Secret","vuesTxt":"2,4 M","compte":"lisacheby","comptes":1,"video":"7699222667882220822"},{"texte":"Organizador gráfico de los valores democráticos, tarea escolar creativa con diseño de Snoopy sosteniendo globos. Ideas para hacer apuntes bo","vuesTxt":"966 k","compte":"david.se10","comptes":1,"video":"7710404392679361812"}],"quoi":"Appli d'étude IA","reseau":[{"pseudo":"alejandrogmt7","abonnes":"185 k","vuesMed":"490 k","pays":"BR"},{"pseudo":"estudio2bach","abonnes":"926","vuesMed":"390 k","pays":"ES"},{"pseudo":"mahekstudies","abonnes":"577","vuesMed":"372 k","pays":"US"},{"pseudo":"lisacheby","abonnes":"199 k","vuesMed":"278 k","pays":"ES"},{"pseudo":".vargasluv_","abonnes":"35 k","vuesMed":"156 k","pays":"MX"},{"pseudo":"miree.asmr","abonnes":"141 k","vuesMed":"152 k","pays":"ES"}],"en":{"quoi":"AI Study & Homework","note":{"note":"4.7","avis":"18.2K"},"prix":{"min":"2.99","max":"48.99"},"comptesUS":21}},{"nom":"Proxus","store":"ProxUs","logo":"/media/simulateur/proxus.jpg","comptes":80,"comptesFR":0,"videosSemaine":508,"meilleure":{"vues":"775 k","compte":"soyzurabii","video":"7702594866563321121"},"note":null,"prix":null,"accroches":[{"texte":"COMO SACARSE EL CARNET DE CONDUCIR EN 1-2 SEMANAS","vuesTxt":"775 k","compte":"soyzurabii","comptes":1,"video":"7702594866563321121"},{"texte":"El mejor canal para INGENIERÍA MATEMÁTICAS FÍSICA · Ahora te recomiendo un par de vídeos BUENÍSIMOS: · ESTUDIANTES SECUNDARIA BACHILLERATO U","vuesTxt":"583 k","compte":"patricialeonors","comptes":1,"video":"7712849360169553174"},{"texte":"1 2 3 · TOP 3 PEORES CARRERAS QUE NO HARÍA · · Medicina · Ingeniería · Magisterio","vuesTxt":"519 k","compte":"itspaula.lifestyle","comptes":15,"video":"7709589838504135968"}],"quoi":"Application de révision avec résumés de notes, tests et conseils pour réussir les examens universitaires, gratuite en version de base","reseau":[{"pseudo":"nosoyadrisancho","abonnes":"1,9 k","vuesMed":"71,5 k","pays":"ES"},{"pseudo":"patricialeonors","abonnes":"178 k","vuesMed":"34,4 k","pays":"ES"},{"pseudo":"studyywithsofi","abonnes":"4 k","vuesMed":"12,6 k","pays":"ES"},{"pseudo":"sof.medvlog","abonnes":"859","vuesMed":"11,8 k","pays":"CL"},{"pseudo":"lucassotodeney.study","abonnes":"332","vuesMed":"10,8 k","pays":"CL"},{"pseudo":"baul.sandriitox","abonnes":"956","vuesMed":"9 k","pays":"CL"}],"en":{"quoi":"Study app with note summaries, tests and tips to pass university exams, free in its basic version","note":{"note":"4.2","avis":"5"},"prix":null,"comptesUS":0}}]},{"nom":"Productivité","apps":54,"vuesParVideo":4020,"top":[{"nom":"LockedIn AI","store":"LockedIn AI: Entretiens IA","logo":"/media/simulateur/lockedin-ai.jpg","comptes":63,"comptesFR":0,"videosSemaine":315,"meilleure":{"vues":"178 k","compte":"saurvision0","video":"7707941060328082708"},"note":{"note":"1,0","avis":"1"},"prix":{"min":"79,99","max":"249,99"},"accroches":[{"texte":"This is why my generation is messed up","vuesTxt":"178 k","compte":"saurvision0","comptes":2,"video":"7707941060328082708"},{"texte":"This job market got people doing crazy things","vuesTxt":"119 k","compte":"saurvision0","comptes":2,"video":"7711293009693805845"},{"texte":"The craziest interview hack","vuesTxt":"112 k","compte":"lockedinaiash","comptes":7,"video":"7710694316066245909"}],"quoi":"Entretiens IA","reseau":[{"pseudo":"thandolockedin","abonnes":"26,4 k","vuesMed":"46,3 k","pays":"ZA"},{"pseudo":"techwithlondiwe","abonnes":"717","vuesMed":"21,9 k","pays":"ZA"},{"pseudo":"musfikur.nayeem69","abonnes":"831","vuesMed":"8,3 k","pays":"BD"},{"pseudo":"lockedinaiash","abonnes":"1,5 k","vuesMed":"7,1 k","pays":"PK"},{"pseudo":"techie.mohit","abonnes":"19","vuesMed":"4,4 k","pays":"BY"},{"pseudo":"careerwithfiza","abonnes":"7,7 k","vuesMed":"4,3 k","pays":"PK"}],"en":{"quoi":"Interview Prep","note":{"note":"4.4","avis":"26"},"prix":{"min":"69.99","max":"239.99"},"comptesUS":13}},{"nom":"EcoGPT","store":"EcoGPT","logo":"/media/simulateur/ecogpt.jpg","comptes":138,"comptesFR":0,"videosSemaine":496,"meilleure":{"vues":"399 k","compte":"helpthewild","video":"7699167349177355552"},"note":{"note":"4,7","avis":"1,3 k"},"prix":{"min":"6,99","max":"79,99"},"accroches":[{"texte":". · . · once it hits 0 you have officially helped towards a real cause","vuesTxt":"399 k","compte":"helpthewild","comptes":1,"video":"7699167349177355552"},{"texte":"toma sua água cê não tá com sede","vuesTxt":"120 k","compte":"ella.ecogpt","comptes":2,"video":"7712081219789360405"},{"texte":"Their last Hope is… You!","vuesTxt":"92,2 k","compte":"newxnorth","comptes":1,"video":"7703346197989166350"}],"quoi":"Application d'IA conversationnelle présentée par les créatrices comme un moyen d'agir pour la planète à travers ses usages quotidiens","reseau":[{"pseudo":"blueforgood","abonnes":"526 k","vuesMed":"555 k","pays":"GB"},{"pseudo":"devix516","abonnes":"96,9 k","vuesMed":"161 k","pays":"DE"},{"pseudo":"plainachos","abonnes":"51,6 k","vuesMed":"79,8 k","pays":"US"},{"pseudo":"earthsimpact","abonnes":"64,6 k","vuesMed":"45,6 k","pays":"GB"},{"pseudo":"savetheplanettoday1","abonnes":"138 k","vuesMed":"43,1 k","pays":"GB"},{"pseudo":"help.this.earth","abonnes":"84,4 k","vuesMed":"34,9 k","pays":"AE"}],"en":{"quoi":"Conversational AI app that creators present as a way to help the planet through everyday use","note":{"note":"4.8","avis":"13K"},"prix":{"min":"5.99","max":"59.99"},"comptesUS":55}},{"nom":"Memo AI","store":"Memo AI: Flashcards & Notes","logo":"/media/simulateur/memo-ai.jpg","comptes":18,"comptesFR":0,"videosSemaine":61,"meilleure":{"vues":"36,1 k","compte":"studywithmaja0","video":"7712899756179115286"},"note":null,"prix":{"min":"9,99","max":"264,99"},"accroches":[{"texte":"Trd in napet?","vuesTxt":"36,1 k","compte":"studywithmaja0","comptes":1,"video":"7712899756179115286"},{"texte":"· MAJA50 za 50% off pri memo ai","vuesTxt":"34,1 k","compte":"studywithmaja0","comptes":1,"video":"7713627757044927766"},{"texte":"Najtežje mature · po mojem mnenju · 3. kemija · 2. fizika · MAJA50 za 50% popusta · 2. fizika · 3. kemija · 1. matematika (visji nivo)","vuesTxt":"17,4 k","compte":"studywithmaja0","comptes":2,"video":"7703228070869601538"}],"quoi":"Flashcards & Notes","reseau":[{"pseudo":"study_hacks_by_vi","abonnes":"1,3 k","vuesMed":"17,3 k","pays":"SI"},{"pseudo":"studywithpija","abonnes":"2,2 k","vuesMed":"13,7 k","pays":"SI"},{"pseudo":"studywith_zan","abonnes":"82","vuesMed":"11,7 k","pays":"SI"},{"pseudo":"memo_ai54","abonnes":"4,5 k","vuesMed":"6,9 k","pays":"MA"},{"pseudo":"studywithtija","abonnes":"328","vuesMed":"4,9 k","pays":"SI"},{"pseudo":"study.by.mija","abonnes":"312","vuesMed":"4,7 k","pays":"SI"}],"en":{"quoi":"Flashcards & Notes","note":{"note":"5.0","avis":"2"},"prix":{"min":"8.99","max":"300.00"},"comptesUS":0}}]},{"nom":"Foi","apps":31,"vuesParVideo":4871,"top":[{"nom":"Follow Jesus","store":"Follow Jesus: Obey","logo":"/media/simulateur/follow-jesus.jpg","comptes":51,"comptesFR":0,"videosSemaine":347,"meilleure":{"vues":"567 k","compte":"chloehoop","video":"7710333525228047647"},"note":{"note":"4,8","avis":"42"},"prix":{"min":"3,99","max":"69,99"},"accroches":[{"texte":"“islam is what people act like Christianity is”","vuesTxt":"567 k","compte":"chloehoop","comptes":3,"video":"7710333525228047647"},{"texte":"GOD WANTS YOU TO PRAY FOR YOUR RELATIONSHIP","vuesTxt":"495 k","compte":"theprayerguy777","comptes":6,"video":"7702843526337416479"},{"texte":"WARNING FROM GOD FOR A YOUNG WOMAN","vuesTxt":"341 k","compte":"theprayerguy777","comptes":2,"video":"7701132940398415134"}],"quoi":"Obey","reseau":[{"pseudo":"warriorchick73","abonnes":"22,5 k","vuesMed":"40,2 k","pays":"AU"},{"pseudo":"deborahpaulenenche","abonnes":"244 k","vuesMed":"39,9 k","pays":"NG"},{"pseudo":"trust1god100","abonnes":"45,1 k","vuesMed":"24,6 k","pays":"SE"},{"pseudo":"followandlovegod","abonnes":"1,5 k","vuesMed":"18,1 k","pays":"RS"},{"pseudo":"theprayerguy777","abonnes":"50,1 k","vuesMed":"15,5 k","pays":"US"},{"pseudo":"jesus_love_everyone25","abonnes":"29 k","vuesMed":"15 k","pays":"PH"}],"en":{"quoi":"Obey","note":{"note":"4.9","avis":"7.4K"},"prix":{"min":"3.99","max":"59.99"},"comptesUS":28}},{"nom":"Pravoslavlje","store":"Pravoslavlje","logo":"/media/simulateur/pravoslavlje.jpg","comptes":92,"comptesFR":0,"videosSemaine":288,"meilleure":{"vues":"988 k","compte":"marko.ilic946","video":"7709202751082777876"},"note":null,"prix":null,"accroches":[{"texte":"NIKADA nemojte govoriti loše o svojoj deci","vuesTxt":"988 k","compte":"marko.ilic946","comptes":6,"video":"7709202751082777876"},{"texte":"Никада није срећа, увек је Бог. ︎","vuesTxt":"651 k","compte":"verujuboga3","comptes":13,"video":"7703301642141158676"},{"texte":"Najkraća molitva za decu pred spavanje","vuesTxt":"329 k","compte":"marko.ilic946","comptes":7,"video":"7705862610746363188"}],"quoi":"Application de prière et de contenu orthodoxe, pour suivre la vie de l'Église et les fêtes religieuses","reseau":[{"pseudo":"nanncyy08","abonnes":"15,3 k","vuesMed":"889 k","pays":"GR"},{"pseudo":"sestresantrac","abonnes":"44,9 k","vuesMed":"104 k","pays":"BA"},{"pseudo":"matori_daco","abonnes":"8,9 k","vuesMed":"97,2 k","pays":"RS"},{"pseudo":"mirkapisic","abonnes":"30,2 k","vuesMed":"72,7 k","pays":"BA"},{"pseudo":"s0methiingg","abonnes":"852","vuesMed":"63,7 k","pays":"RS"},{"pseudo":"stefanovpecat","abonnes":"37,2 k","vuesMed":"46,8 k","pays":"ME"}],"en":{"quoi":"Orthodox prayer and content app to follow the life of the Church and religious holidays","note":null,"prix":null,"comptesUS":0}},{"nom":"Tarteel","store":"Tarteel: Coran et Mémorisation","logo":"/media/simulateur/tarteel.jpg","comptes":56,"comptesFR":5,"videosSemaine":253,"meilleure":{"vues":"489 k","compte":"ceoarshad_","video":"7697984607593008386"},"note":{"note":"4,7","avis":"2,9 k"},"prix":{"min":"14,99","max":"249,99"},"accroches":[{"texte":"How to desensitize your cat","vuesTxt":"489 k","compte":"ceoarshad_","comptes":1,"video":"7697984607593008386"},{"texte":"أنا فركشت و خصمت الحرام","vuesTxt":"448 k","compte":"_tarteelx._","comptes":1,"video":"7712866626994998580"},{"texte":"Pov: every asian guy’s profile picture","vuesTxt":"212 k","compte":"ceoarshad_","comptes":1,"video":"7709825472946900246"}],"quoi":"Coran et Mémorisation","reseau":[{"pseudo":"islamic.clips113","abonnes":"4,9 k","vuesMed":"113 k","pays":"EG"},{"pseudo":"iqbalrajasaa","abonnes":"389 k","vuesMed":"68,1 k","pays":"ID"},{"pseudo":"nassim_2510","abonnes":"76,9 k","vuesMed":"61,5 k","pays":"FR"},{"pseudo":"jalal1din","abonnes":"107 k","vuesMed":"54,3 k","pays":"BY"},{"pseudo":"muhammadibrahim007458","abonnes":"102 k","vuesMed":"42 k","pays":"GH"},{"pseudo":"sanasidiabasse","abonnes":"971 k","vuesMed":"29,1 k","pays":"EG"}],"en":{"quoi":"AI Quran Memorization","note":{"note":"4.7","avis":"11.2K"},"prix":{"min":"12.99","max":"239.99"},"comptesUS":6}}]},{"nom":"Beauté IA","apps":43,"vuesParVideo":11777,"top":[{"nom":"Hypic","store":"Hypic - Photo Editor & AI Art","logo":"/media/simulateur/hypic.jpg","comptes":288,"comptesFR":15,"videosSemaine":3033,"meilleure":{"vues":"792 k","compte":"sofia3336665","video":"7713005198138035474"},"note":{"note":"4,6","avis":"3,5 k"},"prix":{"min":"5,99","max":"64,99"},"accroches":[{"texte":"کس کس نے بنانی ہے ویڈیو","vuesTxt":"449 k","compte":"fioz9g8","comptes":1,"video":"7712521733235920149"},{"texte":"ချစ်သူ့ အနားမှာပဲ ရှိနေချင်တာ ခြေလက်တွေ အမြဲ အေးတတ်တဲ့သူမို့လို့ ချစ်သူ့ လက်လေးကိုပဲ ဆုတ်ကိုင်ထားချင်မိတယ် ထွေးဖက်မှုတွေကို အရမ်း မြတ်နိုးတတ","vuesTxt":"114 k","compte":"gwamarchar","comptes":1,"video":"7712844862831332629"},{"texte":"हुजुर ले देख्नु भाछ र ममि मेले हुजुर गएसि के के भोन्दै छु मलाई एक्चोटि मात्र भए नि ये अंगालो आएर दिनुन","vuesTxt":"113 k","compte":"lux40347","comptes":1,"video":"7712058465560104244"}],"quoi":"Photo Editor & AI Art","reseau":[{"pseudo":"md1_10_10","abonnes":"362 k","vuesMed":"101 k","pays":"MX"},{"pseudo":"hypic_global","abonnes":"254 k","vuesMed":"90,5 k","pays":"US"},{"pseudo":"zero.zone_0","abonnes":"5,5 k","vuesMed":"86 k","pays":"GB"},{"pseudo":"gqdxa42","abonnes":"35,2 k","vuesMed":"64,2 k","pays":"GB"},{"pseudo":"mikayla.lexi","abonnes":"142 k","vuesMed":"57,9 k","pays":"NG"},{"pseudo":"rmraedkfo5","abonnes":"23 k","vuesMed":"42 k","pays":"MX"}],"en":{"quoi":"Photo Editor & AI Art","note":{"note":"4.5","avis":"17.4K"},"prix":{"min":"6.99","max":"69.99"},"comptesUS":63}},{"nom":"Renoza","store":"Renoza - Design d'intérieur","logo":"/media/simulateur/renoza.jpg","comptes":9,"comptesFR":0,"videosSemaine":29,"meilleure":{"vues":"1,4 M","compte":"casa_.design","video":"7706132260000419094"},"note":{"note":"4,6","avis":"5"},"prix":{"min":"7,99","max":"59,99"},"accroches":[{"texte":"NON POSIZIONARE IL LETTO AL CENTRO","vuesTxt":"1,4 M","compte":"casa_.design","comptes":3,"video":"7706132260000419094"},{"texte":"und diese Wohnung hat wirklich die Form des Buchstabens B","vuesTxt":"189 k","compte":"raum_design","comptes":1,"video":"7700936081780362518"},{"texte":"Perché questa camera sembra economica ?","vuesTxt":"45,4 k","compte":"casa_.design","comptes":3,"video":"7705009073288154401"}],"quoi":"Design d'intérieur","reseau":[{"pseudo":"casa_.design","abonnes":"374 k","vuesMed":"48,8 k","pays":"BE"},{"pseudo":"raum_design","abonnes":"15,2 k","vuesMed":"5,7 k","pays":"BE"},{"pseudo":"le_prisme","abonnes":"188 k","vuesMed":"5,1 k","pays":"BE"},{"pseudo":"renozavr_group","abonnes":"1,9 k","vuesMed":"2,1 k","pays":"MD"},{"pseudo":"room_design8","abonnes":"388","vuesMed":"798","pays":"BE"},{"pseudo":"renozalifestyle","abonnes":"13","vuesMed":"205","pays":"BD"}],"en":{"quoi":"AI Interior Design","note":null,"prix":{"min":"7.99","max":"49.99"},"comptesUS":0}},{"nom":"WayShot","store":"WayShot:Aesthetic Photo Editor","logo":"/media/simulateur/wayshot.jpg","comptes":25,"comptesFR":0,"videosSemaine":17,"meilleure":{"vues":"744 k","compte":"chloe.camera","video":"7712361390916259092"},"note":{"note":"4,6","avis":"317"},"prix":{"min":"9,99","max":"149,99"},"accroches":[{"texte":"wdym you’re lana del rey million dollar man 2012 live performance for halloween","vuesTxt":"99 k","compte":"swandollyy","comptes":1,"video":"7703115996411759894"},{"texte":"the way all the coquette girlies will be buying gta 6 just to hear lana del rey talk","vuesTxt":"25,1 k","compte":"swandollyy","comptes":1,"video":"7700332483128200470"},{"texte":"i’m the sweetest girl in town","vuesTxt":"17,5 k","compte":"swandollyy","comptes":1,"video":"7704695494756322582"}],"quoi":"Aesthetic Photo Editor","reseau":[{"pseudo":"_editwithchloe","abonnes":"4,8 k","vuesMed":"114 k","pays":"PH"},{"pseudo":"manfisa_","abonnes":"71,6 k","vuesMed":"30,6 k","pays":"FR"},{"pseudo":"atomyy.aa","abonnes":"11,4 k","vuesMed":"21,7 k","pays":"TH"},{"pseudo":"wayshot_app","abonnes":"42,1 k","vuesMed":"14,8 k","pays":"US"},{"pseudo":"agirlsprivatelife","abonnes":"32,5 k","vuesMed":"10,5 k","pays":"US"},{"pseudo":"mayokalalala","abonnes":"2,8 k","vuesMed":"10,2 k","pays":"JP"}],"en":{"quoi":"Aesthetic Photo Editor","note":{"note":"4.7","avis":"6.9K"},"prix":{"min":"9.99","max":"69.99"},"comptesUS":7}}]},{"nom":"Jalousie et ex","apps":27,"vuesParVideo":4219,"top":[{"nom":"Followpeek","store":"Followpeek: Follow Tracker","logo":"/media/simulateur/followpeek.jpg","comptes":23,"comptesFR":0,"videosSemaine":217,"meilleure":{"vues":"780 k","compte":"amarafindnow","video":"7712709814903655693"},"note":null,"prix":{"min":"7,99","max":"59,99"},"accroches":[{"texte":"Letting go is hard. But, staying with a man who makes you explain every day how you want to be loved is draining.","vuesTxt":"780 k","compte":"amarafindnow","comptes":2,"video":"7712709814903655693"},{"texte":"no revenge because while you were too busy cheating on me i was telling everyone how in love i was with you","vuesTxt":"581 k","compte":"maddygirlsgirl","comptes":1,"video":"7713563652778888479"},{"texte":"i want a cheater to explain to me why they cheated.","vuesTxt":"513 k","compte":"chels.forthegirlies","comptes":1,"video":"7697405626753830152"}],"quoi":"Follow Tracker","reseau":[{"pseudo":"kaylynmarie10","abonnes":"1,7 k","vuesMed":"9 k","pays":"US"},{"pseudo":"amarafindnow","abonnes":"2,5 k","vuesMed":"9 k","pays":"US"},{"pseudo":"maddygirlsgirl","abonnes":"4,8 k","vuesMed":"8 k","pays":"US"},{"pseudo":"mia.girltalkk","abonnes":"2 k","vuesMed":"6,7 k","pays":"US"},{"pseudo":"bayyxoxo_","abonnes":"1,4 k","vuesMed":"5,7 k","pays":"US"},{"pseudo":"caiaaaxoxo","abonnes":"1,1 k","vuesMed":"5,6 k","pays":"US"}],"en":{"quoi":"Follow Tracker","note":{"note":"3.5","avis":"6"},"prix":{"min":"6.99","max":"49.99"},"comptesUS":13}},{"nom":"RecentFollow","store":"Recent Follow","logo":"/media/simulateur/recentfollow.jpg","comptes":39,"comptesFR":0,"videosSemaine":435,"meilleure":{"vues":"1,6 M","compte":"kia.girlhacks","video":"7712825025065225494"},"note":null,"prix":null,"accroches":[{"texte":"When ppl in a relationship for years & never post their partner, then break up, start a new relationship, & immediately flood their feed wit","vuesTxt":"1,6 M","compte":"kia.girlhacks","comptes":2,"video":"7712825025065225494"},{"texte":"I dated a married man without knowing he has a wife. When I found out, I t3rminated the pregnancy and moved on. 9 months later, he contacted","vuesTxt":"804 k","compte":"kia.girlhacks","comptes":1,"video":"7713881978046631190"},{"texte":"Hot take: If this is a safe space to be a hater. I don’t think men should be allowed to be in bad moods. Why are you irritable??? Your hormo","vuesTxt":"216 k","compte":"kia.girlhacks","comptes":1,"video":"7713961248500485398"}],"quoi":"Outil qui affiche les nouveaux abonnements et suivis récents du partenaire pour vérifier sa fidélité","reseau":[{"pseudo":"alex.broreceipts","abonnes":"594","vuesMed":"36,9 k","pays":"US"},{"pseudo":"guada_2204","abonnes":"1,3 k","vuesMed":"11,1 k","pays":"UY"},{"pseudo":"laura45851","abonnes":"859","vuesMed":"9,9 k","pays":"FR"},{"pseudo":"giuligirlcode","abonnes":"494","vuesMed":"8,7 k","pays":"AR"},{"pseudo":"kia.girlhacks","abonnes":"5,7 k","vuesMed":"8,5 k","pays":"GB"},{"pseudo":"maddy.girlhacks","abonnes":"416","vuesMed":"8,5 k","pays":"US"}],"en":{"quoi":"Tool that shows a partner's new follows and recent activity to check their loyalty","note":{"note":"2.0","avis":"4"},"prix":null,"comptesUS":10}},{"nom":"DeepFind","store":"DeepFind AI Search Agent","logo":"/media/simulateur/deepfind.jpg","comptes":17,"comptesFR":0,"videosSemaine":82,"meilleure":{"vues":"1,1 M","compte":"detective.ellie","video":"7713647805046279454"},"note":null,"prix":{"min":"9,99","max":"44,99"},"accroches":[{"texte":"when the stalking is so serious we can’t afford to accidentally press any buttons","vuesTxt":"1,1 M","compte":"detective.ellie","comptes":4,"video":"7713647805046279454"},{"texte":"when I uploaded his picture to the WorldScan app and found out he had a gf","vuesTxt":"216 k","compte":"my.daily.edit","comptes":2,"video":"7698907828529974542"},{"texte":"yeah leaving him is scary but imagine 10 years down the line and you’re still checking the following list of the father to your children","vuesTxt":"39 k","compte":"detective.ellie","comptes":5,"video":"7713604302962494734"}],"quoi":"Outil qui fouille le web pour retrouver les traces numériques et publications d'une personne, par exemple un partenaire ou un ex","reseau":[{"pseudo":"user024562456","abonnes":"2,6 k","vuesMed":"1,6 k","pays":"US"},{"pseudo":"annasdeepdive","abonnes":"276","vuesMed":"1,2 k","pays":"US"},{"pseudo":"khloe.claire6","abonnes":"76","vuesMed":"1,1 k","pays":"DE"},{"pseudo":"maria.datesandtea","abonnes":"368","vuesMed":"954","pays":"FI"},{"pseudo":"my.daily.edit","abonnes":"345","vuesMed":"742","pays":"US"},{"pseudo":"ally63471","abonnes":"93","vuesMed":"734","pays":"US"}],"en":{"quoi":"Tool that searches the web for a person's digital traces and posts, for example a partner or an ex","note":{"note":"4.7","avis":"7.6K"},"prix":{"min":"9.99","max":"39.99"},"comptesUS":14}}]},{"nom":"Bien-être mental","apps":32,"vuesParVideo":1580,"top":[{"nom":"No Contact","store":"No Contact","logo":"/media/simulateur/no-contact.jpg","comptes":26,"comptesFR":0,"videosSemaine":63,"meilleure":{"vues":"1,5 M","compte":"healwith.katara","video":"7703295745717259550"},"note":null,"prix":null,"accroches":[{"texte":"guys I can confirm the November theory is 100% real ·","vuesTxt":"1,5 M","compte":"healwith.katara","comptes":2,"video":"7703295745717259550"},{"texte":"girl to girl, what's the thing you did after a breakup that lowke healed you? i need tips that seriously work · remembering the reality of u","vuesTxt":"988 k","compte":"itsemily2768","comptes":4,"video":"7703386135552167198"},{"texte":"trying not to cry during no contact bc i remembered theres a 3 month rule and im almost there","vuesTxt":"605 k","compte":"healwith.jord","comptes":5,"video":"7699679568805842207"}],"quoi":"App de plan de guérison après une rupture qui accompagne le no contact et le suivi émotionnel au quotidien","reseau":[{"pseudo":"healingwithteesha","abonnes":"2 k","vuesMed":"26,8 k","pays":"GB"},{"pseudo":"itsemily2768","abonnes":"882","vuesMed":"15,7 k","pays":"US"},{"pseudo":"kylie.healingjourney","abonnes":"616","vuesMed":"13,5 k","pays":"PH"},{"pseudo":"karims.journey","abonnes":"8,9 k","vuesMed":"8,6 k","pays":"GB"},{"pseudo":"krissy.single.era","abonnes":"2,6 k","vuesMed":"6 k","pays":"US"},{"pseudo":"heal.with.izzy","abonnes":"464","vuesMed":"5,6 k","pays":"US"}],"en":{"quoi":"Breakup healing plan app that supports no contact and daily emotional tracking","note":{"note":"5.0","avis":"2"},"prix":null,"comptesUS":19}},{"nom":"Daimon","store":"Daimon: Honest Advice","logo":"/media/simulateur/daimon.jpg","comptes":71,"comptesFR":0,"videosSemaine":199,"meilleure":{"vues":"2,6 M","compte":"_alexa.20_","video":"7702767680083856660"},"note":{"note":"4,9","avis":"923"},"prix":{"min":"0,99","max":"9,99"},"accroches":[{"texte":"hình xăm dán thời trang thôi","vuesTxt":"2,6 M","compte":"_alexa.20_","comptes":1,"video":"7702767680083856660"},{"texte":"nurse x (2026) doctor x (2012) doctor x (2026)","vuesTxt":"827 k","compte":"r860169","comptes":1,"video":"7698141495445982484"},{"texte":"bayaran nagih sendiri","vuesTxt":"581 k","compte":"r860169","comptes":1,"video":"7698495726929644852"}],"quoi":"Honest Advice","reseau":[{"pseudo":"r860169","abonnes":"220","vuesMed":"373 k","pays":"ID"},{"pseudo":"_alexa.20_","abonnes":"8,1 k","vuesMed":"280 k","pays":"VN"},{"pseudo":"damohp7","abonnes":"2,9 k","vuesMed":"72,8 k","pays":"JP"},{"pseudo":"heerabutt81","abonnes":"24,6 k","vuesMed":"43,8 k","pays":"IT"},{"pseudo":"wirarin0","abonnes":"63","vuesMed":"42,7 k","pays":"ID"},{"pseudo":"fiannd1","abonnes":"68","vuesMed":"30,5 k","pays":"ID"}],"en":{"quoi":"Honest Advice","note":{"note":"4.9","avis":"96.4K"},"prix":{"min":"0.99","max":"9.99"},"comptesUS":23}},{"nom":"Innie","store":"Innie: Self Discovery & Care","logo":"/media/simulateur/innie.jpg","comptes":29,"comptesFR":1,"videosSemaine":83,"meilleure":{"vues":"2,9 M","compte":"carmen.selfcare","video":"7703160418931330312"},"note":{"note":"4,8","avis":"42"},"prix":{"min":"0,99","max":"149,99"},"accroches":[{"texte":"baddie to baddie, what's something that's made your mental health go from \"i hate my life\" to \"i can't wait for tomorrow\" ??? i don't mean, ","vuesTxt":"2,9 M","compte":"carmen.selfcare","comptes":15,"video":"7703160418931330312"},{"texte":"Ranking ways to get over a breakup · 6. Staying busy · 5. Deleting pictures · 4. Crying · 3. No contact · 2. Blocking them · 1. Innie","vuesTxt":"159 k","compte":"carmen.selfcare","comptes":6,"video":"7703641103785790738"},{"texte":"serious question, how long does it take to heal from the person you talked to every day for years when you thought they would always be part","vuesTxt":"157 k","compte":"kitalksss","comptes":14,"video":"7707358896536522006"}],"quoi":"Self Discovery & Care","reseau":[{"pseudo":"kitalksss","abonnes":"530","vuesMed":"1,5 k","pays":"EE"},{"pseudo":"selfcarewithalexandra","abonnes":"88","vuesMed":"1,5 k","pays":"US"},{"pseudo":"selfcarediariesb","abonnes":"11","vuesMed":"1,3 k","pays":"US"},{"pseudo":"innietalk","abonnes":"4","vuesMed":"1,1 k","pays":"US"},{"pseudo":"wellnesswithvaleriia","abonnes":"18","vuesMed":"1,1 k","pays":"US"},{"pseudo":"kennyselfcare","abonnes":"637","vuesMed":"894","pays":"DE"}],"en":{"quoi":"Self Discovery & Care","note":{"note":"4.9","avis":"1.8K"},"prix":{"min":"0.99","max":"129.99"},"comptesUS":25}}]},{"nom":"Séduction IA","apps":19,"vuesParVideo":18550,"top":[{"nom":"Wing AI","store":"WingAI: Your AI Wingman","logo":"/media/simulateur/wing-ai.jpg","comptes":275,"comptesFR":17,"videosSemaine":1012,"meilleure":{"vues":"765 k","compte":"pixeltales45","video":"7712944738558643478"},"note":{"note":"4,6","avis":"486"},"prix":{"min":"3,99","max":"89,99"},"accroches":[{"texte":"Nolan proposed. The wedding is Saturday.","vuesTxt":"765 k","compte":"pixeltales45","comptes":1,"video":"7712944738558643478"},{"texte":"your half is nine hundred now. landlord raised it","vuesTxt":"479 k","compte":"quicktales528","comptes":1,"video":"7712478635529096470"},{"texte":"Good morning. Before you read anything from Josh","vuesTxt":"170 k","compte":"pixeltales45","comptes":1,"video":"7712219220548783382"}],"quoi":"Your AI Wingman","reseau":[{"pseudo":"chatsvirales","abonnes":"22,2 k","vuesMed":"542 k","pays":"AR"},{"pseudo":"chat.de.medianoche","abonnes":"82,2 k","vuesMed":"255 k","pays":"AR"},{"pseudo":"historias.texteadas","abonnes":"314 k","vuesMed":"226 k","pays":"AR"},{"pseudo":"chatt.historiass","abonnes":"42,9 k","vuesMed":"180 k","pays":"FR"},{"pseudo":"mensajify","abonnes":"230 k","vuesMed":"143 k","pays":"AR"},{"pseudo":"pixeltales45","abonnes":"23,5 k","vuesMed":"89 k","pays":"US"}],"en":{"quoi":"Your AI Wingman","note":{"note":"4.8","avis":"25.8K"},"prix":{"min":"3.99","max":"79.99"},"comptesUS":64}},{"nom":"Rizz App","store":"RIZZ","logo":"/media/simulateur/rizz-app.jpg","comptes":136,"comptesFR":0,"videosSemaine":766,"meilleure":{"vues":"794 k","compte":"textgone","video":"7711412856494787854"},"note":{"note":"4,7","avis":"671"},"prix":{"min":"3,99","max":"99,99"},"accroches":[{"texte":"Why have you liked every picture my girlfriend posted since 2018? Because I've known her way longer than that Cool, stop","vuesTxt":"794 k","compte":"textgone","comptes":2,"video":"7711412856494787854"},{"texte":"you have to save my life in seventeen days","vuesTxt":"434 k","compte":"textgone","comptes":1,"video":"7710282105598545165"},{"texte":"we actually did it. we both graduated caps in the air and everything you know what comes next, right don't say it the wedding, cassie. it's ","vuesTxt":"132 k","compte":"textgone","comptes":1,"video":"7710631659325984014"}],"quoi":"Application qui aide à trouver les mots pour répondre dans une conversation par message avec un crush","reseau":[{"pseudo":"paper.texts","abonnes":"3 k","vuesMed":"310 k","pays":"US"},{"pseudo":"uk27657","abonnes":"2,9 k","vuesMed":"286 k","pays":"GB"},{"pseudo":"universe.texts","abonnes":"6,8 k","vuesMed":"256 k","pays":"US"},{"pseudo":"povestimacabre","abonnes":"11,8 k","vuesMed":"256 k","pays":"HU"},{"pseudo":"okaygesture","abonnes":"151 k","vuesMed":"218 k","pays":"DE"},{"pseudo":"textgenie01","abonnes":"5,3 k","vuesMed":"209 k","pays":"FR"}],"en":{"quoi":"App that helps you find the right words to reply when texting a crush","note":{"note":"4.8","avis":"40.4K"},"prix":{"min":"3.99","max":"99.99"},"comptesUS":60}},{"nom":"Plug AI","store":"Plug AI: Texting Assistant","logo":"/media/simulateur/plug-ai.jpg","comptes":206,"comptesFR":0,"videosSemaine":637,"meilleure":{"vues":"611 k","compte":"reignmedia84","video":"7706220986831473938"},"note":{"note":"4,3","avis":"125"},"prix":{"min":"5,99","max":"69,99"},"accroches":[{"texte":"my ex might text you...","vuesTxt":"74,3 k","compte":"love.xo57","comptes":1,"video":"7711695474968874253"},{"texte":"who is this? why are you saved in my phone as \"Player 2 \"?","vuesTxt":"20,7 k","compte":"j_marshal25","comptes":1,"video":"7712165151692049695"},{"texte":"Clara please don't block this number too","vuesTxt":"15,5 k","compte":"texty.stories.daily","comptes":2,"video":"7712585440259263766"}],"quoi":"Texting Assistant","reseau":[{"pseudo":"reverserizzler","abonnes":"302 k","vuesMed":"248 k","pays":"ZA"},{"pseudo":"azred123","abonnes":"10,3 k","vuesMed":"136 k","pays":"PH"},{"pseudo":"dr.rizziology","abonnes":"14,2 k","vuesMed":"93,7 k","pays":"FR"},{"pseudo":"ray.texts","abonnes":"1 k","vuesMed":"86,8 k","pays":"US"},{"pseudo":"xtext.storyz","abonnes":"6,2 k","vuesMed":"73,7 k","pays":"US"},{"pseudo":"xtext.storiesxs","abonnes":"3,6 k","vuesMed":"62,8 k","pays":"US"}],"en":{"quoi":"Texting Assistant","note":{"note":"4.6","avis":"16.1K"},"prix":{"min":"4.99","max":"59.99"},"comptesUS":59}}]},{"nom":"Rencontres","apps":22,"vuesParVideo":9647,"top":[{"nom":"Hily","store":"Hily: App de dating. Rencontre","logo":"/media/simulateur/hily.jpg","comptes":15,"comptesFR":1,"videosSemaine":16,"meilleure":{"vues":"1,1 M","compte":"lukas.juodkunaitis","video":"7703326532646833410"},"note":{"note":"4,3","avis":"33,9 k"},"prix":{"min":"6,49","max":"27,49"},"accroches":[{"texte":"The whole world can’t be on a career mode, someone’s gotta hold down their la la land arc and be on Hily","vuesTxt":"1,1 M","compte":"lukas.juodkunaitis","comptes":1,"video":"7703326532646833410"},{"texte":"Playing it cool on the outside while internally screaming bc my Hily match just said exactly what I had in mind","vuesTxt":"262 k","compte":"lukas.juodkunaitis","comptes":1,"video":"7703327097254645014"},{"texte":"When you finally get the information you need to move on and get on Hily","vuesTxt":"224 k","compte":"lukas.juodkunaitis","comptes":3,"video":"7703327250644552982"}],"quoi":"App de dating. Rencontre","reseau":[{"pseudo":"lukas.juodkunaitis","abonnes":"99,6 k","vuesMed":"324 k","pays":"US"},{"pseudo":"yungsmexy","abonnes":"40 k","vuesMed":"83,5 k","pays":"US"},{"pseudo":"camilledlg.smr","abonnes":"12 k","vuesMed":"12,8 k","pays":"FR"},{"pseudo":"emilybmontgomery","abonnes":"23,9 k","vuesMed":"5,9 k","pays":"US"},{"pseudo":"majtasyy","abonnes":"2,2 k","vuesMed":"4,4 k","pays":"PL"},{"pseudo":"jexxstar","abonnes":"159 k","vuesMed":"2,4 k","pays":"GB"}],"en":{"quoi":"Meet. Date.","note":{"note":"4.4","avis":"397K"},"prix":{"min":"4.99","max":"24.99"},"comptesUS":8}},{"nom":"MeYo","store":"MeYo : soyez amis","logo":"/media/simulateur/meyo.jpg","comptes":55,"comptesFR":0,"videosSemaine":255,"meilleure":{"vues":"518 k","compte":"imeyokhaela","video":"7706245869338643719"},"note":{"note":"4,7","avis":"102"},"prix":{"min":"0,99","max":"99,99"},"accroches":[{"texte":"my moon my maaaa","vuesTxt":"518 k","compte":"imeyokhaela","comptes":1,"video":"7706245869338643719"},{"texte":"When GTA6 radio plays an absolute masterpiece","vuesTxt":"443 k","compte":"goldmeyo","comptes":1,"video":"7711037110043675926"},{"texte":"Ni idea mana, es diciembre y yo ahorita resuelvo con el candycrush ya después en enero vemos que hacemos","vuesTxt":"156 k","compte":"itsvannygle","comptes":3,"video":"7712174289788620053"}],"quoi":"Soyez amis","reseau":[{"pseudo":"solsitom2","abonnes":"22 k","vuesMed":"317 k","pays":"AR"},{"pseudo":"meyo314","abonnes":"122 k","vuesMed":"37,9 k","pays":"US"},{"pseudo":"imeyokhaela","abonnes":"5,8 k","vuesMed":"15,1 k","pays":"ID"},{"pseudo":"itsvannygle","abonnes":"6,7 k","vuesMed":"13,8 k","pays":"VE"},{"pseudo":"gissellgames","abonnes":"11,4 k","vuesMed":"10,5 k","pays":"EC"},{"pseudo":"goldmeyo","abonnes":"992 k","vuesMed":"10 k","pays":"SE"}],"en":{"quoi":"Be friends","note":{"note":"4.6","avis":"1.4K"},"prix":{"min":"0.99","max":"99.99"},"comptesUS":5}},{"nom":"Taimi","store":"Taimi: Appli de Rencontre LGBT","logo":"/media/simulateur/taimi.jpg","comptes":45,"comptesFR":0,"videosSemaine":176,"meilleure":{"vues":"170 k","compte":"kimbliss_","video":"7711718437667556628"},"note":{"note":"4,2","avis":"7,4 k"},"prix":{"min":"2,99","max":"39,99"},"accroches":[{"texte":"Imagine your best friend being the love of your life","vuesTxt":"170 k","compte":"kimbliss_","comptes":2,"video":"7711718437667556628"},{"texte":"Just had coffee with this amazing guy that I met on Taimi","vuesTxt":"149 k","compte":"jaimedfcarvalho","comptes":10,"video":"7709523379262426400"},{"texte":"Como sonaba cuando tuve que escoger carrera pero lo que yo quería ser era put4","vuesTxt":"108 k","compte":"_juaco_0","comptes":1,"video":"7710368182942354708"}],"quoi":"Appli de Rencontre LGBT","reseau":[{"pseudo":"lilbodybenz","abonnes":"78,2 k","vuesMed":"63,9 k","pays":"US"},{"pseudo":"afelipefitness","abonnes":"75,1 k","vuesMed":"18,8 k","pays":"AR"},{"pseudo":"jaimedfcarvalho","abonnes":"40,3 k","vuesMed":"18,7 k","pays":"DK"},{"pseudo":"curryinlove","abonnes":"44,4 k","vuesMed":"16,9 k","pays":"US"},{"pseudo":"djpedrocarvalho","abonnes":"22,3 k","vuesMed":"16,3 k","pays":"BR"},{"pseudo":"_juaco_0","abonnes":"22,5 k","vuesMed":"13,2 k","pays":"CO"}],"en":{"quoi":"LGBTQ dating app","note":{"note":"4.4","avis":"219K"},"prix":{"min":"0.99","max":"34.99"},"comptesUS":15}}]},{"nom":"Finance","apps":37,"vuesParVideo":4049,"top":[{"nom":"Cashea","store":"Cashea","logo":"/media/simulateur/cashea.jpg","comptes":132,"comptesFR":0,"videosSemaine":752,"meilleure":{"vues":"959 k","compte":"valeriamarquezmakeup","video":"7698429945579638034"},"note":{"note":"5,0","avis":"2"},"prix":null,"accroches":[{"texte":"La catrina más fácil · TATTOOS DE CATRINA","vuesTxt":"959 k","compte":"valeriamarquezmakeup","comptes":1,"video":"7698429945579638034"},{"texte":"QUE PASA SI NO LE PAGAS A","vuesTxt":"889 k","compte":"fagustradamusfr","comptes":2,"video":"7708975628103552288"},{"texte":"El combo mas viral De toda maracaibo Y san francisco!!!","vuesTxt":"598 k","compte":"supermarketayg","comptes":1,"video":"7696931421545368853"}],"quoi":"App de paiement en plusieurs fois pour acheter des produits en magasin au Venezuela","reseau":[{"pseudo":"cashealo123","abonnes":"33 k","vuesMed":"441 k","pays":"VE"},{"pseudo":"cashealo200","abonnes":"63,6 k","vuesMed":"270 k","pays":"VE"},{"pseudo":"valeriamarquezmakeup","abonnes":"747 k","vuesMed":"97,3 k","pays":"VE"},{"pseudo":"arixloyo","abonnes":"108 k","vuesMed":"72,5 k","pays":"VE"},{"pseudo":"luisasesoremprendimiento","abonnes":"22,4 k","vuesMed":"64,5 k","pays":"VE"},{"pseudo":"clermont_store","abonnes":"458 k","vuesMed":"49,9 k","pays":"VE"}],"en":{"quoi":"Buy now, pay later app for in-store purchases in Venezuela","note":{"note":"4.7","avis":"2.2K"},"prix":null,"comptesUS":0}},{"nom":"Bloom","store":"Bloom","logo":"/media/simulateur/bloom.jpg","comptes":32,"comptesFR":0,"videosSemaine":139,"meilleure":{"vues":"1,7 M","compte":"lifewithliaj","video":"7713349147025280270"},"note":{"note":"4,9","avis":"13"},"prix":null,"accroches":[{"texte":"i’m 20 with $2,100 in savings, $198 in checking and $0 in debt, am i fineeee?","vuesTxt":"1,7 M","compte":"lifewithliaj","comptes":22,"video":"7713349147025280270"},{"texte":"had a good day until another couple our age said they have $5k invested and they’re planning a trip to italy. we’re still debating if we sho","vuesTxt":"1,3 M","compte":"madi.andchris","comptes":2,"video":"7697374469198859550"},{"texte":"we're 21 and wanna have 15k saved by summer 2027 give us ur most unhinged ways you've saved money","vuesTxt":"514 k","compte":"investingwithta","comptes":14,"video":"7709587639661235487"}],"quoi":"Application de conseils financiers pour apprendre à gérer son argent, épargner et investir","reseau":[{"pseudo":"beainvests","abonnes":"3,4 k","vuesMed":"9 k","pays":"US"},{"pseudo":"kaitlyn.madeleine","abonnes":"1,2 k","vuesMed":"8,9 k","pays":"US"},{"pseudo":"investedinlyric","abonnes":"554","vuesMed":"8,5 k","pays":"US"},{"pseudo":"itsirisarchive","abonnes":"423","vuesMed":"8,3 k","pays":"US"},{"pseudo":"itsscheyennee","abonnes":"2,3 k","vuesMed":"7,9 k","pays":"US"},{"pseudo":"investingwithta","abonnes":"518","vuesMed":"7,2 k","pays":"US"}],"en":{"quoi":"Financial advice app to learn how to manage money, save and invest","note":{"note":"4.8","avis":"99"},"prix":null,"comptesUS":30}},{"nom":"Bpay by Barita","store":"Bpay by Barita","logo":"/media/simulateur/bpay-by-barita.jpg","comptes":18,"comptesFR":0,"videosSemaine":10,"meilleure":{"vues":"302 k","compte":"iheart.cher","video":"7714019876842507572"},"note":null,"prix":null,"accroches":[{"texte":"Follow and drop some comments guys","vuesTxt":"43,1 k","compte":"paulsimpson.bup","comptes":1,"video":"7699949647250410760"},{"texte":"Low effort vlog:","vuesTxt":"37,2 k","compte":"iheart.cher","comptes":1,"video":"7709004911450541320"},{"texte":"TODAYYYY!!! · Your share","vuesTxt":"32,4 k","compte":"iheart.cher","comptes":1,"video":"7709911131715849480"}],"quoi":"Application de paiement et d'épargne visant à donner accès aux services financiers en Jamaïque","reseau":[{"pseudo":"paulsimpson.ja","abonnes":"59,9 k","vuesMed":"49 k","pays":"JM"},{"pseudo":"iheart.cher","abonnes":"147 k","vuesMed":"29,6 k","pays":"JM"},{"pseudo":"paulsimpson.bup","abonnes":"4,9 k","vuesMed":"5,3 k","pays":"JM"},{"pseudo":"bpayscammeeee","abonnes":"227","vuesMed":"2,7 k","pays":"JM"},{"pseudo":"wrek_it_ralf","abonnes":"1,1 k","vuesMed":"940","pays":"JM"},{"pseudo":"jeremiah.legacy","abonnes":"2,1 k","vuesMed":"856","pays":"JM"}],"en":{"quoi":"Payment and savings app that brings financial services to people in Jamaica","note":{"note":"4.2","avis":"74"},"prix":null,"comptesUS":0}}]},{"nom":"Couple","apps":17,"vuesParVideo":5149,"top":[{"nom":"Couple360","store":"Couple360 – App de couple","logo":"/media/simulateur/couple360.jpg","comptes":43,"comptesFR":0,"videosSemaine":276,"meilleure":{"vues":"927 k","compte":"yanandyanathings","video":"7699407562843901205"},"note":{"note":"4,4","avis":"54"},"prix":{"min":"2,99","max":"44,99"},"accroches":[{"texte":"rich in life because this is my boyfriends lockscreen","vuesTxt":"927 k","compte":"yanandyanathings","comptes":11,"video":"7699407562843901205"},{"texte":"quando o meu mundo colide com o do meu namorado: · 1345 dias vivendo isso..","vuesTxt":"597 k","compte":"couplematsumoto","comptes":1,"video":"7701155082489892103"},{"texte":"\"Us cuddling till we fall asleep?!!\"","vuesTxt":"432 k","compte":"yuyoyouu","comptes":5,"video":"7707985917729869076"}],"quoi":"App de couple","reseau":[{"pseudo":"yuyoyouu","abonnes":"168 k","vuesMed":"10,4 k","pays":"PH"},{"pseudo":"oriiiii9113","abonnes":"1,1 k","vuesMed":"5,8 k","pays":"VE"},{"pseudo":"vapime360","abonnes":"1,2 k","vuesMed":"5,6 k","pays":"MX"},{"pseudo":"takoyakat","abonnes":"217","vuesMed":"4,2 k","pays":"PH"},{"pseudo":"yanandyanathings","abonnes":"4,6 k","vuesMed":"4,1 k","pays":"US"},{"pseudo":"lourdailyheart","abonnes":"1,2 k","vuesMed":"3,2 k","pays":"AR"}],"en":{"quoi":"Couples app","note":{"note":"4.6","avis":"3.7K"},"prix":{"min":"0.59","max":"29.99"},"comptesUS":8}},{"nom":"Love8","store":"Love8 - Appli pour les couples","logo":"/media/simulateur/love8.jpg","comptes":138,"comptesFR":9,"videosSemaine":493,"meilleure":{"vues":"521 k","compte":"solove8___","video":"7711729918475865377"},"note":{"note":"4,5","avis":"1,7 k"},"prix":{"min":"0,99","max":"29,99"},"accroches":[{"texte":"มันน่ารักตรงไหนรู้ไหม ตรงที่เราทั้งคู่เลือกกันและกัน ตั้งแต่ยัง ไม่ได้ตกลงเป็นแฟนกัน","vuesTxt":"451 k","compte":"tynsmx","comptes":1,"video":"7698587787599039765"},{"texte":"หาให้เจอนะ ผู้ชายที่เห็นดอกไม้ แล้วนึกถึงคุณ และไม่ลืมที่จะซื้อติดมือมาฝาก","vuesTxt":"446 k","compte":"tynsmx","comptes":2,"video":"7710860624749792532"},{"texte":"\"Biết mình được thương nên em mới hay nhõng nhẽo. Cả thế giới này có thể bảo em trẻ con, nhưng em biết anh sẽ luôn mỉm cười xoa đầu em.\" · c","vuesTxt":"399 k","compte":"nhii_.love8","comptes":6,"video":"7711360989463153926"}],"quoi":"Appli pour les couples","reseau":[{"pseudo":"mamtv.13","abonnes":"1,1 M","vuesMed":"326 k","pays":"VN"},{"pseudo":"tynsmx","abonnes":"646","vuesMed":"184 k","pays":"TH"},{"pseudo":"love8_allforlove","abonnes":"1,8 k","vuesMed":"130 k","pays":"US"},{"pseudo":"le_lelekk","abonnes":"18,8 k","vuesMed":"113 k","pays":"PH"},{"pseudo":"numnumlove8","abonnes":"1,1 k","vuesMed":"45,3 k","pays":"JP"},{"pseudo":"opal__99","abonnes":"68 k","vuesMed":"42,6 k","pays":"TH"}],"en":{"quoi":"App for Couples","note":{"note":"4.6","avis":"8.4K"},"prix":{"min":"1.99","max":"39.99"},"comptesUS":29}},{"nom":"Yope","store":"yope : jeu social entre amis","logo":"/media/simulateur/yope.jpg","comptes":171,"comptesFR":0,"videosSemaine":1290,"meilleure":{"vues":"2,2 M","compte":"virgi.lifestyle","video":"7713045439079107862"},"note":{"note":"4,6","avis":"8,8 k"},"prix":{"min":"3,99","max":"3,99"},"accroches":[{"texte":"mi ex me bloqueo asi que le mande un ultimo recuerdito","vuesTxt":"540 k","compte":"yis.lifestyle","comptes":6,"video":"7706770572331535668"},{"texte":"con ơi xử nữ thì đừng thiên bình song tử mẹ mừng cho con · gửi đến bạch dương:","vuesTxt":"356 k","compte":"hdhuy_","comptes":1,"video":"7708759300587523335"},{"texte":"Em trao anh quan silít màu xanh","vuesTxt":"292 k","compte":"taisuan","comptes":1,"video":"7710136034213858581"}],"quoi":"Jeu social entre amis","reseau":[{"pseudo":"joseppppp0_","abonnes":"155 k","vuesMed":"132 k","pays":"ID"},{"pseudo":"dndrhma05","abonnes":"272 k","vuesMed":"109 k","pays":"ID"},{"pseudo":"ushna353","abonnes":"12,6 k","vuesMed":"43,2 k","pays":"BD"},{"pseudo":"taisuan","abonnes":"401 k","vuesMed":"33,3 k","pays":"VN"},{"pseudo":"notzabir","abonnes":"2 k","vuesMed":"32,9 k","pays":"BD"},{"pseudo":"annaaa147_","abonnes":"20 k","vuesMed":"31,1 k","pays":"VN"}],"en":{"quoi":"Friends-only photos","note":{"note":"4.7","avis":"11.5K"},"prix":{"min":"3.99","max":"3.99"},"comptesUS":22}}]}]};

    const RADAR = 1156;
    const NSP = "\u00A0";
    const NB = " ";
    const STEPS = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000];
    const QUICK = [1000, 3000, 5000, 10000];
    const TIMES = [
      { v: 30, l: $T("30 min", "30 min"), n: 1 },
      { v: 60, l: $T("1 h", "1 hr"), n: 3 },
      { v: 120, l: $T("2 h", "2 hrs"), n: 6 },
      { v: 180, l: $T("3 h +", "3+ hrs"), n: 9 }
    ];
    const OTHER_ORDER = ["Social et loisirs", "Bien-être mental", "Finance", "Création de contenu", "Foi", "Rencontres", "Études", "Langues", "Productivité", "Side hustle", "Beauté IA", "Séduction IA", "Jalousie et ex", "Couple", "Santé et physique"];
    const MAIN_POS = [[66.5, 26.3], [66.3, 78.3], [25.8, 56.5]];
    const MAIN_DELAY = [0.9, 1.75, 2.55];
    const OTHER_POS = [[16.7, 30.8], [43.1, 31], [85.8, 29.3], [90.8, 42.9], [35.9, 88.8], [16.9, 77.9]];
    const OTHER_DELAY = [0.25, 0.5, 0.8, 1.2, 1.5, 2.1];
    const EMO = /[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0E}\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;
    const PARTS = (function () {
      const out = [];
      const n = 22;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (i % 2 ? 0.13 : -0.07);
        const d = 230 + (i % 4) * 40;
        const sz = 6 + (i % 3) * 3;
        const c = ["#0B6FE0", "#4C9AFF", "#7CC4FF"][i % 3];
        out.push({ st: "--dx:" + Math.round(Math.cos(a) * d) + "px;--dy:" + Math.round(Math.sin(a) * d) + "px;width:" + sz + "px;height:" + sz + "px;margin:" + (-sz / 2) + "px 0 0 " + (-sz / 2) + "px;background:" + c + ";animation-delay:" + ((i % 5) * 20) + "ms" });
      }
      return out;
    })();

    function fmtInt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, LANG() === "en" ? "," : NSP); }
    // Un montant : 3 000 € en français, $3,000 sur le site anglais (prix en dollars, décision du 01/12/2026).
    function money(n) { return LANG() === "en" ? "$" + fmtInt(n) : fmtInt(n) + NB + "€"; }
    function plural(n, one, many) { return (LANG() === "en" ? n !== 1 : n > 1) ? many : one; }
    function parseVues(s) {
      if (!s) return 0;
      const m = String(s).replace(/\s/g, "").replace(",", ".").match(/^([\d.]+)([kM]?)$/);
      if (!m) return 0;
      return parseFloat(m[1]) * (m[2] === "M" ? 1e6 : m[2] === "k" ? 1e3 : 1);
    }
    function fmtDur(m) {
      if (m < 60) return m + NB + "min";
      const h = Math.floor(m / 60);
      const r = m % 60;
      if (LANG() === "en") return h + "h" + (r ? NB + r + "m" : "");
      return h + NB + "h" + (r ? NB + r : "");
    }
    function fmtVues(lo, hi) {
      const big = hi >= 1e6;
      const div = big ? 1e6 : 1e3;
      const f = (v) => {
        const x = v / div;
        const r = x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100;
        return LANG() === "en" ? String(r) : String(r).replace(".", ",");
      };
      if (LANG() === "en") return { txt: f(lo) + "–" + f(hi) + (big ? "M" : "K"), de: " views" };
      return { txt: f(lo) + " à " + f(hi) + NB + (big ? "M" : "k"), de: big ? " de vues" : " vues" };
    }
    function bg(src) { return "background-image: url(" + src + ")"; }
    // Le lecteur TikTok du site (le même que l’écran Vidéo de l’app) ; un id qui n'est pas un nombre ne donne aucun lecteur.
    function embed(id, auto) {
      if (!/^\d{8,25}$/.test(String(id || ""))) return "";
      return "https://www.tiktok.com/player/v1/" + id + "?" + (auto ? "autoplay=1&" : "") + "rel=0&description=0&music_info=0&native_context_menu=0";
    }
    function profile(p) { return "https://www.tiktok.com/@" + encodeURIComponent(String(p || "")); }
    function initial(p) { const m = String(p || "").match(/[A-Za-z0-9]/); return m ? m[0].toUpperCase() : "@"; }
    const REGIONS = {};
    function pays(code) {
      if (!code) return "";
      const l = LANG();
      try { REGIONS[l] = REGIONS[l] || new Intl.DisplayNames([l], { type: "region" }); return REGIONS[l].of(String(code).toUpperCase()) || code; } catch (e) { return code; }
    }
    function vuesLabel(v) { return LANG() === "en" ? NUM(v) + " views" : v + (/M$/.test(v) ? " de vues" : " vues"); }
    function clean(t) {
      const raw = String(t || "");
      let s = raw.replace(EMO, "");
      s = s.split(/\s*·\s*/).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
      if (raw.length >= 110) s = s.replace(/[\s,.;:]+$/, "") + "…";
      return s;
    }
    return { DATA, RADAR, NSP, NB, STEPS, QUICK, TIMES, OTHER_ORDER, MAIN_POS, MAIN_DELAY, OTHER_POS, OTHER_DELAY, EMO, PARTS, fmtInt, money, plural, parseVues, fmtDur, fmtVues, bg, vuesLabel, clean, embed, profile, initial, pays, tr, trd, LANG, NUM };
  })();

  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") par la phrase dans la langue de la page.
  tr = $tr;
  lang = $lang(); // la langue de la page (src/i18n.js)

  constructor(props) {
    super(props);
    let rm = false;
    try { rm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
    this.rm = rm;
    this.timers = new Set();
    this.stepTimers = new Set();
    this.rid = 0;
    this.state = {
      step: 1, amount: 3000, niche: "Santé et physique", time: 120, budget: "lt100", code: "non", market: this.lang === "en" ? "US" : "FR",
      app: 0, showCalc: false, paywallOpen: false, pwClosing: false, vidOpen: false, vidClosing: false, leaving: false,
      armed: rm, cp: 0, picked: null, ripple: null, seen: {}, originY: 450
    };
    this.rootRef = (el) => { this.rootEl = el; };
    this.pwRef = (el) => {
      if (el && !this.pwFocused) { this.pwFocused = true; try { el.focus({ preventScroll: true }); } catch (e) {} }
    };
    this.vidRef = (el) => {
      if (el && !this.vidFocused) { this.vidFocused = true; try { el.focus({ preventScroll: true }); } catch (e) {} }
    };
    this.onKey = (e) => { if (e.key === "Escape" && this.state.vidOpen) this.closeVid(); };
  }

  componentDidMount() {
    if (!this.rm) this.later(() => this.setState({ armed: true }), 90, true);
    try { window.addEventListener("keydown", this.onKey); } catch (e) {}
  }

  componentWillUnmount() {
    try { window.removeEventListener("keydown", this.onKey); } catch (e) {}
    this.clearAll();
    if (this.io) { this.io.disconnect(); this.io = null; }
  }

  later(fn, ms, scoped) {
    const set = scoped ? this.stepTimers : this.timers;
    const id = setTimeout(() => { set.delete(id); fn(); }, ms);
    set.add(id);
    return id;
  }
  clearStep() { this.stepTimers.forEach((id) => clearTimeout(id)); this.stepTimers.clear(); }
  clearAll() { this.clearStep(); this.timers.forEach((id) => clearTimeout(id)); this.timers.clear(); }

  go(target, extra) {
    if (this.state.leaving) return;
    this.clearStep();
    let oy = 450;
    try { oy = (window.scrollY || 0) + window.innerHeight * 0.4; } catch (e) {}
    this.setState({ leaving: true, originY: Math.round(oy) });
    this.later(() => this.swap(target, extra), this.rm ? 0 : 300, true);
  }

  swap(target, extra) {
    if (this.io) { this.io.disconnect(); this.io = null; }
    this.pwFocused = false;
    this.setState(Object.assign({
      step: target, leaving: false, armed: this.rm, showCalc: false, paywallOpen: false, pwClosing: false, vidOpen: false, vidClosing: false,
      cp: 0, picked: null, ripple: null, seen: {}
    }, extra || {}));
    try { window.scrollTo(0, 0); } catch (e) {}
    if (!this.rm) this.later(() => this.setState({ armed: true }), 90, true);
    if (target === 7) this.runCalc();
    if (target === 8 || target === 9) this.later(() => this.observe(), 40, true);
  }

  runCalc() {
    if (this.rm) {
      this.setState({ cp: 4 });
      this.later(() => this.go(8), 1600, true);
      return;
    }
    this.later(() => this.setState({ cp: 1 }), 750, true);
    this.later(() => this.setState({ cp: 3 }), 3000, true);
    this.later(() => this.setState({ cp: 4 }), 3090, true);
    this.later(() => this.go(8), 4400, true);
  }

  observe() {
    const root = this.rootEl;
    if (!root) return;
    const els = root.querySelectorAll("[data-reveal]");
    if (typeof IntersectionObserver === "undefined") {
      const all = {};
      els.forEach((el) => { all[el.getAttribute("data-reveal")] = true; });
      this.setState({ seen: all });
      return;
    }
    if (this.io) this.io.disconnect();
    this.io = new IntersectionObserver((entries) => {
      const add = {};
      let any = false;
      entries.forEach((en) => {
        if (en.isIntersecting) {
          add[en.target.getAttribute("data-reveal")] = true;
          any = true;
          if (this.io) this.io.unobserve(en.target);
        }
      });
      if (any) this.setState({ seen: Object.assign({}, this.state.seen, add) });
    }, { threshold: 0.16 });
    els.forEach((el) => this.io.observe(el));
  }

  ripple(e, k) {
    let x = 0, y = 0, w = 0, h = 0;
    try {
      const r = e.currentTarget.getBoundingClientRect();
      w = r.width; h = r.height;
      if (e.clientX || e.clientY) { x = e.clientX - r.left; y = e.clientY - r.top; } else { x = w / 2; y = h / 2; }
    } catch (err) {}
    const s = Math.ceil(2 * Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 8);
    this.rid += 1;
    return { k: k, id: this.rid, st: "left:" + Math.round(x - s / 2) + "px;top:" + Math.round(y - s / 2) + "px;width:" + s + "px;height:" + s + "px" };
  }

  choose(field, value, e) {
    if (this.state.leaving) return;
    const rip = this.ripple(e, field + ":" + value);
    const step = this.state.step;
    const patch = { picked: field, ripple: rip };
    patch[field] = value;
    this.setState(patch);
    if (this.autoT) { clearTimeout(this.autoT); this.stepTimers.delete(this.autoT); }
    this.autoT = this.later(() => {
      if (this.state.step === step && !this.state.leaving) this.next();
    }, this.rm ? 150 : 650, true);
  }

  pickAmount(v, e) {
    const rip = this.ripple(e, "amount:" + v);
    this.setState({ amount: v, ripple: rip, armed: true });
  }

  onAmount(e) {
    const { STEPS } = this.constructor.K;
    const i = Math.max(0, Math.min(10, parseInt(e.target.value, 10) || 0));
    this.setState({ amount: STEPS[i], armed: true });
  }

  next() { const s = this.state.step; if (s < 7) this.go(s + 1); }
  back() { const s = this.state.step; if (s === 9) this.go(8); else if (s > 1 && s <= 6) this.go(s - 1); }

  openPaywall() { this.pwFocused = false; this.setState({ paywallOpen: true, pwClosing: false }); }
  closePaywall() {
    if (!this.state.paywallOpen || this.state.pwClosing) return;
    this.setState({ pwClosing: true });
    this.later(() => this.setState({ paywallOpen: false, pwClosing: false }), this.rm ? 0 : 240, false);
  }

  // La meilleure vidéo de l'app en clair (écran Résultat), dans une fenêtre : croix, fond ou Échap la ferment.
  openVid() {
    try { this.lastFocus = document.activeElement; } catch (e) {}
    this.vidFocused = false;
    this.setState({ vidOpen: true, vidClosing: false });
  }
  closeVid() {
    if (!this.state.vidOpen || this.state.vidClosing) return;
    this.setState({ vidClosing: true });
    this.later(() => {
      this.setState({ vidOpen: false, vidClosing: false });
      try { if (this.lastFocus && this.lastFocus.focus) this.lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }, this.rm ? 0 : 240, false);
  }

  info() {
    const { DATA, RADAR, OTHER_ORDER, parseVues } = this.constructor.K;
    const key = this.state.niche + "|" + this.state.market;
    if (this._ik === key) return this._iv;
    let apps, vpv, total, label, nicheNames;
    if (this.state.niche === "*") {
      const all = [];
      DATA.niches.forEach((n) => n.top.forEach((a) => all.push(this.local(a, n.nom))));
      all.sort((a, b) => parseVues(b.meilleure && b.meilleure.vues) - parseVues(a.meilleure && a.meilleure.vues));
      apps = all.slice(0, 3);
      vpv = 7400;
      total = RADAR;
      label = null;
      nicheNames = apps.map((a) => a.niche);
    } else {
      const n = DATA.niches.find((x) => x.nom === this.state.niche) || DATA.niches[1];
      apps = n.top.map((a) => this.local(a, n.nom));
      vpv = n.vuesParVideo;
      total = n.apps;
      label = n.nom;
      nicheNames = [n.nom];
    }
    const k = this.state.market === "FR" ? "comptesFR" : this.state.market === "US" ? "comptesUS" : "videosSemaine";
    apps.sort((a, b) => (b[k] - a[k]) || (b.videosSemaine - a.videosSemaine));
    const others = [];
    OTHER_ORDER.forEach((nom) => {
      if (others.length >= 6 || nicheNames.indexOf(nom) >= 0) return;
      const n = DATA.niches.find((x) => x.nom === nom);
      if (n && n.top[0]) others.push(n.top[0].logo);
    });
    this._ik = key;
    this._iv = { apps: apps, vpv: vpv, total: total, label: label, others: others };
    return this._iv;
  }

  // Une app des données, telle que la page la montre : sur le site anglais, sa fiche App Store américaine (sous-titre, note,
  // prix en dollars) ; partout, ses comptes américains (relevé du 01/12/2026, DATA.releveUS).
  local(a, niche) {
    const en = this.lang === "en" && a.en ? { quoi: a.en.quoi, note: a.en.note, prix: a.en.prix } : {};
    return Object.assign({ niche: niche }, a, en, { comptesUS: a.en ? a.en.comptesUS : 0 });
  }

  plan(info) {
    const { fmtInt, money, plural, fmtDur } = this.constructor.K;
    const s = this.state;
    const lo = s.amount / 3.5 * 1000;
    const hi = s.amount / 2.5 * 1000;
    const vmin = Math.max(1, Math.round(lo / info.vpv / 30));
    const vmax = Math.max(vmin, Math.ceil(hi / info.vpv / 30));
    const comptes = Math.max(1, Math.ceil(vmax / 3));
    const advise = Math.max(30, Math.round(((vmin + vmax) / 2 * 20) / 30) * 30);
    const cap = Math.floor(s.time / 20);
    const manque = Math.max(0, vmin - cap);
    const creas = Math.ceil(manque / 2);
    const cout = manque * 5 * 30;
    const creasTxt = creas + " " + plural(creas, $T("créatrice", "creator"), $T("créatrices", "creators"));
    const adviseOk = advise <= 600;
    let cas, verdict, pill2;
    if (manque === 0) {
      cas = "A"; verdict = $T("Faisable avec ton temps", "Doable with the time you have"); pill2 = $T("{d} par jour", "{d} a day", { d: fmtDur(advise) });
    } else if (s.budget === "gt500" || (s.budget === "100-500" && cout <= 500)) {
      cas = "B"; verdict = creas === 1 ? $T("Faisable avec une créatrice", "Doable with one creator") : $T("Faisable avec {c}", "Doable with {c}", { c: creasTxt }); pill2 = $T("{n}\u202F€ par mois", "${n} a month", { n: fmtInt(cout) });
    } else {
      cas = "C"; verdict = $T("Trop juste avec {d}", "Too tight with {d}", { d: fmtDur(s.time) }); pill2 = adviseOk ? $T("{d} par jour", "{d} a day", { d: fmtDur(advise) }) : creasTxt;
    }
    const perAcc = Math.ceil(vmax / comptes);
    return { lo: lo, hi: hi, vmin: vmin, vmax: vmax, comptes: comptes, advise: advise, adviseOk: adviseOk, cap: cap, manque: manque, creas: creas, cout: cout, cas: cas, verdict: verdict, pill2: pill2, ok: cas !== "C", perAcc: perAcc };
  }

  digit(d, gone, i) {
    return { dig: true, chr: false, ch: "", cls: gone ? "is-gone" : "", st: "transform: translateY(-" + d + "em); transition-delay: " + (i * 40) + "ms" };
  }
  sep(ch, gone, wide) { return { dig: false, chr: true, ch: ch, cls: (wide ? "is-sep " : "") + (gone ? "is-gone" : ""), st: "" }; }

  rollNum(n, minDigits) {
    const { NB, LANG } = this.constructor.K;
    const sepCh = LANG() === "en" ? "," : NB;
    const s = String(Math.max(0, Math.round(n)));
    const L = Math.max(s.length, minDigits || 1);
    const out = [];
    for (let p = 0; p < L; p++) {
      if (p > 0 && p % 3 === 0) out.push(this.sep(sepCh, p >= s.length, true));
      const d = p < s.length ? +s[s.length - 1 - p] : 0;
      out.push(this.digit(d, p > 0 && p >= s.length, p));
    }
    return out;
  }

  rollStr(str, zero) {
    const { NB } = this.constructor.K;
    const chars = String(str || "").split("");
    const out = [];
    let di = 0;
    for (let i = chars.length - 1; i >= 0; i--) {
      const c = chars[i];
      if (/[0-9]/.test(c)) { out.push(this.digit(zero ? 0 : +c, false, di)); di += 1; }
      else out.push(this.sep(c === " " ? NB : c, false));
    }
    return out;
  }

  opt(field, value) {
    const s = this.state;
    const on = s[field] === value;
    const rp = s.ripple && s.ripple.k === field + ":" + value;
    return {
      on: on,
      checked: on ? "true" : "false",
      cls: on ? "is-on" : (s.picked === field ? "is-off" : ""),
      pick: (e) => this.choose(field, value, e),
      rOn: !!rp,
      rKey: rp ? "r" + s.ripple.id : "r0",
      rSt: rp ? s.ripple.st : ""
    };
  }

  renderVals() {
    const { DATA, RADAR, NSP, NB, STEPS, QUICK, TIMES, MAIN_POS, MAIN_DELAY, OTHER_POS, OTHER_DELAY, PARTS, fmtInt, money, plural, fmtDur, fmtVues, bg, vuesLabel, clean, embed, profile, initial, pays, trd, NUM } = this.constructor.K;
    const tr = this.tr;
    const en = this.lang === "en";
    const s = this.state;
    const pw = this.props.paywall ?? true;
    const film = !pw;
    const info = this.info();
    const P = this.plan(info);
    const step = s.step;
    const seen = this.rm ? { apps: true, hooks: true, accts: true, weeks: true, prix: true, end: true } : (s.seen || {});
    const armed = s.armed;
    const apps = info.apps;
    const nApps = apps.length;

    // Les questions, mot par mot (chaque mot entre avec 55 ms de décalage) : l'ordre des mots change avec la langue.
    const words = (q) => q.split(" ").map((w, i) => ({ w: w, sp: i ? " " : "", st: i ? "animation-delay: " + i * 55 + "ms;" : undefined }));
    const q1w = words($T("Combien tu veux gagner par mois ?", "How much do you want to make a month?"));
    const q2w = words($T("Quelle niche te parle ?", "Which niche speaks to you?"));
    const q3w = words($T("Combien de temps par jour ?", "How much time per day?"));
    const q4w = words($T("Ton budget par mois ?", "Your monthly budget?"));
    const q5w = words($T("Tu sais coder ?", "Can you code?"));
    const q6w = words($T("Où tu veux lancer ?", "Where do you want to launch?"));
    const segs = [1, 2, 3, 4, 5, 6].map((i) => ({ cls: (i < step || step >= 7) ? "is-on" : (i === step ? "is-on is-cur" : "") }));
    const backOn = (step >= 2 && step <= 6) || step === 9;

    const idx = Math.max(0, STEPS.indexOf(s.amount));
    const perDay = Math.round(s.amount / 30);
    const quick = QUICK.map((v, i) => {
      const o = this.opt("amount", v);
      o.cls = s.amount === v ? "is-on" : "";
      o.pick = (e) => this.pickAmount(v, e);
      o.label = money(v);
      o.d = "animation-delay: " + (280 + i * 55) + "ms";
      return o;
    });

    const mk = s.market === "FR" ? "comptesFR" : s.market === "US" ? "comptesUS" : "videosSemaine";
    const niches = DATA.niches.map((n, i) => Object.assign(this.opt("niche", n.nom), {
      nom: trd(n.nom),
      d: "animation-delay: " + (120 + i * 35) + "ms",
      logos: n.top.map((a) => this.local(a, n.nom)).sort((a, b) => (b[mk] - a[mk]) || (b.videosSemaine - a.videosSemaine)).map((a, j) => ({ st: "z-index: " + (3 - j) + "; " + bg(a.logo) }))
    }));
    const nsp = this.opt("niche", "*");

    const times = TIMES.map((t, i) => Object.assign(this.opt("time", t.v), {
      l: t.l,
      txt: plural(t.n, $T("{n} vidéo par jour", "{n} video a day", { n: t.n }), $T("{n} vidéos par jour", "{n} videos a day", { n: t.n })),
      d: "animation-delay: " + (80 + i * 55) + "ms",
      vigs: Array.from({ length: t.n }, (_, j) => ({ st: "animation-delay: " + (160 + j * 70) + "ms" }))
    }));

    const radarMain = apps.map((a, i) => ({
      bg: bg(a.logo),
      st: "left: " + MAIN_POS[i][0] + "%; top: " + MAIN_POS[i][1] + "%; animation-delay: " + MAIN_DELAY[i] + "s;",
      pst: "animation-delay: " + (MAIN_DELAY[i] + 0.35) + "s"
    }));
    const radarOthers = info.others.map((src, i) => ({
      bg: bg(src),
      st: "left: " + OTHER_POS[i][0] + "%; top: " + OTHER_POS[i][1] + "%; animation-delay: " + OTHER_DELAY[i] + "s;"
    }));

    const two = P.vmin !== P.vmax;
    const rangeTxt = two ? $T("{a} à {b}", "{a} to {b}", { a: P.vmin, b: P.vmax }) : String(P.vmin);
    const unitTxt = plural(P.vmax, $T("vidéo par jour", "video a day"), $T("vidéos par jour", "videos a day"));
    const comptesTxt = P.comptes + " " + plural(P.comptes, $T("compte", "account"), $T("comptes", "accounts"));
    const V = fmtVues(P.lo, P.hi);
    const lines = [
      { t: $T("{m} ÷ 2,50 à 3,50\u00a0€ pour 1\u00a0000 vues", "{m} ÷ $2.50–$3.50 per 1,000 views", { m: money(s.amount) }), c: "" },
      { t: $T("= {v} par mois", "= {v} a month", { v: V.txt + V.de }), c: "" },
      { t: $T("÷ {n} vues par vidéo ÷ 30 jours", "÷ {n} views per video ÷ 30 days", { n: fmtInt(info.vpv) }), c: "" },
      { t: "= " + rangeTxt + " " + unitTxt, c: "is-key" },
      { t: $T("{n} ÷ 3 vidéos par compte = {c}", "{n} ÷ 3 videos per account = {c}", { n: P.vmax, c: comptesTxt }), c: "" }
    ];
    if (P.adviseOk) lines.push({ t: $T("({a} + {b}) ÷ 2 × 20\u00a0min ≈ {d} par jour", "({a} + {b}) ÷ 2 × 20 min ≈ {d} a day", { a: P.vmin, b: P.vmax, d: fmtDur(P.advise) }), c: "" });
    lines.push({ t: plural(P.cap, $T("Ton temps : {d} ÷ 20\u00a0min = {n} vidéo par jour", "Your time: {d} ÷ 20 min = {n} video a day", { d: fmtDur(s.time), n: P.cap }), $T("Ton temps : {d} ÷ 20\u00a0min = {n} vidéos par jour", "Your time: {d} ÷ 20 min = {n} videos a day", { d: fmtDur(s.time), n: P.cap })), c: "" });
    if (P.cas !== "A") lines.push({ t: $T("Créatrices : {n} × 5\u00a0€ × 30 = {m} par mois", "Creators: {n} × $5 × 30 = {m} a month", { n: P.manque, m: money(P.cout) }), c: "" });
    lines.push({ t: $T("hypothèse : 2,50 à 3,50\u00a0€ pour 1\u00a0000 vues, pas une promesse de gain", "Assumes $2.50–$3.50 per 1,000 views, not a promise of earnings"), c: "is-note" });
    const calcLines = lines.map((l, i) => ({ t: l.t, c: l.c, st: "transition-delay: " + (s.showCalc ? 120 + i * 55 : 0) + "ms" }));

    const appView = (a) => {
      const best = a.meilleure ? a.meilleure.vues : "";
      const vid = best ? embed(a.meilleure.video) : "";
      return {
        bg: bg(a.logo), nom: a.nom, quoi: a.quoi,
        hasBest: !!best, best: NUM(best), bestVid: !!vid, bestTxt: !!best && !vid,
        bestUnit: best ? (/M$/.test(best) ? $T("de vues sur sa meilleure vidéo", "views on its top video") : $T("vues sur sa meilleure vidéo", "views on its top video")) : "",
        comptesTxt: fmtInt(a.comptes) + " " + plural(a.comptes, $T("compte", "account"), $T("comptes", "accounts")),
        pushTxt: plural(a.comptes, $T("la pousse", "pushing it"), $T("la poussent", "pushing it"))
      };
    };
    const feat = appView(apps[0]);
    // Seule l'app en clair ouvre sa vidéo : en mode paywall, rien des apps verrouillées n'est chargé.
    const M0 = apps[0].meilleure;
    const best = feat.bestVid ? {
      embed: embed(M0.video, true), label: $T("Meilleure vidéo de {a}", "{a}’s top video", { a: apps[0].nom }),
      title: $T("Meilleure vidéo de {a}, par @{c}", "{a}’s top video, by @{c}", { a: apps[0].nom, c: M0.compte }),
      views: vuesLabel(M0.vues), compte: M0.compte, url: profile(M0.compte)
    } : { embed: "", label: "", title: "", views: "", compte: "", url: "" };
    const others = apps.slice(1).map((a, i) => Object.assign(appView(a), {
      open: () => this.go(9, { app: i + 1 }),
      lockLabel: $T("App {n} verrouillée, tout débloquer", "App {n} locked, unlock everything", { n: i + 2 }),
      d: "animation-delay: " + (180 + i * 90) + "ms"
    }));
    const restApps = Math.max(0, info.total - nApps);

    const ai = pw ? 0 : Math.min(s.app, nApps - 1);
    const A = apps[ai];
    const accro = (A.accroches || []).filter((h) => h && h.texte);
    let hooks = [];
    // Les cartes sont distribuées depuis le paquet ; une vidéo se pose droite (un lecteur penché se regarde mal).
    const pile = (i, n, flat) => {
      const w = 240;
      const center = (n - 1) / 2;
      const px = Math.round((center - i) * w);
      const fanDeg = flat ? 0 : n > 1 ? (i - center) * (n > 2 ? 3 : 2) : 0;
      const fanY = !flat && Math.abs(i - center) > 0.1 ? 6 : 0;
      const pr = [-7, 5, -2][i % 3];
      return "--px:" + px + "px;--pr:" + pr + "deg;--fan:translateY(" + fanY + "px) rotate(" + fanDeg + "deg);";
    };
    // Chaque accroche : sa vidéo la plus vue, jouable (lecteur TikTok), l'accroche en légende ; sans vidéo, la carte texte.
    if (accro.length) {
      hooks = accro.map((h, i, arr) => {
        const txt = clean(h.texte);
        const nl = txt.split("\n").length;
        const len = txt.length;
        const fs = (len > 95 || nl > 4) ? "font-size: 16px; line-height: 1.3;" : (len > 60 || nl > 2) ? "font-size: 18px; line-height: 1.28;" : "font-size: 20px; line-height: 1.25;";
        const emb = embed(h.video);
        const cap = txt.replace(/\s*\n\s*/g, " ");
        return {
          isVid: !!emb, isTxt: !emb, embed: emb, cap: cap,
          title: $T("Vidéo de @{c} : {t}", "Video by @{c}: {t}", { c: h.compte, t: cap }),
          txt: txt, fs: fs,
          views: vuesLabel(h.vuesTxt),
          compte: h.compte, url: profile(h.compte),
          more: h.comptes > 1 ? " · " + $T("{n} comptes", "{n} accounts", { n: h.comptes }) : "",
          st: pile(i, arr.length, !!emb) + "animation-delay:" + (160 + i * 150) + "ms",
          d0: "animation-delay: " + (560 + i * 150) + "ms",
          d1: "animation-delay: " + (620 + i * 150) + "ms",
          d2: "animation-delay: " + (680 + i * 150) + "ms"
        };
      });
    } else if (A.meilleure) {
      const emb = embed(A.meilleure.video);
      hooks = [{
        isVid: !!emb, isTxt: !emb, embed: emb, cap: $T("Sa meilleure vidéo", "Its top video"),
        title: $T("Meilleure vidéo de {a}, par @{c}", "{a}’s top video, by @{c}", { a: A.nom, c: A.meilleure.compte }),
        txt: $T("Sa meilleure vidéo", "Its top video"), fs: "font-size: 22px; line-height: 1.2;",
        views: vuesLabel(A.meilleure.vues),
        compte: A.meilleure.compte, url: profile(A.meilleure.compte), more: "",
        st: pile(0, 1, !!emb) + "animation-delay:160ms",
        d0: "animation-delay: 560ms", d1: "animation-delay: 620ms", d2: "animation-delay: 680ms"
      }];
    }
    // Ses vrais comptes TikTok (6 au plus) ; une initiale, jamais d'avatar inventé.
    const reseau = (A.reseau || []).filter((r) => r && r.pseudo).slice(0, 6).map((r, i) => ({
      pseudo: r.pseudo, url: profile(r.pseudo), ini: initial(r.pseudo),
      abonnes: NUM(r.abonnes || ""), vues: NUM(r.vuesMed || ""), pays: pays(r.pays),
      d: "animation-delay: " + (120 + i * 70) + "ms"
    }));
    const codeTxt = s.code === "oui" ? $T("en code", "in code") : s.code === "outils" ? $T("avec des outils sans code", "with no-code tools") : $T("sans coder", "without coding");
    const p3 = Math.min(2, P.perAcc);
    const wk = [
      { k: $T("Construire", "Build"), t: $T("Ta version de l’app, {c}", "Your version of the app, {c}", { c: codeTxt }) },
      { k: $T("Chauffer", "Warm up"), t: $T("{c} : regarde et like la niche", "{c}: watch and like videos in the niche", { c: comptesTxt }) },
      { k: $T("Publier", "Post"), t: plural(p3, $T("{n} vidéo par jour et par compte", "{n} video a day per account", { n: p3 }), $T("{n} vidéos par jour et par compte", "{n} videos a day per account", { n: p3 })) },
      { k: $T("Doubler", "Double down"), t: plural(P.perAcc, $T("Ce qui marche, à {n} vidéo par jour", "More of what works: {n} video a day", { n: P.perAcc }), $T("Ce qui marche, à {n} vidéos par jour", "More of what works: {n} videos a day", { n: P.perAcc })) }
    ];
    const weeks = wk.map((w, i) => ({
      n: String(i + 1), k: w.k, t: w.t,
      d0: "animation-delay: " + (200 + i * 330) + "ms",
      d1: "animation-delay: " + (300 + i * 330) + "ms",
      d2: "animation-delay: " + (360 + i * 330) + "ms"
    }));
    const prixOn = !!(A.prix && A.prix.min && A.prix.max);
    const nextA = apps[(ai + 1) % nApps];
    const preview = apps.filter((_, i) => i !== ai).slice(0, 2).map((a) => ({ bg: bg(a.logo), nom: a.nom }));

    return {
      paywall: pw,
      film: film,
      rootRef: this.rootRef,
      pwRef: this.pwRef,
      restart: () => this.go(1),
      back: () => this.back(),
      next: () => this.next(),
      segs: segs,
      q1w: q1w, q2w: q2w, q3w: q3w, q4w: q4w, q5w: q5w, q6w: q6w,
      progNow: String(Math.min(step, 6)),
      backCls: backOn ? "" : "is-hidden",
      backHidden: backOn ? "false" : "true",
      backTab: backOn ? 0 : -1,
      backLabel: step === 9 ? $T("Retour au plan", "Back to my plan") : $T("Question précédente", "Previous question"),
      dotsStyle: "transform: translate3d(" + (-step * 18) + "px, " + (-step * 11) + "px, 0)",
      stageCls: s.leaving ? "is-leaving" : "",
      stageStyle: "transform-origin: 50% " + s.originY + "px",
      isStep1: step === 1, isStep2: step === 2, isStep3: step === 3, isStep4: step === 4, isStep5: step === 5,
      isStep6: step === 6, isStep7: step === 7, isStep8: step === 8, isStep9: step === 9,

      amountTxt: money(s.amount),
      perDayTxt: money(perDay),
      usd: en, eur: !en,
      rollAmount: this.rollNum(armed ? s.amount : 0, 5),
      rollDay: this.rollNum(armed ? perDay : 0, 4),
      amountIdx: idx,
      rangeStyle: "--p: " + (idx / 10),
      onAmount: (e) => this.onAmount(e),
      quick: quick,

      niches: niches,
      nsp: nsp,
      times: times,
      b0: this.opt("budget", "0"), b1: this.opt("budget", "lt100"), b2: this.opt("budget", "100-500"), b3: this.opt("budget", "gt500"),
      c0: this.opt("code", "non"), c1: this.opt("code", "outils"), c2: this.opt("code", "oui"),
      m0: this.opt("market", "FR"), m1: this.opt("market", "US"), m2: this.opt("market", "GB"),
      m3: this.opt("market", "ES"), m4: this.opt("market", "BR"), m5: this.opt("market", "ALL"),

      radarMain: radarMain,
      radarOthers: radarOthers,
      rollA: this.rollNum(s.cp >= 1 ? info.total : RADAR, 3),
      lineACls: s.cp >= 3 ? "is-out" : "",
      lineAHidden: s.cp >= 3 ? "true" : "false",
      showB: s.cp >= 3,
      rollB: this.rollNum(s.cp >= 4 ? nApps : info.total, String(info.total).length),
      foundWord: plural(nApps, $T("app trouvée", "app found"), $T("apps trouvées", "apps found")),
      foundTxt: nApps + " " + plural(nApps, $T("app trouvée", "app found"), $T("apps trouvées", "apps found")),
      burst: s.cp >= 3,
      coreCls: s.cp >= 3 ? "is-burst" : "",
      parts: PARTS,
      barNow: String(s.cp >= 3 ? 100 : s.cp >= 1 ? 50 : 10),

      bigTxt: rangeTxt + " " + unitTxt,
      twoNums: two,
      rollMin: this.rollNum(armed ? P.vmin : 0, String(P.vmin).length),
      rollMax: this.rollNum(armed ? P.vmax : 0, String(P.vmax).length),
      unitTxt: unitTxt,
      pillAccounts: comptesTxt,
      pillTime: P.pill2,
      pillClock: P.cas === "A" || (P.cas === "C" && P.adviseOk),
      pillCrea: P.cas === "C" && !P.adviseOk,
      pillEuro: P.cas === "B",
      verdict: P.verdict,
      verdictOk: P.ok,
      verdictAim: !P.ok,
      calcCls: s.showCalc ? "is-open" : "",
      calcExp: s.showCalc ? "true" : "false",
      toggleCalc: () => this.setState({ showCalc: !this.state.showCalc }),
      calcLines: calcLines,
      rvApps: seen.apps ? "is-in" : "",
      appsTitle: $T("Tes {n} apps à copier", "Your {n} apps to copy", { n: nApps }),
      feat: feat,
      featStyle: "grid-row: 1 / span " + Math.max(1, nApps - 1) + "; animation-delay: 80ms, 1.6s",
      rollBest: this.rollStr(feat.best, !seen.apps),
      openFeat: () => this.go(9, { app: 0 }),
      openVid: () => this.openVid(),
      best: best,
      others: others,
      openPaywall: () => this.openPaywall(),
      bandD: "animation-delay: " + (260 + nApps * 90) + "ms",
      moreTxt: "+ " + fmtInt(restApps) + " " + plural(restApps, $T("autre app", "other app"), $T("autres apps", "other apps")),
      moreIn: info.label ? $T("dans {n}", "in {n}", { n: trd(info.label) }) : $T("dans le Radar", "on the Radar"),

      s9Key: "s9-" + ai,
      app: {
        bg: bg(A.logo), nom: A.nom, logoAlt: $T("Logo de {a}", "{a} logo", { a: A.nom }),
        sub: A.quoi + (A.note && A.note.note ? "  ·  " + $T("{n} sur l’App Store", "{n} on the App Store", { n: NUM(A.note.note) }) : "")
      },
      hooksOn: hooks.length > 0,
      hooks: hooks,
      rvHooks: seen.hooks ? "is-in" : "",
      acctsOn: reseau.length > 0,
      reseau: reseau,
      planTxt: $T("Ouvre {c} comme eux", "Start {c} like theirs", { c: comptesTxt }) + " · " + (P.comptes > 1
        ? plural(P.perAcc, $T("{n} vidéo par jour chacun", "{n} video a day each", { n: P.perAcc }), $T("{n} vidéos par jour chacun", "{n} videos a day each", { n: P.perAcc }))
        : plural(P.perAcc, $T("{n} vidéo par jour", "{n} video a day", { n: P.perAcc }), $T("{n} vidéos par jour", "{n} videos a day", { n: P.perAcc }))),
      planD: "animation-delay: " + (200 + reseau.length * 70) + "ms",
      runA: $T("{a} en fait", "{a} runs", { a: A.nom }),
      runN: fmtInt(A.comptes),
      rvAccts: seen.accts ? "is-in" : "",
      weeks: weeks,
      rvWeeks: seen.weeks ? "is-in" : "",
      prixOn: prixOn,
      prixTxt: prixOn ? (en ? $T("${a} à ${b}, achats intégrés sur l’App Store", "${a}–${b} in-app purchases on the App Store", { a: A.prix.min, b: A.prix.max }) : A.prix.min + " à " + A.prix.max + " €, achats intégrés sur l’App Store") : "",
      rollPmin: this.rollStr(prixOn ? A.prix.min : "", !seen.prix),
      rollPmax: this.rollStr(prixOn ? A.prix.max : "", !seen.prix),
      rvPrix: seen.prix ? "is-in" : "",
      rvEnd: seen.end ? "is-in" : "",
      lockTxt: $T("La stratégie de {n} autres apps", "The strategy behind {n} other apps", { n: fmtInt(Math.max(0, info.total - 1)) }),
      preview: preview,
      nextBg: bg(nextA.logo),
      nextApp: () => this.go(9, { app: (ai + 1) % nApps }),
      toPlan: () => this.go(8),

      pwOpen: s.paywallOpen,
      pwCls: s.pwClosing ? "is-closing" : "",
      closePaywall: () => this.closePaywall(),

      vidOpen: s.vidOpen && feat.bestVid,
      vidCls: s.vidClosing ? "is-closing" : "",
      vidRef: this.vidRef,
      closeVid: () => this.closeVid()
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": "sw kp-root", "data-theme": "light", "ref": $v.rootRef, "style": "position: relative; width: 100%; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; background: #F6F7F9; color: #0E0F12; font-family: var(--font-body);" },
        $h("div", { "class": "kp-bg", "aria-hidden": "true" },
          $h("span", { "class": "kp-blob kp-b1" }),
          $h("span", { "class": "kp-blob kp-b2" }),
          $h("span", { "class": "kp-blob kp-b3" }),
          $h("span", { "class": "kp-dots", "style": $v.dotsStyle })
        ),
        $h("header", { "style": "position: relative; z-index: 3; flex-shrink: 0; height: clamp(56px, 8vh, 72px); padding: 0 48px; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between;" },
          $h("a", { "class": "sw-logo kp-home", "href": $p("/"), "aria-label": $T("kopycat, accueil", "Kopycat home") },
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
          $h("button", { "type": "button", "class": `kp-back ${$t($v.backCls)}`, "aria-label": $v.backLabel, "aria-hidden": $v.backHidden, "tabindex": $v.backTab, "onClick": $v.back },
            $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
              $h("path", { "d": "M19 12H5M11 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
            )
          )
        ),
        $h("div", { "role": "progressbar", "aria-label": $T("Progression", "Progress"), "aria-valuemin": "1", "aria-valuemax": "6", "aria-valuenow": $v.progNow, "style": "position: relative; z-index: 3; flex-shrink: 0; display: flex; justify-content: center; gap: 6px; padding-top: 8px;" },
          ($l($v.segs)).map((g) => [
            $h("span", { "class": `kp-seg ${$t(g?.cls)}` },
              $h("i", null)
            )
          ])
        ),
        $h("div", { "class": `kp-stage ${$t($v.stageCls)}`, "style": $v.stageStyle },
          ($v.isStep1) ? [
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: clamp(12px, 3.6vh, 56px) 48px clamp(18px, 5.2vh, 72px); box-sizing: border-box; display: flex; flex-direction: column; align-items: center;" },
              $h("h1", { "id": "q1", "style": "margin: 0; max-width: 1040px; text-align: center; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.04; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; text-wrap: balance;" },
                ($l($v.q1w)).map((w) => [
                  $t(w?.sp),
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": w?.st },
                      $t(w?.w)
                    )
                  )
                ])
              ),
              $h("div", { "style": "flex: 1 0 auto; width: 100%; max-width: 1040px; padding: clamp(10px, 3.2vh, 32px) 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;" },
                $h("div", { "style": "position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center;" },
                  $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 46%; width: 720px; height: 720px;" }),
                  $h("p", { "class": "kp-in", "aria-live": "polite", "style": "--trk: 0em; margin: 0; display: flex; align-items: flex-start; height: 1em; font-family: var(--font-display); font-size: min(220px, 19vw, 24vh); line-height: 1; font-weight: 800; letter-spacing: -0.06em; color: #0E0F12; white-space: nowrap; animation-delay: 110ms;" },
                    $h("span", { "class": "visually-hidden" },
                      $T("{0} par mois", "{0} a month", [$t($v.amountTxt)])
                    ),
                    ($v.usd) ? [
                      $h("span", { "aria-hidden": "true", "class": "kp-gtext", "style": "display: block; height: 1em; line-height: 1; margin: 0 -0.12em 0 0.07em; letter-spacing: 0;" },
                        "$"
                      )
                    ] : null,
                    $h("span", { "class": "kp-roll", "aria-hidden": "true" },
                      ($l($v.rollAmount)).map((c) => [
                        (c?.dig) ? [
                          $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                            $h("span", { "class": "kp-strip", "style": c?.st },
                              $h("span", null,
                                "0"
                              ),
                              $h("span", null,
                                "1"
                              ),
                              $h("span", null,
                                "2"
                              ),
                              $h("span", null,
                                "3"
                              ),
                              $h("span", null,
                                "4"
                              ),
                              $h("span", null,
                                "5"
                              ),
                              $h("span", null,
                                "6"
                              ),
                              $h("span", null,
                                "7"
                              ),
                              $h("span", null,
                                "8"
                              ),
                              $h("span", null,
                                "9"
                              )
                            )
                          )
                        ] : null,
                        (c?.chr) ? [
                          $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                            $t(c?.ch)
                          )
                        ] : null
                      ])
                    ),
                    ($v.eur) ? [
                      $h("span", { "aria-hidden": "true", "class": "kp-gtext", "style": "display: block; height: 1em; line-height: 1; margin: 0 -0.12em 0 0.07em; letter-spacing: 0;" },
                        "€"
                      )
                    ] : null
                  ),
                  $h("p", { "class": "kp-in", "style": "margin: clamp(8px, 1.8vh, 16px) 0 0; display: inline-flex; align-items: center; height: 40px; padding: 0 18px; border-radius: 999px; background: #FFFFFF; box-shadow: var(--kp-rest); font-size: 16px; line-height: 1; color: #4A4F57; white-space: nowrap; animation-delay: 165ms;" },
                    $h("b", { "style": "margin-right: 6px; font-weight: 600; color: #0E0F12;" },
                      $h("span", { "class": "visually-hidden" },
                        $t($v.perDayTxt)
                      ),
                      ($v.usd) ? [
                        $h("span", { "aria-hidden": "true" },
                          "$"
                        )
                      ] : null,
                      $h("span", { "class": "kp-roll kp-inl", "aria-hidden": "true" },
                        ($l($v.rollDay)).map((c) => [
                          (c?.dig) ? [
                            $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                              $h("span", { "class": "kp-strip", "style": c?.st },
                                $h("span", null,
                                  "0"
                                ),
                                $h("span", null,
                                  "1"
                                ),
                                $h("span", null,
                                  "2"
                                ),
                                $h("span", null,
                                  "3"
                                ),
                                $h("span", null,
                                  "4"
                                ),
                                $h("span", null,
                                  "5"
                                ),
                                $h("span", null,
                                  "6"
                                ),
                                $h("span", null,
                                  "7"
                                ),
                                $h("span", null,
                                  "8"
                                ),
                                $h("span", null,
                                  "9"
                                )
                              )
                            )
                          ] : null,
                          (c?.chr) ? [
                            $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                              $t(c?.ch)
                            )
                          ] : null
                        ])
                      ),
                      ($v.eur) ? [
                        " €"
                      ] : null
                    ),
                    $T("par jour", "a day")
                  )
                ),
                $h("div", { "class": "kp-in", "style": "margin-top: clamp(14px, 4.4vh, 48px); width: 100%; max-width: 640px; animation-delay: 220ms;" },
                  $h("label", { "for": "kp-montant", "class": "visually-hidden" },
                    $T("Ton objectif par mois, de 500 € à 30 000 €", "Your monthly goal, from $500 to $30,000")
                  ),
                  $h("input", { "id": "kp-montant", "class": "kp-range", "type": "range", "min": "0", "max": "10", "step": "1", "value": $v.amountIdx, "aria-valuetext": $T("{0} par mois", "{0} a month", [$t($v.amountTxt)]), "onInput": $v.onAmount, "onChange": $v.onAmount, "style": $v.rangeStyle })
                ),
                $h("div", { "role": "radiogroup", "aria-label": $T("Montants rapides", "Quick amounts"), "style": "margin-top: clamp(10px, 3vh, 32px); display: flex; justify-content: center; gap: 12px;" },
                  ($l($v.quick)).map((q) => [
                    $h("button", { "type": "button", "role": "radio", "aria-checked": q?.checked, "class": `kp-opt kp-pill kp-in-lite ${$t(q?.cls)}`, "onClick": q?.pick, "style": q?.d },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        (q?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": q?.rKey, "style": q?.rSt })
                        ] : null
                      ),
                      $h("span", { "class": "kp-ptick", "aria-hidden": "true" },
                        $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $t(q?.label)
                    )
                  ])
                )
              ),
              $h("div", { "class": "kp-in", "style": "flex-shrink: 0; animation-delay: 440ms;" },
                $h("span", { "class": "kp-ctaw" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.next },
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
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: clamp(12px, 3.6vh, 56px) 48px clamp(18px, 5.2vh, 72px); box-sizing: border-box; display: flex; flex-direction: column; align-items: center;" },
              $h("h1", { "id": "q2", "style": "margin: 0; max-width: 1040px; text-align: center; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.04; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; text-wrap: balance;" },
                ($l($v.q2w)).map((w) => [
                  $t(w?.sp),
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": w?.st },
                      $t(w?.w)
                    )
                  )
                ])
              ),
              $h("div", { "style": "flex: 1 0 auto; width: 100%; max-width: 1040px; padding: clamp(10px, 3.2vh, 32px) 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;" },
                $h("div", { "style": "position: relative; isolation: isolate; width: 100%;" },
                  $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 50%; width: 760px; height: 760px;" }),
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q2", "style": "display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: clamp(10px, 1.8vh, 16px);" },
                    ($l($v.niches)).map((n) => [
                      $h("button", { "type": "button", "role": "radio", "aria-checked": n?.checked, "class": `kp-opt kp-in-lite ${$t(n?.cls)}`, "onClick": n?.pick, "style": `height: clamp(92px, 15.2vh, 128px); padding: clamp(10px, 2vh, 20px) 12px clamp(10px, 2vh, 20px) clamp(14px, 2vh, 20px); box-sizing: border-box; border-radius: 22px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; ${$t(n?.d)}` },
                        $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                          (n?.rOn) ? [
                            $h("span", { "class": "kp-ripple", "key": n?.rKey, "style": n?.rSt })
                          ] : null
                        ),
                        $h("span", { "aria-hidden": "true", "style": "display: flex;" },
                          ($l(n?.logos)).map((lg) => [
                            $h("span", { "class": "kp-logo kp-img", "style": lg?.st })
                          ])
                        ),
                        $h("span", { "style": "font-size: clamp(14px, 2.3vh, 16px); line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; color: #0E0F12;" },
                          $t(n?.nom)
                        ),
                        $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 16px; right: 16px; width: 22px; height: 22px;" },
                          $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ])
                  )
                ),
                $h("button", { "type": "button", "role": "radio", "aria-checked": $v.nsp?.checked, "class": `kp-link kp-in ${$t($v.nsp?.cls)}`, "onClick": $v.nsp?.pick, "style": "margin-top: clamp(4px, 1.2vh, 16px); min-height: clamp(40px, 6.6vh, 56px); animation-delay: 700ms;" },
                  ($v.nsp?.on) ? [
                    $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "width: 22px; height: 22px;" },
                      $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  ] : null,
                  $T("Je ne sais pas encore", "I don’t know yet")
                )
              ),
              $h("div", { "class": "kp-in", "style": "flex-shrink: 0; animation-delay: 760ms;" },
                $h("span", { "class": "kp-ctaw" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.next },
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
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: clamp(12px, 3.6vh, 56px) 48px clamp(18px, 5.2vh, 72px); box-sizing: border-box; display: flex; flex-direction: column; align-items: center;" },
              $h("h1", { "id": "q3", "style": "margin: 0; max-width: 1040px; text-align: center; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.04; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; text-wrap: balance;" },
                ($l($v.q3w)).map((w) => [
                  $t(w?.sp),
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": w?.st },
                      $t(w?.w)
                    )
                  )
                ])
              ),
              $h("div", { "style": "flex: 1 0 auto; width: 100%; max-width: 1040px; padding: clamp(10px, 3.2vh, 32px) 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;" },
                $h("div", { "style": "position: relative; isolation: isolate; width: 100%;" },
                  $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 50%; width: 720px; height: 720px;" }),
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q3", "style": "display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(10px, 1.8vh, 16px);" },
                    ($l($v.times)).map((t) => [
                      $h("button", { "type": "button", "role": "radio", "aria-checked": t?.checked, "class": `kp-opt kp-in-lite ${$t(t?.cls)}`, "onClick": t?.pick, "style": `height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 24px clamp(16px, 2.8vh, 22px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; align-items: flex-start; text-align: left; ${$t(t?.d)}` },
                        $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                          (t?.rOn) ? [
                            $h("span", { "class": "kp-ripple", "key": t?.rKey, "style": t?.rSt })
                          ] : null
                        ),
                        $h("span", { "style": "font-family: var(--font-display); font-size: clamp(34px, 6vh, 44px); line-height: 1; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; white-space: nowrap;" },
                          $t(t?.l)
                        ),
                        $h("span", { "aria-hidden": "true", "style": "margin-top: auto; display: flex; gap: 4px;" },
                          ($l(t?.vigs)).map((v) => [
                            $h("span", { "class": "kp-v" },
                              $h("i", { "style": v?.st })
                            )
                          ])
                        ),
                        $h("span", { "class": "kp-tlab", "style": "margin-top: clamp(8px, 2vh, 16px); height: 20px; font-size: 16px; line-height: 20px; font-weight: 600; color: #0A63C9; white-space: nowrap;" },
                          $t(t?.txt)
                        ),
                        $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                          $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ])
                  )
                )
              ),
              $h("div", { "class": "kp-in", "style": "flex-shrink: 0; animation-delay: 330ms;" },
                $h("span", { "class": "kp-ctaw" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.next },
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
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: clamp(12px, 3.6vh, 56px) 48px clamp(18px, 5.2vh, 72px); box-sizing: border-box; display: flex; flex-direction: column; align-items: center;" },
              $h("h1", { "id": "q4", "style": "margin: 0; max-width: 1040px; text-align: center; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.04; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; text-wrap: balance;" },
                ($l($v.q4w)).map((w) => [
                  $t(w?.sp),
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": w?.st },
                      $t(w?.w)
                    )
                  )
                ])
              ),
              $h("div", { "style": "flex: 1 0 auto; width: 100%; max-width: 1040px; padding: clamp(10px, 3.2vh, 32px) 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;" },
                $h("div", { "style": "position: relative; isolation: isolate; width: 100%;" },
                  $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 50%; width: 720px; height: 720px;" }),
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q4", "style": "display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(10px, 1.8vh, 16px);" },
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.b0?.checked, "class": `kp-opt kp-in-lite ${$t($v.b0?.cls)}`, "onClick": $v.b0?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 24px clamp(16px, 3.2vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; text-align: left; animation-delay: 80ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.b0?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.b0?.rKey, "style": $v.b0?.rSt })
                        ] : null
                      ),
                      $h("svg", { "class": "kp-coinsvg", "width": "128", "height": "128", "viewBox": "0 0 56 56", "aria-hidden": "true", "style": "display: block; overflow: visible;" },
                        $h("g", { "class": "kp-coins", "fill": "#FFFFFF", "stroke-width": "0.8", "stroke-linecap": "round", "stroke-linejoin": "round" },
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 40ms;" },
                            $h("path", { "d": "M10 41V48A18 5.5 0 0 0 46 48V41" }),
                            $h("ellipse", { "cx": "28", "cy": "41", "rx": "18", "ry": "5.5" }),
                            $h("ellipse", { "cx": "28", "cy": "41", "rx": "11", "ry": "3.2", "stroke-opacity": "0.45" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; white-space: nowrap;" },
                        $T("0 €", "$0")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.b1?.checked, "class": `kp-opt kp-in-lite ${$t($v.b1?.cls)}`, "onClick": $v.b1?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 24px clamp(16px, 3.2vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; text-align: left; animation-delay: 135ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.b1?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.b1?.rKey, "style": $v.b1?.rSt })
                        ] : null
                      ),
                      $h("svg", { "class": "kp-coinsvg", "width": "128", "height": "128", "viewBox": "0 0 56 56", "aria-hidden": "true", "style": "display: block; overflow: visible;" },
                        $h("g", { "class": "kp-coins", "fill": "#FFFFFF", "stroke-width": "0.8", "stroke-linecap": "round", "stroke-linejoin": "round" },
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 40ms;" },
                            $h("path", { "d": "M10 41V48A18 5.5 0 0 0 46 48V41" }),
                            $h("ellipse", { "cx": "28", "cy": "41", "rx": "18", "ry": "5.5" })
                          ),
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 130ms;" },
                            $h("path", { "d": "M10 34V41A18 5.5 0 0 0 46 41V34" }),
                            $h("ellipse", { "cx": "28", "cy": "34", "rx": "18", "ry": "5.5" }),
                            $h("ellipse", { "cx": "28", "cy": "34", "rx": "11", "ry": "3.2", "stroke-opacity": "0.45" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; white-space: nowrap;" },
                        $T("Moins de 100 €", "Under $100")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.b2?.checked, "class": `kp-opt kp-in-lite ${$t($v.b2?.cls)}`, "onClick": $v.b2?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 24px clamp(16px, 3.2vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; text-align: left; animation-delay: 190ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.b2?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.b2?.rKey, "style": $v.b2?.rSt })
                        ] : null
                      ),
                      $h("svg", { "class": "kp-coinsvg", "width": "128", "height": "128", "viewBox": "0 0 56 56", "aria-hidden": "true", "style": "display: block; overflow: visible;" },
                        $h("g", { "class": "kp-coins", "fill": "#FFFFFF", "stroke-width": "0.8", "stroke-linecap": "round", "stroke-linejoin": "round" },
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 40ms;" },
                            $h("path", { "d": "M10 41V48A18 5.5 0 0 0 46 48V41" }),
                            $h("ellipse", { "cx": "28", "cy": "41", "rx": "18", "ry": "5.5" })
                          ),
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 130ms;" },
                            $h("path", { "d": "M10 34V41A18 5.5 0 0 0 46 41V34" }),
                            $h("ellipse", { "cx": "28", "cy": "34", "rx": "18", "ry": "5.5" })
                          ),
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 220ms;" },
                            $h("path", { "d": "M10 27V34A18 5.5 0 0 0 46 34V27" }),
                            $h("ellipse", { "cx": "28", "cy": "27", "rx": "18", "ry": "5.5" }),
                            $h("ellipse", { "cx": "28", "cy": "27", "rx": "11", "ry": "3.2", "stroke-opacity": "0.45" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; white-space: nowrap;" },
                        $T("100 à 500 €", "$100–$500")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.b3?.checked, "class": `kp-opt kp-in-lite ${$t($v.b3?.cls)}`, "onClick": $v.b3?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 24px clamp(16px, 3.2vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; text-align: left; animation-delay: 245ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.b3?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.b3?.rKey, "style": $v.b3?.rSt })
                        ] : null
                      ),
                      $h("svg", { "class": "kp-coinsvg", "width": "128", "height": "128", "viewBox": "0 0 56 56", "aria-hidden": "true", "style": "display: block; overflow: visible;" },
                        $h("g", { "class": "kp-coins", "fill": "#FFFFFF", "stroke-width": "0.8", "stroke-linecap": "round", "stroke-linejoin": "round" },
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 40ms;" },
                            $h("path", { "d": "M10 41V48A18 5.5 0 0 0 46 48V41" }),
                            $h("ellipse", { "cx": "28", "cy": "41", "rx": "18", "ry": "5.5" })
                          ),
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 130ms;" },
                            $h("path", { "d": "M10 34V41A18 5.5 0 0 0 46 41V34" }),
                            $h("ellipse", { "cx": "28", "cy": "34", "rx": "18", "ry": "5.5" })
                          ),
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 220ms;" },
                            $h("path", { "d": "M10 27V34A18 5.5 0 0 0 46 34V27" }),
                            $h("ellipse", { "cx": "28", "cy": "27", "rx": "18", "ry": "5.5" })
                          ),
                          $h("g", { "class": "kp-coin", "style": "animation-delay: 310ms;" },
                            $h("path", { "d": "M10 20V27A18 5.5 0 0 0 46 27V20" }),
                            $h("ellipse", { "cx": "28", "cy": "20", "rx": "18", "ry": "5.5" }),
                            $h("ellipse", { "cx": "28", "cy": "20", "rx": "11", "ry": "3.2", "stroke-opacity": "0.45" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; white-space: nowrap;" },
                        $T("Plus de 500 €", "Over $500")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ),
              $h("div", { "class": "kp-in", "style": "flex-shrink: 0; animation-delay: 330ms;" },
                $h("span", { "class": "kp-ctaw" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.next },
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
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: clamp(12px, 3.6vh, 56px) 48px clamp(18px, 5.2vh, 72px); box-sizing: border-box; display: flex; flex-direction: column; align-items: center;" },
              $h("h1", { "id": "q5", "style": "margin: 0; max-width: 1040px; text-align: center; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.04; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; text-wrap: balance;" },
                ($l($v.q5w)).map((w) => [
                  $t(w?.sp),
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": w?.st },
                      $t(w?.w)
                    )
                  )
                ])
              ),
              $h("div", { "style": "flex: 1 0 auto; width: 100%; max-width: 1040px; padding: clamp(10px, 3.2vh, 32px) 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;" },
                $h("div", { "style": "position: relative; isolation: isolate; width: 100%;" },
                  $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 50%; width: 720px; height: 720px;" }),
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q5", "style": "display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(10px, 1.8vh, 16px);" },
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.c0?.checked, "class": `kp-opt kp-in-lite ${$t($v.c0?.cls)}`, "onClick": $v.c0?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 28px clamp(16px, 3.4vh, 28px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 80ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.c0?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.c0?.rKey, "style": $v.c0?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-plate", "style": "width: clamp(64px, 12vh, 88px); height: clamp(64px, 12vh, 88px); border-radius: 24px; display: grid; place-items: center;" },
                        $h("svg", { "width": "48", "height": "48", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("g", { "class": "kp-draw", "fill": "none", "stroke-width": "1.2", "stroke-linecap": "round", "stroke-linejoin": "round", "style": "--dd: 250ms;" },
                            $h("path", { "pathLength": "1", "d": "M5.4 3.6a4.2 4.2 0 0 1 6 0" }),
                            $h("g", { "transform": "translate(1.2 2.6) scale(0.9)", "stroke-width": "1.33" },
                              $h("path", { "pathLength": "1", "d": "M22 14a8 8 0 0 1-8 8" }),
                              $h("path", { "pathLength": "1", "d": "M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" }),
                              $h("path", { "pathLength": "1", "d": "M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" }),
                              $h("path", { "pathLength": "1", "d": "M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" }),
                              $h("path", { "pathLength": "1", "d": "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" })
                            )
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: clamp(22px, 3.8vh, 26px); line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; text-wrap: balance;" },
                        $T("Pas du tout", "Not at all")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.c1?.checked, "class": `kp-opt kp-in-lite ${$t($v.c1?.cls)}`, "onClick": $v.c1?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 28px clamp(16px, 3.4vh, 28px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 135ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.c1?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.c1?.rKey, "style": $v.c1?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-plate", "style": "width: clamp(64px, 12vh, 88px); height: clamp(64px, 12vh, 88px); border-radius: 24px; display: grid; place-items: center;" },
                        $h("svg", { "width": "48", "height": "48", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("g", { "class": "kp-draw", "fill": "none", "stroke-width": "1.2", "stroke-linecap": "round", "stroke-linejoin": "round", "style": "--dd: 330ms;" },
                            $h("rect", { "pathLength": "1", "x": "14", "y": "3", "width": "7", "height": "7", "rx": "1" }),
                            $h("path", { "pathLength": "1", "d": "M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: clamp(22px, 3.8vh, 26px); line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; text-wrap: balance;" },
                        $T("Avec des outils sans code", "With no-code tools")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.c2?.checked, "class": `kp-opt kp-in-lite ${$t($v.c2?.cls)}`, "onClick": $v.c2?.pick, "style": "height: clamp(176px, 32vh, 240px); padding: clamp(16px, 3vh, 24px) 28px clamp(16px, 3.4vh, 28px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 190ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.c2?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.c2?.rKey, "style": $v.c2?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-plate", "style": "width: clamp(64px, 12vh, 88px); height: clamp(64px, 12vh, 88px); border-radius: 24px; display: grid; place-items: center;" },
                        $h("svg", { "width": "48", "height": "48", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("g", { "class": "kp-draw", "fill": "none", "stroke-width": "1.2", "stroke-linecap": "round", "stroke-linejoin": "round", "style": "--dd: 410ms;" },
                            $h("path", { "pathLength": "1", "d": "M18 16l4-4-4-4" }),
                            $h("path", { "pathLength": "1", "d": "M6 8l-4 4 4 4" }),
                            $h("path", { "pathLength": "1", "d": "M14.5 4l-5 16" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: clamp(22px, 3.8vh, 26px); line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12; text-wrap: balance;" },
                        $T("Oui, je code", "Yes, I code")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ),
              $h("div", { "class": "kp-in", "style": "flex-shrink: 0; animation-delay: 300ms;" },
                $h("span", { "class": "kp-ctaw" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.next },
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
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: clamp(12px, 3.6vh, 56px) 48px clamp(18px, 5.2vh, 72px); box-sizing: border-box; display: flex; flex-direction: column; align-items: center;" },
              $h("h1", { "id": "q6", "style": "margin: 0; max-width: 1040px; text-align: center; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.04; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; text-wrap: balance;" },
                ($l($v.q6w)).map((w) => [
                  $t(w?.sp),
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": w?.st },
                      $t(w?.w)
                    )
                  )
                ])
              ),
              $h("div", { "style": "flex: 1 0 auto; width: 100%; max-width: 1040px; padding: clamp(10px, 3.2vh, 32px) 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;" },
                $h("div", { "style": "position: relative; isolation: isolate; width: 100%;" },
                  $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 50%; width: 720px; height: 720px;" }),
                  $h("div", { "role": "radiogroup", "aria-labelledby": "q6", "style": "display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(10px, 1.8vh, 16px);" },
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.m0?.checked, "class": `kp-opt kp-in-lite ${$t($v.m0?.cls)}`, "onClick": $v.m0?.pick, "style": "height: clamp(104px, 19vh, 144px); padding: clamp(14px, 2.8vh, 24px) 28px clamp(14px, 3vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 80ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.m0?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.m0?.rKey, "style": $v.m0?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-flag", "style": "animation-delay: 260ms;" },
                        $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                          $h("rect", { "width": "40", "height": "40", "fill": "#FFFFFF" }),
                          $h("rect", { "width": "13.4", "height": "40", "fill": "#0055A4" }),
                          $h("rect", { "x": "26.6", "width": "13.4", "height": "40", "fill": "#EF4135" })
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $T("France", "France")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.m1?.checked, "class": `kp-opt kp-in-lite ${$t($v.m1?.cls)}`, "onClick": $v.m1?.pick, "style": "height: clamp(104px, 19vh, 144px); padding: clamp(14px, 2.8vh, 24px) 28px clamp(14px, 3vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 135ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.m1?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.m1?.rKey, "style": $v.m1?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-flag", "style": "animation-delay: 340ms;" },
                        $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                          $h("rect", { "width": "40", "height": "40", "fill": "#FFFFFF" }),
                          $h("rect", { "y": "0", "width": "40", "height": "5.72", "fill": "#B22234" }),
                          $h("rect", { "y": "11.43", "width": "40", "height": "5.72", "fill": "#B22234" }),
                          $h("rect", { "y": "22.86", "width": "40", "height": "5.72", "fill": "#B22234" }),
                          $h("rect", { "y": "34.29", "width": "40", "height": "5.72", "fill": "#B22234" }),
                          $h("rect", { "width": "21", "height": "22.86", "fill": "#3C3B6E" })
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $T("États-Unis", "United States")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.m2?.checked, "class": `kp-opt kp-in-lite ${$t($v.m2?.cls)}`, "onClick": $v.m2?.pick, "style": "height: clamp(104px, 19vh, 144px); padding: clamp(14px, 2.8vh, 24px) 28px clamp(14px, 3vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 190ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.m2?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.m2?.rKey, "style": $v.m2?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-flag", "style": "animation-delay: 420ms;" },
                        $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                          $h("rect", { "width": "40", "height": "40", "fill": "#012169" }),
                          $h("path", { "d": "M0 0L40 40M40 0L0 40", "stroke": "#FFFFFF", "stroke-width": "8" }),
                          $h("path", { "d": "M0 0L40 40M40 0L0 40", "stroke": "#C8102E", "stroke-width": "2.6" }),
                          $h("path", { "d": "M20 0V40M0 20H40", "stroke": "#FFFFFF", "stroke-width": "11" }),
                          $h("path", { "d": "M20 0V40M0 20H40", "stroke": "#C8102E", "stroke-width": "6" })
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $T("Royaume-Uni", "United Kingdom")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.m3?.checked, "class": `kp-opt kp-in-lite ${$t($v.m3?.cls)}`, "onClick": $v.m3?.pick, "style": "height: clamp(104px, 19vh, 144px); padding: clamp(14px, 2.8vh, 24px) 28px clamp(14px, 3vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 245ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.m3?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.m3?.rKey, "style": $v.m3?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-flag", "style": "animation-delay: 500ms;" },
                        $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                          $h("rect", { "width": "40", "height": "40", "fill": "#F1BF00" }),
                          $h("rect", { "width": "40", "height": "10", "fill": "#AA151B" }),
                          $h("rect", { "y": "30", "width": "40", "height": "10", "fill": "#AA151B" })
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $T("Espagne", "Spain")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.m4?.checked, "class": `kp-opt kp-in-lite ${$t($v.m4?.cls)}`, "onClick": $v.m4?.pick, "style": "height: clamp(104px, 19vh, 144px); padding: clamp(14px, 2.8vh, 24px) 28px clamp(14px, 3vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 300ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.m4?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.m4?.rKey, "style": $v.m4?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-flag", "style": "animation-delay: 580ms;" },
                        $h("svg", { "viewBox": "0 0 40 40", "aria-hidden": "true" },
                          $h("rect", { "width": "40", "height": "40", "fill": "#009C3B" }),
                          $h("path", { "d": "M20 6L36 20L20 34L4 20Z", "fill": "#FFDF00" }),
                          $h("circle", { "cx": "20", "cy": "20", "r": "7.5", "fill": "#002776" })
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $T("Brésil", "Brazil")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ),
                    $h("button", { "type": "button", "role": "radio", "aria-checked": $v.m5?.checked, "class": `kp-opt kp-in-lite ${$t($v.m5?.cls)}`, "onClick": $v.m5?.pick, "style": "height: clamp(104px, 19vh, 144px); padding: clamp(14px, 2.8vh, 24px) 28px clamp(14px, 3vh, 26px); box-sizing: border-box; border-radius: 24px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: left; animation-delay: 355ms;" },
                      $h("span", { "class": "kp-fx", "aria-hidden": "true" },
                        ($v.m5?.rOn) ? [
                          $h("span", { "class": "kp-ripple", "key": $v.m5?.rKey, "style": $v.m5?.rSt })
                        ] : null
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-flag", "style": "background: #EAF2FF; display: grid; place-items: center; animation-delay: 660ms;" },
                        $h("svg", { "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "width: 26px; height: 26px;" },
                          $h("g", { "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" },
                            $h("circle", { "cx": "12", "cy": "12", "r": "9.5" }),
                            $h("path", { "d": "M12 2.5a13.5 13.5 0 0 0 0 19a13.5 13.5 0 0 0 0-19" }),
                            $h("path", { "d": "M2.5 12h19" })
                          )
                        )
                      ),
                      $h("span", { "style": "font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $T("Partout", "Everywhere")
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-tick", "style": "top: 20px; right: 20px; width: 24px; height: 24px;" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    )
                  )
                )
              ),
              $h("div", { "class": "kp-in", "style": "flex-shrink: 0; animation-delay: 420ms;" },
                $h("span", { "class": "kp-ctaw" },
                  $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.next },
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
            $h("main", { "style": "position: relative; flex: 1 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: clamp(12px, 3vh, 40px) 48px clamp(16px, 4vh, 56px); box-sizing: border-box;" },
              $h("div", { "aria-hidden": "true", "class": "kp-in", "style": "position: relative; width: clamp(240px, 50vh, 520px); height: clamp(240px, 50vh, 520px); flex-shrink: 0;" },
                $h("span", { "class": "kp-halo", "style": "top: 50%; width: 780px; height: 780px;" }),
                $h("div", { "style": "position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FBFCFE 62%, #F2F6FD 100%); box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 30px 80px rgba(16,24,40,0.10), inset 0 0 0 1px #E6E6EA;" },
                  $h("span", { "class": "kp-radar-sweep", "style": "position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 0deg, rgba(11,111,224,0) 0deg, rgba(11,111,224,0) 250deg, rgba(11,111,224,0.07) 310deg, rgba(11,111,224,0.22) 356deg, rgba(11,111,224,0.85) 359.4deg, rgba(11,111,224,0) 360deg);" }),
                  $h("span", { "style": "position: absolute; left: 12.5%; top: 12.5%; width: 75%; height: 75%; box-sizing: border-box; border-radius: 50%; border: 1px solid #E3E7EE;" }),
                  $h("span", { "style": "position: absolute; left: 25%; top: 25%; width: 50%; height: 50%; box-sizing: border-box; border-radius: 50%; border: 1px solid #E3E7EE;" }),
                  $h("span", { "style": "position: absolute; left: 37.5%; top: 37.5%; width: 25%; height: 25%; box-sizing: border-box; border-radius: 50%; border: 1px solid #E3E7EE;" }),
                  $h("span", { "style": "position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: #EEF0F4;" }),
                  $h("span", { "style": "position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: #EEF0F4;" }),
                  $h("span", { "style": "position: absolute; left: 20%; top: 45%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 55%; top: 12%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 78%; top: 66%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 48%; top: 72%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 30%; top: 18%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 84%; top: 80%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 60%; top: 92%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 10%; top: 62%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 72%; top: 42%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" }),
                  $h("span", { "style": "position: absolute; left: 38%; top: 60%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #C9CFD8;" })
                ),
                ($v.burst) ? [
                  $h("span", { "class": "kp-flash" })
                ] : null,
                ($l($v.radarOthers)).map((o) => [
                  $h("span", { "class": "kp-blip", "style": `width: 32px; height: 32px; margin: -16px 0 0 -16px; ${$t(o?.st)}` },
                    $h("span", { "class": "kp-img", "style": `width: 32px; height: 32px; border-radius: 9px; opacity: 0.42; ${$t(o?.bg)}` })
                  )
                ]),
                ($l($v.radarMain)).map((o) => [
                  $h("span", { "class": "kp-blip", "style": `width: 56px; height: 56px; margin: -28px 0 0 -28px; ${$t(o?.st)}` },
                    $h("span", { "class": "kp-ping", "style": o?.pst }),
                    $h("span", { "class": "kp-img", "style": `position: relative; width: 56px; height: 56px; border-radius: 15px; box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #0B6FE0, 0 12px 28px rgba(11,111,224,0.28); ${$t(o?.bg)}` })
                  )
                ]),
                $h("span", { "class": `kp-core ${$t($v.coreCls)}`, "style": "position: absolute; left: 50%; top: 50%; width: 72px; height: 72px; margin: -36px 0 0 -36px; border-radius: 50%; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); box-shadow: 0 0 0 10px rgba(11,111,224,0.08), 0 16px 40px rgba(11,111,224,0.35), inset 0 1px 0 rgba(255,255,255,0.45); display: grid; place-items: center;" },
                  $h("svg", { "width": "32", "height": "32", "viewBox": "0 0 24 24", "aria-hidden": "true" },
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
                  $h("span", { "style": "position: absolute; left: 50%; top: 50%; width: 0; height: 0; z-index: 4;" },
                    ($l($v.parts)).map((p) => [
                      $h("span", { "class": "kp-p", "style": p?.st })
                    ])
                  )
                ] : null
              ),
              $h("div", { "style": "position: relative; margin-top: clamp(14px, 3.6vh, 44px); display: grid; justify-items: center; text-align: center;" },
                $h("p", { "class": `kp-in kp-lineA ${$t($v.lineACls)}`, "aria-hidden": $v.lineAHidden, "style": "grid-area: 1 / 1; margin: 0; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; white-space: nowrap; animation-delay: 120ms;" },
                  $T("On fouille", "Searching"), " ",
                  $h("span", { "class": "kp-roll kp-inl", "style": "font-weight: 800; letter-spacing: -0.05em;" },
                    ($l($v.rollA)).map((c) => [
                      (c?.dig) ? [
                        $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                          $h("span", { "class": "kp-strip", "style": c?.st },
                            $h("span", null,
                              "0"
                            ),
                            $h("span", null,
                              "1"
                            ),
                            $h("span", null,
                              "2"
                            ),
                            $h("span", null,
                              "3"
                            ),
                            $h("span", null,
                              "4"
                            ),
                            $h("span", null,
                              "5"
                            ),
                            $h("span", null,
                              "6"
                            ),
                            $h("span", null,
                              "7"
                            ),
                            $h("span", null,
                              "8"
                            ),
                            $h("span", null,
                              "9"
                            )
                          )
                        )
                      ] : null,
                      (c?.chr) ? [
                        $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                          $t(c?.ch)
                        )
                      ] : null
                    ])
                  ),
                  " ", $T("apps pour toi", "apps for you")
                ),
                ($v.showB) ? [
                  $h("h1", { "class": "kp-found", "aria-live": "polite", "style": "grid-area: 1 / 1; margin: 0; font-family: var(--font-display); font-size: clamp(30px, 5.8vh, 56px); line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; white-space: nowrap;" },
                    $h("span", { "class": "visually-hidden" },
                      $t($v.foundTxt)
                    ),
                    $h("span", { "aria-hidden": "true" },
                      $h("span", { "class": "kp-roll kp-inl kp-grad", "style": "font-weight: 800; letter-spacing: -0.06em;" },
                        ($l($v.rollB)).map((c) => [
                          (c?.dig) ? [
                            $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                              $h("span", { "class": "kp-strip", "style": c?.st },
                                $h("span", null,
                                  "0"
                                ),
                                $h("span", null,
                                  "1"
                                ),
                                $h("span", null,
                                  "2"
                                ),
                                $h("span", null,
                                  "3"
                                ),
                                $h("span", null,
                                  "4"
                                ),
                                $h("span", null,
                                  "5"
                                ),
                                $h("span", null,
                                  "6"
                                ),
                                $h("span", null,
                                  "7"
                                ),
                                $h("span", null,
                                  "8"
                                ),
                                $h("span", null,
                                  "9"
                                )
                              )
                            )
                          ] : null,
                          (c?.chr) ? [
                            $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                              $t(c?.ch)
                            )
                          ] : null
                        ])
                      ),
                      " ", $t($v.foundWord)
                    )
                  )
                ] : null
              ),
              $h("ul", { "class": "kp-in", "style": "position: relative; list-style: none; margin: clamp(10px, 2.8vh, 32px) 0 0; padding: 0; display: flex; align-items: center; gap: 32px; animation-delay: 200ms;" },
                $h("li", { "style": "display: flex; align-items: center; gap: 10px;" },
                  $h("span", { "aria-hidden": "true", "style": "position: relative; width: 22px; height: 22px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; border: 1.5px solid #D5DAE1;" },
                    $h("span", { "class": "kp-step-c", "style": "animation-delay: 1.05s;" },
                      $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  ),
                  $h("span", { "class": "kp-step-t", "style": "font-size: 17px; font-weight: 500; color: #0E0F12; animation-delay: 1.05s;" },
                    $T("Ta niche", "Your niche")
                  )
                ),
                $h("li", { "style": "display: flex; align-items: center; gap: 10px;" },
                  $h("span", { "aria-hidden": "true", "style": "position: relative; width: 22px; height: 22px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; border: 1.5px solid #D5DAE1;" },
                    $h("span", { "class": "kp-step-c", "style": "animation-delay: 1.95s;" },
                      $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  ),
                  $h("span", { "class": "kp-step-t", "style": "font-size: 17px; font-weight: 500; color: #0E0F12; animation-delay: 1.95s;" },
                    $T("Ton marché", "Your market")
                  )
                ),
                $h("li", { "style": "display: flex; align-items: center; gap: 10px;" },
                  $h("span", { "aria-hidden": "true", "style": "position: relative; width: 22px; height: 22px; flex-shrink: 0; box-sizing: border-box; border-radius: 50%; border: 1.5px solid #D5DAE1;" },
                    $h("span", { "class": "kp-step-c", "style": "animation-delay: 2.8s;" },
                      $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "class": "kp-chk", "pathLength": "1", "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  ),
                  $h("span", { "class": "kp-step-t", "style": "font-size: 17px; font-weight: 500; color: #0E0F12; animation-delay: 2.8s;" },
                    $T("Ton temps", "Your time")
                  )
                )
              ),
              $h("div", { "role": "progressbar", "aria-label": $T("Recherche", "Searching"), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": $v.barNow, "class": "kp-in", "style": "position: relative; margin-top: clamp(10px, 2.4vh, 24px); width: 320px; height: 4px; border-radius: 2px; overflow: hidden; background: #E3E5EA; animation-delay: 240ms;" },
                $h("span", { "class": "kp-bar", "style": "display: block; width: 100%; height: 4px; border-radius: 2px; background: linear-gradient(90deg, #4C9AFF, #0B6FE0);" })
              )
            )
          ] : null,
          ($v.isStep8) ? [
            $h("main", { "style": "position: relative; flex: 1 0 auto; padding: 0 48px 96px; box-sizing: border-box;" },
              $h("section", { "aria-labelledby": "plan-titre", "style": "position: relative; isolation: isolate; padding-top: 64px; display: flex; flex-direction: column; align-items: center; text-align: center;" },
                $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 240px; width: 760px; height: 560px;" }),
                $h("span", { "class": "kp-in", "style": "position: relative; display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 16px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 6px 16px rgba(16,24,40,0.05); font-size: 15px; font-weight: 600; color: var(--ink-soft);" },
                  $h("span", { "aria-hidden": "true", "style": "width: 7px; height: 7px; border-radius: 50%; background: #0B6FE0;" }),
                  $T("Ton plan", "Your plan")
                ),
                $h("h1", { "id": "plan-titre", "style": "position: relative; margin: 24px 0 0; display: flex; flex-direction: column; align-items: center;" },
                  $h("span", { "class": "visually-hidden" },
                    $t($v.bigTxt)
                  ),
                  $h("span", { "class": "kp-in", "aria-hidden": "true", "style": "display: flex; align-items: flex-start; height: 1em; font-family: var(--font-display); font-size: 160px; line-height: 1; font-weight: 800; letter-spacing: -0.06em; color: #0E0F12; white-space: nowrap; animation-delay: 80ms;" },
                    $h("span", { "class": "kp-roll" },
                      ($l($v.rollMin)).map((c) => [
                        (c?.dig) ? [
                          $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                            $h("span", { "class": "kp-strip", "style": c?.st },
                              $h("span", null,
                                "0"
                              ),
                              $h("span", null,
                                "1"
                              ),
                              $h("span", null,
                                "2"
                              ),
                              $h("span", null,
                                "3"
                              ),
                              $h("span", null,
                                "4"
                              ),
                              $h("span", null,
                                "5"
                              ),
                              $h("span", null,
                                "6"
                              ),
                              $h("span", null,
                                "7"
                              ),
                              $h("span", null,
                                "8"
                              ),
                              $h("span", null,
                                "9"
                              )
                            )
                          )
                        ] : null,
                        (c?.chr) ? [
                          $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                            $t(c?.ch)
                          )
                        ] : null
                      ])
                    ),
                    ($v.twoNums) ? [
                      $h("span", { "class": "kp-gtext", "style": "display: block; margin: 46px 13px 0 5px; font-size: 72px; line-height: 1; font-weight: 700; letter-spacing: -0.03em;" },
                        $T("à", "to")
                      ),
                      $h("span", { "class": "kp-roll" },
                        ($l($v.rollMax)).map((c) => [
                          (c?.dig) ? [
                            $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                              $h("span", { "class": "kp-strip", "style": c?.st },
                                $h("span", null,
                                  "0"
                                ),
                                $h("span", null,
                                  "1"
                                ),
                                $h("span", null,
                                  "2"
                                ),
                                $h("span", null,
                                  "3"
                                ),
                                $h("span", null,
                                  "4"
                                ),
                                $h("span", null,
                                  "5"
                                ),
                                $h("span", null,
                                  "6"
                                ),
                                $h("span", null,
                                  "7"
                                ),
                                $h("span", null,
                                  "8"
                                ),
                                $h("span", null,
                                  "9"
                                )
                              )
                            )
                          ] : null,
                          (c?.chr) ? [
                            $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                              $t(c?.ch)
                            )
                          ] : null
                        ])
                      )
                    ] : null
                  ),
                  $h("span", { "class": "kp-in", "aria-hidden": "true", "style": "display: block; margin-top: 16px; font-family: var(--font-display); font-size: 28px; line-height: 1.2; font-weight: 600; letter-spacing: -0.02em; color: var(--ink-soft); animation-delay: 160ms;" },
                    $t($v.unitTxt)
                  )
                ),
                $h("ul", { "style": "position: relative; list-style: none; margin: 32px 0 0; padding: 0; display: flex; gap: 12px;" },
                  $h("li", { "class": "kp-slide-l", "style": "display: inline-flex; align-items: center; gap: 10px; height: 48px; padding: 0 20px 0 16px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 8px 20px rgba(16,24,40,0.06); font-size: 17px; font-weight: 600; color: var(--ink); animation-delay: 300ms;" },
                    $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                      $h("circle", { "cx": "12", "cy": "8", "r": "4", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                      $h("path", { "d": "M4.5 20.5c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                    ),
                    $t($v.pillAccounts)
                  ),
                  $h("li", { "class": "kp-slide-r", "style": "display: inline-flex; align-items: center; gap: 10px; height: 48px; padding: 0 20px 0 16px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 8px 20px rgba(16,24,40,0.06); font-size: 17px; font-weight: 600; color: var(--ink); animation-delay: 360ms;" },
                    ($v.pillClock) ? [
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("circle", { "cx": "12", "cy": "12", "r": "9", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                        $h("path", { "d": "M12 7v5l3.2 2", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ] : null,
                    ($v.pillCrea) ? [
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("circle", { "cx": "9", "cy": "8", "r": "3.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                        $h("path", { "d": "M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" }),
                        $h("path", { "d": "M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 13.9c1.8 0.9 3 2.8 3 5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                      )
                    ] : null,
                    ($v.pillEuro) ? [
                      $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M17.8 7.2A6.6 6.6 0 1 0 17.8 16.8", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" }),
                        $h("path", { "d": "M4.5 10.3h8.5M4.5 13.7h8.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                      )
                    ] : null,
                    $t($v.pillTime)
                  )
                ),
                $h("p", { "class": "kp-badge", "style": "position: relative; margin: 24px 0 0; display: inline-flex; align-items: center; gap: 10px; height: 44px; padding: 0 20px 0 12px; border-radius: 999px; background: #EEF5FF; box-shadow: inset 0 0 0 1px rgba(11,111,224,0.22); font-size: 17px; font-weight: 600; color: #0B6FE0; animation-delay: 470ms;" },
                  $h("span", { "aria-hidden": "true", "style": "width: 24px; height: 24px; border-radius: 50%; background: #0B6FE0; display: grid; place-items: center;" },
                    ($v.verdictOk) ? [
                      $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ] : null,
                    ($v.verdictAim) ? [
                      $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("circle", { "cx": "12", "cy": "12", "r": "8.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4" }),
                        $h("path", { "d": "M12 7.5v4.8l3 1.8", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    ] : null
                  ),
                  $t($v.verdict)
                ),
                $h("button", { "type": "button", "class": `kp-calcbtn kp-in ${$t($v.calcCls)}`, "aria-expanded": $v.calcExp, "aria-controls": "kp-calc", "onClick": $v.toggleCalc, "style": "margin-top: 16px; animation-delay: 540ms;" },
                  $T("Voir le calcul", "See the math"),
                  $h("svg", { "class": "kp-chev", "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                    $h("path", { "d": "M6 9l6 6 6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("div", { "id": "kp-calc", "class": `kp-calc ${$t($v.calcCls)}`, "style": "width: 100%;" },
                  $h("div", { "style": "min-height: 0; overflow: hidden;" },
                    $h("div", { "style": "padding: 8px 32px 40px;" },
                      $h("div", { "style": "margin: 0 auto; max-width: 640px; padding: 24px 28px; box-sizing: border-box; border-radius: 20px; background: #FFFFFF; box-shadow: var(--shadow-card); text-align: left; font-family: var(--font-mono); font-size: 15px; line-height: 1.7; color: var(--ink-faint);" },
                        ($l($v.calcLines)).map((l) => [
                          $h("p", { "class": `kp-cl ${$t(l?.c)}`, "style": l?.st },
                            $t(l?.t)
                          )
                        ])
                      )
                    )
                  )
                )
              ),
              $h("section", { "data-reveal": "apps", "class": `kp-rvs ${$t($v.rvApps)}`, "aria-labelledby": "apps-titre", "style": "position: relative; max-width: 1040px; margin: 40px auto 0;" },
                $h("h2", { "id": "apps-titre", "class": "kp-rv", "style": "margin: 0; font-family: var(--font-display); font-size: 40px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                  $t($v.appsTitle)
                ),
                $h("div", { "style": "margin-top: 32px; display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 24px;" },
                  $h("article", { "class": "kp-rv kp-feat", "aria-labelledby": "feat-nom", "style": $v.featStyle },
                    $h("span", { "class": "kp-spin", "aria-hidden": "true" }),
                    $h("div", { "style": "position: relative; height: 100%; box-sizing: border-box; padding: 40px; border-radius: 28px; background: #FFFFFF; display: flex; flex-direction: column;" },
                      $h("div", { "style": "display: flex; align-items: center; gap: 24px;" },
                        $h("span", { "class": "kp-img", "style": `width: 88px; height: 88px; border-radius: 22px; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2, 0 10px 24px rgba(16,24,40,0.10); ${$t($v.feat?.bg)}` }),
                        $h("div", { "style": "min-width: 0;" },
                          $h("h3", { "id": "feat-nom", "style": "margin: 0; font-family: var(--font-display); font-size: 36px; line-height: 1.05; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                            $t($v.feat?.nom)
                          ),
                          $h("p", { "style": "margin: 8px 0 0; font-size: 17px; line-height: 1.4; color: var(--ink-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;" },
                            $t($v.feat?.quoi)
                          )
                        )
                      ),
                      ($v.feat?.bestVid) ? [
                        $h("p", { "style": "margin: 48px 0 0;" },
                          $h("button", { "type": "button", "class": "kp-bestbtn", "onClick": $v.openVid, "aria-haspopup": "dialog" },
                            $h("span", { "class": "visually-hidden" },
                              $T("{0} {1}, voir la vidéo", "{0} {1}, watch the video", [$t($v.feat?.best), $t($v.feat?.bestUnit)])
                            ),
                            $h("span", { "aria-hidden": "true", "style": "display: flex; align-items: flex-start; height: 1em; margin-left: -6px; font-family: var(--font-display); font-size: 96px; line-height: 1; font-weight: 800; letter-spacing: -0.06em; color: var(--ink); white-space: nowrap;" },
                              $h("span", { "class": "kp-roll" },
                                ($l($v.rollBest)).map((c) => [
                                  (c?.dig) ? [
                                    $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                                      $h("span", { "class": "kp-strip", "style": c?.st },
                                        $h("span", null,
                                          "0"
                                        ),
                                        $h("span", null,
                                          "1"
                                        ),
                                        $h("span", null,
                                          "2"
                                        ),
                                        $h("span", null,
                                          "3"
                                        ),
                                        $h("span", null,
                                          "4"
                                        ),
                                        $h("span", null,
                                          "5"
                                        ),
                                        $h("span", null,
                                          "6"
                                        ),
                                        $h("span", null,
                                          "7"
                                        ),
                                        $h("span", null,
                                          "8"
                                        ),
                                        $h("span", null,
                                          "9"
                                        )
                                      )
                                    )
                                  ] : null,
                                  (c?.chr) ? [
                                    $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                                      $t(c?.ch)
                                    )
                                  ] : null
                                ])
                              )
                            ),
                            $h("span", { "aria-hidden": "true", "style": "display: block; margin-top: 12px; font-size: 17px; line-height: 1.4; color: var(--ink-soft);" },
                              $t($v.feat?.bestUnit),
                              $h("span", { "class": "kp-play" },
                                $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 12 12", "aria-hidden": "true" },
                                  $h("path", { "d": "M3.5 2.2v7.6l6-3.8z", "fill": "currentColor" })
                                ),
                                $T("Voir la vidéo", "Watch the video")
                              )
                            )
                          )
                        )
                      ] : null,
                      ($v.feat?.bestTxt) ? [
                        $h("p", { "style": "margin: 48px 0 0;" },
                          $h("span", { "class": "visually-hidden" },
                            $t($v.feat?.best), " ", $t($v.feat?.bestUnit)
                          ),
                          $h("span", { "aria-hidden": "true", "style": "display: flex; align-items: flex-start; height: 1em; margin-left: -6px; font-family: var(--font-display); font-size: 96px; line-height: 1; font-weight: 800; letter-spacing: -0.06em; color: var(--ink); white-space: nowrap;" },
                            $h("span", { "class": "kp-roll" },
                              ($l($v.rollBest)).map((c) => [
                                (c?.dig) ? [
                                  $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                                    $h("span", { "class": "kp-strip", "style": c?.st },
                                      $h("span", null,
                                        "0"
                                      ),
                                      $h("span", null,
                                        "1"
                                      ),
                                      $h("span", null,
                                        "2"
                                      ),
                                      $h("span", null,
                                        "3"
                                      ),
                                      $h("span", null,
                                        "4"
                                      ),
                                      $h("span", null,
                                        "5"
                                      ),
                                      $h("span", null,
                                        "6"
                                      ),
                                      $h("span", null,
                                        "7"
                                      ),
                                      $h("span", null,
                                        "8"
                                      ),
                                      $h("span", null,
                                        "9"
                                      )
                                    )
                                  )
                                ] : null,
                                (c?.chr) ? [
                                  $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                                    $t(c?.ch)
                                  )
                                ] : null
                              ])
                            )
                          ),
                          $h("span", { "aria-hidden": "true", "style": "display: block; margin-top: 12px; font-size: 17px; line-height: 1.4; color: var(--ink-soft);" },
                            $t($v.feat?.bestUnit)
                          )
                        )
                      ] : null,
                      $h("div", { "style": "margin-top: auto; padding-top: 40px; display: flex; align-items: center; justify-content: space-between; gap: 24px;" },
                        $h("p", { "style": "margin: 0; display: inline-flex; align-items: center; gap: 10px; font-size: 17px; color: var(--ink-soft);" },
                          $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("circle", { "cx": "9", "cy": "8", "r": "3.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                            $h("path", { "d": "M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" }),
                            $h("path", { "d": "M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 13.9c1.8 0.9 3 2.8 3 5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                          ),
                          $h("span", null,
                            $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                              $t($v.feat?.comptesTxt)
                            ),
                            " ", $t($v.feat?.pushTxt)
                          )
                        ),
                        $h("span", { "class": "kp-ctaw", "style": "flex-shrink: 0;" },
                          $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.openFeat },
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
                  ),
                  ($l($v.others)).map((o) => [
                    ($v.paywall) ? [
                      $h("button", { "type": "button", "class": "kp-rv kp-card3d kp-mini", "aria-label": o?.lockLabel, "onClick": $v.openPaywall, "style": o?.d },
                        $h("span", { "aria-hidden": "true", "class": "kp-blur", "style": "display: flex; align-items: center; gap: 20px;" },
                          $h("span", { "class": "kp-img", "style": `width: 64px; height: 64px; border-radius: 16px; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2; ${$t(o?.bg)}` }),
                          $h("span", { "style": "display: block; min-width: 0;" },
                            $h("span", { "style": "display: block; font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                              $t(o?.nom)
                            ),
                            $h("span", { "style": "display: block; margin-top: 4px; font-size: 16px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(o?.quoi)
                            )
                          )
                        ),
                        (o?.hasBest) ? [
                          $h("span", { "aria-hidden": "true", "class": "kp-blur", "style": "display: block; margin-top: 24px; font-family: var(--font-display); font-size: 44px; line-height: 1; font-weight: 800; letter-spacing: -0.05em; color: var(--ink);" },
                            $t(o?.best)
                          )
                        ] : null,
                        $h("span", { "aria-hidden": "true", "class": "kp-lock" },
                          $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8" }),
                            $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8", "stroke-linecap": "round" })
                          )
                        )
                      )
                    ] : null,
                    ($v.film) ? [
                      $h("button", { "type": "button", "class": "kp-rv kp-card3d kp-mini", "onClick": o?.open, "style": o?.d },
                        $h("span", { "style": "display: flex; align-items: center; gap: 20px;" },
                          $h("span", { "class": "kp-img", "style": `width: 64px; height: 64px; border-radius: 16px; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2; ${$t(o?.bg)}` }),
                          $h("span", { "style": "display: block; min-width: 0;" },
                            $h("span", { "style": "display: block; font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink);" },
                              $t(o?.nom)
                            ),
                            $h("span", { "style": "display: block; margin-top: 4px; font-size: 16px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(o?.quoi)
                            )
                          )
                        ),
                        (o?.hasBest) ? [
                          $h("span", { "style": "display: block; margin-top: 24px; font-family: var(--font-display); font-size: 44px; line-height: 1; font-weight: 800; letter-spacing: -0.05em; color: var(--ink);" },
                            $t(o?.best)
                          )
                        ] : null,
                        $h("span", { "class": "kp-go" },
                          $T("Voir sa stratégie", "See its strategy"),
                          $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ] : null
                  ])
                ),
                ($v.paywall) ? [
                  $h("div", { "class": "kp-rv", "style": `margin-top: 24px; display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 12px; border-radius: 999px; background: #FFFFFF; box-shadow: var(--shadow-card); ${$t($v.bandD)}` },
                    $h("div", { "style": "display: flex; align-items: center; gap: 20px; min-width: 0;" },
                      $h("span", { "aria-hidden": "true", "style": "display: grid; place-items: center; width: 48px; height: 48px; flex-shrink: 0; border-radius: 50%; background: #EEF5FF;" },
                        $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                          $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                          $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8", "stroke-linecap": "round" })
                        )
                      ),
                      $h("p", { "style": "margin: 0; font-size: 17px; line-height: 1.4; color: var(--ink-muted);" },
                        $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                          $t($v.moreTxt)
                        ),
                        "\u00a0\u00a0", $T("·  29,99 € par mois, sans engagement", "· $29.99 a month, no commitment")
                      )
                    ),
                    $h("span", { "class": "kp-ctaw", "style": "flex-shrink: 0;" },
                      $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "href": $p("/inscription") },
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
                  $h("div", { "class": "kp-rv", "style": `margin-top: 24px; display: flex; align-items: center; gap: 20px; padding: 12px 28px 12px 12px; border-radius: 999px; background: #FFFFFF; box-shadow: var(--shadow-card); ${$t($v.bandD)}` },
                    $h("span", { "aria-hidden": "true", "style": "display: grid; place-items: center; width: 48px; height: 48px; flex-shrink: 0; border-radius: 50%; background: #EEF5FF;" },
                      $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                        $h("rect", { "x": "4", "y": "4", "width": "6.5", "height": "6.5", "rx": "1.8", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                        $h("rect", { "x": "13.5", "y": "4", "width": "6.5", "height": "6.5", "rx": "1.8", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                        $h("rect", { "x": "4", "y": "13.5", "width": "6.5", "height": "6.5", "rx": "1.8", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" }),
                        $h("rect", { "x": "13.5", "y": "13.5", "width": "6.5", "height": "6.5", "rx": "1.8", "fill": "none", "stroke": "#0B6FE0", "stroke-width": "1.8" })
                      )
                    ),
                    $h("p", { "style": "margin: 0; font-size: 17px; line-height: 1.4; color: var(--ink-muted);" },
                      $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                        $t($v.moreTxt)
                      ),
                      " ", $t($v.moreIn)
                    )
                  )
                ] : null
              )
            )
          ] : null,
          ($v.isStep9) ? [
            $h("main", { "key": $v.s9Key, "style": "position: relative; flex: 1 0 auto; padding: 0 48px 120px; box-sizing: border-box;" },
              $h("section", { "aria-labelledby": "strat-titre", "style": "position: relative; isolation: isolate; padding-top: 64px; display: flex; flex-direction: column; align-items: center; text-align: center;" },
                $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "top: 180px; width: 720px; height: 480px;" }),
                $h("span", { "class": "kp-in kp-img", "role": "img", "aria-label": $v.app?.logoAlt, "style": `position: relative; width: 96px; height: 96px; border-radius: 24px; box-shadow: 0 0 0 1px #ECEEF2, 0 18px 40px rgba(16,24,40,0.12); animation-name: sim-kp-popin; animation-duration: .8s; ${$t($v.app?.bg)}` }),
                $h("h1", { "id": "strat-titre", "style": "position: relative; margin: 32px 0 0; font-family: var(--font-display); font-size: 56px; line-height: 1.05; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": "animation-delay: 120ms;" },
                      $T("Copie", "Copy")
                    )
                  ),
                  " ",
                  $h("span", { "class": "kp-w" },
                    $h("span", { "style": "animation-delay: 190ms;" },
                      $t($v.app?.nom)
                    )
                  )
                ),
                $h("p", { "class": "kp-in", "style": "position: relative; margin: 12px 0 0; max-width: 760px; font-size: 19px; line-height: 1.4; color: var(--ink-muted); text-wrap: balance; animation-delay: 300ms;" },
                  $t($v.app?.sub)
                )
              ),
              $h("div", { "style": "max-width: 1040px; margin: 0 auto;" },
                ($v.hooksOn) ? [
                  $h("section", { "data-reveal": "hooks", "class": `kp-rvs kp-split ${$t($v.rvHooks)}`, "aria-labelledby": "accroches-titre", "style": "margin-top: 112px; display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 64px; align-items: start;" },
                    $h("h2", { "id": "accroches-titre", "class": "kp-rv", "style": "margin: 0; font-family: var(--font-display); font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                      $T("Les accroches qui marchent", "Hooks that work")
                    ),
                    $h("ul", { "style": "list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 216px)); gap: 24px;" },
                      ($l($v.hooks)).map((h) => [
                        $h("li", { "style": "min-width: 0;" },
                          (h?.isVid) ? [
                            $h("div", { "class": "kp-rv kp-deal kp-vcard", "style": h?.st },
                              $h("iframe", { "src": $u(h?.embed), "title": h?.title, "loading": "lazy", "allow": "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write" })
                            ),
                            $h("p", { "class": "kp-rv kp-cap", "style": h?.d0 },
                              $t(h?.cap)
                            )
                          ] : null,
                          (h?.isTxt) ? [
                            $h("div", { "class": "kp-rv kp-deal kp-hook", "style": h?.st },
                              $h("p", { "style": `margin: 0; white-space: pre-line; font-weight: 700; letter-spacing: -0.01em; color: #FFFFFF; overflow-wrap: anywhere; ${$t(h?.fs)}` },
                                $t(h?.txt)
                              )
                            )
                          ] : null,
                          $h("p", { "class": "kp-rv", "style": `margin: 12px 0 0; font-family: var(--font-display); font-size: 22px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: var(--ink); ${$t(h?.d1)}` },
                            $t(h?.views)
                          ),
                          $h("p", { "class": "kp-rv", "style": `margin: 4px 0 0; font-size: 15px; color: var(--ink-muted); overflow-wrap: anywhere; ${$t(h?.d2)}` },
                            $h("a", { "class": "kp-handle", "href": $p($u(h?.url)), "target": "_blank", "rel": "noopener" },
                              "@", $t(h?.compte)
                            ),
                            $h("span", { "style": "white-space: nowrap;" },
                              $t(h?.more)
                            )
                          )
                        )
                      ])
                    )
                  )
                ] : null,
                ($v.acctsOn) ? [
                  $h("section", { "data-reveal": "accts", "class": `kp-rvs kp-split ${$t($v.rvAccts)}`, "aria-labelledby": "comptes-titre", "style": "margin-top: 112px; display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 64px; align-items: start;" },
                    $h("div", null,
                      $h("h2", { "id": "comptes-titre", "class": "kp-rv", "style": "margin: 0; font-family: var(--font-display); font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                        $T("Les comptes qui la poussent", "The accounts pushing it")
                      ),
                      $h("p", { "class": "kp-rv", "style": "margin: 14px 0 0; font-size: 17px; line-height: 1.45; color: var(--ink-faint); animation-delay: 120ms;" },
                        $T("{0} tourner", "{0}", [$t($v.runA)]), " ",
                        $h("strong", { "style": "font-weight: 700; color: var(--ink-soft);" },
                          $t($v.runN)
                        )
                      )
                    ),
                    $h("div", null,
                      $h("ul", { "style": "list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px;" },
                        ($l($v.reseau)).map((r) => [
                          $h("li", { "class": "kp-rv kp-acct", "style": r?.d },
                            $h("span", { "style": "display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;" },
                              $h("span", { "class": "kp-av", "aria-hidden": "true", "style": "width: 44px; height: 44px; font-size: 18px;" },
                                $t(r?.ini)
                              ),
                              $h("span", { "style": "min-width: 0; margin-top: 2px; font-size: 12px; line-height: 1.3; font-weight: 500; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                $t(r?.pays)
                              )
                            ),
                            $h("a", { "class": "kp-handle", "href": $p($u(r?.url)), "target": "_blank", "rel": "noopener" },
                              $h("span", { "style": "min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                "@", $t(r?.pseudo)
                              ),
                              $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M7 17L17 7M9 7h8v8", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            ),
                            $h("span", { "style": "display: block; margin-top: 8px; font-size: 14px; line-height: 1.5; color: var(--ink-muted);" },
                              $h("span", { "style": "display: block;" },
                                $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                                  $t(r?.abonnes)
                                ),
                                " ", $T("abonnés", "followers")
                              ),
                              $h("span", { "style": "display: block;" },
                                $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                                  $t(r?.vues)
                                ),
                                " ", $T("vues médianes", "median views")
                              )
                            )
                          )
                        ])
                      ),
                      $h("p", { "class": "kp-rv", "style": `margin: 24px 0 0; font-size: 17px; line-height: 1.45; font-weight: 600; color: var(--ink); ${$t($v.planD)}` },
                        $t($v.planTxt)
                      )
                    )
                  )
                ] : null,
                $h("section", { "data-reveal": "weeks", "class": `kp-rvs kp-split ${$t($v.rvWeeks)}`, "aria-labelledby": "semaines-titre", "style": "margin-top: 112px; display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 64px; align-items: start;" },
                  $h("h2", { "id": "semaines-titre", "class": "kp-rv", "style": "margin: 0; font-family: var(--font-display); font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                    $T("Tes 4 semaines", "Your 4 weeks")
                  ),
                  $h("div", { "style": "position: relative;" },
                    $h("span", { "aria-hidden": "true", "class": "kp-rv kp-line", "style": "position: absolute; left: 16px; right: calc(25% - 2px); top: 15px; height: 2px; border-radius: 1px; background: linear-gradient(90deg, #0B6FE0, #4C9AFF 55%, #CFE2FF); transform-origin: left center; animation-delay: 120ms;" }),
                    $h("ol", { "style": "position: relative; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px;" },
                      ($l($v.weeks)).map((w) => [
                        $h("li", { "style": "position: relative;" },
                          $h("span", { "aria-hidden": "true", "class": "kp-rv kp-pop kp-dot", "style": w?.d0 },
                            $t(w?.n)
                          ),
                          $h("p", { "class": "kp-rv", "style": `margin: 20px 0 0; font-family: var(--font-display); font-size: 22px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: var(--ink); ${$t(w?.d1)}` },
                            $t(w?.k)
                          ),
                          $h("p", { "class": "kp-rv", "style": `margin: 6px 0 0; font-size: 15px; line-height: 1.45; color: var(--ink-muted); ${$t(w?.d2)}` },
                            $t(w?.t)
                          )
                        )
                      ])
                    )
                  )
                ),
                ($v.prixOn) ? [
                  $h("section", { "data-reveal": "prix", "class": `kp-rvs kp-split ${$t($v.rvPrix)}`, "aria-labelledby": "prix-titre", "style": "margin-top: 112px; display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 64px; align-items: center;" },
                    $h("h2", { "id": "prix-titre", "class": "kp-rv", "style": "margin: 0; font-family: var(--font-display); font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                      $T("Ce qu’elle facture", "What it charges")
                    ),
                    $h("div", null,
                      $h("p", { "class": "kp-rv kp-card3d", "style": "position: relative; display: inline-flex; align-items: center; margin: 0; padding: 28px 40px; border-radius: 28px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 24px 56px rgba(16,24,40,0.08); animation-delay: 80ms;" },
                        $h("span", { "class": "visually-hidden" },
                          $t($v.prixTxt)
                        ),
                        $h("span", { "aria-hidden": "true", "style": "display: flex; align-items: flex-start; height: 1em; font-family: var(--font-display); font-size: 72px; line-height: 1; font-weight: 800; letter-spacing: -0.06em; color: var(--ink); white-space: nowrap;" },
                          ($v.usd) ? [
                            $h("span", null,
                              "$"
                            )
                          ] : null,
                          $h("span", { "class": "kp-roll" },
                            ($l($v.rollPmin)).map((c) => [
                              (c?.dig) ? [
                                $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                                  $h("span", { "class": "kp-strip", "style": c?.st },
                                    $h("span", null,
                                      "0"
                                    ),
                                    $h("span", null,
                                      "1"
                                    ),
                                    $h("span", null,
                                      "2"
                                    ),
                                    $h("span", null,
                                      "3"
                                    ),
                                    $h("span", null,
                                      "4"
                                    ),
                                    $h("span", null,
                                      "5"
                                    ),
                                    $h("span", null,
                                      "6"
                                    ),
                                    $h("span", null,
                                      "7"
                                    ),
                                    $h("span", null,
                                      "8"
                                    ),
                                    $h("span", null,
                                      "9"
                                    )
                                  )
                                )
                              ] : null,
                              (c?.chr) ? [
                                $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                                  $t(c?.ch)
                                )
                              ] : null
                            ])
                          ),
                          $h("span", { "class": "kp-gtext", "style": "display: block; margin: 23px 10px 0 8px; font-size: 32px; line-height: 1; font-weight: 700; letter-spacing: -0.02em;" },
                            $T("à", "to")
                          ),
                          ($v.usd) ? [
                            $h("span", null,
                              "$"
                            )
                          ] : null,
                          $h("span", { "class": "kp-roll" },
                            ($l($v.rollPmax)).map((c) => [
                              (c?.dig) ? [
                                $h("span", { "class": `kp-col ${$t(c?.cls)}` },
                                  $h("span", { "class": "kp-strip", "style": c?.st },
                                    $h("span", null,
                                      "0"
                                    ),
                                    $h("span", null,
                                      "1"
                                    ),
                                    $h("span", null,
                                      "2"
                                    ),
                                    $h("span", null,
                                      "3"
                                    ),
                                    $h("span", null,
                                      "4"
                                    ),
                                    $h("span", null,
                                      "5"
                                    ),
                                    $h("span", null,
                                      "6"
                                    ),
                                    $h("span", null,
                                      "7"
                                    ),
                                    $h("span", null,
                                      "8"
                                    ),
                                    $h("span", null,
                                      "9"
                                    )
                                  )
                                )
                              ] : null,
                              (c?.chr) ? [
                                $h("span", { "class": `kp-ch ${$t(c?.cls)}` },
                                  $t(c?.ch)
                                )
                              ] : null
                            ])
                          ),
                          ($v.eur) ? [
                            $h("span", { "style": "display: block; margin-left: 0.24em; letter-spacing: 0;" },
                              "€"
                            )
                          ] : null
                        )
                      ),
                      $h("p", { "class": "kp-rv", "style": "margin: 20px 0 0; font-size: 17px; line-height: 1.5; color: var(--ink-muted); animation-delay: 200ms;" },
                        $T("achats intégrés sur l’App Store", "in-app purchases on the App Store")
                      )
                    )
                  )
                ] : null,
                ($v.paywall) ? [
                  $h("section", { "data-reveal": "end", "class": `kp-rvs ${$t($v.rvEnd)}`, "aria-labelledby": "pro-titre", "style": "margin-top: 128px;" },
                    $h("div", { "class": "kp-rv kp-card3d", "style": "position: relative; height: 400px; border-radius: 32px; overflow: hidden; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 24px 60px rgba(16,24,40,0.08);" },
                      $h("div", { "aria-hidden": "true", "class": "kp-blur", "style": "position: absolute; inset: 40px 48px; display: grid; grid-template-columns: 1fr 1fr; gap: 64px;" },
                        ($l($v.preview)).map((pv) => [
                          $h("div", null,
                            $h("div", { "style": "display: flex; align-items: center; gap: 16px;" },
                              $h("span", { "class": "kp-img", "style": `width: 64px; height: 64px; border-radius: 16px; box-shadow: 0 0 0 1px #ECEEF2; ${$t(pv?.bg)}` }),
                              $h("span", { "style": "font-family: var(--font-display); font-size: 32px; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                                $T("Copie {0}", "Copy {0}", [$t(pv?.nom)])
                              )
                            ),
                            $h("div", { "style": "margin-top: 32px; display: flex; gap: 16px;" },
                              $h("span", { "style": "width: 120px; height: 213px; border-radius: 16px; background: #0E0F12; display: grid; place-items: center;" },
                                $h("span", { "style": "width: 72px; height: 10px; border-radius: 5px; background: #FFFFFF;" })
                              ),
                              $h("span", { "style": "width: 120px; height: 213px; border-radius: 16px; background: #0E0F12; display: grid; place-items: center;" },
                                $h("span", { "style": "width: 84px; height: 10px; border-radius: 5px; background: #FFFFFF;" })
                              ),
                              $h("span", { "style": "width: 120px; height: 213px; border-radius: 16px; background: #0E0F12; display: grid; place-items: center;" },
                                $h("span", { "style": "width: 64px; height: 10px; border-radius: 5px; background: #FFFFFF;" })
                              )
                            )
                          )
                        ])
                      ),
                      $h("div", { "style": "position: absolute; inset: 0; background: radial-gradient(52% 62% at 50% 54%, rgba(255,255,255,0.95), rgba(255,255,255,0.72) 60%, rgba(255,255,255,0.15)); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;" },
                        $h("span", { "aria-hidden": "true", "class": "kp-rv kp-pop", "style": "display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.08), 0 12px 28px rgba(16,24,40,0.14); animation-delay: 300ms;" },
                          $h("svg", { "width": "24", "height": "24", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8" }),
                            $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#0E0F12", "stroke-width": "1.8", "stroke-linecap": "round" })
                          )
                        ),
                        $h("h2", { "id": "pro-titre", "style": "margin: 24px 0 0; font-family: var(--font-display); font-size: 40px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);" },
                          $t($v.lockTxt)
                        ),
                        $h("span", { "class": "kp-ctaw", "style": "margin-top: 32px;" },
                          $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "href": $p("/inscription") },
                            $T("Tout débloquer", "Unlock everything"),
                            $h("span", { "class": "sw-btn-tile" },
                              $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          )
                        ),
                        $h("p", { "style": "margin: 16px 0 0; font-size: 15px; color: var(--ink-muted);" },
                          $T("29,99 € par mois, sans engagement", "$29.99 a month, no commitment")
                        )
                      )
                    )
                  )
                ] : null,
                ($v.film) ? [
                  $h("section", { "data-reveal": "end", "class": `kp-rvs ${$t($v.rvEnd)}`, "aria-label": $T("App suivante", "Next app"), "style": "margin-top: 128px; display: flex; flex-direction: column; align-items: center; text-align: center;" },
                    $h("span", { "class": "kp-rv kp-floaty kp-img", "style": `width: 80px; height: 80px; border-radius: 22px; box-shadow: 0 0 0 1px #ECEEF2, 0 18px 40px rgba(16,24,40,0.14); animation-delay: 0ms, 900ms; ${$t($v.nextBg)}` }),
                    $h("span", { "class": "kp-rv kp-ctaw", "style": "margin-top: 32px; animation-delay: 150ms;" },
                      $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.nextApp },
                        $T("App suivante", "Next app"),
                        $h("span", { "class": "sw-btn-tile" },
                          $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    ),
                    $h("button", { "type": "button", "class": "kp-rv kp-quiet", "onClick": $v.toPlan, "style": "animation-delay: 260ms;" },
                      $T("Retour au plan", "Back to my plan")
                    )
                  )
                ] : null
              )
            )
          ] : null
        ),
        ($v.pwOpen) ? [
          $h("div", { "class": `kp-modal ${$t($v.pwCls)}`, "role": "dialog", "aria-modal": "true", "aria-labelledby": "pw-titre" },
            $h("div", { "class": "kp-scrim", "onClick": $v.closePaywall }),
            $h("div", { "class": "kp-sheet" },
              $h("button", { "type": "button", "class": "kp-x", "aria-label": $T("Fermer", "Close"), "onClick": $v.closePaywall, "ref": $v.pwRef },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                )
              ),
              $h("span", { "aria-hidden": "true", "class": "kp-locktile", "style": "display: inline-grid; place-items: center; width: 64px; height: 64px; border-radius: 20px; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 14px 30px rgba(11,111,224,0.35);" },
                $h("svg", { "width": "28", "height": "28", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("rect", { "x": "5", "y": "11", "width": "14", "height": "10", "rx": "2.5", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "1.8" }),
                  $h("path", { "d": "M8 11V8a4 4 0 0 1 8 0v3", "fill": "none", "stroke": "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round" })
                )
              ),
              $h("h2", { "id": "pw-titre", "style": "margin: 24px 0 0; font-family: var(--font-display); font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -0.04em; color: #0E0F12;" },
                $T("Kopycat Pro", "Kopycat Pro")
              ),
              $h("p", { "style": "margin: 20px 0 0; display: flex; align-items: baseline; justify-content: center; gap: 10px;" },
                $h("span", { "style": "font-family: var(--font-display); font-size: 64px; line-height: 1; font-weight: 800; letter-spacing: -0.05em; color: #0E0F12; font-variant-numeric: tabular-nums;" },
                  $T("29,99 €", "$29.99")
                ),
                $h("span", { "style": "font-size: 17px; font-weight: 600; color: var(--ink-soft);" },
                  $T("par mois", "a month")
                )
              ),
              $h("p", { "style": "margin: 12px 0 0; font-size: 16px; color: var(--ink-muted);" },
                $T("sans engagement", "no commitment")
              ),
              $h("span", { "class": "kp-ctaw", "style": "margin-top: 32px;" },
                $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "href": $p("/inscription") },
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
        ] : null,
        ($v.vidOpen) ? [
          $h("div", { "class": `kp-modal ${$t($v.vidCls)}`, "role": "dialog", "aria-modal": "true", "aria-label": $v.best?.label },
            $h("div", { "class": "kp-scrim", "onClick": $v.closeVid }),
            $h("div", { "class": "kp-vsheet" },
              $h("div", { "class": "kp-vframe" },
                $h("iframe", { "src": $u($v.best?.embed), "title": $v.best?.title, "allow": "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write" })
              ),
              $h("p", { "style": "position: relative; margin: 14px 0 0; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 18px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16,24,40,0.06), 0 10px 24px rgba(16,24,40,0.10); font-size: 15px; color: var(--ink-muted); white-space: nowrap;" },
                $h("strong", { "style": "font-weight: 700; color: var(--ink);" },
                  $t($v.best?.views)
                ),
                $h("span", { "aria-hidden": "true" },
                  "·"
                ),
                $h("a", { "class": "kp-handle", "href": $p($u($v.best?.url)), "target": "_blank", "rel": "noopener" },
                  "@", $t($v.best?.compte)
                )
              ),
              $h("button", { "type": "button", "class": "kp-x kp-vx", "aria-label": $T("Fermer la vidéo", "Close video"), "onClick": $v.closeVid, "ref": $v.vidRef },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                  $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                )
              )
            )
          )
        ] : null
      )
    ];
  }
}
