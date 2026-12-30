<?php
declare(strict_types=1);

// L'outil et les pages d'information.
class ControllerAccueil extends Controller
{
    public function outil(): void
    {
        $this->afficher(new ViewOutil());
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
