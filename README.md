# Portfolio d'Aristide B.

Page portfolio de développeur informatique, pour les clients et les recruteurs.

En ligne : https://aristidebamenou.github.io/portfolio/

## Principes

- Une seule page statique, en HTML et CSS, sans framework ni étape de build.
- Un parcours en écrans, comme des stories : rien à faire défiler, un message par écran, Contact toujours visible.
  - Client, 6 écrans : son besoin (au choix parmi quatre : gagner du temps, être trouvé en ligne, faire évoluer un outil, avoir une image pro), la réponse, la preuve, le déroulé, les engagements, le contact. La réponse et la preuve suivent le besoin choisi.
  - Recruteur, 5 écrans : le profil et le CV, l'impact en production, le parcours, la façon de travailler, le contact.
- Deux langues : le français à la racine, l'anglais dans `en/`. Les deux pages ont les mêmes écrans et les mêmes identifiants, et partagent les CSS et le script.
- Moins de 50 Ko de code, images à part.
- Aucun traceur, aucun cookie, aucune police téléchargée.
- Mode sombre automatique, contrastes WCAG AA, page lisible sans JavaScript.
- Identité « Structure claire, lumière vivante » : fond crème quadrillé, texte encre, liens en vert écorce, accent orange. Titres en serif et étiquettes en police à chasse fixe, prises parmi les polices de l'appareil.

## Aperçu local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Pour avancer : toucher la droite de l'écran, balayer, le bouton Suivant ou la flèche droite ; Échap revient à l'accueil. Un écran s'ouvre directement par son adresse, par exemple `#cv` ou `#besoin`. Si vous ouvrez `index.html` directement depuis le disque, les feuilles CSS risquent de ne pas se charger.

## Fichiers

- `index.html` et `en/index.html` : le contenu en français et en anglais, un écran par section `.screen`.
- `js/parcours.js` : le script du parcours, commun aux deux langues (les écrans de chaque chemin sont listés dans l'objet `P` : `outil`, `site`, `suivi`, `identite`, `recrutement`).
- `cv/` : les sources du CV (`cv-fr.html`, `cv-en.html`, `cv.css`). Après une modification, `node cv/build.js` régénère `cv-aristide-bamenou.pdf` et `cv-aristide-bamenou-en.pdf` à la racine (Playwright requis).
- Les années d'expérience (balises `data-xp`) se calculent depuis mars 2021 : à chaque visite sur le site, et à chaque `node cv/build.js` pour les PDF. À régénérer une fois par an, après mars.
- `css/tokens.css` : les valeurs de la charte (couleurs, tailles de texte, espacements, rayons).
- `css/site.css` : la mise en page, conçue d'abord pour le téléphone ; c'est aussi la page lue à la suite sans JavaScript.
- `css/parcours.css` : le mode écrans (segments, boutons Précédent et Suivant, transitions).
- `aristide.webp`, `wattsup-site.avif`, `og-image.png` : les images.

## Mise en ligne

Chaque push sur `main` publie le site sur GitHub Pages en 1 à 2 minutes, via `.github/workflows/static.yml`. Le workflow ne publie que `index.html`, les dossiers `css/`, `js/` et `en/`, les images de la racine (`.webp`, `.avif`, `.png`) et les CV (`.pdf`). Tout nouveau fichier du site doit être ajouté à son étape « Prepare site files ».

Pour vérifier le poids du code d'une page :

```bash
cat index.html css/*.css js/*.js | wc -c
cat en/index.html css/*.css js/*.js | wc -c
```
