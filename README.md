# Portfolio d'Aristide B.

Page portfolio de développeur fullstack, pour les clients et les recruteurs.

En ligne : https://aristidebamenou.github.io/portfolio/

## Principes

- Une seule page statique, en HTML et CSS, sans framework ni étape de build.
- Sur ordinateur (dès 640 px) : une page qui défile, avec une navigation par ancres (Réalisations, Offres, Vous recrutez, EN, Contact).
- Sur téléphone (sous 640 px) : un parcours en écrans, comme des stories, un message par écran, Contact toujours visible. Sans JavaScript, la page défile à toutes les tailles.
  - Client, 6 écrans : son besoin (au choix parmi quatre : gagner du temps, être trouvé en ligne, faire évoluer un outil, avoir une image pro), la réponse, la preuve, le déroulé, les engagements, le contact. La réponse et la preuve suivent le besoin choisi.
  - Recruteur, 5 écrans : le profil et le CV, l'impact en production, le parcours, la façon de travailler, le contact.
- Deux langues : le français à la racine, l'anglais dans `en/`. Les deux pages ont les mêmes écrans et les mêmes identifiants, et partagent les CSS et le script.
- Moins de 50 Ko de code, images à part.
- Aucun traceur, aucun cookie, aucun service tiers. Trois polices hébergées avec le site (`fonts/`, 62 Ko, licence OFL).
- Mode sombre automatique, contrastes WCAG AA, page lisible sans JavaScript.
- Identité « Structure claire, lumière vivante » : fond crème uni, texte encre, vert pour les liens et les étiquettes, orange seulement pour le point du nom, le point final des titres et les boutons d'action. Titres en Fraunces 700, texte en Instrument Sans, étiquettes, dates et chiffres en IBM Plex Mono 500.

## Transitions

Courtes (200 à 450 ms), coupées pour les visiteurs qui demandent moins d'animations, et rien ne manque sans JavaScript.

- Chiffres qui comptent : les chiffres de production partent de 0 une fois, quand ils arrivent à l'écran. Le chiffre final est écrit dans le HTML (`js/parcours.js`).
- Soulignement qui suit : dans le menu d'ordinateur, une ligne verte glisse vers la section affichée et vers le lien survolé (`.anchors .ink`).
- Élément partagé : entre deux pages du site, un fondu court (View Transitions). Dès 1024 px, la vignette de la carte Ateliers (au clic) et la planche de l'atelier identité s'agrandissent en maquette de l'atelier : même `view-transition-name: atelier` des deux côtés.
- Bouton qui devient barre : au téléchargement de l'image d'un atelier, le bouton se resserre en barre de progression, puis affiche « Image téléchargée ✓ ».

## Aperçu local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Les stories ne s'affichent que sous 640 px de large (réduisez la fenêtre ou passez en vue téléphone). Pour avancer : toucher la droite de l'écran, balayer, le bouton Suivant ou la flèche droite ; Échap revient à l'accueil. Un écran s'ouvre directement par son adresse, par exemple `#cv` ou `#besoin`. Si vous ouvrez `index.html` directement depuis le disque, les feuilles CSS risquent de ne pas se charger.

## Fichiers

- `index.html` et `en/index.html` : le contenu en français et en anglais, un écran par section `.screen`.
- `js/parcours.js` : le script du parcours, commun aux deux langues (les écrans de chaque chemin sont listés dans l'objet `P` : `outil`, `site`, `suivi`, `identite`, `recrutement`).
- `cv/` : les sources du CV (`cv-fr.html`, `cv-en.html`, `cv.css`). Après une modification, `node cv/build.js` régénère `cv-aristide-bamenou.pdf` et `cv-aristide-bamenou-en.pdf` à la racine (Playwright requis).
- Les années d'expérience du site (balises `data-xp`) se calculent depuis mars 2021, à chaque visite. Celles des CV sont écrites à la main.
- `css/tokens.css` : les polices et les valeurs de la charte (gammes de couleurs, rôles en `light-dark()`, tailles de texte en pixels entiers par paliers, espacements, rayons, ombres). Aucune valeur en dur ailleurs.
- `fonts/` : les trois polices en woff2, sous-ensemble latin, avec leurs licences.
- `og/` : la source des images de partage (`og-fr.html`, `og-en.html`). `node og/build.js` régénère `og-image.png` et `og-image-en.png` (Playwright requis).
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` : le point orange sur carré encre.
- `css/site.css` : la mise en page, conçue d'abord pour le téléphone, puis la page d'ordinateur dès 640 px ; c'est aussi la page lue à la suite sans JavaScript.
- `css/parcours.css` : le mode stories du téléphone (segments, boutons Précédent et Suivant, transitions).
- `aristide.webp`, `wattsup-site.avif`, `og-image.png` : les images.
- `services/<service>/index.html` : une page détaillée par offre (pour l'instant `visibilite-locale`, `site-vitrine`, `identite-visuelle`, `diagnostic`, `outil-sur-mesure` et `suivi-mensuel`), ouverte depuis un lien « Nom du service → » dans l'offre correspondante de l'accueil. Même structure partout : en-tête, illustration animée, exemples, contenu, déroulé, questions, contact.
- `css/service.css` et `js/service.js` : la mise en page commune des pages de service et le bouton « Revoir l'exemple ». Les styles propres à une page sont dans son `<style>`, préfixés `svc-`.

## Ateliers gratuits

`atelier/` (site d'une page) : le visiteur choisit ses couleurs (libres, avec alerte de lisibilité), un des trois duos de polices, le type de site selon son besoin (services, rendez-vous, boutique, association, travail) et ses informations ; la maquette (ordinateur et téléphone) se construit en direct et se télécharge en PNG. C'est une première version, à peaufiner ensemble avec le client.

`atelier/identite/` (identité visuelle) : nom, couleurs, duo de polices et symbole (initiale, pastille, monogramme, point final) ; la planche d'identité (couleurs, polices, carte de visite, publication, photo de profil) se télécharge en PNG. Le bouton « Continuer avec mon site d'une page » passe les choix à `atelier/` par l'adresse (`?nom=&metier=&fond=&texte=&accent=&duo=`). Les pages d'offre Site vitrine et Identité visuelle ouvrent les ateliers par un petit formulaire (GET), qui marche aussi sans JavaScript.

Sans JavaScript, les ateliers proposent d'écrire par e-mail.

## Ma semaine de repas

`repas/` et `en/repas/` : un outil gratuit qui prépare le menu de la semaine (petit-déjeuner, déjeuner, dîner, collation) selon le foyer (portions normales par défaut, ou selon le poids et les jours de sport), les allergies, le régime, les goûts, les appareils de cuisine, ce qu'on a déjà, les magasins choisis et le budget, puis la liste de courses avec les produits de neuf enseignes comparés (prix relevés en magasin quand il y en a, avec leur nombre et leur date ; sinon vus en ligne ou estimés d'après l'écart moyen entre enseignes, et la liste le dit). Après l'e-mail, la liste complète s'affiche sur la page, à cocher en magasin, avec le total du même panier dans chaque enseigne. Tout est calculé dans le navigateur ; les réglages restent dans le stockage local du navigateur, avec un bouton « Tout effacer ». Sans JavaScript, la page l'explique.

Organisation du code :

- `repas/data/` : les données, modifiables sans toucher au code. `ingredients.json` (nom, rayon, valeurs pour 100 g, marqueurs viande, poisson, laitier, œuf, miel), `recettes.json` (type, durée, cuisine, ingrédients en grammes pour une portion, `photo` = numéro Pexels, `source` = METRO si la recette en est adaptée ; `appareils` : chaque élément est nécessaire, `|` veut dire « ou », par exemple `["plaques","four|airfryer"]`), `prix-releves.csv` (prix relevés en magasin, écrit par un script, voir plus bas), `prix.csv` (prix vus en ligne ou estimés à la main, une ligne par produit et par magasin), `noms-en.json` (noms anglais des recettes et des ingrédients), `etapes-fr.json` et `etapes-en.json` (chargées à la première recette ouverte).
- `repas/photos/` : photos des plats (Pexels), en grand et en vignette, chargées seulement quand elles s'affichent. Sources dans `SOURCES.md`.
- `outils/prix/` : `node outils/prix/releves.mjs` télécharge les exports publics d'[Open Prices](https://prices.openfoodfacts.org) (Open Food Facts), garde les douze derniers mois en France hors promotions et réécrit `prix-releves.csv` : le produit le moins cher au kilo relevé au moins 3 fois, sinon un prix bas du rayon (au moins 5 relevés). `produits.csv` liste les codes-barres acceptés pour chaque ingrédient et `categories.csv` les fruits et légumes en vrac : c'est là qu'on ajoute ou retire un produit. Le déploiement le relance à chaque mise en ligne et le 3 de chaque mois ; si le téléchargement, un garde-fou ou un test échoue, les prix du dépôt sont publiés. GitHub coupe les tâches planifiées après 60 jours sans activité sur le dépôt : un clic dans l'onglet Actions les relance. Non publié sur le site. Licence de `prix-releves.csv` : [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), source Open Prices.
- `js/repas/` : modules JavaScript natifs, sans outil de construction. `main.js` affiche la première question, puis charge les données et le reste au premier geste ; `donnees.js` lit les fichiers, fait passer les prix relevés avant les estimations et estime ceux qui manquent ; `moteur.js` fait le menu, la liste et le budget, sans page ni navigateur ; `etat.js` garde les réglages ; `reglages.js`, `semaine.js`, `liste.js` dessinent les trois vues ; `image.js` fait l'image de la liste (chargé au téléchargement). Le numéro `?v=` de `main.js` dans la page passe à tous les modules et aux données : c'est le seul à changer.
- `js/repas-fr.js` et `js/repas-en.js` : les textes de la page, chargés avant `main.js`. `css/repas.css` : le style.
- `tests/repas.test.mjs` : tests sans dépendance (`node --test tests/repas.test.mjs`, Node 22) sur les vraies données et le vrai moteur : données complètes, allergies, régimes et appareils de cuisine respectés sur des semaines tirées au hasard, prix relevés, magasins cochés, budget, quantités selon le foyer, portions normales, textes FR et EN complets. Ils tournent sur chaque pull request et avant chaque mise en ligne : un test rouge bloque le déploiement.

Dans les deux ateliers (`js/atelier-commun.js`) :

- Ambiances : 14 points de départ (trois couleurs et un duo de polices), avec des exemples parlants (Terre cuite : boulangerie, menuiserie). On filtre par humeur et par fond sans quitter la grille, l'aperçu reste à côté (ou en petit en bas de l'écran sur téléphone). Les couleurs restent libres sous « Ajuster les couleurs et les polices » ; un réglage à la main affiche « personnalisé ». Les ambiances sont écrites dans le HTML des quatre pages (FR et EN), avec leurs contrastes vérifiés.
- Écrire sur la maquette : chaque texte dessiné a sa zone ; au clic, un champ s'ouvre à sa place (Entrée valide, Échap annule) et le champ du formulaire suit. Sur ordinateur, la liste des textes de l'atelier site est repliée ; sur téléphone, elle reste ouverte.
- Micro-interactions : pastille d'encre qui glisse entre les filtres, cartes qui s'écartent au filtrage (View Transitions), coche qui apparaît, fondu de l'aperçu, pulsation des couleurs, « Corrigé ✓ », zones qui s'allument une fois après la première construction. Tout se coupe avec `prefers-reduced-motion`.

- `css/atelier.css` (charge `tokens.css` seul, pas `site.css`), `js/atelier-commun.js` et `js/atelier.js` ; l'atelier identité ajoute `css/identite.css` et `js/identite.js`.
- `fonts/atelier/` : Young Serif, Work Sans, Manrope, Inter, DM Serif Display, DM Sans (OFL), chargées seulement quand le duo est choisi.
- `js/contact.js` : la fenêtre des coordonnées, commune aux deux ateliers (seulement si `data-api` est rempli).
- `api/` : le Cloudflare Worker (contacts, textes de l'IA, e-mail à chaque envoi, page privée « Mes contacts » sur `/admin`). Mise en ligne depuis GitHub par `.github/workflows/api.yml`, guide dans `api/README.md`. Tant que `data-api` est vide dans les deux pages, les ateliers marchent sans IA ni enregistrement des contacts.

```bash
cat atelier/index.html css/tokens.css css/atelier.css js/atelier-commun.js js/atelier.js | wc -c
```

## Mise en ligne

Chaque push sur `main` publie le site sur GitHub Pages en 1 à 2 minutes, via `.github/workflows/static.yml`. Le workflow ne publie que `index.html`, les dossiers `css/`, `js/`, `en/`, `fonts/`, `services/` et `atelier/`, les images de la racine (`.webp`, `.avif`, `.png`, `.svg`) et les CV (`.pdf`). Tout nouveau fichier du site doit être ajouté à son étape « Prepare site files ».

Pour vérifier le poids du code d'une page :

```bash
cat index.html css/tokens.css css/site.css css/parcours.css js/parcours.js | wc -c
cat en/index.html css/tokens.css css/site.css css/parcours.css js/parcours.js | wc -c
cat services/visibilite-locale/index.html css/tokens.css css/site.css css/service.css js/service.js | wc -c
```
