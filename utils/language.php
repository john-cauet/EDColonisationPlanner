<?php
declare(strict_types=1);

// LANGUES DU SITE
//
// Dans tout le code, les textes sont écrits en français, dans la fonction tr() : tr('Se connecter').
// Le texte français sert de clé : tr() cherche sa traduction dans lang/en.json, lang/de.json…
// S'il n'y a pas de traduction, le texte français est affiché.
//
// Pour ajouter une langue : ajoute-la dans LANGUAGES, copie lang/en.json et traduis la partie de droite,
// puis copie le dossier view/texts/en. Vérifie avec : php lang/check.php

const LANGUAGES = ['en' => 'English', 'fr' => 'Français', 'de' => 'Deutsch', 'es' => 'Español'];
const DEFAULT_LANGUAGE = 'en';

// Langue de la page : celle de l'adresse (?lang=fr), sinon celle du cookie, sinon l'anglais.
// language('fr') la change pour la suite, par exemple le temps d'écrire un email.
function language(?string $new = null): string
{
    static $language = null;
    if ($new !== null) {
        $language = isset(LANGUAGES[$new]) ? $new : DEFAULT_LANGUAGE;
    }
    if ($language === null) {
        $choice = $_GET['lang'] ?? $_COOKIE['language'] ?? '';
        $language = is_string($choice) && isset(LANGUAGES[$choice]) ? $choice : DEFAULT_LANGUAGE;
    }
    return $language;
}

// Garde le choix pendant un an quand le visiteur clique sur une langue.
function rememberLanguage(): void
{
    if (isset($_GET['lang'])) {
        setcookie('language', language(), [
            'expires' => time() + 365 * 24 * 3600,
            'path' => BASE_URL,
            'secure' => str_starts_with(SITE_URL, 'https://'),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }
}

// Adresse complète d'une page dans une langue. La langue par défaut n'a pas besoin de ?lang=
function pageUrl(string $path, string $code): string
{
    return SITE_URL . url($path) . ($code === DEFAULT_LANGUAGE ? '' : '?lang=' . $code);
}

// Toutes les traductions de la langue : ['Se connecter' => 'Log in', …]. Vide pour le français.
function translations(): array
{
    static $texts = [];
    $code = language();
    if (!isset($texts[$code])) {
        $file = ROOT . '/lang/' . $code . '.json';
        $texts[$code] = is_file($file) ? json_decode(file_get_contents($file), true) ?? [] : [];
    }
    return $texts[$code];
}

// Traduit un texte. Les mots entre accolades sont remplacés : tr('Bonjour {name}', ['name' => 'John'])
function tr(string $text, array $values = []): string
{
    $replacements = [];
    foreach ($values as $name => $value) {
        $replacements['{' . $name . '}'] = (string) $value;
    }
    return strtr(translations()[$text] ?? $text, $replacements);
}

// Même chose avec un singulier et un pluriel. En français 0 est au singulier, dans les autres langues au pluriel.
function trn(int $n, string $one, string $many): string
{
    $singular = language() === 'fr' ? $n < 2 : $n === 1;
    return tr($singular ? $one : $many, ['n' => $n]);
}
