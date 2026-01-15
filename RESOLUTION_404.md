# Résolution de l'erreur 404 "Not Found"

## ✅ Bonne nouvelle
Apache fonctionne ! Le problème est juste l'URL ou la configuration.

## 🔍 Vérifications

### 1. Vérifier l'URL utilisée

**URLs correctes à utiliser :**
- `http://localhost/can-ticketing/`
- `http://localhost/can-ticketing/index.php`
- `http://127.0.0.1/can-ticketing/`

**URLs incorrectes :**
- `http://localhost:8000/can-ticketing/` (si vous n'utilisez pas le serveur PHP intégré)
- `http://localhost/can-ticketing/index` (sans .php)

### 2. Tester avec un fichier simple

1. Ouvrez : `http://localhost/can-ticketing/info.php`
   - Si vous voyez les informations PHP → Tout fonctionne ! ✅
   - Si vous voyez encore 404 → Le problème est ailleurs

2. Ouvrez : `http://localhost/can-ticketing/test-connection.php`
   - Ce fichier devrait s'afficher

### 3. Vérifier la structure des fichiers

Le dossier `C:\xampp\htdocs\can-ticketing\` doit contenir :
- ✅ `index.php`
- ✅ `config/`
- ✅ `includes/`
- ✅ `assets/`
- ✅ etc.

### 4. Vérifier le fichier .htaccess

Si le fichier `.htaccess` cause des problèmes :
1. Renommez-le temporairement en `.htaccess.bak`
2. Testez à nouveau
3. Si ça marche, le problème vient de `.htaccess`

### 5. Vérifier les permissions

1. Clic droit sur le dossier `can-ticketing` dans `htdocs`
2. Propriétés → Sécurité
3. Vérifiez que "Utilisateurs" a les droits de lecture

## 🚀 Solutions

### Solution 1 : Utiliser la bonne URL

Essayez ces URLs dans l'ordre :

1. `http://localhost/can-ticketing/`
2. `http://localhost/can-ticketing/index.php`
3. `http://127.0.0.1/can-ticketing/`

### Solution 2 : Vérifier le DocumentRoot d'Apache

1. Ouvrez `C:\xampp\apache\conf\httpd.conf`
2. Cherchez la ligne : `DocumentRoot`
3. Elle doit être : `DocumentRoot "C:/xampp/htdocs"`
4. Si ce n'est pas le cas, modifiez-la et redémarrez Apache

### Solution 3 : Copier les fichiers à nouveau

Si les fichiers ne sont pas au bon endroit :

1. Copiez TOUS les fichiers du projet actuel vers `C:\xampp\htdocs\can-ticketing\`
2. Assurez-vous que `index.php` est bien présent
3. Testez : `http://localhost/can-ticketing/`

### Solution 4 : Créer un alias virtuel (avancé)

Si vous voulez garder le projet ailleurs :

1. Ouvrez `C:\xampp\apache\conf\httpd.conf`
2. Cherchez la section `<IfModule alias_module>`
3. Ajoutez :
   ```apache
   Alias /can-ticketing "C:/Users/agra-/OneDrive/Bureau/EMSI/S5/Programmation PHP et Framework/can-ticketing"
   <Directory "C:/Users/agra-/OneDrive/Bureau/EMSI/S5/Programmation PHP et Framework/can-ticketing">
       Options Indexes FollowSymLinks
       AllowOverride All
       Require all granted
   </Directory>
   ```
4. Redémarrez Apache

## 📋 Checklist

- [ ] J'utilise l'URL : `http://localhost/can-ticketing/`
- [ ] Le fichier `index.php` existe dans `C:\xampp\htdocs\can-ticketing\`
- [ ] Apache est démarré dans XAMPP
- [ ] Le fichier `info.php` s'affiche correctement
- [ ] Les permissions du dossier sont correctes

## 🧪 Test rapide

1. Créez un fichier `test.txt` dans `C:\xampp\htdocs\can-ticketing\`
2. Ouvrez : `http://localhost/can-ticketing/test.txt`
3. Si vous voyez le contenu → Apache fonctionne, le problème est PHP
4. Si vous voyez 404 → Le problème est l'URL ou l'emplacement
