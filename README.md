# Portfolio d'Aristide B.

Page portfolio de développeur fullstack, pour les clients et les recruteurs.

En ligne : https://aristidebamenou.github.io/portfolio/

## Principes

- Une seule page statique, en HTML et CSS, sans framework ni étape de build.
- Sur ordinateur (dès 640 px) : une page qui défile, avec une navigation par ancres (Réalisations, Offres, Vous recrutez, EN, Contact).
- Sur téléphone (sous 640 px) : un parcours en écrans, comme des stories, un message par écran, Contact toujours visible, et rien à faire défiler : si un écran dépasse du téléphone, le script le resserre par paliers jusqu'à ce qu'il tienne (`f1` à `f6`, dans `css/parcours.css`). Les pages d'offre suivent le même principe. Sans JavaScript, la page défile à toutes les tailles.
  - Client, 6 écrans : son besoin (au choix parmi quatre : gagner du temps, être trouvé en ligne, faire évoluer un outil, avoir une image pro), la réponse, la preuve, le déroulé, les engagements, le contact. La réponse et la preuve suivent le besoin choisi.
  - Recruteur, 5 écrans : le profil et le CV, l'impact en production, le parcours, la façon de travailler, le contact.
- Deux langues : le français à la racine, l'anglais dans `en/`. Les deux pages ont les mêmes écrans et les mêmes identifiants, et partagent les CSS et le script.
- Moins de 50 Ko de code, images à part.
- Aucun cookie. Un seul service tiers : GoatCounter, qui compte les visites (`js/mesure.js`). Trois polices hébergées avec le site (`fonts/`, 77 Ko, licence OFL).
- Thème clair partout, contrastes WCAG AA, page lisible sans JavaScript.
- Identité « Terminal » : encre sur papier, panneaux teintés, un seul vert par écran (le bouton d'action), filet brun au-dessus des offres. Un curseur suit le nom en grand (pied de page, image de partage), jamais dans l'en-tête. Angles droits, 2 px sur les boutons, aucune ombre ; au survol, encre et papier s'inversent. Titres en Space Mono 700, texte en IBM Plex Sans, étiquettes, dates et chiffres en IBM Plex Mono 500.

## Transitions

Courtes (200 à 450 ms), coupées pour les visiteurs qui demandent moins d'animations, et rien ne manque sans JavaScript.

- Chiffres qui comptent : les chiffres de production partent de 0 une fois, quand ils arrivent à l'écran. Le chiffre final est écrit dans le HTML (`js/parcours.js`).
- Soulignement qui suit : dans le menu d'ordinateur, une ligne glisse vers la section affichée et vers le lien survolé (`.anchors .ink`).
- Élément partagé : entre deux pages du site, un fondu court (View Transitions). Dès 1024 px, la maquette de l'atelier site se range dans la vignette de la carte Ateliers au retour sur l'accueil (à l'aller, les ateliers s'ouvrent dans un nouvel onglet) : même `view-transition-name: atelier` des deux côtés.
- Bouton qui devient barre : au téléchargement de l'image d'un atelier, le bouton se resserre en barre de progression, puis affiche « Image téléchargée ✓ ».

## Aperçu local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Les stories ne s'affichent que sous 640 px de large (réduisez la fenêtre ou passez en vue téléphone). Pour avancer : toucher la droite de l'écran, balayer, le bouton Suivant ou la flèche droite ; Échap revient à l'accueil. Un écran s'ouvre directement par son adresse, par exemple `#cv` ou `#besoin`. Si vous ouvrez `index.html` directement depuis le disque, les feuilles CSS risquent de ne pas se charger.

## Fichiers

- `index.html` et `en/index.html` : le contenu en français et en anglais, un écran par section `.screen`.
- `js/parcours.js` : le script du parcours, commun aux deux langues (les écrans de chaque chemin sont listés dans l'objet `P` : `outil`, `site`, `suivi`, `identite`, `recrutement`).
- `js/mesure.js` : le compteur de visites, commun au site et à « Ma semaine de repas » (les ateliers ne sont pas mesurés). Une seule valeur à renseigner, `COMPTEUR` ; vide, rien n'est envoyé. Le bouton « Ne pas compter mes visites » de la page Confidentialité exclut le navigateur utilisé.
- `cv/` : les sources du CV (`cv-fr.html`, `cv-en.html`, `cv.css`). Après une modification, `node cv/build.js` régénère `cv-aristide-bamenou.pdf` et `cv-aristide-bamenou-en.pdf` à la racine (Playwright requis).
- Les années d'expérience du site (balises `data-xp`) se calculent depuis mars 2021, à chaque visite. Celles des CV sont écrites à la main.
- `css/terminal.css` : les polices et les valeurs de la charte (couleurs, rôles, tailles de texte en pixels entiers par paliers, espacements, rayons). Aucune valeur en dur ailleurs.
- `css/tokens.css` : l'identité précédente. Le site ne la charge plus, mais les ateliers et le CV en dépendent encore, avec les polices Fraunces et Instrument Sans, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.png` et `og-image-en.png`. À supprimer quand ils auront changé.
- `fonts/` : les polices en woff2, sous-ensemble latin, avec leurs licences.
- `og/` : la source des images de partage (`og-fr.html`, `og-en.html`). `node og/build.js` régénère `partage.png` et `partage-en.png` (Playwright requis).
- `symbole.svg`, `symbole-32.png`, `symbole-180.png` : le symbole AB sur carré encre.
- `css/site.css` : la mise en page, conçue d'abord pour le téléphone, puis la page d'ordinateur dès 640 px ; c'est aussi la page lue à la suite sans JavaScript.
- `css/parcours.css` : le mode stories du téléphone (segments, boutons Précédent et Suivant, transitions, paliers `f1` à `f6`), commun à l'accueil et aux pages de service.
- `aristide.webp`, `wattsup-site.avif`, `partage.png` : les images.
- `services/<service>/index.html` : une page détaillée par offre (pour l'instant `visibilite-locale`, `site-vitrine`, `identite-visuelle`, `diagnostic`, `outil-sur-mesure` et `suivi-mensuel`), ouverte depuis un lien « Nom du service → » dans l'offre correspondante de l'accueil. Même structure partout : en-tête, illustration animée, exemples, contenu, déroulé, questions, contact.
- `css/service.css` et `js/service.js` : la mise en page commune des pages de service, leur parcours en écrans sur téléphone et le bouton « Revoir l'exemple ». Les styles propres à une page sont dans son `<style>`, préfixés `svc-`.

## Outils gratuits (dépôts séparés)

Les outils gratuits vivent dans trois dépôts privés, avec leur code, leurs données et leur historique :

- [`atelier`](https://github.com/aristidebamenou/atelier) : les deux ateliers (site d'une page et atelier de marque), FR et EN, avec `fonts/atelier/`.
- [`repas`](https://github.com/aristidebamenou/repas) : « Ma semaine de repas », FR et EN, avec ses données, ses tests et le script des prix relevés.
- [`atelier-api`](https://github.com/aristidebamenou/atelier-api) : le Cloudflare Worker (contacts, IA, e-mails, page `/admin`) et son workflow de mise en ligne ; ses secrets sont à créer dans ce dépôt.

Le déploiement du site (voir « Mise en ligne ») récupère `atelier` et `repas` avec le secret `OUTILS_TOKEN` (une clé d'accès fine, lecture du contenu de ces deux dépôts) et copie leurs dossiers aux mêmes chemins : les adresses publiques ne changent pas. Restent ici, car partagés avec le site : `css/tokens.css`, `fonts/` à la racine, `js/contact.js` (la fenêtre des coordonnées des outils, seulement si `data-api` est rempli) et les favicons.

Après une modification dans `atelier` ou `repas`, relancer le workflow « Deploy static content to Pages » de ce dépôt pour mettre le site à jour.

## Mise en ligne

Chaque push sur `main` publie le site sur GitHub Pages en 1 à 2 minutes, via `.github/workflows/static.yml`. Le workflow récupère d'abord les dépôts privés `atelier` et `repas` (secret `OUTILS_TOKEN`, sinon il s'arrête et le site en ligne reste tel quel), replace leurs dossiers aux chemins du site, lance les tests de l'outil repas et rafraîchit les prix relevés. Il ne publie que `index.html`, les dossiers `css/`, `js/`, `en/`, `fonts/`, `services/`, `atelier/`, `confidentialite/` et `repas/`, les images de la racine (`.webp`, `.avif`, `.png`, `.svg`) et les CV (`.pdf`). Tout nouveau dossier publié doit être ajouté à son étape « Prepare site files ».

Pour vérifier le poids du code d'une page :

```bash
cat index.html css/tokens.css css/site.css css/parcours.css js/parcours.js | wc -c
cat en/index.html css/tokens.css css/site.css css/parcours.css js/parcours.js | wc -c
cat services/visibilite-locale/index.html css/tokens.css css/site.css css/service.css css/parcours.css js/service.js | wc -c
```
