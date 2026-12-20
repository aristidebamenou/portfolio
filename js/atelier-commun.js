/* Commun aux deux ateliers : ambiances filtrables, écriture sur la maquette, fondu de l'aperçu, petite maquette sur téléphone.
   Inspirations : Airbnb (filtrer sans quitter la grille), Notion (modifier sur place), Framer (chaque geste répond).
   Tout se coupe avec prefers-reduced-motion. Sans JS, la grille reste une liste de choix et les champs restent dans le formulaire. */
window.atelierUI = (() => {
  'use strict';
  const L = window.ATELIER_EN || {};
  const t = (s, ...a) => (L[s] ?? s).replace(/\{(\d)\}/g, (_, i) => a[i]);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  // Petite pulsation (scale 1, 1,08, 1) qui confirme un choix
  const pop = (el) => { if (!el || still.matches) return; el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); };

  // Fondu entre l'ancienne et la nouvelle image quand l'ambiance, les polices ou le type changent
  function fondu(cv, scene, ready) {
    let lastFade = 0;
    return () => {
      if (still.matches || !ready() || performance.now() - lastFade < 260 || cv.hidden) return;
      lastFade = performance.now();
      const g = document.createElement('canvas'); g.width = cv.width; g.height = cv.height; g.className = 'at-ghost';
      g.getContext('2d').drawImage(cv, 0, 0); g.setAttribute('aria-hidden', 'true');
      scene.append(g);
      requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('is-gone')));
      setTimeout(() => g.remove(), 320);
    };
  }

  // Ambiances : un choix règle les trois couleurs et le duo ; un réglage à la main les rend « personnalisées »
  function ambiances(form, onChoose) {
    const grid = $('grille'); const filtres = $('filtres'); const perso = $('perso');
    if (!grid || !filtres) return { unpick() {} };
    const E = form.elements;
    const cards = [...grid.querySelectorAll('.at-amb')];
    cards.forEach((c, i) => { c.style.viewTransitionName = 'amb-' + i; c.style.viewTransitionClass = 'amb'; });
    function choose(input) {
      const d = input.dataset;
      ['fond', 'texte', 'accent'].forEach((k) => { E[k].value = d[k]; });
      E.duo.value = d.duo; perso.hidden = true;
      pop(input.closest('.at-amb'));
      onChoose();
    }
    function unpick() { const on = form.querySelector('input[name=ambiance]:checked'); if (on) on.checked = false; perso.hidden = false; }
    form.addEventListener('input', (e) => {
      const n = e.target.name;
      if (n === 'ambiance') choose(e.target);
      if (n === 'fond' || n === 'texte' || n === 'accent' || n === 'duo') unpick();
    });
    form.addEventListener('change', (e) => { if (e.target.type === 'color') pop(e.target.closest('label')); });
    // Filtres : on affine sans quitter la grille ; la pastille d'encre glisse, les cartes s'écartent (View Transitions si le navigateur les connaît)
    function slide(group) {
      const on = group.querySelector('[aria-pressed=true]'); const th = group.querySelector('.at-thumb');
      th.style.setProperty('--x', on.offsetLeft + 'px'); th.style.setProperty('--y', on.offsetTop + 'px');
      th.style.setProperty('--w', on.offsetWidth + 'px'); th.style.setProperty('--h', on.offsetHeight + 'px');
    }
    function count() {
      const n = cards.filter((c) => c.offsetParent !== null).length; const nb = $('nb');
      if (nb.textContent !== String(n)) { nb.textContent = n; if (!still.matches) { nb.classList.remove('is-tick'); void nb.offsetWidth; nb.classList.add('is-tick'); } }
      $('nb-mot').textContent = n > 1 ? t('ambiances') : t('ambiance');
      $('vide').hidden = n > 0;
    }
    function filter(group, v) {
      const apply = () => {
        group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
        if (v) grid.dataset[group.dataset.filtre] = v; else delete grid.dataset[group.dataset.filtre];
        slide(group); count();
      };
      if (!document.startViewTransition || still.matches) return apply();
      document.documentElement.classList.add('is-filtering');
      document.startViewTransition(apply).finished.finally(() => document.documentElement.classList.remove('is-filtering'));
    }
    const groups = filtres.querySelectorAll('[data-filtre]');
    groups.forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b && b.getAttribute('aria-pressed') !== 'true') { filter(g, b.dataset.v); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    }));
    $('vide-ok').addEventListener('click', () => filter(filtres.querySelector('[data-filtre=ton]'), ''));
    filtres.hidden = false; count();
    requestAnimationFrame(() => groups.forEach((g) => { slide(g); requestAnimationFrame(() => g.classList.add('is-sliding')); }));
    addEventListener('resize', () => groups.forEach(slide));
    return { unpick };
  }

  /* Écrire sur la maquette : une zone (bouton) par texte dessiné ; au clic, un champ s'ouvre à sa place, à la taille de la maquette
     (16 px au moins). Entrée valide, Échap annule. Le champ du formulaire suit, donc tout le reste (aperçu, PNG, envoi) aussi.
     o : { cv, scene, box, form, zones() : [{ k, x, y, w, h, size, lh, maxW, f, lines }], label(k), shown(k), colors() : { fond, texte } } */
  function ecrire(o) {
    const E = o.form.elements; let editing = null; let invited = false;
    const sx = () => o.cv.width; const sy = () => o.cv.height;
    function place(ready) {
      o.box.hidden = !ready || !!editing;
      if (o.box.hidden) return;
      const zs = o.zones();
      const keys = zs.map((z) => z.k).join();
      if (o.box.dataset.keys !== keys) { o.box.innerHTML = zs.map((z) => `<button type="button" class="at-zone" data-k="${z.k}"></button>`).join(''); o.box.dataset.keys = keys; }
      [...o.box.children].forEach((b, i) => {
        const z = zs[i]; const pad = 8;
        Object.assign(b.style, { left: (z.x - pad) / sx() * 100 + '%', top: (z.y - pad / 2) / sy() * 100 + '%', width: (z.w + pad * 2) / sx() * 100 + '%', height: (z.h + pad) / sy() * 100 + '%' });
        b.style.setProperty('--i', i);
        b.setAttribute('aria-label', t('Modifier : {0}', o.label(z.k)));
      });
    }
    function open(k, btn) {
      const z = o.zones().find((x) => x.k === k); if (!z) return;
      const field = E[k]; const before = field.value; const c = o.colors();
      const sc = o.cv.clientWidth / sx();
      const el = document.createElement(field.tagName === 'SELECT' ? 'select' : z.lines > 1 ? 'textarea' : 'input');
      el.className = 'at-edit';
      if (el.tagName === 'SELECT') [...field.options].forEach((op) => el.add(new Option(op.text, op.value, false, op.selected)));
      else { el.value = o.shown(k); el.maxLength = field.maxLength; if (el.tagName === 'TEXTAREA') el.rows = 1; }
      el.setAttribute('aria-label', btn.getAttribute('aria-label'));
      const fs = Math.max(16, Math.round(z.size * sc));
      const w = Math.min(o.cv.clientWidth, Math.max(240, ((z.maxW || z.w) + 16) * sc));
      const left = Math.max(0, Math.min(o.cv.clientWidth - w, (z.x - 8) * sc));
      Object.assign(el.style, { left: left + 'px', top: Math.max(0, (z.y - 4) * sc) + 'px', width: w + 'px', font: z.f.replace(/\d+(\.\d+)?px/, fs + 'px'), lineHeight: Math.round(Math.max(z.lh * sc, fs * 1.3)) + 'px', background: c.fond, color: c.texte, letterSpacing: 'normal' });
      o.scene.append(el);
      editing = el; o.box.hidden = true;
      const grow = () => { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } };
      grow(); el.focus(); if (el.select) el.select();
      const sync = () => { field.value = el.value; field.dispatchEvent(new Event('input', { bubbles: true })); grow(); };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', sync);
      let done = false;
      const close = (keep) => {
        if (done) return; done = true;
        if (!keep) { field.value = before; field.dispatchEvent(new Event('input', { bubbles: true })); }
        el.remove(); editing = null; o.repaint();
        const nb = o.box.querySelector(`[data-k="${k}"]`);
        if (nb) { nb.focus({ preventScroll: true }); if (keep) { nb.classList.remove('is-saved'); void nb.offsetWidth; nb.classList.add('is-saved'); } }
      };
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); close(false); }
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); close(true); }
      });
      el.addEventListener('blur', () => close(true));
    }
    o.box.addEventListener('click', (e) => { const b = e.target.closest('.at-zone'); if (b) open(b.dataset.k, b); });
    // Une seule fois, après la première construction : les zones s'allument l'une après l'autre pour montrer qu'on peut écrire dessus
    function invite() {
      if (invited || still.matches) return; invited = true;
      o.box.classList.add('is-invite'); setTimeout(() => o.box.classList.remove('is-invite'), 1600);
    }
    const wide = matchMedia('(min-width: 1024px)');
    if ($('liste')) $('liste').open = !wide.matches;
    if ($('ecrire')) $('ecrire').hidden = false;
    return { place, invite, editing: () => !!editing };
  }

  // Petite maquette sur téléphone et tablette, tant que le formulaire est à l'écran et la grande maquette non
  function mini(form, cv) {
    const a = $('mini'); if (!a) return () => {};
    const m = a.querySelector('canvas').getContext('2d');
    if ('IntersectionObserver' in window) {
      let formIn = false, prevIn = false;
      const upd = () => a.classList.toggle('is-away', !formIn || prevIn);
      a.classList.add('is-away'); a.hidden = false;
      new IntersectionObserver((es) => { formIn = es[0].isIntersecting; upd(); }).observe(form);
      new IntersectionObserver((es) => { prevIn = es[0].intersectionRatio > .25; upd(); }, { threshold: [0, .25, .5] }).observe(cv);
    }
    return (source) => { m.clearRect(0, 0, 320, 200); m.drawImage(source || cv, 0, 0, 320, 200); };
  }

  return { t, still, pop, fondu, ambiances, ecrire, mini };
})();
