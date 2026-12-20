/* Atelier identité : planche dessinée en direct, PNG. Sans JS, un lien pour m'écrire.
   La photo reste dans le navigateur et ne sert qu'à tirer des couleurs. Aucun cookie. Avec l'API (data-api), l'e-mail est demandé pour télécharger ou envoyer la planche. */
(() => {
  'use strict';
  const form = document.getElementById('identite');
  const cv = document.getElementById('planche');
  if (!form || !cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  if (!ctx.roundRect) ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const $ = (id) => document.getElementById(id);
  const C = window.atelierContact;
  const L = window.ATELIER_EN || {};
  const t = (s, ...a) => (L[s] ?? s).replace(/\{(\d)\}/g, (_, i) => a[i]);
  const GATE = document.documentElement.dataset.png === 'email';
  const E = form.elements;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const DUOS = {
    chaleureux: { t: ['Young Serif', 400], b: ['Work Sans', 600] },
    net: { t: ['Manrope', 700], b: ['Inter', 600] },
    elegant: { t: ['DM Serif Display', 400], b: ['DM Sans', 600] }
  };
  const FIELDS = ['nom', 'metier', 'phrase'];
  const EXEMPLE = L.EXEMPLE || ['Atelier Sana', 'Fleuriste', 'Des fleurs de saison, composées pour vous.'];
  const state = { zones: [], photo: null, photoColors: [], stage: 99 };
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
    return { fond, surface, texte, secondaire, ligne, accent, surAccent };
  }
  function checkContrast() {
    const c = palette(); const box = $('contraste'); const msgs = [];
    const tx = ratio(c.texte, c.fond), a = ratio(c.surAccent, c.accent);
    if (tx < 4.5) msgs.push(['texte', t('<b>Peu lisible :</b> le texte et le fond sont trop proches ({0}:1, il faut 4,5:1).', fr(tx))]);
    if (a < 4.5) msgs.push(['accent', t('<b>Accent peu lisible :</b> aucune couleur de texte ne ressort assez dessus ({0}:1).', fr(a))]);
    box.hidden = !msgs.length; delete box.dataset.tone;
    box.innerHTML = msgs.map(([k, m]) => `<p>${m} <button type="button" data-fix="${k}">${t('Corriger')}</button></p>`).join('');
    form.style.setProperty('--acc', c.accent); form.style.setProperty('--fd', c.surAccent); form.style.setProperty('--tx', c.texte); form.style.setProperty('--bg', c.fond);
  }
  $('contraste').addEventListener('click', (e) => {
    const k = e.target.dataset.fix; if (!k) return;
    if (k === 'texte') E.texte.value = reach(E.texte.value.toUpperCase(), E.fond.value.toUpperCase(), 4.5).toLowerCase();
    if (k === 'accent') { const acc = E.accent.value.toUpperCase(); E.accent.value = reach(acc, lum(acc) > .18 ? '#111111' : '#FFFFFF', 4.5).toLowerCase(); }
    checkContrast(); redraw(); amb.unpick();
    const box = $('contraste');
    if (box.hidden) { box.hidden = false; box.dataset.tone = 'ok'; box.innerHTML = `<p>${t('<b>Corrigé ✓</b> le texte se lit bien.')}</p>`; setTimeout(() => { if (box.dataset.tone === 'ok') { box.hidden = true; delete box.dataset.tone; } }, 1600); }
  });
  const own = (f) => (E[f].value || '').trim();
  const fallback = (f, i) => (own('nom') ? { metier: '', phrase: t('Votre phrase, en quelques mots.') }[f] ?? EXEMPLE[i] : EXEMPLE[i]);
  function values() {
    const v = { duo: E.duo.value || 'chaleureux', symbole: E.symbole.value || 'carre' };
    FIELDS.forEach((f, i) => { v[f] = own(f) || fallback(f, i); });
    const words = v.nom.match(/[A-Za-zÀ-ÿ0-9]+/g) || ['?'];
    v.initiale = words[0][0].toUpperCase();
    v.mono = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
    return v;
  }
  function placeholders() { FIELDS.forEach((f, i) => { E[f].placeholder = fallback(f, i) || EXEMPLE[i]; }); }
  const font = (fam, w, s) => `${w} ${s}px "${fam}", system-ui, sans-serif`;
  const tracking = (px) => { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; };
  function box(x, y, w, h, r, fill, stroke, lw = 1) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function fit(t, maxW) { let s = t; while (s.length > 1 && ctx.measureText(s).width > maxW) s = s.slice(0, -1); return s === t ? t : s.trimEnd() + '…'; }
  function lines(t, maxW, max) {
    const out = []; let cur = '';
    for (const w of String(t).split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width <= maxW || !cur) cur = n; else { out.push(cur); cur = w; } }
    if (cur) out.push(cur);
    if (out.length > max) { out.length = max; out[max - 1] = fit(out[max - 1] + '…', maxW); }
    return out;
  }
  // Place du dernier texte dessiné, pour les zones où le visiteur écrit directement sur la planche
  let last = null;
  const zone = (k, extra) => { if (last) state.zones.push({ k, ...last, ...extra }); };
  function text(t, x, y, f, color, maxW, max = 1, lh = 0, align = 'left') {
    ctx.font = f; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    const ls = maxW ? lines(t, maxW, max) : [t];
    ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    const size = +(/(\d+(\.\d+)?)px/.exec(f) || [0, 16])[1];
    last = { x, y: y - size * .9, w: Math.max(...ls.map((l) => ctx.measureText(l).width)), h: (ls.length - 1) * lh + size * 1.2, size, lh: lh || size * 1.3, maxW: maxW || 0, f };
    ctx.textAlign = 'left';
    return y + (ls.length - 1) * lh;
  }
  function centered(t, cx, cy, f, color) {
    ctx.font = f; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, cx, cy); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
  /* Le symbole seul, dans un carré de côté s. bg : couleur du symbole, fg : couleur de la lettre posée dessus. */
  function sym(v, d, x, y, s, bg, fg, ink) {
    const cx = x + s / 2, cy = y + s / 2 + s * .04;
    if (v.symbole === 'carre') { box(x, y, s, s, s / 4, bg); centered(v.initiale, cx, cy, font(d.t[0], d.t[1], s * .58), fg); }
    if (v.symbole === 'rond') { ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, 7); ctx.fillStyle = bg; ctx.fill(); centered(v.initiale, cx, cy, font(d.t[0], d.t[1], s * .56), fg); }
    if (v.symbole === 'mono') {
      ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2 - s * .03, 0, 7); ctx.strokeStyle = ink; ctx.lineWidth = s * .05; ctx.stroke();
      centered(v.mono, cx, cy, font(d.t[0], d.t[1], s * .36), ink);
    }
    if (v.symbole === 'point') {
      ctx.font = font(d.t[0], d.t[1], s * .8); const w = ctx.measureText(v.initiale).width; const dw = ctx.measureText('.').width;
      const lx = x + (s - w - dw) / 2;
      text(v.initiale, lx, y + s * .78, ctx.font, ink); text('.', lx + w, y + s * .78, ctx.font, bg);
    }
  }
  /* Le symbole et le nom côte à côte ; pour « point final », le nom suivi du point. Renvoie la largeur. */
  function lockup(v, d, x, y, s, c, ink, size, maxW, key) {
    if (v.symbole === 'point') {
      ctx.font = font(d.t[0], d.t[1], size); const n = fit(v.nom, maxW - size * .4); const w = ctx.measureText(n).width;
      text(n, x, y + s / 2 + size * .35, ctx.font, ink); if (key) zone(key, { maxW: maxW - size * .4 }); text('.', x + w, y + s / 2 + size * .35, ctx.font, c.accent);
      return;
    }
    sym(v, d, x, y, s, c.accent, c.surAccent, ink);
    ctx.font = font(d.t[0], d.t[1], size);
    text(fit(v.nom, maxW - s - s * .3), x + s + s * .3, y + s / 2 + size * .35, ctx.font, ink); if (key) zone(key, { maxW: maxW - s - s * .3 });
  }
  const label = (s, x, y, c, d, align) => { tracking(1.5); text(t(s).toUpperCase(), x, y, font(d.b[0], d.b[1], 14), c.secondaire, 0, 1, 0, align); tracking(0); };
  function shadow(fn) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.14)'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 10; fn(); ctx.restore(); }
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || t('votre-nom');
  function draw() {
    const v = values(); const d = DUOS[v.duo]; const c = palette(); const st = state.stage;
    state.zones = [];
    ctx.clearRect(0, 0, 1600, 1000);
    ctx.fillStyle = c.fond; ctx.fillRect(0, 0, 1600, 1000);
    const L = 64;
    if (st >= 1) {
      lockup(v, d, L, 72, 112, c, c.texte, 64, 700, 'nom');
      text(v.metier || ' ', L, 236, font(d.b[0], 400, 22), c.secondaire, 700, 1); zone('metier', { w: Math.max(last.w, 240) });
    }
    if (st >= 2) {
      label('Couleurs', L, 312, c, d);
      [[t('Fond'), c.fond], [t('Texte'), c.texte], [t('Accent'), c.accent]].forEach(([k, col], i) => {
        const x = L + i * 240;
        ctx.beginPath(); ctx.arc(x + 48, 392, 48, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = c.ligne; ctx.lineWidth = 2; ctx.stroke();
        text(k, x + 112, 384, font(d.b[0], d.b[1], 18), c.texte);
        text(col, x + 112, 412, font(d.b[0], 400, 16), c.secondaire);
      });
    }
    if (st >= 3) {
      label('Polices', L, 510, c, d);
      text('Aa', L, 604, font(d.t[0], d.t[1], 88), c.texte);
      text(d.t[0], L, 640, font(d.b[0], d.b[1], 17), c.texte); text(t('Titres'), L, 664, font(d.b[0], 400, 15), c.secondaire);
      text('Aa', L + 330, 604, font(d.b[0], 400, 88), c.texte);
      text(d.b[0], L + 330, 640, font(d.b[0], d.b[1], 17), c.texte); text(t('Texte'), L + 330, 664, font(d.b[0], 400, 15), c.secondaire);
      text(v.phrase, L, 752, font(d.t[0], d.t[1], 34), c.texte, 660, 2, 44); zone('phrase', { lines: 2 });
    }
    const X = 840;
    if (st >= 4) {
      shadow(() => box(X + 176, 48, 520, 336, 16, c.accent));
      sym(v, d, X + 176 + 520 - 88 - 40, 48 + 168 - 44 + 40, 88, c.surAccent, c.accent, c.surAccent);
      shadow(() => box(X, 96, 520, 336, 16, c.surface));
      box(X, 96, 520, 336, 16, null, c.ligne);
      lockup(v, d, X + 40, 136, 56, c, c.texte, 28, 440);
      if (v.metier) text(v.metier, X + 40, 236, font(d.b[0], 400, 18), c.secondaire, 440, 1);
      text('00 00 00 00 00', X + 40, 364, font(d.b[0], 400, 17), c.texte);
      text(slug(v.nom) + t('.fr'), X + 40, 394, font(d.b[0], 400, 17), c.secondaire);
      label('Carte de visite', X, 470, c, d);
    }
    if (st >= 5) {
      shadow(() => box(X, 520, 340, 340, 16, c.accent));
      ctx.save(); ctx.beginPath(); ctx.roundRect(X, 520, 340, 340, 16); ctx.clip();
      const sv = { ...v };
      if (v.symbole !== 'point') sym(sv, d, X + 32, 552, 44, c.surAccent, c.accent, c.surAccent);
      else text(fit(v.nom, 276), X + 32, 584, font(d.t[0], d.t[1], 22), c.surAccent);
      const ls = (ctx.font = font(d.t[0], d.t[1], 30), lines(v.phrase, 276, 4));
      text(v.phrase, X + 32, 828 - (ls.length - 1) * 38, font(d.t[0], d.t[1], 30), c.surAccent, 276, 4, 38);
      ctx.restore();
      label('Publication', X, 896, c, d);
      const ax = 1380, ay = 690;
      shadow(() => { ctx.beginPath(); ctx.arc(ax, ay, 112, 0, 7); ctx.fillStyle = c.surface; ctx.fill(); });
      ctx.beginPath(); ctx.arc(ax, ay, 112, 0, 7); ctx.strokeStyle = c.ligne; ctx.lineWidth = 1; ctx.stroke();
      sym(v, d, ax - 64, ay - 64, 128, c.accent, c.surAccent, c.texte);
      label('Photo de profil', ax, 896, c, d, 'center');
    }
    if (st >= 6) {
      ctx.fillStyle = c.ligne; ctx.fillRect(L, 928, 1472, 1);
      text(t('Identité de {0} · une première version, à peaufiner ensemble avec Aristide B.', v.nom), L, 968, font(d.b[0], d.b[1], 17), c.texte, 1472, 1);
    }
  }
  let pending = 0;
  const redraw = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(paint); };
  function paint() { draw(); after(); }
  const UI = window.atelierUI;
  const LABELS = { nom: t("Nom de l'activité"), metier: t('Métier'), phrase: t('Votre phrase') };
  const ui = UI && UI.ecrire({ cv, scene: $('scene'), box: $('zones'), form, zones: () => state.zones, label: (k) => LABELS[k], shown: (k) => own(k) || values()[k], colors: palette, repaint: paint });
  const fade = UI ? UI.fondu(cv, $('scene'), () => state.stage >= 99) : () => {};
  const toMini = UI ? UI.mini(form, cv) : () => {};
  const amb = UI ? UI.ambiances(form, () => { checkContrast(); link(); fade(); refresh(); }) : { unpick() {} };
  function after() {
    // Avant la première construction, la petite planche montre déjà la version complète
    const s0 = state.stage; const early = s0 < 99 && !timer;
    if (early) { state.stage = 99; draw(); }
    toMini();
    if (early) { state.stage = s0; draw(); }
    if (ui) ui.place(state.stage >= 99);
  }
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
    timer = setInterval(() => { state.stage += 1; draw(); if (state.stage >= 6) { clearInterval(timer); timer = 0; state.stage = 99; paint(); if (ui) ui.invite(); } }, 300);
  }
  async function readPhoto(file) {
    state.photoColors = [];
    if (file && /^image\//.test(file.type)) {
      const img = await createImageBitmap(file);
      const s = 24; const off = document.createElement('canvas'); off.width = off.height = s;
      const o = off.getContext('2d'); o.drawImage(img, 0, 0, s, s);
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
    E.fond.value = mix(acc, '#FFFFFF', .9).toLowerCase(); E.texte.value = mix(acc, '#000000', .82).toLowerCase(); E.accent.value = acc.toLowerCase();
    amb.unpick(); fade(); checkContrast(); link(); redraw();
  }
  function link() {
    const c = palette(); const q = new URLSearchParams({ nom: own('nom'), metier: own('metier'), fond: c.fond, texte: c.texte, accent: c.accent, duo: E.duo.value });
    $('vers-site').href = '../?' + q;
    const sujet = encodeURIComponent(t('Mon identité visuelle') + (own('nom') ? ' : ' + own('nom') : ''));
    $('demande').href = $('demande').href.replace(/subject=[^&]*/, 'subject=' + sujet);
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
          a.href = URL.createObjectURL(blob); a.download = t('identite-') + slug(values().nom) + '.png';
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          png.classList.remove('is-bar'); png.textContent = t('Image téléchargée ✓');
          setTimeout(() => { png.textContent = label; png.style.width = ''; delete png.dataset.busy; }, 1600);
        }, still.matches ? 0 : 250);
      }, Math.max(0, (still.matches ? 0 : 450) - (performance.now() - t0)));
    }, 'image/png');
  }
  const say = (msg, tone) => { const st = $('demande-status'); st.textContent = msg; st.dataset.tone = tone || ''; };
  function summary() {
    const v = values(); const c = palette();
    return { langue: document.documentElement.lang, nom: v.nom, metier: v.metier, phrase: v.phrase, duo: v.duo, symbole: v.symbole, couleurs: { fond: c.fond, texte: c.texte, accent: c.accent } };
  }
  const envoyer = (jeton, motif) => C.call('/demande', { jeton, atelier: 'identite', motif, maquette: summary() });
  async function download() {
    if (!C || (!GATE && !C.jeton)) return save();
    let jeton;
    try { jeton = await C.need(t('Votre planche est prête. Laissez votre e-mail pour la télécharger : je pourrai vous aider à la peaufiner.')); } catch (e) { if (e.local) return; }
    save();
    if (jeton) envoyer(jeton, 'telechargement').catch(() => null);
  }
  async function ask(e) {
    if (!C) return;
    e.preventDefault();
    try {
      const jeton = await C.need(t('Laissez-moi votre e-mail : je reçois votre planche et je reviens vers vous pour la peaufiner.'));
      if (!jeton) throw new Error('serveur');
      say(t('Envoi…'));
      await envoyer(jeton, 'demande');
      say(t("C'est envoyé. Je reviens vers vous par e-mail."), 'ok');
    } catch (err) {
      if (err.local) return say('');
      say(t(err.status === 429 ? "Vous m'avez déjà envoyé plusieurs planches aujourd'hui : je reviens vers vous." : "L'envoi n'a pas marché. Écrivez-moi : aristide.bamenou@proton.me"), 'err');
    }
  }
  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (n === 'ambiance') return;
    if (n === 'fond' || n === 'texte' || n === 'accent') checkContrast();
    if (n === 'nom') placeholders();
    link();
    if (n === 'symbole') fade();
    if (n === 'duo') { fade(); refresh(); return; }
    redraw();
  });
  E.photo.addEventListener('change', (e) => readPhoto(e.target.files[0]));
  form.addEventListener('submit', (e) => e.preventDefault());
  $('photo-couleurs').addEventListener('click', photoColors);
  png.addEventListener('click', download);
  $('demande').addEventListener('click', ask);
  $('rejouer').addEventListener('click', build);
  ['png', 'apercu-aide'].forEach((id) => { $(id).hidden = false; });
  $('rejouer').hidden = still.matches;
  cv.hidden = false;
  const q = new URLSearchParams(location.search);
  FIELDS.forEach((f) => { if (q.get(f)) E[f].value = q.get(f).slice(0, E[f].maxLength); });
  placeholders(); checkContrast(); link();
  if (E.photo.files[0]) readPhoto(E.photo.files[0]);
  if ('IntersectionObserver' in window && !still.matches) {
    state.stage = 0; refresh();
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); build(); } }, { threshold: .3 });
    io.observe(cv);
  } else refresh();
})();
