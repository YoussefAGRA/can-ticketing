<?php
// API JSON de la billetterie ESTADIOSO.
//
// En local, depuis la racine du projet :  php -S 127.0.0.1:8000 api/v1/index.php
// Toutes les adresses commencent par /api/v1 (ex. http://127.0.0.1:8000/api/v1/matchs).

declare(strict_types=1);

require __DIR__ . '/lib/http.php';
require __DIR__ . '/lib/db.php';
require __DIR__ . '/lib/session.php';
require __DIR__ . '/lib/routes.php';

ini_set('display_errors', '0');

// Toute erreur imprévue : un message générique, le détail dans le journal du serveur
set_exception_handler(function (Throwable $e) {
    error_log('ESTADIOSO API : ' . $e);
    if (db_in_transaction()) {
        db()->rollBack();
    }
    error_response(500, 'Erreur interne du serveur.');
});

function db_in_transaction(): bool
{
    try {
        return db()->inTransaction();
    } catch (Throwable $e) {
        return false;
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = route_path();

if ($method !== 'GET') {
    require_api_header();
}
start_session();

// méthode, motif de l'adresse, fonction appelée avec les morceaux capturés
$routes = [
    ['GET', '#^/stades$#', 'route_stades'],
    ['GET', '#^/matchs$#', 'route_matchs'],
    ['GET', '#^/matchs/(\d+)$#', 'route_match'],
    ['GET', '#^/matchs/(\d+)/places$#', 'route_places'],
    ['POST', '#^/matchs/(\d+)/blocages$#', 'route_bloquer'],
    ['DELETE', '#^/matchs/(\d+)/blocages/([0-9A-Z-]+)$#', 'route_liberer'],
    ['GET', '#^/panier$#', 'route_panier'],
    ['GET', '#^/auth/moi$#', 'route_moi'],
    ['POST', '#^/auth/inscription$#', 'route_inscription'],
    ['POST', '#^/auth/connexion$#', 'route_connexion'],
    ['POST', '#^/auth/deconnexion$#', 'route_deconnexion'],
    ['GET', '#^/commandes$#', 'route_commandes'],
    ['POST', '#^/commandes$#', 'route_commander'],
];

$knownPath = false;
foreach ($routes as [$verb, $pattern, $handler]) {
    if (!preg_match($pattern, $path, $matches)) {
        continue;
    }
    $knownPath = true;
    if ($verb !== $method) {
        continue;
    }
    $args = array_slice($matches, 1);
    $args = array_map(fn ($a) => ctype_digit($a) ? (int) $a : $a, $args);
    $handler(...$args);
    exit;
}

error_response($knownPath ? 405 : 404, $knownPath ? 'Méthode non autorisée.' : 'Adresse inconnue.');
