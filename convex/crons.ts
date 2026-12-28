import { cronJobs } from "convex/server";

// Kopycat est arrêté depuis le 28/12/2026 (décision du fondateur : plus un centime de Convex, de scraping ni d'IA).
// Aucune tâche planifiée : ni Radar, ni synchro, ni lectures IA, ni kits, ni relances, ni relecture des abonnements
// Whop (l'accès suit le webhook Whop, convex/whop.ts). La liste d'avant est dans git : `git show b5ed26f:convex/crons.ts`.
// Pour rouvrir : la remettre, puis retirer SWARM_SYNC_OFF, RELANCE_OFF et VENTES_OFF du déploiement.
const crons = cronJobs();

export default crons;
