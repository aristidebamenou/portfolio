/* Ma semaine de repas : menu de la semaine et liste de courses, prix de huit enseignes (Leclerc, Carrefour, Intermarché, Auchan, Lidl, Aldi, Naturalia, Picard). Commun au français et à l'anglais. */
{
/* ---------- INGRÉDIENTS : kcal, protéines, glucides, lipides pour 100 g ; offres : [magasin, produit, paquet g, prix €, qualité 1-5, note, c=vu en ligne / e=estimé] ---------- */
const I={
chicken:{n:'Filets de poulet',cat:'meat',m:[110,23,0,1.5],fl:['meat'],o:[['lidl','Filet de poulet jaune sans peau',1000,9.49,3,'France','c'],['auchan','Filets de poulet blanc Auchan',670,8.99,3,'France','c'],['picard','Filets de poulet surgelés',1000,12.99,3,'Frozen, easy to portion','e'],['naturalia','Filets de poulet bio',300,8.49,5,'Organic, France','e']]},
thigh:{n:'Cuisses de poulet',cat:'meat',m:[150,15,0,10],fl:['meat'],o:[['lidl','Cuisses de poulet',1000,3.99,3,'With bone','e'],['auchan','Cuisses de poulet Prix Bas',1000,3.79,2,'Cheapest line','e'],['naturalia','Cuisses de poulet bio',600,7.49,5,'Organic','e']]},
beef:{n:'Steak haché 5%',cat:'meat',m:[125,21,0,5],fl:['meat'],o:[['lidl','Steaks hachés 5% (2 x 125 g)',250,4.49,3,'','c'],['auchan','Steaks hachés 5% pur bœuf',400,9.55,3,'','c'],['naturalia','Steaks hachés bio façon bouchère',200,5.59,5,'Organic','c'],['picard','10 steaks hachés 5% surgelés',1000,14.95,3,'Frozen','e']]},
eggs:{n:'Œufs',cat:'dairy',m:[143,12.6,0.7,9.5],fl:['egg'],u:[60,'egg','eggs'],o:[['lidl','10 œufs frais bio',600,3.40,4,'Organic','c'],['auchan','18 œufs plein air',1080,4.32,3,'Free range','c'],['naturalia','10 œufs frais bio',600,4.80,5,'Organic','c']]},
tuna:{n:'Thon en conserve',cat:'dry',m:[116,26,0,1],fl:['fish'],o:[['lidl','Thon entier au naturel albacore',265,2.85,3,'In water','c'],['auchan','Thon entier à l\'huile de tournesol',160,1.97,3,'In oil','c'],['naturalia','Thon listao des Açores',160,3.90,5,'Line caught','c']]},
sardine:{n:'Sardines en conserve',cat:'dry',m:[210,24,0,13],fl:['fish'],o:[['lidl','Sardines à l\'huile',135,1.29,3,'','e'],['auchan','Sardines à l\'huile de tournesol',120,0.85,3,'','c'],['naturalia','Sardines à l\'huile d\'olive bio',135,3.99,4,'Organic','c']]},
salmon:{n:'Pavés de saumon',cat:'meat',m:[200,20,0,13],fl:['fish'],o:[['lidl','Pavés de saumon ASC',500,11.49,3,'ASC farmed','c'],['auchan','Filet de saumon',250,5.99,3,'','c'],['picard','2 pavés de saumon Atlantique ASC',300,9.99,4,'Frozen, ASC','c']]},
fish:{n:'Poisson blanc (colin, cabillaud)',cat:'frozen',m:[80,18,0,0.8],fl:['fish'],o:[['lidl','Filets de colin d\'Alaska surgelés',1000,7.49,3,'MSC','e'],['auchan','Filets de cabillaud sans peau surgelés',1000,13.50,3,'','e'],['picard','Filets de cabillaud MSC',1000,15.95,4,'Wild, MSC','e']]},
skyr:{n:'Skyr nature',cat:'dairy',m:[63,11,4,0.2],fl:['dairy'],o:[['lidl','Milbona skyr',450,1.89,3,'Nutri-Score A','c'],['auchan','Skyr nature',850,2.71,3,'','c'],['naturalia','Skyr bio',500,3.49,4,'Organic','e']]},
fb:{n:'Fromage blanc 0%',cat:'dairy',m:[47,7.5,4,0.2],fl:['dairy'],o:[['lidl','Fromage blanc 0%',1000,1.79,3,'','c'],['auchan','Fromage blanc 3%',1000,2.19,3,'A bit more fat','c'],['naturalia','Fromage blanc bio',500,2.49,4,'Organic','e']]},
milk:{n:'Lait demi-écrémé',cat:'dairy',m:[46,3.3,4.8,1.6],fl:['dairy'],o:[['lidl','Lait demi-écrémé 1 L',1000,0.99,3,'','e'],['auchan','Lait demi-écrémé 1 L',1000,0.92,3,'','c'],['naturalia','Lait demi-écrémé bio 1 L',1000,1.55,4,'Organic','e']]},
soymilk:{n:'Boisson soja',cat:'dairy',m:[40,3.3,2.5,1.8],fl:[],o:[['lidl','Boisson soja 1 L',1000,1.15,3,'','e'],['auchan','Boisson soja 1 L',1000,1.29,3,'','e'],['naturalia','Boisson soja bio 1 L',1000,1.99,4,'Organic, French soy','e']]},
tofu:{n:'Tofu nature',cat:'dairy',m:[130,13,2,8],fl:[],o:[['lidl','Tofu nature',400,2.29,3,'','e'],['auchan','Very Veggie tofu nature',250,2.66,3,'','c'],['naturalia','Tofu nature bio',500,3.85,4,'Organic','c']]},
cheese:{n:'Emmental râpé',cat:'dairy',m:[380,28,0,29],fl:['dairy'],o:[['lidl','Emmental français râpé',210,1.89,3,'France','c'],['auchan','Emmental râpé',200,1.66,3,'','c'],['naturalia','Emmental râpé bio',150,3.20,4,'Organic','e']]},
lentil:{n:'Lentilles corail',cat:'dry',m:[340,24,50,2],fl:[],o:[['lidl','Lentilles corail',500,1.69,3,'','e'],['auchan','Lentilles corail',500,1.91,3,'','c'],['naturalia','Lentilles corail bio',500,2.65,4,'Organic','c']]},
lentilv:{n:'Lentilles vertes',cat:'dry',m:[330,25,48,1.5],fl:[],o:[['lidl','Lentilles vertes',500,1.49,3,'','e'],['auchan','Lentilles vertes',500,1.67,3,'','c'],['naturalia','Lentilles vertes bio',500,3.39,4,'Organic','c']]},
chick:{n:'Pois chiches (boîte, égouttés)',cat:'dry',m:[120,7,15,2.5],fl:[],o:[['lidl','Pois chiches 400 g (240 g égouttés)',240,0.79,3,'','e'],['auchan','Pois chiches 530 g (320 g égouttés)',320,1.82,3,'','c'],['naturalia','Pois chiches bio 400 g (240 g égouttés)',240,1.50,4,'Organic','c']]},
beans:{n:'Haricots rouges (boîte, égouttés)',cat:'dry',m:[100,7,14,0.5],fl:[],o:[['lidl','Haricots rouges 400 g (240 g égouttés)',240,0.79,3,'','e'],['auchan','Haricots rouges 500 g (300 g égouttés)',300,1.51,3,'','c'],['naturalia','Haricots rouges bio 400 g (240 g égouttés)',240,1.79,4,'Organic','e']]},
rice:{n:'Riz basmati',cat:'dry',m:[350,8,78,0.6],fl:[],o:[['lidl','Golden Sun riz basmati',1000,2.15,3,'','c'],['auchan','Riz basmati',500,1.49,3,'','c'],['naturalia','Riz basmati complet bio',500,2.99,4,'Wholegrain, organic','c']]},
oats:{n:'Flocons d\'avoine',cat:'dry',m:[370,13,58,7],fl:[],o:[['lidl','Flocons d\'avoine',500,0.84,3,'','c'],['auchan','Flocons d\'avoine',500,0.95,3,'','c'],['naturalia','Petits flocons d\'avoine bio',500,1.99,4,'Organic','c']]},
pasta:{n:'Pâtes',cat:'dry',m:[350,13,66,2],fl:[],o:[['lidl','Pâtes complètes',500,0.95,3,'Wholegrain','e'],['auchan','Serpentini',1500,2.00,2,'White pasta, big pack','c'],['naturalia','Pâtes demi-complètes bio',1000,2.89,4,'Organic','c']]},
semoule:{n:'Semoule (couscous)',cat:'dry',m:[360,12,72,1.5],fl:[],o:[['lidl','Semoule moyenne',1000,1.39,3,'','e'],['auchan','Semoule fine qualité supérieure',500,1.01,3,'','c'],['naturalia','Semoule complète bio',500,2.49,4,'Organic','e']]},
bread:{n:'Pain complet tranché',cat:'dry',m:[250,9,42,3.5],fl:[],o:[['lidl','Pain complet tranché',750,1.60,3,'','c'],['auchan','Pain de mie complet grandes tranches',825,1.87,3,'','c'],['naturalia','Pain de mie complet bio sans sucres ajoutés',500,2.99,4,'Organic, no added sugar','c']]},
wrap:{n:'Tortillas de blé',cat:'dry',m:[300,8,50,7],fl:[],o:[['lidl','6 tortillas',370,1.29,3,'','e'],['auchan','8 tortillas',320,1.69,3,'','e']]},
potato:{n:'Pommes de terre',cat:'veg',m:[80,2,17,0.1],fl:[],o:[['lidl','Pommes de terre, filet 2,5 kg',2500,2.99,3,'','e'],['auchan','Pommes de terre vrac (1 kg)',1000,2.49,3,'','c'],['naturalia','Pommes de terre bio (1 kg)',1000,2.79,4,'Organic','c']]},
sweet:{n:'Patates douces',cat:'veg',m:[86,1.6,20,0.1],fl:[],o:[['lidl','Patates douces (1 kg)',1000,2.79,3,'','c'],['auchan','Patates douces (1 kg)',1000,2.99,3,'','e'],['naturalia','Patates douces bio (1 kg)',1000,4.99,4,'Organic','c']]},
plantain:{n:'Bananes plantain',cat:'veg',m:[122,1.3,32,0.4],fl:[],o:[['auchan','Bananes plantain (1 kg)',1000,2.99,3,'Not always ripe','e'],['other','Bananes plantain, épicerie africaine (1 kg)',1000,2.50,4,'Riper, more choice','e']]},
attieke:{n:'Attiéké',cat:'dry',m:[160,1,38,0.5],fl:[],o:[['other','Attiéké, épicerie africaine',500,2.50,4,'Fresh or frozen','e'],['auchan','Attiéké, rayon produits du monde',500,2.99,3,'Not in every store','e']]},
banana:{n:'Bananes',cat:'veg',m:[90,1.1,21,0.3],fl:[],o:[['lidl','Bananes (1 kg)',1000,1.99,3,'Often on promo near 1 €','c'],['auchan','Bananes (1 kg)',1000,1.99,3,'','c'],['naturalia','Bananes bio (1 kg)',1000,1.99,4,'Organic','c']]},
apple:{n:'Pommes',cat:'veg',m:[52,0.3,14,0.2],fl:[],o:[['lidl','Pommes (1 kg)',1000,1.99,3,'','c'],['auchan','Pommes (1 kg)',1000,3.99,3,'','c'],['naturalia','Pommes bio (1 kg)',1000,1.99,4,'Organic','c']]},
berries:{n:'Fruits rouges surgelés',cat:'frozen',m:[45,1,9,0.3],fl:[],o:[['lidl','Fruits rouges surgelés',750,2.99,3,'','e'],['auchan','Fruits rouges surgelés',500,2.79,3,'','e'],['picard','Mélange de fruits rouges',500,4.20,4,'','e']]},
broc:{n:'Brocolis surgelés',cat:'frozen',m:[30,3,3,0.4],fl:[],o:[['lidl','Brocolis en fleurettes',1000,2.19,3,'','e'],['auchan','Brocolis en fleurettes',900,2.29,3,'Some stems','e'],['picard','Brocolis en fleurettes',1000,3.95,4,'','e']]},
spin:{n:'Épinards surgelés',cat:'frozen',m:[25,3,1.5,0.4],fl:[],o:[['lidl','Épinards en branches',1000,1.79,3,'','e'],['auchan','Épinards en branches',1000,1.99,3,'','e'],['picard','Épinards en branches',1000,3.30,4,'','e']]},
gbeans:{n:'Haricots verts surgelés',cat:'frozen',m:[30,2,4,0.2],fl:[],o:[['lidl','Haricots verts extra-fins',1000,2.29,3,'','e'],['auchan','Haricots verts extra-fins déjà cuits',750,1.65,3,'Ready in 3 min','c'],['picard','Haricots verts extra-fins',1000,4.25,4,'Grown in France','e']]},
onion:{n:'Oignons',cat:'veg',m:[40,1.1,9,0.1],fl:[],o:[['lidl','Oignons (1 kg)',1000,1.49,3,'','e'],['auchan','Oignons (1 kg)',1000,1.69,3,'','e'],['naturalia','Oignons bio (1 kg)',1000,3.50,4,'Organic','e']]},
tomcan:{n:'Tomates concassées (boîte)',cat:'dry',m:[22,1.2,3.5,0.2],fl:[],o:[['lidl','Tomates concassées',400,0.65,3,'','e'],['auchan','Tomates entières pelées',240,0.93,3,'Small can','c'],['naturalia','Tomates concassées bio',400,1.79,4,'Organic','e']]},
tompaste:{n:'Concentré de tomate',cat:'dry',m:[80,4.5,14,0.5],fl:[],o:[['lidl','Double concentré de tomate',140,0.69,3,'','e'],['auchan','Double concentré de tomate',140,0.75,3,'','e'],['naturalia','Concentré de tomate bio',200,1.69,4,'Organic','e']]},
carrot:{n:'Carottes',cat:'veg',m:[36,0.8,7,0.2],fl:[],o:[['lidl','Carottes (1 kg)',1000,1.25,3,'','c'],['auchan','Carottes',750,1.89,3,'','c'],['naturalia','Carottes bio (1 kg)',1000,2.29,4,'Organic','c']]},
zuc:{n:'Courgettes',cat:'veg',m:[17,1.2,2,0.3],fl:[],o:[['lidl','Courgettes (1 kg)',1000,1.94,3,'','c'],['auchan','Courgettes (1 kg)',1000,1.99,3,'','c'],['naturalia','Courgettes bio (1 kg)',1000,4.49,4,'Organic','c']]},
pepper:{n:'Poivrons',cat:'veg',m:[26,1,5,0.3],fl:[],o:[['lidl','3 poivrons',500,1.99,3,'','e'],['auchan','Poivrons (500 g)',500,2.49,3,'','e'],['naturalia','Poivrons rouges bio (1 kg)',1000,7.99,4,'Organic','c']]},
lemon:{n:'Citrons',cat:'veg',m:[30,1,6,0.3],fl:[],o:[['lidl','Citrons, filet 500 g',500,0.99,3,'','c'],['auchan','Citrons vrac (1 kg)',1000,4.79,3,'','c'],['naturalia','Citrons bio (500 g)',500,2.95,4,'Organic','e']]},
avocado:{n:'Avocats',cat:'veg',m:[160,2,2,15],fl:[],u:[150,'avocado','avocados'],o:[['lidl','Avocat',150,0.76,3,'','c'],['auchan','Avocat',150,0.99,3,'','e'],['naturalia','Avocat bio',150,1.74,4,'Organic','c']]},
garlic:{n:'Ail et gingembre',cat:'veg',m:[130,6,28,0.5],fl:[],o:[['lidl','Ail + gingembre',100,1.20,3,'','e'],['auchan','Ail + gingembre',100,1.29,3,'','e']]},
olive:{n:'Huile d\'olive',cat:'dry',m:[900,0,0,100],fl:[],o:[['lidl','Huile d\'olive vierge extra 75 cl',750,7.47,3,'','c'],['auchan','Huile d\'olive vierge extra 1 L',1000,9.87,3,'Spain','c'],['naturalia','Huile d\'olive vierge extra bio 75 cl',750,19.99,5,'Organic','c']]},
oil:{n:'Huile de tournesol',cat:'dry',m:[900,0,0,100],fl:[],o:[['lidl','Huile de tournesol 1 L',1000,1.79,3,'','e'],['auchan','Huile de tournesol 3 L',3000,4.86,3,'','c']]},
pb:{n:'Pâte d\'arachide / beurre de cacahuète',cat:'dry',m:[600,25,15,50],fl:[],o:[['lidl','Beurre de cacahuète',500,2.40,3,'','c'],['auchan','Peanut butter',500,4.95,3,'','c'],['naturalia','Beurre de cacahuètes bio',500,8.35,4,'Organic','c'],['other','Pâte d\'arachide, épicerie africaine',500,3.50,4,'Best for mafé','e']]},
almond:{n:'Amandes',cat:'dry',m:[600,21,7,52],fl:[],o:[['lidl','Amandes décortiquées',500,4.89,3,'USA','c'],['auchan','Amandes',100,1.44,3,'Small pack','c'],['naturalia','Amandes bio',200,4.99,4,'Organic','e']]},
honey:{n:'Miel',cat:'dry',m:[320,0,80,0],fl:['honey'],o:[['lidl','Miel liquide',500,3.49,3,'','e'],['auchan','Miel liquide',500,3.74,3,'','c']]},
coco:{n:'Lait de coco',cat:'dry',m:[180,1.5,3,18],fl:[],o:[['lidl','Lait de coco 400 ml',400,1.19,3,'','e'],['auchan','Lait de coco 400 ml',400,1.39,3,'','e'],['naturalia','Lait de coco bio 400 ml',400,2.49,4,'Organic','e']]},
soy:{n:'Sauce soja',cat:'dry',m:[60,8,6,0],fl:[],o:[['lidl','Sauce soja',150,1.29,3,'','e'],['auchan','Sauce soja',150,1.49,3,'','e']]},
mustard:{n:'Moutarde de Dijon',cat:'dry',m:[150,7,5,11],fl:[],o:[['lidl','Moutarde de Dijon',200,0.89,3,'','e'],['auchan','Moutarde de Dijon forte',440,1.24,3,'','c'],['naturalia','Moutarde de Dijon bio',350,3.19,4,'Organic','c']]},
spice:{n:'Épices (cumin, paprika, curry, piment)',cat:'dry',m:[0,0,0,0],fl:[],o:[['lidl','Pot d\'épices',40,1.29,3,'','e'],['auchan','Pot d\'épices',40,1.49,3,'','e']]},
cream:{n:'Crème fraîche',cat:'dairy',m:[290,2.4,3,30],fl:['dairy'],o:[['lidl','Crème fraîche épaisse 30 %',200,1.15,3,'','e'],['auchan','Crème fraîche épaisse',200,1.25,3,'','e'],['naturalia','Crème fraîche épaisse bio',200,2.49,4,'Organic','e']]},
butter:{n:'Beurre',cat:'dairy',m:[740,0.7,0.6,82],fl:['dairy'],o:[['lidl','Beurre doux',250,2.39,3,'','e'],['auchan','Beurre doux',250,2.49,3,'','e'],['naturalia','Beurre doux bio',250,3.79,4,'Organic','e']]},
yogurt:{n:'Yaourts nature',cat:'dairy',m:[60,4,5,2.5],fl:['dairy'],o:[['lidl','16 yaourts nature',2000,2.29,3,'','e'],['auchan','8 yaourts nature',1000,1.35,3,'','e'],['naturalia','4 yaourts nature bio',500,1.99,4,'Organic','e']]},
pastry:{n:'Pâte brisée',cat:'dairy',m:[420,6,45,24],fl:[],o:[['lidl','Pâte brisée',230,0.89,3,'','e'],['auchan','Pâte brisée',230,0.95,3,'','e'],['naturalia','Pâte brisée bio',230,2.49,4,'Organic','e']]},
jam:{n:'Confiture',cat:'dry',m:[250,0.4,60,0],fl:[],o:[['lidl','Confiture de fraises',450,1.89,3,'','e'],['auchan','Confiture de fraises',370,1.79,3,'','e'],['naturalia','Confiture de fraises bio',360,3.69,4,'Organic','e']]},
compote:{n:'Compote de pommes',cat:'dry',m:[60,0.3,14,0],fl:[],o:[['lidl','4 compotes pomme sans sucres ajoutés',400,1.19,3,'','e'],['auchan','8 compotes de pommes',800,2.15,3,'','e'],['naturalia','4 compotes pomme bio',400,2.29,4,'Organic','e']]},
choc:{n:'Chocolat noir',cat:'dry',m:[550,7,40,40],fl:[],o:[['lidl','Chocolat noir 72 %',100,1.15,3,'','e'],['auchan','Chocolat noir',100,1.09,3,'','e'],['naturalia','Chocolat noir bio',100,2.79,4,'Organic','e']]},
mush:{n:'Champignons de Paris',cat:'veg',m:[22,3,0.5,0.3],fl:[],o:[['lidl','Champignons de Paris',500,1.99,3,'','e'],['auchan','Champignons de Paris',500,2.29,3,'','e'],['naturalia','Champignons de Paris bio',250,2.49,4,'Organic','e']]},
leek:{n:'Poireaux',cat:'veg',m:[30,1.5,5,0.3],fl:[],o:[['lidl','Poireaux (1 kg)',1000,1.99,3,'','e'],['auchan','Poireaux (1 kg)',1000,2.49,3,'','e'],['naturalia','Poireaux bio (1 kg)',1000,3.99,4,'Organic','e']]},
tomato:{n:'Tomates',cat:'veg',m:[18,0.9,3,0.2],fl:[],o:[['lidl','Tomates (1 kg)',1000,2.49,3,'','e'],['auchan','Tomates (1 kg)',1000,2.99,3,'','e'],['naturalia','Tomates bio (1 kg)',1000,4.99,4,'Organic','e']]},
lettuce:{n:'Salade verte',cat:'veg',m:[15,1.3,1.5,0.2],fl:[],o:[['lidl','Laitue',300,0.99,3,'','e'],['auchan','Laitue',300,1.09,3,'','e'],['naturalia','Laitue bio',300,1.79,4,'Organic','e']]},
peas:{n:'Petits pois surgelés',cat:'frozen',m:[80,5.5,10,0.4],fl:[],o:[['lidl','Petits pois',1000,1.99,3,'','e'],['auchan','Petits pois',1000,2.19,3,'','e'],['picard','Petits pois extra-fins',1000,3.95,4,'','e']]},
whey:{n:'Whey protéine',cat:'dry',m:[380,80,6,5],fl:['dairy'],o:[['other','Whey isolate (Decathlon)',900,29.99,4,'','e']]}
};
const STAPLE=['olive','oil','spice','garlic','soy','mustard','honey','whey','pb'];

/* ---------- RECETTES : une portion adulte, en grammes ---------- */
const R=[
/* breakfasts */
{id:'porr',t:'b',n:'Porridge protéiné banane',min:8,cu:'fr',i:[['oats',90],['milk',300],['whey',30],['banana',120],['pb',15]]},
{id:'skyb',t:'b',n:'Bol skyr, fruits rouges et avoine',min:5,cu:'fr',i:[['skyr',300],['oats',60],['berries',150],['honey',15],['almond',20]]},
{id:'omel',t:'b',n:'Omelette épinards et pain complet',min:10,cu:'fr',i:[['eggs',180],['spin',150],['bread',100],['cheese',20],['olive',5]]},
{id:'avot',t:'b',n:'Tartines œuf avocat et fromage blanc',min:10,cu:'fr',i:[['bread',100],['eggs',120],['avocado',75],['fb',150],['lemon',10]]},
{id:'over',t:'b',n:'Overnight oats soja et beurre de cacahuète',min:5,cu:'fr',i:[['oats',90],['soymilk',300],['banana',100],['pb',20],['berries',100]]},
{id:'panc',t:'b',k:1,n:'Pancakes avoine banane',min:15,cu:'fr',g:1,i:[['oats',80],['eggs',120],['banana',100],['milk',100],['honey',15],['skyr',150]]},
/* snacks */
{id:'sban',t:'s',n:'Skyr, banane et miel',min:2,tr:1,i:[['skyr',250],['banana',120],['honey',10]]},
{id:'shak',t:'s',n:'Shake whey, lait, banane, avoine',min:3,tr:1,i:[['whey',30],['milk',300],['banana',120],['oats',30]]},
{id:'stun',t:'s',n:'Pain complet et thon',min:3,tr:1,i:[['bread',80],['tuna',100],['mustard',5]]},
{id:'seg',t:'s',n:'Œufs durs et banane',min:10,tr:1,i:[['eggs',120],['banana',120]]},
{id:'sfb',t:'s',n:'Fromage blanc, fruits rouges, avoine',min:3,i:[['fb',250],['berries',100],['oats',30]]},
{id:'sapp',t:'s',n:'Pomme et amandes',min:1,i:[['apple',150],['almond',30]]},
{id:'shum',t:'s',n:'Houmous maison et pain',min:5,i:[['chick',120],['olive',10],['lemon',15],['garlic',3],['bread',60]]},
/* mains */
{id:'mafe',t:'m',n:'Mafé de poulet',min:40,cu:'af',i:[['chicken',180],['pb',35],['tompaste',20],['tomcan',100],['onion',80],['carrot',100],['rice',100],['oil',5],['spice',3]]},
{id:'yassa',t:'m',n:'Poulet yassa',min:45,cu:'af',i:[['thigh',250],['onion',200],['lemon',60],['mustard',15],['oil',10],['rice',100],['spice',2]]},
{id:'atti',t:'m',n:'Attiéké et poisson braisé',min:25,cu:'af',i:[['fish',220],['attieke',250],['pepper',80],['onion',60],['oil',10],['lemon',30],['spice',2]]},
{id:'allo',t:'m',n:'Alloco, œufs et haricots rouges',min:25,cu:'af',g:1,veg:1,i:[['plantain',250],['eggs',120],['beans',200],['onion',50],['tomcan',100],['oil',15],['spice',2]]},
{id:'joll',t:'m',n:'Riz jollof au poulet',min:40,cu:'af',i:[['rice',110],['chicken',170],['tompaste',25],['tomcan',150],['pepper',80],['onion',80],['oil',10],['gbeans',100],['spice',3]]},
{id:'thie',t:'m',n:'Thiéboudienne express',min:40,cu:'af',i:[['fish',200],['rice',110],['tompaste',25],['carrot',100],['zuc',100],['onion',60],['oil',10],['spice',3]]},
{id:'pbra',t:'m',n:'Poulet braisé et alloco',min:40,cu:'af',g:1,i:[['thigh',250],['plantain',250],['onion',50],['lemon',30],['oil',15],['spice',3]]},
{id:'rhar',t:'m',n:'Riz, haricots rouges et plantain',min:30,cu:'af',veg:1,i:[['beans',250],['rice',90],['plantain',150],['tomcan',100],['onion',50],['oil',10],['spice',2]]},
{id:'saum',t:'m',n:'Saumon, patate douce et brocolis',min:30,cu:'fr',i:[['salmon',150],['sweet',300],['broc',200],['olive',5],['lemon',15]]},
{id:'bowl',t:'m',n:'Bowl poulet, riz, brocolis, sauce soja',min:20,cu:'as',q:1,i:[['chicken',180],['rice',100],['broc',200],['soy',15],['honey',10],['garlic',5],['oil',5]]},
{id:'bolo',t:'m',k:1,n:'Pâtes bolognaise au bœuf 5%',min:25,cu:'it',g:1,i:[['pasta',120],['beef',150],['tomcan',200],['onion',60],['carrot',60],['cheese',20],['olive',5]]},
{id:'chil',t:'m',n:'Chili con carne',min:30,cu:'mx',g:1,i:[['beef',130],['beans',200],['rice',90],['tomcan',150],['onion',60],['pepper',80],['spice',4]]},
{id:'dal',t:'m',n:'Dal de lentilles corail au coco',min:25,cu:'in',veg:1,i:[['lentil',100],['coco',80],['tomcan',150],['onion',60],['spin',150],['rice',80],['spice',3],['garlic',5]]},
{id:'curr',t:'m',n:'Curry de pois chiches et épinards',min:25,cu:'in',veg:1,i:[['chick',250],['coco',60],['tomcan',150],['spin',150],['onion',60],['rice',90],['spice',3]]},
{id:'wrap',t:'m',k:1,n:'Wraps poulet, crudités, sauce fromage blanc',min:15,cu:'mx',q:1,i:[['wrap',120],['chicken',150],['fb',60],['carrot',80],['avocado',50],['spice',2]]},
{id:'tort',t:'m',k:1,n:'Tortilla de pommes de terre et haricots verts',min:30,cu:'fr',veg:1,i:[['eggs',240],['potato',300],['onion',60],['oil',10],['gbeans',150]]},
{id:'cous',t:'m',k:1,n:'Couscous poulet et légumes',min:35,cu:'na',i:[['semoule',100],['chicken',170],['chick',100],['carrot',100],['zuc',150],['onion',50],['tompaste',15],['oil',5],['spice',4]]},
{id:'pois',t:'m',n:'Poisson blanc, riz, haricots verts au citron',min:20,cu:'fr',q:1,i:[['fish',220],['rice',100],['gbeans',200],['olive',10],['lemon',30]]},
{id:'burg',t:'m',k:1,n:'Burger maison et frites au four',min:35,cu:'fr',g:1,i:[['beef',150],['potato',300],['cheese',25],['bread',80],['onion',30],['oil',10]]},
{id:'lenv',t:'m',n:'Lentilles vertes, œufs mollets et carottes',min:30,cu:'fr',veg:1,i:[['lentilv',100],['eggs',120],['carrot',120],['onion',60],['olive',10],['bread',60],['mustard',5]]},
{id:'sard',t:'m',n:'Pâtes aux sardines et tomates',min:15,cu:'it',q:1,i:[['pasta',110],['sardine',100],['tomcan',150],['garlic',5],['olive',5],['lemon',10]]},
{id:'tofu',t:'m',n:'Tofu sauté, légumes et riz',min:20,cu:'as',q:1,veg:1,i:[['tofu',200],['rice',90],['broc',150],['pepper',80],['soy',15],['oil',10],['garlic',5]]},
/* repas de famille, à la française */
{id:'tart',t:'b',k:1,n:'Tartines beurre, confiture et lait',min:5,cu:'fr',i:[['bread',80],['butter',10],['jam',25],['milk',250]]},
{id:'yaob',t:'b',k:1,n:'Yaourt, banane et flocons d\'avoine',min:3,cu:'fr',i:[['yogurt',250],['banana',100],['oats',30],['honey',10]]},
{id:'gout',t:'s',k:1,n:'Pain et chocolat',min:1,i:[['bread',60],['choc',20]]},
{id:'ycom',t:'s',k:1,n:'Yaourt et compote',min:1,i:[['yogurt',125],['compote',100]]},
{id:'parm',t:'m',k:1,g:1,n:'Hachis parmentier',min:45,cu:'fr',i:[['beef',130],['potato',300],['milk',60],['butter',10],['cheese',20],['onion',40]]},
{id:'gthon',t:'m',k:1,n:'Gratin de pâtes au thon',min:30,cu:'fr',i:[['pasta',110],['tuna',90],['tomcan',100],['cream',40],['cheese',30]]},
{id:'prot',t:'m',k:1,n:'Poulet rôti, pommes de terre et haricots verts',min:50,cu:'fr',i:[['thigh',250],['potato',250],['gbeans',150],['garlic',5],['olive',10]]},
{id:'soup',t:'m',k:1,n:'Soupe de légumes et tartines au fromage',min:35,cu:'fr',i:[['carrot',150],['potato',150],['zuc',150],['leek',100],['onion',60],['bread',80],['cheese',30]]},
{id:'quic',t:'m',g:1,n:'Quiche aux poireaux et salade verte',min:45,cu:'fr',i:[['pastry',80],['leek',150],['eggs',100],['cream',50],['cheese',20],['lettuce',60],['olive',5]]},
{id:'rcan',t:'m',k:1,q:1,n:'Riz sauté au poulet, œufs et petits pois',min:20,cu:'as',i:[['rice',100],['chicken',120],['eggs',60],['peas',100],['soy',10],['oil',10]]},
{id:'pcre',t:'m',k:1,n:'Poulet à la crème, champignons et riz',min:30,cu:'fr',i:[['chicken',170],['mush',150],['cream',50],['onion',40],['rice',90]]},
{id:'rata',t:'m',n:'Ratatouille, œufs au plat et semoule',min:35,cu:'fr',i:[['zuc',150],['pepper',100],['tomcan',150],['onion',60],['eggs',120],['semoule',80],['olive',10]]},
{id:'psau',t:'m',k:1,q:1,n:'Pâtes au saumon et à la crème',min:20,cu:'fr',i:[['pasta',110],['salmon',120],['cream',50],['spin',100],['lemon',10]]},
{id:'pure',t:'m',k:1,n:'Steak haché, purée maison et carottes',min:30,cu:'fr',i:[['beef',125],['potato',300],['milk',80],['butter',10],['carrot',120]]},
{id:'boul',t:'m',k:1,n:'Boulettes de bœuf à la tomate et pâtes',min:30,cu:'it',i:[['beef',130],['pasta',110],['tomcan',200],['onion',40],['cheese',15]]},
{id:'nico',t:'m',n:'Salade niçoise',min:25,cu:'fr',i:[['tuna',100],['eggs',120],['potato',200],['gbeans',120],['tomato',150],['olive',10]]},
{id:'omch',t:'m',k:1,q:1,n:'Omelette aux champignons et salade',min:15,cu:'fr',i:[['eggs',180],['mush',150],['cheese',20],['lettuce',60],['bread',80],['olive',5]]},
{id:'ppan',t:'m',k:1,n:'Poisson pané maison et purée',min:30,cu:'fr',i:[['fish',180],['eggs',30],['bread',30],['potato',300],['milk',60],['butter',10]]},
{id:'hlen',t:'m',k:1,n:'Hachis végétarien aux lentilles',min:45,cu:'fr',i:[['lentilv',90],['potato',300],['carrot',100],['onion',40],['milk',60],['cheese',25]]}
];
/* ---------- LANGUES : le français à la racine, l'anglais dans en/repas/ ---------- */
const EN=document.documentElement.lang==='en';
/* textes de la langue de la page : js/repas-fr.js ou js/repas-en.js, chargé avant ce fichier */
const L=window.REPAS_L;
const UNIT_FR={egg:['œuf','œufs'],avocado:['avocat','avocats']};
const T=L.T;
const rn=r=>EN?L.rec[r.id]:r.n;
const inm=id=>EN?L.ing[id]:I[id].n;
const rsteps=r=>L.steps[r.id];
const note=s=>EN||!s?s:(L.note[s]||s);
const unit=(u,n)=>EN?(n>1?u[2]:u[1]):UNIT_FR[u[1]][n>1?1:0];
const STORES={leclerc:'Leclerc',carrefour:'Carrefour',intermarche:'Intermarché',auchan:'Auchan',lidl:'Lidl',aldi:'Aldi',naturalia:'Naturalia',picard:'Picard',other:T.other};
/* Leclerc, Carrefour, Intermarché, Aldi : prix estimés, à partir du produit courant Auchan (Aldi : Lidl) et de l'écart moyen de prix entre enseignes */
const IDX={leclerc:['auchan',.95],carrefour:['auchan',1.03],intermarche:['auchan',1],aldi:['lidl',1]};
for(const id in I){const o=I[id].o,base=o.slice();for(const[st,[from,k]]of Object.entries(IDX)){const b=base.find(x=>x[0]===from&&x[4]<=3)||(st!=='aldi'&&base.find(x=>x[0]==='lidl'&&x[4]<=3));
  if(b)o.push([st,b[1].replace(/\s*\b(Auchan|Milbona|Golden Sun|Very Veggie|Prix Bas)\b/g,'').trim(),b[2],Math.round(b[3]*k*100)/100,b[4],'Estimated from the gap between chains','e'])}}
/* allergies : les ingrédients à retirer ; les étiquettes restent à vérifier (traces) */
const ALG={gluten:['oats','pasta','semoule','bread','wrap','soy','pastry'],lactose:['milk','skyr','fb','cheese','whey','cream','butter','yogurt','pastry','choc'],nuts:['pb','almond'],egg:['eggs'],fish:['tuna','sardine','salmon','fish'],soy:['soymilk','tofu','soy']};
const CATS=T.cats,CUIS=T.cuis,DAYS=T.days,SLOTS=T.slots,DIETS=T.diets,PMODES=T.pmodes;
const SHARE={b:.22,l:.31,d:.31,s:.16};

/* ---------- ÉTAT : gardé dans ce navigateur seulement ---------- */
const KEY='repas.v1';
const DEF={step:0,view:'setup',adults:1,kids:0,fit:0,weight:70,goal:0,train:[],meals:{b:[1,1,1,1,1,1,1],l:[1,1,1,1,1,1,1],d:[1,1,1,1,1,1,1],s:[1,1,1,1,1,1,1]},diet:'all',allergy:[],stores:['leclerc','lidl'],unlocked:0,cuis:[],dis:[],must:[],pantry:['olive','oil','spice','garlic','soy','mustard','honey'],budget:80,pmode:'value',gourmand:2,left:1,quick:1,plan:null,ovr:{},done:{},lmode:'aisle',open:{}};
let S;
function load(){let x=null;try{x=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}S=Object.assign(structuredClone(DEF),x||{});
  /* anciens réglages « un seul magasin » : deviennent le choix des magasins */
  if(S.pmode.startsWith('store:')){S.stores=[S.pmode.slice(6)];S.pmode='value'}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- OUTILS ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=new Intl.NumberFormat(EN?'en-GB':'fr-FR',{style:'currency',currency:'EUR'});
const eur=v=>fmt.format(v);
const RB=Object.fromEntries(R.map(r=>[r.id,r]));
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function macros(r){let k=0,p=0;for(const[id,g]of r.i){k+=I[id].m[0]*g/100;p+=I[id].m[1]*g/100}return{k,p}}
function okDiet(r){const fl=new Set(r.i.flatMap(([id])=>I[id].fl));const d=S.diet;
  if(d==='vegan')return!['meat','fish','dairy','egg','honey'].some(f=>fl.has(f));
  if(d==='veg')return!fl.has('meat')&&!fl.has('fish');
  if(d==='pesc')return!fl.has('meat');return true}
function okDis(r){return!r.i.some(([id])=>S.dis.includes(id))}
function okAlg(r){return!r.i.some(([id])=>S.allergy.some(a=>ALG[a].includes(id)))}
/* la whey n'entre dans les plats que si vous en avez déjà */
function allowed(r){return okDiet(r)&&okDis(r)&&okAlg(r)&&(S.pantry.includes('whey')||!r.i.some(([id])=>id==='whey'))}
function target(day){if(!S.fit)return{k:2000,p:60};const tr=S.train.includes(day);return{k:Math.round(S.weight*(tr?34:31)*(1+S.goal/100)),p:Math.round(S.weight*1.8)}}
/* portion normale : un adulte autour de 2 000 kcal par jour, réparties entre les repas */
function normF(r,slot){const m=macros(r).k||1;return Math.min(1.6,Math.max(.6,2000*SHARE[slot]/m))}
function yourFactor(r,slot,day){if(!S.fit)return normF(r,slot);const m=macros(r).k||1;let f=target(day).k*SHARE[slot]/m;return Math.min(1.6,Math.max(.7,f))}
function others(){return Math.max(0,S.adults-1)*.9+S.kids*.6}

/* le produit retenu pour un ingrédient */
function pick(id){const o=I[id].o;
  if(S.ovr[id]!=null&&o[S.ovr[id]])return S.ovr[id];
  const ppk=x=>x[3]/x[2]*1000;
  /* seulement les magasins cochés ; sinon tous */
  let ix=o.map((x,i)=>i).filter(i=>S.stores.includes(o[i][0]));if(!ix.length)ix=o.map((x,i)=>i);
  let best=ix[0];
  if(S.pmode==='quality'){for(const i of ix)if(o[i][4]>o[best][4]||(o[i][4]===o[best][4]&&ppk(o[i])<ppk(o[best])))best=i;return best}
  if(S.pmode==='value'){const mn=Math.min(...ix.map(i=>ppk(o[i])));let bs=-1;for(const i of ix){const v=o[i][4]/Math.pow(ppk(o[i])/mn,1.3);if(v>bs){bs=v;best=i}}return best}
  for(const i of ix)if(ppk(o[i])<ppk(o[best]))best=i;return best}
function costServing(r){let c=0;for(const[id,g]of r.i){if(S.pantry.includes(id))continue;const x=I[id].o[pick(id)];c+=x[3]/x[2]*g}return c}

/* ---------- SEMAINE ---------- */
function eatenSlots(){const out=[];if(!S.plan)return out;S.plan.forEach((d,di)=>{for(const k of['b','l','d','s']){const sl=d[k];if(sl&&!sl.off&&sl.r&&S.meals[k][di])out.push({di,k,r:RB[sl.r],sl})}});return out}
function gen(seed){
  const rnd=rng(seed||Date.now());
  const pool=t=>R.filter(r=>r.t===t&&allowed(r));
  const plan=DAYS.map(()=>({}));
  const used={};
  const w=r=>{let x=1;if(S.cuis.length&&S.cuis.includes(r.cu))x*=3;if(S.kids&&r.k)x*=2;if(r.i.some(([id])=>S.pantry.includes(id)&&!STAPLE.includes(id)))x*=1.5;const u=used[r.id]||0;x*=u===0?1:u===1?.05:0;return x};
  const draw=(list,ex)=>{const c=list.filter(r=>!ex||!ex(r));let L=c.map(r=>[r,w(r)]).filter(a=>a[1]>0);if(!L.length)L=c.map(r=>[r,1]);if(!L.length)return null;let t=L.reduce((a,b)=>a+b[1],0)*rnd();for(const[r,x]of L){t-=x;if(t<=0)return r}return L[L.length-1][0]};
  const mains=pool('m');
  /* les dîners d'abord : plats demandés, nombre de dîners gourmands, le week-end en premier */
  const dDays=[0,1,2,3,4,5,6].filter(i=>S.meals.d[i]);
  const gOrder=[4,5,6,2,3,1,0].filter(i=>dDays.includes(i));
  const gSet=new Set(gOrder.slice(0,S.gourmand));
  const must=S.must.map(id=>RB[id]).filter(r=>r&&allowed(r));
  const order=[...dDays].sort((a,b)=>gSet.has(b)-gSet.has(a));
  for(const di of order){
    const want=gSet.has(di);
    let mi=must.findIndex(m=>!!m.g===want);if(mi<0&&must.length>=order.length-order.indexOf(di))mi=0;
    let r=mi>=0?must.splice(mi,1)[0]:null;
    if(!r)r=draw(mains,x=>!!x.g!==want)||draw(mains);
    if(r){used[r.id]=(used[r.id]||0)+1;plan[di].d={r:r.id}}
  }
  /* déjeuners */
  for(let di=0;di<7;di++){
    if(!S.meals.l[di])continue;
    const prev=di>0?plan[di-1].d:null;
    if(S.left&&prev&&prev.r&&S.meals.d[di-1]){plan[di].l={r:prev.r,left:1};continue}
    const quick=S.quick&&di<5;
    const r=draw(mains,x=>(quick&&x.min>20)||!!x.g)||draw(mains);
    if(r){used[r.id]=(used[r.id]||0)+1;plan[di].l={r:r.id}}
  }
  /* petits-déjeuners : 2 ou 3 qui tournent */
  const bs=pool('b');const bpick=[];for(let i=0;i<3&&bs.length;i++){const r=draw(bs,x=>bpick.includes(x));if(r){bpick.push(r);used[r.id]=0}}
  for(let di=0;di<7;di++)if(S.meals.b[di]&&bpick.length){let r=bpick[di%bpick.length];if(r.g&&di<5)r=bpick.find(x=>!x.g)||r;plan[di].b={r:r.id}}
  /* collations */
  const ss=pool('s');
  for(let di=0;di<7;di++)if(S.meals.s[di]&&ss.length){const tr=S.train.includes(di);const c=ss.filter(x=>tr?x.tr:true);const r=c[Math.floor(rnd()*c.length)]||ss[0];plan[di].s={r:r.id}}
  S.plan=plan;S.done={};
}
/* courses */
function shop(){
  const need={};
  for(const{di,k,r}of eatenSlots()){
    const f=yourFactor(r,k,di)+others()*normF(r,k);
    for(const[id,g]of r.i){need[id]=(need[id]||0)+g*f}
  }
  const items=[];let pay=0,eat=0;const home=[];
  for(const id in need){
    const ing=I[id];let g=need[id];
    if(ing.u)g=Math.ceil(g/ing.u[0]-.15)*ing.u[0];
    if(S.pantry.includes(id)){home.push(id);continue}
    const oi=pick(id),o=ing.o[oi];
    const packs=Math.max(1,Math.ceil(g/o[2]-.05));
    const p=packs*o[3];pay+=p;eat+=o[3]/o[2]*g;
    items.push({id,g,oi,o,packs,p});
  }
  return{items,pay,eat,home};
}
function fitBudget(){
  for(let it=0;it<40;it++){
    const s=shop();if(s.pay<=S.budget)return true;
    /* le repas frais le plus cher par portion est remplacé par un plat permis moins cher */
    let worst=null;
    S.plan.forEach((d,di)=>['l','d'].forEach(k=>{const sl=d[k];if(!sl||sl.off||sl.left||!sl.r||!S.meals[k][di])return;const c=costServing(RB[sl.r]);if(!worst||c>worst.c)worst={di,k,c}}));
    if(!worst)return false;
    const use={};S.plan.forEach(d=>['l','d'].forEach(k=>{const sl=d[k];if(sl&&!sl.left&&sl.r)use[sl.r]=(use[sl.r]||0)+1}));
    const base=R.filter(r=>r.t==='m'&&allowed(r)&&costServing(r)<worst.c-.05).sort((a,b)=>costServing(a)-costServing(b));
    let cands=base.filter(r=>!use[r.id]);if(!cands.length)cands=base.filter(r=>(use[r.id]||0)<2);
    if(!cands.length)return false;
    const pickR=cands[Math.min(cands.length-1,Math.floor(Math.random()*Math.min(3,cands.length)))];
    setSlot(worst.di,worst.k,pickR.id);
  }
  return shop().pay<=S.budget;
}
function setSlot(di,k,rid){
  S.plan[di][k]={r:rid};
  if(k==='d'&&S.left&&di<6&&S.plan[di+1].l&&S.plan[di+1].l.left)S.plan[di+1].l={r:rid,left:1};
}
function swap(di,k){
  const cur=S.plan[di][k];if(!cur)return;
  const t=k==='b'?'b':k==='s'?'s':'m';
  let c=R.filter(r=>r.t===t&&allowed(r)&&r.id!==cur.r);
  if(k==='s'&&S.train.includes(di))c=c.filter(r=>r.tr);
  if(!c.length)return;
  const r=c[Math.floor(Math.random()*c.length)];
  if(cur.left){S.plan[di][k]={r:r.id}}else setSlot(di,k,r.id);
}

/* ---------- RÉGLAGES, PAS À PAS ---------- */
const STEPS=[
 ()=>`<h2>${T.s0}</h2><p class="sub">${T.s0s}</p>
  <div class="row"><div><b>${T.adults}</b><small>${T.adultsS}</small></div>${stp('adults',1,8)}</div>
  <div class="row"><div><b>${T.kids}</b><small>${T.kidsS}</small></div>${stp('kids',0,8)}</div>`,
 ()=>`<h2>${T.s1}</h2><p class="sub">${T.s1s}</p>
  <div class="chips" id="fitc"><button type="button" class="chip" data-v="0" aria-pressed="${!S.fit}">${T.fit0}</button><button type="button" class="chip" data-v="1" aria-pressed="${!!S.fit}">${T.fit1}</button></div>
  ${S.fit?`<div class="row" style="margin-top:12px"><div><b><label for="weight">${T.weight}</label></b><small>kg</small></div><input type="number" id="weight" min="40" max="150" value="${S.weight}"></div>
  <p class="lab">${T.trainL}</p><div class="chips" id="trainc">${DAYS.map((d,i)=>`<button type="button" class="chip" data-i="${i}" aria-pressed="${S.train.includes(i)}">${d}</button>`).join('')}</div>
  <p class="lab">${T.goal}</p><div class="chips" id="goalc">${[0,-10,8].map((v,i)=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${S.goal==v}">${T.goals[i]}</button>`).join('')}</div>
  <p class="hint" id="kcalhint"></p>`:`<p class="hint">${T.fitNo}</p>`}`,
 ()=>`<h2>${T.s2}</h2><p class="sub">${T.s2s}</p>
  <div class="scroll"><div class="grid7"><span></span>${DAYS.map(d=>`<span>${d}</span>`).join('')}
  ${Object.keys(SLOTS).map(k=>`<b>${SLOTS[k]}</b>${DAYS.map((d,i)=>`<button type="button" data-k="${k}" data-i="${i}" aria-pressed="${!!S.meals[k][i]}" aria-label="${SLOTS[k]} ${d}">${S.meals[k][i]?'✓':''}</button>`).join('')}`).join('')}</div></div>
  <div class="row" style="margin-top:12px"><div><b>${T.left}</b><small>${T.leftS}</small></div>${tg('left')}</div>
  <div class="row"><div><b>${T.quick}</b><small>${T.quickS}</small></div>${tg('quick')}</div>`,
 ()=>`<h2>${T.s3}</h2><p class="sub">${T.s3s}</p>
  <p class="lab">${T.algL}</p><div class="chips" id="algc">${Object.entries(T.algs).map(([k,l])=>`<button type="button" class="chip no" data-v="${k}" aria-pressed="${S.allergy.includes(k)}">${l}</button>`).join('')}</div><p class="hint">${T.algH}</p>
  <p class="lab">${T.diet}</p><div class="chips" id="dietc">${Object.entries(DIETS).map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${S.diet===k}">${l}</button>`).join('')}</div>
  <p class="lab">${T.cuisL}</p><div class="chips" id="cuisc">${Object.entries(CUIS).map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${S.cuis.includes(k)}">${l}</button>`).join('')}</div>
  <p class="lab">${T.dis}</p><div class="chips" id="disc">${Object.keys(I).filter(id=>!['spice','oil','olive'].includes(id)).map(id=>`<button type="button" class="chip no" data-v="${id}" aria-pressed="${S.dis.includes(id)}">${esc(inm(id))}</button>`).join('')}</div>
  <p class="lab">${T.must}</p><div class="chips" id="mustc">${R.filter(r=>r.t==='m'&&allowed(r)).map(r=>`<button type="button" class="chip" data-v="${r.id}" aria-pressed="${S.must.includes(r.id)}">${esc(rn(r))}</button>`).join('')}</div>`,
 ()=>`<h2>${T.s4}</h2><p class="sub">${T.s4s}</p>
  <input type="search" id="pq" placeholder="${T.search}" aria-label="${T.search}">
  <div class="pan" id="panl">${Object.entries(CATS).map(([c,l])=>`<h3>${l}</h3><div class="chips">${Object.keys(I).filter(id=>I[id].cat===c).map(id=>`<button type="button" class="chip" data-v="${id}" aria-pressed="${S.pantry.includes(id)}">${esc(inm(id))}</button>`).join('')}</div>`).join('')}</div>`,
 ()=>`<h2>${T.s5}</h2><p class="sub">${T.s5s}</p>
  <div class="row"><div><b><label for="budget">${T.budget}</label></b><small>${T.euros}</small></div><input type="number" id="budget" min="10" max="500" step="5" value="${S.budget}"></div>
  <p class="lab">${T.storesL}</p><div class="chips" id="storec">${Object.keys(STORES).filter(k=>k!=='other').map(k=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${S.stores.includes(k)}">${STORES[k]}</button>`).join('')}</div><p class="hint">${T.storesH}</p>
  <label class="lab" for="pmode">${T.pmode}</label><select id="pmode">${Object.entries(PMODES).map(([k,l])=>`<option value="${k}" ${S.pmode===k?'selected':''}>${l}</option>`).join('')}</select>
  <label class="lab" for="gour">${T.gour}</label><input type="range" id="gour" min="0" max="7" value="${S.gourmand}"><div class="slide"><span>${T.allH}</span><span id="gourl"></span><span>${T.allG}</span></div>
  <button type="button" class="btn big" id="make">${T.make}</button>`
];
function stp(k,mn,mx){return`<div class="stepper" data-k="${k}" data-mn="${mn}" data-mx="${mx}"><button type="button" data-d="-1" aria-label="${T.less}">−</button><output aria-live="polite">${S[k]}</output><button type="button" data-d="1" aria-label="${T.more}">+</button></div>`}
function tg(k){return`<button type="button" class="chip" data-tg="${k}" aria-pressed="${!!S[k]}">${S[k]?T.on:T.off}</button>`}
function renderStep(){
  $('stepbox').innerHTML=STEPS[S.step]();
  $('progbar').style.width=((S.step+1)/STEPS.length*100)+'%';
  $('back').style.visibility=S.step?'visible':'hidden';
  $('next').hidden=S.step===STEPS.length-1;
  hint();
}
function hint(){const h=$('kcalhint');if(h){const rest=[0,1,2,3,4,5,6].find(i=>!S.train.includes(i));const b=target(rest??0);
  if(S.train.length&&rest!=null)h.textContent=T.kTrain(target(S.train[0]).k,b.k,b.p);else h.textContent=T.kRest(S.train.length?target(S.train[0]).k:b.k,b.p)}
  const g=$('gourl');if(g)g.textContent=T.gourl(7-S.gourmand,S.gourmand)}
const tog=(arr,v)=>{const i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1)};
$('stepbox').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const st=b.closest('.stepper');
  if(st){const k=st.dataset.k;S[k]=Math.min(+st.dataset.mx,Math.max(+st.dataset.mn,S[k]+(+b.dataset.d)));st.querySelector('output').textContent=S[k];save();return}
  if(b.dataset.tg){const k=b.dataset.tg;S[k]=S[k]?0:1;b.setAttribute('aria-pressed',!!S[k]);b.textContent=S[k]?T.on:T.off;save();return}
  if(b.id==='make'){make();return}
  const p=b.parentElement.id;
  if(b.dataset.k){const k=b.dataset.k,i=+b.dataset.i;S.meals[k][i]=S.meals[k][i]?0:1;b.setAttribute('aria-pressed',!!S.meals[k][i]);b.textContent=S.meals[k][i]?'✓':'';save();return}
  if(p==='fitc'){S.fit=+b.dataset.v;save();renderStep();return}
  if(p==='trainc'){tog(S.train,+b.dataset.i);S.train.sort();b.setAttribute('aria-pressed',S.train.includes(+b.dataset.i));hint();save();return}
  if(p==='goalc'){S.goal=+b.dataset.v;[...b.parentElement.children].forEach(c=>c.setAttribute('aria-pressed',c===b));hint();save();return}
  if(p==='dietc'){S.diet=b.dataset.v;[...b.parentElement.children].forEach(c=>c.setAttribute('aria-pressed',c===b));save();return}
  const lists={cuisc:'cuis',disc:'dis',mustc:'must',algc:'allergy',storec:'stores'};
  if(lists[p]){tog(S[lists[p]],b.dataset.v);b.setAttribute('aria-pressed',S[lists[p]].includes(b.dataset.v));if(p==='algc'){S.must=S.must.filter(id=>allowed(RB[id]))}if(p==='storec')S.ovr={};save();return}
  if(b.closest('#panl')){tog(S.pantry,b.dataset.v);b.setAttribute('aria-pressed',S.pantry.includes(b.dataset.v));save()}
});
$('stepbox').addEventListener('input',e=>{const t=e.target;
  if(t.id==='weight'){S.weight=Math.min(150,Math.max(40,+t.value||70));hint()}
  if(t.id==='budget')S.budget=Math.max(10,+t.value||80);
  if(t.id==='pmode')S.pmode=t.value;
  if(t.id==='gour'){S.gourmand=+t.value;hint()}
  if(t.id==='pq'){const q=t.value.toLowerCase();document.querySelectorAll('#panl .chip').forEach(c=>c.hidden=q&&!c.textContent.toLowerCase().includes(q))}
  save()});
$('back').onclick=()=>{if(S.step>0){S.step--;renderStep();save()}};
$('next').onclick=()=>{if(S.step<STEPS.length-1){S.step++;renderStep();save();$('stepbox').scrollIntoView({block:'nearest'})}};
function make(){S.ovr={};gen(Date.now());fitBudget();save();renderAll('week')}

/* ---------- VUE SEMAINE ---------- */
function renderWeek(){
  $('regen').parentElement.hidden=!S.plan;
  if(!S.plan){$('days').innerHTML=`<p>${T.finish}</p>`;$('sum').innerHTML='';return}
  const sh=shop();
  const pct=Math.min(100,sh.pay/S.budget*100);
  let pk=0,kk=0;
  $('days').innerHTML=S.plan.map((d,di)=>{
    let k=0,p=0;
    const rows=['b','l','d','s'].map(sk=>{
      const sl=d[sk];
      if(!S.meals[sk][di]||!sl||!sl.r)return`<div class="meal off"><span class="t">${SLOTS[sk]}</span><span class="n"><small>${T.out}</small></span></div>`;
      const r=RB[sl.r];const f=yourFactor(r,sk,di);const m=macros(r);k+=m.k*f;p+=m.p*f;
      return`<div class="meal"><span class="t">${SLOTS[sk]}</span><button type="button" class="n" data-o="${di},${sk}"><b>${esc(rn(r))}${r.g?`<span class="tag">${T.gourmand}</span>`:''}${r.k&&S.kids?`<span class="tag">${T.kidT}</span>`:''}${sl.left?`<span class="tag">${T.leftT}</span>`:''}</b><small>${Math.round(m.k*f)} kcal · ${Math.round(m.p*f)} ${T.protein} · ${sl.left?T.reheat:r.min} min</small></button><button type="button" class="ic" data-s="${di},${sk}" aria-label="${T.swap}" title="${T.swap}">↻</button></div>`}).join('');
    const t=target(di);pk+=p;kk+=k;
    const tr=S.train.includes(di);
    return`<div class="day"><h3><span>${DAYS[di]} ${tr?`<span class="tag">${T.training}</span>`:''}</span><small>${S.fit?`${T.you} ${Math.round(k)} / ${t.k} kcal · ${Math.round(p)} / ${t.p} g`:`${T.you} ${Math.round(k)} kcal · ${Math.round(p)} g`}</small></h3>${rows}</div>`}).join('');
  $('sum').innerHTML=`<div><small>${T.toPay}</small><strong>${eur(sh.pay)}</strong><div class="bar ${sh.pay>S.budget?'over':''}"><i style="width:${pct}%"></i></div><small>${sh.pay>S.budget?T.over(S.budget):T.under(S.budget)}</small></div>
  <div><small>${T.eaten}</small><strong>${eur(sh.eat)}</strong><small>${T.packs}</small></div>
  ${S.fit?`<div><small>${T.protAvg}</small><strong>${Math.round(pk/7)} g</strong><small>${T.target(Math.round(S.weight*1.8))}</small></div>`:`<div><small>${T.kcalAvg}</small><strong>${Math.round(kk/7)} kcal</strong><small>${T.normal}</small></div>`}
  <div><small>${T.household}</small><strong>${S.adults+S.kids}</strong><small>${T.people(S.adults,S.kids)}</small></div>`;
}
$('days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.s){const[di,k]=b.dataset.s.split(',');swap(+di,k);save();renderWeek();return}
  if(b.dataset.o){const[di,k]=b.dataset.o.split(',');openRecipe(+di,k)}});
$('regen').onclick=()=>{gen(Date.now());fitBudget();save();renderWeek()};
$('fitb').onclick=()=>{const ok=fitBudget();save();renderWeek();$('fitb').textContent=ok?T.fit:T.fitFail};

function openRecipe(di,k){
  const sl=S.plan[di][k],r=RB[sl.r];const f=yourFactor(r,k,di),o=others(),m=macros(r);
  let tot=f+o*normF(r,k);const nx=k==='d'&&di<6&&S.plan[di+1].l&&S.plan[di+1].l.left&&S.meals.l[di+1];if(nx)tot+=yourFactor(r,'l',di+1)+o*normF(r,'l');
  $('dt').textContent=rn(r);
  $('ds').textContent=`${DAYS[di]} · ${SLOTS[k]}${r.cu?' · '+CUIS[r.cu]:''}${r.k?' · '+T.kidT:''} · ${r.min} min`+(sl.left?' · '+T.fromYesterday:'');
  const qty=(id,g)=>{const u=I[id].u;if(u){const n=Math.max(1,Math.round(g/u[0]));return n+' '+unit(u,n)}return g>=1000?(g/1000).toFixed(2).replace('.',EN?'.':',')+' kg':Math.round(g/5)*5+' g'};
  $('db').innerHTML=`<div class="mac"><span>${T.portion} <b>${Math.round(m.k*f)} kcal</b></span><span><b>${Math.round(m.p*f)}</b> ${T.protein}</span>${S.fit?`<span>${T.xPortion(f.toFixed(2))}</span>`:''}</div>
  ${nx?`<p class="hint">${T.cookHalf}</p>`:''}<table><tr><td><b>${T.ingr}</b> (${S.adults+S.kids>1?T.forAll:T.forYou})</td><td></td></tr>${r.i.map(([id,g])=>`<tr><td>${esc(inm(id))}${S.pantry.includes(id)?` <span class="tag">${T.atHome}</span>`:''}</td><td>${qty(id,g*tot)}</td></tr>`).join('')}</table>
  ${S.diet==='halal'&&r.i.some(([id])=>I[id].fl.includes('meat'))?`<p class="hint">${T.halalMeat}</p>`:''}
  <h3>${T.steps}</h3><ol>${rsteps(r).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
  $('dlg').showModal();
}
$('dclose').onclick=()=>$('dlg').close();

/* ---------- LISTE DE COURSES ---------- */
const PREVIEW=4;
const stars=q=>'★'.repeat(q)+'☆'.repeat(5-q);
function qtyTxt(it){const ing=I[it.id];if(ing.u){const n=Math.round(it.g/ing.u[0]);return n+' '+unit(ing.u,n)}return it.g>=1000?(it.g/1000).toFixed(1).replace('.',EN?'.':',')+' kg':Math.round(it.g/10)*10+' g'}
function stTag(s){return`<span class="st">${esc(STORES[s])}</span>`}
function itemHTML(it,tick){
  const ing=I[it.id],o=it.o,open=S.open[it.id];
  const ops=ing.o.map((x,i)=>[x,i]).filter(([x,i])=>S.stores.includes(x[0])||i===it.oi);
  const ppk=x=>x[3]/x[2]*1000;
  return`<div class="it${tick&&S.done[it.id]?' done':''}"><div class="top">${tick?`<button type="button" class="tick" data-t="${it.id}" aria-pressed="${!!S.done[it.id]}" aria-label="${esc(inm(it.id))}"></button>`:''}<div class="nm"><b>${esc(inm(it.id))}</b><small>${T.need} ${qtyTxt(it)} · ${it.packs} × ${esc(o[1])}</small><br>${stTag(o[0])} <button type="button" class="cmpb" data-x="${it.id}" aria-expanded="${!!open}">${open?T.hide:T.compare(ops.length)}</button></div>
  <div class="pr"><b>${eur(it.p)}</b><small class="q" aria-label="${o[4]}/5">${stars(o[4])}</small></div></div>
  ${open?`<div class="cmp">${ops.map(([x,i])=>`<button type="button" class="op" data-p="${it.id},${i}" aria-pressed="${i===it.oi}">${stTag(x[0])}<span><b>${esc(x[1])}</b> · ${eur(x[3])}<span class="src">${x[6]==='c'?T.seen:T.est}</span></span><span class="ppk">${eur(ppk(x))}/kg</span><small><span class="q">${stars(x[4])}</span> ${esc(note(x[5])||'')}${i===it.oi?` <span class="tag">${T.chosen}</span>`:''}</small></button>`).join('')}</div>`:''}</div>`}
function renderList(){
  $('pmode2').innerHTML=Object.entries(PMODES).map(([k,l])=>`<option value="${k}" ${S.pmode===k?'selected':''}>${l}</option>`).join('');
  document.querySelectorAll('#lmode .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.m===S.lmode));
  if(!S.plan){$('list').innerHTML=`<p>${T.first}</p>`;$('lsum').innerHTML='';return}
  const sh=shop();
  const by=S.lmode==='store'?it=>it.o[0]:it=>I[it.id].cat;
  const names=S.lmode==='store'?STORES:CATS;
  const groups={};sh.items.forEach(it=>(groups[by(it)]??=[]).push(it));
  const stTot={};sh.items.forEach(it=>stTot[it.o[0]]=(stTot[it.o[0]]||0)+it.p);
  $('lsum').innerHTML=`<div><small>${T.total}</small><strong>${eur(sh.pay)}</strong><div class="bar ${sh.pay>S.budget?'over':''}"><i style="width:${Math.min(100,sh.pay/S.budget*100)}%"></i></div><small>${sh.pay>S.budget?T.over(S.budget):T.under(S.budget)}</small></div>
  <div><small>${T.articles}</small><strong>${sh.items.length}</strong></div>
  <div class="wide"><small>${T.byStore}</small><div class="chips">${Object.entries(stTot).map(([s,v])=>`<span>${stTag(s)} <b>${eur(v)}</b></span>`).join('')}</div><small>${T.pricesD}</small></div>`;
  /* Après l'e-mail : toute la liste sur la page, à cocher en magasin */
  if(S.unlocked){const n=sh.items.filter(it=>S.done[it.id]).length;
    $('list').innerHTML=`<p class="gotn" role="status">${T.gotN(n,sh.items.length)}</p>`+Object.keys(names).filter(g=>groups[g]).map(g=>`<div class="grp"><h3>${esc(names[g])}<small>${eur(groups[g].reduce((a,b)=>a+b.p,0))}</small></h3>${groups[g].map(it=>itemHTML(it,1)).join('')}</div>`).join('')+
    `<div class="lock open"><p>${T.tickP}</p><button type="button" class="btn" id="dl">${T.dl}</button></div>`+(S.diet==='halal'?`<p class="hint">${T.halalList}</p>`:'');return}
  /* Aperçu : les premiers articles seulement ; la liste complète se télécharge en image, après l'e-mail */
  let room=PREVIEW;
  const shown=Object.keys(names).filter(g=>groups[g]).map(g=>{if(room<=0)return'';const its=groups[g].slice(0,room);room-=its.length;
    return`<div class="grp"><h3>${esc(names[g])}<small>${eur(groups[g].reduce((a,b)=>a+b.p,0))}</small></h3>${its.map(itemHTML).join('')}</div>`}).join('');
  const rest=Math.max(0,sh.items.length-PREVIEW);
  $('list').innerHTML=shown+`<div class="lock"><div class="lock-fake" aria-hidden="true"><i></i><i></i><i></i></div><p class="lock-n">${rest?T.lockT(rest):''}</p><p>${T.lockP}</p><button type="button" class="btn" id="dl">${T.dl}</button></div>`+
  (S.diet==='halal'?`<p class="hint">${T.halalList}</p>`:'');
}
$('list').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='dl'){download(b);return}
  if(b.dataset.t){const id=b.dataset.t;S.done[id]=!S.done[id];save();renderList();const f=document.querySelector(`.tick[data-t="${id}"]`);if(f)f.focus();return}
  if(b.dataset.x){S.open[b.dataset.x]=!S.open[b.dataset.x];save();renderList();return}
  if(b.dataset.p){const[id,i]=b.dataset.p.split(',');S.ovr[id]=+i;save();renderList();renderWeek()}});
$('lmode').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.lmode=b.dataset.m;save();renderList()};
$('pmode2').onchange=e=>{S.pmode=e.target.value;S.ovr={};save();renderList();renderWeek()};
/* Image de la liste complète, rangée par magasin : 1080 px de large, couleurs et polices de la charte */
function listPNG(){
  const sh=shop(),cs=getComputedStyle(document.documentElement),v=k=>cs.getPropertyValue(k).trim();
  const C={bg:v('--ink-100'),card:v('--ink-50'),line:v('--ink-200'),ink:v('--ink-900'),mut:v('--ink-600'),green:v('--green-500'),or:v('--orange-500')};
  const F={t:v('--font-title'),b:v('--font-body'),m:v('--font-mono')};
  const g={};sh.items.forEach(it=>(g[it.o[0]]??=[]).push(it));
  const stores=Object.keys(STORES).filter(k=>g[k]);
  const W=1080,P=72,RH=104;
  const H=P+250+stores.reduce((a,k)=>a+96+g[k].length*RH,0)+(sh.home.length?174:0)+150;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const fit=(t,w)=>{if(x.measureText(t).width<=w)return t;while(t&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'};
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  let y=P+56;
  x.fillStyle=C.ink;x.font=`700 60px ${F.t}`;x.fillText(T.imgTitle,P,y);
  x.fillStyle=C.or;x.fillText('.',P+x.measureText(T.imgTitle).width,y);
  y+=56;x.fillStyle=C.green;x.font=`500 26px ${F.m}`;x.fillText(T.imgSub(T.people(S.adults,S.kids),sh.items.length)+' · '+T.pricesS,P,y);
  y+=70;const tp=eur(sh.pay);x.fillStyle=C.ink;x.font=`500 44px ${F.m}`;x.fillText(tp,P,y);
  const tw0=x.measureText(tp).width;x.fillStyle=C.mut;x.font=`400 26px ${F.b}`;x.fillText(T.total,P+tw0+20,y);
  y+=36;
  for(const k of stores){
    y+=72;const tot=g[k].reduce((a,b)=>a+b.p,0);
    x.fillStyle=C.ink;x.font=`700 40px ${F.t}`;x.fillText(STORES[k],P,y);
    x.font=`500 30px ${F.m}`;x.textAlign='right';x.fillText(eur(tot),W-P,y);x.textAlign='left';
    y+=24;
    for(const it of g[k]){
      x.fillStyle=C.card;x.strokeStyle=C.line;x.lineWidth=2;x.beginPath();x.roundRect(P,y,W-2*P,RH-12,16);x.fill();x.stroke();
      x.strokeStyle=C.green;x.lineWidth=3;x.beginPath();x.roundRect(P+28,y+30,32,32,6);x.stroke();
      const pr=eur(it.p);x.fillStyle=C.ink;x.font=`500 32px ${F.m}`;x.textAlign='right';x.fillText(pr,W-P-28,y+58);x.textAlign='left';
      const tw=W-2*P-84-x.measureText(pr).width-56;
      x.font=`600 30px ${F.b}`;x.fillText(fit(inm(it.id),tw),P+84,y+42);
      x.fillStyle=C.mut;x.font=`400 22px ${F.b}`;x.fillText(fit(`${it.packs} × ${it.o[1]} · ${qtyTxt(it)}`,tw),P+84,y+74);
      y+=RH;
    }
  }
  if(sh.home.length){y+=64;x.fillStyle=C.green;x.font=`500 24px ${F.m}`;x.fillText(T.home,P,y);
    x.fillStyle=C.mut;x.font=`400 24px ${F.b}`;let ln='';const words=sh.home.map(inm).join(', ').split(' '),lines=[];
    for(const w of words){const t=ln?ln+' '+w:w;if(x.measureText(t).width>W-2*P&&ln){lines.push(ln);ln=w}else ln=t}lines.push(ln);
    lines.slice(0,2).forEach((l,i)=>x.fillText(i===1&&lines.length>2?fit(l+' …',W-2*P):l,P,y+40+i*34));}
  y=H-P;x.fillStyle=C.line;x.fillRect(P,y-56,W-2*P,2);
  x.fillStyle=C.ink;x.font=`700 30px ${F.t}`;x.fillText('Aristide B',P,y);x.fillStyle=C.or;x.fillText('.',P+x.measureText('Aristide B').width,y);
  x.fillStyle=C.mut;x.font=`500 22px ${F.m}`;x.textAlign='right';x.fillText(EN?'aristidebamenou.github.io/portfolio/en/repas':'aristidebamenou.github.io/portfolio/repas',W-P,y);x.textAlign='left';
  return cv;
}
function saveList(b){
  document.fonts.ready.then(()=>listPNG().toBlob(blob=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=T.file+'.png';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    b.textContent=T.dlDone;setTimeout(()=>{b.textContent=T.dl},1800);
  },'image/png'));
}
/* L'e-mail d'abord (fenêtre commune aux ateliers, js/contact.js) ; si le serveur ne répond pas, la liste se télécharge quand même */
async function download(b){
  const Ct=window.atelierContact;
  if(!Ct)return saveList(b);
  let jeton;
  try{jeton=await Ct.need(T.dlWhy)}catch(e){if(e.local)return}
  saveList(b);
  if(!S.unlocked){S.unlocked=1;save();renderList()}
  if(jeton){const sh=shop(),st={};sh.items.forEach(it=>st[it.o[0]]=Math.round(((st[it.o[0]]||0)+it.p)*100)/100);
    Ct.call('/demande',{jeton,atelier:'repas',motif:'telechargement',maquette:{langue:EN?'en':'fr',adultes:S.adults,enfants:S.kids,budget:S.budget,total:Math.round(sh.pay*100)/100,articles:sh.items.length,regime:S.diet,magasins:st}}).catch(()=>null)}
}

/* ---------- VUES ---------- */
function show(v){S.view=v;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));for(const x of['setup','week','list'])$('v-'+x).hidden=x!==v;save()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;show(b.dataset.v);if(b.dataset.v==='week')renderWeek();if(b.dataset.v==='list')renderList()};
function renderAll(v){renderStep();renderWeek();renderList();show(v||(S.plan?S.view:'setup'))}
$('reset').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}load();renderAll('setup');$('reset-status').textContent=T.cleared};
load();
document.documentElement.classList.add('js');
renderAll();
}
