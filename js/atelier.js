/* Atelier : maquette dessinée en direct, PNG, textes de l'IA. Sans JS, un lien pour m'écrire.
   La photo reste dans le navigateur. Aucun cookie ni stockage. */
(() => {
  'use strict';
  const API = (document.documentElement.dataset.api || '').replace(/\/$/, '');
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
  const TYPES = {
    services: { s: 'Prestations', i: 'Prestation', b: 'Demander un devis', ex: ['Menuiserie Morel', 'Menuisier', 'Lyon', 'Des meubles et agencements faits pour durer, dessinés avec vous.', 'Cuisines', 'Placards', 'Escaliers', '04 00 00 00 00', '12 rue des Artisans, Lyon', 'Du lundi au vendredi, 8 h à 18 h'] },
    rdv: { s: 'Séances', i: 'Séance', b: 'Prendre rendez-vous', ex: ['Cabinet Lina Diallo', 'Sophrologue', 'Nantes', 'Retrouver le calme et le sommeil, à votre rythme.', 'Gestion du stress', 'Sommeil', 'Examens', '02 00 00 00 00', '8 quai de la Fosse, Nantes', 'Du mardi au samedi, sur rendez-vous'] },
    commerce: { s: 'À la carte', i: 'Spécialité', b: 'Réserver', ex: ['Le Petit Comptoir', 'Restaurant', 'Bordeaux', 'Une cuisine de saison, faite maison, à deux pas du marché.', 'Plat du jour', 'Planches à partager', 'Desserts maison', '05 00 00 00 00', '3 place du Marché, Bordeaux', 'Du mardi au samedi, 12 h à 22 h'] },
    asso: { s: 'Nos actions', i: 'Action', b: 'Nous rejoindre', h: 'Permanences', ex: ['Les Jardins Partagés', 'Association', 'Lille', 'Cultiver ensemble un quartier plus vert et plus solidaire.', 'Ateliers jardinage', 'Repas partagés', 'Sorties nature', '03 00 00 00 00', 'Maison des associations, Lille', 'Le mercredi, 14 h à 18 h'] },
    travail: { s: 'Réalisations', i: 'Projet', b: 'Écrire', a: 'Secteur', h: 'Disponibilités', ex: ['Studio Nour', 'Photographe', 'Marseille', 'Des portraits naturels, pour vos projets et vos grands moments.', 'Portraits', 'Mariages', 'Entreprises', '06 00 00 00 00', 'Marseille et alentours', 'En semaine et le week-end'] }
  };
  const T = () => TYPES[E.type.value] || TYPES.services;
  const state = { photo: null, photoColors: [], phrases: [], token: null, stage: 99, colorsTouched: false, suggestion: null, boutonTouched: false };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const mix = (h, to, t) => hex(rgb(h).map((v, i) => v + (rgb(to)[i] - v) * t));
  const fr = (n) => n.toFixed(1).replace('.', ',');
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
    const t = ratio(c.texte, c.fond), a = ratio(c.surAccent, c.accent);
    if (t < 4.5) msgs.push(['texte', `<b>Peu lisible :</b> le texte et le fond sont trop proches (${fr(t)}:1, il faut 4,5:1).`]);
    if (a < 4.5) msgs.push(['accent', `<b>Boutons peu lisibles :</b> aucune couleur de texte ne ressort assez sur cet accent (${fr(a)}:1).`]);
    box.hidden = !msgs.length;
    box.innerHTML = msgs.map(([k, m]) => `<p>${m} <button type="button" data-fix="${k}">Corriger</button></p>`).join('');
  }
  $('contraste').addEventListener('click', (e) => {
    const k = e.target.dataset.fix; if (!k) return;
    if (k === 'texte') E.texte.value = reach(E.texte.value.toUpperCase(), E.fond.value.toUpperCase(), 4.5).toLowerCase();
    if (k === 'accent') { const acc = E.accent.value.toUpperCase(); E.accent.value = reach(acc, lum(acc) > .18 ? '#111111' : '#FFFFFF', 4.5).toLowerCase(); }
    checkContrast(); redraw();
  });
  function setColors(c) {
    ['fond', 'texte', 'accent'].forEach((k) => { if (/^#[0-9A-F]{6}$/i.test(c[k] || '')) E[k].value = c[k].toLowerCase(); });
    checkContrast();
  }
  const own = (f) => (E[f].value || '').trim();
  function fallback(f, i) {
    const t = T();
    if (!(own('nom') || own('metier'))) return t.ex[i];
    const neutral = { accroche: "Votre phrase d'accroche, en une ligne.", p1: t.i + ' 1', p2: t.i + ' 2', p3: t.i + ' 3',
      tel_site: '00 00 00 00 00', adresse: own('ville') || 'Votre ' + (t.a || 'adresse').toLowerCase(), horaires: 'Vos ' + (t.h || 'horaires').toLowerCase(), metier: '', ville: '' };
    return f in neutral ? neutral[f] : t.ex[i];
  }
  const relabel = (el, txt) => { el.labels[0].firstChild.nodeValue = txt + ' '; };
  function setType() {
    const t = T();
    ['p1', 'p2', 'p3'].forEach((f, i) => relabel(E[f], `${t.i} ${i + 1}`));
    relabel(E.adresse, t.a || 'Adresse'); relabel(E.horaires, t.h || 'Horaires');
    if (!state.boutonTouched) E.bouton.value = t.b;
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
  function text(t, x, y, f, color, maxW, max = 1, lh = 0) {
    ctx.font = f; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
    const ls = maxW ? lines(t, maxW, max) : [t];
    ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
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
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'votre-nom';
  const kicker = (v) => [v.metier, v.ville].filter(Boolean).join(' à ').toUpperCase();
  const tracking = (px) => { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; };
  function draw() {
    const v = values(); const d = DUOS[v.duo]; const c = palette(); const st = state.stage; const t = T();
    const initial = (v.nom.match(/[A-Za-zÀ-ÿ0-9]/) || ['?'])[0].toUpperCase();
    const pres = [v.p1, v.p2, v.p3];
    ctx.clearRect(0, 0, 1600, 1000);
    ctx.fillStyle = c.ligne; ctx.fillRect(0, 0, 1600, 1000);
    const X = 56, Y = 48, W = 1080, H = 872;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.16)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; box(X, Y, W, H, 16, c.surface); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(X, Y, W, H, 16); ctx.clip();
    [0, 1, 2].forEach((i) => { ctx.beginPath(); ctx.arc(X + 24 + i * 20, Y + 22, 6, 0, 7); ctx.fillStyle = c.ligne; ctx.fill(); });
    box(X + 380, Y + 9, 320, 26, 13, c.fond);
    ctx.font = font(d.b[0], 400, 14); ctx.fillStyle = c.secondaire; ctx.textAlign = 'center'; ctx.fillText(slug(v.nom) + '.fr', X + 540, Y + 27); ctx.textAlign = 'left';
    const S = Y + 44; ctx.fillStyle = c.fond; ctx.fillRect(X, S, W, H - 44);
    const L = X + 56, R = X + W - 56;
    if (st >= 1) {
      logo(L, S + 24, 40, d, c, initial);
      text(v.nom, L + 56, S + 52, font(d.t[0], d.t[1], 22), c.texte, 420, 1);
      ctx.font = font(d.b[0], d.b[1], 15); ctx.textAlign = 'right'; ctx.fillStyle = c.secondaire; ctx.fillText(t.s + '      Infos      Contact', R, S + 50); ctx.textAlign = 'left';
      ctx.fillStyle = c.ligne; ctx.fillRect(L, S + 88, R - L, 1);
    }
    let hy = S + 192;
    if (st >= 2) { tracking(1.5); text(kicker(v), L, S + 140, font(d.b[0], d.b[1], 14), c.lien, 500, 1); tracking(0); hy = text(v.accroche, L, S + 192, font(d.t[0], d.t[1], 44), c.texte, 500, 4, 54); }
    if (st >= 3) pill(v.bouton, L, hy + 40, 52, d, c, 17);
    if (st >= 4) picture(L + 540, S + 120, R - L - 540, 330, 16, d, c, initial, 160);
    const py = S + 500; const cw = (R - L - 48) / 3;
    if (st >= 5) {
      text(t.s, L, py, font(d.t[0], d.t[1], 28), c.texte);
      const ch = state.phrases.some(Boolean) ? 132 : 100;
      pres.forEach((p, i) => {
        const cx = L + i * (cw + 24);
        box(cx, py + 24, cw, ch, 12, c.surface, c.ligne);
        tracking(1); text('0' + (i + 1), cx + 24, py + 56, font(d.b[0], d.b[1], 13), c.lien); tracking(0);
        const ty = text(p, cx + 24, py + 88, font(d.t[0], d.t[1], 22), c.texte, cw - 48, 1);
        if (state.phrases[i]) text(state.phrases[i], cx + 24, ty + 28, font(d.b[0], 400, 15), c.secondaire, cw - 48, 2, 21);
      });
    }
    if (st >= 6) {
      const iy = S + 700;
      ctx.fillStyle = c.surface; ctx.fillRect(X, iy, W, H - 744); ctx.fillStyle = c.ligne; ctx.fillRect(X, iy, W, 1);
      [['Téléphone', v.tel_site], [t.a || 'Adresse', v.adresse], [t.h || 'Horaires', v.horaires]].forEach(([k, val], i) => {
        const cx = L + i * (cw + 24);
        tracking(1); text(k.toUpperCase(), cx, iy + 40, font(d.b[0], d.b[1], 13), c.secondaire); tracking(0);
        text(val, cx, iy + 70, font(d.b[0], 400, 17), c.texte, cw, 2, 24);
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
      text(t.s, l, ly, font(d.t[0], d.t[1], 20), c.texte);
      pres.forEach((p, i) => {
        const y = ly + 20 + i * 48;
        ctx.fillStyle = c.ligne; ctx.fillRect(l, y, w, 1);
        text(p, l, y + 31, font(d.b[0], d.b[1], 16), c.texte, w - 24, 1);
        text('›', r - 10, y + 31, font(d.b[0], d.b[1], 18), c.lien);
      });
    }
    ly += 20 + 3 * 48 + 36;
    if (st >= 6) [v.tel_site, v.horaires].forEach((t, i) => text(t, l, ly + i * 26, font(d.b[0], 400, 15), c.secondaire, w, 1));
    ctx.restore();
    if (st >= 6) text(`Maquette de ${v.nom} · une première version, à peaufiner ensemble avec Aristide B.`, X, 968, font(d.b[0], d.b[1], 17), c.texte, 1000, 1);
  }
  let pending = 0;
  const redraw = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(draw); };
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
    state.stage = 0; draw();
    timer = setInterval(() => { state.stage += 1; draw(); if (state.stage >= 6) { clearInterval(timer); state.stage = 99; draw(); } }, 260);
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
  async function call(path, body) {
    const res = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.erreur || 'erreur'); e.status = res.status; throw e; }
    return data;
  }
  function say(el, msg, tone) { el.textContent = msg; el.dataset.tone = tone || ''; }
  const local = (m) => Object.assign(new Error(m), { local: true });
  function contact() {
    if (!E.email.value || !E.email.checkValidity()) { E.email.focus(); throw local('Indiquez un e-mail valide.'); }
    if (!E.consentement.checked) { E.consentement.focus(); throw local('Cochez la case pour que je puisse vous recontacter.'); }
    if (state.token) return state.token;
    return call('/contact', { email: E.email.value.trim(), telephone: E.telephone.value.trim(), consentement: true, site_web: E.site_web.value })
      .then((d) => (state.token = d.jeton));
  }
  function summary() {
    const v = values(); const c = palette();
    return { type: v.type, duo: v.duo, nom: v.nom, metier: v.metier, ville: v.ville, accroche: v.accroche, prestations: [v.p1, v.p2, v.p3], bouton: v.bouton,
      telephone_site: v.tel_site, adresse: v.adresse, horaires: v.horaires, couleurs: { fond: c.fond, texte: c.texte, accent: c.accent } };
  }
  async function propose() {
    const btn = $('ia-go'); const st = $('ia-status');
    if (!own('nom')) { E.nom.focus(); return say(st, "Indiquez d'abord le nom de votre activité, au temps 1.", 'err'); }
    btn.disabled = true; say(st, 'Je prépare vos textes…');
    try {
      const jeton = await contact();
      const c = palette();
      const d = await call('/generer', { jeton, nom: own('nom'), metier: own('metier'), ville: own('ville'), type: E.type.value, duo: E.duo.value,
        couleurs: { fond: c.fond, texte: c.texte, accent: c.accent }, couleurs_photo: state.photoColors, accroche: own('accroche') });
      E.accroche.value = d.accroche || '';
      (d.prestations || []).slice(0, 3).forEach((p, i) => { E['p' + (i + 1)].value = p.titre || ''; state.phrases[i] = p.phrase || ''; });
      if (!state.boutonTouched && [...E.bouton.options].some((o) => o.text === d.bouton)) E.bouton.value = d.bouton;
      state.suggestion = null;
      if (d.couleurs && !state.colorsTouched) setColors(d.couleurs); else state.suggestion = d.couleurs || null;
      const reste = d.restant >= 0 ? ` Il vous reste ${d.restant} proposition${d.restant > 1 ? 's' : ''} aujourd'hui.` : '';
      say(st, `Voici une proposition : modifiez-la librement.${reste}`, 'ok');
      $('ia-couleurs').hidden = !state.suggestion;
      placeholders(); build();
    } catch (e) {
      say(st, e.local ? e.message : e.status === 429 ? "Vous avez atteint la limite de propositions pour aujourd'hui. Vous pouvez continuer à la main." : "L'IA ne répond pas pour le moment. Écrivez vos textes, la maquette suit.", 'err');
    } finally { btn.disabled = false; }
  }
  async function ask() {
    const st = $('demande-status'); const btn = $('demande'); const s = summary();
    if (!API) { location.href = $('demande-mail').href + encodeURIComponent(' : ' + s.nom); return; }
    btn.disabled = true; say(st, 'Envoi…');
    try {
      const jeton = await contact();
      await call('/demande', { jeton, maquette: s });
      say(st, "C'est envoyé. Je reviens vers vous par e-mail.", 'ok');
    } catch (e) {
      if (e.local) { $('site').scrollIntoView(); say(st, "Laissez d'abord votre e-mail et cochez la case, au temps 2.", 'err'); }
      else say(st, "L'envoi n'a pas marché. Écrivez-moi avec le lien ci-dessous.", 'err');
    } finally { btn.disabled = false; }
  }
  function download() {
    clearInterval(timer); state.stage = 99; draw();
    cv.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `maquette-${slug(values().nom)}.png`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  }
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (/^p[123]$/.test(n)) state.phrases[+n[1] - 1] = '';
    if (n === 'fond' || n === 'texte' || n === 'accent') { state.colorsTouched = true; checkContrast(); }
    if (n === 'nom' || n === 'metier' || n === 'ville') placeholders();
    if (n === 'bouton') state.boutonTouched = true;
    if (n === 'type') setType();
    if (n === 'duo') { refresh(); return; }
    redraw();
  });
  E.photo.addEventListener('change', async (e) => { await readPhoto(e.target.files[0]); redraw(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  $('photo-couleurs').addEventListener('click', photoColors);
  $('ia-couleurs').addEventListener('click', () => { setColors(state.suggestion || {}); $('ia-couleurs').hidden = true; redraw(); });
  $('png').addEventListener('click', download);
  $('rejouer').addEventListener('click', build);
  $('demande').addEventListener('click', ask);
  if (API) { $('ia').hidden = false; $('ia-go').addEventListener('click', propose); }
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
