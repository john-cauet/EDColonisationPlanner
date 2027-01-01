<?php
declare(strict_types=1);

// L'outil et les pages d'information.
class ControllerHome extends Controller
{
    public function tool(): void
    {
        $this->render(new ViewTool());
        if (random_int(1, 50) === 1) {
            $this->cleanAccounts();
        }
    }

    // De temps en temps : prévient les comptes inactifs, puis supprime ceux qui n'ont pas réagi.
    private function cleanAccounts(): void
    {
        try {
            $model = new ModelUser();
            $model->deleteInactive();
            $visitorLanguage = language();
            foreach ($model->toWarn() as $account) {
                if (!$model->markWarned($account['id_user'])) {
                    continue;
                }
                language($account['language']); // l'email part dans la langue du joueur, pas dans celle du visiteur
                if (!$this->sendWarning($account['email'])) {
                    $model->cancelWarning($account['id_user']); // on réessaiera
                }
            }
            language($visitorLanguage);
        } catch (Throwable $ex) {
            error_log((string) $ex); // le visiteur a déjà sa page, rien à lui montrer
        }
    }

    private function sendWarning(string $email): bool
    {
        return sendMail(
            $email,
            tr('Ton compte {site} va être supprimé', ['site' => SITE_NAME]),
            implode("\n\n", [
                tr('Bonjour,'),
                tr('Tu n’as pas utilisé ton compte depuis presque deux ans. Sans connexion de ta part dans les 30 jours, il sera supprimé avec tes systèmes.'),
                tr('Pour le garder, connecte-toi ici :') . "\n" . pageUrl('login', language()),
                tr('Si tu n’en as plus besoin, tu n’as rien à faire.'),
            ]),
        );
    }

    public function information(string $page): void
    {
        $this->render(new ViewInformation($page));
    }

    // Dit aux moteurs de recherche et aux IA ce qu'ils peuvent lire : tout, sauf l'API.
    public function robots(): void
    {
        header('Content-Type: text/plain; charset=utf-8');
        echo "User-agent: *\nDisallow: " . url('api/') . "\n\nSitemap: " . SITE_URL . url('sitemap.xml') . "\n";
    }

    // La liste des pages à indexer, dans chaque langue
    public function sitemap(): void
    {
        header('Content-Type: application/xml; charset=utf-8');
        echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        foreach (['', 'guide', 'about'] as $page) {
            foreach (array_keys(LANGUAGES) as $code) {
                echo '  <url><loc>' . e(pageUrl($page, $code)) . "</loc></url>\n";
            }
        }
        echo "</urlset>\n";
    }

    public function notFound(): void
    {
        http_response_code(404);
        $this->render(new ViewInformation('not-found'));
    }
}
