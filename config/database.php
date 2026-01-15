<?php
// Configuration de la base de données
define('DB_HOST', 'localhost');
define('DB_PORT', '3307'); // Port MySQL (3307 car vous avez changé le port dans XAMPP)
define('DB_NAME', 'can_ticketing');
define('DB_USER', 'root');
define('DB_PASS', ''); // Mettez votre mot de passe MySQL ici si vous en avez un
define('DB_CHARSET', 'utf8mb4');

// Connexion à la base de données
function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 5, // Timeout de 5 secondes
        ];
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        return $pdo;
    } catch (PDOException $e) {
        $error_code = $e->getCode();
        $error_message = $e->getMessage();
        
        // Messages d'erreur plus explicites
        if (strpos($error_message, '2002') !== false || strpos($error_message, 'refusée') !== false) {
            die("
            <div style='padding: 20px; font-family: Arial; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px; margin: 20px;'>
                <h2 style='color: #721c24;'>❌ Erreur de connexion MySQL</h2>
                <p style='color: #721c24;'><strong>MySQL n'est pas accessible.</strong></p>
                <h3 style='color: #721c24;'>Solutions :</h3>
                <ol style='color: #721c24;'>
                    <li><strong>Vérifiez que MySQL est démarré dans XAMPP</strong> (doit être vert)</li>
                    <li>Ouvrez phpMyAdmin : <a href='http://localhost/phpmyadmin' target='_blank'>http://localhost/phpmyadmin</a></li>
                    <li>Si phpMyAdmin ne s'ouvre pas, MySQL n'est pas démarré</li>
                    <li>Redémarrez MySQL dans XAMPP</li>
                </ol>
                <p style='color: #721c24;'><strong>Détails techniques :</strong> " . htmlspecialchars($error_message) . "</p>
                <p style='color: #721c24;'><a href='test-mysql.php'>→ Lancer le diagnostic MySQL</a></p>
            </div>
            ");
        } else {
            die("
            <div style='padding: 20px; font-family: Arial; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px; margin: 20px;'>
                <h2 style='color: #721c24;'>❌ Erreur de connexion à la base de données</h2>
                <p style='color: #721c24;'><strong>Message :</strong> " . htmlspecialchars($error_message) . "</p>
                <h3 style='color: #721c24;'>Vérifications :</h3>
                <ul style='color: #721c24;'>
                    <li>La base de données 'can_ticketing' existe-t-elle dans phpMyAdmin ?</li>
                    <li>Le nom d'utilisateur et le mot de passe sont-ils corrects ?</li>
                    <li>MySQL est-il démarré dans XAMPP ?</li>
                </ul>
                <p style='color: #721c24;'><a href='test-mysql.php'>→ Lancer le diagnostic MySQL</a></p>
            </div>
            ");
        }
    }
}
?>
