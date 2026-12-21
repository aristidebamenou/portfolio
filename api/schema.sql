-- Base D1 de l'atelier. À lancer une fois : npm run db:init
-- Les dates sont en secondes (temps Unix). Aucune photo, aucune adresse IP en clair.

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  telephone TEXT NOT NULL DEFAULT '',
  consentement_le INTEGER NOT NULL,
  cree_le INTEGER NOT NULL,
  maj_le INTEGER NOT NULL
);

-- Session de l'atelier : un jeton valable 24 h, gardé seulement dans l'onglet du visiteur
CREATE TABLE IF NOT EXISTS jetons (
  jeton TEXT PRIMARY KEY,
  contact_id INTEGER NOT NULL REFERENCES contacts(id),
  ip TEXT NOT NULL,
  cree_le INTEGER NOT NULL
);

-- Compteur des propositions de l'IA, pour les limites par jour
CREATE TABLE IF NOT EXISTS generations (
  id INTEGER PRIMARY KEY,
  contact_id INTEGER NOT NULL REFERENCES contacts(id),
  ip TEXT NOT NULL,
  jour TEXT NOT NULL,
  cree_le INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS generations_jour ON generations (jour, contact_id);

-- Maquettes envoyées ou téléchargées : la maquette en JSON (sans photo)
CREATE TABLE IF NOT EXISTS demandes (
  id INTEGER PRIMARY KEY,
  contact_id INTEGER NOT NULL REFERENCES contacts(id),
  atelier TEXT NOT NULL DEFAULT 'site',          -- site, identite ou repas (liste de courses)
  motif TEXT NOT NULL DEFAULT 'demande',         -- demande (« Envoyer ma maquette ») ou telechargement
  contenu TEXT NOT NULL,
  cree_le INTEGER NOT NULL
);
