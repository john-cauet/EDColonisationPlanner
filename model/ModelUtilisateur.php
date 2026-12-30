<?php
declare(strict_types=1);

class ModelUtilisateur extends Model
{
    public function parEmail(string $email): ?array
    {
        return $this->requete('SELECT * FROM utilisateur WHERE email = ?', [$email])->fetch() ?: null;
    }

    public function parId(int $id): ?array
    {
        return $this->requete('SELECT * FROM utilisateur WHERE id_utilisateur = ?', [$id])->fetch() ?: null;
    }

    // Renvoie l'id créé, ou null si l'email existe déjà (la base a une clé unique sur l'email).
    public function creer(string $email, string $motDePasse): ?int
    {
        try {
            $this->requete('INSERT INTO utilisateur (email, mot_de_passe) VALUES (?, ?)', [
                $email,
                password_hash($motDePasse, PASSWORD_DEFAULT),
            ]);
        } catch (PDOException $ex) {
            if (($ex->errorInfo[1] ?? 0) === 1062) {
                return null;
            }
            throw $ex;
        }
        return (int) $this->bdd()->lastInsertId();
    }

    // version_session + 1 : les autres appareils sont déconnectés.
    public function changerMotDePasse(int $id, string $motDePasse): void
    {
        $this->requete(
            'UPDATE utilisateur SET mot_de_passe = ?, version_session = version_session + 1 WHERE id_utilisateur = ?',
            [password_hash($motDePasse, PASSWORD_DEFAULT), $id],
        );
        $this->requete('DELETE FROM reinitialisation WHERE id_utilisateur = ?', [$id]);
    }

    // Les systèmes et le lien de réinitialisation partent avec (ON DELETE CASCADE).
    public function supprimer(int $id): void
    {
        $this->requete('DELETE FROM utilisateur WHERE id_utilisateur = ?', [$id]);
    }

    // Crée un lien valable une heure et renvoie son jeton. Un nouveau lien remplace l'ancien.
    public function creerJeton(int $id): string
    {
        $jeton = bin2hex(random_bytes(32));
        $this->requete(
            'REPLACE INTO reinitialisation (id_utilisateur, jeton_hache, expire) VALUES (?, ?, NOW() + INTERVAL 1 HOUR)',
            [$id, hash('sha256', $jeton)],
        );
        return $jeton;
    }

    public function idParJeton(string $jeton): ?int
    {
        $id = $this->requete('SELECT id_utilisateur FROM reinitialisation WHERE jeton_hache = ? AND expire > NOW()', [
            hash('sha256', $jeton),
        ])->fetchColumn();
        return $id === false ? null : (int) $id;
    }
}
