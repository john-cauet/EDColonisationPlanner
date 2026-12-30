<?php
declare(strict_types=1);

// ROUTEUR : toutes les adresses du site arrivent ici.

// Serveur de test « php -S » : laisse passer les vrais fichiers (css, js…).
if (PHP_SAPI === 'cli-server' && is_file(__DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH))) {
    return false;
}

define('RACINE', dirname(__DIR__));
if (!is_file(RACINE . '/env.php')) {
    http_response_code(500);
    exit('Il manque le fichier env.php : copie env.example.php et remplis-le.');
}
require RACINE . '/env.php';
require RACINE . '/utils/functions.php';
require RACINE . '/utils/langue.php';

// Charge une classe quand on en a besoin : ControllerAuth → controller/ControllerAuth.php
spl_autoload_register(function (string $classe): void {
    foreach (['controller', 'model', 'view'] as $dossier) {
        $fichier = RACINE . "/$dossier/$classe.php";
        if (is_file($fichier)) {
            require $fichier;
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
retenirLangue();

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

// '/colonisation/connexion?x=1' devient 'connexion'
$chemin = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
if (str_starts_with($chemin, BASE_URL)) {
    $chemin = substr($chemin, strlen(BASE_URL));
}
$chemin = trim($chemin, '/');
// Les robots envoient parfois HEAD : comme GET, mais sans vouloir le contenu de la page.
$methode = $_SERVER['REQUEST_METHOD'] === 'HEAD' ? 'GET' : $_SERVER['REQUEST_METHOD'];

switch ($methode . ' ' . $chemin) {
    case 'GET ':
        (new ControllerAccueil())->outil();
        break;
    case 'GET connexion':
    case 'POST connexion':
        (new ControllerAuth())->connexion();
        break;
    case 'GET inscription':
    case 'POST inscription':
        (new ControllerAuth())->inscription();
        break;
    case 'POST deconnexion':
        (new ControllerAuth())->deconnexion();
        break;
    case 'GET mot-de-passe-oublie':
    case 'POST mot-de-passe-oublie':
        (new ControllerAuth())->motDePasseOublie();
        break;
    case 'GET reinitialiser':
    case 'POST reinitialiser':
        (new ControllerAuth())->reinitialiser();
        break;
    case 'GET compte':
    case 'POST compte':
        (new ControllerCompte())->compte();
        break;
    case 'GET guide':
    case 'GET a-propos':
    case 'GET confidentialite':
    case 'GET mentions-legales':
        (new ControllerAccueil())->information($chemin);
        break;
    case 'GET robots.txt':
        (new ControllerAccueil())->robots();
        break;
    case 'GET sitemap.xml':
        (new ControllerAccueil())->planDuSite();
        break;
    case 'GET api/spansh':
        (new ControllerSpansh())->chercher();
        break;
    case 'GET api/systemes':
        (new ControllerSysteme())->lister();
        break;
    case 'POST api/systemes':
        (new ControllerSysteme())->enregistrer();
        break;
    case 'POST api/systemes/supprimer':
        (new ControllerSysteme())->supprimer();
        break;
    default:
        (new ControllerAccueil())->introuvable();
}
