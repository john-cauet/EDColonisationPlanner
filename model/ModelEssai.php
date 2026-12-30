<?php
declare(strict_types=1);

// Limite le nombre d'actions dans un temps donné (mots de passe devinés, recherches en masse…).
class ModelEssai extends Model
{
    // L'adresse IP n'est jamais gardée en clair, seulement une empreinte.
    private function cle(string $action, string $qui): string
    {
        return hash_hmac('sha256', $action . '|' . $qui, APP_KEY);
    }

    public function noter(string $action, string $qui): void
    {
        $this->requete('INSERT INTO essai (cle) VALUES (?)', [$this->cle($action, $qui)]);
        if (random_int(1, 50) === 1) {
            // de temps en temps, on fait le ménage
            $this->requete('DELETE FROM essai WHERE moment < NOW() - INTERVAL 1 DAY');
        }
    }

    public function trop(string $action, string $qui, int $maximum, int $minutes): bool
    {
        $nombre = $this->requete('SELECT COUNT(*) FROM essai WHERE cle = ? AND moment > NOW() - INTERVAL ? MINUTE', [
            $this->cle($action, $qui),
            $minutes,
        ])->fetchColumn();
        return (int) $nombre >= $maximum;
    }

    public function effacer(string $action, string $qui): void
    {
        $this->requete('DELETE FROM essai WHERE cle = ?', [$this->cle($action, $qui)]);
    }
}
