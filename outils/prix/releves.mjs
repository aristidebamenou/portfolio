/* Prix relevés en magasin pour « Ma semaine de repas » : node outils/prix/releves.mjs [--dossier=/chemin] [--jour=AAAA-MM-JJ]
   Lit les exports publics d'Open Prices (Open Food Facts, licence ODbL), garde les 12 derniers mois en France hors promotions,
   et écrit repas/data/prix-releves.csv : une ligne par ingrédient, enseigne et qualité, avec le nombre de relevés et le dernier mois.
   Les produits acceptés pour chaque ingrédient sont choisis à la main dans produits.csv (codes-barres) et categories.csv (vrac).
   --dossier : lire prices.jsonl.gz et locations.jsonl.gz déjà téléchargés. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import readline from 'node:readline';
import { Readable } from 'node:stream';
import { parseCSV } from '../../js/repas/donnees.js';

const ICI = import.meta.dirname, SORTIE = path.join(ICI, '../../repas/data/prix-releves.csv');
const option = n => process.argv.find(a => a.startsWith(`--${n}=`))?.split('=')[1];
const SOURCE = 'https://prices.openfoodfacts.org/data/';
const MIN = 3, MIN_RAYON = 5, ECART = .4, CHER = 1.9;
/* « Carrefour City », « Super U », « Marché U »… : l'enseigne d'après la marque ou le nom du lieu */
const ENSEIGNES = { leclerc: /leclerc/, carrefour: /carrefour/, intermarche: /intermarch/, u: /((super|hyper|march[eé]|express)\s*)?\bu\b( express)?$|^(super|hyper) u|u express|coop[eé]rative u/, auchan: /auchan/, lidl: /^lidl/, aldi: /^aldi/, naturalia: /naturalia/, picard: /picard/ };

const jour = option('jour') || new Date().toISOString().slice(0, 10);
const depuis = `${+jour.slice(0, 4) - 1}${jour.slice(4)}`;
const lireCSV = f => parseCSV(fs.readFileSync(f, 'utf8'));
const mediane = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 };
const groupe = (o, k) => o[k] ??= [];

async function* lignes(nom) {
  const d = option('dossier');
  let flux;
  if (d) flux = fs.createReadStream(path.join(d, nom + '.jsonl.gz'));
  else {
    const r = await fetch(SOURCE + nom + '.jsonl.gz');
    if (!r.ok) throw new Error(`${nom} : réponse ${r.status}`);
    flux = Readable.fromWeb(r.body);
  }
  for await (const l of readline.createInterface({ input: flux.pipe(zlib.createGunzip()) })) if (l) yield JSON.parse(l);
}

const produits = {}, categories = {};
for (const p of lireCSV(path.join(ICI, 'produits.csv'))) groupe(produits, p.code).push(p);
for (const c of lireCSV(path.join(ICI, 'categories.csv'))) groupe(categories, c.categorie).push(c);

const lieux = {};
for await (const l of lignes('locations')) {
  if (l.osm_address_country_code !== 'FR') continue;
  const nom = (l.osm_brand || l.osm_name || '').toLowerCase();
  const e = Object.keys(ENSEIGNES).find(k => ENSEIGNES[k].test(nom));
  if (e) lieux[l.id] = e;
}

/* emballes['rice|lidl'][code] et vrac['carrot|lidl|kilo'] : les relevés { prix, date } */
const emballes = {}, vrac = {};
for await (const r of lignes('prices')) {
  const e = lieux[r.location_id], date = r.date || '';
  if (!e || r.currency !== 'EUR' || r.duplicate_of || r.price_is_discounted || date <= depuis || date > jour) continue;
  const releve = { prix: +r.price, date };
  if (r.type === 'PRODUCT') for (const p of produits[r.product_code] || []) groupe(emballes[`${p.ingredient}|${e}`] ??= {}, p.code).push(releve);
  else for (const c of categories[(r.category_tag || '').split(':').pop()] || []) {
    if ((r.labels_tags || []).includes('en:organic')) continue;
    if (r.price_per !== 'UNIT') groupe(vrac, `${c.ingredient}|${e}|kilo`).push(releve);
    else if (c.piece_g) groupe(vrac, `${c.ingredient}|${e}|piece|${c.piece_g}`).push(releve);
  }
}

const sortie = [];
const ajoute = (ingredient, magasin, type, produit, paquet_g, prix, qualite, l) =>
  sortie.push({ ingredient, magasin, type, produit, paquet_g, prix_eur: prix.toFixed(2), qualite, releves: l.length, dernier: l.map(x => x.date).sort().at(-1).slice(0, 7) });

for (const [cle, codes] of Object.entries(emballes)) {
  const [ingredient, magasin] = cle.split('|');
  const l = Object.entries(codes).map(([code, releves]) => {
    const p = produits[code].find(x => x.ingredient === ingredient), prix = mediane(releves.map(x => x.prix));
    return { p, releves, prix, auKilo: prix / p.paquet_g };
  }).sort((a, b) => a.auKilo - b.auKilo);
  let trouve = false;
  for (const bio of [false, true]) {
    const lot = l.filter(x => (+x.p.qualite >= 4) === bio), bon = lot.find(x => x.releves.length >= MIN);
    /* le produit le moins cher au kilo relevé au moins 3 fois */
    if (bon) { ajoute(ingredient, magasin, 'produit', bon.p.produit, bon.p.paquet_g, bon.prix, bon.p.qualite, bon.releves); trouve = true; continue }
    /* sinon, un prix bas du rayon : le quart le moins cher de tous les relevés */
    const tous = lot.flatMap(x => x.releves.map(r => ({ ...r, auKilo: r.prix / x.p.paquet_g, g: +x.p.paquet_g }))).sort((a, b) => a.auKilo - b.auKilo);
    if (trouve || tous.length < MIN_RAYON || lot.length < 2) continue;
    const n = {}; for (const r of tous) n[r.g] = (n[r.g] || 0) + 1;
    const g = +Object.keys(n).sort((a, b) => n[b] - n[a] || a - b)[0];
    ajoute(ingredient, magasin, 'rayon', '', g, tous[Math.floor((tous.length - 1) / 4)].auKilo * g, bio ? 4 : 3, tous); trouve = true;
  }
}
const meilleurs = {};
for (const [cle, l] of Object.entries(vrac)) {
  const [ingredient, magasin, type, g] = cle.split('|');
  if (l.length >= MIN && l.length > (meilleurs[`${ingredient}|${magasin}`]?.l.length || 0)) meilleurs[`${ingredient}|${magasin}`] = { type, g: g || 1000, l };
}
for (const [cle, { type, g, l }] of Object.entries(meilleurs)) ajoute(...cle.split('|'), type, '', g, mediane(l.map(x => x.prix)), 3, l);

/* un produit bien plus cher que dans les autres enseignes n'est pas représentatif du rayon : on garde l'estimation */
const parQualite = {};
for (const x of sortie) groupe(parQualite, `${x.ingredient}|${+x.qualite >= 4}`).push(x.prix_eur / x.paquet_g);
const gardees = sortie.filter(x => { const l = parQualite[`${x.ingredient}|${+x.qualite >= 4}`]; return l.length < 3 || x.prix_eur / x.paquet_g <= mediane(l) * CHER });

/* garde-fous : un prix qui bouge de plus de 40 % garde l'ancienne valeur ; trop peu de lignes, on ne touche à rien */
const id = x => [x.ingredient, x.magasin, +x.qualite >= 4, ['kilo', 'piece'].includes(x.type)].join('|');
const avant = fs.existsSync(SORTIE) ? Object.fromEntries(lireCSV(SORTIE).map(x => [id(x), x])) : {};
if (gardees.length < Object.keys(avant).length * .8) throw new Error(`Seulement ${gardees.length} prix, contre ${Object.keys(avant).length} avant : fichier inchangé`);
let gardes = 0;
const kg = x => x.prix_eur / x.paquet_g;
const lignesCSV = gardees.map(x => { const a = avant[id(x)]; if (a && Math.abs(kg(x) / kg(a) - 1) > ECART) { gardes++; return a } return x })
  .sort((a, b) => a.ingredient.localeCompare(b.ingredient) || a.magasin.localeCompare(b.magasin) || a.qualite - b.qualite);
const COL = ['ingredient', 'magasin', 'type', 'produit', 'paquet_g', 'prix_eur', 'qualite', 'releves', 'dernier'];
const champ = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
fs.writeFileSync(SORTIE, [COL, ...lignesCSV.map(x => COL.map(c => champ(x[c])))].map(l => l.join(',')).join('\n') + '\n');
console.log(`${lignesCSV.length} prix relevés du ${depuis} au ${jour}, ${gardes} gardés de la version précédente (écart de plus de ${ECART * 100} %)`);
