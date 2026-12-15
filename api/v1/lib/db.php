<?php
// Connexion à la base ESTADIOSO.
// Réglages par variables d'environnement : DB_HOST, DB_PORT, DB_USER, DB_PASS,
// et ESTADIOSO_DB pour le nom de la base (estadioso par défaut).

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $host = env_value('DB_HOST', '127.0.0.1');
    $port = env_value('DB_PORT', '3306');
    $name = env_value('ESTADIOSO_DB', 'estadioso');

    try {
        $pdo = new PDO(
            "mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4",
            env_value('DB_USER', 'root'),
            env_value('DB_PASS', ''),
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_TIMEOUT => 5,
            ]
        );
    } catch (PDOException $e) {
        // le détail reste dans le journal du serveur
        error_log("ESTADIOSO : connexion MySQL impossible ($host:$port/$name) : " . $e->getMessage());
        error_response(503, 'La base de données est indisponible.');
    }
    return $pdo;
}

// Exécute une requête préparée et renvoie l'objet PDOStatement
function query(string $sql, array $params = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    return $statement;
}
