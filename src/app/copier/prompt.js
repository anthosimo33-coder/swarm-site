// « Copier le site » : le prompt qu'un abonné colle dans Claude pour refaire la page d'accueil d'une app au pixel, sous
// une marque à lui. Testé sur Shortfy le 02/12/2026 dans des Claude neufs.
// Le prompt est écrit dans la langue de l'app ; le site à produire, dans la langue choisie dans la fenêtre.
// La fiche de mesures (convex/kitMath.ts) est jointe à la fin du prompt ; les fils de fer, dans le zip à télécharger.
import { specMarkdown } from '../../../convex/kitMath.ts';

const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

/**
 * @param kit   ce que convex/kits.ts:get rend pour un kit prêt (measure, inv, pitch, site, shots)
 * @param app   { name }
 * @param opts  { ui: 'fr'|'en' (langue du prompt), site: 'fr'|'en' (langue du site à produire), tool: 'web'|'code' }
 */
export function buildPrompt(kit, app, { ui = 'fr', site = 'fr', tool = 'web' } = {}) {
  const spec = parse(kit.measure);
  const inv = parse(kit.inv);
  const md = spec ? specMarkdown(spec, inv, ui) : '';
  const shots = kit.shots || 10;
  const facts = (inv && inv.produit && (inv.produit[ui] || inv.produit.fr)) || (ui === 'fr' ? kit.pitch : null) || null;
  return (ui === 'en' ? en : fr)({ name: app.name, url: kit.site, facts, site, tool, shots, md });
}

function fr({ name, url, facts, site, tool, shots, md }) {
  const lang = site === 'en' ? 'anglais américain' : 'français';
  const market = site === 'en' ? 'États-Unis' : 'France';
  const files = tool === 'code'
    ? `- Les ${shots} fils de fer (\`fil-de-fer-ordinateur-*.png\` à 1440 px, \`fil-de-fer-telephone-*.png\` à 390 px) sont dans le dossier où j'ai décompressé le zip : ouvre-les tous avant de commencer.`
    : `- Les ${shots} images jointes à ce message (\`fil-de-fer-ordinateur-*.png\` à 1440 px, \`fil-de-fer-telephone-*.png\` à 390 px) : regarde-les toutes avant de commencer.`;
  return `# Reconstruis le site de ${name}, au pixel, sous une marque à toi

Tu es à la fois intégrateur front-end senior, directeur artistique et copywriter senior. Tu vas reconstruire la page d'accueil de **${name}** (${url}) au pixel près : même mise en page, mêmes sections dans le même ordre, mêmes largeurs, hauteurs, espacements, tailles de texte, rayons, ombres, mêmes animations et même comportement sur téléphone. Mais la marque, la direction artistique et chaque mot seront neufs.

## Ce que je te donne

Mes réglages (garde les valeurs par défaut si je n'ai rien changé) :
- Mon produit : un produit de la même catégorie que ${name}, avec les mêmes fonctions.
- Langue du site : ${lang}.
- Marché : ${market}.
- Nom de marque : à trouver par toi.

${facts ? `Ce qu'est ${name} (des faits, pas des textes à reprendre) : ${facts}\n\n` : ''}Ce qui fait foi :
- La fiche de mesures, à la fin de ce message. Elle a été relevée dans un navigateur, à 1440 px et à 390 px de large. Pour chaque section, elle donne sa position, sa hauteur, ses conteneurs, ses grilles, ses textes (police, taille, interligne, interlettre, nombre de lignes, nombre de caractères), ses médias et ses animations.
${files} C'est la page en gris, sans aucun texte ni image : barres foncées = texte en gras, barres grises = texte courant, boîtes hachurées = images ou vidéos, avec leurs dimensions. Le nom de chaque fichier donne la tranche de hauteur couverte (\`y0-1600\`…).

S'il te manque les images, dis-le-moi avant de commencer : sans elles, tu ne peux pas tenir le pixel.

## Ce que tu reprends, ce que tu ne reprends jamais

Tu reprends uniquement la structure :
- la grille, les positions et les dimensions ;
- les espacements et l'échelle typographique (tailles, interlignes, graisses) ;
- les rayons, la profondeur des ombres et les effets de verre ;
- l'ordre et la fonction des sections ;
- les animations : type, durée, courbe et déclenchement ;
- les points de rupture.

Tu ne reprends jamais, même reformulé de près :
- aucun texte de ${name} : ni titre, ni slogan, ni question de FAQ, ni libellé de bouton ;
- ni son nom, ni son logo, ni ses images, vidéos, captures ou icônes maison ;
- ni son code source : n'ouvre pas son site, tu écris ton propre code ;
- aucun chiffre ni preuve sociale : nombre d'utilisateurs, avis, notes, logos de clients. Mets un emplacement visible \`[À REMPLIR : nombre d'utilisateurs réel]\`, jamais un chiffre inventé ;
- aucune marque d'un tiers présentée comme partenaire. Les icônes de réseaux sociaux et le nom d'un service tiers ne servent qu'à dire « compatible avec », dans leur forme officielle.

Si tu n'es pas sûr qu'un élément relève de la structure ou du contenu, traite-le comme du contenu et refais-le.

## Étape 1 — La marque (avant tout code)

1. **Le nom.**
   - Propose 12 noms courts (1 à 3 syllabes), faciles à dire à l'oral, qui évoquent le résultat pour le client plutôt que la technique.
   - Écarte d'office les noms proches de ${name}, les mots génériques et ceux qu'une grande marque utilise déjà.
   - Retiens-en un et donne 3 remplaçants.
   - Indique ce que je dois vérifier moi-même avant d'acheter quoi que ce soit : domaine, marques (INPI, EUIPO, USPTO), pseudos sur les réseaux. Tu ne peux pas le vérifier toi-même, ne prétends pas l'avoir fait.
2. **La proposition de valeur.**
   - Une promesse en une phrase de moins de 12 mots, qu'un jeune de 20 ans comprend du premier coup.
   - Elle doit être concrète (un résultat, un délai, un public) et différente de l'angle de ${name}.
   - Donne en dessous l'angle choisi et l'objection principale qu'elle lève.
3. **La direction artistique.** Elle doit être reconnaissable de loin et clairement différente de celle de ${name}, dont les couleurs et les polices sont dans la fiche : n'en reprends aucune.
   - **Palette** : 6 à 8 couleurs, chacune avec un rôle. Fais correspondre un à un les rôles de couleur de la fiche (fond de page, cartes, texte titre, texte courant, accent, boutons, fonds de section) pour que la hiérarchie des contrastes reste la même. Contraste AA sur tout texte.
   - **Polices** : 2 polices Google Fonts au plus (titres + texte), différentes de celles de ${name}, MAIS de chasse proche. Les mêmes mots doivent tenir sur le même nombre de lignes. Ajuste l'interlettre pour retomber sur les largeurs de la fiche, et dis lesquelles tu as ajustées.
   - **Style d'images** : un style net en 3 lignes (cadrage, lumière, matière), puis le brief de chaque média de la page.

## Étape 2 — Les textes

Écris tous les textes de la page comme un copywriter senior de réponse directe. La règle du pixel s'applique aux mots :
- Chaque bloc garde le nombre de lignes de la fiche, à la même largeur. Vise le nombre de caractères indiqué, à ±10 % près.
- Les segments mis en valeur restent à la même place (mot en couleur d'accent, partie en gras).
- Si ta langue est plus longue que l'original, choisis des mots plus courts plutôt que de laisser déborder.
- Ton direct et concret. Des faits et des résultats, pas d'adjectifs.
- Interdits : « révolutionnaire », « boostez », « en quelques clics », « libérez votre créativité », « propulsé par l'IA », « que vous soyez… ou… », les tirets cadratins en cascade, les listes de trois adjectifs.
- Les boutons disent ce qui se passe au clic, en 2 à 4 mots.
- La FAQ répond aux vraies objections d'un débutant : prix, droits, résiliation, niveau requis, temps nécessaire.

## Étape 3 — Le code

Livre **un seul fichier \`index.html\`** autonome : HTML, CSS et JavaScript sans framework, aucune dépendance sauf Google Fonts.

- **Positions** :
  - à 1440 px de large, chaque section commence au \`y\` de la fiche et garde sa hauteur, à 4 px près ;
  - à 390 px, même chose avec les valeurs « Téléphone (390) » de la fiche.
  - Prends les largeurs de conteneur, les marges intérieures, les écarts de grille et les rayons dans la fiche, pas à l'œil.
- **Points de rupture** : ceux de la fiche. Entre deux, la mise en page reste propre (pas de débordement horizontal).
- **Animations** : reprends chaque animation de la fiche avec la même durée, la même courbe et le même déclenchement, sous des noms à toi. Respecte \`prefers-reduced-motion\`.
- **Médias** : tant que je n'ai pas les fichiers, chaque image ou vidéo est un bloc aux dimensions EXACTES de la fiche, peint dans la nouvelle DA (dégradé, motif, forme). Il porte un attribut \`data-media="nom-du-fichier"\` et le brief en commentaire. Les vidéos sont prêtes en \`<video muted loop playsinline>\` : il suffira de renseigner \`src\`.
- **Logo** : un mot-symbole en texte et en SVG, dans la police de titre, à la taille et à la position du logo de la fiche.
- **Accessibilité** : vrais \`<button>\` et \`<a>\`, accordéons au clavier, \`alt\` vides pour les visuels décoratifs, une seule balise \`h1\`.

## Étape 4 — Vérification avant de me rendre la main

- **Si tu peux ouvrir un navigateur**${tool === 'code' ? ' (tu es dans Claude Code : fais-le)' : ''} :
  - affiche ta page à 1440 × 900 puis à 390 × 844, en pleine page ;
  - compare-la aux fils de fer tranche par tranche ;
  - mesure le \`y\` et la hauteur de chaque section, corrige tout écart de plus de 4 px, et recommence jusqu'à ce que tout tombe juste.
- **Sinon** : écris le tableau « section · y attendu · hauteur attendue · comment ton CSS l'obtient » et relis-le contre la fiche.

## Ce que tu me rends, dans cet ordre

1. La fiche de marque : le nom retenu et ses 3 remplaçants, la promesse, la palette, les polices et le style d'images.
2. Le fichier \`index.html\` complet.
3. La liste des médias à produire : nom de fichier, dimensions, durée pour une vidéo, et un prompt de génération prêt à coller dans un générateur d'images ou de vidéos.
4. Le tableau de contrôle des sections (attendu contre obtenu), et ce qui reste à faire de mon côté : les vérifications de nom et les \`[À REMPLIR]\`.

---

${md}`;
}

function en({ name, url, facts, site, tool, shots, md }) {
  const lang = site === 'fr' ? 'French' : 'American English';
  const market = site === 'fr' ? 'France' : 'United States';
  const files = tool === 'code'
    ? `- The ${shots} wireframes (\`fil-de-fer-ordinateur-*.png\` at 1440 px, \`fil-de-fer-telephone-*.png\` at 390 px) are in the folder where I unzipped the kit: open all of them before you start.`
    : `- The ${shots} images attached to this message (\`fil-de-fer-ordinateur-*.png\` at 1440 px, \`fil-de-fer-telephone-*.png\` at 390 px): look at every one before you start.`;
  return `# Rebuild ${name}'s website, pixel for pixel, under a brand of your own

You are a senior front-end developer, art director and senior copywriter in one. You will rebuild the home page of **${name}** (${url}) pixel for pixel: same layout, same sections in the same order, same widths, heights, spacing, type sizes, radii, shadows, same animations and the same behavior on phones. But the brand, the art direction and every word will be new.

## What I'm giving you

My settings (keep the defaults if I haven't changed anything):
- My product: a product in the same category as ${name}, with the same features.
- Site language: ${lang}.
- Market: ${market}.
- Brand name: yours to find.

${facts ? `What ${name} is (facts, not copy to reuse): ${facts}\n\n` : ''}What you must follow exactly:
- The measurement sheet at the end of this message. It was measured in a browser at 1440 px and 390 px wide. For each section it gives its position, height, containers, grids, text (font, size, line height, letter spacing, number of lines, number of characters), media and animations.
${files} They show the page in gray with no text or images: dark bars = bold text, gray bars = body text, hatched boxes = images or videos, with their size. Each file name gives the slice of the page it covers (\`y0-1600\`…).

If the images are missing, tell me before you start: without them you can't hit the pixel.

## What you reuse, and what you never reuse

Reuse the structure only:
- the grid, positions and sizes;
- the spacing and the type scale (sizes, line heights, weights);
- the radii, the depth of the shadows and the glass effects;
- the order and the role of the sections;
- the animations: type, duration, easing and trigger;
- the breakpoints.

Never reuse, not even closely reworded:
- any of ${name}'s copy: no headline, slogan, FAQ question or button label;
- its name, logo, images, videos, screenshots or custom icons;
- its source code: don't open its site, write your own code;
- any figure or social proof: user counts, reviews, ratings, client logos. Put a visible placeholder \`[FILL IN: real number of users]\`, never a made-up number;
- any third-party brand presented as a partner. Social network icons and the name of a third-party service may only say "works with", in their official form.

If you're not sure whether something is structure or content, treat it as content and redo it.

## Step 1 — The brand (before any code)

1. **The name.**
   - Suggest 12 short names (1 to 3 syllables), easy to say out loud, that evoke the result for the customer rather than the technology.
   - Rule out names close to ${name}, generic words and names a big brand already uses.
   - Pick one and give 3 alternatives.
   - List what I must check myself before buying anything: domain, trademarks (USPTO, EUIPO), social handles. You can't check them yourself, so don't pretend you did.
2. **The value proposition.**
   - A one-sentence promise under 12 words that a 20-year-old gets on the first read.
   - It must be concrete (a result, a time frame, an audience) and take a different angle from ${name}.
   - Below it, give the angle you chose and the main objection it removes.
3. **The art direction.** It must be recognizable from a distance and clearly different from ${name}'s, whose colors and fonts are in the sheet: reuse none of them.
   - **Palette**: 6 to 8 colors, each with a role. Map the color roles in the sheet one to one (page background, cards, heading text, body text, accent, buttons, section backgrounds) so the contrast hierarchy stays the same. AA contrast on all text.
   - **Fonts**: at most 2 Google Fonts (headings + text), different from ${name}'s, BUT of similar width. The same words must fit on the same number of lines. Adjust letter spacing to land on the widths in the sheet, and say which ones you adjusted.
   - **Image style**: a clear style in 3 lines (framing, light, texture), then a brief for every media item on the page.

## Step 2 — The copy

Write all the copy on the page like a senior direct-response copywriter. The pixel rule applies to words too:
- Each block keeps the number of lines in the sheet, at the same width. Aim for the character count given, within ±10%.
- Highlighted segments stay in the same place (accent-colored word, bold part).
- If your language runs longer than the original, pick shorter words rather than letting text overflow.
- Direct, concrete tone. Facts and results, not adjectives.
- Banned: "revolutionary", "supercharge", "in just a few clicks", "unleash your creativity", "AI-powered", "whether you're… or…", stacked em dashes, lists of three adjectives.
- Buttons say what happens on click, in 2 to 4 words.
- The FAQ answers a beginner's real objections: price, rights, canceling, skill needed, time needed.

## Step 3 — The code

Deliver **one self-contained \`index.html\` file**: HTML, CSS and JavaScript with no framework and no dependency except Google Fonts.

- **Positions**:
  - at 1440 px wide, each section starts at the sheet's \`y\` and keeps its height, within 4 px;
  - at 390 px, the same with the sheet's "Phone (390)" values.
  - Take container widths, padding, grid gaps and radii from the sheet, not by eye.
- **Breakpoints**: the sheet's. In between, the layout stays clean (no horizontal overflow).
- **Animations**: recreate every animation in the sheet with the same duration, easing and trigger, under your own names. Respect \`prefers-reduced-motion\`.
- **Media**: until I have the files, each image or video is a block with the sheet's EXACT size, painted in the new art direction (gradient, pattern, shape). It carries a \`data-media="file-name"\` attribute and the brief in a comment. Videos are ready as \`<video muted loop playsinline>\`: I'll just fill in \`src\`.
- **Logo**: a text and SVG wordmark in the heading font, at the size and position of the logo in the sheet.
- **Accessibility**: real \`<button>\` and \`<a>\` elements, keyboard-operable accordions, empty \`alt\` on decorative visuals, a single \`h1\`.

## Step 4 — Check before you hand it back

- **If you can open a browser**${tool === 'code' ? ' (you\'re in Claude Code: do it)' : ''}:
  - render your page at 1440 × 900 and at 390 × 844, full page;
  - compare it with the wireframes slice by slice;
  - measure each section's \`y\` and height, fix any gap over 4 px, and repeat until everything lines up.
- **Otherwise**: write the table "section · expected y · expected height · how your CSS gets there" and check it against the sheet.

## What you give me, in this order

1. The brand sheet: the chosen name and its 3 alternatives, the promise, the palette, the fonts and the image style.
2. The complete \`index.html\` file.
3. The list of media to produce: file name, size, length for a video, and a generation prompt ready to paste into an image or video generator.
4. The section check table (expected vs. actual), and what's left for me to do: the name checks and the \`[FILL IN]\` placeholders.

---

${md}`;
}
