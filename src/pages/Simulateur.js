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
    const DATA = {"releve":"07/12/2026","releveUS":"01/12/2026","niches":[{"nom":"Social et loisirs","apps":200,"vuesParVideo":10460,"top":[{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Rizz App","logo":"/media/simulateur/rizz-app.jpg","quoi":"Réponses de drague par IA","comptes":131,"comptesFR":4,"videosSemaine":392,"vues30":49125466,"pw":{"vues":49,"argent":[120,170]},"videos":[{"video":"7710007654617189665","vues":"899 k","compte":"speakingtexts","cover":"/media/simulateur/v-7710007654617189665.webp"},{"video":"7710282105598545165","vues":"697 k","compte":"textgone","cover":"/media/simulateur/v-7710282105598545165.webp"},{"video":"7707433655513271584","vues":"644 k","compte":"cookie.text","cover":"/media/simulateur/v-7707433655513271584.webp"}],"meilleure":{"vues":"899 k","compte":"speakingtexts","video":"7710007654617189665","cover":"/media/simulateur/v-7710007654617189665.webp"},"en":{"quoi":"AI texting replies","comptesUS":67}},{"nom":"Plug AI","logo":"/media/simulateur/plug-ai.jpg","quoi":"Note chaque message de ta drague","comptes":204,"comptesFR":18,"videosSemaine":514,"vues30":29111937,"pw":{"vues":29,"argent":[73,100]},"videos":[{"video":"7709131509055245589","vues":"541 k","compte":"reverserizzler","cover":"/media/simulateur/v-7709131509055245589.webp"},{"video":"7708886080107384095","vues":"518 k","compte":"animalchaos281","cover":"/media/simulateur/v-7708886080107384095.webp"},{"video":"7709278517531381022","vues":"514 k","compte":"animalchaos281","cover":"/media/simulateur/v-7709278517531381022.webp"}],"meilleure":{"vues":"541 k","compte":"reverserizzler","video":"7709131509055245589","cover":"/media/simulateur/v-7709131509055245589.webp"},"en":{"quoi":"Rates every text you send","comptesUS":67}}],"topFR":[{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Rizz App","logo":"/media/simulateur/rizz-app.jpg","quoi":"Réponses de drague par IA","comptes":131,"comptesFR":4,"videosSemaine":392,"vues30":49125466,"pw":{"vues":49,"argent":[120,170]},"videos":[{"video":"7710007654617189665","vues":"899 k","compte":"speakingtexts","cover":"/media/simulateur/v-7710007654617189665.webp"},{"video":"7710282105598545165","vues":"697 k","compte":"textgone","cover":"/media/simulateur/v-7710282105598545165.webp"},{"video":"7707433655513271584","vues":"644 k","compte":"cookie.text","cover":"/media/simulateur/v-7707433655513271584.webp"}],"meilleure":{"vues":"899 k","compte":"speakingtexts","video":"7710007654617189665","cover":"/media/simulateur/v-7710007654617189665.webp"},"en":{"quoi":"AI texting replies","comptesUS":67}}]},{"nom":"Santé et physique","apps":116,"vuesParVideo":4598,"top":[{"nom":"PSL","logo":"/media/simulateur/psl.jpg","quoi":"Coach looksmaxxing","comptes":64,"comptesFR":0,"videosSemaine":336,"vues30":56689172,"pw":{"vues":57,"argent":[140,200]},"videos":[{"video":"7712970672976268557","vues":"815 k","compte":"vitobsso","cover":"/media/simulateur/v-7712970672976268557.webp"},{"video":"7705449143254207766","vues":"258 k","compte":"gatiscclips","cover":"/media/simulateur/v-7705449143254207766.webp"}],"meilleure":{"vues":"815 k","compte":"vitobsso","video":"7712970672976268557","cover":"/media/simulateur/v-7712970672976268557.webp"},"en":{"quoi":"Looksmax & Ascend","comptesUS":33}},{"nom":"mise","logo":"/media/simulateur/mise.jpg","quoi":"Repas simples et pas chers","comptes":132,"comptesFR":51,"videosSemaine":616,"vues30":33986770,"pw":{"vues":34,"argent":[85,120]},"videos":[{"video":"7705702518604582162","vues":"81 k","compte":"mise_ae","cover":"/media/simulateur/v-7705702518604582162.webp"},{"video":"7707627923339037985","vues":"63 k","compte":"kamile.eats","cover":"/media/simulateur/v-7707627923339037985.webp"},{"video":"7708847278500482337","vues":"45 k","compte":"venteauto78500","cover":"/media/simulateur/v-7708847278500482337.webp"}],"meilleure":{"vues":"81 k","compte":"mise_ae","video":"7705702518604582162","cover":"/media/simulateur/v-7705702518604582162.webp"},"en":{"quoi":"Simple, cheap meal plans","comptesUS":22}},{"nom":"Exposr","logo":"/media/simulateur/exposr.jpg","quoi":"Scanne les ingrédients toxiques","comptes":10,"comptesFR":0,"videosSemaine":4,"vues30":23403280,"pw":{"vues":23,"argent":[59,82]},"videos":[{"video":"7714511004607974687","vues":"6,4 M","compte":"exposrfoodapp","cover":"/media/simulateur/v-7714511004607974687.webp"},{"video":"7710805757679111437","vues":"5,6 M","compte":"exposrfoodapp","cover":"/media/simulateur/v-7710805757679111437.webp"},{"video":"7708234474366061855","vues":"3,8 M","compte":"exposrfoodapp","cover":"/media/simulateur/v-7708234474366061855.webp"}],"meilleure":{"vues":"6,4 M","compte":"exposrfoodapp","video":"7714511004607974687","cover":"/media/simulateur/v-7714511004607974687.webp"},"en":{"quoi":"Scans food for toxic ingredients","comptesUS":10}}]},{"nom":"Side hustle","apps":74,"vuesParVideo":1405,"top":[{"nom":"SideShift","logo":"/media/simulateur/sideshift.jpg","quoi":"Missions UGC payées","comptes":181,"comptesFR":18,"videosSemaine":937,"vues30":28337060,"pw":{"vues":28,"argent":[100,500]},"videos":[{"video":"7710695480325311765","vues":"6,1 M","compte":"prankswithgenn_","cover":"/media/simulateur/v-7710695480325311765.webp"},{"video":"7705866629313252609","vues":"2,8 M","compte":"kingspranks","cover":"/media/simulateur/v-7705866629313252609.webp"},{"video":"7712028053731429665","vues":"472 k","compte":"fernandaj_ugc","cover":"/media/simulateur/v-7712028053731429665.webp"}],"meilleure":{"vues":"6,1 M","compte":"prankswithgenn_","video":"7710695480325311765","cover":"/media/simulateur/v-7710695480325311765.webp"},"en":{"quoi":"Paid UGC gigs","comptesUS":47}},{"nom":"Wyndy","logo":"/media/simulateur/wyndy.jpg","quoi":"Baby-sitting de confiance","comptes":75,"comptesFR":0,"videosSemaine":210,"vues30":14819744,"pw":{"vues":15,"argent":[150,155]},"videos":[{"video":"7715196321803619598","vues":"754 k","compte":"ckirbsss","cover":"/media/simulateur/v-7715196321803619598.webp"},{"video":"7710778750035610893","vues":"479 k","compte":"babysittingwithalayna","cover":"/media/simulateur/v-7710778750035610893.webp"},{"video":"7714817867388095774","vues":"200 k","compte":"wyndy.viv","cover":"/media/simulateur/v-7714817867388095774.webp"}],"meilleure":{"vues":"754 k","compte":"ckirbsss","video":"7715196321803619598","cover":"/media/simulateur/v-7715196321803619598.webp"},"en":{"quoi":"Trusted Babysitting","comptesUS":43}}]},{"nom":"Création de contenu","apps":68,"vuesParVideo":19873,"top":[{"nom":"Higgsfield","logo":"/media/simulateur/higgsfield.jpg","quoi":"Vidéos par IA","comptes":238,"comptesFR":2,"videosSemaine":969,"vues30":221582989,"pw":{"vues":222,"argent":[550,780]},"videos":[{"video":"7707747489402621204","vues":"13,1 M","compte":"mr.porkpie_","cover":"/media/simulateur/v-7707747489402621204.webp"},{"video":"7714060314471353618","vues":"7,6 M","compte":"marcel.monsieur.c","cover":"/media/simulateur/v-7714060314471353618.webp"},{"video":"7713095427444362504","vues":"6,2 M","compte":"marcel.monsieur.c","cover":"/media/simulateur/v-7713095427444362504.webp"}],"meilleure":{"vues":"13,1 M","compte":"mr.porkpie_","video":"7707747489402621204","cover":"/media/simulateur/v-7707747489402621204.webp"},"en":{"quoi":"AI video generation","comptesUS":62}},{"nom":"PixVerse","logo":"/media/simulateur/pixverse.jpg","quoi":"Vidéos par IA en un clic","comptes":88,"comptesFR":18,"videosSemaine":385,"vues30":105395265,"pw":{"vues":105,"argent":[260,370]},"videos":[{"video":"7709474056730512646","vues":"2,3 M","compte":"mermangian","cover":"/media/simulateur/v-7709474056730512646.webp"},{"video":"7713732187241205005","vues":"260 k","compte":"zerovoid7789","cover":"/media/simulateur/v-7713732187241205005.webp"},{"video":"7707452345411554573","vues":"236 k","compte":"user105013417861","cover":"/media/simulateur/v-7707452345411554573.webp"}],"meilleure":{"vues":"2,3 M","compte":"mermangian","video":"7709474056730512646","cover":"/media/simulateur/v-7709474056730512646.webp"},"en":{"quoi":"One-tap AI videos","comptesUS":10}},{"nom":"Kapi Cam","logo":"/media/simulateur/kapi-cam.jpg","quoi":"Appareil photo rétro","comptes":18,"comptesFR":0,"videosSemaine":16,"vues30":21771296,"pw":{"vues":22,"argent":[54,76]},"videos":[{"video":"7710185389377555725","vues":"2,6 M","compte":"isadoravioletta2","cover":"/media/simulateur/v-7710185389377555725.webp"},{"video":"7709869143092235533","vues":"1,2 M","compte":"maioney5","cover":"/media/simulateur/v-7709869143092235533.webp"},{"video":"7707595342304333074","vues":"564 k","compte":"hironhyo","cover":"/media/simulateur/v-7707595342304333074.webp"}],"meilleure":{"vues":"2,6 M","compte":"isadoravioletta2","video":"7710185389377555725","cover":"/media/simulateur/v-7710185389377555725.webp"},"en":{"quoi":"Y2K & CCD Camera","comptesUS":3}}]},{"nom":"Langues","apps":61,"vuesParVideo":6669,"top":[{"nom":"HelloTalk","logo":"/media/simulateur/hellotalk.jpg","quoi":"Apprendre une langue","comptes":162,"comptesFR":0,"videosSemaine":1031,"vues30":50716594,"pw":{"vues":51,"argent":[130,180]},"videos":[{"video":"7709072097460440350","vues":"2,3 M","compte":"citi3650","cover":"/media/simulateur/v-7709072097460440350.webp"},{"video":"7709722464292457759","vues":"1,9 M","compte":"citi3650","cover":"/media/simulateur/v-7709722464292457759.webp"},{"video":"7712378538023816478","vues":"1,9 M","compte":"elizabethanderson713","cover":"/media/simulateur/v-7712378538023816478.webp"}],"meilleure":{"vues":"2,3 M","compte":"citi3650","video":"7709072097460440350","cover":"/media/simulateur/v-7709072097460440350.webp"},"en":{"quoi":"Language Learning","comptesUS":40}},{"nom":"Pingo AI","logo":"/media/simulateur/pingo-ai.jpg","quoi":"Parle une langue avec une IA","comptes":147,"comptesFR":0,"videosSemaine":370,"vues30":33090468,"pw":{"vues":33,"argent":[83,120]},"videos":[{"video":"7705992858561563911","vues":"500 k","compte":"dayspanish","cover":"/media/simulateur/v-7705992858561563911.webp"},{"video":"7712312273175317778","vues":"288 k","compte":"dayspanish","cover":"/media/simulateur/v-7712312273175317778.webp"},{"video":"7708769313393511687","vues":"246 k","compte":"englishgurukat","cover":"/media/simulateur/v-7708769313393511687.webp"}],"meilleure":{"vues":"500 k","compte":"dayspanish","video":"7705992858561563911","cover":"/media/simulateur/v-7705992858561563911.webp"},"en":{"quoi":"Speak a language with AI","comptesUS":49}},{"nom":"Praktika","logo":"/media/simulateur/praktika.jpg","quoi":"L'anglais avec un prof IA","comptes":134,"comptesFR":7,"videosSemaine":773,"vues30":29317342,"pw":{"vues":29,"argent":[73,100]},"videos":[{"video":"7711083934687251713","vues":"4 k","compte":"corporate.daily","cover":"/media/simulateur/v-7711083934687251713.webp"}],"meilleure":{"vues":"4 k","compte":"corporate.daily","video":"7711083934687251713","cover":"/media/simulateur/v-7711083934687251713.webp"},"en":{"quoi":"English with an AI tutor","comptesUS":1}}]},{"nom":"Études","apps":88,"vuesParVideo":4542,"top":[{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":156,"comptesFR":5,"videosSemaine":398,"vues30":57360779,"pw":{"vues":57,"argent":[300,500]},"videos":[{"video":"7705081015563242784","vues":"4,1 M","compte":"consiglibyalice1","cover":"/media/simulateur/v-7705081015563242784.webp"},{"video":"7712970630651497749","vues":"1,4 M","compte":"alejandrogmt7","cover":"/media/simulateur/v-7712970630651497749.webp"},{"video":"7708844192071421202","vues":"500 k","compte":"thepovdoctor","cover":"/media/simulateur/v-7708844192071421202.webp"}],"meilleure":{"vues":"4,1 M","compte":"consiglibyalice1","video":"7705081015563242784","cover":"/media/simulateur/v-7705081015563242784.webp"},"en":{"quoi":"AI Study & Homework","comptesUS":3}},{"nom":"Astra AI","logo":"/media/simulateur/astra-ai.jpg","quoi":"Tes cours en fiches, par IA","comptes":290,"comptesFR":6,"videosSemaine":587,"vues30":43889191,"pw":{"vues":44,"argent":[110,150]},"videos":[{"video":"7713671437583781142","vues":"20 k","compte":"study.with.phiphi","cover":"/media/simulateur/v-7713671437583781142.webp"},{"video":"7707397407427841301","vues":"13 k","compte":"ziad.studies.engi","cover":"/media/simulateur/v-7707397407427841301.webp"},{"video":"7711096490034269460","vues":"7 k","compte":"ziad.studies.engi","cover":"/media/simulateur/v-7711096490034269460.webp"}],"meilleure":{"vues":"20 k","compte":"study.with.phiphi","video":"7713671437583781142","cover":"/media/simulateur/v-7713671437583781142.webp"},"en":{"quoi":"Turns your notes into study sets","comptesUS":0}},{"nom":"Diane AI","logo":"/media/simulateur/diane-ai.jpg","quoi":"Révisions des concours de santé","comptes":62,"comptesFR":60,"videosSemaine":264,"vues30":5548070,"pw":{"vues":5.5,"argent":[60]},"videos":[{"video":"7708731515743604001","vues":"72 k","compte":"el1ott_lapt","cover":"/media/simulateur/v-7708731515743604001.webp"},{"video":"7708880770324024608","vues":"65 k","compte":"fantine.diane","cover":"/media/simulateur/v-7708880770324024608.webp"},{"video":"7709067486318087456","vues":"65 k","compte":"arthur_studydoc","cover":"/media/simulateur/v-7709067486318087456.webp"}],"meilleure":{"vues":"72 k","compte":"el1ott_lapt","video":"7708731515743604001","cover":"/media/simulateur/v-7708731515743604001.webp"},"en":{"quoi":"Med school exam prep","comptesUS":2}}]},{"nom":"Foi","apps":34,"vuesParVideo":4871,"top":[{"nom":"Scroll The Bible","logo":"/media/simulateur/scroll-the-bible.jpg","quoi":"La Bible à faire défiler","comptes":31,"comptesFR":0,"videosSemaine":149,"vues30":8126987,"pw":{"vues":8.1,"argent":[500,700]},"videos":[{"video":"7711219585697058062","vues":"824 k","compte":"juless4jesus","cover":"/media/simulateur/v-7711219585697058062.webp"}],"meilleure":{"vues":"824 k","compte":"juless4jesus","video":"7711219585697058062","cover":"/media/simulateur/v-7711219585697058062.webp"},"en":{"quoi":"Scroll the Bible","comptesUS":31}},{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Creed","logo":"/media/simulateur/creed.jpg","quoi":"Un ami IA inspiré de la Bible","comptes":26,"comptesFR":0,"videosSemaine":33,"vues30":10970688,"pw":{"vues":11,"argent":[75,100]},"videos":[{"video":"7713672202016591117","vues":"1,7 M","compte":"victoria.blessed70","cover":"/media/simulateur/v-7713672202016591117.webp"}],"meilleure":{"vues":"1,7 M","compte":"victoria.blessed70","video":"7713672202016591117","cover":"/media/simulateur/v-7713672202016591117.webp"},"en":{"quoi":"Bible-based AI friend","comptesUS":26}}],"topFR":[{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Scroll The Bible","logo":"/media/simulateur/scroll-the-bible.jpg","quoi":"La Bible à faire défiler","comptes":31,"comptesFR":0,"videosSemaine":149,"vues30":8126987,"pw":{"vues":8.1,"argent":[500,700]},"videos":[{"video":"7711219585697058062","vues":"824 k","compte":"juless4jesus","cover":"/media/simulateur/v-7711219585697058062.webp"}],"meilleure":{"vues":"824 k","compte":"juless4jesus","video":"7711219585697058062","cover":"/media/simulateur/v-7711219585697058062.webp"},"en":{"quoi":"Scroll the Bible","comptesUS":31}},{"nom":"Creed","logo":"/media/simulateur/creed.jpg","quoi":"Un ami IA inspiré de la Bible","comptes":26,"comptesFR":0,"videosSemaine":33,"vues30":10970688,"pw":{"vues":11,"argent":[75,100]},"videos":[{"video":"7713672202016591117","vues":"1,7 M","compte":"victoria.blessed70","cover":"/media/simulateur/v-7713672202016591117.webp"}],"meilleure":{"vues":"1,7 M","compte":"victoria.blessed70","video":"7713672202016591117","cover":"/media/simulateur/v-7713672202016591117.webp"},"en":{"quoi":"Bible-based AI friend","comptesUS":26}}]}],"tout":{"top":[{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":156,"comptesFR":5,"videosSemaine":398,"vues30":57360779,"pw":{"vues":57,"argent":[300,500]},"videos":[{"video":"7705081015563242784","vues":"4,1 M","compte":"consiglibyalice1","cover":"/media/simulateur/v-7705081015563242784.webp"},{"video":"7712970630651497749","vues":"1,4 M","compte":"alejandrogmt7","cover":"/media/simulateur/v-7712970630651497749.webp"},{"video":"7708844192071421202","vues":"500 k","compte":"thepovdoctor","cover":"/media/simulateur/v-7708844192071421202.webp"}],"meilleure":{"vues":"4,1 M","compte":"consiglibyalice1","video":"7705081015563242784","cover":"/media/simulateur/v-7705081015563242784.webp"},"en":{"quoi":"AI Study & Homework","comptesUS":3}},{"nom":"HelloTalk","logo":"/media/simulateur/hellotalk.jpg","quoi":"Apprendre une langue","comptes":162,"comptesFR":0,"videosSemaine":1031,"vues30":50716594,"pw":{"vues":51,"argent":[130,180]},"videos":[{"video":"7709072097460440350","vues":"2,3 M","compte":"citi3650","cover":"/media/simulateur/v-7709072097460440350.webp"},{"video":"7709722464292457759","vues":"1,9 M","compte":"citi3650","cover":"/media/simulateur/v-7709722464292457759.webp"},{"video":"7712378538023816478","vues":"1,9 M","compte":"elizabethanderson713","cover":"/media/simulateur/v-7712378538023816478.webp"}],"meilleure":{"vues":"2,3 M","compte":"citi3650","video":"7709072097460440350","cover":"/media/simulateur/v-7709072097460440350.webp"},"en":{"quoi":"Language Learning","comptesUS":40}}],"topFR":[{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Rizz App","logo":"/media/simulateur/rizz-app.jpg","quoi":"Réponses de drague par IA","comptes":131,"comptesFR":4,"videosSemaine":392,"vues30":49125466,"pw":{"vues":49,"argent":[120,170]},"videos":[{"video":"7710007654617189665","vues":"899 k","compte":"speakingtexts","cover":"/media/simulateur/v-7710007654617189665.webp"},{"video":"7710282105598545165","vues":"697 k","compte":"textgone","cover":"/media/simulateur/v-7710282105598545165.webp"},{"video":"7707433655513271584","vues":"644 k","compte":"cookie.text","cover":"/media/simulateur/v-7707433655513271584.webp"}],"meilleure":{"vues":"899 k","compte":"speakingtexts","video":"7710007654617189665","cover":"/media/simulateur/v-7710007654617189665.webp"},"en":{"quoi":"AI texting replies","comptesUS":67}}]}};

    const RADAR = 1156;
    const NSP = "\u00A0";
    const NB = " ";
    const STEPS = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000];
    const QUICK = [1000, 3000, 5000, 10000];
    const TIMES = [
      { v: 30, l: $T("30 min", "30 min"), n: 3 },
      { v: 60, l: $T("1 h", "1 hr"), n: 6 },
      { v: 120, l: $T("2 h", "2 hrs"), n: 12 },
      { v: 180, l: $T("3 h +", "3+ hrs"), n: 18 }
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
      app: 0, vidV: null, vidOpen: false, vidClosing: false, leaving: false,
      armed: rm, cp: 0, picked: null, ripple: null, seen: {}, originY: 450
    };
    this.rootRef = (el) => { this.rootEl = el; };
    this.vidRef = (el) => {
      if (el && !this.vidFocused) { this.vidFocused = true; try { el.focus({ preventScroll: true }); } catch (e) {} }
    };
    this.onKey = (e) => {
      if (e.key !== "Escape") return;
      if (this.state.vidOpen) this.closeVid();
    };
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
      step: target, leaving: false, armed: this.rm, vidOpen: false, vidClosing: false,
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

  // La meilleure vidéo de l'app en clair (écran Résultat), dans une fenêtre : croix, fond ou Échap la ferment.
  openVid(v) {
    try { this.lastFocus = document.activeElement; } catch (e) {}
    this.vidFocused = false;
    this.setState({ vidOpen: true, vidClosing: false, vidV: v });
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
      apps = (this.state.market === "FR" ? DATA.tout.topFR : DATA.tout.top).map((a) => this.local(a, null));
      vpv = 7400;
      total = RADAR;
      label = null;
      nicheNames = [];
    } else {
      const n = DATA.niches.find((x) => x.nom === this.state.niche) || DATA.niches[1];
      apps = (this.state.market === "FR" && n.topFR ? n.topFR : n.top).map((a) => this.local(a, n.nom));
      vpv = n.vuesParVideo;
      total = n.apps;
      label = n.nom;
      nicheNames = [n.nom];
    }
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
    const s = this.state;
    const lo = s.amount / 3.5 * 1000;
    const hi = s.amount / 2.5 * 1000;
    // Même calcul que /plan et que la page mobile (07/12) : arrondi au plus proche, jamais moins de 2 vidéos par jour
    // (la garantie se joue à 2 vidéos par jour pendant 30 jours) ; 10 min par vidéo, sans montrer son visage.
    const raw = Math.round(lo / info.vpv / 30);
    const mn = Math.max(2, raw);
    const mx = Math.max(mn, Math.round(hi / info.vpv / 30));
    // Temps conseillé : moyenne(mini, maxi) × 10 min, arrondi à la demi-heure.
    const tmin = Math.max(30, Math.round(((mn + mx) / 2 * 10) / 30) * 30);
    const cap = Math.floor(s.time / 10);
    const manque = Math.max(0, mn - cap), manqueMax = Math.max(0, mx - cap);
    // Ses comptes à lui : ce qu'il poste lui-même, 3 vidéos par compte (même règle que /plan, 07/12).
    const comptes = Math.max(1, Math.ceil(Math.min(mx, cap) / 3));
    // Un créateur payé fait 2 vidéos par jour, à 5 € la vidéo.
    const crea = Math.ceil(manque / 2), creaMax = Math.ceil(manqueMax / 2);
    const cout = manque * 5 * 30, coutMax = manqueMax * 5 * 30;
    // « Plus de 500 € » : sans plafond ; « 100 à 500 € » : les créateurs doivent tenir dans 500 €.
    const cas = manque === 0 ? "A" : s.budget === "gt500" || (s.budget === "100-500" && cout <= 500) ? "B" : "C";
    return { lo: lo, hi: hi, raw: raw, mn: mn, mx: mx, comptes: comptes, tmin: tmin, cap: cap, manque: manque, manqueMax: manqueMax, crea: crea, creaMax: creaMax, cout: cout, coutMax: coutMax, cas: cas, perAcc: Math.max(1, Math.ceil(Math.min(mx, cap) / comptes)) };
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
    // Le test de prix (06/12/2026, src/ab.js) : « 19 » montre le mensuel à 19,99 € et l’annuel à 239,88 € ; sans prop (la
    // maquette), les prix d’avant. Le pré-rendu passe `prix: null` : les prix y sont cachés, le JS les montre au bras près.
    const prixP = this.props || {};
    const p19 = prixP.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    const pAn = p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const pVis = prixP.prix === null ? 'hidden' : 'visible';
    const pSans = $T('{p} par mois, sans engagement', "{p} a month, no commitment", { p: pMois });
    const pNum = p19 ? $T('19,99', "19.99") : $T('29,99', "29.99");
    const s = this.state;
    const pw = this.props.paywall ?? true;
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

    // Ce qu'on reçoit, avec les mots du paywall D de /plan : le site (le prompt), quoi poster chaque jour, la garantie.
    // En France, l'idée n° 1 (Deengo) n'a pas de page prête : on monte son site avec le pas à pas.
    const vidsTxt = P.mn === P.mx ? String(P.mn) : $T("{a} à {b}", "{a} to {b}", { a: P.mn, b: P.mx });
    const tonTemps = s.time === 60 ? $T("ton heure", "your hour") : $T("tes {d}", "your {d}", { d: fmtDur(s.time) });
    const creaRange = P.crea === P.creaMax ? String(P.crea) : $T("{a} à {b}", "{a} to {b}", { a: P.crea, b: P.creaMax });
    const planSteps = [
      s.market === "FR"
        ? { lab: $T("Aujourd’hui", "Today"), main: $T("Tu montes ton site, à ton nom", "You build your site, under your name"), sub: $T("Avec le pas à pas, Stripe encaisse pour toi.", "With the step-by-step guide, Stripe collects for you.") }
        : { lab: $T("Aujourd’hui", "Today"), main: $T("Tu copies son site, à ton nom", "You copy their site, under your name"), sub: $T("Notre prompt refait sa page d’accueil, Stripe encaisse pour toi.", "Our prompt rebuilds their homepage, Stripe collects for you.") },
      P.manque === 0
        ? { lab: $T("Chaque jour", "Every day"), main: $T("Tu postes {v} vidéos, sans visage", "You post {v} videos, no face", { v: vidsTxt }),
            sub: s.market === "US" ? $T("On te dit quoi poster, et comment poster aux États-Unis.", "We tell you what to post, and how to post in the US.") : $T("On te dit quoi poster. 10 min par vidéo, ça tient dans {t}.", "We tell you what to post. 10 min per video, it fits in {t}.", { t: tonTemps }) }
        : { lab: $T("Chaque jour", "Every day"), main: $T("Tu postes {v} vidéos par jour", "You post {v} videos a day", { v: vidsTxt }),
            sub: P.creaMax === 1
              ? $T("{n} dans {t}, sans visage. Un créateur payé fait le reste.", "{n} in {t}, no face. One paid creator does the rest.", { n: P.cap, t: tonTemps })
              : $T("{n} dans {t}, sans visage. {c} créateurs payés font le reste.", "{n} in {t}, no face. {c} paid creators do the rest.", { n: P.cap, t: tonTemps, c: creaRange }) },
      { lab: $T("Jour 30", "Day 30"), main: $T("Rien vendu ? Remboursé {m}", "Nothing sold? Refunded {m}", { m: "+" + NB + (en ? "$100" : "100" + NB + "€") }), sub: $T("2 vidéos par jour pendant 30 jours, liens à l’appui.", "2 videos a day for 30 days, with your links as proof."), acc: true },
    ].map((e, k) => Object.assign({}, e, { line: k < 2, mainCls: "kp-stm" + (e.acc ? " is-acc" : "") }));
    const V = fmtVues(P.lo, P.hi);

    // Les apps, en cartes côte à côte : chacune avec sa meilleure vidéo, ses vues par mois et l'argent estimé (comme le paywall D).
    // En mode paywall, seule la première est en clair ; rien des autres n'est chargé.
    // Vues par mois arrondies vers le bas, comme le paywall D de /plan (67 681 351 -> 67 M).
    const big = (n) => n >= 1e6 ? (en ? NUM(String(Math.floor(n / 1e6))) + "M" : Math.floor(n / 1e6) + NB + "M") : n >= 1e3 ? Math.floor(n / 1e3) + (en ? "K" : NB + "k") : String(n);
    // L'argent estimé, comme le paywall D (07/12/2026) : vues par mois × 2,50 à 3,50 € pour 1 000 vues.
    // 170 à 240 k€ au-delà de 100 k€ (à 10 k€ près), 26 à 36 k€ au-delà de 10 k€, sinon à 100 € près.
    const argent = (v) => {
      const lo = v * 2.5 / 1000, hi = v * 3.5 / 1000;
      if (hi >= 1e4) {
        const st = hi >= 1e5 ? 10 : 1, f = (x) => Math.round(x / 1e3 / st) * st;
        return $T("{m} estimés", "{m} estimated", { m: en ? "$" + f(lo) + "K–$" + f(hi) + "K" : f(lo) + " à " + f(hi) + NB + "k€" });
      }
      const f = (x) => fmtInt(Math.max(100, Math.round(x / 100) * 100));
      return $T("{m} estimés", "{m} estimated", { m: en ? "$" + f(lo) + "–$" + f(hi) : f(lo) + " à " + f(hi) + NB + "€" });
    };
    // Vues par mois et argent estimé tels que le paywall D de /plan les affiche (« 67 M de vues par mois, soit 170 à 240 k€
    // estimés ») ; l'argent est repris tel quel du paywall D quand il le donne (a.pw).
    const vuesMois = (a) => a.pw ? a.pw.vues * 1e6 : (a.vues30 || 0);
    const vuesApp = (a) => a.pw ? (en ? a.pw.vues + "M" : String(a.pw.vues).replace(".", ",") + NB + "M") : (a.vues30 ? big(a.vues30) : "—");
    const argentApp = (a) => {
      if (!a.pw) return a.vues30 ? argent(a.vues30) : "";
      const lo = a.pw.argent[0], hi = a.pw.argent[1];
      return $T("{m} estimés", "{m} estimated", { m: en ? (hi ? "$" + lo + "K–$" + hi + "K" : "$" + lo + "K") : (hi ? lo + " à " + hi : lo) + NB + "k€" });
    };
    const vuesLblOf = (v) => v >= 1e6 && !en ? $T("de vues par mois, soit", "views a month, or") : $T("vues par mois, soit", "views a month, or");
    const tot = apps.reduce((n, a) => n + vuesMois(a), 0);
    const totTxt = tot >= 1e6 ? $T("{n} millions de vues", "{n} million views", { n: fmtInt(Math.round(tot / 1e6)) }) : $T("{n} vues", "{n} views", { n: fmtInt(Math.round(tot / 1000) * 1000) });
    const vidOf = (a, h) => ({ video: h.video, vues: h.vues, compte: h.compte, app: a.nom });
    const cards = apps.map((a, i) => {
      const b = a.meilleure;
      return {
        isApp: true, isMore: false, cls: "",
        d: "animation-delay: " + (300 + i * 90) + "ms",
        cover: b && b.cover ? bg(b.cover) : "",
        hasBest: !!b, best: b ? NUM(String(b.vues)) : "", bestUnit: b ? (/M$/.test(String(b.vues)) && !en ? $T("de vues", "views") : $T("vues", "views")) : "",
        playAria: $T("{v} sur la meilleure vidéo de {a} : la regarder", "{v} on {a}'s best video: watch it", { v: b ? vuesLabel(b.vues) : "", a: a.nom }),
        play: () => { if (b) this.openVid(vidOf(a, b)); },
        bg: bg(a.logo), logoAlt: $T("Logo de {a}", "{a} logo", { a: a.nom }), nom: a.nom, quoi: a.quoi || "",
        vues: vuesApp(a), vuesLbl: vuesLblOf(vuesMois(a)),
        argent: argentApp(a),
        btnCls: "sw-btn-primary",
        go: () => this.go(9, { app: i })
      };
    });
    const restApps = Math.max(0, info.total - nApps);
    const more = {
      d: "animation-delay: " + (300 + nApps * 90) + "ms",
      txt: "+" + NB + fmtInt(restApps) + " " + (info.label ? $T("autres apps en {n}", "other apps in {n}", { n: trd(info.label) }) : $T("autres apps sur le Radar", "other apps on the Radar")),
      logos: info.others.slice(0, 3).map((src, j) => ({ st: bg(src) + "; margin-left: " + (j ? -14 : 0) + "px; z-index: " + (3 - j) + ";" }))
    };

    // L'app : son nom, ses vues par mois, l'argent estimé, ses vidéos les plus vues.
    const ai = Math.min(s.app, nApps - 1);
    const A = apps[ai];
    const vids0 = A.videos && A.videos.length ? A.videos.slice(0, 3)
      : (A.meilleure ? [{ video: A.meilleure.video, vues: A.meilleure.vues, compte: A.meilleure.compte, cover: A.meilleure.cover }] : []);
    const VV = s.vidV;

    return {
      pMois, pVis, pSans, pNum,
      paywall: pw,
      // « App suivante » seulement s'il y en a une autre dans la niche.
      filmNext: nApps > 1,
      rootRef: this.rootRef,
      restart: () => this.go(1),
      back: () => this.back(),
      next: () => this.next(),
      segs: segs,
      q1w: q1w, q2w: q2w, q3w: q3w, q4w: q4w, q5w: q5w, q6w: q6w,
      progNow: String(Math.min(step, 6)),
      backCls: backOn ? "" : "is-hidden",
      backHidden: backOn ? "false" : "true",
      backTab: backOn ? 0 : -1,
      backLabel: step === 9 ? $T("Retour aux apps", "Back to the apps") : $T("Question précédente", "Previous question"),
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
      foundTxt: $T("{a} sort en tête", "{a} comes out on top", { a: apps[0].nom }),
      burst: s.cp >= 3,
      coreCls: s.cp >= 3 ? "is-burst" : "",
      parts: PARTS,
      barNow: String(s.cp >= 3 ? 100 : s.cp >= 1 ? 50 : 10),

      planTitre: $T("Ton plan pour {m} par mois", "Your plan for {m} a month", { m: en ? money(s.amount) : fmtInt(s.amount).split(NSP).join(NB) + NB + "€" }),
      planSteps: planSteps,
      appsTitle: nApps > 1 ? $T("Ces apps font {v} par mois", "These apps get {v} a month", { v: totTxt }) : $T("Cette app fait {v} par mois", "This app gets {v} a month", { v: totTxt }),
      cards: cards,
      cardsCols: "grid-template-columns: repeat(" + cards.length + ", minmax(0, 300px));",
      moreOn: restApps > 0,
      more: more,

      s9Key: "s9-" + ai,
      app: {
        bg: bg(A.logo), nom: A.nom, logoAlt: $T("Logo de {a}", "{a} logo", { a: A.nom }), quoi: A.quoi || "",
        vues: vuesApp(A), vuesLbl: vuesLblOf(vuesMois(A)),
        argent: argentApp(A),
        vidsAria: $T("Les vidéos de {a}", "Videos for {a}", { a: A.nom }),
        vids: vids0.map((h, i) => ({
          cover: h.cover ? bg(h.cover) : "",
          vues: vuesLabel(h.vues), compte: "@" + h.compte,
          aria: $T("Vidéo de @{c}, {v} : la regarder", "Video by @{c}, {v}: watch it", { c: h.compte, v: vuesLabel(h.vues) }),
          play: () => this.openVid(vidOf(A, h)),
          d: "animation-delay: " + (200 + i * 90) + "ms"
        })),
      },
      nextApp: () => this.go(9, { app: (ai + 1) % nApps }),
      toPlan: () => this.go(8),

      vidOpen: s.vidOpen && !!VV,
      vidCls: s.vidClosing ? "is-closing" : "",
      vidRef: this.vidRef,
      closeVid: () => this.closeVid(),
      best: VV ? {
        embed: embed(VV.video, true), label: $T("Vidéo de {a}", "Video for {a}", { a: VV.app }),
        title: $T("Vidéo TikTok de @{c} pour {a}", "TikTok video by @{c} for {a}", { c: VV.compte, a: VV.app }),
        views: vuesLabel(VV.vues), compte: VV.compte, url: profile(VV.compte)
      } : { embed: "", label: "", title: "", views: "", compte: "", url: "" }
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
                        $h("span", { "aria-hidden": "true", "class": "kp-tbars" },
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
                    $t($v.foundTxt)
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
            $h("main", { "class": "kp-r8" },
              $h("section", { "class": "kp-r8l", "aria-labelledby": "plan-titre" },
                $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "left: 40%; top: 46%; width: 620px; height: 520px;" }),
                $h("h1", { "id": "plan-titre", "class": "kp-in kp-r8t", "style": "animation-delay: 80ms;" },
                  $t($v.planTitre)
                ),
                $h("ol", { "class": "kp-in kp-fr", "style": "animation-delay: 160ms;" },
                  ($l($v.planSteps)).map((e) => [
                    $h("li", { "class": "kp-st" },
                      (e?.line) ? [
                        $h("span", { "aria-hidden": "true", "class": "kp-stln" })
                      ] : null,
                      $h("span", { "aria-hidden": "true", "class": "kp-stdot" }),
                      $h("span", { "class": "kp-stb" },
                        $h("span", { "class": "kp-stlab" },
                          $t(e?.lab)
                        ),
                        $h("span", { "class": e?.mainCls },
                          $t(e?.main)
                        ),
                        $h("span", { "class": "kp-sts" },
                          $t(e?.sub)
                        )
                      )
                    )
                  ])
                )
              ),
              $h("section", { "class": "kp-r8r", "aria-labelledby": "apps-titre" },
                $h("h2", { "id": "apps-titre", "class": "kp-in", "style": "margin: 0; max-width: 820px; font-family: var(--font-display); font-size: clamp(32px, 4.6vh, 44px); line-height: 1.08; font-weight: 700; letter-spacing: -0.04em; color: var(--ink); text-wrap: balance; animation-delay: 220ms;" },
                  $t($v.appsTitle)
                ),
                $h("ul", { "class": "kp-acards", "style": $v.cardsCols },
                  ($l($v.cards)).map((c) => [
                    $h("li", { "class": `kp-acard kp-in ${$t(c?.cls)}`, "style": c?.d },
                      (c?.isApp) ? [
                        $h("div", { "class": "kp-acin" },
                          $h("button", { "type": "button", "class": "kp-acover kp-img", "aria-label": c?.playAria, "onClick": c?.play, "style": c?.cover },
                            $h("span", { "aria-hidden": "true", "class": "kp-afade" }),
                            (c?.hasBest) ? [
                              $h("span", { "aria-hidden": "true", "class": "kp-atxt" },
                                $h("span", { "class": "kp-aplay" },
                                  $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 2px;" },
                                    $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "#FFFFFF" })
                                  )
                                ),
                                $h("span", null,
                                  $h("strong", { "style": "display: block; font-family: var(--font-display); font-size: 28px; line-height: 1; font-weight: 800; letter-spacing: -0.04em; color: #FFFFFF;" },
                                    $t(c?.best)
                                  ),
                                  $h("span", { "style": "display: block; margin-top: 4px; font-size: 14px; color: rgba(255,255,255,0.86);" },
                                    $t(c?.bestUnit)
                                  )
                                )
                              )
                            ] : null
                          ),
                          $h("div", { "style": "margin-top: 14px; display: flex; align-items: center; gap: 12px; min-width: 0;" },
                            $h("span", { "class": "kp-img", "role": "img", "aria-label": c?.logoAlt, "style": `width: 48px; height: 48px; flex-shrink: 0; border-radius: 13px; box-shadow: 0 0 0 1px #ECEEF2; ${$t(c?.bg)}` }),
                            $h("span", { "style": "min-width: 0;" },
                              $h("strong", { "style": "display: block; font-family: var(--font-display); font-size: 22px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                $t(c?.nom)
                              ),
                              $h("span", { "style": "display: block; margin-top: 3px; font-size: 15px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                                $t(c?.quoi)
                              )
                            )
                          ),
                          $h("p", { "class": "kp-astats kp-vm" },
                            $h("b", null,
                              $t(c?.vues)
                            ),
                            $h("span", null,
                              $h("span", null,
                                $t(c?.vuesLbl)
                              ),
                              $h("span", { "class": "kp-vmm" },
                                $t(c?.argent)
                              )
                            )
                          ),
                          $h("span", { "class": "kp-ctaw", "style": "margin-top: 16px; align-self: center;" },
                            $h("button", { "type": "button", "class": `sw-btn ${$t(c?.btnCls)} kp-cta`, "onClick": c?.go },
                              $T("Voir ses vidéos", "See its videos"),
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
                  ])
                ),
                ($v.moreOn) ? [
                  $h("div", { "class": "kp-aband kp-in", "style": $v.more?.d },
                    $h("span", { "aria-hidden": "true", "style": "display: flex; flex-shrink: 0;" },
                      ($l($v.more?.logos)).map((l) => [
                        $h("span", { "class": "kp-img", "style": `width: 48px; height: 48px; border-radius: 14px; ${$t(l?.st)}` })
                      ])
                    ),
                    $h("p", { "style": "flex: 1; min-width: 0; margin: 0;" },
                      $h("strong", { "style": "display: block; font-family: var(--font-display); font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; color: #0E0F12;" },
                        $t($v.more?.txt)
                      ),
                      $h("span", { "style": `display: block; margin-top: 4px; font-size: 16px; color: var(--ink-muted); visibility: ${$t($v.pVis)};` },
                        $t($v.pSans)
                      )
                    ),
                    $h("span", { "class": "kp-ctaw", "style": "flex-shrink: 0;" },
                      $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "href": $p("/inscription") },
                        $T("Lancer mon idée", "Launch my idea"),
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
            )
          ] : null,
          ($v.isStep9) ? [
            $h("main", { "key": $v.s9Key, "class": "kp-r9" },
              $h("section", { "class": "kp-r9l", "aria-labelledby": "app-titre" },
                $h("span", { "aria-hidden": "true", "class": "kp-halo", "style": "left: 30%; top: 30%; width: 560px; height: 460px;" }),
                $h("span", { "class": "kp-in kp-img", "role": "img", "aria-label": $v.app?.logoAlt, "style": `position: relative; width: 88px; height: 88px; border-radius: 22px; box-shadow: 0 0 0 1px #ECEEF2, 0 18px 40px rgba(16,24,40,0.12); animation-name: sim-kp-popin; animation-duration: .8s; ${$t($v.app?.bg)}` }),
                $h("h1", { "id": "app-titre", "class": "kp-in", "style": "position: relative; margin: clamp(16px, 2.8vh, 28px) 0 0; font-family: var(--font-display); font-size: clamp(48px, 7vh, 64px); line-height: 1; font-weight: 700; letter-spacing: -0.045em; color: var(--ink); animation-delay: 100ms;" },
                  $t($v.app?.nom)
                ),
                $h("p", { "class": "kp-in", "style": "position: relative; margin: 12px 0 0; font-size: 20px; line-height: 1.35; color: var(--ink-muted); animation-delay: 160ms;" },
                  $t($v.app?.quoi)
                ),
                $h("p", { "class": "kp-r9s kp-vm is-lg kp-in", "style": "animation-delay: 220ms;" },
                  $h("b", null,
                    $t($v.app?.vues)
                  ),
                  $h("span", null,
                    $h("span", null,
                      $t($v.app?.vuesLbl)
                    ),
                    $h("span", { "class": "kp-vmm" },
                      $t($v.app?.argent)
                    )
                  )
                ),
                $h("div", { "class": "kp-r9b kp-in", "style": "animation-delay: 300ms;" },
                  ($v.filmNext) ? [
                    $h("span", { "class": "kp-ctaw" },
                      $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kp-cta", "onClick": $v.nextApp },
                        $T("App suivante", "Next app"),
                        $h("span", { "class": "sw-btn-tile" },
                          $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    )
                  ] : null,
                  $h("button", { "type": "button", "class": "kp-quiet", "onClick": $v.toPlan, "style": "margin-left: -16px;" },
                    $T("Retour aux apps", "Back to the apps")
                  )
                )
              ),
              $h("ul", { "class": "kp-r9v", "aria-label": $v.app?.vidsAria },
                ($l($v.app?.vids)).map((h) => [
                  $h("li", { "class": "kp-r9c kp-in", "style": h?.d },
                    $h("button", { "type": "button", "class": "kp-acover kp-img", "aria-label": h?.aria, "aria-haspopup": "dialog", "onClick": h?.play, "style": h?.cover },
                      $h("span", { "aria-hidden": "true", "class": "kp-afade" }),
                      $h("span", { "aria-hidden": "true", "class": "kp-r9play" },
                        $h("svg", { "width": "22", "height": "22", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 3px;" },
                          $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "#FFFFFF" })
                        )
                      ),
                      $h("span", { "aria-hidden": "true", "class": "kp-atxt", "style": "flex-direction: column; align-items: flex-start; gap: 4px; padding: 18px;" },
                        $h("strong", { "style": "font-family: var(--font-display); font-size: 28px; line-height: 1; font-weight: 800; letter-spacing: -0.035em; color: #FFFFFF;" },
                          $t(h?.vues)
                        ),
                        $h("span", { "style": "max-width: 100%; font-size: 16px; color: rgba(255,255,255,0.88); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                          $t(h?.compte)
                        )
                      )
                    )
                  )
                ])
              )
            )
          ] : null
        ),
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
