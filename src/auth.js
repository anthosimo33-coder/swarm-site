// Pont entre les formulaires générés depuis le canevas (Connexion, Inscription) et
// Convex Auth. Les pages ne connaissent pas Convex : elles reçoivent un objet `auth`
// par leurs props. Sur le canevas, il manque et les pages gardent leur comportement de maquette.
// L'app (src/app/main.js) réutilise le même client et le même montage.
import { h, render } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { ConvexReactClient, useConvexAuth } from 'convex/react';
import { FALLBACK, fetchStats } from './stats.js';
import { ConvexAuthProvider, useAuthActions } from '@convex-dev/auth/react';
import { ConvexError } from 'convex/values';
import { AUTH_ERRORS } from '../convex/authErrors.ts';
import { api } from '../convex/_generated/api.js';
import { currentArm, currentPrix, isForced, isPrixForced, visitorId } from './ab.js';
import { $P, $T, $lang } from './runtime.js';

// Audit F27 (19/11) : au chargement, le client renvoyait tout de suite un jeton neuf après le jeton gardé, et le serveur
// ré-exécutait une seconde fois toutes les requêtes de l'onglet (une relecture complète de chaque page ouverte). Le
// jeton gardé est réutilisé jusqu'à peu avant son expiration (option de convex 1.48, marquée expérimentale ; un jeton
// refusé par le serveur est aussitôt remplacé). La durée du jeton (1 h) n'est pas allongée : liveUserId (convex/session.ts)
// ferme une session supprimée tout de suite, mais seul le jeton porte l'identité.
export const client = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL, { initialAuthTokenReuse: true });

// Où arrive une personne connectée : l'app.
export const APP_HOME = '/app';

// Les messages, dans la langue de la page (src/i18n.js) : lus au moment de l'erreur, jamais au chargement du module.
const messages = () => ({
  [AUTH_ERRORS.EMAIL_INVALIDE]: $T('Cette adresse e-mail n’est pas valide.', 'This email address isn’t valid.'),
  [AUTH_ERRORS.MOT_DE_PASSE_TROP_COURT]: $T('Ton mot de passe doit faire au moins 8 caractères.', 'Your password needs at least 8 characters.'),
  [AUTH_ERRORS.MOT_DE_PASSE_TROP_LONG]: $T('Ton mot de passe doit faire 128 caractères au plus.', 'Your password can’t be longer than 128 characters.'),
  [AUTH_ERRORS.MOT_DE_PASSE_TROP_COURANT]: $T('Ce mot de passe est trop courant : choisis-en un moins facile à deviner.', 'That password is too common. Pick one that’s harder to guess.'),
  [AUTH_ERRORS.IDENTIFIANTS_INCORRECTS]: $T('E-mail ou mot de passe incorrect.', 'Wrong email or password.'),
  [AUTH_ERRORS.COMPTE_EXISTANT]: $T('Un compte existe déjà avec cet e-mail.', 'There’s already an account with this email.'),
  [AUTH_ERRORS.TROP_DE_TENTATIVES]: $T('Trop de tentatives. Réessaie dans quelques minutes.', 'Too many attempts. Try again in a few minutes.'),
  [AUTH_ERRORS.CODE_EXPIRE]: $T('Ce code a expiré. Demande-en un nouveau.', 'This code has expired. Request a new one.'),
  [AUTH_ERRORS.CODE_EPUISE]: $T('Trop d’essais avec ce code. Demande-en un nouveau.', 'Too many tries with this code. Request a new one.'),
});
// Mot de passe oublié : le plafond est de 3 codes par heure et par adresse (convex/passwordReset.ts).
const resetLimit = () => $T('Trop de codes demandés pour cette adresse. Réessaie dans une heure.', 'Too many codes requested for this email. Try again in an hour.');
// Inscription par code : 5 codes par heure et par adresse (convex/signupCode.ts).
const codeLimit = resetLimit;
const wrongCode = (left) => $P(
  'Ce code n’est pas le bon. Encore {n} essai, puis il faudra en demander un autre.',
  'Ce code n’est pas le bon. Encore {n} essais, puis il faudra en demander un autre.',
  'That’s not the right code. {n} try left, then you’ll need a new one.',
  'That’s not the right code. {n} tries left, then you’ll need a new one.',
  left,
);
const unknown = () => $T('Ça n’a pas marché. Réessaie dans un instant.', 'That didn’t work. Try again in a moment.');
/**
 * Le bouton « Continuer avec Google » (Connexion, Inscription, /plan) ne s'affiche que si VITE_AUTH_GOOGLE vaut 1 sur
 * Vercel (02/12/2026, décision du fondateur). À poser en même temps que AUTH_GOOGLE_ID et AUTH_GOOGLE_SECRET sur Convex
 * (README, « Google ») : sans eux, chaque clic finissait sur « La connexion avec Google n'a pas marché ».
 */
export const GOOGLE_ON = (import.meta.env?.VITE_AUTH_GOOGLE ?? globalThis.process?.env?.VITE_AUTH_GOOGLE) === '1';
const googleFailed = () => $T('La connexion avec Google n’a pas marché. Réessaie, ou passe par ton e-mail.', 'Logging in with Google didn’t work. Try again, or use your email.');

function failure(error, fallback = unknown()) {
  const code = error instanceof ConvexError ? error.data?.code ?? null : null;
  if (code === AUTH_ERRORS.CODE_INVALIDE) return { code, message: wrongCode(Number(error.data?.left) || 1) };
  return { code, message: messages()[code] ?? fallback };
}

export const mount = (child) => render(h(ConvexAuthProvider, { client }, child), document.getElementById('app'));

/**
 * Test A/B de l'onboarding (src/ab.js, convex/ab.ts) : à l'inscription, le bras tiré dans ce navigateur s'écrit sur le
 * compte. Le serveur ne le garde que pour un compte qui vient d'être créé : l'appeler après une connexion ne change rien.
 * N'attend pas plus d'1,5 s (la page change d'adresse juste après).
 */
export async function enrollAb() {
  const bras = currentArm();
  // Le test de prix (src/ab.js) : le bras de ce navigateur s'écrit aussi sur le compte, celui que le serveur lira au paiement.
  const prix = currentPrix();
  const visiteur = visitorId();
  await Promise.race([
    Promise.all([
      bras || prix ? client.mutation(api.ab.enroll, { visiteur, ...(bras ? { bras } : {}), ...(bras && isForced() ? { force: true } : {}),
        ...(prix ? { prix } : {}), ...(prix && isPrixForced() ? { prixForce: true } : {}) }).catch(() => {}) : null,
      // La mesure détaillée (convex/mesure.ts) : le compte tout juste créé rattaché au parcours de ce navigateur, bras ou non.
      client.mutation(api.mesure.lier, { visiteur }).catch(() => {}),
    ]),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
}

/** Connexion et inscription : une fois connectée (ou déjà connectée), la personne entre dans l'app. */
function AuthPage({ Page }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const auth = useAuthBridge();

  useEffect(() => {
    if (!isLoading && isAuthenticated) enrollAb().then(() => window.location.replace(APP_HOME));
  }, [isLoading, isAuthenticated]);

  // Les chiffres du Radar affichés à côté du formulaire (convex/stats.ts), arrondis comme sur l'accueil. Lus à part :
  // une réponse en échec laisse les chiffres connus, jamais une page de connexion cassée.
  const [stats, setStats] = useState(FALLBACK);
  useEffect(() => {
    let live = true;
    fetchStats().then((s) => live && setStats(s));
    return () => { live = false; };
  }, []);
  return h(Page, { auth, stats });
}

/**
 * Les actions de connexion et d'inscription passées aux pages (Connexion, Inscription, l'onboarding /plan). Chaque action
 * rend null si elle a réussi, sinon { code, message } à afficher.
 */
export function useAuthBridge() {
  const { signIn } = useAuthActions();
  return useMemo(() => ({
    googleOn: GOOGLE_ON,
    async password(flow, email, password) {
      try {
        await signIn('password', { flow, email, password, lang: $lang() }); // lang : la langue des e-mails du compte
        return null;
      } catch (error) {
        return failure(error);
      }
    },
    // Mot de passe oublié (parcours B) : le code part par e-mail, puis il est vérifié, puis le nouveau mot de passe
    // connecte (la page passe alors dans l'app, comme après une connexion).
    async resetRequest(email) {
      try {
        await signIn('password', { flow: 'reset', email, lang: $lang() });
        return null;
      } catch (error) {
        const f = failure(error);
        return f.code === AUTH_ERRORS.TROP_DE_TENTATIVES ? { ...f, message: resetLimit() } : f;
      }
    },
    async resetCheck(email, code) {
      try {
        await signIn('password', { flow: 'reset-check', email, code });
        return null;
      } catch (error) {
        return failure(error);
      }
    },
    async resetFinish(email, code, newPassword) {
      try {
        await signIn('password', { flow: 'reset-verification', email, code, newPassword, lang: $lang() });
        return null;
      } catch (error) {
        return failure(error);
      }
    },
    // Inscription par code (bras B de /plan, convex/signupCode.ts) : le code part à l'adresse tapée, puis il connecte
    // (compte créé à cet instant, ou compte déjà à cette adresse).
    async codeRequest(email) {
      try {
        await signIn('password', { flow: 'code', email, lang: $lang() });
        return null;
      } catch (error) {
        const f = failure(error);
        return f.code === AUTH_ERRORS.TROP_DE_TENTATIVES ? { ...f, message: codeLimit() } : f;
      }
    },
    async codeVerify(email, code) {
      try {
        await signIn('password', { flow: 'code-verification', email, code, lang: $lang() });
        return null;
      } catch (error) {
        return failure(error);
      }
    },
    async google() {
      try {
        // Google renvoie sur cette même page, qui finit la connexion puis redirige.
        await signIn('google', { redirectTo: window.location.pathname });
        return null;
      } catch (error) {
        return failure(error, googleFailed());
      }
    },
  }), [signIn]);
}

export const mountAuthPage = (Page) => mount(h(AuthPage, { Page }));
