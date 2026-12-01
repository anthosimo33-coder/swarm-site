// Le sélecteur de langue des pages statiques (pages légales) : « A · le menu », comme sur les pages générées
// (maquettes LgA1…LgA12, validées le 01/12/2026). Un fichier à part : la CSP (vercel.json) n'admet aucun script en ligne.
// Le choix est gardé (cookie kp_lang, comme src/i18n.js rememberLang), puis la même page s'ouvre dans l'autre langue.
(function () {
  var root = document.querySelector('[data-lang-menu]');
  if (!root) return;
  var btn = root.querySelector('button[aria-haspopup]');
  var menu = root.querySelector('[role="menu"]');
  var set = function (open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.toggleAttribute('data-open', open);
  };
  btn.addEventListener('click', function () { set(menu.hidden); });
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  document.addEventListener('mousedown', function (e) { if (!menu.hidden && !root.contains(e.target)) set(false); });
  menu.querySelectorAll('[data-go]').forEach(function (item) {
    item.addEventListener('click', function () {
      var l = item.getAttribute('data-go');
      document.cookie = 'kp_lang=' + l + '; Path=/; Max-Age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
      if (item.getAttribute('aria-checked') === 'true') { set(false); btn.focus(); return; }
      location.assign(item.getAttribute('data-href'));
    });
  });
})();
