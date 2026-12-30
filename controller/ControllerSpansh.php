<?php
declare(strict_types=1);

// Relais vers Spansh : le navigateur n'a pas le droit d'appeler un autre site, notre serveur oui.
// Il ne peut appeler que deux adresses précises, garde les réponses et limite le nombre de demandes.
class ControllerSpansh extends Controller
{
    private const PAR_VISITEUR = 40; // recherches par visiteur en 10 minutes
    private const PAR_SITE = 60; // appels à Spansh par minute pour tout le site
    private const TAILLE_MAXIMUM = 15_000_000;

    public function chercher(): void
    {
        session_write_close();
        $nom = $_GET['q'] ?? null;
        $id = $_GET['id'] ?? null;
        if (is_string($nom) && trim($nom) !== '' && mb_strlen($nom) <= 100) {
            [$adresse, $heures] = ['/systems/field_values/name?q=' . rawurlencode(mb_strtolower(trim($nom))), 24 * 7];
        } elseif (is_string($id) && ctype_digit($id) && strlen($id) <= 20) {
            [$adresse, $heures] = ['/dump/' . $id, 6];
        } else {
            $this->json(['error' => tr('Recherche invalide.')], 400);
        }

        $essais = new ModelEssai();
        if ($essais->trop('spansh', $this->ip(), self::PAR_VISITEUR, 10)) {
            $this->json(['error' => tr('Trop de recherches d’un coup. Attends quelques minutes.')], 429);
        }
        $essais->noter('spansh', $this->ip());

        $cache = new ModelCacheSpansh();
        if ($json = $cache->lire($adresse, $heures)) {
            $this->renvoyer($json);
        }
        if ($essais->trop('spansh-site', 'tous', self::PAR_SITE, 1)) {
            $this->json(['error' => tr('Le site reçoit beaucoup de demandes. Réessaie dans une minute.')], 503);
        }
        $essais->noter('spansh-site', 'tous');

        [$code, $json] = $this->telecharger(SPANSH_API . $adresse);
        if ($code === 200 && json_decode($json) !== null) {
            try {
                $cache->ecrire($adresse, $json);
            } catch (PDOException $ex) {
                // réponse trop grosse pour la base : on la renvoie quand même
                error_log((string) $ex);
            }
            $this->renvoyer($json);
        }
        if ($code === 404) {
            $this->json(['error' => tr('Système inconnu de Spansh.')], 404);
        }
        // Spansh en panne : une vieille réponse vaut mieux que rien.
        if ($json = $cache->lire($adresse, 24 * 30)) {
            $this->renvoyer($json);
        }
        $this->json(['error' => tr('Spansh ne répond pas pour le moment. Réessaie plus tard.')], 502);
    }

    private function renvoyer(string $json): never
    {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo $json;
        exit();
    }

    // Renvoie [code HTTP, contenu]. Code 0 : pas de réponse.
    private function telecharger(string $url): array
    {
        $contenu = '';
        $c = curl_init($url);
        curl_setopt_array($c, [
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_TIMEOUT => 40,
            CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => SITE_NOM . ' (' . SITE_URL . ')',
            CURLOPT_WRITEFUNCTION => function ($c, string $morceau) use (&$contenu): int {
                $contenu .= $morceau;
                return strlen($contenu) > self::TAILLE_MAXIMUM ? 0 : strlen($morceau); // 0 arrête le téléchargement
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
        return [curl_getinfo($c, CURLINFO_RESPONSE_CODE), $contenu];
    }
}
