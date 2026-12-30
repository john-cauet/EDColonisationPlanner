<?php
declare(strict_types=1);

// API JSON appelée par public/assets/js/10-compte.js pour lire et enregistrer les systèmes.
class ControllerSysteme extends Controller
{
    private const TAILLE_MAXIMUM = 300_000; // octets

    private function utilisateurApi(): array
    {
        return $this->utilisateur() ?? $this->json(['error' => tr('Reconnecte-toi.')], 401);
    }

    // Lit et vérifie le JSON envoyé par le navigateur.
    private function corps(): array
    {
        if (!$this->csrfValide($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
            $this->json(['error' => tr('Recharge la page.')], 403);
        }
        $texte = file_get_contents('php://input', false, null, 0, self::TAILLE_MAXIMUM + 1);
        if (strlen($texte) > self::TAILLE_MAXIMUM) {
            $this->json(['error' => tr('Ce système est trop gros.')], 413);
        }
        $donnees = json_decode($texte, true, 32);
        if (
            !is_array($donnees) ||
            !is_string($donnees['nom'] ?? null) ||
            $donnees['nom'] === '' ||
            mb_strlen($donnees['nom']) > 160
        ) {
            $this->json(['error' => tr('Données invalides.')], 400);
        }
        return $donnees;
    }

    public function lister(): void
    {
        $utilisateur = $this->utilisateurApi();
        session_write_close();
        $systemes = array_map(
            fn(array $s): array => ['nom' => $s['nom'], 'version' => $s['version'], 'plan' => json_decode($s['plan'])],
            (new ModelSysteme())->tous($utilisateur['id_utilisateur']),
        );
        $this->json(['systemes' => $systemes]);
    }

    public function enregistrer(): void
    {
        $id = $this->utilisateurApi()['id_utilisateur'];
        $donnees = $this->corps();
        session_write_close();
        $plan = $donnees['plan'] ?? null;
        $version = $donnees['version'] ?? null;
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
        $modele = new ModelSysteme();
        if ($version === 0 && $modele->compter($id) >= ModelSysteme::MAXIMUM) {
            $this->json(['error' => tr('maximum de {n} systèmes atteint', ['n' => ModelSysteme::MAXIMUM])], 422);
        }
        $nouvelle = $modele->enregistrer(
            $id,
            $donnees['nom'],
            json_encode($plan, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            $version,
        );
        if ($nouvelle !== null) {
            $this->json(['version' => $nouvelle]);
        }
        // Modifié ailleurs : on renvoie la version du serveur, le navigateur garde les deux.
        $serveur = $modele->un($id, $donnees['nom']);
        if ($serveur === null) {
            // supprimé ailleurs entre-temps : on le recrée
            $this->json([
                'version' =>
                    $modele->enregistrer(
                        $id,
                        $donnees['nom'],
                        json_encode($plan, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                        0,
                    ) ?? 1,
            ]);
        }
        $this->json(['version' => $serveur['version'], 'plan' => json_decode($serveur['plan'])], 409);
    }

    public function supprimer(): void
    {
        $id = $this->utilisateurApi()['id_utilisateur'];
        $donnees = $this->corps();
        (new ModelSysteme())->supprimer($id, $donnees['nom']);
        $this->json(['ok' => true]);
    }
}
