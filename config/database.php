<?php
// Connexion à la base de données.
// Les paramètres se règlent par variables d'environnement (DB_HOST, DB_PORT,
// DB_NAME, DB_USER, DB_PASS) ; à défaut, ce sont ceux d'un MySQL local.

function env(string $name, string $default): string {
    $value = getenv($name);
    return ($value === false || $value === '') ? $default : $value;
}

define('DB_HOST', env('DB_HOST', 'localhost'));
define('DB_PORT', env('DB_PORT', '3306'));
define('DB_NAME', env('DB_NAME', 'can_ticketing'));
define('DB_USER', env('DB_USER', 'root'));
define('DB_PASS', env('DB_PASS', ''));
define('DB_CHARSET', 'utf8mb4');

function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 5,
        ];
        return new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        // Le détail reste dans le journal du serveur, jamais dans la page.
        error_log('Connexion MySQL impossible (' . DB_HOST . ':' . DB_PORT . '/' . DB_NAME . ') : ' . $e->getMessage());
        if (!headers_sent()) {
            http_response_code(503);
        }
        die('Le service est momentanément indisponible. Veuillez réessayer plus tard.');
    }
}
