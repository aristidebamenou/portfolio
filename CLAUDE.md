# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Portfolio d'Aristide B.

Page portfolio statique, qui sert de lien unique pour les clients et les recruteurs. Pas de framework ni d'étape de build : les fichiers sont servis tels quels. Dépôt git : `git@github.com:aristidebamenou/portfolio.git`, branche `main`. GitHub Pages publie `main` (racine) sur https://aristidebamenou.github.io/portfolio/ : chaque push sur `main` met le site en ligne en 1 à 2 minutes. Source Pages : « GitHub Actions », via `.github/workflows/static.yml` (publie seulement `index.html`, le dossier `css/` et les fichiers `.webp`, `.avif` et `.png` de la racine, sans Jekyll : un autre fichier ou dossier doit être ajouté à l'étape « Prepare site files »). Le supprimer arrête les mises en ligne.

## Commandes

- Aperçu : `python3 -m http.server 8000`, puis http://localhost:8000 (configuration « portfolio » dans `.claude/launch.json`). Ouvrir `index.html` directement peut empêcher le chargement des feuilles CSS.
- Poids : `cat index.html css/*.css | wc -c` (doit rester sous 51 200 octets).

Pas de linter, de tests ni de dépendances.

## Organisation du code

- `css/tokens.css` : toutes les valeurs de la charte dans `:root`. Couleurs (`--color-*`, avec `light-dark()` pour le mode sombre), échelle de texte (`--text-xs` à `--text-2xl`, plus `--text-h1`, `--text-h2`, `--text-stat`), espacements par pas de 4 px (`--space-1` à `--space-6`, plus des `clamp()` nommés pour les blocs, colonnes et sections) et rayons (`--radius-*`). Une nouvelle valeur s'ajoute ici, jamais en dur dans `site.css`.
- `css/site.css` : une déclaration par ligne, rangé dans l'ordre de la page. Mobile d'abord : les styles de base visent le téléphone, les `@media (min-width: …)` ajoutent le reste, sur 4 paliers seulement (521, 721, 861 et 900 px). Le commentaire en tête (VOICE, IDEA, PICTURE, COLOUR, TYPE, LAYOUT) résume l'intention de design.
- `index.html` : chaque section est précédée d'un commentaire qui la nomme. Classes explicites, un composant par préfixe (`.dashboard-*`, `.showcase-*`, `.offer-*`, `.recruiters-*`, `.contact-*`), variante en `--` (`.offer--main`).
- Contact collant : le script observe `#hero-cta` (bouton du haut) et `#contact`, et pose sur `body` les classes `is-past-hero` (bouton du haut sorti par le haut) et `is-before-contact` (section Contact pas encore visible). Le CSS affiche `.header-cta` dans l'en-tête à partir de 900 px, ou `.mobile-cta` en bas de l'écran en dessous, seulement quand les deux classes sont présentes. Sans JavaScript, ni l'un ni l'autre n'apparaît. Toute nouvelle variante doit garder ce couplage script, classes et media queries.
- Menu : la liste des sections existe deux fois dans l'en-tête, `details.site-menu` (bouton « Menu » sous 900 px) et `.site-nav` (rangée de liens à partir de 900 px). Un lien ajouté ou renommé se change dans les deux. Le script referme le menu après un toucher sur un lien ; sans JavaScript, il reste ouvert.
- Méthode : dès 721 px, chaque étape est une carte `position: sticky`, décalée de `--step-index` fois `--space-3`. `--stack-top` passe à 88 px à partir de 900 px pour rester sous l'en-tête collé : à revoir si la hauteur de l'en-tête change.
- `#kb` affiche un poids statique (« ~30 Ko ») que le script remplace par la taille réelle de la page et de ses feuilles CSS, images non comprises (d'où le libellé « le code de cette page »).

## Fichiers

- `index.html` : le contenu et un petit script.
- `css/tokens.css` et `css/site.css` : les styles (voir « Organisation du code »).
- `aristide.webp` : portrait, 320 × 320 px, ~11 Ko.
- `wattsup-site.avif` : capture de la carte de visite Watt's Up sur téléphone (vue mobile, thème clair, numéro de téléphone flouté), 520 × 784 px, ~20 Ko. Bordée par `--color-wattsup-edge`, car son fond est celui du cadre.
- `og-image.png` : image d'aperçu pour le partage (1200 × 630).
- `CLAUDE.md` : ce fichier.

## Règles de la charte (à respecter dans toute modification)

- Couleurs (tokens CSS dans `:root`) : pierre `#F3F4F1` (fond), graphite `#2C302E` (texte), sauge `#7FC29A` (accent), terre `#473A1D` (aplats secondaires, `#C9B48A` en sombre). Texte secondaire `#5E6460`, lien `#3B7A55` en clair.
- Police : `system-ui` uniquement. Aucune police web.
- **Un seul bouton sauge visible à la fois** : c'est le contact (« Parlons de votre projet »). Le script affiche la pastille d'en-tête (sur ordinateur) ou la barre collée en bas (sur mobile) seulement une fois le bouton du haut sorti de l'écran, et la masque quand la section Contact est visible.
- Sobriété : page de moins de 50 Ko (images à part), aucun traceur ni cookie, aucun JavaScript indispensable, mode sombre automatique avec `light-dark()`, deux animations au plus (glissement de la barre de contact mobile, apparition des chiffres du tableau de bord au défilement), coupées par `prefers-reduced-motion`.
- Monogramme « ab » : carré graphite, point sauge. Nom public : « Aristide B. ».
- Contraste WCAG AA minimum, cibles tactiles de 44 px (classe `.tap-target` pour un lien isolé), focus visible (contour couleur lien, au moins 3:1 sur le fond).
- Couleurs, tailles, espacements et rayons uniquement via les tokens de `css/tokens.css`, y compris pour le tableau de bord (`--color-panel-*`) et l'encart recruteurs (`--color-earth-*`).
- Textes courts : une idée par phrase, pas de paragraphe d'introduction qui répète le titre.

## Ton et contenu

- Vouvoiement côté visiteurs. Phrases courtes et factuelles, pas de jargon marketing, pas d'emoji. L'IA est présentée comme un outil, pas comme un argument.
- Titre : « Développeur informatique ». Cible : « les entreprises, les artisans et les associations ».
- Chiffres à garder tels quels : 30 000 enfants accompagnés, 800 000 SMS par an, 13 000 appels par an, 43 appelantes chaque jour, 4 000+ rendez-vous depuis février 2026, environ 70 comptes. Nombres écrits en chiffres (« 5 ans »). Délai : « réponse sous 48 h », sans « ouvrées ».
- Contacts publics : e-mail Proton, LinkedIn et Malt uniquement. **Jamais de numéro de téléphone.**
- Ne jamais inventer de témoignage, de prix ou de résultat.

## Structure de la page

1. En-tête : monogramme et menu (Réalisations, Offre, Méthode, Charte IA, Recruteurs, Contact). Sous 900 px, un bouton « Menu » déplie la liste.
2. Ouverture : photo, titre, accroche, bouton de contact, puis deux entrées « Vous avez un projet » et « Vous recrutez ». À droite, le tableau des chiffres de 1001mots.
3. Réalisations : le cas 1001mots (problème, ce que j'ai construit, comment, résultat), puis la carte de visite en ligne de Watt's Up, pensée pour le téléphone, avec sa capture.
4. Offre en 3 blocs : outils sur mesure (point fort), présence en ligne, suivi (forfait d'heures valable 12 mois).
5. Méthode en 4 étapes : cadrage, maquette ou prototype, développement testé, mise en ligne et suivi. Dès 721 px, les étapes s'empilent au défilement.
6. Charte IA en 5 règles et engagements (sites légers, accessibilité, vie privée, hébergement sobre).
7. Encart recruteurs (fond terre) : parcours, stack, liens vers GitHub, LinkedIn et une demande de CV.
8. Contact : bouton, puis une rangée d'icônes (e-mail, Malt, LinkedIn, GitHub) en SVG dans la page, couleur du texte, nom du lien dans `aria-label`. Puis pied de page.

## À faire

- [ ] Prise de rendez-vous retirée pour l'instant. Pour la remettre : un lien sous le bouton de contact de l'ouverture et une carte « Appel découverte » dans Contact, avec le vrai lien Calendly.
- [ ] Choisir un nom de domaine (le site est sur GitHub Pages). Ensuite, remplacer `https://aristidebamenou.github.io/portfolio/` dans `canonical`, `og:url` et `og:image` (en tête de `index.html`).
- [ ] Ajouter une phrase de témoignage d'Alexandra (Watt's Up), si elle est d'accord.
- [ ] Fixer des prix « à partir de » pour le site vitrine et le forfait de suivi.

## Vérifier avant de publier

- Ouvrir la page à 360 px, 720 px et 1280 px de large, en clair et en sombre : pas de défilement horizontal.
- Poids du code sous 50 Ko : `cat index.html css/*.css | wc -c`.
- Tous les liens externes répondent.
