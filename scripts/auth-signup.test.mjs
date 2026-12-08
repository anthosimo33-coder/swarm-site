// Audit du 19/11, S1 : l'inscription sur un e-mail déjà inscrit ne doit jamais tester le mot de passe.
// Le vrai fournisseur « password » de convex/auth.ts et les vraies mutations de Convex Auth 0.0.96 (auth:store :
// createAccountFromCredentials, retrieveAccountWithCredentials, limite de 10 échecs par heure), sur une base en mémoire.
// Usage : node scripts/auth-signup.test.mjs   (ou <autre auth.ts>, pour la contre-épreuve)
import fs from "node:fs";
import path from "node:path";
import { checker, load, memDb, root } from "./test-kit.mjs";

const IMPL = path.join(root, "node_modules/@convex-dev/auth/dist/server/implementation");
const { createAccountFromCredentialsImpl } = await import(path.join(IMPL, "mutations/createAccountFromCredentials.js"));
const { retrieveAccountWithCredentialsImpl } = await import(path.join(IMPL, "mutations/retrieveAccountWithCredentials.js"));
const authFile = path.resolve(process.argv[2] ?? path.join(root, "convex/auth.ts"));
// convexAuth est remplacé pour garder sa configuration ; createAccount et retrieveAccount sont les vrais (index.js).
await load(authFile, [[/^@convex-dev\/auth\/server$/, `
export { createAccount, retrieveAccount, modifyAccountCredentials } from ${JSON.stringify(path.join(IMPL, "index.js"))};
export const convexAuth = (config) => { globalThis.__authConfig = config; return {}; };
`]]);
const limitsFile = path.join(path.dirname(authFile), "authLimits.ts");
const limits = fs.existsSync(limitsFile) ? await load(limitsFile) : null;
const usersFile = path.join(path.dirname(authFile), "users.ts");
const users = fs.existsSync(usersFile) ? await load(usersFile, [[/^@convex-dev\/auth\/server$/, `
export { getAuthUserId, getAuthSessionId, modifyAccountCredentials, retrieveAccount } from ${JSON.stringify(path.join(IMPL, "index.js"))};`]]) : null;

const config = globalThis.__authConfig;
const raw = config.providers[0];
const provider = { ...raw, ...raw.options }; // comme Convex Auth matérialise un ConvexCredentials
let verifies = 0;
const verifySecret = provider.crypto.verifySecret;
provider.crypto = { ...provider.crypto, verifySecret: async (...a) => { verifies++; return verifySecret(...a); } };
const getProviderOrThrow = (id) => { if (id !== provider.id) throw new Error(`fournisseur ${id}`); return provider; };

const m = memDb();
let breakAccounts = false;
const db = { ...m.db, query: (t) => { if (t === "authAccounts" && breakAccounts) throw new Error("panne passagère"); return m.db.query(t); } };
const dbCtx = { db, auth: { getUserIdentity: async () => null } };
const scheduled = [];
const ctx = {
  auth: { getUserIdentity: async () => null },
  scheduler: { runAfter: async (ms, ref, a) => { scheduled.push([ref.__path, a]); } },
  runMutation: async (ref, a) => {
    if (ref === "auth:store") {
      const { type, ...args } = a.args;
      if (type === "createAccountFromCredentials") return createAccountFromCredentialsImpl(dbCtx, args, getProviderOrThrow, config);
      if (type === "retrieveAccountWithCredentials") return retrieveAccountWithCredentialsImpl(dbCtx, args, getProviderOrThrow, config);
    }
    if (ref?.__path?.startsWith("authLimits.") && limits) return limits[ref.__path.split(".")[1]].handler(dbCtx, a);
    throw new Error(`mutation inattendue ${ref?.__path ?? ref}`);
  },
  runQuery: async (ref, a) => {
    if (ref?.__path?.startsWith("authLimits.") && limits) return limits[ref.__path.split(".")[1]].handler(dbCtx, a);
    if (ref?.__path?.startsWith("users.") && users) return users[ref.__path.split(".")[1]].handler(dbCtx, a);
    throw new Error(`requête inattendue ${ref?.__path ?? ref}`);
  },
};
const attempt = async (flow, email, password) => {
  try { return { ok: await provider.authorize({ flow, email, password }, ctx) }; } catch (e) { return { code: e?.data?.code ?? String(e?.message ?? e) }; }
};

const { ok, end } = checker();
const victim = "victime@exemple.fr", secret = "Vrai-mdp-7q2";
const created = await attempt("signUp", victim, secret);
ok(!!created.ok?.userId, "inscription d'une nouvelle adresse : compte créé et connecté");
const victimId = created.ok?.userId;
const limiter = () => JSON.stringify(m.rows("authRateLimits"));

// 1. signIn reste limité : 10 échecs, puis blocage.
const codes = [];
for (let i = 0; i < 11; i++) codes.push((await attempt("signIn", victim, "mauvais" + i)).code);
ok(codes.slice(0, 10).every((c) => c === "IDENTIFIANTS_INCORRECTS") && codes[10] === "TROP_DE_TENTATIVES", `signIn : 10 échecs puis « trop de tentatives » (${codes.at(-1)})`);

// 2. signUp sur l'adresse inscrite : aucun mot de passe testé, compteur d'échecs intact, jamais de connexion.
const before = limiter();
verifies = 0;
const wrong = [];
for (let i = 0; i < 20; i++) wrong.push((await attempt("signUp", victim, "essai-mdp-" + i)).code);
const right = await attempt("signUp", victim, secret);
ok(wrong.every((c) => c === "COMPTE_EXISTANT"), `signUp × 20 avec de mauvais mots de passe : « compte existant » (${[...new Set(wrong)].join(", ")})`);
ok(!right.ok && right.code === "COMPTE_EXISTANT", `signUp avec le BON mot de passe : refusé, pas connecté (${right.ok ? "connecté au compte " + (right.ok.userId === victimId ? "de la victime" : "?") : right.code})`);
ok(verifies === 0, `signUp sur un compte existant ne vérifie aucun mot de passe (${verifies} vérifications)`);
ok(limiter() === before, "signUp ne touche pas au compteur d'échecs de la connexion");

// 3. Une panne passagère n'est jamais lue comme « compte absent » (sinon createAccount revérifierait le mot de passe).
breakAccounts = true;
verifies = 0;
const broken = await attempt("signUp", victim, secret);
breakAccounts = false;
ok(!broken.ok && broken.code !== "COMPTE_EXISTANT" && verifies === 0, `panne pendant la vérification : erreur, sans connexion ni test du mot de passe (${broken.code})`);

// 4. Limite des inscriptions (création de comptes en masse) : refus au-delà, de nouveau ouvert après la fenêtre.
let refusedAt = 0;
for (let i = 1; i <= 400 && !refusedAt; i++) if ((await attempt("signUp", victim, "Essai-mdp-" + i)).code === "TROP_DE_TENTATIVES") refusedAt = i;
ok(refusedAt > 0, `inscriptions limitées : refus au ${refusedAt || "?"}e essai de la fenêtre`);
const realNow = Date.now;
Date.now = () => realNow() + 11 * 60_000;
const later = await attempt("signUp", "nouvelle@exemple.fr", "Autre-mdp-8w");
Date.now = realNow;
ok(!!later.ok?.userId && later.ok.userId !== victimId, "11 min plus tard : une nouvelle inscription passe");

// 5. Audit S28 : 8 à 128 caractères, et pas un mot de passe courant ; chaque refus a son propre code.
{
  const realNow2 = Date.now;
  Date.now = () => realNow2() + 30 * 60_000; // hors de la fenêtre des inscriptions remplie plus haut
  const try_ = async (email, pw) => (await attempt("signUp", email, pw)).code ?? "ok";
  const cases = [
    ["court@exemple.fr", "Ab1-xyz", "MOT_DE_PASSE_TROP_COURT"], ["long@exemple.fr", "Ab1-" + "z".repeat(125), "MOT_DE_PASSE_TROP_LONG"],
    ["c1@exemple.fr", "12345678", "MOT_DE_PASSE_TROP_COURANT"], ["c2@exemple.fr", "password", "MOT_DE_PASSE_TROP_COURANT"],
    ["c3@exemple.fr", "azerty12", "MOT_DE_PASSE_TROP_COURANT"], ["c4@exemple.fr", "qsdfghjk", "MOT_DE_PASSE_TROP_COURANT"],
    ["c5@exemple.fr", "aaaaaaaaaa", "MOT_DE_PASSE_TROP_COURANT"], ["jean.dupont@exemple.fr", "jean.dupont2024", "MOT_DE_PASSE_TROP_COURANT"],
    ["bon@exemple.fr", "Velo-rouge-du-12", "ok"], ["long-ok@exemple.fr", "Ab1-" + "z".repeat(124), "ok"],
  ];
  const got = [];
  for (const [email, pw, want] of cases) { const c = await try_(email, pw); if (c !== want) got.push(`${pw.slice(0, 20)} → ${c} au lieu de ${want}`); }
  Date.now = realNow2;
  ok(!got.length, `S28 : longueur et mots de passe courants refusés avec leur code (${got.length ? got.join(" ; ") : `${cases.length} cas`})`);
}

// 02/12/2026 : « Continuer avec Google » caché tant que Google n'est pas branché (VITE_AUTH_GOOGLE=1 sur Vercel, avec
// AUTH_GOOGLE_ID et AUTH_GOOGLE_SECRET sur Convex) : en prod, chaque clic finissait sur « La connexion avec Google n'a pas
// marché », jusque sur l'inscription de /plan. Le bouton ET son séparateur (« Ou avec ton e-mail », « ou ») en dépendent.
{
  const src = (f) => fs.readFileSync(path.join(root, f), "utf8");
  const pont = src("src/auth.js");
  const bad = [];
  if (!/export const GOOGLE_ON = \(import\.meta\.env\?\.VITE_AUTH_GOOGLE[^\n]*=== '1';/.test(pont) || !/googleOn: GOOGLE_ON,/.test(pont)) bad.push("src/auth.js");
  for (const f of ["Connexion", "Inscription", "Plan", "PlanMobile"]) {
    const s = src(`src/pages/${f}.js`);
    const i = s.indexOf("($v.googleOn) ? [");
    const j = i < 0 ? -1 : s.indexOf("] : null", i);
    const inside = i < 0 || j < 0 ? "" : s.slice(i, j);
    const outside = i < 0 || j < 0 ? s : s.slice(0, i) + s.slice(j);
    if (!/"onClick": \$v\.google\b/.test(inside) || /"onClick": \$v\.google\b/.test(outside) || !/(sw-divider|pd-or|pm-or)/.test(inside)) bad.push(f);
  }
  ok(!bad.length, `Google : bouton et séparateur seulement si VITE_AUTH_GOOGLE vaut 1 (${bad.length ? "en défaut : " + bad.join(", ") : "Connexion, Inscription, /plan ordinateur et téléphone"})`);
}

// L'inscription du bras A revue (07/12/2026, design/Inscription.dc.html) : l'e-mail seul, le compte par un code à 6 chiffres
// (src/auth.js, codeRequest puis codeVerify), jamais de mot de passe. La vraie logique de la page générée, avec un pont
// simulé : l'adresse envoyée est celle tapée (sans espaces autour), le code part tout seul au 6e chiffre, un refus
// s'affiche et vide les cases.
{
  const { h } = await import("preact");
  const { renderToString } = await import("preact-render-to-string");
  const { default: Page } = await import(path.join(root, "src/pages/Inscription.js"));
  const html = renderToString(h(Page, {}));
  ok(!/type="password"|Mot de passe/.test(html) && html.includes("Je veux vivre de mon business") && html.includes('type="email"'),
    "Inscription : l'e-mail seul et « Je veux vivre de mon business », sans mot de passe");
  const calls = [];
  let verdict = null;
  const auth = {
    googleOn: false,
    password: async (...a) => { calls.push(["password", ...a]); return null; },
    codeRequest: async (email) => { calls.push(["codeRequest", email]); return null; },
    codeVerify: async (email, code) => { calls.push(["codeVerify", email, code]); return verdict; },
  };
  const page = new Page({ auth });
  page.state = {};
  page.setState = (s, cb) => { page.state = { ...page.state, ...(typeof s === "function" ? s(page.state) : s) }; if (cb) cb(); };
  const RealFormData = globalThis.FormData;
  globalThis.FormData = class { constructor(f) { this.f = f; } get(k) { return this.f[k] ?? null; } };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  try {
    page.renderVals().submit({ preventDefault() {}, currentTarget: { email: "  Toi@Exemple.fr " } });
    await tick();
    const v = page.renderVals();
    ok(calls[0]?.[0] === "codeRequest" && calls[0][1] === "Toi@Exemple.fr" && v.askCode && v.codeTo === "toi@exemple.fr",
      `Inscription : l'adresse demande un code, puis la page passe au code (${JSON.stringify(calls[0])}, codeTo ${v.codeTo})`);
    v.onCode({ currentTarget: { value: "12 34 5" } });
    await tick();
    ok(!calls.some((c) => c[0] === "codeVerify"), "Inscription : rien n'est vérifié avant le 6e chiffre");
    verdict = { code: "CODE_INVALIDE", message: "Ce code n’est pas le bon." };
    page.renderVals().onCode({ currentTarget: { value: "123456" } });
    await tick();
    const last = calls.at(-1), after = page.renderVals();
    ok(last?.[0] === "codeVerify" && last[1] === "toi@exemple.fr" && last[2] === "123456" && after.error === verdict.message && after.code === "",
      `Inscription : au 6e chiffre, le code est vérifié ; un refus s'affiche et vide les cases (${JSON.stringify(last)}, « ${after.error} »)`);
    ok(!calls.some((c) => c[0] === "password"), "Inscription : jamais de compte par mot de passe");
  } finally {
    globalThis.FormData = RealFormData;
  }
}

// La connexion par code (08/12/2026, maquettes validées, variante A) : depuis le 07/12, un compte se crée par code, sans
// mot de passe (/plan, /inscription). /connexion n'avait qu'e-mail + mot de passe : un compte créé par code ne pouvait plus
// revenir. Désormais on arrive sur l'e-mail seul ; le code part (codeRequest), il connecte au 6e chiffre (codeVerify), et le
// mot de passe reste à un clic. La vraie logique de la page générée, avec un pont simulé.
{
  const { h } = await import("preact");
  const { renderToString } = await import("preact-render-to-string");
  const { default: Page } = await import(path.join(root, "src/pages/Connexion.js"));
  const html = renderToString(h(Page, {}));
  ok(!/type="password"/.test(html) && html.includes("Recevoir mon code") && html.includes('type="email"') && html.includes("Me connecter avec mon mot de passe"),
    "Connexion : on arrive sur l'e-mail seul et « Recevoir mon code », le mot de passe à un clic");
  const calls = [];
  let verdict = null, sendVerdict = null;
  const auth = {
    googleOn: false,
    password: async (...a) => { calls.push(["password", ...a]); return verdict; },
    codeRequest: async (email) => { calls.push(["codeRequest", email]); return sendVerdict; },
    codeVerify: async (email, code) => { calls.push(["codeVerify", email, code]); return verdict; },
  };
  const page = new Page({ auth });
  page.state = {};
  page.setState = (s, cb) => { page.state = { ...page.state, ...(typeof s === "function" ? s(page.state) : s) }; if (cb) cb(); };
  const RealFormData = globalThis.FormData;
  globalThis.FormData = class { constructor(f) { this.f = f; } get(k) { return this.f[k] ?? null; } };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  try {
    page.renderVals().submitEmail({ preventDefault() {}, currentTarget: { email: "  Toi@Exemple.fr " } });
    await tick();
    let v = page.renderVals();
    ok(calls[0]?.[0] === "codeRequest" && calls[0][1] === "Toi@Exemple.fr" && v.isCode && v.email === "toi@exemple.fr" && v.waiting && !v.canResend,
      `Connexion : l'adresse demande un code, la page passe au code, renvoi dans 45 s (${JSON.stringify(calls[0])}, ${v.email})`);
    v.onCode({ currentTarget: { value: "12 34 5" } });
    await tick();
    ok(!calls.some((c) => c[0] === "codeVerify"), "Connexion : rien n'est vérifié avant le 6e chiffre");
    verdict = { code: "CODE_INVALIDE", message: "Ce code n’est pas le bon." };
    page.renderVals().onCode({ currentTarget: { value: "123456" } });
    await tick();
    let last = calls.at(-1);
    v = page.renderVals();
    ok(last?.[0] === "codeVerify" && last[1] === "toi@exemple.fr" && last[2] === "123456" && v.hasCodeError && v.error === verdict.message && v.code === "" && v.alive,
      `Connexion : au 6e chiffre, le code est vérifié ; un refus s'affiche et vide les cases (${JSON.stringify(last)}, « ${v.error} »)`);
    // Trop d'essais (ou expiré) : le code est mort, les cases se bloquent, le bouton en demande un nouveau.
    verdict = { code: "CODE_EPUISE", message: "Trop d’essais avec ce code. Demande-en un nouveau." };
    page.renderVals().onCode({ currentTarget: { value: "654321" } });
    await tick();
    v = page.renderVals();
    ok(v.dead && !v.alive && v.codeOff && v.canResend && v.error === verdict.message,
      `Connexion : code épuisé, « Recevoir un nouveau code » à la place de « Me connecter » (dead ${v.dead}, cases bloquées ${v.codeOff})`);
    v.resend();
    await tick();
    v = page.renderVals();
    ok(calls.at(-1)?.[0] === "codeRequest" && calls.at(-1)[1] === "toi@exemple.fr" && v.alive && !v.dead && !v.codeOff && v.waiting && v.hasNotice && !v.hasError,
      `Connexion : un nouveau code part à la même adresse, la saisie revient (${JSON.stringify(calls.at(-1))}, « ${v.notice} »)`);
    // Le bon code : la page attend, le pont ouvre l'app ; rien d'autre n'est appelé.
    verdict = null;
    const n = calls.length;
    page.renderVals().onCode({ currentTarget: { value: "482913" } });
    await tick();
    v = page.renderVals();
    ok(calls.length === n + 1 && calls.at(-1)[0] === "codeVerify" && calls.at(-1)[2] === "482913" && v.busy && !v.hasError,
      `Connexion : le bon code connecte, le bouton reste désactivé jusqu'à l'app (${JSON.stringify(calls.at(-1))})`);
    // 5 codes par heure et par adresse : le renvoi disparaît, le dernier code reçu marche encore, le mot de passe est proposé.
    page.setState({ busy: false, sentAt: 0 });
    sendVerdict = { code: "TROP_DE_TENTATIVES", message: "Trop de codes demandés pour cette adresse. Réessaie dans une heure." };
    page.renderVals().resend();
    await tick();
    v = page.renderVals();
    ok(v.hasLimit && !v.hasCodeError && !v.canResend && v.alive && !v.codeOff && v.error === sendVerdict.message,
      `Connexion : trop de codes demandés, plus de renvoi, « Me connecter » et le mot de passe restent (limit ${v.hasLimit}, renvoi ${v.canResend})`);
    // « Me connecter avec mon mot de passe » : l'adresse suit, le mot de passe connecte par le flow signIn.
    v.toPass();
    v = page.renderVals();
    ok(v.isPass && v.email === "toi@exemple.fr" && !v.hasError, `Connexion : le mot de passe, avec l'adresse déjà tapée (${v.email})`);
    verdict = { code: "IDENTIFIANTS_INCORRECTS", message: "E-mail ou mot de passe incorrect." };
    v.submitPass({ preventDefault() {}, currentTarget: { email: "toi@exemple.fr", password: "Vrai-mdp-7q2" } });
    await tick();
    last = calls.at(-1);
    v = page.renderVals();
    ok(last?.[0] === "password" && last[1] === "signIn" && last[2] === "toi@exemple.fr" && last[3] === "Vrai-mdp-7q2" && v.hasError && v.error === verdict.message,
      `Connexion : le mot de passe passe par signIn, un refus s'affiche (${JSON.stringify(last.slice(0, 3))}, « ${v.error} »)`);
    v.toEmail();
    ok(page.renderVals().isEmail, "Connexion : « Recevoir un code à la place » ramène à l'e-mail");
    ok(calls.filter((c) => c[0] === "password").length === 1, "Connexion : le mot de passe n'est demandé que sur son écran");
  } finally {
    globalThis.FormData = RealFormData;
  }
}

// /plan, bras B (07/12/2026) : l'inscription du parcours, sur ordinateur (Plan) comme sur téléphone (PlanMobile), passe
// par le même code à 6 chiffres que le bras A, sans mot de passe. Même pont simulé que plus haut.
{
  const { h } = await import("preact");
  const { renderToString } = await import("preact-render-to-string");
  const RealFormData = globalThis.FormData;
  globalThis.FormData = class { constructor(f) { this.f = f; } get(k) { return this.f[k] ?? null; } };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  try {
    for (const f of ["Plan", "PlanMobile"]) {
      const { default: Page } = await import(path.join(root, `src/pages/${f}.js`));
      const html = renderToString(h(Page, { ecran: "inscription" }));
      ok(!/type="password"|Mot de passe/.test(html) && html.includes('type="email"'), `${f} : l'inscription demande l'e-mail seul, sans mot de passe`);
      const calls = [];
      let verdict = null;
      const auth = {
        googleOn: false,
        password: async (...a) => { calls.push(["password", ...a]); return null; },
        codeRequest: async (email) => { calls.push(["codeRequest", email]); return null; },
        codeVerify: async (email, code) => { calls.push(["codeVerify", email, code]); return verdict; },
      };
      const page = new Page({ ecran: "inscription", auth });
      page.setState = (s, cb) => { page.state = { ...page.state, ...(typeof s === "function" ? s(page.state) : s) }; if (cb) cb(); };
      page.renderVals().submit({ preventDefault() {}, currentTarget: { email: "  Toi@Exemple.fr " } });
      await tick();
      const r = page.renderVals(), v = r.v;
      ok(calls[0]?.[0] === "codeRequest" && calls[0][1] === "Toi@Exemple.fr" && v.askCode && v.codeTo === "toi@exemple.fr",
        `${f} : l'adresse demande un code, puis la fenêtre passe au code (${JSON.stringify(calls[0])}, codeTo ${v.codeTo})`);
      r.onCode({ currentTarget: { value: "12 34 5" } });
      await tick();
      ok(!calls.some((c) => c[0] === "codeVerify"), `${f} : rien n'est vérifié avant le 6e chiffre`);
      verdict = { code: "CODE_INVALIDE", message: "Ce code n’est pas le bon." };
      page.renderVals().onCode({ currentTarget: { value: "123456" } });
      await tick();
      const last = calls.at(-1), after = page.renderVals().v;
      ok(last?.[0] === "codeVerify" && last[1] === "toi@exemple.fr" && last[2] === "123456" && after.error === verdict.message && after.code === "",
        `${f} : au 6e chiffre, le code est vérifié ; un refus s'affiche et vide les cases (${JSON.stringify(last)}, « ${after.error} »)`);
      ok(!calls.some((c) => c[0] === "password"), `${f} : jamais de compte par mot de passe`);
    }
  } finally {
    globalThis.FormData = RealFormData;
  }
}

end();
