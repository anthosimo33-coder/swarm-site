// L'anglais ouvert au public (ouverture du site bilingue). '1' : un navigateur anglais reçoit l'anglais d'office (redirection
// de la première visite, vercel.json ; app : src/i18n.js, public/app-frame.js) et le sélecteur de langue se montre partout.
// Lu par vite.config.js (build : import.meta.env.VITE_EN_PUBLIC, app.html %VITE_EN_PUBLIC%) et scripts/prerender.mjs (pages
// pré-rendues : le sélecteur dans le HTML, sans décalage à l'affichage). Une variable VITE_EN_PUBLIC du déploiement passe avant.
export const EN_PUBLIC = '1';
