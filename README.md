# Portfolio d'Aristide B.

Page portfolio de développeur informatique, pour les clients et les recruteurs.

En ligne : https://aristidebamenou.github.io/portfolio/

## Principes

- Une seule page statique, en HTML et CSS, sans framework ni étape de build.
- Un parcours en écrans, comme des stories : rien à faire défiler. L'accueil propose deux chemins, « Vous avez un projet » (les offres d'abord) et « Vous recrutez » (le CV d'abord).
- Moins de 50 Ko de code, images à part.
- Aucun traceur, aucun cookie, aucune police téléchargée.
- Mode sombre automatique, contrastes WCAG AA, page lisible sans JavaScript.

## Aperçu local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Pour avancer : toucher la droite de l'écran, balayer, le bouton Suivant ou la flèche droite ; Échap revient à l'accueil. Un écran s'ouvre directement par son adresse, par exemple `#cv` ou `#offre`. Si vous ouvrez `index.html` directement depuis le disque, les feuilles CSS risquent de ne pas se charger.

## Fichiers

- `index.html` : le contenu, un écran par section `.screen`, et le script du parcours (la liste des écrans de chaque chemin est dans l'objet `P`).
- `css/tokens.css` : les valeurs de la charte (couleurs, tailles de texte, espacements, rayons).
- `css/site.css` : la mise en page, conçue d'abord pour le téléphone ; c'est aussi la page lue à la suite sans JavaScript.
- `css/parcours.css` : le mode écrans (segments, boutons Précédent et Suivant, transitions).
- `aristide.webp`, `wattsup-site.avif`, `og-image.png` : les images.

## Mise en ligne

Chaque push sur `main` publie le site sur GitHub Pages en 1 à 2 minutes, via `.github/workflows/static.yml`. Le workflow ne publie que `index.html`, le dossier `css/` et les images de la racine (`.webp`, `.avif`, `.png`). Tout nouveau fichier du site doit être ajouté à son étape « Prepare site files ».

Pour vérifier le poids du code :

```bash
cat index.html css/*.css | wc -c
```
