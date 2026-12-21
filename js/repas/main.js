/* Ma semaine de repas : point d'entrée. Affiche tout de suite la première question, puis charge les données (repas/data/),
   le moteur et les vues quand on en a besoin. Textes : js/repas-fr.js ou js/repas-en.js, chargé avant ce module. */
/* le numéro de version de la page (main.js?v=…) passe aux autres modules et aux données : un seul numéro à changer */
const V = new URL(import.meta.url).search;
const mod = f => import('./' + f + '.js' + V);

const EN = document.documentElement.lang === 'en';
const L = window.REPAS_L, T = L.T;
const $ = id => document.getElementById(id);
const data = f => new URL('../../repas/data/' + f + V, import.meta.url);
const lire = f => fetch(data(f)).then(x => {
  if (!x.ok) throw new Error(f + ' ' + x.status);
  return f.endsWith('.csv') ? x.text() : x.json();
});
/* une seule fois si tout va bien ; après un échec, on peut réessayer */
const unefois = f => { let p = null; return () => p ??= f().catch(e => { p = null; throw e }) };

function echec(e) {
  console.error(e);
  if (document.querySelector('.rp-fail')) return;
  const p = document.createElement('p');
  p.className = 'rp-fail'; p.setAttribute('role', 'alert'); p.textContent = T.loadFail;
  document.querySelector('.rp-app').before(p);
}

async function demarrer() {
  const [{ charger, sauver, effacer }, reglages] = await Promise.all(['etat', 'reglages'].map(mod));
  const S = charger({});
  let contact = null, noms = null;
  const UNIT_FR = { egg: ['œuf', 'œufs'], avocado: ['avocat', 'avocats'] };
  const fmt = new Intl.NumberFormat(EN ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR' });
  const STORES = { leclerc: 'Leclerc', carrefour: 'Carrefour', intermarche: 'Intermarché', u: 'Super U', auchan: 'Auchan', lidl: 'Lidl', aldi: 'Aldi', naturalia: 'Naturalia', picard: 'Picard', other: T.other };
  const C = {
    S, D: null, M: null, T, EN, $, STORES,
    esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    eur: v => fmt.format(v),
    rn: r => EN ? noms.rec[r.id] : r.n,
    inm: id => EN ? noms.ing[id] : C.D.I[id].n,
    note: s => EN || !s ? s : (L.note[s] || s),
    unit: (u, n) => EN ? (n > 1 ? u[2] : u[1]) : UNIT_FR[u[1]][n > 1 ? 1 : 0],
    CATS: T.cats, CUIS: T.cuis, DAYS: T.days, SLOTS: T.slots, DIETS: T.diets, PMODES: T.pmodes,
    /* « 2026-12 » écrit dans la langue de la page : « décembre 2026 » (long) ou « déc. 2026 » (short) */
    moisDe: (m, k) => { const [a, n] = m.split('-').map(Number); return new Intl.DateTimeFormat(EN ? 'en-GB' : 'fr-FR', { month: k, year: 'numeric' }).format(new Date(a, n - 1, 15)) },
    /* quantité écrite : les liquides en litres, le reste en grammes (arrondi au pas donné) */
    qte: (id, g, pas) => {
      const liq = ['milk', 'soymilk', 'coco', 'oil', 'olive'].includes(id), dec = n => String(n).replace('.', EN ? '.' : ',');
      return g >= 1000 ? dec(+(g / 1000).toFixed(pas >= 50 ? 2 : 1)) + (liq ? '\u00a0L' : '\u00a0kg') : Math.max(pas, Math.round(g / pas) * pas) + (liq ? '\u00a0ml' : '\u00a0g');
    },
    /* ce qu'on prend en rayon : « 2 × Coquillettes, 500 g » ou, au poids, « 750 g au poids » */
    prod: (id, o) => o[1] || C.inm(id),
    lot: it => it.o[9] ? T.vrac(C.qte(it.id, it.packs * it.o[2], 50)) : `${it.packs} × ${C.prod(it.id, it.o)}, ${C.qte(it.id, it.o[2], 1)}`,
    /* photo du plat (repas/photos/) : grande sur la fiche, vignette (-p) dans la semaine */
    photo: (r, p) => new URL(`../../repas/photos/${r.ph}${p ? '-p' : ''}.webp`, import.meta.url).href,
    save: () => sauver(S),
    /* chargés seulement quand on en a besoin : les étapes à la première recette ouverte, l'image et l'e-mail à la liste */
    etapes: unefois(() => lire('etapes-' + (EN ? 'en' : 'fr') + '.json')),
    image: () => mod('image'),
    /* la fenêtre de l'e-mail (js/contact.js, commune aux ateliers) */
    contact: () => contact ??= new Promise(ok => {
      if (window.atelierContact !== undefined) return ok(window.atelierContact);
      const s = document.createElement('script');
      s.src = new URL('../contact.js' + V, import.meta.url);
      s.onload = () => ok(window.atelierContact);
      s.onerror = () => { contact = null; ok(null) };
      document.head.append(s);
    }),
  };

  /* données, moteur, semaine et liste : au premier geste, ou tout de suite si une semaine est déjà prête */
  C.pret = unefois(async () => {
    const [ing, prix, rec, rel, n, d, m, semaine, liste] = await Promise.all([
      ...['ingredients.json', 'prix.csv', 'recettes.json', 'prix-releves.csv'].map(lire), EN ? lire('noms-en.json') : null,
      ...['donnees', 'moteur', 'semaine', 'liste'].map(mod)]);
    noms = n;
    C.D = d.construire(ing, prix, rec, rel);
    C.M = m.creerMoteur(C.D, S);
    C.mois = C.moisDe(C.D.releve, 'long'); C.moisCourt = C.moisDe(C.D.releve, 'short');
    /* une semaine gardée avec un plat qui n'existe plus : on repart des réglages */
    if (S.plan && S.plan.some(x => Object.values(x).some(s => s && s.r && !C.D.RB[s.r]))) S.plan = null;
    C.brancher(); semaine.init(C); liste.init(C);
    $('releve').textContent = C.mois;
    document.querySelector('.rp-fail')?.remove();
  });

  function show(v) {
    S.view = v;
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    for (const x of ['setup', 'week', 'list']) $('v-' + x).hidden = x !== v;
    C.save();
  }
  C.renderAll = v => { C.renderStep(); if (C.D) { C.renderWeek(); C.renderList() } show(v || (S.plan ? S.view : 'setup')) };
  /* après « Préparer ma semaine » : on arrive en haut de la semaine, pas au milieu */
  C.haut = () => { $('v-' + S.view).focus({ preventScroll: true }); $('tabs').scrollIntoView({ block: 'start' }) };
  $('tabs').onclick = async e => {
    const v = e.target.closest('button')?.dataset.v; if (!v) return;
    if (v !== 'setup') try { await C.pret() } catch (x) { return echec(x) }
    if (v === 'week') C.renderWeek();
    if (v === 'list') C.renderList();
    show(v);
  };
  $('reset').onclick = () => { effacer(); charger(S); C.renderAll('setup'); $('reset-status').textContent = T.cleared };
  C.echec = echec;
  reglages.init(C);
  /* un réglage déjà entamé ou une semaine prête : tout est nécessaire dès l'ouverture */
  if (S.plan || S.step) await C.pret();
  else document.querySelector('.rp-app').addEventListener('pointerdown', () => C.pret().catch(() => {}), { once: true });
  document.documentElement.classList.add('js');
  C.renderAll();
}

demarrer().catch(echec);
