-- Mise à jour d'une base DÉJÀ en ligne : suppression des comptes inactifs.
-- À lancer une seule fois, AVANT d'envoyer les nouveaux fichiers PHP. Aucune donnée n'est effacée.
-- Pour une nouvelle installation, schema.sql suffit.
-- Les comptes existants partent de la date du jour : personne n'est supprimé avant deux ans.

ALTER TABLE utilisateur
  ADD COLUMN derniere_activite DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN date_avertissement DATETIME NULL,
  ADD COLUMN langue CHAR(2) NOT NULL DEFAULT 'en',
  ADD KEY par_activite (derniere_activite);
