# Résolution de l'erreur de connexion MySQL

## ❌ Erreur rencontrée
```
SQLSTATE[HY000] [2002] Aucune connexion n'a pu être établie 
car l'ordinateur cible l'a expressément refusée
```

## 🔍 Causes possibles

1. **MySQL n'est pas démarré dans XAMPP** (cause la plus fréquente)
2. Le port MySQL est incorrect
3. MySQL écoute sur un autre port
4. Un autre service utilise le port MySQL

## ✅ Solutions

### Solution 1 : Démarrer MySQL dans XAMPP (PRIORITAIRE)

1. **Ouvrez le Panneau de contrôle XAMPP**
2. **Vérifiez que MySQL est démarré** :
   - Le bouton doit être **vert** avec "Stop" visible
   - Si c'est **rouge** ou gris, cliquez sur **"Start"**
3. **Attendez quelques secondes** que MySQL démarre complètement
4. **Testez à nouveau** : `http://localhost/can-ticketing/test-connection.php`

### Solution 2 : Vérifier le port MySQL

1. Dans XAMPP, cliquez sur **"Config"** à côté de MySQL
2. Sélectionnez **"my.ini"**
3. Cherchez la ligne : `port=3306`
4. Notez le numéro de port (généralement 3306)
5. Si c'est différent, modifiez `config/database.php` :

```php
define('DB_HOST', 'localhost');
define('DB_PORT', '3307');  // Si votre port est 3307
```

Et modifiez la fonction `getDBConnection()` :

```php
$dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
```

### Solution 3 : Utiliser le script de diagnostic

1. Ouvrez : `http://localhost/can-ticketing/test-mysql.php`
2. Ce script va tester différentes configurations
3. Il vous indiquera quelle configuration fonctionne

### Solution 4 : Vérifier les logs MySQL

1. Dans XAMPP, cliquez sur **"Logs"** à côté de MySQL
2. Vérifiez s'il y a des erreurs
3. Si vous voyez des erreurs, notez-les

### Solution 5 : Redémarrer XAMPP

1. **Arrêtez** Apache et MySQL dans XAMPP
2. **Fermez** complètement XAMPP
3. **Rouvrez** XAMPP
4. **Démarrez** MySQL puis Apache
5. **Testez** à nouveau

## 🧪 Test rapide

1. **Vérifiez que MySQL est vert dans XAMPP**
2. **Ouvrez phpMyAdmin** : `http://localhost/phpmyadmin`
3. Si phpMyAdmin s'ouvre → MySQL fonctionne ✅
4. Si phpMyAdmin ne s'ouvre pas → MySQL ne fonctionne pas ❌

## 📋 Checklist

- [ ] MySQL est démarré (vert) dans XAMPP
- [ ] phpMyAdmin s'ouvre correctement
- [ ] Le port MySQL est 3306 (ou noté si différent)
- [ ] La base `can_ticketing` existe dans phpMyAdmin
- [ ] Test de connexion réussi

## 🆘 Si rien ne fonctionne

1. **Vérifiez que XAMPP est bien installé**
2. **Vérifiez que le port 3306 n'est pas utilisé** :
   - Ouvrez PowerShell en administrateur
   - Exécutez : `netstat -ano | findstr :3306`
   - Si quelque chose apparaît, un autre service utilise le port
3. **Réinstallez XAMPP** si nécessaire
4. **Vérifiez les antivirus/firewall** qui pourraient bloquer MySQL
