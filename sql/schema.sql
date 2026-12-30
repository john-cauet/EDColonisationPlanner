-- Base de données du site. À importer dans phpMyAdmin ou avec : mysql colonisation < sql/schema.sql

CREATE TABLE utilisateur (
  id_utilisateur INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,            -- haché, jamais en clair
  version_session INT UNSIGNED NOT NULL DEFAULT 1, -- change avec le mot de passe : déconnecte les autres appareils
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  derniere_activite DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, -- un compte inactif depuis deux ans est supprimé
  date_avertissement DATETIME NULL,              -- quand l'email « ton compte va être supprimé » est parti
  langue CHAR(2) NOT NULL DEFAULT 'en',          -- langue de cet email
  KEY par_activite (derniere_activite)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Un utilisateur a plusieurs systèmes. Le plan est gardé en JSON, tel que le JavaScript l'utilise.
CREATE TABLE systeme (
  id_systeme INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_utilisateur INT UNSIGNED NOT NULL,
  nom VARCHAR(160) COLLATE utf8mb4_bin NOT NULL,
  plan MEDIUMTEXT NOT NULL,
  version INT UNSIGNED NOT NULL DEFAULT 1,       -- +1 à chaque enregistrement, pour repérer les conflits
  date_modification DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY un_nom_par_utilisateur (id_utilisateur, nom),
  CONSTRAINT fk_systeme_utilisateur FOREIGN KEY (id_utilisateur)
    REFERENCES utilisateur (id_utilisateur) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Liens « mot de passe oublié ». On garde l'empreinte du jeton, pas le jeton.
CREATE TABLE reinitialisation (
  id_utilisateur INT UNSIGNED PRIMARY KEY,
  jeton_hache CHAR(64) NOT NULL UNIQUE,
  expire DATETIME NOT NULL,
  CONSTRAINT fk_reinit_utilisateur FOREIGN KEY (id_utilisateur)
    REFERENCES utilisateur (id_utilisateur) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Compteur d'essais : connexions ratées, inscriptions, recherches Spansh.
CREATE TABLE essai (
  id_essai BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cle CHAR(64) NOT NULL,                         -- empreinte de l'action + adresse IP
  moment DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY par_cle (cle, moment),
  KEY par_moment (moment)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Réponses de Spansh déjà reçues, pour ne pas redemander la même chose.
CREATE TABLE cache_spansh (
  cle CHAR(64) PRIMARY KEY,
  contenu MEDIUMBLOB NOT NULL,                   -- JSON compressé
  moment DATETIME NOT NULL,
  KEY par_moment (moment)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
