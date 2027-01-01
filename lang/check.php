<?php
declare(strict_types=1);

// Vérifie les traductions. À lancer dans un terminal : php lang/check.php
// 1. Cherche les textes tr('…') et trn(…, '…', '…') du code qui manquent dans en.json.
// 2. Compare chaque langue avec en.json : textes manquants, en trop, ou accolades {n} oubliées.

if (PHP_SAPI !== 'cli') {
    exit;
}
$root = dirname(__DIR__);
$english = json_decode(file_get_contents("$root/lang/en.json"), true, 512, JSON_THROW_ON_ERROR);
$problems = 0;
$report = function (string $text) use (&$problems): void {
    $problems++;
    echo $text, "\n";
};

$files = array_merge(
    glob("$root/controller/*.php"),
    glob("$root/view/*.php"),
    glob("$root/public/index.php"),
    glob("$root/public/assets/js/[1-9]*.js"),
);
foreach ($files as $file) {
    $code = file_get_contents($file);
    preg_match_all("/\\btrn?\\(\\s*(?:[^'()]+,\\s*)?'([^'\\n]+)'/u", $code, $singles);
    preg_match_all("/\\btrn\\([^']+'[^']+',\\s*'([^'\\n]+)'/u", $code, $plurals);
    foreach (array_unique(array_merge($singles[1], $plurals[1])) as $text) {
        if (!isset($english[$text])) {
            $report('en.json, texte absent (' . basename($file) . ") : $text");
        }
    }
}

$placeholders = function (string $text): array {
    preg_match_all('/\{\w+\}/', $text, $found);
    sort($found[0]);
    return $found[0];
};
foreach (glob("$root/lang/*.json") as $file) {
    $name = basename($file);
    $texts = json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    foreach (array_diff_key($english, $texts) as $key => $_) {
        $report("$name, manque : $key");
    }
    foreach (array_diff_key($texts, $english) as $key => $_) {
        $report("$name, en trop : $key");
    }
    foreach ($texts as $key => $translation) {
        if ($placeholders($key) !== $placeholders($translation)) {
            $report("$name, accolades différentes : $key");
        }
    }
}
echo $problems ? "$problems problème(s)\n" : "Traductions complètes\n";
