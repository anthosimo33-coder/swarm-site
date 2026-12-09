# Écrit les 3 pages légales statiques de Kopycat dans public/ (servies en /cgv, /confidentialite, /mentions-legales).
# Usage : python3 scripts/legal-pages.py public
# Société d'après le Kbis du 17/11/2026. Contact par e-mail : support@kopycat.io (redirection ImprovMX, 24/11/2026).
# À ajouter quand il existe : le médiateur de la consommation (CGV, article 11).
import sys
OUT = sys.argv[1] if len(sys.argv) > 1 else 'public'
MAJ = "24 novembre 2026"
SOC = "JARVIA STUDIO, société par actions simplifiée au capital de 50 €, immatriculée au RCS de Paris sous le numéro 132 937 848, dont le siège social est situé 47 rue Vivienne, 75002 Paris"

# Les libellés du cadre, par langue. Le site anglais (src/i18n.js) sert ces pages en /en/terms, /en/privacy, /en/legal.
FRAME = {
    'fr': dict(home='/', nav=[("/cgv", "CGV"), ("/confidentialite", "Confidentialité"), ("/mentions-legales", "Mentions légales")],
               updated='Dernière mise à jour', foot=[("/", "Accueil"), ("/tarifs", "Tarifs"), ("/cgv", "CGV"), ("/confidentialite", "Confidentialité"), ("/mentions-legales", "Mentions légales")]),
    'en': dict(home='/en', nav=[("/en/terms", "Terms"), ("/en/privacy", "Privacy"), ("/en/legal", "Legal notice")],
               updated='Last updated', foot=[("/en", "Home"), ("/en/pricing", "Pricing"), ("/en/terms", "Terms"), ("/en/privacy", "Privacy"), ("/en/legal", "Legal notice")]),
}


# Le sélecteur de langue (maquettes « Langue · A ») : sur les pages anglaises dès maintenant ; sur les françaises une fois
# l'anglais ouvert au public (la PR de mise en ligne passe EN_OUVERT à True). public/lang-menu.js le fait marcher.
EN_OUVERT = True
PAIRES = {'mentions-legales': 'legal', 'cgv': 'terms', 'confidentialite': 'privacy'}
GLOBE = '''<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"></circle><path d="M3 12h18M12 3c2.4 2.5 3.7 5.5 3.7 9s-1.3 6.5-3.7 9c-2.4-2.5-3.7-5.5-3.7-9S9.6 5.5 12 3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path></svg>'''
CHEV = '''<svg class="lg-chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>'''
CHECK = '''<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>'''


def selecteur(slug, lang):
    """Le bouton « Français ⌄ » et son menu de deux lignes, ouvert vers le haut (pied de page)."""
    if lang == 'fr' and not EN_OUVERT:
        return ''
    fr_slug = slug if lang == 'fr' else {v: k for k, v in PAIRES.items()}[slug]
    hrefs = {'fr': f'/{fr_slug}', 'en': f'/en/{PAIRES[fr_slug]}'}
    noms = {'fr': 'Français', 'en': 'English'}
    item = lambda k: (f'<button type="button" role="menuitemradio" aria-checked="{"true" if k == lang else "false"}" lang="{k}" data-go="{k}" data-href="{hrefs[k]}">'
                      f'{noms[k]}{"<span class=lg-ok>" + CHECK + "</span>" if k == lang else ""}</button>')
    aria = 'Langue' if lang == 'fr' else 'Language'
    return (f'<span class="lg" data-lang-menu><button type="button" aria-haspopup="menu" aria-expanded="false" aria-label="{aria}{" :" if lang == "fr" else ":"} {noms[lang]}">'
            f'{GLOBE}<span>{noms[lang]}</span>{CHEV}</button><span role="menu" aria-label="{aria}" hidden>{item("fr")}{item("en")}</span></span>')


SEL_CSS = '''  .lg { position: relative; display: inline-flex; }
  .lg > button { appearance: none; margin: 0; display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 12px 0 10px; border: 0; border-radius: 999px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12); background: rgba(255,255,255,0.04); color: #C9CED8; font: inherit; font-size: 14px; font-weight: 500; white-space: nowrap; cursor: pointer; }
  .lg[data-open] > button { box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22); background: rgba(255,255,255,0.08); color: #FFFFFF; }
  .lg-chev { transition: transform 0.2s ease; }
  .lg[data-open] .lg-chev { transform: rotate(180deg); }
  .lg [role="menu"] { position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 5; width: 208px; padding: 6px; border-radius: 14px; background: #121722; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10), 0 24px 60px rgba(0,0,0,0.55); display: flex; flex-direction: column; gap: 2px; }
  .lg [role="menu"][hidden] { display: none; }
  .lg [role="menuitemradio"] { appearance: none; border: 0; margin: 0; width: 100%; height: 44px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; font-weight: 500; color: #C9CED8; background: transparent; cursor: pointer; text-align: left; }
  .lg [aria-checked="true"] { font-weight: 600; color: #FFFFFF; background: rgba(255,255,255,0.07); }
  .lg-ok { display: flex; color: #4C9AFF; }
  footer { align-items: center; }
'''


def page(slug, title, intro, body, maj=MAJ, lang='fr'):
    f = FRAME[lang]
    sel = selecteur(slug, lang)
    sel_css = SEL_CSS if sel else ''
    robots = ''  # les deux langues dans les moteurs depuis l'ouverture de l'anglais
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{robots}<title>{title} · Kopycat</title>
<meta name="description" content="{intro}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@700&display=swap" rel="stylesheet">
<style>
  :root {{ color-scheme: dark; }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; background: #05070C; color: #C9CED8; font: 16px/1.65 Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }}
  header, main, footer {{ max-width: 760px; margin: 0 auto; padding: 0 20px; }}
  header {{ display: flex; align-items: center; justify-content: space-between; height: 72px; }}
  .logo {{ display: inline-flex; align-items: center; gap: 10px; color: #FFFFFF; text-decoration: none; font-family: 'Inter Tight', Inter, sans-serif; font-weight: 700; font-size: 20px; letter-spacing: -0.03em; }}
  .logo img {{ width: 24px; height: 24px; }}
  header nav a {{ color: #9AA3B2; text-decoration: none; font-size: 14px; margin-left: 18px; }}
  header nav a:hover, header nav a[aria-current] {{ color: #FFFFFF; }}
  main {{ padding-top: 40px; padding-bottom: 72px; }}
  h1 {{ margin: 0 0 8px; color: #FFFFFF; font-family: 'Inter Tight', Inter, sans-serif; font-size: clamp(32px, 6vw, 44px); line-height: 1.08; letter-spacing: -0.04em; }}
  .maj {{ margin: 0 0 32px; color: #8A93A3; font-size: 14px; }}
  .intro {{ margin: 0 0 8px; font-size: 17px; color: #E6E9EF; }}
  h2 {{ margin: 40px 0 10px; color: #FFFFFF; font-size: 19px; letter-spacing: -0.01em; }}
  p, li {{ margin: 0 0 12px; }}
  ul {{ margin: 0 0 12px; padding-left: 22px; }}
  strong {{ color: #E6E9EF; font-weight: 600; }}
  a {{ color: #4C9AFF; }}
  @media (max-width: 600px) {{ header nav {{ display: none; }} }}
  footer {{ border-top: 1px solid rgba(255,255,255,0.08); padding-top: 22px; padding-bottom: 40px; font-size: 14px; color: #8A93A3; display: flex; flex-wrap: wrap; gap: 8px 20px; }}
  footer a {{ color: #9AA3B2; text-decoration: none; }}
  footer a:hover {{ color: #FFFFFF; }}
{sel_css}</style>
</head>
<body>
<header>
  <a class="logo" href="{f['home']}"><img src="/favicon.svg" alt="">kopycat</a>
  <nav>{"".join(f'<a href="{h}"' + (' aria-current="page"' if h.endswith('/' + slug) else '') + f'>{t}</a>' for h, t in f['nav'])}</nav>
</header>
<main>
<h1>{title}</h1>
<p class="maj">{f['updated']}{' :' if lang == 'fr' else ':'} {maj}</p>
<p class="intro">{intro}</p>
{body}
</main>
<footer>
  <span>© 2026 JARVIA STUDIO · Kopycat</span>
  {"".join(f'<a href="{h}">{t}</a>' for h, t in f['foot'])}
{('  ' + sel + chr(10)) if sel else ''}</footer>
{('<script src="/lang-menu.js" defer></script>' + chr(10)) if sel else ''}</body>
</html>
"""

mentions = page("mentions-legales", "Mentions légales",
  "Qui édite Kopycat, qui l’héberge, et comment nous joindre.", f"""
<h2>Éditeur</h2>
<p>Le site et le service Kopycat sont édités par {SOC}.</p>
<p>Numéro de TVA intracommunautaire : FR93132937848.</p>
<p>Directeur de la publication : le président de JARVIA STUDIO.</p>

<h2 id="contact">Contact</h2>
<p>Par e-mail : <a href="mailto:support@kopycat.io">support@kopycat.io</a>.</p>
<p>Par courrier : JARVIA STUDIO, 47 rue Vivienne, 75002 Paris.</p>

<h2>Hébergement</h2>
<p>Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (<a href="https://vercel.com">vercel.com</a>).</p>
<p>Les données du service sont hébergées par Convex, Inc. (États-Unis), sur des serveurs situés dans l’Union européenne (Irlande).</p>

<h2>Propriété intellectuelle</h2>
<p>La marque Kopycat, le site, son interface, ses textes et ses classements sont la propriété de JARVIA STUDIO. Toute reproduction ou extraction, même partielle, sans autorisation écrite est interdite.</p>
<p>Les noms, logos et icônes des applications, ainsi que les vidéos, miniatures, pseudos et photos de profil des comptes cités, restent la propriété de leurs titulaires. Kopycat les montre pour informer sur les tendances publiques de TikTok et Instagram ; il ne revendique aucun droit sur eux et n’est affilié à aucune de ces applications ni à TikTok ou Instagram.</p>

<h2>Signaler un contenu</h2>
<p>Un titulaire de droits ou un créateur qui souhaite qu’un contenu le concernant soit retiré peut l’écrire à l’adresse de contact ci-dessus, en indiquant le lien de la page. La demande est traitée dans les meilleurs délais.</p>
""")

cgv = page("cgv", "Conditions générales de vente",
  "Les règles de l’abonnement Kopycat Pro : ce qu’il comprend, son prix, sa durée et comment l’arrêter.", f"""
<h2>1. Objet</h2>
<p>Les présentes conditions générales de vente (CGV) s’appliquent à tout abonnement au service Kopycat souscrit sur le site par une personne physique ou morale (le « Membre »), auprès de {SOC} (« JARVIA STUDIO »). Souscrire un abonnement vaut acceptation des CGV en vigueur à ce moment.</p>

<h2>2. Le service</h2>
<p>Kopycat est un service en ligne qui repère les applications, les formats de vidéos et les créateurs qui font des vues sur TikTok et Instagram, à partir d’informations publiques, et les présente par marché, par niche et dans le temps. L’abonnement Kopycat Pro donne accès à l’ensemble des apps, marchés, fiches et vidéos du service, pendant toute la durée de l’abonnement, ou sans limite de durée pour le plan à vie (article 5).</p>
<p>Kopycat est un outil d’information. Il ne garantit aucun résultat : vues, téléchargements ou revenus dépendent de ce que chaque Membre en fait. Les chiffres affichés sont des relevés de sources publiques et peuvent comporter des écarts.</p>

<h2>3. Prix</h2>
<ul>
<li>Kopycat Pro mensuel : 29,99 € TTC par mois.</li>
<li>Kopycat Pro à vie : 49 € TTC, payés une seule fois.</li>
<li>Sur le site en anglais, les mêmes formules en dollars américains : 29,99 $ US par mois, et 59 $ US une seule fois pour le plan à vie, toutes taxes comprises.</li>
</ul>
<p>Les prix sont indiqués en euros, toutes taxes comprises (TVA française de 20 % incluse), ou en dollars américains toutes taxes comprises sur le site en anglais. JARVIA STUDIO peut modifier ses prix ; un nouveau prix ne s’applique qu’à la période d’abonnement suivante, après information du Membre.</p>
<p>Pendant un test de prix ouvert le 6 décembre 2026, une partie des nouveaux visiteurs, tirée au hasard, se voit proposer Kopycat Pro à 19,99 € TTC par mois (19,99 $ US toutes taxes comprises sur le site en anglais) ; le plan à vie est au même prix pour tous. Le prix applicable est celui affiché au Membre au moment de la souscription.</p>
<p>L’abonnement annuel n’est plus proposé. Un abonnement annuel déjà souscrit garde le prix affiché lors de sa souscription et continue de se renouveler chaque année jusqu’à sa résiliation.</p>

<h2>4. Commande et paiement</h2>
<p>L’abonnement se souscrit en ligne depuis la page Tarifs, après création d’un compte. Le paiement se fait par carte bancaire, au moment de la souscription puis à chaque renouvellement (le plan à vie se paie une seule fois), par l’intermédiaire de Whop (Whop, Inc.), prestataire de paiement sécurisé : JARVIA STUDIO n’a jamais accès aux numéros de carte. Une facture est disponible pour chaque paiement.</p>

<h2>5. Durée, renouvellement et résiliation</h2>
<p>L’abonnement mensuel se renouvelle automatiquement chaque mois, l’abonnement annuel déjà souscrit chaque année, jusqu’à résiliation. Pour l’abonnement annuel, le Membre est informé par e-mail avant chaque renouvellement.</p>
<p>Le plan à vie est payé une seule fois et ne se renouvelle pas. Il donne accès à Kopycat Pro sans limite de durée, tant que JARVIA STUDIO exploite le service Kopycat. Il n’y a rien à résilier : le Membre peut fermer son compte à tout moment, ce qui met fin à cet accès.</p>
<p>Le Membre peut résilier à tout moment depuis les Réglages de son compte (Réglages › Formule et facturation). La résiliation prend effet à la fin de la période déjà payée : l’accès reste ouvert jusque-là, et aucune somme n’est due pour la suite. Une période commencée n’est pas remboursée, sauf exercice du droit de rétractation ci-dessous.</p>

<h2>6. Droit de rétractation</h2>
<p>Le Membre consommateur dispose d’un délai de 14 jours à compter de la souscription pour se rétracter, sans avoir à se justifier (article L221-18 du Code de la consommation), en l’écrivant à JARVIA STUDIO à l’adresse figurant dans les <a href="/mentions-legales#contact">mentions légales</a>. Il est alors remboursé dans les 14 jours, par le même moyen de paiement.</p>
<p>Le service étant fourni immédiatement, le Membre qui demande, lors de la souscription, à accéder à Kopycat Pro sans attendre la fin de ce délai, et qui renonce expressément à son droit de rétractation, perd ce droit dès que l’accès lui est ouvert (article L221-28 du Code de la consommation).</p>

<h2 id="garantie">7. Garantie « Remboursé + 100 € »</h2>
<p>Quand la garantie « Remboursé + 100 € » est présentée au Membre au moment de sa souscription, elle s’applique dans les conditions suivantes :</p>
<ul>
<li>le Membre publie au moins 2 vidéos par jour pendant les 30 jours qui suivent sa souscription ;</li>
<li>si, au terme de ces 30 jours, aucun client n’a payé ce que le Membre a lancé, le Membre envoie les liens de ses vidéos à JARVIA STUDIO, à l’adresse figurant dans les <a href="/mentions-legales#contact">mentions légales</a> ;</li>
<li>après vérification de ces liens, JARVIA STUDIO rembourse au Membre la totalité des sommes payées pour l’abonnement, y compris pour le plan à vie ou la formule annuelle, et lui verse 100 € en plus (100 $ US pour un abonnement souscrit en dollars), dans les 14 jours.</li>
</ul>
<p>Cette garantie s’ajoute au droit de rétractation de l’article 6.</p>

<h2>8. Utilisation du service</h2>
<p>Le compte est personnel. Il est interdit de partager ses accès, de revendre ou de republier tout ou partie du contenu de Kopycat, ou d’en extraire les données de manière automatisée. En cas de manquement, JARVIA STUDIO peut suspendre ou fermer le compte après en avoir informé le Membre.</p>

<h2>9. Disponibilité et responsabilité</h2>
<p>JARVIA STUDIO fait ses meilleurs efforts pour que Kopycat soit accessible en permanence et que ses données soient à jour, sans pouvoir le garantir : des interruptions de maintenance ou des incidents techniques peuvent survenir. Sa responsabilité ne peut être engagée pour un dommage indirect, ni pour les décisions prises par le Membre à partir des informations du service.</p>

<h2>10. Données personnelles</h2>
<p>Les données du Membre sont traitées comme décrit dans la <a href="/confidentialite">politique de confidentialité</a>.</p>

<h2>11. Réclamations et médiation</h2>
<p>Toute réclamation peut être adressée à JARVIA STUDIO à l’adresse figurant dans les <a href="/mentions-legales#contact">mentions légales</a>. À défaut de solution amiable, le Membre consommateur peut recourir gratuitement à un médiateur de la consommation (article L612-1 du Code de la consommation).</p>

<h2>12. Droit applicable</h2>
<p>Les présentes CGV sont soumises au droit français. En cas de litige, et à défaut d’accord amiable, les tribunaux français sont compétents ; le Membre consommateur peut saisir la juridiction de son domicile.</p>

<h2>13. Modification des CGV</h2>
<p>JARVIA STUDIO peut faire évoluer les CGV. Les CGV applicables sont celles en vigueur à la date de la souscription ou du renouvellement ; le Membre est informé de toute modification avant qu’elle s’applique à lui.</p>
""", maj="9 décembre 2026")  # le plan à vie (49 €, 59 $) remplace l'annuel ; avant : garantie « Remboursé + 100 € », 7 déc.

conf = page("confidentialite", "Politique de confidentialité",
  "Les données que Kopycat utilise, pourquoi, avec qui, combien de temps, et vos droits.", f"""
<h2>Responsable du traitement</h2>
<p>Le responsable du traitement est {SOC}. Pour toute question ou demande sur vos données, écrivez à l’adresse figurant dans les <a href="/mentions-legales#contact">mentions légales</a>.</p>

<h2>Les données de votre compte</h2>
<ul>
<li><strong>Ce que nous gardons</strong> : votre adresse e-mail ; votre mot de passe, sous une forme chiffrée que nous ne pouvons pas relire ; ce que vous gardez dans Kopycat (apps suivies, dossiers, alertes) ; et, quand vous vous abonnez, les informations de votre abonnement et de vos factures. Si vous vous connectez avec Google, nous recevons votre adresse e-mail Google.</li>
<li><strong>Pourquoi</strong> : créer et sécuriser votre compte, vous donner accès au service et à votre abonnement (exécution du contrat) ; tenir la comptabilité (obligation légale) ; prévenir les abus (intérêt légitime).</li>
<li><strong>Combien de temps</strong> : tant que votre compte existe ; il est supprimé, avec ce que vous y gardez, quand vous en faites la demande. Les factures sont conservées 10 ans, comme l’exige la loi.</li>
<li><strong>Paiement</strong> : vos données de carte sont traitées directement par notre prestataire de paiement, Whop ; nous n’y avons jamais accès. Pour relier votre abonnement à votre compte, nous lui transmettons l’identifiant de votre compte Kopycat.</li>
<li><strong>Offres par e-mail</strong> : si votre compte n’a pas d’abonnement, nous pouvons vous envoyer par e-mail des offres sur l’abonnement Kopycat Pro (intérêt légitime). Chacun de ces e-mails contient un lien pour ne plus en recevoir ; vous pouvez aussi le demander à l’adresse de contact.</li>
</ul>

<h2>Les données des créateurs affichés</h2>
<p>Kopycat montre des informations publiques de comptes TikTok et Instagram qui parlent d’applications : pseudo, photo de profil, biographie, vidéos publiques et leurs miniatures, nombres de vues et d’abonnés. Elles sont relevées sur les pages publiques de ces réseaux, pour informer sur les tendances (intérêt légitime de JARVIA STUDIO et de ses Membres).</p>
<p>Certaines informations sont estimées automatiquement à partir de ces contenus publics, notamment le type de contenu d’une vidéo, le texte affiché à l’écran, la langue et le genre apparent de la personne qui se montre dans les vidéos. Ces estimations peuvent être inexactes.</p>
<p>Un créateur peut s’opposer à ce traitement et demander le retrait de son compte de Kopycat en écrivant à l’adresse de contact. Les informations d’un compte qui n’est plus public ne sont plus mises à jour.</p>

<h2>Prestataires</h2>
<p>Nous faisons appel à des prestataires qui traitent des données pour notre compte, et pour ce seul usage :</p>
<ul>
<li>Vercel Inc. (États-Unis) : hébergement du site ;</li>
<li>Convex, Inc. (États-Unis) : base de données du service, sur des serveurs situés dans l’Union européenne (Irlande) ;</li>
<li>Anthropic PBC (États-Unis) : lecture automatique des miniatures de vidéos publiques ;</li>
<li>Resend, Inc. (États-Unis) : envoi des e-mails du service, comme le code qui permet de changer un mot de passe oublié, et des offres ;</li>
<li>Google (si vous choisissez la connexion avec Google) ;</li>
<li>Whop, Inc. (États-Unis) : paiement et gestion de l’abonnement, quand vous vous abonnez ;</li>
<li>PostHog, Inc. (États-Unis) : mesure de l’usage du parcours d’inscription, sur des serveurs situés dans l’Union européenne.</li>
</ul>
<p>Quand des données sont transférées hors de l’Union européenne, ce transfert est encadré par les garanties prévues par le RGPD, comme les clauses contractuelles types de la Commission européenne.</p>

<h2>Cookies et stockage</h2>
<p>Kopycat garde votre connexion dans le stockage de votre navigateur, ce qui est indispensable au fonctionnement du service. Kopycat ne dépose aucun cookie publicitaire.</p>
<p>Quand vous choisissez la langue du site (français ou anglais), ce choix est gardé un an dans un cookie, <code>kp_lang</code>, qui ne contient que la langue : il sert à vous montrer le site dans cette langue à votre prochaine visite.</p>
<p>Pour compter ses visites, le site ajoute 1 à un compteur par heure quand vous ouvrez l’accueil ou les tarifs. Ce compteur ne contient ni cookie, ni identifiant, ni adresse IP : il ne permet pas de vous reconnaître. Un simple repère, effacé à la fermeture de l’onglet, évite de compter deux fois la même visite.</p>
<p>Nous mesurons l’usage du parcours d’inscription (écrans vus, réponses, paiements) avec PostHog, hébergé dans l’Union européenne, sous un identifiant aléatoire gardé dans votre navigateur, sans cookie publicitaire.</p>

<h2>Vos droits</h2>
<p>Vous pouvez à tout moment accéder à vos données, les faire rectifier ou supprimer, en limiter le traitement, vous y opposer et en demander la portabilité, en écrivant à l’adresse de contact. Vous pouvez aussi adresser une réclamation à la CNIL (<a href="https://www.cnil.fr">cnil.fr</a>).</p>
""", maj="6 décembre 2026")  # offres par e-mail (convex/relance.ts)

for name, html in [("mentions-legales.html", mentions), ("cgv.html", cgv), ("confidentialite.html", conf)]:
    open(f"{OUT}/{name}", "w").write(html)
    print("écrit", name, len(html))

# ─── English (US) ───
# A faithful translation of the French pages: the company, French law and the French consumer rules still apply.
MAJ_EN = "November 24, 2026"
SOC_EN = "JARVIA STUDIO, a French simplified joint-stock company (société par actions simplifiée) with share capital of €50, registered with the Paris Trade and Companies Register (RCS) under number 132 937 848, with its registered office at 47 rue Vivienne, 75002 Paris, France"

legal_en = page("legal", "Legal notice",
  "Who publishes Kopycat, who hosts it, and how to reach us.", f"""
<h2>Publisher</h2>
<p>The Kopycat website and service are published by {SOC_EN}.</p>
<p>EU VAT number: FR93132937848.</p>
<p>Publication director: the president of JARVIA STUDIO.</p>

<h2 id="contact">Contact</h2>
<p>By email: <a href="mailto:support@kopycat.io">support@kopycat.io</a>.</p>
<p>By mail: JARVIA STUDIO, 47 rue Vivienne, 75002 Paris, France.</p>

<h2>Hosting</h2>
<p>The website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States (<a href="https://vercel.com">vercel.com</a>).</p>
<p>The service’s data is hosted by Convex, Inc. (United States), on servers located in the European Union (Ireland).</p>

<h2>Intellectual property</h2>
<p>The Kopycat brand, the website, its interface, its text and its rankings are the property of JARVIA STUDIO. Any reproduction or extraction, in whole or in part, without written permission is prohibited.</p>
<p>App names, logos and icons, as well as the videos, thumbnails, usernames and profile pictures of the accounts shown, remain the property of their owners. Kopycat shows them to report on public trends on TikTok and Instagram; it claims no rights over them and is not affiliated with any of these apps, or with TikTok or Instagram.</p>

<h2>Reporting content</h2>
<p>A rights holder or creator who wants content concerning them removed can write to the contact address above and include a link to the page. Requests are handled as quickly as possible.</p>
""", maj=MAJ_EN, lang='en')

terms_en = page("terms", "Terms of sale",
  "How the Kopycat Pro subscription works: what it includes, what it costs, how long it lasts and how to cancel it.", f"""
<h2>1. Scope</h2>
<p>These terms of sale (the “Terms”) apply to any subscription to the Kopycat service purchased on the website by an individual or a legal entity (the “Member”) with {SOC_EN} (“JARVIA STUDIO”). Subscribing means accepting the Terms in force at that time.</p>

<h2>2. The service</h2>
<p>Kopycat is an online service that spots the apps, video formats and creators getting views on TikTok and Instagram, based on public information, and presents them by market, by niche and over time. The Kopycat Pro subscription gives access to all of the service’s apps, markets, pages and videos for as long as the subscription lasts, or with no time limit for the lifetime plan (section 5).</p>
<p>Kopycat is an information tool. It guarantees no results: views, downloads and revenue depend on what each Member does with it. The figures shown are taken from public sources and may contain discrepancies.</p>

<h2>3. Price</h2>
<ul>
<li>Kopycat Pro monthly: €29.99 per month, taxes included.</li>
<li>Kopycat Pro lifetime: €49, taxes included, paid once.</li>
<li>On the English-language website, the same plans in US dollars: $29.99 per month, and $59 paid once for the lifetime plan, taxes included.</li>
</ul>
<p>Prices are shown including all taxes: in euros (20% French VAT included) or, on the English-language website, in US dollars. JARVIA STUDIO may change its prices; a new price only applies from the next subscription period, after the Member has been informed.</p>
<p>During a price test opened on December 6, 2026, some new visitors, picked at random, are offered Kopycat Pro at €19.99 per month, taxes included ($19.99, taxes included, on the English-language website); the lifetime plan is the same price for everyone. The applicable price is the one shown to the Member when subscribing.</p>
<p>The yearly subscription is no longer offered. A yearly subscription already taken keeps the price shown when it was taken and keeps renewing every year until it is canceled.</p>

<h2>4. Ordering and payment</h2>
<p>Subscriptions are purchased online from the Pricing page, after creating an account. Payment is made by credit or debit card, when subscribing and then at each renewal (the lifetime plan is paid once), through Whop (Whop, Inc.), a secure payment provider; JARVIA STUDIO never has access to card numbers. An invoice is available for each payment.</p>

<h2>5. Term, renewal and cancellation</h2>
<p>The monthly subscription renews automatically every month, and a yearly subscription already taken every year, until it is canceled. For the yearly subscription, the Member is notified by email before each renewal.</p>
<p>The lifetime plan is paid once and does not renew. It gives access to Kopycat Pro with no time limit, for as long as JARVIA STUDIO operates the Kopycat service. There is nothing to cancel: the Member can close their account at any time, which ends this access.</p>
<p>The Member can cancel at any time from their account settings (Settings › Plan &amp; billing). Cancellation takes effect at the end of the period already paid for: access remains available until then, and nothing further is owed. A period that has already started is not refunded, unless the Member exercises the right of withdrawal described below.</p>

<h2>6. Right of withdrawal</h2>
<p>A Member who is a consumer may withdraw from the contract within 14 days of subscribing, without giving any reason (Article L221-18 of the French Consumer Code), by writing to JARVIA STUDIO at the address given in the <a href="/en/legal#contact">legal notice</a>. They are then refunded within 14 days, using the same payment method.</p>
<p>Because the service is provided immediately, a Member who asks, when subscribing, to access Kopycat Pro without waiting for the withdrawal period to end, and who expressly waives their right of withdrawal, loses that right as soon as access is granted (Article L221-28 of the French Consumer Code).</p>

<h2 id="garantie">7. “Refunded + $100” guarantee</h2>
<p>When the “Refunded + $100” guarantee is shown to the Member at the time of subscribing, it applies on the following terms:</p>
<ul>
<li>the Member publishes at least 2 videos a day for the 30 days following their subscription;</li>
<li>if, at the end of those 30 days, no customer has paid for what the Member launched, the Member sends the links to their videos to JARVIA STUDIO at the address given in the <a href="/en/legal#contact">legal notice</a>;</li>
<li>after checking those links, JARVIA STUDIO refunds the Member all amounts paid for the subscription, including for the lifetime or yearly plan, and pays them an additional US$100 (€100 for a subscription in euros), within 14 days.</li>
</ul>
<p>This guarantee is in addition to the right of withdrawal in section 6.</p>

<h2>8. Use of the service</h2>
<p>Each account is personal to its holder. Sharing access, reselling or republishing all or part of Kopycat’s content, or extracting its data by automated means is prohibited. In case of a breach, JARVIA STUDIO may suspend or close the account after informing the Member.</p>

<h2>9. Availability and liability</h2>
<p>JARVIA STUDIO uses its best efforts to keep Kopycat available at all times and its data up to date, but cannot guarantee either: maintenance downtime or technical incidents may occur. JARVIA STUDIO cannot be held liable for indirect damages, or for decisions the Member makes based on information from the service.</p>

<h2>10. Personal data</h2>
<p>The Member’s data is processed as described in the <a href="/en/privacy">privacy policy</a>.</p>

<h2>11. Complaints and mediation</h2>
<p>Any complaint can be sent to JARVIA STUDIO at the address given in the <a href="/en/legal#contact">legal notice</a>. If the complaint cannot be resolved amicably, a Member who is a consumer may refer it to a consumer mediator free of charge (Article L612-1 of the French Consumer Code).</p>

<h2>12. Governing law</h2>
<p>These Terms are governed by French law. In case of a dispute, and if no amicable agreement is reached, the French courts have jurisdiction; a Member who is a consumer may bring the matter before the court where they live.</p>

<h2>13. Changes to the Terms</h2>
<p>JARVIA STUDIO may update the Terms. The applicable Terms are those in force on the date of subscription or renewal; the Member is informed of any change before it applies to them.</p>
""", maj="December 9, 2026", lang='en')  # the lifetime plan ($59, €49) replaces the yearly plan ; before: "Refunded + $100" guarantee, Dec 7

privacy_en = page("privacy", "Privacy policy",
  "What data Kopycat uses, why, who it’s shared with, how long it’s kept, and your rights.", f"""
<h2>Data controller</h2>
<p>The data controller is {SOC_EN}. For any question or request about your data, write to the address given in the <a href="/en/legal#contact">legal notice</a>.</p>

<h2>Your account data</h2>
<ul>
<li><strong>What we keep</strong>: your email address; your password, in an encrypted form that we cannot read; what you save in Kopycat (followed apps, folders, alerts); and, when you subscribe, your subscription and invoice information. If you log in with Google, we receive your Google email address.</li>
<li><strong>Why</strong>: to create and secure your account and give you access to the service and your subscription (performance of a contract); to keep our accounting records (legal obligation); to prevent abuse (legitimate interests).</li>
<li><strong>How long</strong>: as long as your account exists; it is deleted, along with what you saved in it, when you ask us to. Invoices are kept for 10 years, as required by law.</li>
<li><strong>Payment</strong>: your card details are processed directly by our payment provider, Whop; we never have access to them. To link your subscription to your account, we send Whop your Kopycat account ID.</li>
<li><strong>Offers by email</strong>: if your account has no subscription, we may email you offers on the Kopycat Pro subscription (legitimate interests). Each of these emails has a link to stop receiving them; you can also ask at the contact address.</li>
</ul>

<h2>Data about the creators shown</h2>
<p>Kopycat shows public information from TikTok and Instagram accounts that talk about apps: username, profile picture, bio, public videos and their thumbnails, view counts and follower counts. It is collected from these platforms’ public pages to report on trends (legitimate interests of JARVIA STUDIO and its Members).</p>
<p>Some information is estimated automatically from this public content, including the type of content in a video, the text shown on screen, the language, and the apparent gender of the person appearing in the videos. These estimates may be inaccurate.</p>
<p>A creator can object to this processing and ask for their account to be removed from Kopycat by writing to the contact address. Information about an account that is no longer public is no longer updated.</p>

<h2>Service providers</h2>
<p>We use service providers that process data on our behalf, and only for that purpose:</p>
<ul>
<li>Vercel Inc. (United States): website hosting;</li>
<li>Convex, Inc. (United States): the service’s database, on servers located in the European Union (Ireland);</li>
<li>Anthropic PBC (United States): automated reading of public video thumbnails;</li>
<li>Resend, Inc. (United States): sending the service’s emails, such as the code used to reset a forgotten password, and offers;</li>
<li>Google (if you choose to log in with Google);</li>
<li>Whop, Inc. (United States): payment and subscription management, when you subscribe;</li>
<li>PostHog, Inc. (United States): measuring how the sign-up flow is used, on servers located in the European Union.</li>
</ul>
<p>When data is transferred outside the European Union, the transfer is subject to the safeguards provided for by the GDPR, such as the European Commission’s standard contractual clauses.</p>

<h2>Cookies and storage</h2>
<p>Kopycat keeps you logged in using your browser’s storage, which the service needs to work. Kopycat sets no advertising cookies.</p>
<p>When you choose the website’s language (English or French), that choice is kept for one year in a cookie, <code>kp_lang</code>, which contains only the language: it is used to show you the website in that language on your next visit.</p>
<p>To count its visits, the website adds 1 to an hourly counter when you open the home page or the pricing page. This counter contains no cookie, no identifier and no IP address: it cannot be used to recognize you. A simple marker, deleted when you close the tab, prevents the same visit from being counted twice.</p>
<p>We measure how the sign-up flow is used (screens viewed, answers, payments) with PostHog, hosted in the European Union, using a random identifier stored in your browser and no advertising cookies.</p>

<h2>Your rights</h2>
<p>At any time, you can access your data, have it corrected or deleted, restrict or object to its processing, and request its portability, by writing to the contact address. You can also file a complaint with the CNIL, the French data protection authority (<a href="https://www.cnil.fr/en">cnil.fr</a>).</p>
""", maj="December 6, 2026", lang='en')  # offers by email (convex/relance.ts)

import os
os.makedirs(f"{OUT}/en", exist_ok=True)
for name, html in [("legal.html", legal_en), ("terms.html", terms_en), ("privacy.html", privacy_en)]:
    open(f"{OUT}/en/{name}", "w").write(html)
    print("écrit en/" + name, len(html))
