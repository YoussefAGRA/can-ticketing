<?php
/**
 * Script de test de connexion à la base de données
 * Utilisez ce fichier pour vérifier que votre configuration est correcte
 */

require_once 'config/database.php';

echo "<h1>Test de connexion à la base de données</h1>";

try {
    $pdo = getDBConnection();
    echo "<p style='color: green;'>✅ Connexion réussie !</p>";
    
    // Test des tables
    echo "<h2>Vérification des tables :</h2>";
    $tables = ['users', 'equipes', 'stades', 'matchs', 'tickets', 'categories_tickets', 'commandes', 'details_commande'];
    
    foreach ($tables as $table) {
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM $table");
        $result = $stmt->fetch();
        echo "<p>✅ Table '$table' : {$result['count']} enregistrement(s)</p>";
    }
    
    // Test des données
    echo "<h2>Données de test :</h2>";
    
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM matchs");
    $matchs = $stmt->fetch();
    echo "<p>📅 Matchs : {$matchs['count']}</p>";
    
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM equipes");
    $equipes = $stmt->fetch();
    echo "<p>⚽ Équipes : {$equipes['count']}</p>";
    
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM stades");
    $stades = $stmt->fetch();
    echo "<p>🏟️ Stades : {$stades['count']}</p>";
    
    echo "<hr>";
    echo "<p style='color: green; font-weight: bold;'>🎉 Tout fonctionne correctement ! Vous pouvez maintenant utiliser l'application.</p>";
    echo "<p><a href='index.php'>→ Aller à l'application</a></p>";
    
} catch (PDOException $e) {
    echo "<p style='color: red;'>❌ Erreur de connexion : " . $e->getMessage() . "</p>";
    echo "<h2>Vérifications à faire :</h2>";
    echo "<ul>";
    echo "<li>Vérifiez que MySQL est démarré</li>";
    echo "<li>Vérifiez le nom de la base de données dans config/database.php</li>";
    echo "<li>Vérifiez le nom d'utilisateur MySQL (par défaut: root)</li>";
    echo "<li>Vérifiez le mot de passe MySQL dans config/database.php</li>";
    echo "<li>Assurez-vous que le fichier database.sql a été importé correctement</li>";
    echo "</ul>";
}
?>
