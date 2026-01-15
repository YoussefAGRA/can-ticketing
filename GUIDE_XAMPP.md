# Guide d'installation pour XAMPP

## 📋 Étapes d'installation

### ✅ Étape 1 : Vérifier que le projet est dans htdocs

1. Ouvrez le dossier XAMPP (généralement `C:\xampp\`)
2. Allez dans le dossier `htdocs`
3. **Vérifiez que votre projet `can-ticketing` est dans `C:\xampp\htdocs\can-ticketing\`**

   Si votre projet est ailleurs, vous avez deux options :
   - **Option A (Recommandée)** : Copiez/déplacez le dossier `can-ticketing` dans `C:\xampp\htdocs\`
   - **Option B** : Créez un lien symbolique ou modifiez la configuration Apache

### ✅ Étape 2 : Vérifier la configuration de la base de données

1. Ouvrez le fichier `config/database.php`
2. Vérifiez ces paramètres (par défaut, XAMPP n'a pas de mot de passe pour root) :

```php
define('DB_HOST', 'localhost');        // ✅ Correct
define('DB_NAME', 'can_ticketing');    // ✅ Correct (nom de votre base)
define('DB_USER', 'root');             // ✅ Correct pour XAMPP
define('DB_PASS', '');                 // ✅ Vide par défaut dans XAMPP
```

**Si vous avez changé le mot de passe MySQL dans XAMPP**, modifiez la ligne 6 :
```php
define('DB_PASS', 'votre_mot_de_passe');
```

### ✅ Étape 3 : Démarrer XAMPP

1. Ouvrez le **Panneau de contrôle XAMPP**
2. Cliquez sur **"Start"** pour :
   - ✅ **Apache** (serveur web)
   - ✅ **MySQL** (base de données)

   Les deux doivent être **verts** (en cours d'exécution)

### ✅ Étape 4 : Vérifier que la base de données existe

1. Cliquez sur **"Admin"** à côté de MySQL dans XAMPP (ouvre phpMyAdmin)
2. Vérifiez que la base de données `can_ticketing` existe dans la liste à gauche
3. Si elle n'existe pas, importez le fichier `database.sql` :
   - Sélectionnez `can_ticketing` (ou créez-la)
   - Cliquez sur l'onglet **"Importer"**
   - Choisissez le fichier `database.sql`
   - Cliquez sur **"Exécuter"**

### ✅ Étape 5 : Tester la connexion

1. Ouvrez votre navigateur
2. Allez à : **`http://localhost/can-ticketing/test-connection.php`**
3. Vous devriez voir :
   - ✅ Connexion réussie !
   - ✅ Liste des tables avec leurs données

   Si vous voyez une erreur, vérifiez :
   - Que MySQL est démarré dans XAMPP
   - Que la base `can_ticketing` existe
   - Que le mot de passe dans `config/database.php` est correct

### ✅ Étape 6 : Accéder à l'application

1. Ouvrez votre navigateur
2. Allez à : **`http://localhost/can-ticketing/`**
3. Vous devriez voir la page d'accueil de l'application ! 🎉

## 🎯 Utiliser l'application

### Créer un compte
1. Cliquez sur **"Inscription"**
2. Remplissez le formulaire
3. Cliquez sur **"S'inscrire"**

### Se connecter
1. Cliquez sur **"Connexion"**
2. Entrez votre email et mot de passe
3. Cliquez sur **"Se connecter"**

### Parcourir les matchs
1. Cliquez sur **"Matchs"** dans le menu
2. Utilisez les filtres pour trouver un match
3. Cliquez sur **"Voir détails"** pour un match

### Acheter des tickets
1. Sur la page de détails d'un match, choisissez une catégorie
2. Sélectionnez la quantité
3. Cliquez sur **"Ajouter au panier"**
4. Allez dans **"Panier"** pour finaliser

## 👤 Créer un compte administrateur

Pour accéder à l'interface d'administration :

1. Créez d'abord un compte normal via l'application
2. Ouvrez **phpMyAdmin** (via XAMPP)
3. Sélectionnez la base `can_ticketing`
4. Allez dans l'onglet **"SQL"**
5. Exécutez cette requête (remplacez l'email) :

```sql
UPDATE users SET role = 'admin' WHERE email = 'votre_email@example.com';
```

6. Reconnectez-vous avec ce compte
7. Vous verrez maintenant **"Admin"** dans le menu

## ❌ Problèmes courants

### Erreur : "Connexion à la base de données échouée"
- ✅ Vérifiez que **MySQL est démarré** dans XAMPP
- ✅ Vérifiez que la base `can_ticketing` existe dans phpMyAdmin
- ✅ Vérifiez le mot de passe dans `config/database.php`

### Erreur : "404 Not Found"
- ✅ Vérifiez que **Apache est démarré** dans XAMPP
- ✅ Vérifiez que le projet est dans `C:\xampp\htdocs\can-ticketing\`
- ✅ Vérifiez l'URL : `http://localhost/can-ticketing/`

### Les styles CSS ne s'affichent pas
- ✅ Vérifiez que l'URL dans `config/config.php` est : `http://localhost/can-ticketing`
- ✅ Vérifiez que le dossier `assets` existe

### Port 80 déjà utilisé
- Si le port 80 est utilisé, modifiez le port Apache dans XAMPP
- Ou utilisez : `http://localhost:8080/can-ticketing/` (si vous changez le port à 8080)

## 📁 Structure attendue dans XAMPP

```
C:\xampp\htdocs\can-ticketing\
├── assets/
├── config/
├── includes/
├── admin/
├── index.php
├── matchs.php
├── ... (tous les autres fichiers)
```

## ✅ Checklist finale

- [ ] Projet copié dans `C:\xampp\htdocs\can-ticketing\`
- [ ] Apache démarré dans XAMPP
- [ ] MySQL démarré dans XAMPP
- [ ] Base de données `can_ticketing` créée et importée
- [ ] Test de connexion réussi (`test-connection.php`)
- [ ] Application accessible à `http://localhost/can-ticketing/`

Une fois toutes ces cases cochées, votre application est prête ! 🚀
