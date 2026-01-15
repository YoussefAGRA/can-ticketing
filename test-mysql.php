<?php
/**
 * Script de diagnostic MySQL pour XAMPP
 * Ce script teste différentes configurations de connexion
 */

echo "<h1>Diagnostic de connexion MySQL</h1>";
echo "<style>
    body { font-family: Arial; padding: 20px; }
    .success { color: green; padding: 10px; background: #d4edda; border: 1px solid #c3e6cb; margin: 10px 0; }
    .error { color: red; padding: 10px; background: #f8d7da; border: 1px solid #f5c6cb; margin: 10px 0; }
    .info { color: blue; padding: 10px; background: #d1ecf1; border: 1px solid #bee5eb; margin: 10px 0; }
</style>";

// Test 1 : Vérifier si l'extension PDO MySQL est activée
echo "<h2>1. Vérification de l'extension PDO MySQL</h2>";
if (extension_loaded('pdo_mysql')) {
    echo "<div class='success'>✅ Extension PDO MySQL est activée</div>";
} else {
    echo "<div class='error'>❌ Extension PDO MySQL n'est pas activée</div>";
    echo "<div class='info'>Solution : Activez l'extension dans php.ini (décommentez extension=pdo_mysql)</div>";
}

// Test 2 : Tester différentes configurations
echo "<h2>2. Test de connexion avec différentes configurations</h2>";

$configs = [
    ['host' => 'localhost', 'port' => 3306, 'desc' => 'localhost:3306 (par défaut)'],
    ['host' => '127.0.0.1', 'port' => 3306, 'desc' => '127.0.0.1:3306'],
    ['host' => 'localhost', 'port' => 3307, 'desc' => 'localhost:3307 (port alternatif)'],
];

$db_name = 'can_ticketing';
$db_user = 'root';
$db_pass = '';

foreach ($configs as $config) {
    echo "<h3>Test : {$config['desc']}</h3>";
    
    try {
        $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$db_name};charset=utf8mb4";
        $pdo = new PDO($dsn, $db_user, $db_pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_TIMEOUT => 5
        ]);
        
        echo "<div class='success'>✅ Connexion réussie avec {$config['desc']} !</div>";
        
        // Tester une requête simple
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM matchs");
        $result = $stmt->fetch();
        echo "<div class='info'>📊 Nombre de matchs dans la base : {$result['count']}</div>";
        
        // Afficher la configuration recommandée
        echo "<div class='info'><strong>Configuration recommandée pour config/database.php :</strong><br>";
        echo "define('DB_HOST', '{$config['host']}');<br>";
        if ($config['port'] != 3306) {
            echo "define('DB_PORT', '{$config['port']}');<br>";
        }
        echo "</div>";
        
        break; // Si ça marche, on s'arrête
        
    } catch (PDOException $e) {
        echo "<div class='error'>❌ Échec : " . $e->getMessage() . "</div>";
    }
}

// Test 3 : Vérifier si MySQL est en cours d'exécution
echo "<h2>3. Vérification du service MySQL</h2>";

// Test sans base de données (juste connexion au serveur)
try {
    $dsn = "mysql:host=localhost;port=3306;charset=utf8mb4";
    $pdo = new PDO($dsn, 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 5
    ]);
    echo "<div class='success'>✅ MySQL est accessible (sans base de données)</div>";
} catch (PDOException $e) {
    echo "<div class='error'>❌ MySQL n'est pas accessible</div>";
    echo "<div class='info'><strong>Solutions possibles :</strong><br>";
    echo "1. Vérifiez que MySQL est démarré dans XAMPP<br>";
    echo "2. Vérifiez que le port 3306 n'est pas utilisé par un autre service<br>";
    echo "3. Redémarrez XAMPP<br>";
    echo "4. Vérifiez les logs MySQL dans XAMPP</div>";
}

// Test 4 : Lister les bases de données disponibles
echo "<h2>4. Bases de données disponibles</h2>";
try {
    $dsn = "mysql:host=localhost;port=3306;charset=utf8mb4";
    $pdo = new PDO($dsn, 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    
    $stmt = $pdo->query("SHOW DATABASES");
    $databases = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "<div class='info'>Bases de données trouvées :</div><ul>";
    foreach ($databases as $db) {
        $highlight = ($db === 'can_ticketing') ? ' <strong style="color: green;">✓</strong>' : '';
        echo "<li>{$db}{$highlight}</li>";
    }
    echo "</ul>";
    
    if (!in_array('can_ticketing', $databases)) {
        echo "<div class='error'>❌ La base de données 'can_ticketing' n'existe pas !</div>";
        echo "<div class='info'>Créez-la dans phpMyAdmin ou importez le fichier database.sql</div>";
    }
    
} catch (PDOException $e) {
    echo "<div class='error'>Impossible de lister les bases : " . $e->getMessage() . "</div>";
}

echo "<hr>";
echo "<h2>📝 Résumé</h2>";
echo "<p>Si une connexion a réussi, utilisez cette configuration dans <code>config/database.php</code></p>";
echo "<p>Si aucune connexion n'a réussi, vérifiez que MySQL est démarré dans XAMPP.</p>";
?>
