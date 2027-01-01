<?php
declare(strict_types=1);

class ModelSpanshCache extends Model
{
    private const MAXIMUM = 1000;

    // Renvoie la réponse gardée si elle a moins de $heures heures.
    public function read(string $address, int $hours): ?string
    {
        $content = $this->query(
            'SELECT content FROM spansh_cache WHERE fingerprint = ? AND created_at > NOW() - INTERVAL ? HOUR',
            [hash('sha256', $address), $hours],
        )->fetchColumn();
        return $content === false ? null : (gzuncompress($content) ?: null);
    }

    public function write(string $address, string $json): void
    {
        $this->query('REPLACE INTO spansh_cache (fingerprint, content, created_at) VALUES (?, ?, NOW())', [
            hash('sha256', $address),
            gzcompress($json),
        ]);
        if (random_int(1, 20) === 1) {
            $this->clean();
        }
    }

    // Garde au plus MAXIMUM réponses, les plus récentes, et aucune de plus de 30 jours.
    public function clean(): void
    {
        $this->query('DELETE FROM spansh_cache WHERE created_at < NOW() - INTERVAL 30 DAY');
        $limit = $this->query(
            'SELECT created_at FROM spansh_cache ORDER BY created_at DESC LIMIT 1 OFFSET ' . self::MAXIMUM,
        )->fetchColumn();
        if ($limit !== false) {
            $this->query('DELETE FROM spansh_cache WHERE created_at <= ?', [$limit]);
        }
    }
}
