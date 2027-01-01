<?php
declare(strict_types=1);

// Classe mère des contrôleurs : ce dont ils ont tous besoin.
abstract class Controller
{
    private static ?array $user = null;
    private static bool $loaded = false;

    // Utilisateur connecté, ou null.
    protected function user(): ?array
    {
        if (!self::$loaded) {
            self::$loaded = true;
            if (isset($_SESSION['id_user'])) {
                $u = (new ModelUser())->byId($_SESSION['id_user']);
                // compte supprimé, ou mot de passe changé sur un autre appareil
                if ($u && $u['session_version'] === $_SESSION['session_version']) {
                    self::$user = $u;
                    // une écriture par jour suffit
                    if (strtotime($u['last_activity']) < time() - 24 * 3600) {
                        (new ModelUser())->recordActivity($u['id_user'], language());
                    }
                } else {
                    $this->closeSession();
                }
            }
        }
        return self::$user;
    }

    protected function openSession(array $user): void
    {
        session_regenerate_id(true); // nouvel identifiant : évite le vol par fixation de session
        $_SESSION = [
            'id_user' => $user['id_user'],
            'session_version' => $user['session_version'],
        ];
        self::$user = $user;
        self::$loaded = true;
        (new ModelUser())->recordActivity($user['id_user'], language());
    }

    protected function closeSession(): void
    {
        $_SESSION = [];
        session_regenerate_id(true);
        self::$user = null;
        self::$loaded = true;
    }

    protected function requireLogin(): array
    {
        return $this->user() ?? $this->redirect('login');
    }

    protected function csrfIsValid(string $token): bool
    {
        return isset($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $token);
    }

    // À appeler au début de chaque traitement de formulaire.
    protected function checkCsrf(): void
    {
        $token = $_POST['csrf'] ?? '';
        if (!is_string($token) || !$this->csrfIsValid($token)) {
            flash(tr('La page avait expiré. Recommence.'));
            $this->redirect('login');
        }
    }

    // Lit un champ de formulaire. Un tableau envoyé à la place d'un texte est ignoré.
    protected function field(string $name): string
    {
        $value = $_POST[$name] ?? '';
        return is_string($value) ? $value : '';
    }

    protected function ip(): string
    {
        return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    }

    protected function redirect(string $path): never
    {
        header('Location: ' . url($path), true, 303);
        exit();
    }

    protected function json(array $data, int $code = 200): never
    {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        exit();
    }

    protected function render(View $view): void
    {
        $view->user = $this->user();
        echo $view->page();
    }
}
