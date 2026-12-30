<?php
declare(strict_types=1);

// Protège un texte avant de l'afficher dans du HTML (faille XSS).
function e(?string $texte): string
{
    return htmlspecialchars($texte ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// Adresse d'une page du site : url('connexion') donne /connexion
function url(string $chemin = ''): string
{
    return BASE_URL . ltrim($chemin, '/');
}

// Adresse d'un fichier css ou js. ?v= change quand le fichier change, pour que le navigateur le recharge.
function asset(string $fichier): string
{
    $chemin = RACINE . '/public/assets/' . $fichier;
    return url('assets/' . $fichier) . '?v=' . (is_file($chemin) ? filemtime($chemin) : 0);
}

// Jeton anti-CSRF : prouve qu'un formulaire vient bien de notre site.
function jetonCsrf(): string
{
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function champCsrf(): string
{
    return '<input type="hidden" name="csrf" value="' . e(jetonCsrf()) . '">';
}

function normaliserEmail(string $email): string
{
    return mb_strtolower(trim($email));
}

// Message affiché une seule fois, sur la page suivante.
function flash(string $message): void
{
    $_SESSION['flash'] = $message;
}

// Adresse de la page de dons (DON_URL dans env.php), ou '' : le bouton n'apparaît alors nulle part.
function lienDon(): string
{
    $lien = defined('DON_URL') ? DON_URL : '';
    return str_starts_with($lien, 'https://') ? $lien : '';
}

function envoyerMail(string $a, string $sujet, string $texte): bool
{
    if (ENV === 'dev') {
        // sur ton PC : le mail est écrit dans un fichier au lieu d'être envoyé
        return file_put_contents(
            RACINE . '/storage/mails.log',
            "À : $a\nSujet : $sujet\n\n$texte\n\n---\n",
            FILE_APPEND,
        ) !== false;
    }
    $entetes = [
        'From' => MAIL_FROM,
        'Content-Type' => 'text/plain; charset=utf-8',
        'Content-Transfer-Encoding' => '8bit',
    ];
    return mail($a, mb_encode_mimeheader($sujet, 'UTF-8'), $texte, $entetes);
}
