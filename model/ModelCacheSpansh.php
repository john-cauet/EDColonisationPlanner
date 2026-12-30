<?php
declare(strict_types=1);

class ModelCacheSpansh extends Model
{
    // Renvoie la réponse gardée si elle a moins de $heures heures.
    public function lire(string $adresse, int $heures): ?string
    {
        $contenu = $this->requete(
            'SELECT contenu FROM cache_spansh WHERE cle = ? AND moment > NOW() - INTERVAL ? HOUR',
            [hash('sha256', $adresse), $heures],
        )->fetchColumn();
        return $contenu === false ? null : (gzuncompress($contenu) ?: null);
    }

    public function ecrire(string $adresse, string $json): void
    {
        $this->requete('REPLACE INTO cache_spansh (cle, contenu, moment) VALUES (?, ?, NOW())', [
            hash('sha256', $adresse),
            gzcompress($json),
        ]);
        if (random_int(1, 50) === 1) {
            $this->requete('DELETE FROM cache_spansh WHERE moment < NOW() - INTERVAL 30 DAY');
        }
    }
}
