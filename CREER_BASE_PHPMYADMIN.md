# Comment créer la base de données dans phpMyAdmin

## 📋 Étapes détaillées

### Étape 1 : Ouvrir phpMyAdmin

1. Dans XAMPP, cliquez sur **"Admin"** à côté de MySQL
2. Ou ouvrez votre navigateur et allez à : `http://localhost/phpmyadmin`

### Étape 2 : Créer la base de données

1. Dans le menu de gauche, cliquez sur **"Nouvelle base de données"** (ou "New" en haut)
2. Dans le champ **"Nom de la base de données"**, tapez : `can_ticketing`
3. Dans le menu déroulant **"Interclassement"**, sélectionnez : `utf8mb4_unicode_ci`
4. Cliquez sur **"Créer"** (ou "Create")

### Étape 3 : Importer le fichier SQL

1. Une fois la base créée, vous devriez la voir dans le menu de gauche
2. Cliquez sur le nom de la base : **`can_ticketing`**
3. En haut, cliquez sur l'onglet **"Importer"** (ou "Import")
4. Cliquez sur **"Choisir un fichier"** (ou "Choose File")
5. Naviguez vers votre projet et sélectionnez le fichier **`database.sql`**
   - Chemin probable : `C:\Users\agra-\OneDrive\Bureau\EMSI\S5\Programmation PHP et Framework\can-ticketing\database.sql`
6. Laissez les options par défaut
7. Cliquez sur **"Exécuter"** (ou "Go") en bas de la page

### Étape 4 : Vérifier l'importation

1. Dans le menu de gauche, cliquez sur **`can_ticketing`**
2. Vous devriez voir toutes les tables :
   - ✅ users
   - ✅ equipes
   - ✅ stades
   - ✅ matchs
   - ✅ categories_tickets
   - ✅ tickets
   - ✅ commandes
   - ✅ details_commande

3. Cliquez sur une table (par exemple `matchs`) pour voir les données

### ✅ C'est fait !

Maintenant, testez votre application :
- Allez à : `http://localhost/can-ticketing/test-connection.php`
- Vous devriez voir "✅ Connexion réussie !"

## 🎯 Méthode alternative : Via SQL

Si vous préférez utiliser l'onglet SQL :

1. Cliquez sur **"SQL"** en haut
2. Copiez-collez tout le contenu du fichier `database.sql`
3. Cliquez sur **"Exécuter"**

## ❌ Problèmes courants

### Erreur : "Base de données existe déjà"
- C'est normal, la base existe peut-être déjà
- Cliquez simplement sur `can_ticketing` dans le menu de gauche
- Puis importez le fichier SQL

### Erreur lors de l'importation
- Vérifiez que le fichier `database.sql` n'est pas corrompu
- Vérifiez que MySQL est bien démarré dans XAMPP
- Essayez de copier-coller le contenu dans l'onglet SQL

### Les tables n'apparaissent pas
- Vérifiez que vous avez bien sélectionné la base `can_ticketing` avant d'importer
- Réessayez l'importation
