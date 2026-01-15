# Comment synchroniser les fichiers vers htdocs

## ⚠️ Important

Quand vous modifiez des fichiers dans votre projet, vous devez les copier vers `C:\xampp\htdocs\can-ticketing\` pour que XAMPP les utilise.

## 🔄 Méthode 1 : Script automatique (Recommandé)

1. **Ouvrez PowerShell** dans le dossier du projet
2. **Exécutez** :
   ```powershell
   .\sync-to-htdocs.ps1
   ```
3. Tous les fichiers seront copiés automatiquement

## 🔄 Méthode 2 : Copie manuelle

1. **Sélectionnez tous les fichiers** du projet actuel
2. **Copiez-les** (Ctrl+C)
3. **Collez-les** dans `C:\xampp\htdocs\can-ticketing\`
4. **Remplacez** les fichiers existants si demandé

## 🔄 Méthode 3 : Utiliser un lien symbolique (Avancé)

Si vous voulez que les modifications soient automatiques :

1. **Supprimez** le dossier `C:\xampp\htdocs\can-ticketing` (s'il existe)
2. **Ouvrez PowerShell en administrateur**
3. **Exécutez** :
   ```powershell
   New-Item -ItemType SymbolicLink -Path "C:\xampp\htdocs\can-ticketing" -Target "C:\Users\agra-\OneDrive\Bureau\EMSI\S5\Programmation PHP et Framework\can-ticketing"
   ```

⚠️ **Note** : Les liens symboliques nécessitent des droits administrateur.

## 📋 Fichiers importants à synchroniser

Assurez-vous que ces fichiers sont à jour dans htdocs :
- ✅ `config/database.php` (avec le bon port)
- ✅ `index.php`
- ✅ Tous les fichiers PHP
- ✅ Le dossier `assets/`
- ✅ Le dossier `includes/`

## 🎯 Solution recommandée

**Pour éviter ce problème à l'avenir**, travaillez directement dans :
```
C:\xampp\htdocs\can-ticketing\
```

Comme ça, pas besoin de synchroniser !
