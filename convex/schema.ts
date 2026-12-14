import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { radarTables } from "./radar/schemaTables";

export default defineSchema({
  // Comptes (Convex Auth).
  ...authTables,
  // Le Radar (veille des comptes TikTok qui poussent des apps), déménagé de Jarvia le 20/11/2026 : convex/radar/.
  ...radarTables,
  // La table des comptes de Convex Auth, plus `pro` (19/11) : true = abonné, tout Kopycat. Absent = l'aperçu
  // (convex/boards.ts) : le top 3 des apps, leurs fiches et leurs vidéos. Mis à true par le paiement (Whop) ou à la main.
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    pro: v.optional(v.boolean()),
    // La main de l'exploitant (users:setPro, audit Q5) : true = Pro sans paiement, false = Pro refusé même payé ;
    // absent = l'accès suit les adhésions Whop. `pro` est recalculé depuis ce champ et les adhésions (whop.recomputePro).
    proManual: v.optional(v.boolean()),
    // Plus écrit depuis le 19/11 (l'accord est porté par les CGV, sans écran avant Whop) ; gardé pour les comptes de test.
    consentAt: v.optional(v.number()),
    // Le prénom choisi dans Réglages › Profil (audit Q36, 19/11). À part de `name`, que Convex Auth réécrit avec le nom
    // Google à chaque connexion Google : le prénom choisi revenait au nom Google.
    displayName: v.optional(v.string()),
    // Le test A/B de l'onboarding avant le paywall (26/11/2026, convex/ab.ts) : le bras du compte, écrit à l'inscription
    // (« A » : parcours d'avant ; « B » : /plan), l'identifiant anonyme du navigateur qui l'a tiré, et `abForce` si le bras
    // a été imposé par ?bras= (essai, hors analyse). Absent : compte d'avant le test, ou de test.
    abOnboarding: v.optional(v.union(v.literal("A"), v.literal("B"))),
    abVisiteur: v.optional(v.string()),
    abForce: v.optional(v.boolean()),
    // Le test de prix (06/12/2026, convex/abMath.ts TEST_PRIX) : le bras du compte, écrit à l'inscription (« 19 » : mensuel
    // à 19,99 ; « 29 » : 29,99), et `abPrixForce` s'il a été imposé par ?prix= (essai, hors analyse). Absent : compte d'avant
    // le test, ou de test : il paie 29,99. C'est ce bras que le serveur lit pour choisir le tarif Whop (convex/whop.ts).
    abPrix: v.optional(v.union(v.literal("19"), v.literal("29"))),
    abPrixForce: v.optional(v.boolean()),
    // La langue du compte (01/12/2026, site bilingue : src/i18n.js) : celle de la page d'inscription, ou du premier
    // passage dans l'app d'un compte qui n'en a pas (Google, comptes d'avant). Choisit la langue des e-mails.
    lang: v.optional(v.union(v.literal("fr"), v.literal("en"))),
    // Désinscrit des e-mails d'offres (convex/relance.ts) : la date du clic. Les e-mails du compte, eux, partent toujours.
    promoOptOut: v.optional(v.number()),
    // Les e-mails du premier paiement (convex/whop.ts, paidMailsOnce : le pas à pas du site de vente, et la méthode US
    // en français) : la date où ils ont été planifiés. Posée une fois, ils ne repartent plus.
    paidMailsAt: v.optional(v.number()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"]),

  // Les données de chaque écran de l'app, calculées depuis le Radar à chaque
  // synchronisation (convex/radarSync.ts). Une clé par écran ou par fiche :
  // « apps », « app:<slug> », « video:<id> », « creators:<marché> »… (docs/donnees-app.md).
  // Ce que chaque personne garde dans l'app : apps et comptes suivis, dossiers,
  // règles d'alerte, ce qu'elle a déjà lu. Une ligne par personne et par clé
  // (convex/saved.ts, docs/donnees-app.md « Ce que la personne garde »).
  // Paiement Whop (19/11, convex/whop.ts). Un abonnement par adhésion Whop (mem_…), relié au compte par la donnée
  // `kopycat_user` posée sur le lien de paiement. `users.pro` se recalcule à chaque changement.
  subscriptions: defineTable({
    // null : achat fait hors de l'app, sans compte relié (audit Q29) ; rattaché à la main par whop:rattacher.
    userId: v.union(v.id("users"), v.null()),
    membershipId: v.string(),
    variantId: v.union(v.string(), v.null()),
    status: v.string(), // trialing, active, past_due, completed, canceled, expired, unresolved
    periodDays: v.union(v.number(), v.null()), // 30 = mensuel, 365 = annuel, 0 = plan à vie (paiement unique)
    price: v.union(v.string(), v.null()), // prix de renouvellement, ex. « 179.88 »
    currency: v.union(v.string(), v.null()),
    periodEnd: v.union(v.number(), v.null()), // fin de la période payée (ms)
    cancelAtPeriodEnd: v.boolean(),
    manageUrl: v.union(v.string(), v.null()),
    updatedAt: v.number(),
    // Date de l'adhésion chez Whop (updated_at) : un instantané plus ancien n'écrase pas le rangé (audit S9).
    whopUpdatedAt: v.optional(v.number()),
    // Accès coupé par un remboursement total ou un litige (audit S10), même si Whop laisse l'adhésion active.
    revokedAt: v.optional(v.number()),
  }).index("by_user", ["userId"]).index("by_membership", ["membershipId"]),
  // Les paiements reçus (reçus des Réglages), remboursements compris.
  whopPayments: defineTable({
    paymentId: v.string(),
    userId: v.union(v.id("users"), v.null()),
    membershipId: v.union(v.string(), v.null()),
    total: v.union(v.string(), v.null()),
    currency: v.union(v.string(), v.null()),
    status: v.string(), // paid, failed, refunded, disputed…
    createdAt: v.number(),
  }).index("by_payment", ["paymentId"]).index("by_user", ["userId"]),
  // Événements déjà traités (Whop peut renvoyer le même) et leur résultat, pour le suivi.
  // state (audit Q27) : « processing » pendant le traitement, « done » une fois traité ; absent (avant le 20/11) = traité.
  whopEvents: defineTable({ eventId: v.string(), type: v.string(), at: v.number(), note: v.optional(v.string()), state: v.optional(v.string()) }).index("by_event", ["eventId"]),
  // Liens de paiement Whop déjà créés (audit F6) : le même est resservi pendant 1 h, par compte, tarif et site de retour.
  // Les e-mails de relance (06/12/2026, convex/relance.ts) : un compte sans abonnement reçoit, à partir de J+1, 3 e-mails
  // pour son 1er mois à -50 % (offre ouverte 72 h). Une ligne par compte, jamais deux. `token` : la clé des liens des
  // e-mails (payer à ce prix, se désinscrire), tirée au 1er e-mail ; gardée en clair, car les e-mails 2 et 3 la remettent, et elle n'ouvre rien
  // d'autre que ces deux gestes. `step` : e-mails envoyés (0 à 3) ; `nextAt` : quand part le suivant ; `endsAt` : la fin de
  // l'offre ; `claimAt` : un envoi en cours ; `fin` : pourquoi la relance s'est arrêtée ; `clics` : liens de paiement ouverts.
  relances: defineTable({
    userId: v.id("users"),
    token: v.optional(v.string()),
    etat: v.union(v.literal("en_cours"), v.literal("fini")),
    step: v.number(),
    nextAt: v.number(),
    startAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    claimAt: v.optional(v.number()),
    fin: v.optional(v.string()),
    clics: v.optional(v.number()),
    dernierClic: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_token", ["token"])
    .index("by_etat_next", ["etat", "nextAt"]),
  // Jusqu'où la relance a passé les comptes en revue (date de création du dernier compte vu) : une seule ligne.
  relanceCurseur: defineTable({ at: v.number() }),
  checkoutLinks: defineTable({ userId: v.id("users"), key: v.string(), url: v.string(), at: v.number(), conf: v.optional(v.string()) }).index("by_user_key", ["userId", "key"]),
  // Limites de l'authentification (convex/authLimits.ts) : passages comptés par fenêtre fixe, une ligne par clé.
  authLimits: defineTable({ key: v.string(), n: v.number(), since: v.number() }).index("by_key", ["key"]),
  // Changer d'adresse (24/11, convex/users.ts) : la nouvelle adresse attend son clic, une ligne par compte ; `hash` =
  // empreinte du jeton du lien, jamais le jeton.
  emailChanges: defineTable({ userId: v.id("users"), email: v.string(), hash: v.string(), expiresAt: v.number() })
    .index("by_user", ["userId"]).index("by_hash", ["hash"]),
  // Mot de passe oublié (24/11, convex/passwordReset.ts) : le code à 6 chiffres envoyé par e-mail, une ligne par e-mail
  // (`key` = son empreinte). Une adresse sans compte a aussi sa ligne, avec un code que personne ne reçoit : elle se
  // comporte comme les autres (essais, expiration), et ne dit donc pas qu'elle n'a pas de compte. `codeHash` : empreinte
  // du code, jamais le code.
  passwordResets: defineTable({
    key: v.string(),
    userId: v.union(v.id("users"), v.null()),
    login: v.union(v.string(), v.null()),
    codeHash: v.string(),
    expiresAt: v.number(),
    tries: v.number(),
  }).index("by_key", ["key"]).index("by_expires", ["expiresAt"]),
  // Inscription par code (07/12, convex/signupCode.ts, bras B de /plan) : le code à 6 chiffres envoyé à l'adresse tapée,
  // une ligne par e-mail (`key` = son empreinte). Le compte n'est créé qu'une fois le code vérifié. `codeHash` : empreinte
  // du code, jamais le code.
  signupCodes: defineTable({ key: v.string(), codeHash: v.string(), expiresAt: v.number(), tries: v.number() })
    .index("by_key", ["key"]).index("by_expires", ["expiresAt"]),
  // Quota de pages des abonnés (convex/boardQuota.ts, audit S22) : pages comptées sur l'heure et sur 24 h, une ligne par
  // compte ; `warned` : l'échéance du refus déjà tracé dans les journaux.
  pageQuota: defineTable({
    userId: v.id("users"), hour: v.number(), hourN: v.number(), day: v.number(), dayN: v.number(), warned: v.optional(v.number()),
  }).index("by_user", ["userId"]),
  // Visites du site public (admin › Mesure) : un compteur par heure, sans cookie, sans identifiant, sans adresse IP.
  visits: defineTable({ hour: v.number(), n: v.number() }).index("by_hour", ["hour"]),

  // Mesure détaillée (admin › Détail, maquette validée le 04/12/2026 ; convex/mesure.ts, mesureMath.ts). Rien qui
  // nomme la personne avant son inscription : l'identifiant anonyme tiré par le navigateur (src/ab.js).
  // Un visiteur : arrivée, bras du test, écrans de l'onboarding B et réponses, paywall, clic sur payer ; `u` : le compte
  // créé depuis ce navigateur.
  parcours: defineTable({
    v: v.string(),
    t0: v.number(),
    dernier: v.number(),
    n: v.number(),
    u: v.optional(v.id("users")),
    b: v.optional(v.union(v.literal("A"), v.literal("B"))),
    f: v.optional(v.boolean()),
    x: v.optional(v.number()),
    langue: v.optional(v.string()),
    appareil: v.optional(v.string()),
    origine: v.optional(v.string()),
    page: v.optional(v.string()),
    ecrans: v.optional(v.record(v.string(), v.number())),
    reponses: v.optional(v.record(v.string(), v.string())),
    paywall: v.optional(v.number()),
    payer: v.optional(v.number()),
    // Rattrapé depuis PostHog (convex/rattrapage.ts) : l'heure du rattrapage. Un visiteur n'est rattrapé qu'une fois.
    r: v.optional(v.number()),
    // Un robot (convex/abMath.ts, estRobot) : hors du test A/B et de l'admin › Détail, compté à part.
    robot: v.optional(v.boolean()),
    // Le test de prix (convex/abMath.ts, TEST_PRIX) : le bras du visiteur ; `pf` : imposé par ?prix=, hors de l'analyse.
    px: v.optional(v.union(v.literal("19"), v.literal("29"))),
    pf: v.optional(v.boolean()),
  }).index("by_v", ["v"]).index("by_u", ["u"]).index("by_t0", ["t0"]),
  // Un compte dans l'app : première action utile, jours d'activité (jours de Paris), compteurs, verrous de l'aperçu.
  usages: defineTable({
    u: v.id("users"),
    jours: v.array(v.number()),
    dernier: v.number(),
    n: v.record(v.string(), v.number()),
    premiere: v.optional(v.object({ e: v.string(), t: v.number() })),
    verrous: v.optional(v.record(v.string(), v.number())),
  }).index("by_u", ["u"]),
  // Le fil brut (un événement par ligne), lu seulement pour le parcours d'une personne.
  traces: defineTable({
    v: v.optional(v.string()),
    u: v.optional(v.id("users")),
    e: v.string(),
    p: v.optional(v.record(v.string(), v.union(v.string(), v.number(), v.boolean()))),
    // L'heure de l'événement quand elle n'est pas celle de l'écriture : un événement rattrapé depuis PostHog.
    t: v.optional(v.number()),
  }).index("by_v", ["v"]).index("by_u", ["u"]),

  saved: defineTable({
    userId: v.id("users"),
    key: v.string(),
    value: v.any(),
    updatedAt: v.number(),
  }).index("by_user_key", ["userId", "key"]),

  boards: defineTable({
    key: v.string(),
    data: v.any(),
    hash: v.string(), // empreinte du contenu, hors date : on n'écrit que ce qui change
    updatedAt: v.number(),
    // Page rangée en morceaux de texte (boardParts) : `data` vaut alors null (16/11 : une page peut dépasser 1 Mio ou
    // une liste 8 192 éléments, limites de Convex identiques sur tous les plans ; boards.get la recolle).
    parts: v.optional(v.number()),
  }).index("by_key", ["key"]),
  // « Copier le site » (convex/kits.ts, kitBuild.ts, kitQueue.ts) : le kit d'une app, préparé d'avance et refait avant
  // ses 30 jours. Ligne légère, lue sans cesse par la file : la mesure de la page et la fonction des sections sont dans
  // `siteKitData` ; `zip` : ses fils de fer. Aucun texte, image ni code du site d'origine n'y est gardé.
  siteKits: defineTable({
    slug: v.string(),
    status: v.union(v.literal("queued"), v.literal("pending"), v.literal("ready"), v.literal("error"), v.literal("nosite")),
    step: v.optional(v.string()), // pendant la préparation : capture, decrire, ranger
    site: v.optional(v.string()),
    measure: v.optional(v.string()), // kits d'avant siteKitData (02/12) seulement
    inv: v.optional(v.string()), // idem
    zip: v.optional(v.id("_storage")),
    shots: v.optional(v.number()),
    sections: v.optional(v.number()),
    animations: v.optional(v.number()),
    costUsd: v.optional(v.number()),
    tookMs: v.optional(v.number()),
    version: v.optional(v.number()), // version de la capture (convex/kitMath.ts, CAPTURE_VERSION)
    error: v.optional(v.string()),
    detail: v.optional(v.string()), // le message de l'échec (capture, réseau), pour en compter les causes
    attempts: v.optional(v.number()), // échecs de suite (3 au plus avant d'attendre un mois)
    building: v.optional(v.number()), // un kit prêt refait en arrière-plan depuis (il reste affiché)
    dueAt: v.optional(v.number()), // quand la file doit le (re)préparer (convex/kitMath.ts, dueAt)
    by: v.optional(v.id("users")), // le compte dont le clic a lancé la dernière préparation
    // Jeton à usage unique de la préparation en cours : la capture (api/kit.js) le fait valider par /kit/verify
    // avant d'ouvrir le site ; effacé dès qu'il a servi.
    nonce: v.optional(v.string()),
    startedAt: v.number(),
    at: v.number(),
  }).index("by_slug", ["slug"]).index("by_due", ["dueAt"]),
  // Ce que l'app lit d'un kit prêt : la mesure de sa page d'accueil (JSON, server/kit/capture.mjs, ~130 Ko) et la
  // fonction de chaque section avec ce qu'est le produit, rédigées par l'IA en français et en anglais (JSON).
  siteKitData: defineTable({ slug: v.string(), measure: v.string(), inv: v.optional(v.string()) }).index("by_slug", ["slug"]),
  // Dépense IA de chaque préparation : le plafond des kits sur 30 jours se lit ici sans relire les kits.
  kitSpend: defineTable({ slug: v.string(), costUsd: v.number(), at: v.number() }).index("by_at", ["at"]),
  boardParts: defineTable({ key: v.string(), i: v.number(), text: v.string() }).index("by_key_i", ["key", "i"]),
  // L'empreinte de chaque page de boards, à part (≈ 100 o la ligne) : la synchro compare et liste les pages sans les relire
  // entières (20/11 : 11 Go/jour lus en prod rien que pour les empreintes et les clés). Écrite par saveBoards, effacée
  // par dropBoards ; remplie une fois par radarStore:backfillBoardMetaAll. `boardId` et `parts` (14/12/2026) : l'id de la
  // page dans boards et son nombre de morceaux, pour la réécrire sans la relire entière (radarStore.saveBoards) ; posés à
  // sa prochaine écriture (ou par la même migration), absents avant.
  boardMeta: defineTable({ key: v.string(), hash: v.string(), boardId: v.optional(v.id("boards")), parts: v.optional(v.number()) }).index("by_key", ["key"]),

  // Miniatures des vidéos et icônes des apps, recopiées chez Swarm (les URL de
  // TikTok sont signées et expirent). Clé « v:<id vidéo> » ou « icon:<slug> ».
  media: defineTable({
    key: v.string(),
    storageId: v.id("_storage"),
    url: v.string(),
    at: v.number(),
  }).index("by_key", ["key"]),

  // Fiche App Store de chaque app (trouvée par son nom, une fois).
  appStore: defineTable({
    slug: v.string(),
    url: v.union(v.string(), v.null()), // null : cherchée, pas trouvée
    v: v.optional(v.number()), // version de la règle de correspondance
    art: v.optional(v.union(v.string(), v.null())), // icône de la fiche (mzstatic), copiée sans rappeler l'App Store
    at: v.number(),
  }).index("by_slug", ["slug"]),

  // Journal des synchronisations (la dernière sert à l'écran et au suivi).
  // Les vidéos à ne plus montrer (miniature introuvable : supprimée, compte privé), retirées à la
  // lecture des documents sans attendre la synchro (convex/boards.ts). Une seule ligne.
  // Plus écrite ni lue depuis le 20/11 (audit F2, F14) : gardée au schéma pour son ancien document, effaçable.
  hidden: defineTable({ ids: v.array(v.string()), at: v.number() }),

  // Miniatures introuvables (vidéo supprimée, page refusée) : pas de nouvel essai avant 6 h.
  mediaMiss: defineTable({ key: v.string(), at: v.number() }).index("by_key", ["key"]),

  // Pays des comptes que le Radar ne situe pas, lu par Swarm sur la page publique d'une de leurs vidéos
  // (« locationCreated », gratuit ; convex/radarRegions.ts). country null : pas encore lu, ou rien trouvé.
  accountRegions: defineTable({
    handle: v.string(),
    country: v.union(v.string(), v.null()),
    ids: v.array(v.string()), // ses vidéos les plus récentes, essayées tour à tour
    tries: v.number(),
    quiet: v.optional(v.number()), // silences de TikTok d'affilée (page sans réponse)
    at: v.number(), // dernier essai (0 : jamais)
    foundAt: v.optional(v.number()), // pays trouvé à cette date
  }).index("by_handle", ["handle"]).index("by_country_at", ["country", "at"]).index("by_country_tries_at", ["country", "tries", "at"]),

  // Carrousels (diaporamas de photos) : TikTok le dit sur la page publique de la vidéo (`imagePost`), le Radar ne le
  // garde pas sur les vidéos qu'il suit. null = pas encore lu ; images = nombre de photos.
  // Lecture IA (Claude Haiku 5.5, convex/radarAi.ts) de la miniature de chaque vidéo montrée : son type de contenu et le
  // texte incrusté à l'écran (le Radar n'a pas celui des montages CapCut, et coupe les longs). done = lue.
  videoAi: defineTable({
    videoId: v.string(),
    done: v.boolean(),
    type: v.optional(v.string()),
    text: v.optional(v.string()),
    tries: v.number(),
    quiet: v.optional(v.number()), // silences de TikTok d'affilée (miniature introuvable faute de réponse)
    at: v.number(),
  }).index("by_video", ["videoId"]).index("by_done_at", ["done", "at"]).index("by_done_tries_at", ["done", "tries", "at"]),

  // Genre apparent de la personne qui se filme, pour les comptes dont les vidéos sont surtout « ambassadeur »
  // (les autres sont « sans visage » sans appel). ids = ses vidéos montrées à l'IA.
  accountAi: defineTable({
    handle: v.string(),
    done: v.boolean(),
    gender: v.optional(v.string()),
    ids: v.array(v.string()),
    tries: v.number(),
    quiet: v.optional(v.number()), // silences de TikTok d'affilée
    at: v.number(),
    // Lecture par le contenu (v = 2, 18/11) : sur combien de miniatures lues (covers) la personne qui tient le compte se
    // montre elle-même (self). La photo de profil seule ne fait plus le genre. Sans v : ancienne lecture, à relire.
    v: v.optional(v.number()),
    self: v.optional(v.number()),
    covers: v.optional(v.number()),
  }).index("by_handle", ["handle"]).index("by_done_at", ["done", "at"]).index("by_done_tries_at", ["done", "tries", "at"]),

  // Bail d'une tâche de fond (une seule chaîne de lecture à la fois) : jeton du détenteur, valable jusqu'à `until`.
  leases: defineTable({ name: v.string(), token: v.string(), until: v.number() }).index("by_name", ["name"]),

  // Langue des comptes (convex/radarLang.ts), calculée hors de la synchro ; null = on ne sait pas.
  accountLangs: defineTable({ accountId: v.string(), lang: v.union(v.string(), v.null()), at: v.number() }).index("by_account", ["accountId"]),

  videoSlides: defineTable({
    videoId: v.string(),
    slideshow: v.union(v.boolean(), v.null()),
    images: v.optional(v.number()),
    tries: v.number(),
    quiet: v.optional(v.number()), // silences de TikTok d'affilée (page sans réponse)
    at: v.number(), // dernier essai (0 : jamais)
  }).index("by_video", ["videoId"]).index("by_slideshow_at", ["slideshow", "at"]).index("by_slideshow_tries_at", ["slideshow", "tries", "at"]),

  syncRuns: defineTable({
    startedAt: v.number(),
    finishedAt: v.optional(v.number()),
    ok: v.optional(v.boolean()),
    counts: v.optional(v.any()),
    error: v.optional(v.string()),
    // Synchro par groupes (15/11) : dernier signe de vie d'une étape, état des étapes (fichiers rangés, groupes), et
    // fichiers d'étape effacés.
    beatAt: v.optional(v.number()),
    stage: v.optional(v.any()),
    cleaned: v.optional(v.boolean()),
  }).index("by_started", ["startedAt"]),
});
