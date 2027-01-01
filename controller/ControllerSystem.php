<?php
declare(strict_types=1);

// API JSON appelée par public/assets/js/10-account.js pour lire et enregistrer les systèmes.
class ControllerSystem extends Controller
{
    private const MAX_SIZE = 300_000; // octets

    private function apiUser(): array
    {
        return $this->user() ?? $this->json(['error' => tr('Reconnecte-toi.')], 401);
    }

    // Lit et vérifie le JSON envoyé par le navigateur.
    private function body(): array
    {
        if (!$this->csrfIsValid($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
            $this->json(['error' => tr('Recharge la page.')], 403);
        }
        $text = file_get_contents('php://input', false, null, 0, self::MAX_SIZE + 1);
        if (strlen($text) > self::MAX_SIZE) {
            $this->json(['error' => tr('Ce système est trop gros.')], 413);
        }
        $data = json_decode($text, true, 32);
        if (
            !is_array($data) ||
            !is_string($data['name'] ?? null) ||
            $data['name'] === '' ||
            mb_strlen($data['name']) > 160
        ) {
            $this->json(['error' => tr('Données invalides.')], 400);
        }
        return $data;
    }

    public function listAll(): void
    {
        $user = $this->apiUser();
        session_write_close();
        $systems = array_map(
            fn(array $s): array => ['name' => $s['name'], 'version' => $s['version'], 'plan' => json_decode($s['plan'])],
            (new ModelSystem())->all($user['id_user']),
        );
        $this->json(['systems' => $systems]);
    }

    public function save(): void
    {
        $id = $this->apiUser()['id_user'];
        $data = $this->body();
        session_write_close();
        $plan = $data['plan'] ?? null;
        $version = $data['version'] ?? null;
        if (
            !is_int($version) ||
            $version < 0 ||
            !is_array($plan) ||
            !is_array($plan['items'] ?? null) ||
            !is_array($plan['bodies'] ?? null) ||
            !$plan['items'] ||
            !$plan['bodies']
        ) {
            $this->json(['error' => tr('Données invalides.')], 400);
        }
        $model = new ModelSystem();
        if ($version === 0 && $model->count($id) >= ModelSystem::MAXIMUM) {
            $this->json(['error' => tr('maximum de {n} systèmes atteint', ['n' => ModelSystem::MAXIMUM])], 422);
        }
        $new = $model->save(
            $id,
            $data['name'],
            json_encode($plan, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            $version,
        );
        if ($new !== null) {
            $this->json(['version' => $new]);
        }
        // Modifié ailleurs : on renvoie la version du serveur, le navigateur garde les deux.
        $server = $model->one($id, $data['name']);
        if ($server === null) {
            // supprimé ailleurs entre-temps : on le recrée
            $this->json([
                'version' =>
                    $model->save(
                        $id,
                        $data['name'],
                        json_encode($plan, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                        0,
                    ) ?? 1,
            ]);
        }
        $this->json(['version' => $server['version'], 'plan' => json_decode($server['plan'])], 409);
    }

    public function delete(): void
    {
        $id = $this->apiUser()['id_user'];
        $data = $this->body();
        (new ModelSystem())->delete($id, $data['name']);
        $this->json(['ok' => true]);
    }
}
