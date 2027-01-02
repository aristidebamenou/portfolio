/* Coordonnées du visiteur, communes aux deux ateliers et à « Ma semaine de repas » (texte d'accord propre : data-accord sur <html>). Seulement si data-api est rempli.
   Une fenêtre demande l'e-mail (téléphone facultatif), une fois par onglet ; le jeton reste en mémoire.
   L'accord de recontact dépend de ce qu'on fait, second argument de need() : « facultatif » pour télécharger (case à cocher si l'on veut),
   « sans » pour m'écrire (la demande suffit, rien à cocher), « obligatoire » par défaut (donner son avis sur l'outil repas, pour que je puisse y répondre).
   Troisième argument, facultatif : { titre, champs, bouton } pour poser une question de plus dans la même fenêtre (le design sur mesure, « Prévenez-moi »). Elle s'ouvre alors même si l'e-mail est déjà donné.
   « lire » en plus : la fenêtre est à lire d'abord, le clavier du téléphone ne s'ouvre pas tout seul. « garde » : ce qui est dit de la durée, à la place de la phrase habituelle.
   Si le serveur ne répond pas, a déjà trop servi à cette connexion, ou si la vérification anti-robots échoue, need() rend null : l'action continue sans enregistrer le contact. */
window.atelierContact = (() => {
  'use strict';
  const API = (document.documentElement.dataset.api || '').replace(/\/$/, '');
  if (!API) return null;
  const L = window.ATELIER_EN || {};
  const t = (s) => L[s] ?? s;
  const CONF = new URL(t('../confidentialite/'), document.currentScript.src).href;
  let jeton = null;
  async function call(path, body) {
    const res = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.erreur || 'erreur'); e.status = res.status; e.cle = data.cle; throw e; }
    return data;
  }
  const dlg = document.createElement('dialog');
  dlg.className = 'at-dialog';
  dlg.setAttribute('aria-labelledby', 'coord-titre');
  dlg.innerHTML = `<form method="dialog" novalidate>
<h2 id="coord-titre">${t('Vos coordonnées')}</h2>
<p class="at-help" data-why></p>
<label>${t('Votre e-mail')} <input type="email" name="email" maxlength="120" autocomplete="email" required></label>
<label data-tel><span>${t('Votre téléphone')} <span class="at-opt">${t('(facultatif)')}</span></span> <input type="tel" name="telephone" maxlength="20" autocomplete="tel"></label>
<label class="at-hp" aria-hidden="true">Site web <input name="site_web" tabindex="-1" autocomplete="off"></label>
<label class="at-check"><input type="checkbox" name="consentement"> <span data-accord></span></label>
<p class="at-help"><span data-garde></span> <a href="${CONF}" target="_blank" rel="noopener">${t('Vos données')}</a></p>
<div data-robot></div>
<p class="at-status" role="status"></p>
<div class="at-row"><button class="btn" value="ok">${t('Continuer')}</button><button class="btn-ghost" value="non" formnovalidate>${t('Annuler')}</button></div>
</form>`;
  document.body.append(dlg);
  const F = dlg.querySelector('form'), E = F.elements, st = dlg.querySelector('.at-status');
  const [TEL, CASE, ACCORD, GARDE] = ['[data-tel]', '.at-check', '[data-accord]', '[data-garde]'].map((s) => dlg.querySelector(s));
  const TITRE = dlg.querySelector('h2'), OUI = dlg.querySelector('[value=ok]'), MAIL = E.email.closest('label');
  let pending = null, accord, champs = null, apres = null;
  const montrer = (el, oui) => { el.style.display = oui ? '' : 'none'; };
  // Le téléphone ne sert qu'à recontacter : sans la case cochée, il n'est pas demandé
  const placer = () => {
    const libre = accord === 'facultatif' && !E.consentement.checked;
    montrer(TEL, !libre);
    GARDE.textContent = libre ? t("Sans cette case, je ne vous écris pas le premier et votre e-mail est effacé après 30 jours. Il n'est jamais transmis à l'IA.")
      : t("Gardées 12 mois, puis effacées. Un e-mail suffit pour les faire effacer avant. Elles ne sont jamais transmises à l'IA.");
  };
  function regler(a) {
    accord = a;
    montrer(CASE, a !== 'sans');
    E.consentement.checked = false; E.consentement.required = a === 'obligatoire';
    ACCORD.textContent = a === 'facultatif' ? t("Je veux bien qu'Aristide B. me recontacte au sujet de mon projet (facultatif).")
      : document.documentElement.dataset.accord || t("J'accepte qu'Aristide B. me recontacte au sujet de mon projet.");
    // Il apparaît sous la case, pour ne pas la déplacer sous le doigt
    (a === 'facultatif' ? CASE : E.email.closest('label')).after(TEL);
    placer();
  }
  E.consentement.addEventListener('change', placer);
  const say = (m) => { st.style.color = ''; st.textContent = m; st.dataset.tone = m ? 'err' : ''; };
  const EN = document.documentElement.lang === 'en';
  // La vérification anti-robots (Turnstile, de Cloudflare) n'est chargée que si le serveur la demande, donc jamais avant l'envoi de l'e-mail.
  // Presque toujours invisible ; une case à cocher apparaît en cas de doute. Rend la réponse à renvoyer au serveur
  let charge = null;
  const robot = (cle) => new Promise((ok, non) => {
    const boite = dlg.querySelector('[data-robot]');
    let w, attend = false;
    const finir = (suite, x) => { clearTimeout(delai); if (w !== undefined) window.turnstile.remove(w); w = undefined; suite(x); };
    const rate = () => finir(non, new Error('robot'));
    const delai = setTimeout(rate, 15000);
    st.dataset.tone = ''; st.style.color = 'inherit'; st.textContent = EN ? 'Quick check that you are not a robot…' : 'Une vérification rapide contre les robots…';
    charge ||= new Promise((la, pas) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = la; s.onerror = () => { charge = null; s.remove(); pas(); };
      document.head.append(s);
    });
    charge.then(() => {
      w = window.turnstile.render(boite, {
        sitekey: cle, action: 'contact', appearance: 'interaction-only', size: boite.clientWidth < 300 ? 'compact' : 'flexible', theme: 'light', language: EN ? 'en' : 'fr',
        callback: (x) => finir(ok, x),
        'before-interactive-callback': () => { attend = true; clearTimeout(delai); st.textContent = EN ? 'One check left, just above.' : 'Il reste une vérification à faire, juste au-dessus.'; },
        'error-callback': () => { if (attend) rate(); return true; },
        'timeout-callback': rate, 'unsupported-callback': rate
      });
    }).catch(rate);
  });
  F.addEventListener('submit', async (e) => {
    if (!pending) return;
    if (e.submitter && e.submitter.value === 'non') { const p = pending; pending = null; p.reject(Object.assign(new Error('annulé'), { local: true })); return; }
    e.preventDefault();
    if (jeton) { dlg.close(); const p = pending; pending = null; return p.resolve(jeton); }
    if (!E.email.value || !E.email.checkValidity()) { E.email.focus(); return say(t('Indiquez un e-mail valide.')); }
    if (accord === 'obligatoire' && !E.consentement.checked) { E.consentement.focus(); return say(t('Cochez la case pour que je puisse vous recontacter.')); }
    const btn = e.submitter; if (btn) btn.disabled = true; say('');
    const p = pending, fini = (x) => { dlg.close(); pending = null; p.resolve(x); };
    try {
      const corps = { email: E.email.value.trim(), telephone: TEL.style.display ? '' : E.telephone.value.trim(), consentement: accord === 'sans' ? null : E.consentement.checked, site_web: E.site_web.value };
      const d = await call('/contact', corps).catch(async (err) => {
        if (err.status !== 403 || !err.cle) throw err;
        const reponse = await robot(err.cle);
        // Annulé pendant la vérification : rien ne part
        if (pending !== p) throw err;
        return call('/contact', { ...corps, robot: reponse });
      });
      jeton = d.jeton; if (pending === p) fini(jeton);
    } catch (err) {
      if (pending !== p) return;
      // Serveur injoignable, limite atteinte ou vérification impossible : on n'empêche pas le visiteur d'avancer (pas de jeton)
      if (err.status !== 400) return fini(null);
      say(t('Vérifiez votre e-mail et votre téléphone.'));
    } finally { if (btn) btn.disabled = false; }
  });
  dlg.addEventListener('cancel', () => { if (pending) { const p = pending; pending = null; p.reject(Object.assign(new Error('annulé'), { local: true })); } });
  function need(why, a = 'obligatoire', plus = {}) {
    if (jeton && !plus.champs) return Promise.resolve(jeton);
    return new Promise((resolve, reject) => {
      pending = { resolve, reject };
      dlg.querySelector('[data-why]').textContent = why; montrer(dlg.querySelector('[data-why]'), !!why); regler(a); say(''); if (plus.garde) GARDE.textContent = plus.garde;
      champs?.remove(); champs = plus.champs || null;
      if (champs) MAIL.before(champs);
      // Une question facultative, sous la case de recontact
      apres?.remove(); apres = plus.apres || null; if (apres) CASE.after(apres);
      TITRE.textContent = plus.titre || t('Vos coordonnées'); OUI.textContent = plus.bouton || t('Continuer');
      // L'e-mail déjà donné dans cette page n'est pas redemandé
      montrer(MAIL, !jeton); if (champs && !plus.garder) { montrer(TEL, false); montrer(CASE, false); }
      dlg.showModal(); TITRE.tabIndex = -1; (plus.lire ? TITRE : champs?.querySelector('textarea,input') || (jeton ? OUI : E.email)).focus();
    });
  }
  /* Les fichiers téléchargés partent aussi par e-mail au visiteur. À appeler quand /demande a répondu « mail ». Rend vrai si l'e-mail est parti */
  async function fichiers(infos, liste) {
    const f = new FormData();
    f.append('infos', JSON.stringify({ ...infos, jeton }));
    for (const b of liste) f.append('fichier', b, 'fichier');
    try {
      const res = await fetch(API + '/fichiers', { method: 'POST', body: f });
      return res.ok && (await res.json()).envoye === true;
    } catch { return false; }
  }
  return { call, need, fichiers, get jeton() { return jeton; } };
})();
