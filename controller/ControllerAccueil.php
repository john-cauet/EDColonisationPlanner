<?php
declare(strict_types=1);

// L'outil et les pages d'information.
class ControllerAccueil extends Controller
{
    public function outil(): void
    {
        $this->afficher(new ViewOutil());
        if (random_int(1, 50) === 1) {
            $this->menageComptes();
        }
    }

    // De temps en temps : prévient les comptes inactifs, puis supprime ceux qui n'ont pas réagi.
    private function menageComptes(): void
    {
        try {
            $modele = new ModelUtilisateur();
            $modele->supprimerInactifs();
            $langueVisiteur = langue();
            foreach ($modele->aAvertir() as $compte) {
                if (!$modele->marquerAverti($compte['id_utilisateur'])) {
                    continue;
                }
                langue($compte['langue']); // l'email part dans la langue du joueur, pas dans celle du visiteur
                if (!$this->envoyerAvertissement($compte['email'])) {
                    $modele->annulerAvertissement($compte['id_utilisateur']); // on réessaiera
                }
            }
            langue($langueVisiteur);
        } catch (Throwable $ex) {
            error_log((string) $ex); // le visiteur a déjà sa page, rien à lui montrer
        }
    }

    private function envoyerAvertissement(string $email): bool
    {
        return envoyerMail(
            $email,
            tr('Ton compte {site} va être supprimé', ['site' => SITE_NOM]),
            implode("\n\n", [
                tr('Bonjour,'),
                tr('Tu n’as pas utilisé ton compte depuis presque deux ans. Sans connexion de ta part dans les 30 jours, il sera supprimé avec tes systèmes.'),
                tr('Pour le garder, connecte-toi ici :') . "\n" . adressePage('connexion', langue()),
                tr('Si tu n’en as plus besoin, tu n’as rien à faire.'),
            ]),
        );
    }

    public function information(string $page): void
    {
        $this->afficher(new ViewInformation($page));
    }

    // Dit aux moteurs de recherche et aux IA ce qu'ils peuvent lire : tout, sauf l'API.
    public function robots(): void
    {
        header('Content-Type: text/plain; charset=utf-8');
        echo "User-agent: *\nDisallow: " . url('api/') . "\n\nSitemap: " . SITE_URL . url('sitemap.xml') . "\n";
    }

    // La liste des pages à indexer, dans chaque langue
    public function planDuSite(): void
    {
        header('Content-Type: application/xml; charset=utf-8');
        echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        foreach (['', 'guide', 'a-propos'] as $page) {
            foreach (array_keys(LANGUES) as $code) {
                echo '  <url><loc>' . e(adressePage($page, $code)) . "</loc></url>\n";
            }
        }
        echo "</urlset>\n";
    }

    public function introuvable(): void
    {
        http_response_code(404);
        $this->afficher(new ViewInformation('introuvable'));
    }
}
