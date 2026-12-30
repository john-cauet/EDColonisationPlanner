<?php
declare(strict_types=1);

// Chaque requête filtre sur id_utilisateur : personne ne peut lire ou modifier le système d'un autre.
class ModelSysteme extends Model
{
    public const MAXIMUM = 200;

    public function tous(int $idUtilisateur): array
    {
        return $this->requete('SELECT nom, plan, version FROM systeme WHERE id_utilisateur = ? ORDER BY nom', [
            $idUtilisateur,
        ])->fetchAll();
    }

    public function un(int $idUtilisateur, string $nom): ?array
    {
        return $this->requete('SELECT nom, plan, version FROM systeme WHERE id_utilisateur = ? AND nom = ?', [
            $idUtilisateur,
            $nom,
        ])->fetch() ?:
            null;
    }

    public function compter(int $idUtilisateur): int
    {
        return (int) $this->requete('SELECT COUNT(*) FROM systeme WHERE id_utilisateur = ?', [
            $idUtilisateur,
        ])->fetchColumn();
    }

    // $version : celle que le navigateur connaît, 0 pour un nouveau système.
    // Renvoie la nouvelle version, ou null si le système a changé entre-temps.
    public function enregistrer(int $idUtilisateur, string $nom, string $plan, int $version): ?int
    {
        if ($version === 0) {
            try {
                $this->requete('INSERT INTO systeme (id_utilisateur, nom, plan) VALUES (?, ?, ?)', [
                    $idUtilisateur,
                    $nom,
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
        $modifie = $this->requete(
            'UPDATE systeme SET plan = ?, version = version + 1 WHERE id_utilisateur = ? AND nom = ? AND version = ?',
            [$plan, $idUtilisateur, $nom, $version],
        )->rowCount();
        return $modifie === 1 ? $version + 1 : null;
    }

    public function supprimer(int $idUtilisateur, string $nom): void
    {
        $this->requete('DELETE FROM systeme WHERE id_utilisateur = ? AND nom = ?', [$idUtilisateur, $nom]);
    }
}
