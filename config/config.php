<?php
// Configuration générale de l'application
session_start();

define('SITE_NAME', 'CAN Ticketing');

// Racine du projet
define('ROOT_PATH', dirname(__DIR__));

// Inclure la connexion à la base de données
require_once ROOT_PATH . '/config/database.php';

// Déduit le chemin public du projet à partir du script demandé :
// "" quand le site est servi à la racine (php -S localhost:8000),
// "/can-ticketing" dans un sous-dossier d'Apache (XAMPP).
function detectBasePath(): string {
    $root = realpath(ROOT_PATH);
    $script = realpath($_SERVER['SCRIPT_FILENAME'] ?? '');
    $scriptName = $_SERVER['SCRIPT_NAME'] ?? '';

    if ($root === false || $script === false || strpos($script, $root) !== 0) {
        return '';
    }

    // Chemin du script sous la racine du projet, par exemple "/admin/index.php"
    $relative = str_replace('\\', '/', substr($script, strlen($root)));
    if ($relative === '' || substr($scriptName, -strlen($relative)) !== $relative) {
        return '';
    }

    $base = substr($scriptName, 0, -strlen($relative));
    return strpbrk($base, "\"'<>`") === false ? $base : '';
}

// Adresse de base du site, sans barre finale. La variable d'environnement
// SITE_URL (par exemple https://exemple.org/billetterie) a priorité.
define('SITE_URL', rtrim(env('SITE_URL', detectBasePath()), '/'));

// Fonctions d'affichage : e(), url(), asset(), render() et les composants
require_once ROOT_PATH . '/src/view.php';

// Fonction pour vérifier si l'utilisateur est connecté
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

// Fonction pour vérifier si l'utilisateur est admin
function isAdmin() {
    return isset($_SESSION['user_role']) && $_SESSION['user_role'] === 'admin';
}

// Fonction pour rediriger
function redirect($url) {
    header("Location: " . $url);
    exit();
}

// Fonction pour sécuriser les données
function sanitize($data) {
    return htmlspecialchars(strip_tags(trim($data)));
}
