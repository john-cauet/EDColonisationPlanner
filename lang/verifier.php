<?php
declare(strict_types=1);

// Vérifie les traductions. À lancer dans un terminal : php lang/verifier.php
// 1. Cherche les textes tr('…') et trn(…, '…', '…') du code qui manquent dans en.json.
// 2. Compare chaque langue avec en.json : textes manquants, en trop, ou accolades {n} oubliées.

if (PHP_SAPI !== 'cli') {
    exit;
}
$racine = dirname(__DIR__);
$anglais = json_decode(file_get_contents("$racine/lang/en.json"), true, 512, JSON_THROW_ON_ERROR);
$problemes = 0;
$signaler = function (string $texte) use (&$problemes): void {
    $problemes++;
    echo $texte, "\n";
};

$fichiers = array_merge(
    glob("$racine/controller/*.php"),
    glob("$racine/view/*.php"),
    glob("$racine/public/index.php"),
    glob("$racine/public/assets/js/[1-9]*.js"),
);
foreach ($fichiers as $fichier) {
    $code = file_get_contents($fichier);
    preg_match_all("/\\btrn?\\(\\s*(?:[^'()]+,\\s*)?'([^'\\n]+)'/u", $code, $simples);
    preg_match_all("/\\btrn\\([^']+'[^']+',\\s*'([^'\\n]+)'/u", $code, $pluriels);
    foreach (array_unique(array_merge($simples[1], $pluriels[1])) as $texte) {
        if (!isset($anglais[$texte])) {
            $signaler('en.json, texte absent (' . basename($fichier) . ") : $texte");
        }
    }
}

$accolades = function (string $texte): array {
    preg_match_all('/\{\w+\}/', $texte, $trouve);
    sort($trouve[0]);
    return $trouve[0];
};
foreach (glob("$racine/lang/*.json") as $fichier) {
    $nom = basename($fichier);
    $textes = json_decode(file_get_contents($fichier), true, 512, JSON_THROW_ON_ERROR);
    foreach (array_diff_key($anglais, $textes) as $cle => $_) {
        $signaler("$nom, manque : $cle");
    }
    foreach (array_diff_key($textes, $anglais) as $cle => $_) {
        $signaler("$nom, en trop : $cle");
    }
    foreach ($textes as $cle => $traduction) {
        if ($accolades($cle) !== $accolades($traduction)) {
            $signaler("$nom, accolades différentes : $cle");
        }
    }
}
echo $problemes ? "$problemes problème(s)\n" : "Traductions complètes\n";
