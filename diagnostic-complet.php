<?php
/**
 * Diagnostic complet de la connexion MySQL
 * Teste tous les ports possibles et configurations
 */
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Diagnostic MySQL Complet</title>
    <style>
        body { font-family: Arial; padding: 20px; max-width: 1000px; margin: 0 auto; }
        .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; margin: 10px 0; border-radius: 5px; }
        .error { background: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; padding: 15px; margin: 10px 0; border-radius: 5px; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; margin: 10px 0; border-radius: 5px; }
        .info { background: #d1ecf1; border: 1px solid #bee5eb; color: #0c5460; padding: 15px; margin: 10px 0; border-radius: 5px; }
        h1 { color: #333; }
        h2 { color: #555; margin-top: 25px; border-bottom: 2px solid #ddd; padding-bottom: 5px; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; font-family: monospace; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 10px; text-align: left; border: 1px solid #ddd; }
        th { background: #f8f9fa; }
        .working { background: #d4edda !important; }
        .not-working { background: #f8d7da !important; }
    </style>
</head>
<body>
    <h1>🔍 Diagnostic Complet MySQL</h1>

    <?php
    // Test 1 : Vérifier l'extension
    echo "<h2>1. Extension PHP</h2>";
    if (extension_loaded('pdo_mysql')) {
        echo "<div class='success'>✅ Extension PDO MySQL : Activée</div>";
    } else {
        echo "<div class='error'>❌ Extension PDO MySQL : Non activée</div>";
    }

    // Test 2 : Tester plusieurs ports
    echo "<h2>2. Test de connexion sur différents ports</h2>";
    
    $ports_to_test = [3307, 3306, 3308, 3309];
    $hosts_to_test = ['localhost', '127.0.0.1'];
    
    $results = [];
    $found_working = false;
    
    echo "<table>";
    echo "<tr><th>Host</th><th>Port</th><th>Statut</th><th>Détails</th></tr>";
    
    foreach ($hosts_to_test as $host) {
        foreach ($ports_to_test as $port) {
            try {
                $dsn = "mysql:host={$host};port={$port};charset=utf8mb4";
                $pdo = new PDO($dsn, 'root', '', [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_TIMEOUT => 2
                ]);
                
                $status = "✅ OK";
                $details = "MySQL accessible";
                $class = "working";
                $found_working = true;
                $results[] = ['host' => $host, 'port' => $port, 'working' => true];
                
            } catch (PDOException $e) {
                $error_msg = $e->getMessage();
                if (strpos($error_msg, '2002') !== false || strpos($error_msg, 'refusée') !== false) {
                    $status = "❌ Refusé";
                    $details = "Port fermé ou MySQL non démarré";
                } else {
                    $status = "❌ Erreur";
                    $details = htmlspecialchars(substr($error_msg, 0, 50));
                }
                $class = "not-working";
                $results[] = ['host' => $host, 'port' => $port, 'working' => false];
            }
            
            echo "<tr class='{$class}'>";
            echo "<td>{$host}</td>";
            echo "<td>{$port}</td>";
            echo "<td>{$status}</td>";
            echo "<td>{$details}</td>";
            echo "</tr>";
        }
    }
    
    echo "</table>";
    
    // Test 3 : Si une connexion fonctionne, tester la base de données
    if ($found_working) {
        echo "<h2>3. Test de la base de données 'can_ticketing'</h2>";
        
        foreach ($results as $result) {
            if ($result['working']) {
                try {
                    $dsn = "mysql:host={$result['host']};port={$result['port']};dbname=can_ticketing;charset=utf8mb4";
                    $pdo = new PDO($dsn, 'root', '', [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_TIMEOUT => 2
                    ]);
                    
                    echo "<div class='success'>";
                    echo "✅ Connexion réussie sur {$result['host']}:{$result['port']} !<br>";
                    
                    // Compter les tables
                    $stmt = $pdo->query("SHOW TABLES");
                    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
                    echo "📊 Tables trouvées : " . count($tables) . "<br>";
                    
                    if (count($tables) > 0) {
                        echo "Tables : " . implode(', ', $tables);
                    }
                    echo "</div>";
                    
                    echo "<div class='info'>";
                    echo "<strong>Configuration à utiliser dans config/database.php :</strong><br>";
                    echo "<code>define('DB_HOST', '{$result['host']}');<br>";
                    echo "define('DB_PORT', '{$result['port']}');</code>";
                    echo "</div>";
                    
                    break;
                    
                } catch (PDOException $e) {
                    if (strpos($e->getMessage(), "Unknown database") !== false) {
                        echo "<div class='warning'>";
                        echo "⚠️ MySQL fonctionne sur {$result['host']}:{$result['port']} mais la base 'can_ticketing' n'existe pas.<br>";
                        echo "Solution : Créez la base dans phpMyAdmin et importez database.sql";
                        echo "</div>";
                    } else {
                        echo "<div class='error'>Erreur : " . htmlspecialchars($e->getMessage()) . "</div>";
                    }
                }
            }
        }
    } else {
        echo "<h2>3. Aucune connexion MySQL trouvée</h2>";
        echo "<div class='error'>";
        echo "<strong>❌ Aucun port MySQL n'est accessible !</strong><br><br>";
        echo "<strong>Solutions :</strong><br>";
        echo "<ol>";
        echo "<li><strong>Vérifiez que MySQL est démarré dans XAMPP</strong><br>";
        echo "   - Le bouton MySQL doit être <strong style='color: green;'>VERT</strong><br>";
        echo "   - Si c'est rouge ou gris, cliquez sur 'Start'</li>";
        echo "<li><strong>Vérifiez le port MySQL dans XAMPP</strong><br>";
        echo "   - Cliquez sur 'Config' à côté de MySQL<br>";
        echo "   - Ouvrez 'my.ini'<br>";
        echo "   - Cherchez la ligne 'port='<br>";
        echo "   - Notez le numéro de port</li>";
        echo "<li><strong>Testez phpMyAdmin</strong><br>";
        echo "   - Ouvrez : <a href='http://localhost/phpmyadmin' target='_blank'>http://localhost/phpmyadmin</a><br>";
        echo "   - Si ça ne fonctionne pas, MySQL n'est pas démarré</li>";
        echo "<li><strong>Vérifiez les logs MySQL</strong><br>";
        echo "   - Dans XAMPP, cliquez sur 'Logs' à côté de MySQL<br>";
        echo "   - Regardez s'il y a des erreurs</li>";
        echo "</ol>";
        echo "</div>";
    }
    
    // Test 4 : Vérifier la configuration actuelle
    echo "<h2>4. Configuration actuelle</h2>";
    echo "<div class='info'>";
    echo "<strong>Fichier config/database.php :</strong><br>";
    if (file_exists('config/database.php')) {
        $content = file_get_contents('config/database.php');
        preg_match("/define\('DB_HOST',\s*'([^']+)'\)/", $content, $host_match);
        preg_match("/define\('DB_PORT',\s*'([^']+)'\)/", $content, $port_match);
        preg_match("/define\('DB_NAME',\s*'([^']+)'\)/", $content, $name_match);
        preg_match("/define\('DB_USER',\s*'([^']+)'\)/", $content, $user_match);
        
        echo "Host : " . (isset($host_match[1]) ? $host_match[1] : 'Non trouvé') . "<br>";
        echo "Port : " . (isset($port_match[1]) ? $port_match[1] : 'Non trouvé') . "<br>";
        echo "Base : " . (isset($name_match[1]) ? $name_match[1] : 'Non trouvé') . "<br>";
        echo "User : " . (isset($user_match[1]) ? $user_match[1] : 'Non trouvé') . "<br>";
    } else {
        echo "❌ Fichier config/database.php introuvable";
    }
    echo "</div>";
    ?>

    <hr>
    <h2>📝 Instructions</h2>
    <div class="info">
        <strong>Si une connexion fonctionne :</strong><br>
        1. Notez le host et le port qui fonctionnent<br>
        2. Modifiez <code>config/database.php</code> avec ces valeurs<br>
        3. Testez à nouveau l'application<br><br>
        
        <strong>Si aucune connexion ne fonctionne :</strong><br>
        1. Vérifiez que MySQL est démarré dans XAMPP (doit être VERT)<br>
        2. Vérifiez le port MySQL dans la configuration XAMPP<br>
        3. Redémarrez MySQL dans XAMPP
    </div>
    
    <div style="margin-top: 20px;">
        <a href="index.php" style="padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">← Retour à l'application</a>
        <a href="test-connection.php" style="padding: 10px 20px; background: #28a745; color: white; text-decoration: none; border-radius: 5px; display: inline-block; margin-left: 10px;">Tester la connexion</a>
    </div>
</body>
</html>
