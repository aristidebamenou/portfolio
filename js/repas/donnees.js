/* Ma semaine de repas : les données (repas/data/) mises dans la forme qu'utilise le moteur.
   Module pur : aucune page, aucun navigateur ; les tests l'utilisent tels quels. */

export const MAGASINS = ['leclerc', 'carrefour', 'intermarche', 'u', 'auchan', 'lidl', 'aldi', 'naturalia', 'picard'];
/* les produits de base qu'on a souvent déjà : ils ne poussent pas un plat plus qu'un autre */
export const STAPLE = ['olive', 'oil', 'spice', 'garlic', 'soy', 'mustard', 'honey', 'whey', 'pb'];
/* part de la journée pour chaque repas : petit-déjeuner, déjeuner, dîner, collation */
export const SHARE = { b: .22, l: .31, d: .31, s: .16 };
/* allergies : les ingrédients à retirer ; les étiquettes restent à vérifier (traces) */
export const ALG = {
  gluten: ['oats', 'pasta', 'semoule', 'bread', 'wrap', 'soy', 'pastry', 'flour', 'lasagna', 'gnocchi', 'bulgur', 'pita', 'noodle', 'muesli'],
  lactose: ['milk', 'skyr', 'fb', 'cheese', 'whey', 'cream', 'butter', 'yogurt', 'pastry', 'choc', 'feta', 'goat', 'reblo', 'mozza', 'parm', 'ricotta', 'pesto', 'chorizo', 'muesli'],
  nuts: ['pb', 'almond', 'pesto', 'muesli'], egg: ['eggs', 'gfbread', 'gnocchi', 'noodle'], fish: ['tuna', 'sardine', 'salmon', 'fish', 'ssalmon', 'shrimp'], soy: ['soymilk', 'tofu', 'soy']
};
/* petits-déjeuners et collations « peu sucrés » : sans ces produits */
export const SUCRE = ['honey', 'jam', 'choc', 'compote'];
/* gardés d'une semaine à l'autre : épicerie et surgelés (sauf pain et boîtes entamées), et quelques frais qui tiennent */
export const PERIME = ['bread', 'gfbread', 'wrap', 'tomcan', 'chick', 'beans', 'coco', 'tuna', 'sardine', 'corn', 'pita', 'gnocchi', 'pesto'];
export const TIENT = ['potato', 'onion', 'carrot', 'garlic', 'lemon', 'apple', 'butter', 'eggs', 'cheese', 'parm', 'squash'];
/* niveau de prix de chaque enseigne (Auchan = 1) : médiane de l'écart sur des milliers de produits au même code-barres
   relevés dans deux enseignes (Open Prices, décembre 2025 à décembre 2026) ; Aldi : supposé au niveau de Lidl.
   Sert à estimer un prix quand une enseigne n'a pas de relevé pour un ingrédient. */
export const NIVEAU = { leclerc: .91, carrefour: 1.02, intermarche: 1, u: 1.07, auchan: 1, lidl: .91, aldi: .91 };

/* CSV simple : virgules, champs entre guillemets possibles ("" pour un guillemet) */
export function parseCSV(txt) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c; continue }
    if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some(x => x !== '')) rows.push(row); row = [] }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row) }
  const [head, ...rest] = rows;
  return rest.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

/* offres : [magasin, produit ('' : le nom de l'ingrédient), paquet g, prix €, qualité 1-5, note,
   source ('r' relevé en magasin, 'c' vu en ligne, 'e' estimé), nombre de relevés, mois du dernier relevé, 1 si vendu au poids] */
const PAS_VRAC = 250;
const bio = o => o[4] >= 4, auKilo = o => o[3] / o[2];
const cts = p => Math.round(p * 100) / 100;

/* une enseigne sans prix relevé ni vu : estimé d'après les autres enseignes et leur niveau de prix */
function estimer(offres) {
  const courants = offres.filter(o => !bio(o) && NIVEAU[o[0]]), out = [];
  const surs = ['r', 'c', 'e'].map(s => courants.filter(o => o[6] === s)).find(l => l.length) || [];
  /* le niveau de référence : le prix au kilo médian, ramené au niveau d'Auchan */
  const l = surs.map(o => [auKilo(o) / NIVEAU[o[0]], o]).sort((a, b) => a[0] - b[0]);
  if (!l.length) return out;
  const bas = l[(l.length - 1) >> 1], o = bas[1], ref = (bas[0] + l[l.length >> 1][0]) / 2;
  for (const st in NIVEAU) if (!courants.some(x => x[0] === st && x[6] !== 'e'))
    out.push([st, '', o[2], Math.max(.01, cts(ref * NIVEAU[st] * o[2])), 3, 'Estimated from the gap between chains', 'e', 0, '', o[9]]);
  return out;
}

export function construire(ingredients, prixCsv, recettes, relevesCsv = '') {
  const I = {};
  for (const [id, x] of Object.entries(ingredients)) {
    const p = x.pour100g;
    I[id] = { n: x.nom, cat: x.rayon, m: [p.kcal, p.proteines, p.glucides, p.lipides], fl: x.marqueurs || [], o: [] };
    if (x.unite) I[id].u = [x.unite.grammes, ...x.unite.en];
  }
  let releve = '';
  const connu = l => { if (!I[l.ingredient]) throw new Error('Prix pour un ingrédient inconnu : ' + l.ingredient); return I[l.ingredient].o };
  for (const l of parseCSV(relevesCsv)) {
    /* au kilo : on achète ce qu'il faut, par pas de 250 g */
    const vrac = l.type === 'kilo' ? 1 : 0, g = vrac ? PAS_VRAC : +l.paquet_g;
    connu(l).push([l.magasin, l.produit, g, cts(l.prix_eur * g / l.paquet_g), +l.qualite, l.type === 'rayon' ? 'Low price in the aisle' : '', 'r', +l.releves, l.dernier, vrac]);
    if (l.dernier > releve) releve = l.dernier;
  }
  for (const l of parseCSV(prixCsv)) {
    const o = connu(l), x = [l.magasin, l.produit, +l.paquet_g, +l.prix_eur, +l.qualite, l.note, l.source === 'vu' ? 'c' : 'e', 0, l.releve, 0];
    /* un prix relevé dans la même enseigne, bio ou non, remplace l'estimation */
    if (x[6] === 'c' || !o.some(y => y[6] === 'r' && y[0] === x[0] && bio(y) === bio(x))) o.push(x);
    if (l.releve > releve) releve = l.releve;
  }
  for (const id in I) {
    const e = estimer(I[id].o);
    I[id].o = [...I[id].o.filter(o => !(o[6] === 'e' && !bio(o) && e.some(x => x[0] === o[0]))), ...e];
  }
  const R = recettes.map(r => {
    const o = { id: r.id, t: r.type, n: r.nom, min: r.minutes, i: Object.entries(r.ingredients) };
    if (r.cuisine) o.cu = r.cuisine;
    for (const [k, f] of [['gourmand', 'g'], ['rapide', 'q'], ['sport', 'tr'], ['enfants', 'k'], ['vegetarien', 'veg'], ['sansgluten', 'sg']]) if (r[k]) o[f] = 1;
    if (r.appareils) o.ap = r.appareils.map(a => a.split('|'));
    if (r.photo) o.ph = r.photo;
    if (r.source) o.src = r.source;
    for (const [id] of o.i) if (!I[id]) throw new Error(`Recette ${r.id} : ingrédient inconnu ${id}`);
    return o;
  });
  return { I, R, RB: Object.fromEntries(R.map(r => [r.id, r])), releve, STAPLE, SHARE, ALG, SUCRE, PERIME, TIENT };
}
