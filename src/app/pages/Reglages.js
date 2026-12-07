// Généré par scripts/dc2preact.py depuis design/app/ReglagesA.dc.html — ne pas modifier à la main.
import { h as $h } from 'preact';  // $h : jamais masqué par une variable de boucle
import { DCLogic, $t, $l, $u, $T, $P, $p, $tr, $loc, $lang, $num, $langOn, $goLang } from '../../runtime.js';

export default class Reglages extends DCLogic {
  // Langue : sur le site, scripts/dc2preact.py remplace chaque $T('…', "…") / $P('…', '…', "…", "…", n) par la phrase
  // dans la langue de la page (catalogue i18n/app.en.json). Sur le canevas, le français.
  tr = $tr;
  trp = (a, b, n, v) => $P(a, b, $tr(a), $tr(b), n, v);
  num = $num; // un nombre écrit à la française, à l'anglaise sur le site anglais
  lang = $lang(); // la langue de la page (src/i18n.js)
  // Le sélecteur de langue (maquettes « Langue · A9 à A12 », validées le 01/12/2026) : la ligne « Langue » du Profil. Sur
  // le site, langOn vient de src/i18n.js ; le choix passe par props.onLang (src/app/main.js : la langue du compte, celle de
  // ses e-mails, puis la page rechargée), ou goLang sur le canevas (inerte).
  langOn = $langOn(); // le sélecteur de langue se montre-t-il (src/i18n.js)
  goLang = $goLang; // choisir une langue : gardée, puis la page dans cette langue
  langVals(mob) {
    const p = this.props || {};
    const open = !!(this.state || {}).lgOpen;
    const en = this.lang === 'en';
    const close = (focus) => { this.setState({ lgOpen: false }); if (focus && this.lgBtn) this.lgBtn.focus(); };
    const pick = (l) => { close(true); if (l === (en ? 'en' : 'fr')) return; if (p.onLang) p.onLang(l); else this.goLang(l); };
    const item = (on) => (on ? 'font-weight: 600; color: #FFFFFF; background: rgba(255,255,255,0.07);' : 'font-weight: 500; color: #C9CED8; background: transparent;');
    return {
      on: this.langOn, open, expanded: open ? 'true' : 'false', label: en ? 'English' : 'Français', rot: open ? 180 : 0, row: mob ? 48 : 44,
      btnStyle: open ? 'box-shadow: inset 0 0 0 1px rgba(255,255,255,0.24); background: rgba(255,255,255,0.09);' : '',
      toggle: () => this.setState({ lgOpen: !open }), close: () => close(false),
      key: (e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); close(true); } },
      setBtn: (el) => { this.lgBtn = el; },
      frOn: en ? 'false' : 'true', enOn: en ? 'true' : 'false', isFr: !en, isEn: en, frStyle: item(!en), enStyle: item(en),
      pickFr: () => pick('fr'), pickEn: () => pick('en'),
    };
  }
  componentDidMount() {
    this.timer = setInterval(() => this.setState({ now: Date.now() }), 1000);
    this.onKey = (e) => {
      if (e.key !== 'Escape') return;
      const st = this.state || {};
      if (st.confirm) this.setState({ confirm: false });
      else if (st.pw || st.em) this.setState({ pw: false, em: false, pwCur: '', pwNew: '', emPw: '', emNew: '' });
      else if (st.del) this.setState({ del: false, delEmail: '', delErr: '' });
      else if (st.q) this.setState({ q: '' });
      else if (this.props && this.props.onClose && !this.props.mobile) this.props.onClose();
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.onKey);
      this.overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }
  componentWillUnmount() {
    clearInterval(this.timer); clearTimeout(this.tName); clearTimeout(this.tToast); clearTimeout(this.tFlash);
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKey);
      document.body.style.overflow = this.overflow || '';
    }
    // Un prénom tapé mais pas encore parti (moins de 0,7 s) est enregistré en fermant.
    if (this.pendingName !== undefined) this.saveName(this.pendingName, true);
  }
  // Enregistre le prénom ; le message propose de revenir à l’ancien (« Annuler »).
  saveName(value, quiet) {
    const p = this.props || {};
    this.pendingName = undefined;
    const before = this.lastName !== undefined ? this.lastName : ((p.user && p.user.nom) || '');
    if (value.trim() === before.trim() || !p.onSaveName) return;
    p.onSaveName(value).then((clean) => {
      this.lastName = clean;
      if (quiet) return;
      this.setState({ nameSaved: true, nameErr: '', toast: { text: $T('Prénom enregistré', "First name saved"), undo: before } });
      clearTimeout(this.tToast);
      this.tToast = setTimeout(() => this.setState({ toast: null, nameSaved: false }), 5000);
    }, () => { if (!quiet) this.setState({ nameErr: $T('Pas enregistré : vérifie ta connexion et réessaie.', "Not saved. Check your connection and try again.") }); });
  }
  renderVals() {
    // Réglages (19/11, maquettes R1-R6) : Profil, Sécurité, Formule et facturation, et la recherche. Monté par
    // src/app/main.js ; chaque action passe par une fonction reçue (onSaveName, onSignOutOthers, onDelete).
    const p = this.props || {};
    const st = this.state || {};
    const u = p.user || { nom: 'Anthony', email: 'anthony@exemple.fr', initiale: 'A', pro: false, emailVerified: true };
    const pending = p.pendingEmail || null; // { email, expiresAt } : une nouvelle adresse attend son clic
    const pro = !!u.pro;
    const mob = !!p.mobile;
    const view = mob ? (st.view || p.view || 'list') : 'detail'; // p.view : ouvert sur une rubrique (src/app/main.js)
    const sec = st.sec || p.section || 'profil';
    const fold = (s) => Array.from(String(s)).map((c) => c.normalize('NFD').charAt(0).toLowerCase()).join('');
    // Ce qu’on peut chercher : le réglage, sa rubrique, et les mots qu’on taperait pour le trouver.
    const INDEX = [
      ['prenom', 'profil', $T('Prénom', "First name"), $T('Profil', "Profile"), $T('nom affiché prénom identité', "display name first name identity")],
      ['photo', 'profil', $T('Photo', "Photo"), $T('Profil', "Profile"), $T('avatar image initiale', "avatar image picture initial")],
      ['email', 'profil', $T('E-mail', "Email"), $T('Profil', "Profile"), $T('adresse mail email connexion identifiant changer', "email address login sign in change")],
      ['fermer', 'profil', $T('Fermer mon compte', "Delete my account"), $T('Profil', "Profile"), $T('supprimer effacer données compte quitter rgpd', "delete erase data account close leave gdpr privacy")],
      ['motdepasse', 'securite', $T('Mot de passe', "Password"), $T('Sécurité', "Security"), $T('changer mot de passe password sécurité connexion', "change password security login sign in")],
      ['appareil', 'securite', $T('Cet appareil', "This device"), $T('Sécurité', "Security"), $T('session connexion sécurité', "session login sign in security")],
      ['autres', 'securite', $T('Déconnecter les autres appareils', "Log out other devices"), $T('Sécurité', "Security"), $T('sessions appareils déconnexion sécurité téléphone ordinateur', "sessions devices log out sign out security phone computer")],
      ['formule', 'abo', pro ? $T('Ma formule', "My plan") : $T('Passer Pro', "Go Pro"), $T('Formule et facturation', "Plan & billing"), $T('abonnement pro prix mensuel annuel payer black friday offre formule', "subscription pro price monthly yearly annual pay black friday deal plan billing")],
      ['recus', 'abo', $T('Reçus', "Receipts"), $T('Formule et facturation', "Plan & billing"), $T('factures facturation paiements reçus', "invoices billing payments receipts")],
      ...(this.langOn ? [['langue', 'profil', $T('Langue', "Language"), $T('Profil', "Profile"), $T('langue anglais français english language', "language english french")]] : [])
    ];
    const q = st.q || '';
    const fq = fold(q.trim());
    const results = !fq ? [] : INDEX.filter((x) => fold(x[2] + ' ' + x[3] + ' ' + x[4]).includes(fq)).map((x) => {
      const i = fold(x[2]).indexOf(fq);
      const lab = x[2];
      return {
        a: i < 0 ? lab : lab.slice(0, i), b: i < 0 ? '' : lab.slice(i, i + fq.length), c: i < 0 ? '' : lab.slice(i + fq.length),
        where: x[3],
        pick: () => {
          this.setState({ sec: x[1], q: '', flash: x[0], view: 'detail' });
          clearTimeout(this.tFlash);
          this.tFlash = setTimeout(() => this.setState({ flash: null }), 2400);
          if (typeof document !== 'undefined') setTimeout(() => { const el = document.getElementById('reg-' + x[0]); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 40);
        }
      };
    });
    const GLOW = 'box-shadow: 0 0 0 2px var(--accent); border-radius: 12px; background: rgba(76,154,255,0.06);';
    const glow = {};
    INDEX.forEach((x) => { glow[x[0]] = st.flash === x[0] ? GLOW + (x[0] === 'formule' ? '' : ' margin: 0 -12px; padding-left: 12px; padding-right: 12px;') : ''; });
    const go = {}; const cur = {}; const secOn = {};
    ['profil', 'securite', 'abo'].forEach((k) => { go[k] = () => this.setState({ sec: k, q: '', del: false, view: 'detail' }); cur[k] = !mob && k === sec ? 'page' : 'false'; secOn[k] = k === sec; });
    // Prénom : enregistré 0,7 s après la dernière frappe, ou en quittant le champ.
    const nameVal = st.name !== undefined ? st.name : (u.nom || '');
    // Sécurité
    const s = p.sessions;
    const dd = (ms) => { const d = new Date(ms); if (this.lang === 'en') return d.toLocaleDateString($loc(), { month: 'short', day: 'numeric', year: 'numeric' }); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
    const others = s ? s.others : null;
    // Formule
    const now = st.now || Date.now();
    const bfLeft = Math.max(0, Date.parse('2026-12-01T00:00:00+01:00') - now);
    // Le test de prix (06/12/2026, src/app/main.js) : le bras du compte, « 19 » montre le mensuel à 19,99 € et l’annuel à
    // 239,88 € ; sans prop (la maquette, un compte d’avant le test), les prix d’avant. Le tarif Whop suit le même bras.
    const prixP = this.props || {};
    const p19 = prixP.prix === '19';
    const pMois = p19 ? $T('19,99 €', "$19.99") : $T('29,99 €', "$29.99");
    // L’annuel à −40 % (décision du fondateur, 07/12/2026 ; convex/whop.ts, ANNUEL_MOINS40_DEPUIS, même date) : 17,99 € par
    // mois, soit 215,88 € par an (11,99 € et 143,88 € au bras « 19 »), au lieu de 12 mois au prix du mensuel.
    const m40 = now >= Date.parse('2026-12-07T00:00:00+01:00');
    const pAn = m40 ? (p19 ? $T('143,88 €', "$143.88") : $T('215,88 €', "$215.88")) : p19 ? $T('239,88 €', "$239.88") : $T('359,88 €', "$359.88");
    const pMoisAn = m40 ? (p19 ? $T('11,99 €', "$11.99") : $T('17,99 €', "$17.99")) : pMois;
    const bf2 = (n) => String(n).padStart(2, '0');
    const bfTime = $T('{n}j', "{n}d", { n: Math.floor(bfLeft / 864e5) }) + ' ' + bf2(Math.floor(bfLeft / 36e5) % 24) + ':' + bf2(Math.floor(bfLeft / 6e4) % 60) + ':' + bf2(Math.floor(bfLeft / 1e3) % 60);
    const bill = st.bill || 'y';
    const checkout = p.checkout || {};
    const total = typeof p.total === 'number' && p.total > 0 ? p.total : 516;
    const orange = bill === 'y' && bfLeft > 0;
    // Fermer le compte
    const delMatch = !!u.email && String(st.delEmail || '').trim().toLowerCase() === String(u.email).trim().toLowerCase();
    const delNeedsPw = p.onDelete ? !!u.hasPassword : true;
    const toast = st.toast;
    // Mot de passe et e-mail : messages d’erreur du serveur (convex/users.ts, codes ConvexError).
    const ERR = {
      mot_de_passe_faux: $T('Mot de passe actuel incorrect.', "Current password is wrong."), trop_de_tentatives: $T('Trop d’essais : réessaie dans quelques minutes.', "Too many attempts. Try again in a few minutes."),
      mot_de_passe_trop_court: $T('8 caractères minimum.', "At least 8 characters."), mot_de_passe_identique: $T('Choisis un mot de passe différent de l’actuel.', "Choose a password different from your current one."),
      mot_de_passe_trop_long: $T('128 caractères au plus.', "128 characters max."), mot_de_passe_trop_courant: $T('Trop courant : choisis un mot de passe moins facile à deviner.', "Too common. Choose a password that’s harder to guess."),
      email_invalide: $T('Cette adresse n’est pas valide.', "This email isn’t valid."), email_pris: $T('Un compte utilise déjà cette adresse.', "This email is already in use."), email_identique: $T('C’est déjà ton adresse.', "That’s already your email."),
      compte_sans_mot_de_passe: $T('Ton compte se connecte avec Google : rien à changer ici.', "You log in with Google, so there’s nothing to change here."),
      mot_de_passe_a_choisir: $T('Ton compte n’a pas encore de mot de passe : choisis-en un avec « Mot de passe oublié ? » sur la page de connexion.', "Your account doesn’t have a password yet. Set one with “Forgot password?” on the login page."),
      aucun_changement: $T('Ce lien a expiré : refais la demande.', "This link has expired. Request a new one.")
    };
    const errOf = (e) => ERR[(e && e.data && e.data.code) || ''] || $T('Pas fait : vérifie ta connexion et réessaie.', "That didn’t work. Check your connection and try again.");
    const pwNew = st.pwNew || '';
    const score = !pwNew ? 0 : (pwNew.length >= 8 ? 1 : 0) + (pwNew.length >= 12 ? 1 : 0) + (/[a-z]/.test(pwNew) && /[A-Z]/.test(pwNew) ? 1 : 0) + (/[0-9]/.test(pwNew) && /[^A-Za-z0-9]/.test(pwNew) ? 1 : 0);
    const meterInk = ['var(--ink-faint)', '#FF8A8A', '#F5B941', '#4C9AFF', '#5CD394'][score];
    const say = (text, ms) => { this.setState({ toast: { text } }); clearTimeout(this.tToast); this.tToast = setTimeout(() => this.setState({ toast: null }), ms || 5000); };
    // Abonnement Whop (convex/whop.ts, mine) : formule, période en cours, reçus, résiliation.
    const abo = p.abo || null;
    const sub = abo && abo.sub;
    const eur = (a, c) => (a == null ? '' : this.lang === 'en' ? new Intl.NumberFormat($loc(), { style: 'currency', currency: String(c || 'eur').toUpperCase() }).format(Number(a)) : Number(a).toFixed(2).replace('.', ',') + (String(c || 'eur').toLowerCase() === 'eur' ? ' €' : ' ' + String(c).toUpperCase()));
    const yearly = !!sub && sub.formule === 'annuel';
    const end = sub && sub.periodEnd;
    const days = yearly ? 365 : 30;
    const start = end ? end - days * 864e5 : null;
    const pct = end ? Math.max(3, Math.min(100, Math.round(((now - start) / (end - start)) * 100))) : 0;
    const pays = (abo && abo.payments ? abo.payments : []).map((y) => ({ date: dd(y.at), label: 'Kopycat Pro', amount: eur(y.total, y.currency),
      // Audit Q35 : un paiement en attente (ou tout autre statut) ne s'affiche plus « Payé ».
      state: ({ refunded: $T('Remboursé', "Refunded"), disputed: $T('Contesté', "Disputed"), paid: $T('Payé', "Paid"), pending: $T('En attente', "Pending"), failed: $T('Échoué', "Failed") })[y.status] || '—', ink: y.status === 'paid' ? '#5CD394' : 'var(--ink-faint)' }));
    const REASONS = ['Trop cher', 'Je n’en ai plus besoin', 'Il me manque quelque chose', 'Autre']; // la valeur part chez Whop (motif) : en français
    const REASON_L = { 'Trop cher': $T('Trop cher', "Too expensive"), 'Je n’en ai plus besoin': $T('Je n’en ai plus besoin', "I don’t need it anymore"), 'Il me manque quelque chose': $T('Il me manque quelque chose', "Something’s missing"), 'Autre': $T('Autre', "Other") };
    const doCancel = (cancel) => {
      if (!p.onCancel || st.subBusy) return;
      this.setState({ subBusy: true, subErr: '' });
      p.onCancel(cancel, cancel ? (st.reason || undefined) : undefined).then(() => {
        this.setState({ subBusy: false, confirm: false, reason: null, toast: { text: cancel ? $T('Abonnement résilié · tu gardes tout jusqu’au {d}', "Subscription canceled · you keep everything until {d}", { d: end ? dd(end) : $T('la fin de la période', "the end of the period") }) : $T('Abonnement repris', "Subscription resumed") } });
        clearTimeout(this.tToast); this.tToast = setTimeout(() => this.setState({ toast: null }), 5000);
      }, () => {
        const msg = $T('Pas fait : réessaie dans un instant. Si ça continue, écris-nous.', "That didn’t work. Try again in a moment, and email us if it keeps happening.");
        this.setState({ subBusy: false, subErr: msg, toast: st.confirm || cancel ? null : { text: msg } });
        if (!cancel) { clearTimeout(this.tToast); this.tToast = setTimeout(() => this.setState({ toast: null }), 5000); }
      });
    };
    return {
      lg: this.langVals(mob), // la ligne « Langue » (plus haut)
      me: { initiale: (Array.from(String(u.initiale || u.nom || u.email || '?'))[0] || '?').toUpperCase(), nom: u.nom || String(u.email || '').split('@')[0], email: u.email || '', verified: !!u.emailVerified, pro, free: !pro },
      q, onQ: (e) => this.setState({ q: e.target.value }), searching: !!fq, browsing: !fq,
      searchRing: fq ? 'box-shadow: inset 0 0 0 2px var(--accent);' : 'box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1);',
      results, resTitle: results.length ? $P('{n} résultat', '{n} résultats', "{n} result", "{n} results", results.length) : $T('Aucun réglage ne correspond', "No matching settings"),
      go, cur, sec: secOn, glow,
      nameVal, nameSaved: !!st.nameSaved, nameErr: st.nameErr || '',
      onName: (e) => {
        const v = e.target.value;
        this.pendingName = v;
        this.setState({ name: v, nameSaved: false, nameErr: '' });
        clearTimeout(this.tName);
        this.tName = setTimeout(() => this.saveName(v), 700);
      },
      onNameBlur: () => { if (this.pendingName !== undefined) { clearTimeout(this.tName); this.saveName(this.pendingName); } },
      toastOn: !!toast, toastText: toast ? toast.text : '', toastUndo: !!(toast && toast.undo !== undefined),
      undo: () => {
        if (!toast) return;
        const back = toast.undo;
        this.setState({ name: back, toast: null, nameSaved: false });
        this.lastName = undefined;
        if (p.onSaveName) p.onSaveName(back).then((clean) => { this.lastName = clean; this.setState({ toast: { text: $T('Prénom remis', "First name restored") } }); clearTimeout(this.tToast); this.tToast = setTimeout(() => this.setState({ toast: null }), 3000); });
      },
      // Mot de passe
      pwShown: !!st.pw, pwClosed: !st.pw, pwCur: st.pwCur || '', pwNew,
      onPwCur: (e) => this.setState({ pwCur: e.target.value, pwErr: '' }), onPwNew: (e) => this.setState({ pwNew: e.target.value, pwErr: '' }),
      meter: [0, 1, 2, 3].map((i) => (i < score ? meterInk : 'rgba(255,255,255,0.1)')), meterInk,
      meterLabel: !pwNew ? '' : pwNew.length < 8 ? $T('Trop court', "Too short") : ['', $T('Faible', "Weak"), $T('Moyen', "Fair"), $T('Bon', "Good"), $T('Solide', "Strong")][score],
      pwErr: st.pwErr || '', pwOff: !st.pwCur || pwNew.length < 8 || st.busy === 'pw', pwLabel: st.busy === 'pw' ? $T('Mise à jour…', "Updating…") : $T('Mettre à jour', "Update"),
      pwOpen: () => this.setState({ pw: true, pwCur: '', pwNew: '', pwErr: '' }), pwCancel: () => this.setState({ pw: false, pwCur: '', pwNew: '', pwErr: '' }),
      pwGo: () => {
        if (!p.onChangePassword || st.busy) return;
        this.setState({ busy: 'pw', pwErr: '' });
        p.onChangePassword(st.pwCur, pwNew).then((n) => {
          this.setState({ busy: null, pw: false, pwCur: '', pwNew: '' });
          say($T('Mot de passe changé', "Password changed") + (n > 0 ? ' · ' + $P('{n} autre appareil déconnecté', '{n} autres appareils déconnectés', "{n} other device logged out", "{n} other devices logged out", n) : ''));
        }, (e) => this.setState({ busy: null, pwErr: errOf(e) }));
      },
      // E-mail
      // Changement d'adresse en attente de son clic (convex/users.ts, pendingEmail) : le bloc « À confirmer » (maquette AdrA1).
      emPending: !!pending, emPendingTo: pending ? pending.email : '', emVerified: !!u.emailVerified && !pending,
      emPendErr: st.emPendErr || '', emPendBusy: !!st.busy, emResendLabel: st.busy === 'emResend' ? $T('Envoi…', "Sending…") : $T('Renvoyer', "Resend"),
      emPendCancel: () => {
        if (!p.onCancelEmail || st.busy) return;
        this.setState({ busy: 'emCancel', emPendErr: '' });
        p.onCancelEmail().then(() => { this.setState({ busy: null }); say($T('Changement d’adresse annulé', "Email change canceled")); }, (e) => this.setState({ busy: null, emPendErr: errOf(e) }));
      },
      emResend: () => {
        if (!p.onResendEmail || st.busy) return;
        this.setState({ busy: 'emResend', emPendErr: '' });
        p.onResendEmail().then((email) => { this.setState({ busy: null }); say($T('Lien renvoyé à {e}', "Link resent to {e}", { e: email })); }, (e) => this.setState({ busy: null, emPendErr: errOf(e) }));
      },
      emShown: !!st.em, emClosed: !st.em && !pending, emNew: st.emNew || '', emPw: st.emPw || '',
      onEmNew: (e) => this.setState({ emNew: e.target.value, emErr: '' }), onEmPw: (e) => this.setState({ emPw: e.target.value, emErr: '' }),
      emErr: st.emErr || '', emOff: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((st.emNew || '').trim()) || !st.emPw || st.busy === 'em', emLabel: st.busy === 'em' ? $T('Envoi…', "Sending…") : $T('Envoyer le lien', "Send link"),
      emOpen: () => this.setState({ em: true, emNew: '', emPw: '', emErr: '' }), emCancel: () => this.setState({ em: false, emNew: '', emPw: '', emErr: '' }),
      emGo: () => {
        if (!p.onChangeEmail || st.busy) return;
        this.setState({ busy: 'em', emErr: '' });
        p.onChangeEmail((st.emNew || '').trim(), st.emPw).then((r) => {
          this.setState({ busy: null, em: false, emNew: '', emPw: '' });
          say($T('Lien envoyé à {e}', "Link sent to {e}", { e: (r && r.email) || (st.emNew || '').trim() }), 7000);
        }, (e) => this.setState({ busy: null, emErr: errOf(e) }));
      },
      // 30 jours : la durée des sessions de Convex Auth (audit Q37 : le texte disait 90).
      sinceTxt: s && s.since ? $T('Session ouverte le {d} · elle dure 30 jours.', "Logged in on {d} · sessions last 30 days.", { d: dd(s.since) }) : $T('Ta session reste ouverte 30 jours.', "Your session stays open for 30 days."),
      // 3 appareils au plus (audit S23, convex/auth.ts) : une nouvelle connexion ferme la plus ancienne.
      othersTxt: (others === null ? '…' : others === 0 ? $T('Aucun autre appareil n’est connecté.', "No other device is logged in.") : $P('{n} autre session ouverte sur ton compte.', '{n} autres sessions ouvertes sur ton compte.', "{n} other session open on your account.", "{n} other sessions open on your account.", others)) + ' ' + $T('3 appareils au plus : une nouvelle connexion déconnecte le plus ancien.', "Up to 3 devices: a new login logs out the oldest one."),
      othersOff: !others || !!st.busy, othersLabel: st.busy === 'out' ? $T('Déconnexion…', "Logging out…") : $T('Déconnecter les autres', "Log out the others"),
      signOutOthers: () => {
        if (!p.onSignOutOthers || !others) return;
        this.setState({ busy: 'out' });
        p.onSignOutOthers().then((n) => {
          this.setState({ busy: null, toast: { text: n > 1 ? $T('{n} appareils déconnectés', "{n} devices logged out", { n }) : $T('Appareil déconnecté', "Device logged out") } });
          clearTimeout(this.tToast); this.tToast = setTimeout(() => this.setState({ toast: null }), 4000);
        }, () => this.setState({ busy: null, toast: { text: $T('Pas fait : vérifie ta connexion.', "That didn’t work. Check your connection.") } }));
      },
      aboSub: pro ? $T('Ton abonnement et tes reçus.', "Your subscription and receipts.") : $T('Tu es en aperçu : tu vois le top 3 des apps.', "You’re in preview: you can see the top 3 apps."),
      proSub: pro && !!sub, proNoSub: pro && p.abo !== undefined && !sub, aboLoading: pro && p.abo === undefined,
      subName: yearly ? $T('annuel', "yearly") : $T('mensuel', "monthly"),
      // Audit Q53 : l'état vient de sub.active (le serveur, convex/whop.ts) ; une adhésion terminée ne s'affiche plus « Actif ».
      subPill: !sub ? '' : !sub.active ? $T('Terminé', "Ended") : sub.cancelAtPeriodEnd ? $T('Résilié', "Canceled") : sub.status === 'past_due' ? $T('Paiement en retard', "Payment overdue") : sub.status === 'trialing' ? $T('Essai', "Trial") : $T('Actif', "Active"),
      subPillCls: !sub ? '' : !sub.active || sub.cancelAtPeriodEnd ? 'reg-grey' : sub.status === 'past_due' ? 'reg-amber' : 'reg-green',
      subPrice: sub && sub.price ? (yearly ? $T('{p} par an', "{p} per year", { p: eur(sub.price, sub.currency) }) : $T('{p} par mois', "{p} per month", { p: eur(sub.price, sub.currency) })) : '',
      manageOn: !!(sub && sub.manageUrl), manageUrl: (sub && sub.manageUrl) || '#',
      periodOn: !!end, periodPct: pct + '%', periodInk: sub && sub.cancelAtPeriodEnd ? 'rgba(255,255,255,0.35)' : 'var(--accent)',
      periodLeft: start ? $T('Payé le {d}', "Paid on {d}", { d: dd(start) }) : '',
      periodRight: !end ? '' : !sub.active ? $T('Terminé le {d}', "Ended on {d}", { d: dd(end) }) : sub.cancelAtPeriodEnd ? $T('Accès jusqu’au {d}', "Access until {d}", { d: dd(end) }) : $T('Prochain paiement le {d}', "Next payment on {d}", { d: dd(end) }) + (sub.price ? ' · ' + eur(sub.price, sub.currency) : ''),
      endTxt: end ? dd(end) : $T('la fin de la période', "the end of the period"),
      pays, recusCount: pays.length ? '' : $T('Aucun pour l’instant', "None yet"), recusHelp: pays.length ? $T('Émis par Whop. Les factures sont dans « Gérer mon paiement ».', "Issued by Whop. Invoices are under “Manage my payment.”") : $T('Tes reçus arriveront ici après chaque paiement.', "Your receipts will show up here after each payment."),
      canCancel: pro && !!sub && sub.active && !sub.cancelAtPeriodEnd, canResume: pro && !!sub && sub.active && sub.cancelAtPeriodEnd,
      subBusy: !!st.subBusy, subErr: st.subErr || '',
      cancelLabel: st.subBusy ? $T('Résiliation…', "Canceling…") : $T('Résilier', "Cancel subscription"), resumeLabel: st.subBusy ? $T('Reprise…', "Resuming…") : $T('Reprendre l’abonnement', "Resume subscription"),
      confirmOn: !!st.confirm,
      cancelOpen: () => this.setState({ confirm: true, subErr: '', reason: null }),
      confirmClose: () => this.setState({ confirm: false, subErr: '' }),
      confirmBg: (e) => { if (e && e.target === e.currentTarget && !st.subBusy) this.setState({ confirm: false }); },
      confirmCancel: () => doCancel(true), resume: () => doCancel(false),
      reasons: REASONS.map((r) => ({ label: REASON_L[r], on: st.reason === r ? 'true' : 'false', pick: () => this.setState({ reason: st.reason === r ? null : r }) })),
      bfOn: bfLeft > 0, bfTime,
      billM: bill === 'm' ? 'true' : 'false', billY: bill === 'y' ? 'true' : 'false',
      pickM: () => this.setState({ bill: 'm' }), pickY: () => this.setState({ bill: 'y' }),
      // Après le 30/11 minuit (audit Q1, décision du 20/11) : l’annuel au prix du mensuel, facturé 12 mois, sans
      // réduction ni prix barré (le serveur choisit le tarif Whop par date, convex/whop.ts).
      strikeOn: bill === 'y' && bfLeft > 0, pMois,
      price: bill === 'y' ? (bfLeft > 0 ? $T('14,99 €', "$14.99") : pMoisAn) : pMois, m40: m40 && bfLeft === 0,
      priceSub: bill === 'y' ? $T('{p} aujourd’hui, puis chaque année. Annulable en un clic.', "{p} today, then every year. Cancel in one click.", { p: bfLeft > 0 ? $T('179,88 €', "$179.88") : pAn }) : $T('{p} aujourd’hui, puis chaque mois. Sans engagement.', "{p} today, then every month. No commitment.", { p: pMois }),
      ctaLabel: $T('Passer Pro · {p}', "Go Pro · {p}", { p: bill === 'y' ? (bfLeft > 0 ? $T('179,88 €', "$179.88") : pAn) : pMois }),
      ctaHref: (bill === 'y' ? checkout.annuel : checkout.mensuel) || '/tarifs',
      ctaStyle: orange ? 'background: linear-gradient(180deg, #FF9A4D, #FF641A); box-shadow: inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 22px rgba(255,106,31,0.3);' : 'background: linear-gradient(180deg, #4C9AFF, #0B6FE0); box-shadow: 0 8px 22px rgba(11,111,224,0.3);',
      inc: [$T('Les {n} apps et leur classement', "All {n} apps and their ranking", { n: this.num(String(total).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')) }), $T('Les formats qui explosent', "The formats blowing up"), $T('Les créateurs derrière chaque app', "The creators behind every app"), $T('Tous les marchés', "Every market"), $T('Les alertes « vidéo qui explose »', "“Video blowing up” alerts"), $T('Tes dossiers, sans limite', "Unlimited folders")],
      // Fermer avec un abonnement en cours : il est résilié chez Whop d'abord, tout de suite (convex/users.ts, deleteAccount).
      delHint: sub && sub.active ? $T('Résilie ton abonnement Pro et supprime ton compte, tes dossiers, tes suivis et tes alertes.', "Cancels your Pro subscription and deletes your account, folders, follows and alerts.") : $T('Supprime ton compte, tes dossiers, tes suivis et tes alertes.', "Deletes your account, folders, follows and alerts."),
      delWarn: sub && sub.active ? $T('Ton abonnement Kopycat Pro est résilié tout de suite : l’accès Pro s’arrête et tu n’es plus prélevé. Puis tout est effacé, sans retour possible.', "Your Kopycat Pro subscription is canceled right away: Pro access stops and you won’t be charged again. Then everything is deleted, for good.") : $T('Tout est effacé, sans retour possible.', "Everything is deleted, for good."),
      // Audit S27 : le mot de passe est demandé pour un compte « mot de passe » (sur le canevas, le champ est montré).
      delShown: !!st.del, delClosed: !st.del, delEmail: st.delEmail || '', delErr: st.delErr || '',
      delNeedsPw: delNeedsPw, delPw: st.delPw || '', delPwAsk: delNeedsPw ? ' ' + $T('et ton mot de passe.', "and your password.") : '',
      delOff: !delMatch || (delNeedsPw && !st.delPw) || st.busy === 'del', delLabel: st.busy === 'del' ? $T('Suppression…', "Deleting…") : $T('Supprimer définitivement', "Delete permanently"),
      delOpen: () => this.setState({ del: true, delEmail: '', delPw: '', delErr: '' }),
      delCancel: () => this.setState({ del: false, delEmail: '', delPw: '', delErr: '' }),
      onDelEmail: (e) => this.setState({ delEmail: e.target.value, delErr: '' }),
      onDelPw: (e) => this.setState({ delPw: e.target.value, delErr: '' }),
      delGo: () => {
        if (!delMatch || (delNeedsPw && !st.delPw) || !p.onDelete) return;
        this.setState({ busy: 'del' });
        const DEL_ERR = {
          resiliation: $T('Ton abonnement n’a pas pu être résilié chez Whop : rien n’est effacé. Réessaie dans un instant.', "We couldn’t cancel your subscription with Whop, so nothing was deleted. Try again in a moment."),
          email: $T('Cet e-mail n’est pas celui du compte.', "That’s not the email on this account."), motdepasse: $T('Mot de passe incorrect.', "Wrong password."), tentatives: $T('Trop d’essais : réessaie dans quelques minutes.', "Too many attempts. Try again in a few minutes."),
          reconnexion: $T('Par sécurité, reconnecte-toi puis recommence : ta connexion date de plus de 10 minutes.', "For your security, log in again and retry: you logged in more than 10 minutes ago.")
        };
        p.onDelete(st.delEmail, delNeedsPw ? st.delPw : undefined).then((r) => { if (!r || !r.ok) this.setState({ busy: null, delPw: '', delErr: DEL_ERR[(r && r.reason) || 'email'] || DEL_ERR.email }); },
          () => this.setState({ busy: null, delErr: $T('Pas fait : vérifie ta connexion et réessaie.', "That didn’t work. Check your connection and try again.") }));
      },
      mobile: mob, mobCls: mob ? 'reg-mob ' + (view === 'list' ? 'reg-list' : 'reg-detail') : '',
      back: () => this.setState({ view: 'list', del: false }),
      close: () => { if (p.onClose) p.onClose(); },
      bg: (e) => { if (!mob && e && e.target === e.currentTarget && p.onClose) p.onClose(); }
    };
  }

  render() {
    const $v = this.renderVals();
    return [
      $h("div", { "class": `sw reg-bg ${$t($v.mobCls)}`, "onClick": $v.bg, "style": "position: fixed; inset: 0; z-index: 85; background: rgba(3,4,8,0.55); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; font-family: var(--font-body); color: var(--ink);" },
        $h("div", { "class": "reg-box", "role": "dialog", "aria-modal": "true", "aria-label": $T("Réglages", "Settings"), "style": "position: relative; width: min(1040px, 100%); height: min(704px, 100%); display: flex; overflow: hidden; border-radius: 24px; background: #11151E; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.09), 0 40px 120px rgba(0,0,0,0.6);" },
          $h("aside", { "class": "reg-aside", "style": "flex: 0 0 264px; box-sizing: border-box; padding: 16px 12px; border-right: 1px solid var(--line); background: #0C1017; display: flex; flex-direction: column; min-height: 0;" },
            ($v.mobile) ? [
              $h("div", { "class": "reg-mbar" },
                $h("span", { "style": "font-size: 16px; font-weight: 700;" },
                  $T("Réglages", "Settings")
                ),
                $h("button", { "class": "reg-mok", "type": "button", "onClick": $v.close },
                  $T("OK", "OK")
                )
              ),
              $h("div", { "style": "display: flex; align-items: center; gap: 14px; padding: 8px 4px 16px;" },
                $h("span", { "class": "reg-av", "style": "width: 56px; height: 56px; font-size: 22px;" },
                  $t($v.me?.initiale)
                ),
                $h("span", { "style": "display: flex; flex-direction: column; gap: 4px; min-width: 0;" },
                  $h("span", { "style": "font-size: 18px; font-weight: 700;" },
                    $t($v.me?.nom)
                  ),
                  $h("span", { "style": "font-size: 13px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                    $t($v.me?.email)
                  )
                )
              )
            ] : null,
            $h("label", { "class": "reg-search", "style": $v.searchRing },
              $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                $h("path", { "d": "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
              ),
              $h("input", { "type": "search", "value": $v.q, "onInput": $v.onQ, "placeholder": $T("Chercher un réglage", "Search settings"), "aria-label": $T("Chercher un réglage", "Search settings"), "autocomplete": "off", "spellcheck": "false" })
            ),
            ($v.searching) ? [
              $h("div", { "class": "reg-grp" },
                $t($v.resTitle)
              ),
              ($l($v.results)).map((r) => [
                $h("button", { "class": "reg-res", "type": "button", "onClick": r?.pick },
                  $h("span", { "style": "font-size: 14px; color: #FFFFFF; font-weight: 500;" },
                    $t(r?.a),
                    $h("mark", null,
                      $t(r?.b)
                    ),
                    $t(r?.c)
                  ),
                  $h("span", { "style": "font-size: 12px; color: var(--ink-faint);" },
                    $t(r?.where)
                  )
                )
              ])
            ] : null,
            ($v.browsing) ? [
              $h("div", { "class": "reg-grp" },
                $T("Compte", "Account")
              ),
              $h("button", { "class": "reg-nav", "type": "button", "aria-current": $v.cur?.profil, "onClick": $v.go?.profil },
                $h("span", { "class": "reg-nav-ic" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("span", { "style": "flex: 1; white-space: nowrap;" },
                  $T("Profil", "Profile")
                )
              ),
              $h("button", { "class": "reg-nav", "type": "button", "aria-current": $v.cur?.securite, "onClick": $v.go?.securite },
                $h("span", { "class": "reg-nav-ic" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("span", { "style": "flex: 1; white-space: nowrap;" },
                  $T("Sécurité", "Security")
                )
              ),
              $h("div", { "class": "reg-grp" },
                $T("Abonnement", "Subscription")
              ),
              $h("button", { "class": "reg-nav", "type": "button", "aria-current": $v.cur?.abo, "onClick": $v.go?.abo },
                $h("span", { "class": "reg-nav-ic" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M3 6h18v12H3zM3 10h18M7 15h3", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $h("span", { "style": "flex: 1; white-space: nowrap;" },
                  $T("Formule et facturation", "Plan & billing")
                )
              )
            ] : null,
            ($v.mobile) ? [
              $h("a", { "class": "reg-nav reg-out", "href": $p("/app/deconnexion"), "style": "margin-top: 20px;" },
                $h("span", { "class": "reg-nav-ic" },
                  $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M15 17l5-5-5-5M20 12H9M12 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h7", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $T("Se déconnecter", "Log out")
              )
            ] : null,
            $h("nav", { "class": "reg-legal", "aria-label": $T("Documents légaux", "Legal") },
              $h("a", { "href": $p("/cgv"), "target": "_blank", "rel": "noopener" },
                $T("CGV", "Terms")
              ),
              $h("a", { "href": $p("/confidentialite"), "target": "_blank", "rel": "noopener" },
                $T("Confidentialité", "Privacy")
              ),
              $h("a", { "href": $p("/mentions-legales"), "target": "_blank", "rel": "noopener" },
                $T("Mentions légales", "Legal notice")
              )
            ),
            $h("div", { "class": "reg-foot", "style": "display: flex; align-items: center; gap: 10px; padding: 12px;" },
              $h("span", { "style": "width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: linear-gradient(180deg, #4C9AFF, #0B6FE0); color: #FFFFFF; font-weight: 700; font-size: 13px;" },
                $t($v.me?.initiale)
              ),
              $h("span", { "style": "flex: 1; min-width: 0; display: flex; flex-direction: column;" },
                $h("span", { "style": "font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                  $t($v.me?.nom)
                ),
                $h("span", { "style": "font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                  $t($v.me?.email)
                )
              )
            )
          ),
          $h("section", { "style": "flex: 1; min-width: 0; position: relative; padding: 36px 44px 88px; overflow-y: auto;" },
            ($v.mobile) ? [
              $h("button", { "class": "reg-back", "type": "button", "onClick": $v.back },
                $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                  $h("path", { "d": "M15 6l-6 6 6 6", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                $T("Réglages", "Settings")
              )
            ] : null,
            $h("button", { "class": "reg-x", "type": "button", "onClick": $v.close, "aria-label": $T("Fermer les réglages", "Close settings") },
              $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                $h("path", { "d": "M6 6l12 12M18 6L6 18", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
              )
            ),
            ($v.sec?.profil) ? [
              $h("header", { "class": "reg-head" },
                $h("h2", null,
                  $T("Profil", "Profile")
                ),
                $h("span", null,
                  $T("Ce que Kopycat affiche de toi. Chaque changement s’enregistre tout seul.", "What Kopycat shows about you. Every change saves automatically.")
                )
              ),
              $h("div", { "class": "reg-card" },
                $h("div", { "id": "reg-photo", "class": "reg-row", "style": ` ${$t($v.glow?.photo)}` },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Photo", "Photo")
                    ),
                    $h("span", { "class": "reg-h" },
                      $T("Ton initiale, tant que tu n’as pas mis de photo.", "Your initial, until you add a photo.")
                    )
                  ),
                  $h("span", { "class": "reg-av" },
                    $t($v.me?.initiale)
                  )
                ),
                $h("div", { "id": "reg-prenom", "class": "reg-row", "style": `border-top: 1px solid var(--line); ${$t($v.glow?.prenom)}` },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Prénom", "First name")
                    ),
                    $h("span", { "class": "reg-h" },
                      $T("Affiché dans l’app.", "Shown in the app.")
                    )
                  ),
                  $h("span", { "style": "display: flex; flex-direction: column; align-items: flex-end; gap: 6px;" },
                    $h("input", { "class": "reg-in", "type": "text", "value": $v.nameVal, "onInput": $v.onName, "onBlur": $v.onNameBlur, "maxlength": "40", "placeholder": $T("Ton prénom", "Your first name"), "aria-label": $T("Prénom", "First name"), "autocomplete": "given-name" }),
                    ($v.nameSaved) ? [
                      $h("span", { "class": "reg-ok" },
                        $h("svg", { "width": "13", "height": "13", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        ),
                        $T("Enregistré", "Saved")
                      )
                    ] : null,
                    ($v.nameErr) ? [
                      $h("span", { "style": "font-size: 12px; color: #FF8A8A;" },
                        $t($v.nameErr)
                      )
                    ] : null
                  )
                ),
                $h("div", { "id": "reg-email", "class": "reg-row", "style": `border-top: 1px solid var(--line); ${$t($v.glow?.email)}` },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("E-mail", "Email")
                    ),
                    $h("span", { "class": "reg-h" },
                      $T("Pour te connecter et recevoir tes reçus. On t’envoie un lien pour confirmer un changement.", "To log in and get your receipts. We’ll send you a link to confirm any change.")
                    )
                  ),
                  $h("span", { "style": "display: flex; align-items: center; gap: 12px; min-width: 0;" },
                    $h("span", { "style": "font-size: 14px; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" },
                      $t($v.me?.email)
                    ),
                    ($v.emVerified) ? [
                      $h("span", { "class": "reg-pill reg-green" },
                        $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        ),
                        $T("Vérifiée", "Verified")
                      )
                    ] : null,
                    ($v.emClosed) ? [
                      $h("button", { "class": "reg-btn", "type": "button", "onClick": $v.emOpen },
                        $T("Changer", "Change")
                      )
                    ] : null
                  )
                ),
                ($v.emPending) ? [
                  $h("div", { "role": "status", "class": "reg-pending", "style": "display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px 16px; margin: 0 0 18px; padding: 14px 16px; border-radius: 12px; background: var(--accent-soft); box-shadow: inset 0 0 0 1px var(--accent-edge);" },
                    $h("span", { "style": "display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1 1 260px;" },
                      $h("span", { "style": "display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--accent);" },
                        $h("svg", { "width": "12", "height": "12", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("circle", { "cx": "12", "cy": "12", "r": "8.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2" }),
                          $h("path", { "d": "M12 7.5V12l3 2", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                        ),
                        $T("À confirmer", "Unconfirmed")
                      ),
                      $h("span", { "style": "font-size: 14px; line-height: 1.5; color: var(--ink-soft); overflow-wrap: anywhere;" },
                        $T("Un lien est parti à", "We sent a link to"), " ",
                        $h("b", { "style": "color: #FFFFFF; font-weight: 600;" },
                          $t($v.emPendingTo)
                        ),
                        $T(". Ton adresse change quand tu cliques dessus. Il marche 24 heures.", ". Click the link to switch to this email. It expires in 24 hours.")
                      ),
                      ($v.emPendErr) ? [
                        $h("span", { "class": "reg-err", "role": "alert" },
                          $t($v.emPendErr)
                        )
                      ] : null
                    ),
                    $h("span", { "style": "display: flex; align-items: center; gap: 4px; flex-shrink: 0;" },
                      $h("button", { "class": "reg-btn reg-text", "type": "button", "disabled": $v.emPendBusy, "onClick": $v.emPendCancel },
                        $T("Annuler", "Cancel")
                      ),
                      $h("button", { "class": "reg-btn", "type": "button", "disabled": $v.emPendBusy, "onClick": $v.emResend },
                        $t($v.emResendLabel)
                      )
                    )
                  )
                ] : null,
                ($v.emShown) ? [
                  $h("div", { "class": "reg-form" },
                    $h("span", { "class": "reg-grid2" },
                      $h("label", { "class": "reg-field" },
                        $h("span", null,
                          $T("Nouvel e-mail", "New email")
                        ),
                        $h("input", { "class": "reg-in", "type": "email", "autocomplete": "email", "value": $v.emNew, "onInput": $v.onEmNew, "placeholder": $T("toi@exemple.fr", "you@example.com") })
                      ),
                      $h("label", { "class": "reg-field" },
                        $h("span", null,
                          $T("Ton mot de passe", "Your password")
                        ),
                        $h("input", { "class": "reg-in", "type": "password", "autocomplete": "current-password", "value": $v.emPw, "onInput": $v.onEmPw })
                      )
                    ),
                    $h("span", { "class": "reg-note" },
                      $T("Un lien part à cette adresse : elle remplace l’ancienne quand tu cliques dessus.", "We’ll send a link to this email. It replaces your old one once you click the link.")
                    ),
                    ($v.emErr) ? [
                      $h("span", { "class": "reg-err", "role": "alert" },
                        $t($v.emErr)
                      )
                    ] : null,
                    $h("span", { "class": "reg-actions" },
                      $h("button", { "class": "reg-btn reg-text", "type": "button", "onClick": $v.emCancel },
                        $T("Annuler", "Cancel")
                      ),
                      $h("button", { "class": "reg-btn reg-blue-btn", "type": "button", "disabled": $v.emOff, "onClick": $v.emGo },
                        $t($v.emLabel)
                      )
                    )
                  )
                ] : null,
                ($v.lg?.on) ? [
                  $h("div", { "id": "reg-langue", "class": "reg-row", "style": `border-top: 1px solid var(--line); ${$t($v.glow?.langue)}` },
                    $h("span", { "class": "reg-lab" },
                      $h("span", { "class": "reg-t" },
                        $T("Langue", "Language")
                      ),
                      $h("span", { "class": "reg-h" },
                        $T("Celle de l’app et de tes e-mails.", "For the app and your emails.")
                      )
                    ),
                    $h("span", { "style": "position: relative; display: inline-flex;", "onKeyDown": $v.lg?.key },
                      ($v.lg?.open) ? [
                        $h("span", { "aria-hidden": "true", "onClick": $v.lg?.close, "style": "position: fixed; inset: 0; z-index: 4;" })
                      ] : null,
                      $h("button", { "class": "reg-btn", "type": "button", "ref": $v.lg?.setBtn, "aria-haspopup": "menu", "aria-expanded": $v.lg?.expanded, "aria-label": $T("Langue : {0}", "Language: {0}", [$t($v.lg?.label)]), "onClick": $v.lg?.toggle, "style": `position: relative; z-index: 5; gap: 8px; padding: 0 12px 0 14px; ${$t($v.lg?.btnStyle)}` },
                        $h("span", null,
                          $t($v.lg?.label)
                        ),
                        $h("span", { "style": `display: flex; transition: transform 0.2s ease; transform: rotate(${$t($v.lg?.rot)}deg);` },
                          $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                            $h("path", { "d": "M6 9l6 6 6-6", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                          )
                        )
                      ),
                      ($v.lg?.open) ? [
                        $h("div", { "role": "menu", "aria-label": $T("Langue", "Language"), "style": "position: absolute; top: calc(100% + 8px); right: 0; z-index: 6; width: 208px; box-sizing: border-box; padding: 6px; border-radius: 14px; background: #121722; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10), 0 24px 60px rgba(0,0,0,0.55); display: flex; flex-direction: column; gap: 2px;" },
                          $h("button", { "type": "button", "role": "menuitemradio", "aria-checked": $v.lg?.frOn, "lang": "fr", "onClick": $v.lg?.pickFr, "style": `appearance: none; border: 0; margin: 0; width: 100%; height: ${$t($v.lg?.row)}px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; cursor: pointer; text-align: left; ${$t($v.lg?.frStyle)}` },
                            $T("Français", "Français"),
                            ($v.lg?.isFr) ? [
                              $h("span", { "style": "display: flex; color: #4C9AFF;" },
                                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                                  $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              )
                            ] : null
                          ),
                          $h("button", { "type": "button", "role": "menuitemradio", "aria-checked": $v.lg?.enOn, "lang": "en", "onClick": $v.lg?.pickEn, "style": `appearance: none; border: 0; margin: 0; width: 100%; height: ${$t($v.lg?.row)}px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font: inherit; font-size: 15px; cursor: pointer; text-align: left; ${$t($v.lg?.enStyle)}` },
                            $T("English", "English"),
                            ($v.lg?.isEn) ? [
                              $h("span", { "style": "display: flex; color: #4C9AFF;" },
                                $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                                  $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                                )
                              )
                            ] : null
                          )
                        )
                      ] : null
                    )
                  )
                ] : null
              ),
              $h("div", { "class": "reg-card reg-danger", "style": "margin-top: 20px;" },
                $h("div", { "id": "reg-fermer", "class": "reg-row", "style": $v.glow?.fermer },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Fermer mon compte", "Delete my account")
                    ),
                    $h("span", { "class": "reg-h" },
                      $t($v.delHint)
                    )
                  ),
                  ($v.delClosed) ? [
                    $h("button", { "class": "reg-btn reg-redline", "type": "button", "onClick": $v.delOpen },
                      $T("Fermer mon compte", "Delete my account")
                    )
                  ] : null
                ),
                ($v.delShown) ? [
                  $h("div", { "style": "display: flex; flex-direction: column; gap: 12px; padding: 4px 0 18px;" },
                    $h("span", { "style": "font-size: 13px; line-height: 1.5; color: var(--ink-soft);" },
                      $T("{0} Pour confirmer, retape ton e-mail :", "{0} To confirm, retype your email:", [$t($v.delWarn)]), " ",
                      $h("b", { "style": "color: #FFFFFF;" },
                        $t($v.me?.email)
                      ),
                      $t($v.delPwAsk)
                    ),
                    $h("span", { "style": "display: flex; align-items: center; gap: 10px; flex-wrap: wrap;" },
                      $h("input", { "class": "reg-in", "style": "flex: 1; width: auto;", "type": "email", "value": $v.delEmail, "onInput": $v.onDelEmail, "placeholder": $T("Ton e-mail", "Your email"), "aria-label": $T("Retape ton e-mail", "Retype your email"), "autocomplete": "off" }),
                      ($v.delNeedsPw) ? [
                        $h("input", { "class": "reg-in", "style": "flex: 1; width: auto;", "type": "password", "value": $v.delPw, "onInput": $v.onDelPw, "placeholder": $T("Ton mot de passe", "Your password"), "aria-label": $T("Ton mot de passe", "Your password"), "autocomplete": "current-password" })
                      ] : null,
                      $h("button", { "class": "reg-btn reg-text", "type": "button", "onClick": $v.delCancel },
                        $T("Annuler", "Cancel")
                      ),
                      $h("button", { "class": "reg-btn reg-red", "type": "button", "disabled": $v.delOff, "onClick": $v.delGo },
                        $t($v.delLabel)
                      )
                    ),
                    ($v.delErr) ? [
                      $h("span", { "style": "font-size: 12px; color: #FF8A8A;" },
                        $t($v.delErr)
                      )
                    ] : null
                  )
                ] : null
              )
            ] : null,
            ($v.sec?.securite) ? [
              $h("header", { "class": "reg-head" },
                $h("h2", null,
                  $T("Sécurité", "Security")
                ),
                $h("span", null,
                  $T("Comment tu te connectes, et où ta session est ouverte.", "How you log in, and where you’re logged in.")
                )
              ),
              $h("div", { "class": "reg-card" },
                $h("div", { "id": "reg-motdepasse", "class": "reg-row", "style": $v.glow?.motdepasse },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Mot de passe", "Password")
                    ),
                    $h("span", { "class": "reg-h" },
                      $T("Pour te connecter avec ton e-mail.", "To log in with your email.")
                    )
                  ),
                  ($v.pwClosed) ? [
                    $h("button", { "class": "reg-btn", "type": "button", "onClick": $v.pwOpen },
                      $T("Changer", "Change")
                    )
                  ] : null
                ),
                ($v.pwShown) ? [
                  $h("div", { "class": "reg-form" },
                    $h("span", { "class": "reg-grid2" },
                      $h("label", { "class": "reg-field" },
                        $h("span", null,
                          $T("Mot de passe actuel", "Current password")
                        ),
                        $h("input", { "class": "reg-in", "type": "password", "autocomplete": "current-password", "value": $v.pwCur, "onInput": $v.onPwCur })
                      ),
                      $h("label", { "class": "reg-field" },
                        $h("span", null,
                          $T("Nouveau mot de passe", "New password")
                        ),
                        $h("input", { "class": "reg-in", "type": "password", "autocomplete": "new-password", "value": $v.pwNew, "onInput": $v.onPwNew, "placeholder": $T("8 caractères minimum", "At least 8 characters") }),
                        $h("span", { "class": "reg-meter", "aria-hidden": "true" },
                          ($l($v.meter)).map((m) => [
                            $h("i", { "style": `background: ${$t(m)};` })
                          ])
                        ),
                        $h("span", { "class": "reg-meter-l", "style": `color: ${$t($v.meterInk)};` },
                          $t($v.meterLabel)
                        )
                      )
                    ),
                    $h("span", { "class": "reg-note" },
                      $T("Tes autres appareils seront déconnectés.", "Your other devices will be logged out.")
                    ),
                    ($v.pwErr) ? [
                      $h("span", { "class": "reg-err", "role": "alert" },
                        $t($v.pwErr)
                      )
                    ] : null,
                    $h("span", { "class": "reg-actions" },
                      $h("button", { "class": "reg-btn reg-text", "type": "button", "onClick": $v.pwCancel },
                        $T("Annuler", "Cancel")
                      ),
                      $h("button", { "class": "reg-btn reg-blue-btn", "type": "button", "disabled": $v.pwOff, "onClick": $v.pwGo },
                        $t($v.pwLabel)
                      )
                    )
                  )
                ] : null
              ),
              $h("div", { "class": "reg-card", "style": "margin-top: 20px;" },
                $h("div", { "id": "reg-appareil", "class": "reg-row", "style": ` ${$t($v.glow?.appareil)}` },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Cet appareil", "This device")
                    ),
                    $h("span", { "class": "reg-h" },
                      $t($v.sinceTxt)
                    )
                  ),
                  $h("span", { "class": "reg-pill reg-blue" },
                    $T("Actuel", "Current")
                  )
                ),
                $h("div", { "id": "reg-autres", "class": "reg-row", "style": `border-top: 1px solid var(--line); ${$t($v.glow?.autres)}` },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Autres appareils", "Other devices")
                    ),
                    $h("span", { "class": "reg-h" },
                      $t($v.othersTxt)
                    )
                  ),
                  $h("button", { "class": "reg-btn", "type": "button", "disabled": $v.othersOff, "onClick": $v.signOutOthers },
                    $t($v.othersLabel)
                  )
                )
              )
            ] : null,
            ($v.sec?.abo) ? [
              $h("header", { "class": "reg-head" },
                $h("h2", null,
                  $T("Formule et facturation", "Plan & billing")
                ),
                $h("span", null,
                  $t($v.aboSub)
                )
              ),
              ($v.me?.free) ? [
                $h("div", { "id": "reg-formule", "class": "reg-plan", "style": $v.glow?.formule },
                  $h("span", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;" },
                    $h("span", { "style": "display: flex; align-items: center; gap: 10px;" },
                      $h("span", { "style": "font-size: 17px; font-weight: 700;" },
                        $T("Kopycat Pro", "Kopycat Pro")
                      ),
                      ($v.bfOn) ? [
                        $h("span", { "class": "reg-pill reg-orange" },
                          $T("Black Friday · fin dans {0}", "Black Friday · ends in {0}", [$t($v.bfTime)])
                        )
                      ] : null
                    ),
                    $h("span", { "class": "reg-seg", "role": "radiogroup", "aria-label": $T("Formule", "Plan") },
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.billM, "onClick": $v.pickM },
                        $T("Mensuel", "Monthly")
                      ),
                      $h("button", { "type": "button", "role": "radio", "aria-checked": $v.billY, "onClick": $v.pickY },
                        $T("Annuel", "Yearly"),
                        ($v.bfOn) ? [
                          $h("span", { "style": "font-size: 11px; font-weight: 700; color: #FF9C57;" },
                            $T("−50 %", "−50%")
                          )
                        ] : null,
                        ($v.m40) ? [
                          $h("span", { "style": "font-size: 11px; font-weight: 700; color: #4C9AFF;" },
                            $T("−40 %", "−40%")
                          )
                        ] : null
                      )
                    )
                  ),
                  $h("span", { "style": "display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; flex-wrap: wrap;" },
                    $h("span", { "style": "display: flex; flex-direction: column; gap: 6px;" },
                      $h("span", { "style": "display: flex; align-items: baseline; gap: 8px;" },
                        ($v.strikeOn) ? [
                          $h("span", { "style": "font-size: 16px; color: var(--ink-faint); text-decoration: line-through;" },
                            $t($v.pMois)
                          )
                        ] : null,
                        $h("span", { "style": "font-family: var(--font-display); font-size: 44px; font-weight: 700; letter-spacing: -0.045em; line-height: 1; font-variant-numeric: tabular-nums;" },
                          $t($v.price)
                        ),
                        $h("span", { "style": "font-size: 14px; color: var(--ink-muted);" },
                          $T("/ mois", "/ month")
                        )
                      ),
                      $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                        $t($v.priceSub)
                      )
                    ),
                    $h("a", { "class": "reg-cta", "href": $p($u($v.ctaHref)), "style": $v.ctaStyle },
                      $t($v.ctaLabel)
                    )
                  ),
                  $h("span", { "class": "reg-inc" },
                    ($l($v.inc)).map((i) => [
                      $h("span", null,
                        $h("svg", { "width": "14", "height": "14", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0; color: var(--accent);" },
                          $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        ),
                        $t(i)
                      )
                    ])
                  )
                )
              ] : null,
              ($v.aboLoading) ? [
                $h("div", { "class": "reg-card reg-wait", "aria-busy": "true", "style": "padding: 20px 22px; display: flex; align-items: center; gap: 14px;" },
                  $h("span", { "class": "reg-skel", "style": "width: 44px; height: 44px; border-radius: 12px;" }),
                  $h("span", { "style": "flex: 1; display: flex; flex-direction: column; gap: 8px;" },
                    $h("span", { "class": "reg-skel", "style": "width: 46%; height: 14px;" }),
                    $h("span", { "class": "reg-skel", "style": "width: 30%; height: 12px;" })
                  )
                )
              ] : null,
              ($v.proSub) ? [
                $h("div", { "id": "reg-formule", "class": "reg-card", "style": `padding: 20px 22px; display: flex; flex-direction: column; gap: 16px; ${$t($v.glow?.formule)}` },
                  $h("span", { "style": "display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;" },
                    $h("span", { "style": "display: flex; align-items: center; gap: 14px;" },
                      $h("span", { "style": "width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: var(--accent-soft); color: var(--accent);" },
                        $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M13 3L5 14h6l-1 7 8-11h-6z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      ),
                      $h("span", { "style": "display: flex; flex-direction: column; gap: 4px;" },
                        $h("span", { "style": "display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 700; flex-wrap: wrap;" },
                          $T("Kopycat Pro · {0}", "Kopycat Pro · {0}", [$t($v.subName)]),
                          $h("span", { "class": `reg-pill ${$t($v.subPillCls)}` },
                            $t($v.subPill)
                          )
                        ),
                        $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                          $t($v.subPrice)
                        )
                      )
                    ),
                    ($v.manageOn) ? [
                      $h("a", { "class": "reg-btn", "href": $p($u($v.manageUrl)), "target": "_blank", "rel": "noopener", "style": "text-decoration: none;" },
                        $T("Gérer mon paiement", "Manage my payment"),
                        $h("svg", { "width": "15", "height": "15", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                          $h("path", { "d": "M7 17L17 7M9 7h8v8", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                        )
                      )
                    ] : null
                  ),
                  ($v.periodOn) ? [
                    $h("span", { "style": "display: flex; flex-direction: column; gap: 8px;" },
                      $h("span", { "style": "position: relative; height: 6px; border-radius: 3px; background: rgba(255,255,255,0.08); overflow: hidden;" },
                        $h("span", { "style": `position: absolute; left: 0; top: 0; bottom: 0; width: ${$t($v.periodPct)}; border-radius: 3px; background: ${$t($v.periodInk)};` })
                      ),
                      $h("span", { "style": "display: flex; justify-content: space-between; gap: 12px; font-size: 12px; color: var(--ink-faint);" },
                        $h("span", null,
                          $t($v.periodLeft)
                        ),
                        $h("span", { "style": "text-align: right;" },
                          $t($v.periodRight)
                        )
                      )
                    )
                  ] : null
                )
              ] : null,
              ($v.proNoSub) ? [
                $h("div", { "id": "reg-formule", "class": "reg-card", "style": `padding: 18px 20px; display: flex; align-items: center; gap: 14px; ${$t($v.glow?.formule)}` },
                  $h("span", { "style": "width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: var(--accent-soft); color: var(--accent);" },
                    $h("svg", { "width": "20", "height": "20", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                      $h("path", { "d": "M13 3L5 14h6l-1 7 8-11h-6z", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  ),
                  $h("span", { "style": "display: flex; flex-direction: column; gap: 4px;" },
                    $h("span", { "style": "display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 700;" },
                      $T("Kopycat Pro", "Kopycat Pro"),
                      $h("span", { "class": "reg-pill reg-green" },
                        $T("Actif", "Active")
                      )
                    ),
                    $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                      $T("Ton compte a accès à tout Kopycat.", "Your account has access to all of Kopycat.")
                    )
                  )
                )
              ] : null,
              $h("div", { "class": "reg-card", "style": "margin-top: 20px;" },
                $h("div", { "id": "reg-recus", "class": "reg-row", "style": ` ${$t($v.glow?.recus)}` },
                  $h("span", { "class": "reg-lab" },
                    $h("span", { "class": "reg-t" },
                      $T("Reçus", "Receipts")
                    ),
                    $h("span", { "class": "reg-h" },
                      $t($v.recusHelp)
                    )
                  ),
                  $h("span", { "style": "font-size: 13px; color: var(--ink-faint); white-space: nowrap;" },
                    $t($v.recusCount)
                  )
                ),
                ($l($v.pays)).map((y) => [
                  $h("div", { "class": "reg-pay" },
                    $h("span", { "style": "color: var(--ink-muted); font-variant-numeric: tabular-nums;" },
                      $t(y?.date)
                    ),
                    $h("span", null,
                      $t(y?.label)
                    ),
                    $h("span", { "style": "text-align: right; font-variant-numeric: tabular-nums;" },
                      $t(y?.amount)
                    ),
                    $h("span", { "style": `text-align: right; color: ${$t(y?.ink)}; font-size: 13px;` },
                      $t(y?.state)
                    )
                  )
                ])
              ),
              ($v.canCancel) ? [
                $h("div", { "style": "margin-top: 18px;" },
                  $h("button", { "class": "reg-btn reg-text", "type": "button", "onClick": $v.cancelOpen, "style": "padding: 0 4px;" },
                    $T("Résilier l’abonnement", "Cancel subscription")
                  )
                )
              ] : null,
              ($v.canResume) ? [
                $h("div", { "class": "reg-card", "style": "margin-top: 20px;" },
                  $h("div", { "class": "reg-row" },
                    $h("span", { "class": "reg-lab" },
                      $h("span", { "class": "reg-t" },
                        $T("Abonnement résilié", "Subscription canceled")
                      ),
                      $h("span", { "class": "reg-h" },
                        $T("Tu gardes tout Kopycat jusqu’au {0}, puis ton compte repasse en aperçu.", "You keep all of Kopycat until {0}, then your account goes back to preview.", [$t($v.endTxt)])
                      )
                    ),
                    $h("button", { "class": "reg-btn reg-blue-btn", "type": "button", "disabled": $v.subBusy, "onClick": $v.resume },
                      $t($v.resumeLabel)
                    )
                  )
                )
              ] : null,
              ($v.confirmOn) ? [
                $h("div", { "class": "reg-confirm", "onClick": $v.confirmBg },
                  $h("div", { "role": "alertdialog", "aria-labelledby": "reg-res-t", "class": "reg-confirm-box" },
                    $h("span", { "style": "display: flex; flex-direction: column; gap: 6px;" },
                      $h("span", { "id": "reg-res-t", "style": "font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -0.02em;" },
                        $T("Résilier Kopycat Pro ?", "Cancel Kopycat Pro?")
                      ),
                      $h("span", { "style": "font-size: 14px; color: var(--ink-muted);" },
                        $T("Rien n’est coupé tout de suite.", "You won’t lose access right away.")
                      )
                    ),
                    $h("span", { "style": "display: flex; flex-direction: column;" },
                      $h("span", { "class": "reg-step" },
                        $h("span", { "class": "reg-dot", "style": "background: var(--accent);" }),
                        $h("span", null,
                          $h("b", null,
                            $T("Jusqu’au {0}", "Until {0}", [$t($v.endTxt)])
                          ),
                          $h("i", null,
                            $T("Tu gardes tout Kopycat, déjà payé.", "You keep all of Kopycat. It’s already paid for.")
                          )
                        )
                      ),
                      $h("span", { "class": "reg-step" },
                        $h("span", { "class": "reg-dot" }),
                        $h("span", null,
                          $h("b", null,
                            $T("Ensuite", "After that")
                          ),
                          $h("i", null,
                            $T("Ton compte repasse en aperçu : le top 3 des apps.", "Your account goes back to preview: the top 3 apps.")
                          )
                        )
                      ),
                      $h("span", { "class": "reg-step reg-step-last" },
                        $h("span", { "class": "reg-dot" }),
                        $h("span", null,
                          $h("b", null,
                            $T("Tes dossiers et tes suivis restent gardés", "Your folders and follows stay saved")
                          ),
                          $h("i", null,
                            $T("Ils reviennent tels quels si tu reprends Pro.", "They come back as they were if you go Pro again.")
                          )
                        )
                      )
                    ),
                    $h("span", { "style": "display: flex; flex-direction: column; gap: 10px;" },
                      $h("span", { "style": "font-size: 13px; color: var(--ink-muted);" },
                        $T("Pourquoi tu pars ?", "Why are you leaving?"), " ",
                        $h("span", { "style": "color: var(--ink-faint);" },
                          $T("(facultatif)", "(optional)")
                        )
                      ),
                      $h("span", { "style": "display: flex; flex-wrap: wrap; gap: 8px;" },
                        ($l($v.reasons)).map((r) => [
                          $h("button", { "class": "reg-chip", "type": "button", "aria-pressed": r?.on, "onClick": r?.pick },
                            $t(r?.label)
                          )
                        ])
                      )
                    ),
                    ($v.subErr) ? [
                      $h("span", { "role": "alert", "style": "font-size: 13px; color: #FF8A8A;" },
                        $t($v.subErr)
                      )
                    ] : null,
                    $h("span", { "style": "display: flex; justify-content: flex-end; gap: 10px;" },
                      $h("button", { "class": "reg-btn reg-redline", "type": "button", "disabled": $v.subBusy, "onClick": $v.confirmCancel },
                        $t($v.cancelLabel)
                      ),
                      $h("button", { "class": "reg-btn reg-blue-btn", "type": "button", "onClick": $v.confirmClose },
                        $T("Garder Pro", "Keep Pro")
                      )
                    )
                  )
                )
              ] : null
            ] : null,
            ($v.toastOn) ? [
              $h("div", { "class": "reg-toast", "role": "status" },
                $h("span", { "style": "color: #5CD394; display: flex;" },
                  $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "aria-hidden": "true", "style": "flex-shrink: 0;" },
                    $h("path", { "d": "M5 12.5l4.5 4.5L19 7.5", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })
                  )
                ),
                $t($v.toastText),
                ($v.toastUndo) ? [
                  $h("button", { "type": "button", "onClick": $v.undo },
                    $T("Annuler", "Cancel")
                  )
                ] : null
              )
            ] : null
          )
        )
      )
    ];
  }
}
