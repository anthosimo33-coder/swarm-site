// Inscription par code (07/12, bras B de /plan) : le vrai fournisseur « password » de convex/auth.ts (flows code,
// code-verification), convex/signupCode.ts, convex/mail.ts et le gabarit du mail, avec les vraies mutations de Convex Auth
// 0.0.96 (auth:store), sur une base en mémoire. L'envoi chez Resend est remplacé par un relevé.
// Usage : node scripts/code-inscription.test.mjs   (ou <autre dossier convex/>, pour la contre-épreuve)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checker, load, memDb, root } from './test-kit.mjs';

const IMPL = path.join(root, 'node_modules/@convex-dev/auth/dist/server/implementation');
const { createAccountFromCredentialsImpl } = await import(path.join(IMPL, 'mutations/createAccountFromCredentials.js'));
const { retrieveAccountWithCredentialsImpl } = await import(path.join(IMPL, 'mutations/retrieveAccountWithCredentials.js'));
const { modifyAccountImpl } = await import(path.join(IMPL, 'mutations/modifyAccount.js'));
const dir = path.resolve(process.argv[2] ?? path.join(root, 'convex'));
const entry = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kopycat-code-')), 'entry.ts');
const MODS = ['auth', 'authLimits', 'users', 'session', 'whop', 'passwordReset', 'signupCode', 'mail', 'mailTemplates'];
fs.writeFileSync(entry, MODS.map((m) => `export * as ${m} from ${JSON.stringify(path.join(dir, m + '.ts'))};`).join('\n'));
const mods = await load(entry, [[/^@convex-dev\/auth\/server$/, `
export { createAccount, retrieveAccount, modifyAccountCredentials } from ${JSON.stringify(path.join(IMPL, 'index.js'))};
export const convexAuth = (config) => { globalThis.__authConfig = config; return {}; };
export const getAuthUserId = async (ctx) => ctx.__userId ?? null;
export const getAuthSessionId = async (ctx) => ctx.__sessionId ?? null;
`]]);
const config = globalThis.__authConfig;
const materialize = (p) => (typeof p === 'function' ? p() : p.options ? { ...p, ...p.options } : p);
const providers = config.providers.map(materialize);
const password = providers.find((p) => p.id === 'password');
const getProviderOrThrow = (id) => { const p = providers.find((x) => x.id === id); if (!p) throw new Error(`fournisseur ${id}`); return p; };

/** Une base, un contexte d'action et les e-mails planifiés (`sent`). */
function world() {
  const m = memDb();
  const sent = [];
  const scheduler = { runAfter: async (ms, ref, args) => { sent.push({ fn: ref.__path, args }); } };
  const dbCtx = { db: m.db, scheduler, auth: { getUserIdentity: async () => null } };
  const call = (ref, a) => {
    if (ref === 'auth:store') {
      const { type, ...args } = a.args;
      if (type === 'createAccountFromCredentials') return createAccountFromCredentialsImpl(dbCtx, args, getProviderOrThrow, config);
      if (type === 'retrieveAccountWithCredentials') return retrieveAccountWithCredentialsImpl(dbCtx, args, getProviderOrThrow, config);
      if (type === 'modifyAccount') return modifyAccountImpl(dbCtx, args, getProviderOrThrow);
      throw new Error('auth:store ' + type);
    }
    const [mod, fn] = ref.__path.split('.');
    const f = mods[mod]?.[fn];
    if (!f) throw new Error('fonction inconnue ' + ref.__path);
    return f.handler({ ...dbCtx, runQuery: call, runMutation: call }, a);
  };
  const ctx = { ...dbCtx, runQuery: call, runMutation: call, runAction: call };
  const auth = async (params) => {
    try { return { ok: await password.authorize(params, ctx) }; } catch (e) { return { code: e?.data?.code ?? String(e?.message ?? e), left: e?.data?.left }; }
  };
  const ask = (email, lang) => auth({ flow: 'code', email, ...(lang ? { lang } : {}) });
  const verify = (email, code, lang) => auth({ flow: 'code-verification', email, code, ...(lang ? { lang } : {}) });
  const codes = () => sent.filter((x) => x.fn === 'mail.sendSignupCode');
  const lastCode = () => codes().at(-1)?.args.code;
  const welcomes = () => sent.filter((x) => x.fn === 'mail.sendWelcome');
  return { m, ctx, sent, auth, ask, verify, codes, lastCode, welcomes };
}

const { ok, end } = checker();
const ME = 'nouveau@exemple.fr';
const wrongOf = (code) => String((Number(code) + 1) % 1e6).padStart(6, '0');
const withClock = async (ms, f) => { const real = Date.now; Date.now = () => real() + ms; try { return await f(); } finally { Date.now = real; } };

// ─── 1. La demande : un code part vers l'adresse tapée, aucun compte n'est encore créé ───
{
  const w = world();
  const r = await w.ask('  Nouveau@Exemple.fr ');
  ok(r.ok === null, `demande : acceptée, personne n'est connecté (${JSON.stringify(r)})`);
  ok(w.codes().length === 1 && w.codes()[0].args.to === ME, `un code planifié, vers l'adresse en minuscules (${JSON.stringify(w.codes().map((s) => s.args.to))})`);
  ok(/^\d{6}$/.test(w.lastCode() ?? ''), `le code a 6 chiffres (${w.lastCode()})`);
  ok(w.m.rows('users').length === 0 && w.m.rows('authAccounts').length === 0, 'aucun compte avant le code');
  const rows = w.m.rows('signupCodes');
  ok(rows.length === 1 && !JSON.stringify(rows).includes(w.lastCode()) && !JSON.stringify(rows).includes('nouveau@'), 'une ligne, ni le code ni l’adresse en clair');
  ok((await w.ask('pas-une-adresse')).code === 'EMAIL_INVALIDE' && w.codes().length === 1, 'adresse invalide : refusée, rien ne part');
}

// ─── 2. Le code faux : 5 essais, puis il faut en redemander un ───
{
  const w = world();
  await w.ask(ME);
  const code = w.lastCode();
  const out = [];
  for (let i = 0; i < 5; i++) { const r = await w.verify(ME, wrongOf(code)); out.push(r.code + (r.left !== undefined ? ':' + r.left : '')); }
  ok(out.join() === 'CODE_INVALIDE:4,CODE_INVALIDE:3,CODE_INVALIDE:2,CODE_INVALIDE:1,CODE_EPUISE', `4, 3, 2 puis 1 essai restant, puis épuisé (${out.join(' ')})`);
  ok((await w.verify(ME, code)).code === 'CODE_INVALIDE' && w.m.rows('users').length === 0, 'après épuisement, le bon code ne marche plus et aucun compte n’est créé');
  ok((await w.verify('jamais@exemple.fr', '123456')).code === 'CODE_INVALIDE', 'sans code demandé : le même refus qu’un mauvais code');
}

// ─── 3. Le bon code : le compte est créé, vérifié, sans mot de passe, et connecté ───
{
  const w = world();
  await w.ask(ME, 'en');
  ok(w.codes()[0].args.lang === 'en', 'la langue de la page suit le code');
  const code = w.lastCode();
  const done = await w.verify(ME, code.slice(0, 3) + ' ' + code.slice(3), 'en');
  const userId = done.ok?.userId;
  ok(!!userId, `code juste (espace compris) : connecté (${JSON.stringify(done)})`);
  const user = w.m.rows('users')[0], account = w.m.rows('authAccounts')[0];
  ok(w.m.rows('users').length === 1 && user.email === ME && !!user.emailVerificationTime && user.lang === 'en', 'un compte, adresse vérifiée, langue de la page');
  ok(account?.provider === 'password' && account.providerAccountId === ME && !account.secret, 'identifiant « mot de passe » à cette adresse, sans mot de passe');
  ok(w.welcomes().length === 1 && w.welcomes()[0].args.to === ME, 'e-mail de bienvenue planifié');
  ok(w.m.rows('signupCodes').length === 0, 'le code a servi : effacé');
  ok((await w.verify(ME, code)).code === 'CODE_INVALIDE', 'le même code ne sert pas deux fois');

  // Plus tard : la connexion par mot de passe refuse proprement, et « mot de passe oublié » lui en donne un.
  const pw = await w.auth({ flow: 'signIn', email: ME, password: 'Nimporte-quoi-12' });
  ok(pw.code === 'IDENTIFIANTS_INCORRECTS', `connexion par mot de passe : refusée comme un mauvais mot de passe (${pw.code})`);
  ok((await w.auth({ flow: 'signUp', email: ME, password: 'Autre-velo-58' })).code === 'COMPTE_EXISTANT', 'inscription par mot de passe sur cette adresse : compte existant');
  await w.auth({ flow: 'reset', email: ME });
  const resetCode = w.sent.filter((x) => x.fn === 'mail.sendResetCode').at(-1)?.args.code;
  ok(!!resetCode, 'mot de passe oublié : le code part (l’identifiant existe)');
  ok((await w.auth({ flow: 'reset-verification', email: ME, code: resetCode, newPassword: 'Nouveau-velo-72' })).ok?.userId === userId, 'le mot de passe choisi connecte au même compte');
  ok((await w.auth({ flow: 'signIn', email: ME, password: 'Nouveau-velo-72' })).ok?.userId === userId, 'puis la connexion par mot de passe marche');
}

// ─── 4. Une adresse qui a déjà un compte : le code fait entrer dans CE compte, sans en créer un autre ───
{
  const w = world();
  const created = await w.auth({ flow: 'signUp', email: ME, password: 'Ancien-mdp-41' });
  const before = w.welcomes().length;
  await w.ask(ME);
  const r = await w.verify(ME, w.lastCode());
  ok(r.ok?.userId === created.ok.userId && w.m.rows('users').length === 1 && w.welcomes().length === before, 'compte « mot de passe » : même compte, aucun nouveau, pas de bienvenue');
  ok((await w.auth({ flow: 'signIn', email: ME, password: 'Ancien-mdp-41' })).ok?.userId === created.ok.userId, 'son mot de passe marche toujours');

  const g = await w.m.db.insert('users', { email: 'google@exemple.fr', emailVerificationTime: Date.now() });
  await w.ask('google@exemple.fr');
  ok((await w.verify('google@exemple.fr', w.lastCode())).ok?.userId === g && w.m.rows('users').length === 2, 'compte Google seul : même compte');
  await w.m.db.insert('users', { email: 'double@exemple.fr' });
  await w.m.db.insert('users', { email: 'double@exemple.fr' });
  await w.ask('double@exemple.fr');
  ok((await w.verify('double@exemple.fr', w.lastCode())).code === 'COMPTE_EXISTANT' && w.m.rows('users').length === 4, 'deux comptes à la même adresse : refusé, rien de créé');
}

// ─── 5. Expiration, nouveau code, plafond d'envois ───
{
  const w = world();
  await w.ask(ME);
  const first = w.lastCode();
  ok((await withClock(16 * 60_000, () => w.verify(ME, first))).code === 'CODE_EXPIRE', 'au bout de 15 minutes, le code a expiré');
  await w.ask(ME);
  const second = w.lastCode();
  await w.ask(ME);
  const third = w.lastCode();
  ok(second === third || (await w.verify(ME, second)).code === 'CODE_INVALIDE', 'un nouveau code remplace l’ancien');
  ok((await w.verify(ME, third)).ok?.userId, 'le dernier code marche');
  await w.ask(ME);
  await w.ask(ME);
  const sixth = await w.ask(ME);
  ok(sixth.code === 'TROP_DE_TENTATIVES' && w.codes().length === 5, `6e demande dans l’heure : refusée, 5 codes partis (${sixth.code ?? 'acceptée'}, ${w.codes().length})`);
  ok((await withClock(61 * 60_000, () => w.ask(ME))).ok === null, 'une heure plus tard : de nouveau accepté');
}

// ─── 6. Réglages d'un compte créé par code : pas de mot de passe à donner ───
{
  const w = world();
  await w.ask(ME);
  const userId = (await w.verify(ME, w.lastCode())).ok.userId;
  const sessionId = await w.m.db.insert('authSessions', { userId, expirationTime: Date.now() + 864e5 });
  const actx = { ...w.ctx, __userId: userId, __sessionId: sessionId };
  const U = mods.users;
  const run = async (f) => { try { return await f(); } catch (e) { return { err: e?.data?.code ?? String(e?.message ?? e) }; } };
  ok((await run(() => U.changePassword.handler(actx, { current: '', next: 'Nouveau-velo-72' }))).err === 'mot_de_passe_a_choisir', 'changer de mot de passe : « choisis-en un par mot de passe oublié »');
  ok((await run(() => U.changeEmail.handler(actx, { email: 'autre@exemple.fr', password: '' }))).err === 'mot_de_passe_a_choisir', 'changer d’adresse : même réponse');
  const creds = await U.credentialsOf.handler(actx, { userId });
  ok(creds.login === ME && creds.hasPassword === false, `credentialsOf : identifiant sans mot de passe (${JSON.stringify(creds)})`);
}

// ─── 7. Le mail du code, et son envoi ───
{
  const T = mods.mailTemplates;
  const fr = T.signupCodeMail('048213', 'a&b@exemple.fr');
  ok(fr.subject === '048 213 est ton code Kopycat' && fr.html.includes('048 213') && fr.text.includes('048 213'), `objet et corps : le code (${fr.subject})`);
  ok(fr.html.includes('a&amp;b@exemple.fr') && !fr.html.includes('a&b@'), 'l’adresse est échappée dans le HTML');
  ok(!/[<>]/.test(fr.text) && !/undefined|null/.test(fr.html + fr.text), 'texte sans balise, rien d’indéfini');
  const en = T.signupCodeMail('048213', 'a@exemple.fr', 'en');
  const FRENCH = /[àâçéèêëîïôûùüœ«»]|\b(le|la|les|des|du|une|et|ton|ta|tes|pour|avec|dans|est|qui|que|pas|sans|compte|adresse)\b/i;
  ok(en.subject === '048 213 is your Kopycat code' && en.html.includes('<html lang="en">') && !FRENCH.test([en.subject, en.text.replace(/JARVIA STUDIO, 47 rue Vivienne, 75002 Paris/g, '')].join('\n')), 'en anglais, sans un mot de français');
  let bad = '';
  try { T.signupCodeMail('12345', 'a@exemple.fr'); } catch (e) { bad = String(e.message); }
  ok(/6 chiffres/.test(bad), 'un code qui n’a pas 6 chiffres : refusé');

  const realFetch = globalThis.fetch, calls = [];
  globalThis.fetch = async (url, init) => { calls.push({ url, init }); return new Response(JSON.stringify({ id: 're_123' }), { status: 200 }); };
  process.env.RESEND_API_KEY = 're_test_cle';
  const send = mods.mail.sendSignupCode.handler;
  await send({}, { to: 'quelquun@kopycat.io', code: '048213' });
  await send({}, { to: 'test@exemple.fr', code: '048213' });
  const body = calls[0] ? JSON.parse(calls[0].init.body) : {};
  ok(calls.length === 1 && body.to?.[0] === 'quelquun@kopycat.io' && body.subject === '048 213 est ton code Kopycat', `un appel à Resend, pas pour une adresse de test (${calls.length})`);
  ok(body.tags?.[0]?.value === 'code-inscription', `étiquette « code-inscription » (${JSON.stringify(body.tags)})`);
  globalThis.fetch = realFetch;
  delete process.env.RESEND_API_KEY;
}

end();
