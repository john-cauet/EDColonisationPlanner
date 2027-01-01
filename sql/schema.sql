-- Base de données du site. À importer dans phpMyAdmin ou avec : mysql colonisation < sql/schema.sql

CREATE TABLE `user` (
  id_user INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,                -- haché, jamais en clair
  session_version INT UNSIGNED NOT NULL DEFAULT 1, -- change avec le mot de passe : déconnecte les autres appareils
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_activity DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,     -- un compte inactif depuis deux ans est supprimé
  warned_at DATETIME NULL,                       -- quand l'email « ton compte va être supprimé » est parti
  language CHAR(2) NOT NULL DEFAULT 'en',        -- langue de cet email
  KEY by_activity (last_activity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Un utilisateur a plusieurs systèmes. Le plan est gardé en JSON, tel que le JavaScript l'utilise.
CREATE TABLE star_system (
  id_star_system INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_user INT UNSIGNED NOT NULL,
  name VARCHAR(160) COLLATE utf8mb4_bin NOT NULL,
  plan MEDIUMTEXT NOT NULL,
  version INT UNSIGNED NOT NULL DEFAULT 1,       -- +1 à chaque enregistrement, pour repérer les conflits
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY one_name_per_user (id_user, name),
  CONSTRAINT fk_star_system_user FOREIGN KEY (id_user)
    REFERENCES `user` (id_user) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Liens « mot de passe oublié ». On garde l'empreinte du jeton, pas le jeton.
CREATE TABLE password_reset (
  id_user INT UNSIGNED PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  CONSTRAINT fk_password_reset_user FOREIGN KEY (id_user)
    REFERENCES `user` (id_user) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Compteur d'essais : connexions ratées, inscriptions, recherches Spansh.
CREATE TABLE attempt (
  id_attempt BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fingerprint CHAR(64) NOT NULL,                 -- empreinte de l'action + adresse IP
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY by_fingerprint (fingerprint, created_at),
  KEY by_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Réponses de Spansh déjà reçues, pour ne pas redemander la même chose.
CREATE TABLE spansh_cache (
  fingerprint CHAR(64) PRIMARY KEY,
  content MEDIUMBLOB NOT NULL,                   -- JSON compressé
  created_at DATETIME NOT NULL,
  KEY by_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
