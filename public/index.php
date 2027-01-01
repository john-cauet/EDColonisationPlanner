<?php
declare(strict_types=1);

// ROUTEUR : toutes les adresses du site arrivent ici.

// Serveur de test « php -S » : laisse passer les vrais fichiers (css, js…).
if (PHP_SAPI === 'cli-server' && is_file(__DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH))) {
    return false;
}

define('ROOT', dirname(__DIR__));
if (!is_file(ROOT . '/env.php')) {
    http_response_code(500);
    exit('Il manque le fichier env.php : copie env.example.php et remplis-le.');
}
require ROOT . '/env.php';
require ROOT . '/utils/functions.php';
require ROOT . '/utils/language.php';

// Charge une classe quand on en a besoin : ControllerAuth → controller/ControllerAuth.php
spl_autoload_register(function (string $class): void {
    foreach (['controller', 'model', 'view'] as $folder) {
        $file = ROOT . "/$folder/$class.php";
        if (is_file($file)) {
            require $file;
            return;
        }
    }
});

ini_set('display_errors', ENV === 'dev' ? '1' : '0');
ini_set('log_errors', '1');
set_exception_handler(function (Throwable $ex): void {
    error_log((string) $ex);
    http_response_code(500);
    echo ENV === 'dev' ? '<pre>' . e((string) $ex) . '</pre>' : tr('Une erreur est survenue. Réessaie dans un moment.');
});

$https = str_starts_with(SITE_URL, 'https://');
session_set_cookie_params(['path' => BASE_URL, 'httponly' => true, 'secure' => $https, 'samesite' => 'Lax']);
ini_set('session.use_strict_mode', '1');
session_name('colonisation');
session_start();
rememberLanguage();

// En-têtes de sécurité. Tout est interdit ('none'), puis on autorise seulement nos propres fichiers ('self').
// Personne ne peut nous mettre dans un cadre.
header(
    "Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
);
header('X-Content-Type-Options: nosniff');
header('Cross-Origin-Opener-Policy: same-origin');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store');
if ($https) {
    header('Strict-Transport-Security: max-age=31536000');
}

// '/colonisation/login?x=1' devient 'login'
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
if (str_starts_with($path, BASE_URL)) {
    $path = substr($path, strlen(BASE_URL));
}
$path = trim($path, '/');
// Les robots envoient parfois HEAD : comme GET, mais sans vouloir le contenu de la page.
$method = $_SERVER['REQUEST_METHOD'] === 'HEAD' ? 'GET' : $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    redirectOldAddress($path);
}

switch ($method . ' ' . $path) {
    case 'GET ':
        (new ControllerHome())->tool();
        break;
    case 'GET login':
    case 'POST login':
        (new ControllerAuth())->login();
        break;
    case 'GET register':
    case 'POST register':
        (new ControllerAuth())->register();
        break;
    case 'POST logout':
        (new ControllerAuth())->logout();
        break;
    case 'GET forgot-password':
    case 'POST forgot-password':
        (new ControllerAuth())->forgotPassword();
        break;
    case 'GET reset-password':
    case 'POST reset-password':
        (new ControllerAuth())->resetPassword();
        break;
    case 'GET account':
    case 'POST account':
        (new ControllerAccount())->account();
        break;
    case 'GET guide':
    case 'GET about':
    case 'GET privacy':
    case 'GET legal-notice':
        (new ControllerHome())->information($path);
        break;
    case 'GET robots.txt':
        (new ControllerHome())->robots();
        break;
    case 'GET sitemap.xml':
        (new ControllerHome())->sitemap();
        break;
    case 'GET api/spansh':
        (new ControllerSpansh())->search();
        break;
    case 'GET api/systems':
        (new ControllerSystem())->listAll();
        break;
    case 'POST api/systems':
        (new ControllerSystem())->save();
        break;
    case 'POST api/systems/delete':
        (new ControllerSystem())->delete();
        break;
    default:
        (new ControllerHome())->notFound();
}
