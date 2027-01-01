<?php
declare(strict_types=1);

// Relais vers Spansh : le navigateur n'a pas le droit d'appeler un autre site, notre serveur oui.
// Il ne peut appeler que deux adresses précises, garde les réponses et limite le nombre de demandes.
class ControllerSpansh extends Controller
{
    private const PER_VISITOR = 40; // recherches par visiteur en 10 minutes
    private const PER_SITE = 60; // appels à Spansh par minute pour tout le site
    private const MAX_SIZE = 15_000_000;

    public function search(): void
    {
        session_write_close();
        $name = $_GET['q'] ?? null;
        $id = $_GET['id'] ?? null;
        if (is_string($name) && trim($name) !== '' && mb_strlen($name) <= 100) {
            [$address, $hours] = ['/systems/field_values/name?q=' . rawurlencode(mb_strtolower(trim($name))), 24 * 7];
        } elseif (is_string($id) && ctype_digit($id) && strlen($id) <= 20) {
            [$address, $hours] = ['/dump/' . $id, 6];
        } else {
            $this->json(['error' => tr('Recherche invalide.')], 400);
        }

        $attempts = new ModelAttempt();
        if ($attempts->tooMany('spansh', $this->ip(), self::PER_VISITOR, 10)) {
            $this->json(['error' => tr('Trop de recherches d’un coup. Attends quelques minutes.')], 429);
        }
        $attempts->record('spansh', $this->ip());

        $cache = new ModelSpanshCache();
        if ($json = $cache->read($address, $hours)) {
            $this->respond($json);
        }
        if ($attempts->tooMany('spansh-site', 'all', self::PER_SITE, 1)) {
            $this->json(['error' => tr('Le site reçoit beaucoup de demandes. Réessaie dans une minute.')], 503);
        }
        $attempts->record('spansh-site', 'all');

        [$code, $json] = $this->download(SPANSH_API . $address);
        if ($code === 200 && json_decode($json) !== null) {
            try {
                $cache->write($address, $json);
            } catch (PDOException $ex) {
                // réponse trop grosse pour la base : on la renvoie quand même
                error_log((string) $ex);
            }
            $this->respond($json);
        }
        if ($code === 404) {
            $this->json(['error' => tr('Système inconnu de Spansh.')], 404);
        }
        // Spansh en panne : une vieille réponse vaut mieux que rien.
        if ($json = $cache->read($address, 24 * 30)) {
            $this->respond($json);
        }
        $this->json(['error' => tr('Spansh ne répond pas pour le moment. Réessaie plus tard.')], 502);
    }

    private function respond(string $json): never
    {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo $json;
        exit();
    }

    // Renvoie [code HTTP, contenu]. Code 0 : pas de réponse.
    private function download(string $url): array
    {
        $content = '';
        $c = curl_init($url);
        curl_setopt_array($c, [
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_TIMEOUT => 40,
            CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => SITE_NAME . ' (' . SITE_URL . ')',
            CURLOPT_WRITEFUNCTION => function ($c, string $chunk) use (&$content): int {
                $content .= $chunk;
                return strlen($content) > self::MAX_SIZE ? 0 : strlen($chunk); // 0 arrête le téléchargement
            },
        ]);
        if (defined('CURLSSLOPT_NATIVE_CA')) {
            // Windows : certificats du système
            curl_setopt($c, CURLOPT_SSL_OPTIONS, CURLSSLOPT_NATIVE_CA);
        }
        $ok = curl_exec($c);
        if ($ok === false) {
            error_log('Spansh : ' . curl_error($c));
            return [0, ''];
        }
        return [curl_getinfo($c, CURLINFO_RESPONSE_CODE), $content];
    }
}
