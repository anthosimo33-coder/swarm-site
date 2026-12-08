// Constats « moyenne » de l'audit du 19/11 sur l'app (src/app/main.js et ses modules) : une section par constat.
// Les modules de l'app sans DOM (watcher.js, plan.js, scroll.js) avec de faux client, fenêtre et historique ; le build
// pour ce que l'entrée embarque. Le comportement dans le navigateur est vérifié à part (rapport).
// Usage : node scripts/app.test.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { checker, root } from './test-kit.mjs';

const { ok, end } = checker();
const app = (f) => path.join(root, 'src/app', f);
const main = fs.readFileSync(app('main.js'), 'utf8');
const has = (f) => fs.existsSync(app(f));

// ─── F3 : un abonnement que plus rien ne lit est fermé ───
{
  ok(has('watcher.js'), 'F3 : module src/app/watcher.js présent');
  if (has('watcher.js')) {
    const { createWatcher } = await import(app('watcher.js'));
    const open = new Set();
    const client = { watchQuery: (_fn, args) => ({ localQueryResult: () => ({ key: args.key }), onUpdate: () => { open.add(args.key); return () => open.delete(args.key); } }) };
    let t = 0;
    const w = createWatcher(client, { keep: (id) => id === 'board:apps', max: 20, idleMs: 60_000, now: () => t });
    w.watch('get', 'board:apps', { key: 'apps' });
    for (let i = 0; i < 100; i++) { t += 1000; const e = w.watch('get', `board:video:${i}`, { key: `video:${i}` }); const f = () => {}; e.listeners.add(f); e.listeners.delete(f); }
    const reading = w.watch('get', 'board:app:x', { key: 'app:x' });
    reading.listeners.add(() => {});
    w.sweep();
    ok(open.size <= 22 && open.has('apps') && open.has('app:x'), `F3 : 100 vidéos enchaînées, abonnements ouverts ramenés à ${open.size} (20 libres au plus, plus les gardés et les lus)`);
    ok(open.has('video:99') && !open.has('video:0'), 'F3 : les plus récents restent (retour arrière instantané), les plus anciens sont fermés');
    t += 61_000;
    w.sweep();
    ok(open.size === 2 && open.has('apps') && open.has('app:x'), `F3 : au bout de 60 s sans usage, les abonnements libres sont fermés ; restent les gardés et ceux qu'un écran lit (${[...open].join(', ')})`);
  }
  ok(/createWatcher\(/.test(main) && /\.sweep\(\)/.test(main), 'F3 : src/app/main.js passe par le watcher et le balaie au changement d\'écran');
}

// ─── F15 : seules les listes servies partout restent ouvertes toute la session ───
{
  const warm = (main.match(/const WARM = \[([^\]]*)\]/) || [, ''])[1].replace(/['\s]/g, '').split(',').filter(Boolean);
  ok(warm.sort().join() === 'apps,search,stats', `F15 : listes gardées ouvertes = apps, search (⌘K), stats (${warm.join(', ')}) ; home, formats, creators:FR et alerts s'ouvrent avec leur écran`);
}

// ─── F4 : Réglages, Aperçu, Formules et le menu du compte ne sont plus dans l'entrée de l'app ───
{
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-app-'));
  execFileSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir', 'true', '--manifest', '--logLevel', 'error'], { cwd: root, stdio: 'ignore' });
  const manifest = JSON.parse(fs.readFileSync(path.join(out, '.vite/manifest.json'), 'utf8'));
  const entry = manifest['app.html'];
  const closure = (key, seen = new Set()) => { if (!seen.has(key)) { seen.add(key); for (const k of manifest[key]?.imports ?? []) closure(k, seen); } return seen; };
  const startup = closure('app.html');
  const lazy = ['Reglages', 'Apercu', 'MApercuApps', 'Formules', 'MFormules', 'MenuCompte'].map((n) => `src/app/pages/${n}.js`);
  const split = lazy.filter((k) => manifest[k] && !startup.has(k) && (entry.dynamicImports ?? []).includes(k));
  ok(split.length === lazy.length, `F4 : écrans secondaires chargés à la demande (${split.length}/${lazy.length} : ${lazy.filter((k) => !split.includes(k)).map((k) => path.basename(k)).join(', ') || 'tous'})`);
  const gz = [...startup].reduce((n, k) => n + zlib.gzipSync(fs.readFileSync(path.join(out, manifest[k].file))).length, 0);
  console.log(`      (entrée de l'app au démarrage : ${(gz / 1024).toFixed(1)} Ko gz)`);
  fs.rmSync(out, { recursive: true, force: true });
}

// ─── F8 : l'aperçu n'attend plus le code d'Apps ; un compte sans abonnement ne précharge que ce qu'il peut ouvrir ───
{
  ok(has('plan.js'), 'F8 : module src/app/plan.js présent');
  if (has('plan.js')) {
    const plan = await import(app('plan.js'));
    const { ROUTES } = await import(app('routes.js')).catch(() => ({ ROUTES: null }));
    ok(plan.routeCodeNeeded('/app/apps', { known: true, pro: false }) === false && plan.routeCodeNeeded('/app/apps', { known: true, pro: true }) && plan.routeCodeNeeded('/app/apps', { known: false, pro: false }),
      'F8 : sans abonnement, Apps (aperçu) n\'attend pas le code d\'Apps ; avec, ou tant qu\'on ne sait pas, si');
    ok(!plan.mayLoadBeforeUser('/app') && !plan.mayLoadBeforeUser('/app/formats') && plan.mayLoadBeforeUser('/app/apps/astraai') && !plan.mayLoadBeforeUser('/app/videos/1'),
      'F8 : une adresse fermée sans abonnement (vidéos comprises, 08/12/2026) attend de savoir qui est là ; une fiche ouverte se charge tout de suite');
    const fake = [{ path: '/app' }, { path: '/app/apps' }, { path: '/app/formats' }, { path: '/app/apps/:slug' }, { path: '/app/videos/:id' }, { path: '/app/compte' }, { path: '/app/alertes' }];
    ok(plan.routesToWarm(fake, false).map((r) => r.path).join() === '/app/apps/:slug,/app/compte' && plan.routesToWarm(fake, true).length === fake.length,
      'F8 : préchargement sans abonnement = fiches, compte ; avec = tout');
  }
  ok(/routeCodeNeeded\(/.test(main) && /routesToWarm\(/.test(main) && /mayLoadBeforeUser\(/.test(main), 'F8 : src/app/main.js applique ces règles');
}

// ─── F13 : retour arrière, la liste revient à sa position ───
{
  ok(has('scroll.js'), 'F13 : module src/app/scroll.js présent');
  if (has('scroll.js')) {
    const { scrollMemory } = await import(app('scroll.js'));
    // Une fenêtre et un historique simulés : pile d'entrées avec leur état.
    const stack = [{ state: null }]; let at = 0;
    const win = {
      scrollY: 0, scrolled: [],
      history: { scrollRestoration: 'auto', get state() { return stack[at].state; }, replaceState(st) { stack[at].state = st; }, pushState(st) { stack.splice(at + 1); stack.push({ state: st }); at++; }, back() { at--; } },
      scrollTo(_x, y) { this.scrollY = y; this.scrolled.push(y); },
      requestAnimationFrame: (f) => f(),
    };
    const mem = scrollMemory(win);
    ok(win.history.scrollRestoration === 'manual', 'F13 : le navigateur ne rejoue plus sa propre position (elle s\'appliquait à l\'ancien écran)');
    win.scrollY = 611;
    mem.remember(); win.history.pushState({ viewer: 1 }); // clic vers une vidéo
    mem.arrive(null);
    ok(win.scrollY === 0, 'F13 : un nouvel écran arrive en haut');
    win.history.back(); mem.popped(); // retour arrière
    mem.arrive(null);
    ok(win.scrollY === 611, `F13 : au retour, la liste revient à sa position (${win.scrollY})`);
    mem.arrive(null);
    ok(win.scrollY === 0, 'F13 : un écran rendu sans retour arrière n\'est pas replacé');
  }
  ok(/scrollMemory\(/.test(main) && /\.remember\(\)/.test(main) && /\.popped\(\)/.test(main) && /\.arrive\(/.test(main), 'F13 : src/app/main.js retient la position avant chaque navigation et la rend au retour');
}

// ─── Constats « basse » (phase 2) ───
{
  const plan = await import(app('plan.js'));
  const { ROUTES } = await import(app('routes.js'));
  // Q31 : une adresse au %-encodage invalide ne fait plus planter le routeur (page blanche).
  let threw = null, m = null;
  try { m = plan.routeMatcher?.(ROUTES)('/app/apps/%E0'); } catch (e) { threw = e; }
  ok(!!plan.routeMatcher && !threw && m?.params?.slug === '%E0', `Q31 : /app/apps/%E0 ne lève pas, la fiche est simplement introuvable (${threw ? threw.name : m?.key})`);
  ok(!/decodeURIComponent\(/.test(main) && typeof plan.safeDecode === 'function' && plan.safeDecode('%E0') === '%E0' && plan.safeDecode('a%20b') === 'a b',
    'Q31 : main.js ne décode plus rien sans protection (ancre, vidéo survolée comprises)');
  // F26 : barre de chargement, puis « connexion perdue » au-delà du délai.
  const lv = plan.loadingView;
  ok(!!lv && plan.LOAD_TIMEOUT_MS === 15000 && lv({ loading: '/app/apps/x', stalled: null, path: '/app/apps/x', screenPath: '/app/apps' }) === 'progress'
    && lv({ loading: '/app/apps/x', stalled: '/app/apps/x', path: '/app/apps/x', screenPath: '/app/apps' }) === 'stalled'
    && lv({ loading: null, stalled: null, path: '/app/apps', screenPath: '/app/apps' }) === null
    && lv({ loading: '/app/a', stalled: '/app/a', path: '/app/b', screenPath: '/app' }) === null,
    'F26 : en cours → barre ; au-delà de 15 s → « connexion perdue » ; rien une fois l\'écran arrivé ou parti ailleurs');
  ok(/loadingView\(/.test(main) && /LOAD_TIMEOUT_MS/.test(main) && /app-progress/.test(main) && /\.app-progress\b[^{]*\{[^}]*animation:[^}]*\.15s/.test(fs.readFileSync(app('app.css'), 'utf8')),
    'F26 : main.js applique la règle ; la barre ne paraît qu\'après 150 ms');
  // F29 : une fiche qui sort du top 3 pendant qu'on la lit ne nous éjecte pas.
  const pv = plan.previewView;
  if (pv) {
    const open = { slug: 'a' }, locked = { locked: true };
    const a1 = { locked: false, open: null };
    const r1 = pv(a1, open), r2 = pv(a1, locked);
    const a2 = { locked: true, open: null };
    const r3 = pv(a2, locked);
    ok(!r1.eject && r2.data === open && !r2.eject && r3.eject, 'F29 : sortie du top 3 en pleine lecture → la dernière valeur reste ; verrouillée dès l\'arrivée → retour à Apps');
  } else ok(false, 'F29 : plan.previewView absente');
  ok(/previewView\(/.test(main), 'F29 : main.js l\'applique');
  // F25 : téléphone en paysage = mise en page mobile ; une bascule de mise en page sur la même adresse garde la position.
  const css = fs.readFileSync(app('app.css'), 'utf8');
  ok(/matchMedia\(MOBILE_QUERY\)/.test(main) && !/max-width: 860px'\)/.test(main) && !/innerWidth < 861/.test(main)
    && !/@media \(max-width: 860px\) \{/.test(css) && !/@media \(min-width: 861px\) \{/.test(css),
    'F25 : main.js et app.css suivent MOBILE_QUERY (largeur ou téléphone couché), plus la seule largeur');
  ok(typeof plan.layoutOnly === 'function' && plan.layoutOnly({ path: '/app/apps', mobile: true }, { path: '/app/apps', mobile: false })
    && !plan.layoutOnly({ path: '/app/apps', mobile: true }, { path: '/app/formats', mobile: true }) && !plan.layoutOnly(null, { path: '/app', mobile: false })
    && /layoutOnly\(/.test(main), 'F25 : rotation ou redimensionnement sur la même adresse : la position reste ; une autre adresse arrive en haut');
  // Q38 : l'initiale envoyée aux écrans est un caractère entier.
  ok(/initiale: \(Array\.from\(/.test(main) && !/initiale:[^\n]*charAt\(0\)/.test(main), 'Q38 : l\'initiale de main.js n\'est plus une moitié d\'émoji');
}

// ─── 1A (20/11) : le cadre tout de suite, puis des squelettes à la forme de l'écran ───
{
  ok(has('skeleton.js'), '1A : module src/app/skeleton.js présent');
  if (has('skeleton.js')) {
    const sk = await import(app('skeleton.js'));
    const cases = [['/app', 'accueil', 'home'], ['/app/apps', 'apps', 'apps'], ['/app/apps/higgsfield', 'apps', 'fiche'], ['/app/formats', 'formats', 'formats'],
      ['/app/formats/abc', 'formats', 'fiche'], ['/app/createurs', 'createurs', 'creators'], ['/app/createurs/cartes', 'createurs', 'creatorCards'],
      ['/app/createurs/3houses', 'createurs', 'fiche'], ['/app/alertes', 'alertes', 'alerts'], ['/app/dossiers', 'dossiers', 'folders'],
      ['/app/dossiers/x1', 'dossiers', 'folder'], ['/app/videos/123', null, 'video'], ['/app/compte', 'accueil', 'home']];
    const bad = cases.filter(([p, r, k]) => sk.rubriqueOf(p) !== r || sk.kindOf(p) !== k);
    ok(!bad.length, `1A : chaque adresse a sa rubrique et sa forme d'écran${bad.length ? ` ; faux : ${bad.map((c) => c[0]).join(', ')}` : ''}`);
    // Le rail du squelette est celui des écrans : mêmes rubriques, même ordre, mêmes icônes (canevas, liste sb).
    const mainDc = fs.readFileSync(path.join(root, 'design/app/Main.dc.html'), 'utf8');
    const I = JSON.parse((mainDc.match(/const I = (\{[^}]*\});/) || [, '{}'])[1]);
    // Les libellés y sont marqués pour la traduction (this.tr("Accueil")) : le texte français seul.
    const sb = JSON.parse((mainDc.match(/const sb = (\[\[.*?\]\])\.map/) || [, '[]'])[1].replace(/this\.tr\(("[^"]*")\)/g, '$1'));
    const same = sb.length === sk.RUBRIQUES.length && sb.every(([k, label], i) => sk.RUBRIQUES[i][0] === k && sk.RUBRIQUES[i][1] === label && sk.RUBRIQUES[i][3] === I[k]);
    ok(same, '1A : le rail du squelette = le rail des écrans (rubriques, ordre, libellés, icônes)');
    // Le cadre statique d'app.html dessine les mêmes rubriques, avec les mêmes icônes, avant le code.
    const html = fs.readFileSync(path.join(root, 'app.html'), 'utf8');
    const frame = (html.match(/<div id="app-frame"[\s\S]*?<div id="app">/) || [''])[0];
    // Chaque libellé en deux langues (src/i18n.js) : <span class="af-fr">Accueil</span><span class="af-en">Home</span>, l'anglais
    // celui du squelette (paire $T de src/app/skeleton.js).
    const skSrc = fs.readFileSync(path.join(root, 'src/app/skeleton.js'), 'utf8');
    const enOf = (fr) => (new RegExp(`\\$T\\('${fr}', '([^']*)'\\)`).exec(skSrc) || [, fr])[1];
    const both = (label) => `<span class="af-fr">${label}</span><span class="af-en">${enOf(label)}</span>`;
    const rail = sk.RUBRIQUES.every(([k, label, , d]) => new RegExp(`data-r="${k}"><span class="af-ico"><svg[^>]*><path d="${d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*/></svg></span>${both(label)}</span>`).test(frame));
    const tabs = sk.TABS.every((k) => { const [, label, , d] = sk.RUBRIQUES.find((r) => r[0] === k); return frame.includes(`data-r="${k}"><svg`) && frame.includes(`d="${d}"`) && frame.includes(`</svg>${both(label)}</span>`); });
    ok(!!frame && rail && tabs, `1A : app.html dessine le cadre avant le code (rail ${rail ? 'ok' : 'différent'}, barre du bas ${tabs ? 'ok' : 'différente'})`);
    ok(/<script src="\/app-frame\.js" async><\/script>/.test(html) && fs.existsSync(path.join(root, 'public/app-frame.js')) && html.indexOf('app-frame.js') < html.indexOf('<body'),
      '1A : la rubrique est posée par un fichier (public/app-frame.js) chargé sans bloquer la page, pas un script en ligne');
    // public/app-frame.js suit les mêmes règles que le squelette (rubrique, forme de l'en-tête), avec ou sans abonnement.
    const src = fs.readFileSync(path.join(root, 'public/app-frame.js'), 'utf8');
    const vm = await import('node:vm');
    const run = (pathname, memo, { cookie = '', open = '0', languages = ['fr-FR'] } = {}) => {
      const attrs = {}, props = {};
      vm.runInNewContext(src, { location: { pathname }, localStorage: { getItem: () => (memo ? JSON.stringify(memo) : null) }, navigator: { languages },
        document: { cookie, documentElement: { getAttribute: (k) => (k === 'data-en-open' ? open : null), setAttribute: (k, v) => { attrs[k] = v; }, style: { setProperty: (k, v) => { props[k] = v; } } } } });
      return { rub: attrs['data-af'], kind: attrs['data-af-k'], ini: props['--af-ini'], lang: attrs.lang };
    };
    // La langue du cadre : celle de src/i18n.js (detectLang) — le choix gardé, sinon le navigateur une fois l'anglais ouvert.
    const langs = [[{}, undefined], [{ cookie: 'kp_lang=en' }, 'en'], [{ open: '1', languages: ['en-US'] }, 'en'], [{ open: '0', languages: ['en-US'] }, undefined],
      [{ open: '1', languages: ['fr-CA', 'en'] }, undefined], [{ open: '1', languages: ['en-US'], cookie: 'a=1; kp_lang=fr' }, undefined]];
    const langOff = langs.filter(([o, want]) => run('/app', null, o).lang !== want);
    ok(!langOff.length, `public/app-frame.js : le cadre en anglais seulement quand src/i18n.js le serait${langOff.length ? ` ; faux : ${JSON.stringify(langOff)}` : ''}`);
    const fk = (k) => (k === 'fiche' || k === 'video' || k === 'folder' ? k : 'list');
    const off = cases.filter(([p]) => { const r = run(p); return r.rub !== (sk.rubriqueOf(p) || '') || r.kind !== fk(sk.kindOf(p)); });
    ok(!off.length, `1A : public/app-frame.js devine la rubrique comme le squelette${off.length ? ` ; faux : ${off.map((c) => c[0]).join(', ')}` : ''}`);
    const free = run('/app/formats', { i: 'A', p: 0 }), freeFiche = run('/app/apps/x', { i: 'A', p: 0 }), bad2 = run('/app', { i: '"};x{', p: 1 });
    ok(free.rub === 'apps' && freeFiche.kind === 'fiche' && free.ini === '"A"' && bad2.ini === undefined,
      '1A : sans abonnement (dernière visite), une rubrique fermée montre Apps ; l\'initiale gardée s\'affiche, une valeur étrange est ignorée');
  }
  ok(/import \{ Skeleton \} from '\.\/skeleton\.js'/.test(main) && /getElementById\('app-frame'\)/.test(main) && /SKELETON_AFTER_MS = 150/.test(main),
    '1A : le routeur montre le squelette (démarrage, changement d\'écran de plus de 150 ms) et retire le cadre statique');
  // Le reflet des squelettes glisse en transform ; rien ne bouge si l'on a demandé moins d'animations.
  const bundle = fs.readFileSync(path.join(root, 'design/ds/swarm/components/bundle.css'), 'utf8');
  const glint = (bundle.match(/@keyframes sk-glint \{([^}]*\})*[^}]*\}/) || [''])[0];
  ok(/\.sk-b::after \{[^}]*animation: sk-glint/.test(bundle) && /transform/.test(glint) && !/background-position/.test(glint)
    && /prefers-reduced-motion: reduce\) \{\s*\.sk-b::after \{ display: none; \}/.test(bundle),
    '1A : le reflet glisse en transform (pas de background-position), absent si l\'on demande moins d\'animations');
}

// ─── 9B (24/11) : la recherche garde les deux dernières fiches qu'on y a ouvertes ───
{
  ok(has('recent.js'), '9B : module src/app/recent.js présent');
  if (has('recent.js')) {
    const { pushRecent, RECENT_MAX } = await import(app('recent.js'));
    const a = pushRecent(null, { kind: 'app', id: 'diane-ai' }, 1);
    const b = pushRecent(a, { kind: 'creator', id: 'fantine.diane' }, 2);
    const c = pushRecent(b, { kind: 'format', id: 'f1' }, 3);
    const d = pushRecent(c, { kind: 'creator', id: 'fantine.diane' }, 4);
    const ids = (l) => (l || []).map((x) => x.kind + ':' + x.id).join(' ');
    ok(RECENT_MAX === 2 && ids(b) === 'creator:fantine.diane app:diane-ai' && ids(c) === 'format:f1 creator:fantine.diane',
      `9B : la plus récente en tête, deux au plus (${ids(c)})`);
    ok(ids(d) === 'creator:fantine.diane format:f1' && d[0].at === 4, `9B : rouvrir une fiche la remonte sans doublon (${ids(d)})`);
    ok(pushRecent(b, { kind: 'video', id: 'x' }, 5) === null && pushRecent(b, { kind: 'app', id: '' }, 5) === null, '9B : une sorte inconnue ou un id vide ne s\'écrit pas');
  }
  ok(/SAVED = \[[^\]]*'recent'/.test(main) && /connectRecent\(\{ read: \(\) => savedEntry\('recent'\)\.value/.test(main) && /key\.startsWith\('saved:'\)/.test(main),
    '9B : le routeur charge la clé recent, branche recent.js et laisse la recherche la lire par get(\'saved:recent\')');
  const pal = fs.readFileSync(path.join(root, 'design/app/Palette.dc.html'), 'utf8'), mpal = fs.readFileSync(path.join(root, 'design/app/MPalette.dc.html'), 'utf8');
  ok([pal, mpal].every((t) => /get\('saved:recent'\)/.test(t) && /kopycat:opened/.test(t) && /Ouverts récemment/.test(t)),
    '9B : ordinateur et téléphone lisent les ouverts récemment et annoncent chaque fiche ouverte');
}

// ─── Reprise d'achat (08/12/2026) : un lien de paiement suivi sans être connecté reprend après la connexion ───
// Bug trouvé le 08/12 : en ouvrant l'app, l'effet de route remplace /app/payer/… par l'accueil (et garde la formule dans
// `pay`) avant que la garde, qui attend la fin du chargement de la session, ne lise l'adresse. L'achat n'était jamais
// noté : après la connexion, l'app s'ouvrait sans relancer le paiement.
{
  ok(has('achat.js'), 'Reprise : module src/app/achat.js présent');
  if (has('achat.js')) {
    const { PAY, achatAReprendre } = await import(app('achat.js'));
    ok(PAY === '/app/payer/', `Reprise : les liens de paiement commencent par /app/payer/ (${PAY})`);
    ok(achatAReprendre('/app/payer/mensuel', null) === '/app/payer/mensuel' && achatAReprendre('/app/payer/annuel', null) === '/app/payer/annuel',
      'Reprise : l\'adresse de paiement encore affichée est notée telle quelle');
    ok(achatAReprendre('/app', 'mensuel') === '/app/payer/mensuel' && achatAReprendre('/app', 'annuel') === '/app/payer/annuel',
      `Reprise : l'adresse déjà remplacée par l'accueil, la formule gardée suffit (${achatAReprendre('/app', 'mensuel')})`);
    ok(achatAReprendre('/app', null) === null && achatAReprendre('/app/apps', '') === null, 'Reprise : sans lien de paiement, rien n\'est noté');
  }
  const garde = main.slice(main.indexOf('// Garde : pas connecté'), main.indexOf('// Le profil reste connu'));
  ok(/import \{[^}]*\bPAY\b[^}]*\bachatAReprendre\b[^}]*\} from '\.\/achat\.js'/.test(main) && !/const PAY = /.test(main),
    'Reprise : main.js prend PAY et la règle dans achat.js');
  ok(/achatAReprendre\(window\.location\.pathname, pay\)/.test(garde) && /sessionStorage\.setItem\(SUITE, /.test(garde) && /\[isLoading, isAuthenticated, viewer, pay\]/.test(garde),
    'Reprise : la garde note l\'achat d\'après l\'adresse OU la formule gardée, et se relit quand la formule change');
  const declare = main.indexOf('const [pay, setPay] = useState(null);');
  ok(declare > 0 && declare < main.indexOf('// Garde : pas connecté') && main.indexOf('const [pay, setPay]', declare + 1) < 0,
    'Reprise : `pay` est déclarée une fois, avant la garde (sinon sa lecture dans la garde plante au premier rendu)');
}

end();
