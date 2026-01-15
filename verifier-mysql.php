<?php
/**
 * Script simple pour vérifier si MySQL est accessible
 */
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vérification MySQL</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
        }
        .success {
            background: #d4edda;
            border: 1px solid #c3e6cb;
            color: #155724;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
        .error {
            background: #f8d7da;
            border: 1px solid #f5c6cb;
            color: #721c24;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
        .info {
            background: #d1ecf1;
            border: 1px solid #bee5eb;
            color: #0c5460;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
        h1 { color: #333; }
        h2 { color: #555; margin-top: 20px; }
        code {
            background: #f4f4f4;
            padding: 2px 6px;
            border-radius: 3px;
        }
        ol, ul { line-height: 1.8; }
    </style>
</head>
<body>
    <h1>🔍 Vérification de la connexion MySQL</h1>

    <?php
    // Test 1 : Vérifier si l'extension PDO MySQL est chargée
    echo "<h2>1. Extension PDO MySQL</h2>";
    if (extension_loaded('pdo_mysql')) {
        echo "<div class='success'>✅ Extension PDO MySQL est activée</div>";
    } else {
        echo "<div class='error'>❌ Extension PDO MySQL n'est PAS activée</div>";
        echo "<div class='info'>Solution : Activez <code>extension=pdo_mysql</code> dans php.ini</div>";
    }

    // Test 2 : Tester la connexion au serveur MySQL (sans base de données)
    echo "<h2>2. Connexion au serveur MySQL</h2>";
    
    $hosts_to_test = [
        ['host' => 'localhost', 'port' => 3307, 'desc' => 'localhost:3307 (votre port)'],
        ['host' => '127.0.0.1', 'port' => 3307, 'desc' => '127.0.0.1:3307'],
        ['host' => 'localhost', 'port' => 3306, 'desc' => 'localhost:3306 (par défaut)'],
    ];
    
    $mysql_accessible = false;
    $working_config = null;
    
    foreach ($hosts_to_test as $config) {
        echo "<h3>Test : {$config['desc']}</h3>";
        
        try {
            $dsn = "mysql:host={$config['host']};port={$config['port']};charset=utf8mb4";
            $pdo = new PDO($dsn, 'root', '', [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_TIMEOUT => 3
            ]);
            
            echo "<div class='success'>✅ MySQL est accessible sur {$config['desc']} !</div>";
            $mysql_accessible = true;
            $working_config = $config;
            break;
            
        } catch (PDOException $e) {
            $error_code = $e->getCode();
            $error_message = $e->getMessage();
            
            if (strpos($error_message, '2002') !== false || strpos($error_message, 'refusée') !== false) {
                echo "<div class='error'>❌ MySQL n'est PAS accessible sur {$config['desc']}</div>";
                echo "<div class='info'>Erreur : " . htmlspecialchars($error_message) . "</div>";
            } else {
                echo "<div class='error'>❌ Erreur : " . htmlspecialchars($error_message) . "</div>";
            }
        }
    }

    // Test 3 : Si MySQL est accessible, tester la base de données
    if ($mysql_accessible) {
        echo "<h2>3. Connexion à la base de données 'can_ticketing'</h2>";
        
        try {
            $dsn = "mysql:host={$working_config['host']};port={$working_config['port']};dbname=can_ticketing;charset=utf8mb4";
            $pdo = new PDO($dsn, 'root', '', [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_TIMEOUT => 3
            ]);
            
            echo "<div class='success'>✅ Connexion à la base 'can_ticketing' réussie !</div>";
            
            // Compter les tables
            $stmt = $pdo->query("SHOW TABLES");
            $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
            echo "<div class='info'>📊 Nombre de tables : " . count($tables) . "</div>";
            
            if (count($tables) > 0) {
                echo "<div class='info'>Tables trouvées : " . implode(', ', $tables) . "</div>";
            }
            
        } catch (PDOException $e) {
            if (strpos($e->getMessage(), "Unknown database") !== false) {
                echo "<div class='error'>❌ La base de données 'can_ticketing' n'existe pas !</div>";
                echo "<div class='info'>";
                echo "<strong>Solution :</strong><br>";
                echo "1. Ouvrez phpMyAdmin : <a href='http://localhost/phpmyadmin' target='_blank'>http://localhost/phpmyadmin</a><br>";
                echo "2. Créez la base de données 'can_ticketing'<br>";
                echo "3. Importez le fichier database.sql";
                echo "</div>";
            } else {
                echo "<div class='error'>❌ Erreur : " . htmlspecialchars($e->getMessage()) . "</div>";
            }
        }
    } else {
        echo "<h2>3. Solutions pour résoudre le problème</h2>";
        echo "<div class='error'>";
        echo "<strong>MySQL n'est pas accessible. Voici les solutions :</strong>";
        echo "<ol>";
        echo "<li><strong>Vérifiez que MySQL est démarré dans XAMPP</strong><br>";
        echo "   - Ouvrez le Panneau de contrôle XAMPP<br>";
        echo "   - MySQL doit être <strong style='color: green;'>VERT</strong> avec 'Stop' visible<br>";
        echo "   - Si c'est rouge ou gris, cliquez sur <strong>'Start'</strong></li>";
        echo "<li><strong>Testez phpMyAdmin</strong><br>";
        echo "   - Ouvrez : <a href='http://localhost/phpmyadmin' target='_blank'>http://localhost/phpmyadmin</a><br>";
        echo "   - Si phpMyAdmin s'ouvre → MySQL fonctionne ✅<br>";
        echo "   - Si phpMyAdmin ne s'ouvre pas → MySQL n'est pas démarré ❌</li>";
        echo "<li><strong>Redémarrez MySQL</strong><br>";
        echo "   - Dans XAMPP, cliquez sur 'Stop' puis 'Start' à côté de MySQL</li>";
        echo "<li><strong>Vérifiez les logs MySQL</strong><br>";
        echo "   - Dans XAMPP, cliquez sur 'Logs' à côté de MySQL<br>";
        echo "   - Vérifiez s'il y a des erreurs</li>";
        echo "<li><strong>Vérifiez le port MySQL</strong><br>";
        echo "   - Dans XAMPP, cliquez sur 'Config' à côté de MySQL<br>";
        echo "   - Ouvrez 'my.ini'<br>";
        echo "   - Cherchez 'port=3306'<br>";
        echo "   - Si c'est différent, modifiez config/database.php</li>";
        echo "</ol>";
        echo "</div>";
    }
    ?>

    <hr>
    <h2>📝 Résumé</h2>
    <?php if ($mysql_accessible): ?>
        <div class="success">
            <strong>✅ MySQL est accessible !</strong><br>
            Si vous avez encore des erreurs, vérifiez que la base de données 'can_ticketing' existe.
        </div>
    <?php else: ?>
        <div class="error">
            <strong>❌ MySQL n'est pas accessible</strong><br>
            <strong>Action immédiate :</strong> Vérifiez que MySQL est démarré (VERT) dans XAMPP !
        </div>
    <?php endif; ?>
    
    <div style="margin-top: 20px;">
        <a href="index.php" style="padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">← Retour à l'application</a>
    </div>
</body>
</html>
