/* Ma semaine de repas : les données (repas/data/) mises dans la forme qu'utilise le moteur.
   Module pur : aucune page, aucun navigateur ; les tests l'utilisent tels quels. */

export const MAGASINS = ['leclerc', 'carrefour', 'intermarche', 'u', 'auchan', 'lidl', 'aldi', 'naturalia', 'picard'];
/* les produits de base qu'on a souvent déjà : ils ne poussent pas un plat plus qu'un autre */
export const STAPLE = ['olive', 'oil', 'spice', 'garlic', 'soy', 'mustard', 'honey', 'whey', 'pb'];
/* part de la journée pour chaque repas : petit-déjeuner, déjeuner, dîner, collation */
export const SHARE = { b: .22, l: .31, d: .31, s: .16 };
/* allergies : les ingrédients à retirer ; les étiquettes restent à vérifier (traces) */
export const ALG = {
  gluten: ['oats', 'pasta', 'semoule', 'bread', 'wrap', 'soy', 'pastry', 'flour'],
  lactose: ['milk', 'skyr', 'fb', 'cheese', 'whey', 'cream', 'butter', 'yogurt', 'pastry', 'choc'],
  nuts: ['pb', 'almond'], egg: ['eggs', 'gfbread'], fish: ['tuna', 'sardine', 'salmon', 'fish'], soy: ['soymilk', 'tofu', 'soy']
};
/* petits-déjeuners et collations « peu sucrés » : sans ces produits */
export const SUCRE = ['honey', 'jam', 'choc', 'compote'];
/* gardés d'une semaine à l'autre : épicerie et surgelés (sauf pain et boîtes entamées), et quelques frais qui tiennent */
export const PERIME = ['bread', 'gfbread', 'wrap', 'tomcan', 'chick', 'beans', 'coco', 'tuna', 'sardine'];
export const TIENT = ['potato', 'onion', 'carrot', 'garlic', 'lemon', 'apple', 'butter', 'eggs', 'cheese'];
/* Leclerc, Carrefour, Intermarché, U, Aldi : prix estimés, à partir du produit courant Auchan (Aldi : Lidl)
   et de l'écart moyen de prix entre enseignes */
export const IDX = { leclerc: ['auchan', .95], carrefour: ['auchan', 1.03], intermarche: ['auchan', 1], u: ['auchan', 1.01], aldi: ['lidl', 1] };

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

/* offres : [magasin, produit, paquet g, prix €, qualité 1-5, note, c = vu / e = estimé] */
export function construire(ingredients, prixCsv, recettes) {
  const I = {};
  for (const [id, x] of Object.entries(ingredients)) {
    const p = x.pour100g;
    I[id] = { n: x.nom, cat: x.rayon, m: [p.kcal, p.proteines, p.glucides, p.lipides], fl: x.marqueurs || [], o: [] };
    if (x.unite) I[id].u = [x.unite.grammes, ...x.unite.en];
  }
  let releve = '';
  for (const l of parseCSV(prixCsv)) {
    if (!I[l.ingredient]) throw new Error('Prix pour un ingrédient inconnu : ' + l.ingredient);
    I[l.ingredient].o.push([l.magasin, l.produit, +l.paquet_g, +l.prix_eur, +l.qualite, l.note, l.source === 'vu' ? 'c' : 'e']);
    if (l.releve > releve) releve = l.releve;
  }
  for (const id in I) {
    const o = I[id].o, base = o.slice();
    for (const [st, [from, k]] of Object.entries(IDX)) {
      const b = base.find(x => x[0] === from && x[4] <= 3) || (st !== 'aldi' && base.find(x => x[0] === 'lidl' && x[4] <= 3));
      if (b) o.push([st, b[1].replace(/\s*\b(Auchan|Milbona|Golden Sun|Very Veggie|Prix Bas)\b/g, '').trim(), b[2], Math.round(b[3] * k * 100) / 100, b[4], 'Estimated from the gap between chains', 'e']);
    }
  }
  const R = recettes.map(r => {
    const o = { id: r.id, t: r.type, n: r.nom, min: r.minutes, i: Object.entries(r.ingredients) };
    if (r.cuisine) o.cu = r.cuisine;
    for (const [k, f] of [['gourmand', 'g'], ['rapide', 'q'], ['sport', 'tr'], ['enfants', 'k'], ['vegetarien', 'veg'], ['four', 'four'], ['sansgluten', 'sg']]) if (r[k]) o[f] = 1;
    for (const [id] of o.i) if (!I[id]) throw new Error(`Recette ${r.id} : ingrédient inconnu ${id}`);
    return o;
  });
  return { I, R, RB: Object.fromEntries(R.map(r => [r.id, r])), releve, STAPLE, SHARE, ALG, SUCRE, PERIME, TIENT };
}
