<?php
declare(strict_types=1);

// La page de l'outil : le HTML est dans tool.php, tout le reste est fait par le JavaScript.
class ViewTool extends View
{
    // L'ordre compte : chaque fichier utilise les précédents.
    private const SCRIPTS = [
        '0-solver',
        '0-language',
        '1-engine',
        '2-economies',
        '3-state',
        '4-display',
        '5-system-view',
        '6-actions',
        '7-import',
        '8-my-systems',
        '9-spansh',
        '10-account',
        '11-start',
    ];

    protected function title(): string
    {
        return tr('{site} : planificateur de colonisation pour Elite Dangerous', ['site' => SITE_NAME]);
    }

    protected function path(): ?string
    {
        return '';
    }

    // Fiche du site pour les moteurs de recherche et les IA, au format schema.org
    private function structuredData(): string
    {
        return json_encode([
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => SITE_NAME,
            'alternateName' => 'Elite Dangerous colonization planner',
            'url' => SITE_URL . url(),
            'description' => $this->description(),
            'applicationCategory' => 'GameApplication',
            'operatingSystem' => 'Any',
            'inLanguage' => array_keys(LANGUAGES),
            'isAccessibleForFree' => true,
            'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'EUR'],
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_THROW_ON_ERROR);
    }

    protected function content(): string
    {
        ob_start();
        require __DIR__ . '/tool.php';
        return ob_get_clean();
    }

    protected function scripts(): string
    {
        // Les traductions, lues par 0-language.js. Ce bloc contient des données, le navigateur ne l'exécute pas.
        $texts = json_encode((object) translations(), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_THROW_ON_ERROR);
        $html = '  <script type="application/json" id="texts">' . $texts . "</script>\n";
        $html .= '  <script type="application/ld+json">' . $this->structuredData() . "</script>\n";
        foreach (self::SCRIPTS as $name) {
            $html .= '  <script src="' . e(asset("js/$name.js")) . '"></script>' . "\n";
        }
        return $html;
    }
}
