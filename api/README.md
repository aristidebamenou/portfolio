# API des ateliers

Petit serveur Cloudflare Worker pour les pages `atelier/` (site d'une page) et `atelier/identite/` (identité visuelle) : il garde les contacts des visiteurs (avec leur accord), demande les textes à Claude, vous prévient par e-mail et vous montre tous vos contacts sur une page privée. Gratuit chez Cloudflare jusqu'à 100 000 requêtes par jour.

- `POST /contact` : e-mail, téléphone facultatif, consentement. Rend un jeton de session (24 h).
- `POST /generer` : accroche, 3 éléments, bouton, couleurs (atelier site). 3 propositions par e-mail et par jour, 10 par adresse IP, 300 au total.
- `POST /demande` : image téléchargée (`motif: telechargement`) ou maquette envoyée (`motif: demande`), pour l'atelier `site` ou `identite`. Un e-mail à chaque envoi, et au premier téléchargement de la journée.
- `GET /admin` : **Mes contacts**, page privée protégée par mot de passe : e-mail, téléphone, dernière maquette, nombre de téléchargements et d'envois, bouton Effacer. `GET /admin/contacts.csv` : export pour un tableur.
- Chaque nuit : les contacts sans passage depuis 12 mois sont effacés.

Avec l'API, le téléchargement de l'image demande l'e-mail une fois (`data-png="email"` dans les deux pages ; enlevez-le pour un téléchargement libre). Si le serveur ne répond pas, le visiteur télécharge quand même.

Ni cookie, ni photo, ni adresse IP en clair : une empreinte de l'IP qui change chaque jour sert seulement aux limites. L'e-mail du visiteur n'est jamais envoyé à Claude.

## Mise en route depuis votre téléphone (une seule fois, sans terminal)

Le workflow GitHub `.github/workflows/api.yml` crée la base, publie le Worker et pose les clés. Il vous faut seulement des comptes et des secrets.

1. **Cloudflare** (gratuit, dash.cloudflare.com) : ouvrez une fois « Workers & Pages » pour choisir votre sous-domaine `….workers.dev`. Notez l'**Account ID** (affiché sur la page d'accueil du compte ou de Workers & Pages).
2. **Jeton Cloudflare** : My Profile, API Tokens, Create Token, modèle « Edit Cloudflare Workers ». Ajoutez la permission Account, D1, Edit si elle n'y est pas. Copiez le jeton.
3. **Clé Claude** : Console Claude (platform.claude.com), API Keys. Réglez un plafond de dépense mensuel.
4. **E-mails** : compte Resend (resend.com) créé **avec l'adresse qui doit recevoir les demandes** (`EMAIL_ARISTIDE` dans `wrangler.toml`). Sans nom de domaine, Resend n'écrit qu'à cette adresse, ce qui suffit ici. Créez une clé API.
5. **Secrets GitHub** : dans le dépôt, Settings, Secrets and variables, Actions, New repository secret, un par un :
   - `CLOUDFLARE_API_TOKEN` (étape 2) et `CLOUDFLARE_ACCOUNT_ID` (étape 1)
   - `ANTHROPIC_API_KEY` (étape 3) et `RESEND_API_KEY` (étape 4)
   - `ADMIN_MOT_DE_PASSE` : un mot de passe long, pour la page Mes contacts

   Ces clés ne doivent jamais apparaître dans le code ni dans une conversation.
6. **Lancer** : onglet Actions, « Mettre en ligne l'API des ateliers », Run workflow. À la fin, le résumé affiche l'adresse, par exemple `https://atelier-api.votre-compte.workers.dev`, et celle de vos contacts.
7. **Brancher les pages** : mettez cette adresse dans `data-api` de `atelier/index.html` et de `atelier/identite/index.html`. Sans adresse, les ateliers marchent quand même : téléchargement libre, contact par e-mail, pas d'IA.

Ensuite, chaque modification de `api/` fusionnée sur `main` remet l'API en ligne toute seule.

## Voir vos contacts

Ouvrez `https://atelier-api.votre-compte.workers.dev/admin` sur votre téléphone ou votre ordinateur. Le navigateur demande un nom (n'importe lequel) et le mot de passe `ADMIN_MOT_DE_PASSE`. Vous y trouvez chaque personne avec son e-mail et son téléphone (touchez pour écrire ou appeler), le nom et les couleurs de sa dernière maquette, l'atelier testé, et un bouton Effacer pour une demande de suppression. « Exporter (CSV) » télécharge la liste pour Excel ou Google Sheets.

## Réglages (`wrangler.toml`, section `[vars]`)

- `MODELE` : le modèle Claude. `claude-opus-5-5` par défaut ; `claude-sonnet-5-5` ou `claude-haiku-5-5` coûtent moins cher. À choisir après un essai sur quelques profils.
- `GENERATIONS_PAR_EMAIL`, `GENERATIONS_PAR_IP`, `GENERATIONS_PAR_JOUR`, `CONTACTS_PAR_IP` : les limites.
- `ORIGINES` : les sites autorisés à appeler l'API (le portfolio en ligne).

Après un changement : `npm run deploy`.

## Avec un terminal (autre méthode)

Depuis `api/`, avec Node.js : `npm install`, `npx wrangler login`, `npx wrangler d1 create atelier` (copiez le `database_id` dans `wrangler.toml`), `npm run db:init`, puis `npx wrangler secret put` pour `ANTHROPIC_API_KEY`, `RESEND_API_KEY` et `ADMIN_MOT_DE_PASSE`, et `npm run deploy`.

## Essai en local

Créez `api/.dev.vars` (jamais versionné) avec `ANTHROPIC_API_KEY=...`, `ADMIN_MOT_DE_PASSE=...` et `ORIGINES=http://127.0.0.1:8000`, puis `npm run db:init:local` et `npm run dev`. Mettez `data-api="http://127.0.0.1:8787"` dans la page le temps de l'essai.
