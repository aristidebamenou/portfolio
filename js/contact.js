/* Coordonnées du visiteur, communes aux deux ateliers et à « Ma semaine de repas » (texte d'accord propre : data-accord sur <html>). Seulement si data-api est rempli.
   Une fenêtre demande l'e-mail (téléphone facultatif) et l'accord, une fois par onglet ; le jeton reste en mémoire.
   Si le serveur ne répond pas, need() rend null : l'action continue sans enregistrer le contact. */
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
    if (!res.ok) { const e = new Error(data.erreur || 'erreur'); e.status = res.status; throw e; }
    return data;
  }
  const dlg = document.createElement('dialog');
  dlg.className = 'at-dialog';
  dlg.setAttribute('aria-labelledby', 'coord-titre');
  dlg.innerHTML = `<form method="dialog" novalidate>
<h2 id="coord-titre">${t('Vos coordonnées')}</h2>
<p class="at-help" data-why></p>
<label>${t('Votre e-mail')} <input type="email" name="email" maxlength="120" autocomplete="email" required></label>
<label><span>${t('Votre téléphone')} <span class="at-opt">${t('(facultatif)')}</span></span> <input type="tel" name="telephone" maxlength="20" autocomplete="tel"></label>
<label class="at-hp" aria-hidden="true">Site web <input name="site_web" tabindex="-1" autocomplete="off"></label>
<label class="at-check"><input type="checkbox" name="consentement" required> ${document.documentElement.dataset.accord || t("J'accepte qu'Aristide B. me recontacte au sujet de mon projet.")}</label>
<p class="at-help">${t("Gardées 12 mois, puis effacées. Un e-mail suffit pour les faire effacer avant. Elles ne sont jamais transmises à l'IA.")} <a href="${CONF}" target="_blank" rel="noopener">${t('Vos données')}</a></p>
<p class="at-status" role="status"></p>
<div class="at-row"><button class="btn" value="ok">${t('Continuer')}</button><button class="btn-ghost" value="non" formnovalidate>${t('Annuler')}</button></div>
</form>`;
  document.body.append(dlg);
  const F = dlg.querySelector('form'), E = F.elements, st = dlg.querySelector('.at-status');
  let pending = null;
  const say = (m) => { st.textContent = m; st.dataset.tone = m ? 'err' : ''; };
  F.addEventListener('submit', async (e) => {
    if (!pending) return;
    if (e.submitter && e.submitter.value === 'non') { const p = pending; pending = null; p.reject(Object.assign(new Error('annulé'), { local: true })); return; }
    e.preventDefault();
    if (!E.email.value || !E.email.checkValidity()) { E.email.focus(); return say(t('Indiquez un e-mail valide.')); }
    if (!E.consentement.checked) { E.consentement.focus(); return say(t('Cochez la case pour que je puisse vous recontacter.')); }
    const btn = e.submitter; if (btn) btn.disabled = true; say('');
    try {
      const d = await call('/contact', { email: E.email.value.trim(), telephone: E.telephone.value.trim(), consentement: true, site_web: E.site_web.value });
      jeton = d.jeton; dlg.close(); const p = pending; pending = null; p.resolve(jeton);
    } catch (err) {
      // Serveur injoignable : on n'empêche pas le visiteur d'avancer (pas de jeton)
      if (!err.status || err.status >= 500) { dlg.close(); const p = pending; pending = null; return p.resolve(null); }
      say(t(err.status === 400 ? 'Vérifiez votre e-mail et votre téléphone.' : err.status === 429 ? 'Trop d\'essais depuis cette connexion aujourd\'hui.' : 'Le serveur ne répond pas. Réessayez dans un instant.'));
    } finally { if (btn) btn.disabled = false; }
  });
  dlg.addEventListener('cancel', () => { if (pending) { const p = pending; pending = null; p.reject(Object.assign(new Error('annulé'), { local: true })); } });
  function need(why) {
    if (jeton) return Promise.resolve(jeton);
    return new Promise((resolve, reject) => {
      pending = { resolve, reject };
      dlg.querySelector('[data-why]').textContent = why; say('');
      dlg.showModal(); E.email.focus();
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
