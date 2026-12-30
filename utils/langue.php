<?php
declare(strict_types=1);

// LANGUES DU SITE
//
// Dans tout le code, les textes sont écrits en français, dans la fonction tr() : tr('Se connecter').
// Le texte français sert de clé : tr() cherche sa traduction dans lang/en.json, lang/de.json…
// S'il n'y a pas de traduction, le texte français est affiché.
//
// Pour ajouter une langue : ajoute-la dans LANGUES, copie lang/en.json et traduis la partie de droite,
// puis copie le dossier view/textes/en. Vérifie avec : php lang/verifier.php

const LANGUES = ['en' => 'English', 'fr' => 'Français', 'de' => 'Deutsch', 'es' => 'Español'];
const LANGUE_DEFAUT = 'en';

// Langue de la page : celle de l'adresse (?langue=fr), sinon celle du cookie, sinon l'anglais.
// langue('fr') la change pour la suite, par exemple le temps d'écrire un email.
function langue(?string $nouvelle = null): string
{
    static $langue = null;
    if ($nouvelle !== null) {
        $langue = isset(LANGUES[$nouvelle]) ? $nouvelle : LANGUE_DEFAUT;
    }
    if ($langue === null) {
        $choix = $_GET['langue'] ?? $_COOKIE['langue'] ?? '';
        $langue = is_string($choix) && isset(LANGUES[$choix]) ? $choix : LANGUE_DEFAUT;
    }
    return $langue;
}

// Garde le choix pendant un an quand le visiteur clique sur une langue.
function retenirLangue(): void
{
    if (isset($_GET['langue'])) {
        setcookie('langue', langue(), [
            'expires' => time() + 365 * 24 * 3600,
            'path' => BASE_URL,
            'secure' => str_starts_with(SITE_URL, 'https://'),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }
}

// Adresse complète d'une page dans une langue. La langue par défaut n'a pas besoin de ?langue=
function adressePage(string $chemin, string $code): string
{
    return SITE_URL . url($chemin) . ($code === LANGUE_DEFAUT ? '' : '?langue=' . $code);
}

// Toutes les traductions de la langue : ['Se connecter' => 'Log in', …]. Vide pour le français.
function traductions(): array
{
    static $textes = [];
    $code = langue();
    if (!isset($textes[$code])) {
        $fichier = RACINE . '/lang/' . $code . '.json';
        $textes[$code] = is_file($fichier) ? json_decode(file_get_contents($fichier), true) ?? [] : [];
    }
    return $textes[$code];
}

// Traduit un texte. Les mots entre accolades sont remplacés : tr('Bonjour {nom}', ['nom' => 'John'])
function tr(string $texte, array $valeurs = []): string
{
    $remplacements = [];
    foreach ($valeurs as $nom => $valeur) {
        $remplacements['{' . $nom . '}'] = (string) $valeur;
    }
    return strtr(traductions()[$texte] ?? $texte, $remplacements);
}

// Même chose avec un singulier et un pluriel. En français 0 est au singulier, dans les autres langues au pluriel.
function trn(int $n, string $un, string $plusieurs): string
{
    $singulier = langue() === 'fr' ? $n < 2 : $n === 1;
    return tr($singulier ? $un : $plusieurs, ['n' => $n]);
}
