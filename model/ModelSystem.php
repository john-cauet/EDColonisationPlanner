<?php
declare(strict_types=1);

// Chaque requête filtre sur id_user : personne ne peut lire ou modifier le système d'un autre.
class ModelSystem extends Model
{
    public const MAXIMUM = 200;

    public function all(int $userId): array
    {
        return $this->query('SELECT name, plan, version FROM star_system WHERE id_user = ? ORDER BY name', [
            $userId,
        ])->fetchAll();
    }

    public function one(int $userId, string $name): ?array
    {
        return $this->query('SELECT name, plan, version FROM star_system WHERE id_user = ? AND name = ?', [
            $userId,
            $name,
        ])->fetch() ?:
            null;
    }

    public function count(int $userId): int
    {
        return (int) $this->query('SELECT COUNT(*) FROM star_system WHERE id_user = ?', [
            $userId,
        ])->fetchColumn();
    }

    // $version : celle que le navigateur connaît, 0 pour un nouveau système.
    // Renvoie la nouvelle version, ou null si le système a changé entre-temps.
    public function save(int $userId, string $name, string $plan, int $version): ?int
    {
        if ($version === 0) {
            try {
                $this->query('INSERT INTO star_system (id_user, name, plan) VALUES (?, ?, ?)', [
                    $userId,
                    $name,
                    $plan,
                ]);
                return 1;
            } catch (PDOException $ex) {
                if (($ex->errorInfo[1] ?? 0) === 1062) {
                    return null;
                }
                throw $ex;
            }
        }
        $changed = $this->query(
            'UPDATE star_system SET plan = ?, version = version + 1 WHERE id_user = ? AND name = ? AND version = ?',
            [$plan, $userId, $name, $version],
        )->rowCount();
        return $changed === 1 ? $version + 1 : null;
    }

    public function delete(int $userId, string $name): void
    {
        $this->query('DELETE FROM star_system WHERE id_user = ? AND name = ?', [$userId, $name]);
    }
}
