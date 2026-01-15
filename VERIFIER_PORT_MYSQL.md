# Comment vérifier le port MySQL dans XAMPP

## 🔍 Méthode 1 : Via le fichier de configuration

1. **Ouvrez XAMPP**
2. **Cliquez sur "Config"** à côté de MySQL
3. **Sélectionnez "my.ini"**
4. **Cherchez la ligne** : `port=3307` (ou un autre numéro)
5. **Notez le numéro de port**

## 🔍 Méthode 2 : Via phpMyAdmin

1. **Ouvrez phpMyAdmin** : `http://localhost/phpmyadmin`
2. En bas de la page, vous verrez quelque chose comme :
   - `Server: MySQL (localhost via TCP/IP)`
   - `Server version: X.X.X`
   - **Le port devrait être visible quelque part**

## 🔍 Méthode 3 : Via le script de diagnostic

1. **Ouvrez** : `http://localhost/can-ticketing/diagnostic-complet.php`
2. Le script teste automatiquement plusieurs ports
3. Il vous indiquera quel port fonctionne

## 🔍 Méthode 4 : Via la ligne de commande (PowerShell)

Ouvrez PowerShell et exécutez :

```powershell
netstat -ano | findstr :3307
```

Si vous voyez une ligne, MySQL écoute sur le port 3307.

Testez aussi :
```powershell
netstat -ano | findstr :3306
```

## ✅ Après avoir trouvé le port

1. **Ouvrez** `config/database.php`
2. **Modifiez** la ligne :
   ```php
   define('DB_PORT', '3307'); // Remplacez 3307 par votre port
   ```
3. **Sauvegardez** le fichier
4. **Testez** : `http://localhost/can-ticketing/test-connection.php`

## 🆘 Si vous ne trouvez pas le port

1. **Redémarrez MySQL** dans XAMPP
2. **Regardez les logs** (cliquez sur "Logs" à côté de MySQL)
3. Cherchez une ligne qui dit : `[Note] Server socket created on IP: '::'.`
4. Le port devrait être mentionné dans les logs
