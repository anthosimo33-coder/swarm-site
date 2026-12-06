import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { avatar, cover } from "./coverHttp";
import { webhook as whopWebhook } from "./whop";
import { events as abEvents, eventsPreflight as abPreflight } from "./ab";
import { verify as kitVerify } from "./kits";
import { desinscription, offre } from "./relance";

// Routes de Convex Auth : clés publiques (JWKS) et retour de Google (OAuth).
const http = httpRouter();
auth.addHttpRoutes(http);

// Miniatures des vidéos, servies par Swarm (convex/coverHttp.ts).
http.route({ pathPrefix: "/cover/", method: "GET", handler: cover });
// Photos de profil des comptes suivis.
http.route({ pathPrefix: "/avatar/", method: "GET", handler: avatar });
// Paiement : les événements signés de Whop (convex/whop.ts).
http.route({ path: "/whop/webhook", method: "POST", handler: whopWebhook });
// Test A/B de l'onboarding : les événements des pages, relayés à PostHog (convex/ab.ts).
http.route({ path: "/e", method: "POST", handler: abEvents });
http.route({ path: "/e", method: "OPTIONS", handler: abPreflight });

// Copier le site : la capture (api/kit.js, Vercel) fait valider son jeton avant d'ouvrir le site (convex/kits.ts).
http.route({ path: "/kit/verify", method: "POST", handler: kitVerify });

// Les liens des e-mails de relance (convex/relance.ts), servis sur www.kopycat.io par une réécriture de vercel.json :
// l'offre ouvre le paiement Whop ; la désinscription (GET : la page, POST : le bouton ou le désabonnement en un clic).
http.route({ pathPrefix: "/offre/", method: "GET", handler: offre });
http.route({ pathPrefix: "/desinscription/", method: "GET", handler: desinscription });
http.route({ pathPrefix: "/desinscription/", method: "POST", handler: desinscription });

export default http;
