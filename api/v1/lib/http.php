<?php
// Réponses JSON, lecture du corps des requêtes et chemin demandé.

declare(strict_types=1);

function json_response(int $status, $data): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if ($status !== 204) {
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    exit;
}

function error_response(int $status, string $message): void
{
    json_response($status, ['erreur' => $message]);
}

// Corps JSON de la requête (tableau vide s'il n'y en a pas)
function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        error_response(400, 'Le corps de la requête doit être du JSON.');
    }
    return $data;
}

// Chemin de la route, sans le préfixe d'installation : « /api/v1/matchs/3 » → « /matchs/3 ».
// Marche avec php -S (routeur index.php) comme avec Apache dans un sous-dossier.
function route_path(): string
{
    $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $marker = strpos($uri, '/v1/');
    $path = $marker === false ? $uri : substr($uri, $marker + 3);
    $path = '/' . trim($path, '/');
    return $path === '/index.php' ? '/' : preg_replace('#^/index\.php#', '', $path);
}

// Protection contre les requêtes envoyées par un autre site (CSRF) :
// un navigateur n'ajoute pas cet en-tête à une requête venue d'ailleurs sans autorisation CORS,
// et cette API n'en donne aucune.
function require_api_header(): void
{
    if (($_SERVER['HTTP_X_ESTADIOSO'] ?? '') !== '1') {
        error_response(403, 'En-tête X-Estadioso manquant.');
    }
}

// Valeur d'une variable d'environnement, ou la valeur par défaut
function env_value(string $name, string $default): string
{
    $value = getenv($name);
    return ($value === false || $value === '') ? $default : $value;
}
