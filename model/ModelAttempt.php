<?php
declare(strict_types=1);

// Limite le nombre d'actions dans un temps donné (mots de passe devinés, recherches en masse…).
class ModelAttempt extends Model
{
    // L'adresse IP n'est jamais gardée en clair, seulement une empreinte.
    private function key(string $action, string $who): string
    {
        return hash_hmac('sha256', $action . '|' . $who, APP_KEY);
    }

    public function record(string $action, string $who): void
    {
        $this->query('INSERT INTO attempt (fingerprint) VALUES (?)', [$this->key($action, $who)]);
        if (random_int(1, 50) === 1) {
            // de temps en temps, on fait le ménage
            $this->query('DELETE FROM attempt WHERE created_at < NOW() - INTERVAL 1 DAY');
        }
    }

    public function tooMany(string $action, string $who, int $maximum, int $minutes): bool
    {
        $count = $this->query('SELECT COUNT(*) FROM attempt WHERE fingerprint = ? AND created_at > NOW() - INTERVAL ? MINUTE', [
            $this->key($action, $who),
            $minutes,
        ])->fetchColumn();
        return (int) $count >= $maximum;
    }

    public function clear(string $action, string $who): void
    {
        $this->query('DELETE FROM attempt WHERE fingerprint = ?', [$this->key($action, $who)]);
    }
}
