<?php
declare(strict_types=1);

// La page de l'outil : le HTML est dans outil.php, tout le reste est fait par le JavaScript.
class ViewOutil extends View
{
    // L'ordre compte : chaque fichier utilise les précédents.
    private const SCRIPTS = [
        '0-solver',
        '0-langue',
        '1-moteur',
        '2-economies',
        '3-etat',
        '4-affichage',
        '5-vue-systeme',
        '6-actions',
        '7-import',
        '8-mes-systemes',
        '9-spansh',
        '10-compte',
        '11-demarrage',
    ];

    protected function titre(): string
    {
        return tr('{site} : planificateur de colonisation pour Elite Dangerous', ['site' => SITE_NOM]);
    }

    protected function chemin(): ?string
    {
        return '';
    }

    // Fiche du site pour les moteurs de recherche et les IA, au format schema.org
    private function fiche(): string
    {
        return json_encode([
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => SITE_NOM,
            'alternateName' => 'Elite Dangerous colonization planner',
            'url' => SITE_URL . url(),
            'description' => $this->description(),
            'applicationCategory' => 'GameApplication',
            'operatingSystem' => 'Any',
            'inLanguage' => array_keys(LANGUES),
            'isAccessibleForFree' => true,
            'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'EUR'],
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_THROW_ON_ERROR);
    }

    protected function contenu(): string
    {
        ob_start();
        require __DIR__ . '/outil.php';
        return ob_get_clean();
    }

    protected function scripts(): string
    {
        // Les traductions, lues par 0-langue.js. Ce bloc contient des données, le navigateur ne l'exécute pas.
        $textes = json_encode((object) traductions(), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_THROW_ON_ERROR);
        $html = '  <script type="application/json" id="textes">' . $textes . "</script>\n";
        $html .= '  <script type="application/ld+json">' . $this->fiche() . "</script>\n";
        foreach (self::SCRIPTS as $nom) {
            $html .= '  <script src="' . e(asset("js/$nom.js")) . '"></script>' . "\n";
        }
        return $html;
    }
}
