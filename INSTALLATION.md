# Guide d'installation - CAN Ticketing

## ✅ Étape 1 : Base de données (FAIT)
Vous avez déjà importé le fichier `database.sql` dans MySQL Workbench. Parfait !

## ⚙️ Étape 2 : Configuration de la connexion

Ouvrez le fichier `config/database.php` et vérifiez/modifiez ces paramètres :

```php
define('DB_HOST', 'localhost');        // Généralement 'localhost'
define('DB_NAME', 'can_ticketing');    // Nom de votre base de données
define('DB_USER', 'root');             // Votre utilisateur MySQL
define('DB_PASS', '');                 // ⚠️ MODIFIEZ ICI si vous avez un mot de passe MySQL
```

**Important :** Si votre MySQL a un mot de passe, modifiez la ligne `DB_PASS` :
```php
define('DB_PASS', 'votre_mot_de_passe');
```

## 🌐 Étape 3 : Configuration de l'URL

Ouvrez le fichier `config/config.php` et modifiez l'URL selon votre configuration :

```php
define('SITE_URL', 'http://localhost:8000');  // Si vous utilisez le serveur PHP intégré
// OU
define('SITE_URL', 'http://localhost/can-ticketing');  // Si vous utilisez XAMPP/WAMP
```

## 🧪 Étape 4 : Tester la connexion

### Option A : Via navigateur (Recommandé)
1. Démarrez votre serveur web (XAMPP, WAMP, ou serveur PHP intégré)
2. Ouvrez votre navigateur
3. Allez à : `http://localhost/test-connection.php` (ou l'URL correspondante)
4. Vous devriez voir "✅ Connexion réussie !"

### Option B : Via ligne de commande
```bash
php test-connection.php
```

## 🚀 Étape 5 : Démarrer l'application

### Option 1 : Serveur PHP intégré (Simple)
1. Ouvrez PowerShell ou CMD
2. Naviguez vers le dossier du projet :
   ```powershell
   cd "c:\Users\agra-\OneDrive\Bureau\EMSI\S5\Programmation PHP et Framework\can-ticketing"
   ```
3. Démarrez le serveur :
   ```powershell
   php -S localhost:8000
   ```
4. Ouvrez votre navigateur : `http://localhost:8000`

### Option 2 : XAMPP/WAMP (Si installé)
1. Démarrez Apache dans XAMPP/WAMP
2. Copiez le dossier du projet dans `htdocs` (XAMPP) ou `www` (WAMP)
3. Ouvrez : `http://localhost/can-ticketing`

## 🎯 Étape 6 : Utiliser l'application

1. **Accédez à l'application** : `http://localhost:8000` (ou votre URL)
2. **Créez un compte** : Cliquez sur "Inscription"
3. **Connectez-vous** : Utilisez vos identifiants
4. **Parcourez les matchs** : Allez dans "Matchs"
5. **Achetez des tickets** : Sélectionnez un match et ajoutez au panier

## 👤 Créer un compte administrateur

Pour créer un compte admin, après vous être inscrit :

1. Connectez-vous à MySQL Workbench
2. Exécutez cette requête (remplacez l'email par le vôtre) :
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'votre_email@example.com';
   ```

## ❌ Problèmes courants

### Erreur : "Connexion à la base de données échouée"
- ✅ Vérifiez que MySQL est démarré
- ✅ Vérifiez le mot de passe dans `config/database.php`
- ✅ Vérifiez que la base `can_ticketing` existe

### Erreur : "php n'est pas reconnu"
- Installez PHP ou ajoutez-le au PATH
- Ou utilisez XAMPP/WAMP qui inclut PHP

### Les pages ne s'affichent pas correctement
- Vérifiez que l'URL dans `config/config.php` correspond à votre configuration
- Vérifiez que le serveur web est démarré

## 📞 Besoin d'aide ?

Vérifiez d'abord le fichier `test-connection.php` pour diagnostiquer les problèmes de connexion.
