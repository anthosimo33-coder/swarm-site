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
    const DATA = {"releve":"07/12/2026","releveUS":"01/12/2026","niches":[{"nom":"Social et loisirs","apps":200,"vuesParVideo":10460,"top":[{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Rizz App","logo":"/media/simulateur/rizz-app.jpg","quoi":"Réponses de drague par IA","comptes":131,"comptesFR":4,"videosSemaine":392,"vues30":49125466,"pw":{"vues":49,"argent":[120,170]},"videos":[{"video":"7710007654617189665","vues":"899 k","compte":"speakingtexts","cover":"/media/simulateur/v-7710007654617189665.webp"},{"video":"7710282105598545165","vues":"697 k","compte":"textgone","cover":"/media/simulateur/v-7710282105598545165.webp"},{"video":"7707433655513271584","vues":"644 k","compte":"cookie.text","cover":"/media/simulateur/v-7707433655513271584.webp"}],"meilleure":{"vues":"899 k","compte":"speakingtexts","video":"7710007654617189665","cover":"/media/simulateur/v-7710007654617189665.webp"},"en":{"quoi":"AI texting replies","comptesUS":67}},{"nom":"Plug AI","logo":"/media/simulateur/plug-ai.jpg","quoi":"Note chaque message de ta drague","comptes":204,"comptesFR":18,"videosSemaine":514,"vues30":29111937,"pw":{"vues":29,"argent":[73,100]},"videos":[{"video":"7709131509055245589","vues":"541 k","compte":"reverserizzler","cover":"/media/simulateur/v-7709131509055245589.webp"},{"video":"7708886080107384095","vues":"518 k","compte":"animalchaos281","cover":"/media/simulateur/v-7708886080107384095.webp"},{"video":"7709278517531381022","vues":"514 k","compte":"animalchaos281","cover":"/media/simulateur/v-7709278517531381022.webp"}],"meilleure":{"vues":"541 k","compte":"reverserizzler","video":"7709131509055245589","cover":"/media/simulateur/v-7709131509055245589.webp"},"en":{"quoi":"Rates every text you send","comptesUS":67}}],"topFR":[{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Rizz App","logo":"/media/simulateur/rizz-app.jpg","quoi":"Réponses de drague par IA","comptes":131,"comptesFR":4,"videosSemaine":392,"vues30":49125466,"pw":{"vues":49,"argent":[120,170]},"videos":[{"video":"7710007654617189665","vues":"899 k","compte":"speakingtexts","cover":"/media/simulateur/v-7710007654617189665.webp"},{"video":"7710282105598545165","vues":"697 k","compte":"textgone","cover":"/media/simulateur/v-7710282105598545165.webp"},{"video":"7707433655513271584","vues":"644 k","compte":"cookie.text","cover":"/media/simulateur/v-7707433655513271584.webp"}],"meilleure":{"vues":"899 k","compte":"speakingtexts","video":"7710007654617189665","cover":"/media/simulateur/v-7710007654617189665.webp"},"en":{"quoi":"AI texting replies","comptesUS":67}}]},{"nom":"Santé et physique","apps":116,"vuesParVideo":4598,"top":[{"nom":"PSL","logo":"/media/simulateur/psl.jpg","quoi":"Coach looksmaxxing","comptes":64,"comptesFR":0,"videosSemaine":336,"vues30":56689172,"pw":{"vues":57,"argent":[140,200]},"videos":[{"video":"7712970672976268557","vues":"815 k","compte":"vitobsso","cover":"/media/simulateur/v-7712970672976268557.webp"},{"video":"7705449143254207766","vues":"258 k","compte":"gatiscclips","cover":"/media/simulateur/v-7705449143254207766.webp"}],"meilleure":{"vues":"815 k","compte":"vitobsso","video":"7712970672976268557","cover":"/media/simulateur/v-7712970672976268557.webp"},"en":{"quoi":"Looksmax & Ascend","comptesUS":33}},{"nom":"mise","logo":"/media/simulateur/mise.jpg","quoi":"Repas simples et pas chers","comptes":132,"comptesFR":51,"videosSemaine":616,"vues30":33986770,"pw":{"vues":34,"argent":[85,120]},"videos":[{"video":"7705702518604582162","vues":"81 k","compte":"mise_ae","cover":"/media/simulateur/v-7705702518604582162.webp"},{"video":"7707627923339037985","vues":"63 k","compte":"kamile.eats","cover":"/media/simulateur/v-7707627923339037985.webp"},{"video":"7708847278500482337","vues":"45 k","compte":"venteauto78500","cover":"/media/simulateur/v-7708847278500482337.webp"}],"meilleure":{"vues":"81 k","compte":"mise_ae","video":"7705702518604582162","cover":"/media/simulateur/v-7705702518604582162.webp"},"en":{"quoi":"Simple, cheap meal plans","comptesUS":22}},{"nom":"Exposr","logo":"/media/simulateur/exposr.jpg","quoi":"Scanne les ingrédients toxiques","comptes":10,"comptesFR":0,"videosSemaine":4,"vues30":23403280,"pw":{"vues":23,"argent":[59,82]},"videos":[{"video":"7714511004607974687","vues":"6,4 M","compte":"exposrfoodapp","cover":"/media/simulateur/v-7714511004607974687.webp"},{"video":"7710805757679111437","vues":"5,6 M","compte":"exposrfoodapp","cover":"/media/simulateur/v-7710805757679111437.webp"},{"video":"7708234474366061855","vues":"3,8 M","compte":"exposrfoodapp","cover":"/media/simulateur/v-7708234474366061855.webp"}],"meilleure":{"vues":"6,4 M","compte":"exposrfoodapp","video":"7714511004607974687","cover":"/media/simulateur/v-7714511004607974687.webp"},"en":{"quoi":"Scans food for toxic ingredients","comptesUS":10}}]},{"nom":"Side hustle","apps":74,"vuesParVideo":1405,"top":[{"nom":"SideShift","logo":"/media/simulateur/sideshift.jpg","quoi":"Missions UGC payées","comptes":181,"comptesFR":18,"videosSemaine":937,"vues30":28337060,"pw":{"vues":28,"argent":[100,500]},"videos":[{"video":"7710695480325311765","vues":"6,1 M","compte":"prankswithgenn_","cover":"/media/simulateur/v-7710695480325311765.webp"},{"video":"7705866629313252609","vues":"2,8 M","compte":"kingspranks","cover":"/media/simulateur/v-7705866629313252609.webp"},{"video":"7712028053731429665","vues":"472 k","compte":"fernandaj_ugc","cover":"/media/simulateur/v-7712028053731429665.webp"}],"meilleure":{"vues":"6,1 M","compte":"prankswithgenn_","video":"7710695480325311765","cover":"/media/simulateur/v-7710695480325311765.webp"},"en":{"quoi":"Paid UGC gigs","comptesUS":47}},{"nom":"Wyndy","logo":"/media/simulateur/wyndy.jpg","quoi":"Baby-sitting de confiance","comptes":75,"comptesFR":0,"videosSemaine":210,"vues30":14819744,"pw":{"vues":15,"argent":[150,155]},"videos":[{"video":"7715196321803619598","vues":"754 k","compte":"ckirbsss","cover":"/media/simulateur/v-7715196321803619598.webp"},{"video":"7710778750035610893","vues":"479 k","compte":"babysittingwithalayna","cover":"/media/simulateur/v-7710778750035610893.webp"},{"video":"7714817867388095774","vues":"200 k","compte":"wyndy.viv","cover":"/media/simulateur/v-7714817867388095774.webp"}],"meilleure":{"vues":"754 k","compte":"ckirbsss","video":"7715196321803619598","cover":"/media/simulateur/v-7715196321803619598.webp"},"en":{"quoi":"Trusted Babysitting","comptesUS":43}}]},{"nom":"Création de contenu","apps":68,"vuesParVideo":19873,"top":[{"nom":"Higgsfield","logo":"/media/simulateur/higgsfield.jpg","quoi":"Vidéos par IA","comptes":238,"comptesFR":2,"videosSemaine":969,"vues30":221582989,"pw":{"vues":222,"argent":[550,780]},"videos":[{"video":"7707747489402621204","vues":"13,1 M","compte":"mr.porkpie_","cover":"/media/simulateur/v-7707747489402621204.webp"},{"video":"7714060314471353618","vues":"7,6 M","compte":"marcel.monsieur.c","cover":"/media/simulateur/v-7714060314471353618.webp"},{"video":"7713095427444362504","vues":"6,2 M","compte":"marcel.monsieur.c","cover":"/media/simulateur/v-7713095427444362504.webp"}],"meilleure":{"vues":"13,1 M","compte":"mr.porkpie_","video":"7707747489402621204","cover":"/media/simulateur/v-7707747489402621204.webp"},"en":{"quoi":"AI video generation","comptesUS":62}},{"nom":"PixVerse","logo":"/media/simulateur/pixverse.jpg","quoi":"Vidéos par IA en un clic","comptes":88,"comptesFR":18,"videosSemaine":385,"vues30":105395265,"pw":{"vues":105,"argent":[260,370]},"videos":[{"video":"7709474056730512646","vues":"2,3 M","compte":"mermangian","cover":"/media/simulateur/v-7709474056730512646.webp"},{"video":"7713732187241205005","vues":"260 k","compte":"zerovoid7789","cover":"/media/simulateur/v-7713732187241205005.webp"},{"video":"7707452345411554573","vues":"236 k","compte":"user105013417861","cover":"/media/simulateur/v-7707452345411554573.webp"}],"meilleure":{"vues":"2,3 M","compte":"mermangian","video":"7709474056730512646","cover":"/media/simulateur/v-7709474056730512646.webp"},"en":{"quoi":"One-tap AI videos","comptesUS":10}},{"nom":"Kapi Cam","logo":"/media/simulateur/kapi-cam.jpg","quoi":"Appareil photo rétro","comptes":18,"comptesFR":0,"videosSemaine":16,"vues30":21771296,"pw":{"vues":22,"argent":[54,76]},"videos":[{"video":"7710185389377555725","vues":"2,6 M","compte":"isadoravioletta2","cover":"/media/simulateur/v-7710185389377555725.webp"},{"video":"7709869143092235533","vues":"1,2 M","compte":"maioney5","cover":"/media/simulateur/v-7709869143092235533.webp"},{"video":"7707595342304333074","vues":"564 k","compte":"hironhyo","cover":"/media/simulateur/v-7707595342304333074.webp"}],"meilleure":{"vues":"2,6 M","compte":"isadoravioletta2","video":"7710185389377555725","cover":"/media/simulateur/v-7710185389377555725.webp"},"en":{"quoi":"Y2K & CCD Camera","comptesUS":3}}]},{"nom":"Langues","apps":61,"vuesParVideo":6669,"top":[{"nom":"HelloTalk","logo":"/media/simulateur/hellotalk.jpg","quoi":"Apprendre une langue","comptes":162,"comptesFR":0,"videosSemaine":1031,"vues30":50716594,"pw":{"vues":51,"argent":[130,180]},"videos":[{"video":"7709072097460440350","vues":"2,3 M","compte":"citi3650","cover":"/media/simulateur/v-7709072097460440350.webp"},{"video":"7709722464292457759","vues":"1,9 M","compte":"citi3650","cover":"/media/simulateur/v-7709722464292457759.webp"},{"video":"7712378538023816478","vues":"1,9 M","compte":"elizabethanderson713","cover":"/media/simulateur/v-7712378538023816478.webp"}],"meilleure":{"vues":"2,3 M","compte":"citi3650","video":"7709072097460440350","cover":"/media/simulateur/v-7709072097460440350.webp"},"en":{"quoi":"Language Learning","comptesUS":40}},{"nom":"Pingo AI","logo":"/media/simulateur/pingo-ai.jpg","quoi":"Parle une langue avec une IA","comptes":147,"comptesFR":0,"videosSemaine":370,"vues30":33090468,"pw":{"vues":33,"argent":[83,120]},"videos":[{"video":"7705992858561563911","vues":"500 k","compte":"dayspanish","cover":"/media/simulateur/v-7705992858561563911.webp"},{"video":"7712312273175317778","vues":"288 k","compte":"dayspanish","cover":"/media/simulateur/v-7712312273175317778.webp"},{"video":"7708769313393511687","vues":"246 k","compte":"englishgurukat","cover":"/media/simulateur/v-7708769313393511687.webp"}],"meilleure":{"vues":"500 k","compte":"dayspanish","video":"7705992858561563911","cover":"/media/simulateur/v-7705992858561563911.webp"},"en":{"quoi":"Speak a language with AI","comptesUS":49}},{"nom":"Praktika","logo":"/media/simulateur/praktika.jpg","quoi":"L'anglais avec un prof IA","comptes":134,"comptesFR":7,"videosSemaine":773,"vues30":29317342,"pw":{"vues":29,"argent":[73,100]},"videos":[{"video":"7711083934687251713","vues":"4 k","compte":"corporate.daily","cover":"/media/simulateur/v-7711083934687251713.webp"}],"meilleure":{"vues":"4 k","compte":"corporate.daily","video":"7711083934687251713","cover":"/media/simulateur/v-7711083934687251713.webp"},"en":{"quoi":"English with an AI tutor","comptesUS":1}}]},{"nom":"Études","apps":88,"vuesParVideo":4542,"top":[{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":156,"comptesFR":5,"videosSemaine":398,"vues30":57360779,"pw":{"vues":57,"argent":[300,500]},"videos":[{"video":"7705081015563242784","vues":"4,1 M","compte":"consiglibyalice1","cover":"/media/simulateur/v-7705081015563242784.webp"},{"video":"7712970630651497749","vues":"1,4 M","compte":"alejandrogmt7","cover":"/media/simulateur/v-7712970630651497749.webp"},{"video":"7708844192071421202","vues":"500 k","compte":"thepovdoctor","cover":"/media/simulateur/v-7708844192071421202.webp"}],"meilleure":{"vues":"4,1 M","compte":"consiglibyalice1","video":"7705081015563242784","cover":"/media/simulateur/v-7705081015563242784.webp"},"en":{"quoi":"AI Study & Homework","comptesUS":3}},{"nom":"Astra AI","logo":"/media/simulateur/astra-ai.jpg","quoi":"Tes cours en fiches, par IA","comptes":290,"comptesFR":6,"videosSemaine":587,"vues30":43889191,"pw":{"vues":44,"argent":[110,150]},"videos":[{"video":"7713671437583781142","vues":"20 k","compte":"study.with.phiphi","cover":"/media/simulateur/v-7713671437583781142.webp"},{"video":"7707397407427841301","vues":"13 k","compte":"ziad.studies.engi","cover":"/media/simulateur/v-7707397407427841301.webp"},{"video":"7711096490034269460","vues":"7 k","compte":"ziad.studies.engi","cover":"/media/simulateur/v-7711096490034269460.webp"}],"meilleure":{"vues":"20 k","compte":"study.with.phiphi","video":"7713671437583781142","cover":"/media/simulateur/v-7713671437583781142.webp"},"en":{"quoi":"Turns your notes into study sets","comptesUS":0}},{"nom":"Diane AI","logo":"/media/simulateur/diane-ai.jpg","quoi":"Révisions des concours de santé","comptes":62,"comptesFR":60,"videosSemaine":264,"vues30":5548070,"pw":{"vues":5.5,"argent":[60]},"videos":[{"video":"7708731515743604001","vues":"72 k","compte":"el1ott_lapt","cover":"/media/simulateur/v-7708731515743604001.webp"},{"video":"7708880770324024608","vues":"65 k","compte":"fantine.diane","cover":"/media/simulateur/v-7708880770324024608.webp"},{"video":"7709067486318087456","vues":"65 k","compte":"arthur_studydoc","cover":"/media/simulateur/v-7709067486318087456.webp"}],"meilleure":{"vues":"72 k","compte":"el1ott_lapt","video":"7708731515743604001","cover":"/media/simulateur/v-7708731515743604001.webp"},"en":{"quoi":"Med school exam prep","comptesUS":2}}]},{"nom":"Foi","apps":34,"vuesParVideo":4871,"top":[{"nom":"Scroll The Bible","logo":"/media/simulateur/scroll-the-bible.jpg","quoi":"La Bible à faire défiler","comptes":31,"comptesFR":0,"videosSemaine":149,"vues30":8126987,"pw":{"vues":8.1,"argent":[500,700]},"videos":[{"video":"7711219585697058062","vues":"824 k","compte":"juless4jesus","cover":"/media/simulateur/v-7711219585697058062.webp"}],"meilleure":{"vues":"824 k","compte":"juless4jesus","video":"7711219585697058062","cover":"/media/simulateur/v-7711219585697058062.webp"},"en":{"quoi":"Scroll the Bible","comptesUS":31}},{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Creed","logo":"/media/simulateur/creed.jpg","quoi":"Un ami IA inspiré de la Bible","comptes":26,"comptesFR":0,"videosSemaine":33,"vues30":10970688,"pw":{"vues":11,"argent":[75,100]},"videos":[{"video":"7713672202016591117","vues":"1,7 M","compte":"victoria.blessed70","cover":"/media/simulateur/v-7713672202016591117.webp"}],"meilleure":{"vues":"1,7 M","compte":"victoria.blessed70","video":"7713672202016591117","cover":"/media/simulateur/v-7713672202016591117.webp"},"en":{"quoi":"Bible-based AI friend","comptesUS":26}}],"topFR":[{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Scroll The Bible","logo":"/media/simulateur/scroll-the-bible.jpg","quoi":"La Bible à faire défiler","comptes":31,"comptesFR":0,"videosSemaine":149,"vues30":8126987,"pw":{"vues":8.1,"argent":[500,700]},"videos":[{"video":"7711219585697058062","vues":"824 k","compte":"juless4jesus","cover":"/media/simulateur/v-7711219585697058062.webp"}],"meilleure":{"vues":"824 k","compte":"juless4jesus","video":"7711219585697058062","cover":"/media/simulateur/v-7711219585697058062.webp"},"en":{"quoi":"Scroll the Bible","comptesUS":31}},{"nom":"Creed","logo":"/media/simulateur/creed.jpg","quoi":"Un ami IA inspiré de la Bible","comptes":26,"comptesFR":0,"videosSemaine":33,"vues30":10970688,"pw":{"vues":11,"argent":[75,100]},"videos":[{"video":"7713672202016591117","vues":"1,7 M","compte":"victoria.blessed70","cover":"/media/simulateur/v-7713672202016591117.webp"}],"meilleure":{"vues":"1,7 M","compte":"victoria.blessed70","video":"7713672202016591117","cover":"/media/simulateur/v-7713672202016591117.webp"},"en":{"quoi":"Bible-based AI friend","comptesUS":26}}]}],"tout":{"top":[{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Knowunity","logo":"/media/simulateur/knowunity.jpg","quoi":"Révisions avec l'IA","comptes":156,"comptesFR":5,"videosSemaine":398,"vues30":57360779,"pw":{"vues":57,"argent":[300,500]},"videos":[{"video":"7705081015563242784","vues":"4,1 M","compte":"consiglibyalice1","cover":"/media/simulateur/v-7705081015563242784.webp"},{"video":"7712970630651497749","vues":"1,4 M","compte":"alejandrogmt7","cover":"/media/simulateur/v-7712970630651497749.webp"},{"video":"7708844192071421202","vues":"500 k","compte":"thepovdoctor","cover":"/media/simulateur/v-7708844192071421202.webp"}],"meilleure":{"vues":"4,1 M","compte":"consiglibyalice1","video":"7705081015563242784","cover":"/media/simulateur/v-7705081015563242784.webp"},"en":{"quoi":"AI Study & Homework","comptesUS":3}},{"nom":"HelloTalk","logo":"/media/simulateur/hellotalk.jpg","quoi":"Apprendre une langue","comptes":162,"comptesFR":0,"videosSemaine":1031,"vues30":50716594,"pw":{"vues":51,"argent":[130,180]},"videos":[{"video":"7709072097460440350","vues":"2,3 M","compte":"citi3650","cover":"/media/simulateur/v-7709072097460440350.webp"},{"video":"7709722464292457759","vues":"1,9 M","compte":"citi3650","cover":"/media/simulateur/v-7709722464292457759.webp"},{"video":"7712378538023816478","vues":"1,9 M","compte":"elizabethanderson713","cover":"/media/simulateur/v-7712378538023816478.webp"}],"meilleure":{"vues":"2,3 M","compte":"citi3650","video":"7709072097460440350","cover":"/media/simulateur/v-7709072097460440350.webp"},"en":{"quoi":"Language Learning","comptesUS":40}}],"topFR":[{"nom":"Deengo","logo":"/media/simulateur/deengo.jpg","quoi":"Apprendre l'islam","comptes":15,"comptesFR":9,"videosSemaine":46,"vues30":30118538,"pw":{"vues":30,"argent":[75,105]},"videos":[{"video":"7707471743123852575","vues":"2,2 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7707471743123852575.webp"},{"video":"7708945323158261005","vues":"1,4 M","compte":"my.deen.diary4","cover":"/media/simulateur/v-7708945323158261005.webp"},{"video":"7707270367601003778","vues":"1,2 M","compte":"preuvealappuifr","cover":"/media/simulateur/v-7707270367601003778.webp"}],"meilleure":{"vues":"2,2 M","compte":"my.deen.diary4","video":"7707471743123852575","cover":"/media/simulateur/v-7707471743123852575.webp"},"en":{"quoi":"Learn Islam","comptesUS":6}},{"nom":"Wing AI","logo":"/media/simulateur/wing-ai.jpg","quoi":"Ton coach de drague IA","comptes":287,"comptesFR":0,"videosSemaine":722,"vues30":67681351,"pw":{"vues":67,"argent":[170,240]},"videos":[{"video":"7705478897139338504","vues":"4 M","compte":"chat.de.medianoche","cover":"/media/simulateur/v-7705478897139338504.webp"},{"video":"7711853970234314006","vues":"3,4 M","compte":"pixeltales45","cover":"/media/simulateur/v-7711853970234314006.webp"},{"video":"7706592432279899412","vues":"1,5 M","compte":"historias.texteadas","cover":"/media/simulateur/v-7706592432279899412.webp"}],"meilleure":{"vues":"4 M","compte":"chat.de.medianoche","video":"7705478897139338504","cover":"/media/simulateur/v-7705478897139338504.webp"},"en":{"quoi":"Your AI Wingman","comptesUS":109}},{"nom":"Rizz App","logo":"/media/simulateur/rizz-app.jpg","quoi":"Réponses de drague par IA","comptes":131,"comptesFR":4,"videosSemaine":392,"vues30":49125466,"pw":{"vues":49,"argent":[120,170]},"videos":[{"video":"7710007654617189665","vues":"899 k","compte":"speakingtexts","cover":"/media/simulateur/v-7710007654617189665.webp"},{"video":"7710282105598545165","vues":"697 k","compte":"textgone","cover":"/media/simulateur/v-7710282105598545165.webp"},{"video":"7707433655513271584","vues":"644 k","compte":"cookie.text","cover":"/media/simulateur/v-7707433655513271584.webp"}],"meilleure":{"vues":"899 k","compte":"speakingtexts","video":"7710007654617189665","cover":"/media/simulateur/v-7710007654617189665.webp"},"en":{"quoi":"AI texting replies","comptesUS":67}}]}};
    const NICHES = DATA.niches;
    const NNBSP = " ", NBSP = " ";
    const AMOUNTS = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000];
    const QUICK = [1000, 3000, 5000, 10000];
    // 07/12 : une vidéo sans visage = 10 min ; le simulateur compte tout sans visage.
    const MIN_VIDEO = 10;
    const TIMES = [{ v: 30, label: $T("30 min", "30 min"), vids: 3 }, { v: 60, label: $T("1 h", "1 hr"), vids: 6 }, { v: 120, label: $T("2 h", "2 hrs"), vids: 12 }, { v: 180, label: $T("3 h +", "3+ hrs"), vids: 18 }];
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
    // Vues par mois : « 67 M », « 450 k », arrondies vers le bas comme le paywall D de /plan (67 681 351 -> 67 M).
    function big(n) {
      n = Math.max(0, Math.round(n || 0));
      const en = LANG() === "en";
      if (n >= 1e6) { const m = n / 1e6; return (m >= 10 ? String(Math.floor(m)) : fr(Math.floor(m * 10) / 10, 1)) + (en ? "M" : NBSP + "M"); }
      if (n >= 1e3) { const k = n / 1e3; return (k >= 10 ? String(Math.floor(k)) : fr(Math.floor(k * 10) / 10, 1)) + (en ? "K" : NBSP + "k"); }
      return String(n);
    }
    // L'argent estimé, comme le paywall D de /plan (07/12/2026) : vues par mois × 2,50 à 3,50 € pour 1 000 vues.
    // 170 à 240 k€ au-delà de 100 k€ (à 10 k€ près), 26 à 36 k€ au-delà de 10 k€, sinon à 100 € près.
    function argent(v) {
      const en = LANG() === "en";
      const lo = v * 2.5 / 1000, hi = v * 3.5 / 1000;
      if (hi >= 1e4) {
        const st = hi >= 1e5 ? 10 : 1, f = (x) => Math.round(x / 1e3 / st) * st;
        return en ? "$" + f(lo) + "K–$" + f(hi) + "K" : f(lo) + " à " + f(hi) + NBSP + "k€";
      }
      const f = (x) => grp(Math.max(100, Math.round(x / 100) * 100));
      return en ? "$" + f(lo) + "–$" + f(hi) : f(lo) + " à " + f(hi) + NBSP + "€";
    }
    function range(n) { return Array.from({ length: n }, (_, i) => i); }
    function plural(n, one, many) { return n + " " + ((LANG() === "en" ? n !== 1 : n > 1) ? many : one); }

    // « Toutes les niches » : les apps du paywall D de /plan pour « Toutes » (Deengo d'abord en France).
    const ALL = { nom: "toutes les niches", apps: 1156, vuesParVideo: 7400, top: DATA.tout.top, topFR: DATA.tout.topFR, all: true };
    // Vues par mois et argent estimé d'une app, tels que le paywall D de /plan les affiche (07/12/2026) : « 67 M de vues
    // par mois, soit 170 à 240 k€ estimés ». L'argent est repris tel quel du paywall D quand il le donne (a.pw).
    function vuesApp(a) {
      if (!a.pw) return a.vues30 ? big(a.vues30) : "—";
      return LANG() === "en" ? a.pw.vues + "M" : String(a.pw.vues).replace(".", ",") + NBSP + "M";
    }
    function argentApp(a) {
      if (!a.pw) return a.vues30 ? argent(a.vues30) : "";
      const lo = a.pw.argent[0], hi = a.pw.argent[1];
      return LANG() === "en" ? (hi ? "$" + lo + "K–$" + hi + "K" : "$" + lo + "K") : (hi ? lo + " à " + hi : lo) + NBSP + "k€";
    }
    function vuesMois(a) { return a.pw ? a.pw.vues * 1e6 : (a.vues30 || 0); }
    return { big, argent, vuesApp, argentApp, vuesMois, DATA, NICHES, NNBSP, NBSP, AMOUNTS, QUICK, MIN_VIDEO, TIMES, BUDGETS, CODES, MARKETS, RADAR_BIG, RADAR_SMALL, PARTICLES, grp, fr, fmtDur, parseV, vuesTxt, clean, bgOf, embed, profil, cut, count, paysNom, range, plural, ALL, tr, trd, LANG, NUM };
  })();

  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") par la phrase dans la langue de la page.
  tr = $tr;
  lang = $lang(); // la langue de la page (src/i18n.js)

  constructor(p) {
    super(p);
    const { AMOUNTS } = this.constructor.K;
    this.state = {
      step: 1, prevStep: 1, amount: 3000, niche: "Santé et physique", time: 120, budget: "lt100", code: "non", market: this.lang === "en" ? "US" : "FR",
      app: 0, rail: 0, shv: null, sheet: false, shOut: false, leaving: false, leaveY: 380,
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
    this.back = () => { const s = this.state.step; if (s === 10) this.go(9); else if (s === 9) this.go(8); else if (s > 1 && s <= 6) this.go(s - 1); };
    this.restart = () => this.go(1);
    this.next = () => { const s = this.state.step; if (s >= 1 && s <= 6) this.go(s + 1); };
    // Les carrousels : le point allumé suit la carte la plus à gauche.
    this.railRef = (el) => { this.rail = el || null; };
    this.onRail = (e) => {
      const el = e && e.currentTarget;
      const c = el && el.firstElementChild;
      if (!c) return;
      const i = Math.max(0, Math.round(el.scrollLeft / ((c.offsetWidth || 1) + 12)));
      if (i !== this.state.rail) this.setState({ rail: i });
    };
    // Résultat : la meilleure vidéo de l'app en clair, dans une feuille qui monte du bas (croix, fond ou Échap).
    this.openSheet = (v) => {
      if (!v || !v.video) return;
      try { this.sheetFrom = document.activeElement; } catch (e) { this.sheetFrom = null; }
      this.setState({ sheet: true, shOut: false, shv: v });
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
    this.nextApp = () => { const n = this.sortedApps(this.nicheData()).length || 1; this.go(10, { app: ((this.state.app || 0) + 1) % n }); };
    this.toPlan = () => this.go(8);
    this.toApps = () => this.go(9);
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
    this.setState({ leaving: true, leaveY: y, sheet: false, shOut: false });
    const swap = () => {
      if (this.io) this.io.disconnect();
      if (this.scroller) this.scroller.scrollTop = 0;
      const base = Object.assign({ leaving: false, picked: false, touched: false, ripple: null, rail: 0, scrolled: false, phase: 0, seen: {}, armed: false, hookHit: -1 }, patch || {});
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
    const at = n === 1 ? 420 : n >= 8 ? 320 : 260;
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
    // Les apps et leur ordre : ceux du paywall D de /plan ; en France, sa liste France (Deengo d'abord en Social, en Foi
    // et dans « Toutes les niches »).
    const L = this.state.market === "FR" && nd.topFR ? nd.topFR : nd.top;
    return L.map((a) => this.local(a));
  }

  plan(nd) {
    const { fmtDur, MIN_VIDEO } = this.constructor.K;
    const s = this.state, A = s.amount, vpv = nd.vuesParVideo;
    const vMin = A / 3.5 * 1000, vMax = A / 2.5 * 1000;
    // Même calcul que /plan (07/12) : arrondi au plus proche, jamais moins de 2 vidéos par jour (la garantie se joue à
    // 2 vidéos par jour pendant 30 jours).
    const raw = Math.round(vMin / vpv / 30);
    const mn = Math.max(2, raw);
    const mx = Math.max(mn, Math.round(vMax / vpv / 30));
    // tConseil = moyenne(mini, maxi) × 10 min, arrondi à la demi-heure.
    const tmin = Math.max(30, Math.round(((mn + mx) / 2) * MIN_VIDEO / 30) * 30);
    const cap = Math.floor(s.time / MIN_VIDEO);
    const manque = Math.max(0, mn - cap), manqueMax = Math.max(0, mx - cap);
    // Ses comptes à lui : ce qu'il poste lui-même, 3 vidéos par compte (même règle que /plan, 07/12).
    const comptes = Math.max(1, Math.ceil(Math.min(mx, cap) / 3));
    // Un créateur payé fait 2 vidéos par jour, 5 € la vidéo.
    const crea = Math.ceil(manque / 2), creaMax = Math.ceil(manqueMax / 2);
    const cout = manque * 5 * 30, coutMax = manqueMax * 5 * 30;
    let kind;
    if (manque === 0) kind = "A";
    // « Plus de 500 € » : sans plafond ; « 100 à 500 € » : les créateurs doivent tenir dans 500 €.
    else if (s.budget === "gt500" || (s.budget === "100-500" && cout <= 500)) kind = "B";
    else kind = "C";
    const creaTxt = crea === creaMax
      ? (crea === 1 ? $T("un créateur", "one creator") : $T("{n} créateurs", "{n} creators", { n: crea }))
      : $T("{a} à {b} créateurs", "{a} to {b} creators", { a: crea, b: creaMax });
    return { A, vpv, vMin, vMax, raw, mn, mx, comptes, tmin, cap, manque, manqueMax, crea, creaMax, creaTxt, cout, coutMax, kind, perAcc: Math.max(1, Math.ceil(Math.min(mx, cap) / comptes)) };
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
    const { big, argent, vuesApp, argentApp, vuesMois, NICHES, NNBSP, NBSP, AMOUNTS, QUICK, TIMES, BUDGETS, CODES, MARKETS, RADAR_BIG, RADAR_SMALL, PARTICLES, grp, fmtDur, vuesTxt, clean, bgOf, embed, profil, cut, count, paysNom, range, plural, trd, LANG, NUM } = this.constructor.K;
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
    const pw = this.isPaywall();
    const step = s.step;
    const shown = step || s.prevStep || 1;
    const nd = this.nicheData();
    const apps = this.sortedApps(nd);
    const nTop = apps.length;
    const P = this.plan(nd);
    const v = {};
    Object.assign(v, { pMois, pVis, pSans, pNum });
    for (let i = 1; i <= 10; i++) v["isStep" + i] = step === i;
    v.paywall = pw;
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
    v.hasBack = (shown >= 2 && shown <= 6) || shown === 9 || shown === 10;
    v.backLabel = shown === 10 ? $T("Retour aux apps", "Back to the apps") : shown === 9 ? $T("Retour au plan", "Back to my plan") : $T("Question précédente", "Previous question");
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
    const cnt = ph >= 1 ? nd.apps : this.constructor.K.ALL.apps;
    v.calcRollA = this.roller(String(cnt), "###", true, 0);
        v.lineACls = "kpm-lineA kpm-c7f" + (ph >= 3 ? " is-out" : "");
    v.phase3 = ph >= 3;
    v.burst = ph >= 4;
    v.foundTxt = $T("{a} sort en tête", "{a} comes out on top", { a: apps[0].nom });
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

    // 8 — Le plan
    // Ce qu'on reçoit, avec les mots du paywall D de /plan : le site (le prompt), quoi poster chaque jour, la garantie.
    // En France, l'idée n° 1 (Deengo) n'a pas de page prête : on monte son site avec le pas à pas.
    const vidsTxt = P.mn === P.mx ? String(P.mn) : $T("{a} à {b}", "{a} to {b}", { a: P.mn, b: P.mx });
    const tonTemps = s.time === 60 ? $T("ton heure", "your hour") : $T("tes {d}", "your {d}", { d: fmtDur(s.time) });
    const creaRange = P.crea === P.creaMax ? String(P.crea) : $T("{a} à {b}", "{a} to {b}", { a: P.crea, b: P.creaMax });
    // Espace insécable normal : la fine de grp() disparaît en gros caractères (« 5000 »).
    v.planTitre = $T("Ton plan pour {n} € par mois", "Your plan for ${n} a month", { n: en ? grp(s.amount) : grp(s.amount).replace(/\u202f/g, NBSP) });
    v.planSteps = [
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
      { lab: $T("Jour 30", "Day 30"), main: $T("Rien vendu ? Remboursé {m}", "Nothing sold? Refunded {m}", { m: "+" + NBSP + (en ? "$100" : "100" + NBSP + "€") }), sub: $T("2 vidéos par jour pendant 30 jours, liens à l’appui.", "2 videos a day for 30 days, with your links as proof."), acc: true },
    ].map((e, k) => ({ ...e, line: k < 2, mainCls: "kpm-stm" + (e.acc ? " is-acc" : "") }));
    v.toApps = this.toApps;
    v.toAppsTxt = nTop > 1 ? $T("Voir mes apps", "See my apps") : $T("Voir mon app", "See my app");

    // 9 — Les apps, en carrousel : chacune avec sa meilleure vidéo, ses vues par mois et l'argent estimé (comme le paywall D).
    const tot = apps.reduce((n, a) => n + vuesMois(a), 0);
    const totTxt = tot >= 1e6 ? $T("{n} millions de vues", "{n} million views", { n: grp(Math.round(tot / 1e6)) }) : $T("{n} vues", "{n} views", { n: grp(Math.round(tot / 1000) * 1000) });
    v.qw9 = words(nTop > 1 ? $T("Ces apps font {v} par mois", "These apps get {v} a month", { v: totTxt }) : $T("Cette app fait {v} par mois", "This app gets {v} a month", { v: totTxt }));
    const moreN = Math.max(0, nd.apps - nTop);
    const sheetOf = (a, h) => ({ video: h.video, vues: h.vues, compte: h.compte, app: a.nom });
    const appCard = (a, i) => {
      const best = a.meilleure;
      const bestV = best ? (en ? NUM(String(best.vues)).replace(/\s/g, "") : String(best.vues).replace(/\s/g, NBSP)) : "";
      return {
        isApp: true, isMore: false, cls: "",
        cover: best && best.cover ? bgOf(best.cover) : "",
        hasBest: !!best, best: bestV, bestUnit: best ? (/M$/.test(String(best.vues)) && !en ? $T("de vues", "views") : $T("vues", "views")) : "",
        playAria: $T("{v} sur la meilleure vidéo de {a} : la regarder", "{v} on {a}'s best video: watch it", { v: best ? vuesTxt(best.vues) : "", a: a.nom }),
        play: () => best && this.openSheet(sheetOf(a, { video: best.video, vues: best.vues, compte: best.compte })),
        bg: bgOf(a.logo), nom: a.nom, quoi: a.quoi || "",
        vues: vuesApp(a), vuesLbl: vuesMois(a) >= 1e6 && !en ? $T("de vues par mois, soit", "views a month, or") : $T("vues par mois, soit", "views a month, or"),
        argent: argentApp(a) ? $T("{m} estimés", "{m} estimated", { m: argentApp(a) }) : "",
        go: () => this.go(10, { app: i }),
      };
    };
    const cards = apps.map(appCard);
    if (moreN > 0) cards.push({
      isApp: false, isMore: true, cls: "is-more",
      moreN: "+" + NBSP + grp(moreN),
      moreTxt: nd.all ? $T("autres apps sur le Radar", "other apps on the Radar") : $T("autres apps en {n}", "other apps in {n}", { n: trd(nd.nom) }),
      logos: NICHES.filter((n) => n.nom !== nd.nom).slice(0, 3).map((n, j) => ({ st: bgOf(n.top[0] && n.top[0].logo) + " margin-left: " + (j ? -14 : 0) + "px; z-index: " + (3 - j) + ";" })),
    });
    v.cards = cards;
    v.railRef = this.railRef; v.onRail = this.onRail;
    v.pager = cards.map((c, i) => ({ cls: "kpm-pdot" + (i === Math.min(s.rail || 0, cards.length - 1) ? " is-on" : "") }));

    // 10 — L'app : son nom, ses vues par mois, l'argent estimé, ses vidéos.
    // Toutes les apps s'ouvrent (07/12 : plus de verrou).
    const ix = Math.min(Math.max(0, s.app || 0), nTop - 1);
    const a = apps[ix];
    // Ses vidéos les plus vues du relevé (DATA.releve), avec leur couverture ; à défaut, sa meilleure vidéo.
    const vids0 = (a.videos && a.videos.length ? a.videos.slice(0, 3)
      : (a.meilleure ? [{ video: a.meilleure.video, vues: a.meilleure.vues, compte: a.meilleure.compte, cover: a.meilleure.cover }] : []));
    v.s9 = {
      bg: bgOf(a.logo), nom: a.nom, quoi: a.quoi || "", alt: $T("Logo de {a}", "{a} logo", { a: a.nom }),
      vues: vuesApp(a), vuesLbl: vuesMois(a) >= 1e6 && !en ? $T("de vues par mois, soit", "views a month, or") : $T("vues par mois, soit", "views a month, or"),
      argent: argentApp(a) ? $T("{m} estimés", "{m} estimated", { m: argentApp(a) }) : "",
      vidsAria: $T("Les vidéos de {a}", "Videos for {a}", { a: a.nom }),
      vids: vids0.map((h) => ({
        cover: h.cover ? bgOf(h.cover) : "",
        vues: vuesTxt(h.vues), compte: "@" + h.compte,
        aria: $T("Vidéo de @{c}, {v} : la regarder", "Video by @{c}, {v}: watch it", { c: h.compte, v: vuesTxt(h.vues) }),
        play: () => this.openSheet(sheetOf(a, h)),
      })),
    };
    v.filmNext = nTop > 1;
    v.nextApp = this.nextApp;
    v.toPlan = this.toPlan;

    // La vidéo ouverte (feuille du bas)
    const shv = s.shv;
    const shEmbed = shv ? embed(shv.video) : "";
    v.showSheet = !!(s.sheet && shEmbed);
    v.sheetCls = "kpm-sh" + (s.shOut ? " is-out" : "");
    v.closeSheet = this.closeSheet; v.onSheetKey = this.onSheetKey; v.sheetX = this.sheetX;
    const pc = shv ? profil(shv.compte) : "";
    v.sh = {
      titre: shv ? shv.app : "",
      embed: shEmbed,
      title: shv ? $T("Vidéo TikTok de @{c} pour {a}", "TikTok video by @{c} for {a}", { c: shv.compte, a: shv.app }) : "",
      vues: shv ? vuesTxt(shv.vues) : "",
      compte: shv ? "@" + shv.compte : "",
      profil: pc, hasProfil: !!pc,
      profilAria: shv ? $T("Profil TikTok de @{c}", "@{c}’s TikTok profile", { c: shv.compte }) : "",
    };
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
                          $h("span", { "aria-hidden": "true", "class": "kpm-tbars" },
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
                    $h("h1", { "class": "kpm-found kpm-c7f", "style": "grid-area: 1 / 1; margin: 0; line-height: 1; font-family: var(--font-display); font-weight: 700; letter-spacing: -0.04em; color: #0E0F12; max-width: 340px; text-align: center; text-wrap: balance;" },
                      $t($v.foundTxt)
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
              $h("main", { "class": "kpm-q kpm-r8" },
                $h("div", { "aria-hidden": "true", "class": "kpm-halo", "style": "position: absolute; left: 50%; top: -20px; width: 520px; height: 420px; margin-left: -260px; border-radius: 50%; background: radial-gradient(closest-side, rgba(11,111,224,0.16), rgba(11,111,224,0.05) 60%, rgba(11,111,224,0) 100%); pointer-events: none;" }),
                $h("section", { "aria-labelledby": "plan-titre", "class": "kpm-qm", "style": "position: relative; width: 100%;" },
                  $h("h1", { "id": "plan-titre", "class": "kpm-in kpm-r8t", "style": "--i: 0;" },
                    $t($v.planTitre)
                  ),
                  $h("ol", { "class": "kpm-in kpm-fr", "style": "--i: 1;" },
                    ($l($v.planSteps)).map((e) => [
                      $h("li", { "class": "kpm-st" },
                        (e?.line) ? [
                          $h("span", { "aria-hidden": "true", "class": "kpm-stln" })
                        ] : null,
                        $h("span", { "aria-hidden": "true", "class": "kpm-stdot" }),
                        $h("span", { "class": "kpm-stb" },
                          $h("span", { "class": "kpm-stlab" },
                            $t(e?.lab)
                          ),
                          $h("span", { "class": e?.mainCls },
                            $t(e?.main)
                          ),
                          $h("span", { "class": "kpm-sts" },
                            $t(e?.sub)
                          )
                        )
                      )
                    ])
                  )
                ),
                $h("div", { "class": "kpm-in kpm-qb", "style": "--i: 7;" },
                  $h("span", { "class": "kpm-cta" },
                    $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.toApps },
                      $t($v.toAppsTxt),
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
            ($v.isStep9) ? [
              $h("main", { "class": "kpm-q kpm-r9" },
                $h("h1", { "id": "apps-titre", "class": "kpm-rh" },
                  ($l($v.qw9)).map((w) => [
                    $t(w?.sp),
                    $h("span", { "class": "kpm-w" },
                      $h("span", { "style": w?.st },
                        $t(w?.w)
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-in3 kpm-cards", "style": "--i: 3;", "ref": $v.railRef, "onscroll": $v.onRail, "role": "list", "aria-labelledby": "apps-titre" },
                  ($l($v.cards)).map((c) => [
                    $h("div", { "role": "listitem", "class": `kpm-acard ${$t(c?.cls)}` },
                      (c?.isApp) ? [
                        $h("button", { "type": "button", "class": "kpm-cover kpm-img", "aria-label": c?.playAria, "onClick": c?.play, "style": c?.cover },
                          $h("span", { "aria-hidden": "true", "class": "kpm-coverfade" }),
                          (c?.hasBest) ? [
                            $h("span", { "aria-hidden": "true", "class": "kpm-covertxt" },
                              $h("span", { "class": "kpm-playb kpm-playsm" },
                                $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 2px;" },
                                  $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "#FFFFFF" })
                                )
                              ),
                              $h("span", null,
                                $h("strong", { "style": "display: block; font-family: var(--font-display); font-size: 24px; line-height: 1; font-weight: 800; letter-spacing: -0.04em; color: #FFFFFF;" },
                                  $t(c?.best)
                                ),
                                $h("span", { "style": "display: block; margin-top: 3px; font-size: 13px; color: rgba(255,255,255,0.82);" },
                                  $t(c?.bestUnit)
                                )
                              )
                            )
                          ] : null
                        ),
                        $h("div", { "style": "display: flex; align-items: center; gap: 12px; margin-top: 14px; text-align: left;" },
                          $h("span", { "aria-hidden": "true", "class": "kpm-img", "style": `${$t(c?.bg)} display: block; width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2, 0 6px 16px rgba(16,24,40,0.08);` }),
                          $h("span", { "style": "min-width: 0;" },
                            $h("span", { "style": "display: block; font-family: var(--font-display); font-size: 22px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(c?.nom)
                            ),
                            $h("span", { "style": "display: block; margin-top: 2px; font-size: 14px; line-height: 1.3; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                              $t(c?.quoi)
                            )
                          )
                        ),
                        $h("div", { "style": "margin-top: 14px; padding-top: 14px; border-top: 1px solid #EEF0F3;" },
                          $h("p", { "class": "kpm-vm" },
                            $h("b", null,
                              $t(c?.vues)
                            ),
                            $h("span", null,
                              $h("span", null,
                                $t(c?.vuesLbl)
                              ),
                              $h("span", { "class": "kpm-vmm" },
                                $t(c?.argent)
                              )
                            )
                          )
                        ),
                        $h("span", { "class": "kpm-cta", "style": "margin-top: 16px; align-self: center;" },
                          $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": c?.go },
                            $T("Voir ses vidéos", "See its videos"),
                            $h("span", { "class": "sw-btn-tile" },
                              $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                              )
                            )
                          )
                        )
                      ] : null,
                      (c?.isMore) ? [
                        $h("span", { "aria-hidden": "true", "style": "display: flex; margin-bottom: 18px;" },
                          ($l(c?.logos)).map((l) => [
                            $h("span", { "class": "kpm-img", "style": `${$t(l?.st)} display: block; width: 52px; height: 52px; border-radius: 14px; box-shadow: 0 0 0 2px #FFFFFF, 0 6px 16px rgba(16,24,40,0.10);` })
                          ])
                        ),
                        $h("strong", { "style": "display: block; font-family: var(--font-display); font-size: 52px; line-height: 1; font-weight: 800; letter-spacing: -0.05em; color: var(--ink);" },
                          $t(c?.moreN)
                        ),
                        $h("span", { "style": "display: block; margin-top: 8px; max-width: 240px; font-size: 18px; line-height: 1.3; font-weight: 600; color: var(--ink); text-wrap: balance;" },
                          $t(c?.moreTxt)
                        ),
                        ($v.paywall) ? [
                          $h("span", { "style": `display: block; margin-top: 16px; font-size: 15px; color: var(--ink-muted); visibility: ${$t($v.pVis)};` },
                            $t($v.pSans)
                          ),
                          $h("span", { "class": "kpm-cta", "style": "margin-top: 20px;" },
                            $h("a", { "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "href": $p("/inscription") },
                              $T("Lancer mon idée", "Launch my idea"),
                              $h("span", { "class": "sw-btn-tile" },
                                $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                                  $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              )
                            )
                          )
                        ] : null
                      ] : null
                    )
                  ])
                ),
                $h("div", { "aria-hidden": "true", "class": "kpm-in kpm-pager", "style": "--i: 5;" },
                  ($l($v.pager)).map((d) => [
                    $h("span", { "class": d?.cls })
                  ])
                )
              )
            ] : null,
            ($v.isStep10) ? [
              $h("main", { "class": "kpm-q kpm-r10" },
                $h("section", { "aria-labelledby": "app-titre", "style": "width: 100%;" },
                  $h("div", { "class": "kpm-in", "style": "--i: 0; display: flex; align-items: center; gap: 14px;" },
                    $h("span", { "role": "img", "aria-label": $v.s9?.alt, "class": "kpm-img kpm-r10l", "style": `${$t($v.s9?.bg)} display: block; flex-shrink: 0; box-shadow: 0 0 0 1px #ECEEF2, 0 10px 24px rgba(16,24,40,0.12);` }),
                    $h("span", { "style": "min-width: 0;" },
                      $h("h1", { "id": "app-titre", "class": "kpm-r10h", "style": "margin: 0; font-family: var(--font-display); line-height: 1.05; font-weight: 700; letter-spacing: -0.04em; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                        $t($v.s9?.nom)
                      ),
                      $h("span", { "style": "display: block; margin-top: 4px; font-size: 15px; line-height: 1.3; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                        $t($v.s9?.quoi)
                      )
                    )
                  ),
                  $h("p", { "class": "kpm-in kpm-r10s kpm-vm is-lg", "style": "--i: 1; padding: 14px 16px; border-radius: 18px; background: #FFFFFF; box-shadow: var(--shadow-card);" },
                    $h("b", null,
                      $t($v.s9?.vues)
                    ),
                    $h("span", null,
                      $h("span", null,
                        $t($v.s9?.vuesLbl)
                      ),
                      $h("span", { "class": "kpm-vmm" },
                        $t($v.s9?.argent)
                      )
                    )
                  )
                ),
                $h("ul", { "class": "kpm-in3 kpm-cards kpm-vids", "style": "--i: 2;", "aria-label": $v.s9?.vidsAria },
                  ($l($v.s9?.vids)).map((h) => [
                    $h("li", { "class": "kpm-vcard" },
                      $h("button", { "type": "button", "class": "kpm-cover kpm-img", "aria-label": h?.aria, "onClick": h?.play, "style": h?.cover },
                        $h("span", { "aria-hidden": "true", "class": "kpm-coverfade" }),
                        $h("span", { "aria-hidden": "true", "class": "kpm-vplay" },
                          $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "margin-left: 2px;" },
                            $h("path", { "d": "M7 4.5v15l12.5-7.5z", "fill": "#FFFFFF" })
                          )
                        ),
                        $h("span", { "aria-hidden": "true", "class": "kpm-covertxt", "style": "flex-direction: column; align-items: flex-start; gap: 2px;" },
                          $h("strong", { "style": "font-family: var(--font-display); font-size: 20px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: #FFFFFF;" },
                            $t(h?.vues)
                          ),
                          $h("span", { "style": "max-width: 100%; font-size: 13px; color: rgba(255,255,255,0.86); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                            $t(h?.compte)
                          )
                        )
                      )
                    )
                  ])
                ),
                $h("div", { "class": "kpm-in kpm-qb kpm-r10b", "style": "--i: 4; display: flex; flex-direction: column; align-items: center; gap: 4px;" },
                  ($v.filmNext) ? [
                    $h("span", { "class": "kpm-cta" },
                      $h("button", { "type": "button", "class": "sw-btn sw-btn-primary sw-btn-lg kpm-btn", "onClick": $v.nextApp },
                        $T("App suivante", "Next app"),
                        $h("span", { "class": "sw-btn-tile" },
                          $h("svg", { "width": "17", "height": "17", "viewBox": "0 0 24 24", "aria-hidden": "true" },
                            $h("path", { "d": "M5 12h14M13 6l6 6-6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      )
                    )
                  ] : null,
                  $h("button", { "type": "button", "class": "kpm-quiet", "onClick": $v.toApps, "style": "height: 44px; padding: 0 16px; font-size: 15px; font-weight: 600; color: var(--ink-muted);" },
                    $T("Retour aux apps", "Back to the apps")
                  )
                )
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
        ] : null
      )
    ];
  }
}
