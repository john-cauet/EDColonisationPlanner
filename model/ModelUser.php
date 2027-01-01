<?php
declare(strict_types=1);

class ModelUser extends Model
{
    public function byEmail(string $email): ?array
    {
        return $this->query('SELECT * FROM user WHERE email = ?', [$email])->fetch() ?: null;
    }

    public function byId(int $id): ?array
    {
        return $this->query('SELECT * FROM user WHERE id_user = ?', [$id])->fetch() ?: null;
    }

    // Renvoie l'id créé, ou null si l'email existe déjà (la base a une clé unique sur l'email).
    public function create(string $email, string $password): ?int
    {
        try {
            $this->query('INSERT INTO user (email, password) VALUES (?, ?)', [
                $email,
                password_hash($password, PASSWORD_DEFAULT),
            ]);
        } catch (PDOException $ex) {
            if (($ex->errorInfo[1] ?? 0) === 1062) {
                return null;
            }
            throw $ex;
        }
        return (int) $this->db()->lastInsertId();
    }

    // session_version + 1 : les autres appareils sont déconnectés.
    public function changePassword(int $id, string $password): void
    {
        $this->query(
            'UPDATE user SET password = ?, session_version = session_version + 1 WHERE id_user = ?',
            [password_hash($password, PASSWORD_DEFAULT), $id],
        );
        $this->query('DELETE FROM password_reset WHERE id_user = ?', [$id]);
    }

    // Les systèmes et le lien de réinitialisation partent avec (ON DELETE CASCADE).
    public function delete(int $id): void
    {
        $this->query('DELETE FROM user WHERE id_user = ?', [$id]);
    }

    // Crée un lien valable une heure et renvoie son jeton. Un nouveau lien remplace l'ancien.
    public function createToken(int $id): string
    {
        $token = bin2hex(random_bytes(32));
        $this->query(
            'REPLACE INTO password_reset (id_user, token_hash, expires_at) VALUES (?, ?, NOW() + INTERVAL 1 HOUR)',
            [$id, hash('sha256', $token)],
        );
        return $token;
    }

    public function idByToken(string $token): ?int
    {
        $id = $this->query('SELECT id_user FROM password_reset WHERE token_hash = ? AND expires_at > NOW()', [
            hash('sha256', $token),
        ])->fetchColumn();
        return $id === false ? null : (int) $id;
    }

    // Le compte vient de servir : le délai de deux ans repart de zéro.
    public function recordActivity(int $id, string $language): void
    {
        $this->query(
            'UPDATE user SET last_activity = NOW(), warned_at = NULL, language = ? WHERE id_user = ?',
            [$language, $id],
        );
    }

    // Quelques comptes inactifs depuis 23 mois, pas encore avertis.
    public function toWarn(): array
    {
        return $this->query(
            'SELECT id_user, email, language FROM user
             WHERE last_activity < NOW() - INTERVAL 23 MONTH AND warned_at IS NULL
             LIMIT 5',
        )->fetchAll();
    }

    // Renvoie false si une autre visite s'en occupe déjà : l'email ne part qu'une fois.
    public function markWarned(int $id): bool
    {
        return $this->query(
            'UPDATE user SET warned_at = NOW() WHERE id_user = ? AND warned_at IS NULL',
            [$id],
        )->rowCount() === 1;
    }

    public function cancelWarning(int $id): void
    {
        $this->query('UPDATE user SET warned_at = NULL WHERE id_user = ?', [$id]);
    }

    // Deux ans sans activité ET averti depuis 30 jours : personne n'est supprimé sans avoir été prévenu.
    public function deleteInactive(): void
    {
        $this->query(
            'DELETE FROM user
             WHERE last_activity < NOW() - INTERVAL 2 YEAR AND warned_at < NOW() - INTERVAL 30 DAY',
        );
    }
}
