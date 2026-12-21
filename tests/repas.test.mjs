/* Tests de « Ma semaine de repas » : node --test tests/
   Ils lisent les vraies données (repas/data/) et le vrai moteur (js/repas/moteur.js), sans navigateur.
   Lancés par GitHub Actions avant chaque mise en ligne : un test rouge bloque le déploiement. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { construire, parseCSV, MAGASINS } from '../js/repas/donnees.js';
import { creerMoteur } from '../js/repas/moteur.js';
import { remplir } from '../js/repas/etat.js';

const lire = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const D = construire(JSON.parse(lire('repas/data/ingredients.json')), lire('repas/data/prix.csv'), JSON.parse(lire('repas/data/recettes.json')));
const langue = f => { const ctx = { window: {} }; vm.runInNewContext(lire(f), ctx); return ctx.window.REPAS_L };
const FR = langue('js/repas-fr.js'), EN = langue('js/repas-en.js');
const ETAPES = { fr: JSON.parse(lire('repas/data/etapes-fr.json')), en: JSON.parse(lire('repas/data/etapes-en.json')) };

/* une semaine pour un foyer donné ; Math.random rejoué pour que chaque essai se reproduise */
function semaine(reglages, graine = 1) {
  const S = remplir({}, reglages), M = creerMoteur(D, S);
  let a = graine; const hasard = Math.random;
  Math.random = () => (a = a * 16807 % 2147483647) / 2147483647;
  try { M.gen(graine); M.fitBudget(); } finally { Math.random = hasard }
  return { S, M, plats: M.eatenSlots().map(x => x.r) };
}
const GRAINES = Array.from({ length: 40 }, (_, i) => 1000 + i * 7919);

test('données : chaque recette n\'utilise que des ingrédients connus, avec un prix', () => {
  assert.equal(D.R.length, new Set(D.R.map(r => r.id)).size, 'deux recettes ont le même id');
  for (const r of D.R) for (const [id, g] of r.i) {
    assert.ok(D.I[id], `${r.id} : ingrédient inconnu ${id}`);
    assert.ok(g > 0, `${r.id} : quantité nulle pour ${id}`);
  }
  for (const [id, ing] of Object.entries(D.I)) {
    assert.ok(ing.o.length > 0, `${id} n'a aucun prix`);
    for (const o of ing.o) {
      assert.ok([...MAGASINS, 'other'].includes(o[0]), `${id} : magasin inconnu ${o[0]}`);
      assert.ok(o[2] > 0 && o[3] > 0, `${id} chez ${o[0]} : paquet ou prix invalide`);
      assert.ok(o[4] >= 1 && o[4] <= 5, `${id} chez ${o[0]} : note de qualité hors de 1 à 5`);
    }
  }
  assert.match(D.releve, /^\d{4}-\d{2}$/, 'mois de relevé des prix illisible');
});

test('données : le CSV garde les virgules entre guillemets', () => {
  const [l] = parseCSV('ingredient,magasin,produit\nrice,lidl,"Riz, basmati ""bio"""\n');
  assert.deepEqual(l, { ingredient: 'rice', magasin: 'lidl', produit: 'Riz, basmati "bio"' });
});

test('données : un ingrédient inconnu dans les prix est refusé', () => {
  const csv = lire('repas/data/prix.csv') + 'licorne,lidl,Licorne,100,1,3,,vu,2026-12\n';
  assert.throws(() => construire(JSON.parse(lire('repas/data/ingredients.json')), csv, JSON.parse(lire('repas/data/recettes.json'))));
});

test('allergies : chaque marqueur d\'allergène est couvert par la liste correspondante', () => {
  const lien = { egg: 'egg', fish: 'fish', dairy: 'lactose' };
  for (const [id, ing] of Object.entries(D.I)) for (const f of ing.fl) if (lien[f])
    assert.ok(D.ALG[lien[f]].includes(id), `${id} est marqué ${f} mais absent de l'allergie ${lien[f]}`);
});

for (const a of Object.keys(D.ALG)) test(`allergies : jamais de ${a} dans la semaine, sur ${GRAINES.length} semaines`, () => {
  for (const g of GRAINES) {
    const { plats } = semaine({ adults: 2, kids: 1, allergy: [a], budget: 200 }, g);
    assert.ok(plats.length > 0, 'semaine vide');
    for (const r of plats) for (const [id] of r.i) assert.ok(!D.ALG[a].includes(id), `graine ${g} : ${r.id} contient ${id} (${a})`);
  }
});

const VIANDE = id => D.I[id].fl.includes('meat'), POISSON = id => D.I[id].fl.includes('fish');
const ANIMAL = id => ['meat', 'fish', 'dairy', 'egg', 'honey'].some(f => D.I[id].fl.includes(f));
for (const [diet, interdit] of [['vegan', ANIMAL], ['veg', id => VIANDE(id) || POISSON(id)], ['pesc', VIANDE]])
  test(`régime ${diet} respecté`, () => {
    for (const g of GRAINES) for (const r of semaine({ adults: 2, diet, budget: 200 }, g).plats)
      for (const [id] of r.i) assert.ok(!interdit(id), `graine ${g} : ${r.id} contient ${id}`);
  });

test('magasins : la liste ne contient que les magasins cochés', () => {
  for (const stores of [['lidl'], ['auchan', 'picard'], ['leclerc', 'aldi'], ['naturalia']]) for (const pmode of ['value', 'cheap', 'quality']) {
    const { M } = semaine({ adults: 2, stores, pmode, budget: 300 });
    for (const it of M.shop().items) {
      const ailleurs = D.I[it.id].o.some(o => stores.includes(o[0]));
      if (ailleurs) assert.ok(stores.includes(it.o[0]), `${it.id} pris chez ${it.o[0]} au lieu de ${stores}`);
    }
  }
});

test('budget : si l\'outil dit « dans le budget », le total le respecte', () => {
  for (const budget of [40, 60, 80, 120]) for (const g of GRAINES.slice(0, 10)) {
    const S = remplir({}, { adults: 2, kids: 2, budget }), M = creerMoteur(D, S);
    M.gen(g);
    if (M.fitBudget()) assert.ok(M.shop().pay <= budget + 1e-9, `budget ${budget}, graine ${g} : ${M.shop().pay}`);
  }
});

test('quantités : un foyer plus grand achète au moins autant de chaque ingrédient', () => {
  for (const g of GRAINES.slice(0, 10)) {
    const seul = semaine({ adults: 1, budget: 999 }, g), famille = remplir({}, { ...seul.S, adults: 2, kids: 2 });
    const Mf = creerMoteur(D, famille), a = seul.M.shop().items, b = Object.fromEntries(Mf.shop().items.map(x => [x.id, x.g]));
    for (const it of a) assert.ok(b[it.id] >= it.g, `graine ${g} : ${it.id} ${b[it.id]} g pour 4 contre ${it.g} g pour 1`);
  }
});

test('portions normales : environ 2 000 kcal par jour pour un adulte', () => {
  const { M, S } = semaine({ adults: 1, budget: 999 });
  const jours = Array(7).fill(0);
  for (const { di, k, r } of M.eatenSlots()) jours[di] += M.macros(r).k * M.yourFactor(r, k, di);
  const moy = jours.reduce((a, b) => a + b) / 7;
  assert.ok(moy > 1700 && moy < 2300, `moyenne ${Math.round(moy)} kcal`);
  assert.equal(S.fit, 0);
});

test('anciens réglages « un seul magasin » repris comme magasin coché', () => {
  const S = remplir({}, { pmode: 'store:lidl', budget: 50 });
  assert.deepEqual(S.stores, ['lidl']);
  assert.equal(S.pmode, 'value');
  assert.equal(S.budget, 50);
});

test('textes : chaque recette a ses étapes en français et en anglais, et un nom anglais', () => {
  for (const r of D.R) {
    assert.ok(ETAPES.fr[r.id]?.length, `étapes FR manquantes : ${r.id}`);
    assert.ok(ETAPES.en[r.id]?.length, `étapes EN manquantes : ${r.id}`);
    assert.ok(EN.rec[r.id], `nom EN manquant : ${r.id}`);
  }
  for (const id in D.I) assert.ok(EN.ing[id], `ingrédient EN manquant : ${id}`);
  for (const k of Object.keys(FR.T)) assert.ok(k in EN.T, `texte EN manquant : ${k}`);
  for (const k of Object.keys(EN.T)) assert.ok(k in FR.T, `texte FR manquant : ${k}`);
});

test('plats demandés : ils restent dans la semaine, même quand le budget oblige à changer des plats', () => {
  for (const must of [['mafe', 'thie'], ['burg', 'pure']]) for (const g of GRAINES.slice(0, 20)) {
    for (const id of must) assert.ok(D.RB[id], `plat inconnu : ${id}`);
    const { S, M, plats } = semaine({ adults: 1, budget: 30, must }, g);
    for (const id of must) if (!S.info.miss.includes(id)) assert.ok(plats.some(r => r.id === id), `graine ${g} : ${id} a disparu (${M.shop().pay})`);
    assert.ok(S.info.miss.length === 0, `graine ${g} : ${S.info.miss} sans place dans une semaine complète`);
  }
});

test('allergies et régimes : aucun repas voulu ne reste vide', () => {
  for (const r of [{ allergy: ['gluten'] }, { diet: 'vegan' }, { allergy: ['lactose', 'egg'] }, { diet: 'vegan', allergy: ['gluten'] }, { oven: 0 }, { nosugar: 1 }, { quick: 1, quickd: 1 }])
    for (const g of GRAINES.slice(0, 5)) {
      const { S } = semaine({ adults: 2, budget: 90, ...r }, g);
      S.plan.forEach((d, i) => { for (const k of ['b', 'l', 'd', 's']) assert.ok(d[k] && (d[k].r || d[k].left), `${JSON.stringify(r)} jour ${i} : ${k} vide`) });
    }
});

test('porc : jamais proposé en halal ni « sans porc »', () => {
  const porc = r => r.i.some(([id]) => D.I[id].fl.includes('pork'));
  assert.ok(D.R.some(porc), 'aucune recette au porc : ce test ne vérifie rien');
  for (const diet of ['halal', 'nopork']) for (const r of D.R.filter(porc))
    assert.ok(!creerMoteur(D, remplir({}, { diet })).allowed(r), `${r.id} proposé en ${diet}`);
});

test('sans four : aucun plat au four, et les plats marqués le disent dans leurs étapes', () => {
  for (const g of GRAINES.slice(0, 10)) for (const r of semaine({ oven: 0 }, g).plats) assert.ok(!r.four, `${r.id} demande un four`);
  for (const r of D.R) if (/\bau four\b|\benfourne/i.test(ETAPES.fr[r.id].join(' ').replace(/ ou au four/g, ''))) assert.ok(r.four, `${r.id} se cuit au four mais n'est pas marqué`);
});

test('collation retirée : sa part va aux autres repas', () => {
  const non = Array(7).fill(0), oui = Array(7).fill(1);
  const { M } = semaine({ budget: 999, meals: { b: oui, l: oui, d: oui, s: non } });
  let k = 0; for (const x of M.eatenSlots()) k += M.macros(x.r).k * M.yourFactor(x.r, x.k, x.di);
  assert.ok(k / 7 > 1850 && k / 7 < 2150, `moyenne ${Math.round(k / 7)} kcal`);
});

test('cantine : les enfants ne sont pas comptés le midi en semaine', () => {
  const M = creerMoteur(D, remplir({}, { adults: 1, kids: 2, canteen: 1 }));
  assert.equal(M.others('l', 2), 0);
  assert.ok(M.others('l', 6) > 0 && M.others('d', 2) > 0);
});

test('restes : ce qui reste des paquets sort de la liste suivante', () => {
  for (const g of GRAINES.slice(0, 10)) {
    const { S, M } = semaine({ adults: 1, budget: 999 }, g), avant = M.shop(), reste = M.restes();
    assert.ok(Object.keys(reste).length, 'aucun reste après une semaine pour une personne');
    for (const id in reste) assert.ok(reste[id] > 0 && !D.PERIME.includes(id), `${id} ne se garde pas`);
    S.stock = reste;
    const apres = M.shop();
    assert.ok(apres.pay <= avant.pay + 1e-9, `graine ${g} : ${apres.pay} avec les restes, ${avant.pay} sans`);
  }
});
