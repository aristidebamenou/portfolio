/* Atelier : maquette dessinée en direct, PNG, textes de l'IA. Sans JS, un lien pour m'écrire.
   La photo reste dans le navigateur. Aucun cookie ni stockage. */
(() => {
  'use strict';
  const C = window.atelierContact;
  // Version anglaise : window.ATELIER_EN (js/atelier-en.js) traduit les textes, clés = phrases françaises
  const L = window.ATELIER_EN || {};
  const t = (s, ...a) => (L[s] ?? s).replace(/\{(\d)\}/g, (_, i) => a[i]);
  const LANG = document.documentElement.lang;
  const GATE = document.documentElement.dataset.png === 'email';
  const form = document.getElementById('atelier');
  const cv = document.getElementById('maquette');
  if (!form || !cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  if (!ctx.roundRect) ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const $ = (id) => document.getElementById(id);
  const E = form.elements;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const DUOS = {
    chaleureux: { t: ['Young Serif', 400], b: ['Work Sans', 600] },
    net: { t: ['Manrope', 700], b: ['Inter', 600] },
    elegant: { t: ['DM Serif Display', 400], b: ['DM Sans', 600] }
  };
  const FIELDS = ['nom', 'metier', 'ville', 'accroche', 'p1', 'p2', 'p3', 'tel_site', 'adresse', 'horaires'];
  const TYPES = L.TYPES || {
    services: { s: 'Prestations', i: 'Prestation', b: 'Demander un devis', ex: ['Menuiserie Morel', 'Menuisier', 'Lyon', 'Des meubles et agencements faits pour durer, dessinés avec vous.', 'Cuisines', 'Placards', 'Escaliers', '04 00 00 00 00', '12 rue des Artisans, Lyon', 'Du lundi au vendredi, 8 h à 18 h'] },
    rdv: { s: 'Séances', i: 'Séance', b: 'Prendre rendez-vous', ex: ['Cabinet Lina Diallo', 'Sophrologue', 'Nantes', 'Retrouver le calme et le sommeil, à votre rythme.', 'Gestion du stress', 'Sommeil', 'Examens', '02 00 00 00 00', '8 quai de la Fosse, Nantes', 'Du mardi au samedi, sur rendez-vous'] },
    commerce: { s: 'À la carte', i: 'Spécialité', b: 'Réserver', ex: ['Le Petit Comptoir', 'Restaurant', 'Bordeaux', 'Une cuisine de saison, faite maison, à deux pas du marché.', 'Plat du jour', 'Planches à partager', 'Desserts maison', '05 00 00 00 00', '3 place du Marché, Bordeaux', 'Du mardi au samedi, 12 h à 22 h'] },
    asso: { s: 'Nos actions', i: 'Action', b: 'Nous rejoindre', h: 'Permanences', ex: ['Les Jardins Partagés', 'Association', 'Lille', 'Cultiver ensemble un quartier plus vert et plus solidaire.', 'Ateliers jardinage', 'Repas partagés', 'Sorties nature', '03 00 00 00 00', 'Maison des associations, Lille', 'Le mercredi, 14 h à 18 h'] },
    travail: { s: 'Réalisations', i: 'Projet', b: 'Écrire', a: 'Secteur', h: 'Disponibilités', ex: ['Studio Nour', 'Photographe', 'Marseille', 'Des portraits naturels, pour vos projets et vos grands moments.', 'Portraits', 'Mariages', 'Entreprises', '06 00 00 00 00', 'Marseille et alentours', 'En semaine et le week-end'] }
  };
  const T = () => TYPES[E.type.value] || TYPES.services;
  const state = { zones: [], photo: null, photoColors: [], phrases: [], token: null, stage: 99, colorsTouched: false, suggestion: null, boutonTouched: false };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const mix = (h, to, t) => hex(rgb(h).map((v, i) => v + (rgb(to)[i] - v) * t));
  const fr = (n) => n.toFixed(1).replace('.', t(','));
  function reach(color, against, min) {
    const to = lum(against) > .18 ? '#000000' : '#FFFFFF';
    for (let t = 0; t <= 1.001; t += .05) { const c = mix(color, to, t); if (ratio(c, against) >= min) return c; }
    return to;
  }
  function palette() {
    const fond = E.fond.value.toUpperCase(), texte = E.texte.value.toUpperCase(), accent = E.accent.value.toUpperCase();
    const dark = lum(fond) < .18;
    const surface = mix(fond, '#FFFFFF', dark ? .06 : .55);
    const ligne = mix(fond, texte, .14);
    let secondaire = mix(texte, fond, .3);
    if (ratio(secondaire, fond) < 4.5) secondaire = ratio(texte, fond) >= 4.5 ? reach(secondaire, fond, 4.5) : texte;
    const surAccent = [fond, texte, '#FFFFFF', '#111111'].sort((a, b) => ratio(b, accent) - ratio(a, accent))[0];
    const lien = ratio(accent, fond) >= 4.5 ? accent : reach(accent, fond, 4.5);
    return { fond, surface, texte, secondaire, ligne, accent, surAccent, lien };
  }
  function checkContrast() {
    const c = palette(); const box = $('contraste'); const msgs = [];
    const tx = ratio(c.texte, c.fond), a = ratio(c.surAccent, c.accent);
    if (tx < 4.5) msgs.push(['texte', t('<b>Peu lisible :</b> le texte et le fond sont trop proches ({0}:1, il faut 4,5:1).', fr(tx))]);
    if (a < 4.5) msgs.push(['accent', t('<b>Boutons peu lisibles :</b> aucune couleur de texte ne ressort assez sur cet accent ({0}:1).', fr(a))]);
    box.hidden = !msgs.length; delete box.dataset.tone;
    box.innerHTML = msgs.map(([k, m]) => `<p>${m} <button type="button" data-fix="${k}">${t('Corriger')}</button></p>`).join('');
  }
  $('contraste').addEventListener('click', (e) => {
    const k = e.target.dataset.fix; if (!k) return;
    if (k === 'texte') E.texte.value = reach(E.texte.value.toUpperCase(), E.fond.value.toUpperCase(), 4.5).toLowerCase();
    if (k === 'accent') { const acc = E.accent.value.toUpperCase(); E.accent.value = reach(acc, lum(acc) > .18 ? '#111111' : '#FFFFFF', 4.5).toLowerCase(); }
    checkContrast(); redraw(); unpick();
    const box = $('contraste');
    if (box.hidden) { box.hidden = false; box.dataset.tone = 'ok'; box.innerHTML = `<p>${t('<b>Corrigé ✓</b> le texte se lit bien.')}</p>`; setTimeout(() => { if (box.dataset.tone === 'ok') { box.hidden = true; delete box.dataset.tone; } }, 1600); }
  });
  function setColors(c) {
    ['fond', 'texte', 'accent'].forEach((k) => { if (/^#[0-9A-F]{6}$/i.test(c[k] || '')) E[k].value = c[k].toLowerCase(); });
    checkContrast();
  }
  const own = (f) => (E[f].value || '').trim();
  function fallback(f, i) {
    const y = T();
    if (!(own('nom') || own('metier'))) return y.ex[i];
    const neutral = { accroche: t("Votre phrase d'accroche, en une ligne."), p1: y.i + ' 1', p2: y.i + ' 2', p3: y.i + ' 3',
      tel_site: '00 00 00 00 00', adresse: own('ville') || t('Votre {0}', (y.a || t('adresse')).toLowerCase()), horaires: t('Vos {0}', (y.h || t('horaires')).toLowerCase()), metier: '', ville: '' };
    return f in neutral ? neutral[f] : y.ex[i];
  }
  const relabel = (el, txt) => { el.labels[0].firstChild.nodeValue = txt + ' '; };
  function setType() {
    const y = T();
    ['p1', 'p2', 'p3'].forEach((f, i) => relabel(E[f], `${y.i} ${i + 1}`));
    relabel(E.adresse, y.a || t('Adresse')); relabel(E.horaires, y.h || t('Horaires'));
    if (!state.boutonTouched) E.bouton.value = y.b;
    placeholders();
  }
  function values() {
    const v = { duo: E.duo.value || 'chaleureux', type: E.type.value || 'services', bouton: E.bouton.value };
    FIELDS.forEach((f, i) => { v[f] = own(f) || fallback(f, i); });
    return v;
  }
  function placeholders() { FIELDS.forEach((f, i) => { E[f].placeholder = fallback(f, i) || T().ex[i]; }); }
  const font = (fam, w, s) => `${w} ${s}px "${fam}", system-ui, sans-serif`;
  function box(x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }
  function lines(t, maxW, max) {
    const words = String(t).split(/\s+/); const out = []; let cur = '';
    for (const w of words) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width <= maxW || !cur) cur = n; else { out.push(cur); cur = w; } }
    if (cur) out.push(cur);
    if (out.length > max) { out.length = max; let l = out[max - 1]; while (l && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1); out[max - 1] = l.trimEnd() + '…'; }
    return out;
  }
  let last = null;
  // Zones de la maquette où le visiteur écrit directement (Notion : on modifie sur place)
  const zone = (k, extra) => { if (last) state.zones.push({ k, ...last, ...extra }); };
  function text(t, x, y, f, color, maxW, max = 1, lh = 0) {
    ctx.font = f; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
    const ls = maxW ? lines(t, maxW, max) : [t];
    ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    const size = +(/(\d+)px/.exec(f) || [0, 16])[1];
    last = { x, y: y - size * .9, w: Math.max(...ls.map((l) => ctx.measureText(l).width)), h: (ls.length - 1) * lh + size * 1.2, size, lh: lh || size * 1.3, maxW: maxW || 0, f };
    return y + (ls.length - 1) * lh;
  }
  function pill(label, x, y, h, d, c, size, w) {
    ctx.font = font(d.b[0], d.b[1], size);
    const tw = ctx.measureText(label).width; const bw = w || tw + h;
    box(x, y, bw, h, h / 2, c.accent);
    ctx.fillStyle = c.surAccent; ctx.textBaseline = 'middle'; ctx.fillText(label, x + (bw - tw) / 2, y + h / 2 + 1); ctx.textBaseline = 'alphabetic';
    return y + h;
  }
  function picture(x, y, w, h, r, d, c, initial, size) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
    if (state.photo) {
      const p = state.photo; const s = Math.max(w / p.width, h / p.height);
      ctx.drawImage(p, x + (w - p.width * s) / 2, y + (h - p.height * s) / 2, p.width * s, p.height * s);
    } else {
      ctx.fillStyle = c.surface; ctx.fillRect(x, y, w, h);
      ctx.font = font(d.t[0], d.t[1], size); ctx.fillStyle = c.lien; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(initial, x + w / 2, y + h / 2 + size * .06); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
    ctx.restore(); box(x, y, w, h, r, null, c.ligne);
  }
  function logo(x, y, s, d, c, initial) {
    box(x, y, s, s, s / 4, c.accent);
    ctx.font = font(d.t[0], d.t[1], s * .55); ctx.fillStyle = c.surAccent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(initial, x + s / 2, y + s / 2 + s * .04); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || t('votre-nom');
  const kicker = (v) => [v.metier, v.ville].filter(Boolean).join(t(' à ')).toUpperCase();
  const tracking = (px) => { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; };
  function draw() {
    const v = values(); const d = DUOS[v.duo]; const c = palette(); const st = state.stage; const y = T();
    const initial = (v.nom.match(/[A-Za-zÀ-ÿ0-9]/) || ['?'])[0].toUpperCase();
    const pres = [v.p1, v.p2, v.p3];
    state.zones = [];
    ctx.clearRect(0, 0, 1600, 1000);
    ctx.fillStyle = c.ligne; ctx.fillRect(0, 0, 1600, 1000);
    const X = 56, Y = 48, W = 1080, H = 872;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.16)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; box(X, Y, W, H, 16, c.surface); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(X, Y, W, H, 16); ctx.clip();
    [0, 1, 2].forEach((i) => { ctx.beginPath(); ctx.arc(X + 24 + i * 20, Y + 22, 6, 0, 7); ctx.fillStyle = c.ligne; ctx.fill(); });
    box(X + 380, Y + 9, 320, 26, 13, c.fond);
    ctx.font = font(d.b[0], 400, 14); ctx.fillStyle = c.secondaire; ctx.textAlign = 'center'; ctx.fillText(slug(v.nom) + t('.fr'), X + 540, Y + 27); ctx.textAlign = 'left';
    const S = Y + 44; ctx.fillStyle = c.fond; ctx.fillRect(X, S, W, H - 44);
    const L = X + 56, R = X + W - 56;
    if (st >= 1) {
      logo(L, S + 24, 40, d, c, initial);
      text(v.nom, L + 56, S + 52, font(d.t[0], d.t[1], 22), c.texte, 420, 1); zone('nom');
      ctx.font = font(d.b[0], d.b[1], 15); ctx.textAlign = 'right'; ctx.fillStyle = c.secondaire; ctx.fillText(y.s + '      ' + t('Infos') + '      Contact', R, S + 50); ctx.textAlign = 'left';
      ctx.fillStyle = c.ligne; ctx.fillRect(L, S + 88, R - L, 1);
    }
    let hy = S + 192;
    if (st >= 2) { tracking(1.5); text(kicker(v), L, S + 140, font(d.b[0], d.b[1], 14), c.lien, 500, 1); tracking(0); zone('metier', { maxW: 300 }); hy = text(v.accroche, L, S + 192, font(d.t[0], d.t[1], 44), c.texte, 500, 4, 54); zone('accroche', { lines: 4 }); }
    if (st >= 3) { pill(v.bouton, L, hy + 40, 52, d, c, 17); ctx.font = font(d.b[0], d.b[1], 17); state.zones.push({ k: 'bouton', x: L, y: hy + 40, w: ctx.measureText(v.bouton).width + 52, h: 52, size: 17, lh: 22, maxW: 260, f: ctx.font }); }
    if (st >= 4) picture(L + 540, S + 120, R - L - 540, 330, 16, d, c, initial, 160);
    const py = S + 500; const cw = (R - L - 48) / 3;
    if (st >= 5) {
      text(y.s, L, py, font(d.t[0], d.t[1], 28), c.texte);
      const ch = state.phrases.some(Boolean) ? 132 : 100;
      pres.forEach((p, i) => {
        const cx = L + i * (cw + 24);
        box(cx, py + 24, cw, ch, 12, c.surface, c.ligne);
        tracking(1); text('0' + (i + 1), cx + 24, py + 56, font(d.b[0], d.b[1], 13), c.lien); tracking(0);
        const ty = text(p, cx + 24, py + 88, font(d.t[0], d.t[1], 22), c.texte, cw - 48, 1); zone('p' + (i + 1));
        if (state.phrases[i]) text(state.phrases[i], cx + 24, ty + 28, font(d.b[0], 400, 15), c.secondaire, cw - 48, 2, 21);
      });
    }
    if (st >= 6) {
      const iy = S + 700;
      ctx.fillStyle = c.surface; ctx.fillRect(X, iy, W, H - 744); ctx.fillStyle = c.ligne; ctx.fillRect(X, iy, W, 1);
      [[t('Téléphone'), v.tel_site], [y.a || t('Adresse'), v.adresse], [y.h || t('Horaires'), v.horaires]].forEach(([k, val], i) => {
        const cx = L + i * (cw + 24);
        tracking(1); text(k.toUpperCase(), cx, iy + 40, font(d.b[0], d.b[1], 13), c.secondaire); tracking(0);
        text(val, cx, iy + 70, font(d.b[0], 400, 17), c.texte, cw, 2, 24); zone(['tel_site', 'adresse', 'horaires'][i], { lines: 2 });
      });
    }
    ctx.restore();
    const PX = 1196, PY = 40, PW = 352, PH = 880;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; box(PX, PY, PW, PH, 52, '#1C1B1F'); ctx.restore();
    const sx = PX + 10, sy = PY + 10, sw = PW - 20, sh = PH - 20;
    ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 42); ctx.clip();
    ctx.fillStyle = c.fond; ctx.fillRect(sx, sy, sw, sh);
    const l = sx + 20, r = sx + sw - 20, w = r - l;
    text('9:41', l + 8, sy + 30, font(d.b[0], d.b[1], 14), c.texte);
    box(sx + sw / 2 - 50, sy + 12, 100, 26, 13, '#1C1B1F');
    if (st >= 1) {
      logo(l, sy + 56, 32, d, c, initial);
      text(v.nom, l + 44, sy + 79, font(d.t[0], d.t[1], 18), c.texte, w - 84, 1);
      [0, 7, 14].forEach((k) => { ctx.fillStyle = c.texte; ctx.fillRect(r - 22, sy + 64 + k, 22, 2); });
      ctx.fillStyle = c.ligne; ctx.fillRect(l, sy + 104, w, 1);
    }
    if (st >= 4) picture(l, sy + 120, w, 176, 12, d, c, initial, 96);
    let ty = sy + 368;
    if (st >= 2) { tracking(1.2); text(kicker(v), l, sy + 330, font(d.b[0], d.b[1], 12), c.lien, w, 1); tracking(0); ty = text(v.accroche, l, sy + 368, font(d.t[0], d.t[1], 28), c.texte, w, 4, 34); }
    if (st >= 3) pill(v.bouton, l, ty + 24, 48, d, c, 16, w);
    let ly = ty + 24 + 48 + 40;
    if (st >= 5) {
      text(y.s, l, ly, font(d.t[0], d.t[1], 20), c.texte);
      pres.forEach((p, i) => {
        const y = ly + 20 + i * 48;
        ctx.fillStyle = c.ligne; ctx.fillRect(l, y, w, 1);
        text(p, l, y + 31, font(d.b[0], d.b[1], 16), c.texte, w - 24, 1);
        text('›', r - 10, y + 31, font(d.b[0], d.b[1], 18), c.lien);
      });
    }
    ly += 20 + 3 * 48 + 36;
    if (st >= 6) [v.tel_site, v.horaires].forEach((x, i) => text(x, l, ly + i * 26, font(d.b[0], 400, 15), c.secondaire, w, 1));
    ctx.restore();
    if (st >= 6) text(t('Maquette de {0} · une première version, à peaufiner ensemble avec Aristide B.', v.nom), X, 968, font(d.b[0], d.b[1], 17), c.texte, 1000, 1);
  }
  let pending = 0;
  const redraw = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(paint); };
  function paint() { draw(); after(); }
  const mini = $('mini'); const mctx = mini && mini.querySelector('canvas').getContext('2d');
  const zonesBox = $('zones');
  const LABELS = { nom: t("Nom de l'activité"), metier: t('Métier'), accroche: t("Phrase d'accroche"), bouton: t('Bouton principal'), tel_site: t('Téléphone'), adresse: t('Adresse'), horaires: t('Horaires') };
  function after() {
    if (mctx) {
      // Avant la première construction, la petite maquette montre déjà la version complète
      const s0 = state.stage; const early = s0 < 99 && !timer;
      if (early) { state.stage = 99; draw(); }
      mctx.clearRect(0, 0, 320, 200); mctx.drawImage(cv, 0, 0, 320, 200);
      if (early) { state.stage = s0; draw(); }
    }
    if (state.stage < 99 || editing) { zonesBox.hidden = state.stage < 99; return; }
    zonesBox.hidden = false;
    const y = T();
    const keys = state.zones.map((z) => z.k).join();
    if (zonesBox.dataset.keys !== keys) { zonesBox.innerHTML = state.zones.map((z) => `<button type="button" class="at-zone" data-k="${z.k}"></button>`).join(''); zonesBox.dataset.keys = keys; }
    [...zonesBox.children].forEach((b, i) => {
      const z = state.zones[i]; const pad = 8;
      Object.assign(b.style, { left: (z.x - pad) / 16 + '%', top: (z.y - pad / 2) / 10 + '%', width: (z.w + pad * 2) / 16 + '%', height: (z.h + pad) / 10 + '%' });
      b.style.setProperty('--i', i);
      const lab = /^p\d$/.test(z.k) ? `${y.i} ${z.k[1]}` : z.k === 'adresse' ? (y.a || LABELS.adresse) : z.k === 'horaires' ? (y.h || LABELS.horaires) : LABELS[z.k];
      b.setAttribute('aria-label', t('Modifier : {0}', lab));
    });
  }
  // Le champ s'ouvre à la place du texte, à la taille de la maquette (16 px au moins pour rester lisible)
  let editing = null;
  zonesBox.addEventListener('click', (e) => { const b = e.target.closest('.at-zone'); if (b) edit(b.dataset.k, b); });
  function edit(k, btn) {
    const z = state.zones.find((x) => x.k === k); if (!z) return;
    const field = E[k]; const before = field.value; const c = palette(); const d = DUOS[E.duo.value];
    const sc = cv.clientWidth / 1600;
    const el = document.createElement(k === 'bouton' ? 'select' : k === 'accroche' || z.lines > 1 ? 'textarea' : 'input');
    el.className = 'at-edit';
    if (k === 'bouton') el.innerHTML = [...field.options].map((o) => `<option${o.selected ? ' selected' : ''}>${o.text}</option>`).join('');
    else { el.value = own(k) || values()[k]; el.maxLength = field.maxLength; if (el.tagName === 'TEXTAREA') el.rows = 1; }
    el.setAttribute('aria-label', btn.getAttribute('aria-label'));
    const fs = Math.max(16, Math.round(z.size * sc));
    const w = Math.min(cv.clientWidth, Math.max(240, ((z.maxW || z.w) + 16) * sc));
    const left = Math.max(0, Math.min(cv.clientWidth - w, (z.x - 8) * sc));
    Object.assign(el.style, { left: left + 'px', top: Math.max(0, (z.y - 4) * sc) + 'px', width: w + 'px', font: z.f.replace(/\d+px/, fs + 'px'), lineHeight: Math.round(z.lh * sc > fs ? z.lh * sc : fs * 1.3) + 'px', background: c.fond, color: c.texte, letterSpacing: 'normal' });
    if (k === 'metier') el.style.textTransform = 'none';
    $('scene').append(el);
    editing = el; zonesBox.hidden = true;
    const grow = () => { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } };
    grow(); el.focus(); if (el.select) el.select();
    const sync = () => { field.value = el.value; field.dispatchEvent(new Event('input', { bubbles: true })); grow(); };
    el.addEventListener(k === 'bouton' ? 'change' : 'input', sync);
    let done = false;
    const close = (keep) => {
      if (done) return; done = true;
      if (!keep) { field.value = before; field.dispatchEvent(new Event('input', { bubbles: true })); }
      el.remove(); editing = null; paint();
      const nb = zonesBox.querySelector(`[data-k="${k}"]`);
      if (nb) { nb.focus({ preventScroll: true }); if (keep) { nb.classList.remove('is-saved'); void nb.offsetWidth; nb.classList.add('is-saved'); } }
    };
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); close(true); }
    });
    el.addEventListener('blur', () => close(true));
  }
  // Fondu entre l'ancienne et la nouvelle maquette quand l'ambiance, les polices ou le type changent
  let lastFade = 0;
  function fade() {
    if (still.matches || state.stage < 99 || performance.now() - lastFade < 260 || cv.hidden) return;
    lastFade = performance.now();
    const g = document.createElement('canvas'); g.width = 1600; g.height = 1000; g.className = 'at-ghost';
    g.getContext('2d').drawImage(cv, 0, 0); g.setAttribute('aria-hidden', 'true');
    $('scene').append(g);
    requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('is-gone')));
    setTimeout(() => g.remove(), 320);
  }
  const pop = (el) => { if (!el || still.matches) return; el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); };
  async function fonts() {
    const d = DUOS[E.duo.value];
    await Promise.all([font(d.t[0], d.t[1], 20), font(d.b[0], 400, 20), font(d.b[0], d.b[1], 20)].map((f) => document.fonts.load(f).catch(() => null)));
  }
  async function refresh() { await fonts(); redraw(); }
  let timer = 0;
  async function build() {
    await fonts();
    clearInterval(timer);
    if (still.matches) { state.stage = 99; return redraw(); }
    state.stage = 0; paint();
    timer = setInterval(() => { state.stage += 1; draw(); if (state.stage >= 6) { clearInterval(timer); timer = 0; state.stage = 99; paint(); invite(); } }, 260);
  }
  // Une seule fois, à la fin de la première construction : les zones s'allument l'une après l'autre pour montrer qu'on peut écrire dessus
  let invited = false;
  function invite() {
    if (invited || still.matches) return; invited = true;
    zonesBox.classList.add('is-invite'); setTimeout(() => zonesBox.classList.remove('is-invite'), 1600);
  }
  async function readPhoto(file) {
    state.photo = null; state.photoColors = [];
    if (file && /^image\//.test(file.type)) {
      state.photo = await createImageBitmap(file);
      const s = 24; const off = document.createElement('canvas'); off.width = off.height = s;
      const o = off.getContext('2d'); o.drawImage(state.photo, 0, 0, s, s);
      const px = o.getImageData(0, 0, s, s).data; const count = {};
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 128) continue;
        const k = [0, 1, 2].map((j) => px[i + j] >> 5).join(',');
        count[k] = (count[k] || 0) + 1;
      }
      state.photoColors = Object.entries(count).sort((m, n) => n[1] - m[1]).slice(0, 3).map(([k]) => hex(k.split(',').map((n) => n * 32 + 16)));
    }
    $('photo-couleurs').hidden = !state.photoColors.length;
  }
  function photoColors() {
    const sat = (h) => { const c = rgb(h); return Math.max(...c) - Math.min(...c); };
    const acc = [...state.photoColors].sort((a, b) => sat(b) - sat(a))[0];
    if (!acc) return;
    state.colorsTouched = true;
    setColors({ fond: mix(acc, '#FFFFFF', .9), texte: mix(acc, '#000000', .82), accent: acc });
    redraw();
  }
  function say(el, msg, tone) { el.textContent = msg; el.dataset.tone = tone || ''; }
  function summary() {
    const v = values(); const c = palette();
    return { langue: LANG, type: v.type, duo: v.duo, nom: v.nom, metier: v.metier, ville: v.ville, accroche: v.accroche, prestations: [v.p1, v.p2, v.p3], bouton: v.bouton,
      telephone_site: v.tel_site, adresse: v.adresse, horaires: v.horaires, couleurs: { fond: c.fond, texte: c.texte, accent: c.accent } };
  }
  async function propose() {
    const btn = $('ia-go'); const st = $('ia-status');
    if (!own('nom')) { E.nom.focus(); return say(st, t("Indiquez d'abord le nom de votre activité, au temps 1."), 'err'); }
    btn.disabled = true; say(st, t('Je prépare vos textes…'));
    try {
      const jeton = await C.need(t("Pour recevoir les propositions de l'IA, laissez-moi votre e-mail."));
      if (!jeton) throw new Error('serveur');
      const c = palette();
      const d = await C.call('/generer', { jeton, langue: LANG, nom: own('nom'), metier: own('metier'), ville: own('ville'), type: E.type.value, duo: E.duo.value,
        couleurs: { fond: c.fond, texte: c.texte, accent: c.accent }, couleurs_photo: state.photoColors, accroche: own('accroche') });
      E.accroche.value = d.accroche || '';
      (d.prestations || []).slice(0, 3).forEach((p, i) => { E['p' + (i + 1)].value = p.titre || ''; state.phrases[i] = p.phrase || ''; });
      if (!state.boutonTouched && [...E.bouton.options].some((o) => o.text === t(d.bouton))) E.bouton.value = t(d.bouton);
      state.suggestion = null;
      if (d.couleurs && !state.colorsTouched) setColors(d.couleurs); else state.suggestion = d.couleurs || null;
      const reste = d.restant >= 0 ? t(" Il vous reste {0} proposition{1} aujourd'hui.", d.restant, d.restant > 1 ? 's' : '') : '';
      say(st, t('Voici une proposition : modifiez-la librement.') + reste, 'ok');
      $('ia-couleurs').hidden = !state.suggestion;
      placeholders(); build();
    } catch (e) {
      say(st, e.local ? '' : t(e.status === 429 ? "Vous avez atteint la limite de propositions pour aujourd'hui. Vous pouvez continuer à la main." : "L'IA ne répond pas pour le moment. Écrivez vos textes, la maquette suit."), 'err');
    } finally { btn.disabled = false; }
  }
  const envoyer = (jeton, motif) => C.call('/demande', { jeton, atelier: 'site', motif, maquette: summary() });
  async function ask() {
    const st = $('demande-status'); const btn = $('demande');
    if (!C) { location.href = $('demande-mail').href + encodeURIComponent(' : ' + values().nom); return; }
    btn.disabled = true; say(st, '');
    try {
      const jeton = await C.need(t('Laissez-moi votre e-mail : je reçois votre maquette et je reviens vers vous pour la peaufiner.'));
      if (!jeton) throw new Error('serveur');
      say(st, t('Envoi…'));
      await envoyer(jeton, 'demande');
      say(st, t("C'est envoyé. Je reviens vers vous par e-mail."), 'ok');
    } catch (e) {
      say(st, e.local ? '' : t(e.status === 429 ? "Vous m'avez déjà envoyé plusieurs maquettes aujourd'hui : je reviens vers vous." : "L'envoi n'a pas marché. Écrivez-moi avec le lien ci-dessous."), e.local ? '' : 'err');
    } finally { btn.disabled = false; }
  }
  // Bouton qui devient barre : il se resserre en barre de progression pendant la fabrication de l'image, puis redevient bouton
  const png = $('png');
  function save() {
    if (png.dataset.busy) return;
    png.dataset.busy = '1';
    const label = png.textContent, t0 = performance.now();
    png.style.width = png.offsetWidth + 'px'; png.style.setProperty('--p', 0); png.classList.add('is-bar');
    if (still.matches) png.textContent = t('Préparation…');
    else requestAnimationFrame(() => requestAnimationFrame(() => png.style.setProperty('--p', .7)));
    clearInterval(timer); state.stage = 99; paint();
    cv.toBlob((blob) => {
      setTimeout(() => {
        png.style.setProperty('--p', 1);
        setTimeout(() => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = t('maquette-') + slug(values().nom) + '.png';
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          png.classList.remove('is-bar'); png.textContent = t('Image téléchargée ✓');
          setTimeout(() => { png.textContent = label; png.style.width = ''; delete png.dataset.busy; }, 1600);
        }, still.matches ? 0 : 250);
      }, Math.max(0, (still.matches ? 0 : 450) - (performance.now() - t0)));
    }, 'image/png');
  }
  // Avec l'API, le téléchargement demande l'e-mail une fois (data-png="email") ; si le serveur ne répond pas, l'image se télécharge quand même
  async function download() {
    if (!C || (!GATE && !C.jeton)) return save();
    let jeton;
    try { jeton = await C.need(t('Votre maquette est prête. Laissez votre e-mail pour la télécharger : je pourrai vous aider à la peaufiner.')); } catch (e) { if (e.local) return; }
    save();
    if (jeton) envoyer(jeton, 'telechargement').catch(() => null);
  }
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (/^p[123]$/.test(n)) state.phrases[+n[1] - 1] = '';
    if (n === 'fond' || n === 'texte' || n === 'accent') { state.colorsTouched = true; checkContrast(); unpick(); }
    if (n === 'ambiance') { choose(e.target); return; }
    if (n === 'nom' || n === 'metier' || n === 'ville') placeholders();
    if (n === 'bouton') state.boutonTouched = true;
    if (n === 'type') { setType(); fade(); }
    if (n === 'duo') { unpick(); fade(); refresh(); return; }
    redraw();
  });
  E.photo.addEventListener('change', async (e) => { await readPhoto(e.target.files[0]); redraw(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => { if (e.target.type === 'color') pop(e.target.closest('label')); });
  // Ambiances : un choix règle couleurs et polices ; un réglage à la main les rend « personnalisées »
  function choose(input) {
    const d = input.dataset;
    fade();
    setColors({ fond: d.fond, texte: d.texte, accent: d.accent });
    E.duo.value = d.duo; state.colorsTouched = true; $('perso').hidden = true;
    pop(input.closest('.at-amb'));
    refresh();
  }
  function unpick() { const on = form.querySelector('input[name=ambiance]:checked'); if (on) on.checked = false; $('perso').hidden = false; }
  // Filtres : on affine sans quitter la grille ; la pastille glisse, les cartes s'écartent (View Transitions si le navigateur les connaît)
  const grid = $('grille'); const filtres = $('filtres');
  const cards = [...grid.querySelectorAll('.at-amb')];
  cards.forEach((c, i) => { c.style.viewTransitionName = 'amb-' + i; c.style.viewTransitionClass = 'amb'; });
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
  filtres.querySelectorAll('[data-filtre]').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') { filter(g, b.dataset.v); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }));
  $('vide-ok').addEventListener('click', () => { const g = filtres.querySelector('[data-filtre=ton]'); filter(g, ''); });
  filtres.hidden = false; count();
  requestAnimationFrame(() => filtres.querySelectorAll('[data-filtre]').forEach((g) => { slide(g); requestAnimationFrame(() => g.classList.add('is-sliding')); }));
  addEventListener('resize', () => filtres.querySelectorAll('[data-filtre]').forEach(slide));
  // Sur ordinateur, la maquette est à côté : on y écrit, la liste des textes reste repliée
  const wide = matchMedia('(min-width: 1024px)');
  $('liste').open = !wide.matches; $('ecrire').hidden = false;
  // Petite maquette sur téléphone et tablette, tant que la grande n'est pas à l'écran
  if (mini && 'IntersectionObserver' in window) {
    let formIn = false, prevIn = false;
    const upd = () => mini.classList.toggle('is-away', !formIn || prevIn);
    mini.classList.add('is-away'); mini.hidden = false;
    new IntersectionObserver((es) => { es.forEach((x) => { if (x.target === form) formIn = x.isIntersecting; else prevIn = x.isIntersecting; }); upd(); }, { threshold: [0, .25] }).observe(form);
    new IntersectionObserver((es) => { prevIn = es[0].intersectionRatio > .25; upd(); }, { threshold: [0, .25, .5] }).observe(cv);
  }
  $('photo-couleurs').addEventListener('click', photoColors);
  $('ia-couleurs').addEventListener('click', () => { setColors(state.suggestion || {}); $('ia-couleurs').hidden = true; redraw(); });
  png.addEventListener('click', download);
  $('rejouer').addEventListener('click', build);
  $('demande').addEventListener('click', ask);
  if (C) { $('ia').hidden = false; $('ia-go').addEventListener('click', propose); }
  ['png', 'demande', 'apercu-aide'].forEach((id) => { $(id).hidden = false; });
  $('rejouer').hidden = still.matches;
  cv.hidden = false;
  const q = new URLSearchParams(location.search);
  ['nom', 'metier'].forEach((f) => { if (q.get(f)) E[f].value = q.get(f).slice(0, 40); });
  ['fond', 'texte', 'accent'].forEach((k) => { if (/^#[0-9A-F]{6}$/i.test(q.get(k) || '')) { E[k].value = q.get(k).toLowerCase(); state.colorsTouched = true; } });
  if (DUOS[q.get('duo')]) E.duo.value = q.get('duo');
  if (TYPES[q.get('type')]) E.type.value = q.get('type');
  setType(); checkContrast();
  if (E.photo.files[0]) readPhoto(E.photo.files[0]).then(redraw);
  if ('IntersectionObserver' in window && !still.matches) {
    state.stage = 0; refresh();
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); build(); } }, { threshold: .3 });
    io.observe(cv);
  } else refresh();
})();
