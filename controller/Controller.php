<?php
declare(strict_types=1);

// Classe mère des contrôleurs : ce dont ils ont tous besoin.
abstract class Controller
{
    private static ?array $utilisateur = null;
    private static bool $cherche = false;

    // Utilisateur connecté, ou null.
    protected function utilisateur(): ?array
    {
        if (!self::$cherche) {
            self::$cherche = true;
            if (isset($_SESSION['id_utilisateur'])) {
                $u = (new ModelUtilisateur())->parId($_SESSION['id_utilisateur']);
                // compte supprimé, ou mot de passe changé sur un autre appareil
                if ($u && $u['version_session'] === $_SESSION['version_session']) {
                    self::$utilisateur = $u;
                    // une écriture par jour suffit
                    if (strtotime($u['derniere_activite']) < time() - 24 * 3600) {
                        (new ModelUtilisateur())->noterActivite($u['id_utilisateur'], langue());
                    }
                } else {
                    $this->fermerSession();
                }
            }
        }
        return self::$utilisateur;
    }

    protected function ouvrirSession(array $utilisateur): void
    {
        session_regenerate_id(true); // nouvel identifiant : évite le vol par fixation de session
        $_SESSION = [
            'id_utilisateur' => $utilisateur['id_utilisateur'],
            'version_session' => $utilisateur['version_session'],
        ];
        self::$utilisateur = $utilisateur;
        self::$cherche = true;
        (new ModelUtilisateur())->noterActivite($utilisateur['id_utilisateur'], langue());
    }

    protected function fermerSession(): void
    {
        $_SESSION = [];
        session_regenerate_id(true);
        self::$utilisateur = null;
        self::$cherche = true;
    }

    protected function exigerConnexion(): array
    {
        return $this->utilisateur() ?? $this->rediriger('connexion');
    }

    protected function csrfValide(string $jeton): bool
    {
        return isset($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $jeton);
    }

    // À appeler au début de chaque traitement de formulaire.
    protected function verifierCsrf(): void
    {
        $jeton = $_POST['csrf'] ?? '';
        if (!is_string($jeton) || !$this->csrfValide($jeton)) {
            flash(tr('La page avait expiré. Recommence.'));
            $this->rediriger('connexion');
        }
    }

    // Lit un champ de formulaire. Un tableau envoyé à la place d'un texte est ignoré.
    protected function champ(string $nom): string
    {
        $valeur = $_POST[$nom] ?? '';
        return is_string($valeur) ? $valeur : '';
    }

    protected function ip(): string
    {
        return $_SERVER['REMOTE_ADDR'] ?? 'inconnue';
    }

    protected function rediriger(string $chemin): never
    {
        header('Location: ' . url($chemin), true, 303);
        exit();
    }

    protected function json(array $donnees, int $code = 200): never
    {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        exit();
    }

    protected function afficher(View $vue): void
    {
        $vue->utilisateur = $this->utilisateur();
        echo $vue->page();
    }
}
