<?php
declare(strict_types=1);

// La page de l'outil : le HTML est dans outil.html, tout le reste est fait par le JavaScript.
class ViewOutil extends View
{
    // L'ordre compte : chaque fichier utilise les précédents.
    private const SCRIPTS = [
        '0-solver',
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
        return SITE_NOM . ' : planificateur pour Elite Dangerous';
    }

    protected function contenu(): string
    {
        return str_replace('{{TITRE}}', 'Planificateur de colonisation', file_get_contents(__DIR__ . '/outil.html'))
            . '<noscript><p class="w flash">Cet outil a besoin de JavaScript.</p></noscript>';
    }

    protected function scripts(): string
    {
        $html = '';
        foreach (self::SCRIPTS as $nom) {
            $html .= '  <script src="' . e(asset("js/$nom.js")) . '"></script>' . "\n";
        }
        return $html;
    }
}
