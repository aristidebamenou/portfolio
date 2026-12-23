// Pages de service. Sous 640 px, un parcours en écrans, comme l'accueil ; dès 640 px, ou sans JavaScript, la page défile.
{
const d = document, b = d.body, en = d.documentElement.lang == 'en', main = d.querySelector('main');
const mq = matchMedia('(max-width: 639px)'), rm = matchMedia('(prefers-reduced-motion: reduce)');

// Le bouton « Revoir l'exemple » relance l'illustration. Sans JavaScript, elle se joue une fois et le bouton reste caché.
const demo = d.querySelector('.svc-demo'), replay = d.querySelector('.svc-replay');
if (demo && replay && !rm.matches) {
  replay.hidden = false;
  replay.onclick = () => { demo.classList.remove('svc-play'); void demo.offsetWidth; demo.classList.add('svc-play'); };
}

// Un écran par section ; celles qui ont trop à montrer en font deux ou trois (data-part, voir parcours.css)
const S = [...main.querySelectorAll(':scope > section')].flatMap(s => {
  const n = s.querySelector('.tool-card') ? 3 : s.matches('.svc-hero') || s.querySelector('.svc-proof') ? 2 : 1;
  return n > 1 ? ['a', 'b', 'c'].slice(0, n).map(p => ({ s, p })) : [{ s }];
});
const contact = d.getElementById('contact'), end = S.length - 1, tc = d.getElementById('top-contact');
let on = false, i = 0, swiped = false, x0, y0;

const seg = d.createElement('nav'), nav = d.createElement('nav'), fl = d.createElement('div');
seg.className = 'segments'; seg.setAttribute('aria-label', en ? 'Screens' : 'Écrans de la page');
nav.className = 'story-nav'; nav.setAttribute('aria-label', en ? 'Move through the page' : 'Avancer dans la page');
nav.innerHTML = `<button type="button" class="btn-ghost" aria-label="${en ? 'Previous' : 'Précédent'}">←</button><button type="button" class="btn-ghost" aria-label="${en ? 'Next' : 'Suivant'}">→</button>`;
fl.setAttribute('aria-hidden', 'true');
const [prev, next] = nav.children, act = contact.querySelector('.btn').cloneNode(true);
next.before(act);
d.querySelector('.site-header .brand').after(seg);
main.after(nav); b.append(fl);
seg.innerHTML = S.map((x, k) => `<button type="button" data-k="${k}" aria-label="${en ? 'Screen' : 'Écran'} ${k + 1} ${en ? 'of' : 'sur'} ${S.length}"></button>`).join('');

// Rien à faire défiler : f1 à f6 serrent l'écran jusqu'à ce qu'il tienne
const F = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'];
const fit = () => {
  if (!on || d.activeElement.matches('input, select')) return;
  const s = S[i].s, c = getComputedStyle(s), room = s.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
  s.classList.remove(...F);
  for (const f of F) { if (s.firstElementChild.offsetHeight <= room) break; s.classList.add(f); }
};

function go(n, focus) {
  if (n < 0 || n > end) return;
  const { s, p } = S[n], back = n < i;
  S.forEach(x => x.s.classList.remove('is-in', 'back'));
  if (p) s.dataset.part = p;
  void s.offsetWidth;
  s.classList.toggle('back', back); s.classList.add('is-in');
  i = n;
  [...seg.children].forEach((x, k) => { x.className = k < n ? 'done' : ''; k == n ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); });
  prev.classList.toggle('off', !n); next.classList.toggle('off', n == end);
  // Un seul bouton orange par écran : celui de l'écran passe avant celui de la barre
  act.classList.toggle('off', [...s.querySelectorAll('.btn')].some(x => x.offsetParent));
  n == end ? tc.setAttribute('aria-current', 'location') : tc.removeAttribute('aria-current');
  fit();
  if (focus) { const h = [...s.querySelectorAll('h1, h2, h3')].find(x => x.offsetParent) || s; h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const flash = l => { fl.className = 'tap-flash ' + (l ? 'left' : 'right'); void fl.offsetWidth; fl.classList.add('on'); };

function set() {
  on = mq.matches; b.classList.toggle('stories', on);
  if (on) return go(location.hash == '#contact' ? end : i);
  S.forEach(x => { x.s.classList.remove('is-in', 'back', ...F); delete x.s.dataset.part; });
  tc.removeAttribute('aria-current');
}
S.forEach(x => x.s.classList.add('screen'));
prev.onclick = () => go(i - 1, true);
next.onclick = () => go(i + 1, true);
seg.onclick = e => { const k = e.target.dataset.k; if (k) go(+k, true); };
d.addEventListener('click', e => {
  if (!on) return;
  if (e.target.closest('a[href="#contact"]')) { e.preventDefault(); return go(end, true); }
  if (swiped || !e.target.closest('main') || e.target.closest('a, button, form, summary, details') || getSelection().toString()) return;
  const l = e.clientX < innerWidth * .3;
  if (l ? i : i < end) flash(l);
  go(i + (l ? -1 : 1), true);
});
main.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
main.addEventListener('pointerup', e => {
  const dx = e.clientX - x0, dy = e.clientY - y0;
  if (!on || e.target.closest('input, select') || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  swiped = true; setTimeout(() => swiped = false, 50);
  go(i + (dx < 0 ? 1 : -1), true);
});
d.addEventListener('keydown', e => {
  if (!on || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, select')) return;
  if (e.key == 'ArrowRight' || e.key == 'PageDown') { e.preventDefault(); go(i + 1, true); }
  else if (e.key == 'ArrowLeft' || e.key == 'PageUp') { e.preventDefault(); go(i - 1, true); }
});
// Une question ouverte à la fois sur téléphone, pour que la réponse tienne à l'écran
const faq = [...d.querySelectorAll('.svc-faq details')];
faq.forEach(q => q.addEventListener('toggle', () => { if (!on) return; if (q.open) faq.forEach(o => { if (o != q) o.open = false; }); fit(); }));
addEventListener('resize', fit);
d.fonts.ready.then(fit);
mq.addEventListener('change', set);
set();
}
