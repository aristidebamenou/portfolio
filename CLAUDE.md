# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Portfolio d'Aristide B.

Page portfolio statique, en un seul fichier, qui sert de lien unique pour les clients et les recruteurs. Pas de framework ni d'étape de build : on ouvre `index.html` dans un navigateur, et c'est tout. Dépôt git : `git@github.com:aristidebamenou/portfolio.git`, branche `main`. GitHub Pages publie `main` (racine) sur https://aristidebamenou.github.io/portfolio/ : chaque push sur `main` met le site en ligne en 1 à 2 minutes. Source Pages : « GitHub Actions », via `.github/workflows/static.yml` (publie seulement `index.html` et les fichiers `.webp`, `.svg` et `.png` de la racine, sans Jekyll : un autre type de fichier doit être ajouté à l'étape « Prepare site files »). Le supprimer arrête les mises en ligne.

## Commandes

- Aperçu : `open index.html`, ou `python3 -m http.server 8000` pour servir le dossier (utile pour tester les chemins relatifs des images).
- Poids : `wc -c index.html` (doit rester sous 51 200 octets).
- Liens Calendly restants : `grep -c "calendly.com/\"" index.html`.

Pas de linter, de tests ni de dépendances.

## Fonctionnement de `index.html`

- CSS minifié à la main, une règle par ligne, dans un seul `<style>`. Le commentaire en tête du `<style>` (VOICE, IDEA, PICTURE, COLOUR, TYPE, LAYOUT) résume l'intention de design : à garder cohérent avec toute modification.
- Thème : tous les tokens sont dans `:root` avec `light-dark()`. `:root[data-theme=light|dark]` permet de forcer un thème.
- Contact collant : le script observe `#hcta` (bouton du haut) et `#contact`, et pose sur `body` la classe `past` (bouton du haut sorti par le haut) et `show` (section Contact non visible). Le CSS affiche `.pill` dans l'en-tête à partir de 900 px, ou `.dock` en bas de l'écran en dessous de 900 px, seulement quand `body.past.show`. Sans JavaScript, ni l'un ni l'autre n'apparaît, et le bouton du haut reste le seul contact. Toute nouvelle variante doit garder ce couplage script ⇄ classes ⇄ media queries.
- `#kb` affiche un poids statique (« ~24 Ko ») que le script remplace par la taille réelle du DOM, images non comprises (d'où le libellé « le code de cette page »). Mettre à jour la valeur statique si la page grossit nettement.
- Les grilles passent en une colonne via des `@media(max-width:…)` placées juste après chaque bloc, avec `minmax(0,1fr)` et `*{min-width:0}` pour éviter le défilement horizontal.

## Fichiers

- `index.html` : toute la page (HTML, CSS et un petit script).
- `aristide.webp` : portrait, 320 × 320 px, ~11 Ko.
- `wattsup-logo.svg` : logo du client Watt's Up, repris du dépôt `watts-up-carte`.
- `og-image.png` : image d'aperçu pour le partage (1200 × 630).
- `CLAUDE.md` : ce fichier.

## Règles de la charte (à respecter dans toute modification)

- Couleurs (tokens CSS dans `:root`) : pierre `#F3F4F1` (fond), graphite `#2C302E` (texte), sauge `#7FC29A` (accent), terre `#473A1D` (aplats secondaires, `#C9B48A` en sombre). Texte secondaire `#5E6460`, lien `#3B7A55` en clair.
- Police : `system-ui` uniquement. Aucune police web.
- **Un seul bouton sauge visible à la fois** : c'est le contact (« Parlons de votre projet »). Le script affiche la pastille d'en-tête (sur ordinateur) ou la barre collée en bas (sur mobile) seulement une fois le bouton du haut sorti de l'écran, et la masque quand la section Contact est visible.
- Sobriété : page de moins de 50 Ko (images à part), aucun traceur ni cookie, aucun JavaScript indispensable, mode sombre automatique avec `light-dark()`, une seule animation, coupée par `prefers-reduced-motion`.
- Monogramme « ab » : carré graphite, point sauge. Nom public : « Aristide B. ».
- Contraste WCAG AA minimum, cibles tactiles de 44 px (classe `.tap` pour un lien isolé), focus visible (contour couleur lien, au moins 3:1 sur le fond).
- Couleurs uniquement via les tokens de `:root`, y compris pour le tableau de bord (`--panel-*`) et l'encart recruteurs (`--earth-*`).
- Textes courts : une idée par phrase, pas de paragraphe d'introduction qui répète le titre.

## Ton et contenu

- Vouvoiement côté visiteurs. Phrases courtes et factuelles, pas de jargon marketing, pas d'emoji. L'IA est présentée comme un outil, pas comme un argument.
- Titre : « Développeur informatique ». Cible : « les entreprises, les artisans et les associations ».
- Chiffres à garder tels quels : 30 000 enfants accompagnés, 800 000 SMS par an, 13 000 appels par an, 43 appelantes chaque jour, 4 000+ rendez-vous depuis février 2026, environ 70 comptes. Nombres écrits en chiffres (« 5 ans »). Délai : « réponse sous 48 h », sans « ouvrées ».
- Contacts publics : e-mail Proton et LinkedIn uniquement. **Jamais de numéro de téléphone.**
- Ne jamais inventer de témoignage, de prix ou de résultat.

## Structure de la page

1. En-tête : monogramme et menu (Réalisations, Offre, Méthode, Charte IA, Recruteurs, Contact).
2. Ouverture : photo, titre, accroche, bouton de contact et lien vers un appel de 30 min, puis deux entrées « Vous avez un projet » et « Vous recrutez ». À droite, le tableau des chiffres de 1001mots.
3. Réalisations : le cas 1001mots (problème, ce que j'ai construit, comment, résultat), puis le site vitrine Watt's Up avec son logo.
4. Offre en 3 blocs : outils sur mesure (point fort), présence en ligne, suivi (forfait d'heures valable 12 mois).
5. Méthode en 4 étapes : cadrage, maquette ou prototype, développement testé, mise en ligne et suivi.
6. Charte IA en 5 règles et engagements (sites légers, accessibilité, vie privée, hébergement sobre).
7. Encart recruteurs (fond terre) : parcours, stack, liens vers GitHub, LinkedIn et une demande de CV.
8. Contact, puis pied de page.

## À faire

- [ ] Remplacer `https://calendly.com/` par le vrai lien Calendly (2 occurrences dans `index.html` : ouverture et carte de contact).
- [ ] Choisir un nom de domaine (le site est sur GitHub Pages). Ensuite, remplacer `https://aristidebamenou.github.io/portfolio/` dans `canonical`, `og:url` et `og:image` (en tête de `index.html`).
- [ ] Ajouter une phrase de témoignage d'Alexandra (Watt's Up), si elle est d'accord.
- [ ] Fixer des prix « à partir de » pour le site vitrine et le forfait de suivi.
- [ ] Ajouter le lien Malt quand le profil sera en ligne.

## Vérifier avant de publier

- Ouvrir la page à 360 px, 720 px et 1280 px de large, en clair et en sombre : pas de défilement horizontal.
- Poids de `index.html` sous 50 Ko : `wc -c index.html`.
- Tous les liens externes répondent.
