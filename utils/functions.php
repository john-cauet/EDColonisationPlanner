<?php
declare(strict_types=1);

// Protège un texte avant de l'afficher dans du HTML (faille XSS).
function e(?string $text): string
{
    return htmlspecialchars($text ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// Adresse d'une page du site : url('connexion') donne /connexion
function url(string $path = ''): string
{
    return BASE_URL . ltrim($path, '/');
}

// Les adresses du site étaient en français avant janvier 2027 : les anciens liens mènent toujours à la bonne page.
function redirectOldAddress(string $path): void
{
    $newPaths = [
        'connexion' => 'login',
        'inscription' => 'register',
        'mot-de-passe-oublie' => 'forgot-password',
        'reinitialiser' => 'reset-password',
        'compte' => 'account',
        'a-propos' => 'about',
        'confidentialite' => 'privacy',
        'mentions-legales' => 'legal-notice',
    ];
    if (!isset($newPaths[$path]) && !isset($_GET['langue'])) {
        return;
    }
    $newNames = ['langue' => 'lang', 'jeton' => 'token'];
    $query = [];
    foreach ($_GET as $name => $value) {
        $query[$newNames[$name] ?? $name] = $value;
    }
    header('Location: ' . url($newPaths[$path] ?? $path) . ($query ? '?' . http_build_query($query) : ''), true, 301);
    exit();
}

// Adresse d'un fichier css ou js. ?v= change quand le fichier change, pour que le navigateur le recharge.
function asset(string $file): string
{
    $path = ROOT . '/public/assets/' . $file;
    return url('assets/' . $file) . '?v=' . (is_file($path) ? filemtime($path) : 0);
}

// Jeton anti-CSRF : prouve qu'un formulaire vient bien de notre site.
function csrfToken(): string
{
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function csrfField(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrfToken()) . '">';
}

function normalizeEmail(string $email): string
{
    return mb_strtolower(trim($email));
}

// Message affiché une seule fois, sur la page suivante.
function flash(string $message): void
{
    $_SESSION['flash'] = $message;
}

// Adresse de la page de dons (DON_URL dans env.php), ou '' : le bouton n'apparaît alors nulle part.
function donationLink(): string
{
    $link = defined('DONATION_URL') ? DONATION_URL : '';
    return str_starts_with($link, 'https://') ? $link : '';
}

function sendMail(string $to, string $subject, string $text): bool
{
    if (ENV === 'dev') {
        // sur ton PC : le mail est écrit dans un fichier au lieu d'être envoyé
        return file_put_contents(
            ROOT . '/storage/mails.log',
            "À : $to\nSujet : $subject\n\n$text\n\n---\n",
            FILE_APPEND,
        ) !== false;
    }
    $headers = [
        'From' => MAIL_FROM,
        'Content-Type' => 'text/plain; charset=utf-8',
        'Content-Transfer-Encoding' => '8bit',
    ];
    return mail($to, mb_encode_mimeheader($subject, 'UTF-8'), $text, $headers);
}
