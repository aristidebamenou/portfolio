# API de l'atelier

Petit serveur Cloudflare Worker pour la page `atelier/` : il garde les contacts des visiteurs (avec leur accord), demande les textes à Claude et vous prévient par e-mail quand quelqu'un veut compléter son site. Gratuit chez Cloudflare jusqu'à 100 000 requêtes par jour.

- `POST /contact` : e-mail, téléphone facultatif, consentement. Rend un jeton de session (24 h).
- `POST /generer` : accroche, 3 prestations, bouton, couleurs. 3 propositions par e-mail et par jour, 10 par adresse IP, 300 au total.
- `POST /demande` : « Compléter mon site ». Enregistre la maquette et vous écrit.
- Chaque nuit : les contacts de plus de 12 mois sont effacés.

Ni cookie, ni photo, ni adresse IP en clair : une empreinte de l'IP qui change chaque jour sert seulement aux limites. L'e-mail du visiteur n'est jamais envoyé à Claude.

## Mise en route (une seule fois)

Il faut Node.js. Dans un terminal, depuis le dossier `api/` :

1. **Installer** : `npm install`
2. **Se connecter à Cloudflare** : `npx wrangler login` (le navigateur s'ouvre).
3. **Créer la base** : `npx wrangler d1 create atelier`. Copiez l'identifiant affiché (`database_id`) dans `wrangler.toml`, à la place de `A_REMPLACER_PAR_L_ID_DONNE_PAR_WRANGLER`. Puis : `npm run db:init`.
4. **Clé Claude** : créez une clé dans la Console Claude (platform.claude.com, menu API Keys), réglez un plafond de dépense mensuel, puis : `npx wrangler secret put ANTHROPIC_API_KEY` et collez la clé quand on vous la demande. Elle ne doit jamais apparaître dans le code ni dans une conversation.
5. **E-mails** : créez un compte Resend (resend.com) **avec l'adresse qui doit recevoir les demandes** (celle de `EMAIL_ARISTIDE` dans `wrangler.toml`). Sans nom de domaine, Resend n'écrit qu'à cette adresse, ce qui suffit ici. Créez une clé API, puis : `npx wrangler secret put RESEND_API_KEY`.
6. **Publier** : `npm run deploy`. Wrangler affiche l'adresse du Worker, par exemple `https://atelier-api.votre-compte.workers.dev`.
7. **Brancher la page** : dans `atelier/index.html`, mettez cette adresse dans `data-api` : `<html lang="fr" data-api="https://atelier-api.votre-compte.workers.dev">`. Sans cette adresse, l'atelier marche quand même, sans IA, et « Compléter mon site » ouvre un e-mail.

## Réglages (`wrangler.toml`, section `[vars]`)

- `MODELE` : le modèle Claude. `claude-opus-5-5` par défaut ; `claude-sonnet-5-5` ou `claude-haiku-5-5` coûtent moins cher. À choisir après un essai sur quelques profils.
- `GENERATIONS_PAR_EMAIL`, `GENERATIONS_PAR_IP`, `GENERATIONS_PAR_JOUR`, `CONTACTS_PAR_IP` : les limites.
- `ORIGINES` : les sites autorisés à appeler l'API (le portfolio en ligne).

Après un changement : `npm run deploy`.

## Voir les contacts et les demandes

```bash
npx wrangler d1 execute atelier --remote --command "SELECT email, telephone, datetime(cree_le, 'unixepoch') FROM contacts ORDER BY cree_le DESC"
npx wrangler d1 execute atelier --remote --command "SELECT c.email, d.contenu FROM demandes d JOIN contacts c ON c.id = d.contact_id ORDER BY d.cree_le DESC"
```

Effacer un contact sur demande : `npx wrangler d1 execute atelier --remote --command "DELETE FROM demandes WHERE contact_id = (SELECT id FROM contacts WHERE email = 'adresse@exemple.fr'); DELETE FROM generations WHERE contact_id = (SELECT id FROM contacts WHERE email = 'adresse@exemple.fr'); DELETE FROM jetons WHERE contact_id = (SELECT id FROM contacts WHERE email = 'adresse@exemple.fr'); DELETE FROM contacts WHERE email = 'adresse@exemple.fr'"`

## Essai en local

Créez `api/.dev.vars` (jamais versionné) avec `ANTHROPIC_API_KEY=...` et `ORIGINES=http://127.0.0.1:8000`, puis `npm run db:init:local` et `npm run dev`. Mettez `data-api="http://127.0.0.1:8787"` dans la page le temps de l'essai.
