/* Ma semaine de repas : point d'entrée. Charge les données (repas/data/), puis branche le moteur et les trois vues.
   Les textes de la page viennent de js/repas-fr.js ou js/repas-en.js, chargé avant ce module. */
/* le numéro de version de la page (main.js?v=…) passe aux autres modules et aux données : un seul numéro à changer */
const V = new URL(import.meta.url).search;
const mod = f => import('./' + f + '.js' + V);

const EN = document.documentElement.lang === 'en';
const L = window.REPAS_L, T = L.T;
const $ = id => document.getElementById(id);
const data = f => new URL('../../repas/data/' + f + V, import.meta.url);

async function lire() {
  const [fichiers, m] = await Promise.all([
    Promise.all(['ingredients.json', 'prix.csv', 'recettes.json'].map(f => fetch(data(f)).then(x => {
      if (!x.ok) throw new Error(f + ' ' + x.status);
      return f.endsWith('.csv') ? x.text() : x.json();
    }))),
    Promise.all(['donnees', 'moteur', 'etat', 'reglages', 'semaine', 'liste'].map(mod)),
  ]);
  return [m[0].construire(...fichiers), m];
}

function demarrer([D, [, { creerMoteur }, { charger, sauver, effacer }, reglages, semaine, liste]]) {
  const S = charger({});
  let etapes = null, contact = null;
  const M = creerMoteur(D, S);
  const UNIT_FR = { egg: ['œuf', 'œufs'], avocado: ['avocat', 'avocats'] };
  const fmt = new Intl.NumberFormat(EN ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR' });
  /* mois du relevé des prix (« 2026-12 » dans prix.csv), écrit dans la langue de la page */
  const [an, mo] = D.releve.split('-').map(Number), jour = new Date(an, mo - 1, 15);
  const mois = k => new Intl.DateTimeFormat(EN ? 'en-GB' : 'fr-FR', { month: k, year: 'numeric' }).format(jour);
  const C = {
    S, D, M, T, EN, $,
    esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    eur: v => fmt.format(v),
    rn: r => EN ? L.rec[r.id] : r.n,
    inm: id => EN ? L.ing[id] : D.I[id].n,
    note: s => EN || !s ? s : (L.note[s] || s),
    unit: (u, n) => EN ? (n > 1 ? u[2] : u[1]) : UNIT_FR[u[1]][n > 1 ? 1 : 0],
    STORES: { leclerc: 'Leclerc', carrefour: 'Carrefour', intermarche: 'Intermarché', u: 'Super U', auchan: 'Auchan', lidl: 'Lidl', aldi: 'Aldi', naturalia: 'Naturalia', picard: 'Picard', other: T.other },
    CATS: T.cats, CUIS: T.cuis, DAYS: T.days, SLOTS: T.slots, DIETS: T.diets, PMODES: T.pmodes,
    mois: mois('long'), moisCourt: mois('short'),
    /* quantité écrite : les liquides en litres, le reste en grammes (arrondi au pas donné) */
    qte: (id, g, pas) => {
      const liq = ['milk', 'soymilk', 'coco', 'oil', 'olive'].includes(id), dec = n => String(n).replace('.', EN ? '.' : ',');
      return g >= 1000 ? dec((g / 1000).toFixed(1)) + (liq ? ' L' : ' kg') : Math.max(pas, Math.round(g / pas) * pas) + (liq ? ' ml' : ' g');
    },
    save: () => sauver(S),
    /* chargés seulement quand on en a besoin : les étapes à la première recette ouverte, l'image et l'e-mail au téléchargement */
    etapes: () => etapes ??= fetch(data('etapes-' + (EN ? 'en' : 'fr') + '.json')).then(x => { if (!x.ok) { etapes = null; throw new Error(x.status) } return x.json() }),
    image: () => mod('image'),
    /* la fenêtre de l'e-mail (js/contact.js, commune aux ateliers), au premier téléchargement */
    contact: () => contact ??= new Promise(ok => {
      if (window.atelierContact !== undefined) return ok(window.atelierContact);
      const s = document.createElement('script');
      s.src = new URL('../contact.js' + V, import.meta.url);
      s.onload = () => ok(window.atelierContact);
      s.onerror = () => { contact = null; ok(null) };
      document.head.append(s);
    }),
  };
  reglages.init(C); semaine.init(C); liste.init(C);

  function show(v) {
    S.view = v;
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    for (const x of ['setup', 'week', 'list']) $('v-' + x).hidden = x !== v;
    C.save();
  }
  C.renderAll = v => { C.renderStep(); C.renderWeek(); C.renderList(); show(v || (S.plan ? S.view : 'setup')) };
  /* après « Préparer ma semaine » : on arrive en haut de la semaine, pas au milieu */
  C.haut = () => { $('v-' + S.view).focus({ preventScroll: true }); $('tabs').scrollIntoView({ block: 'start' }) };
  $('tabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    show(b.dataset.v);
    if (b.dataset.v === 'week') C.renderWeek();
    if (b.dataset.v === 'list') C.renderList();
  };
  $('reset').onclick = () => { effacer(); charger(S); C.renderAll('setup'); $('reset-status').textContent = T.cleared };
  const rel = $('releve'); if (rel) rel.textContent = C.mois;
  document.documentElement.classList.add('js');
  C.renderAll();
}

lire().then(demarrer).catch(e => {
  console.error(e);
  const p = document.createElement('p');
  p.className = 'rp-fail'; p.setAttribute('role', 'alert'); p.textContent = T.loadFail;
  document.querySelector('.rp-app').before(p);
});
