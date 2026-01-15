# Application Web de Vente de Tickets pour la CAN

Application web PHP pour la vente de tickets de la Coupe d'Afrique des Nations (CAN).

## 🚀 Fonctionnalités

- **Gestion des utilisateurs** : Inscription, connexion, gestion de profil
- **Catalogue de matchs** : Affichage des matchs avec filtres et recherche
- **Système de tickets** : Catégories de tickets (VIP, Premium, Standard, Économique)
- **Panier d'achat** : Ajout de tickets au panier, modification des quantités
- **Commandes** : Passage de commande, suivi des commandes
- **Interface d'administration** : Tableau de bord pour la gestion

## 📋 Prérequis

- PHP 7.4 ou supérieur
- MySQL 5.7 ou supérieur
- Serveur web (Apache/Nginx) ou PHP built-in server
- Extension PDO MySQL activée

## 🛠️ Installation

### 1. Cloner ou télécharger le projet

```bash
cd can-ticketing
```

### 2. Configurer la base de données

1. Créer une base de données MySQL
2. Importer le fichier `database.sql` :
   ```bash
   mysql -u root -p < database.sql
   ```
   Ou via phpMyAdmin : importer le fichier `database.sql`

### 3. Configurer la connexion à la base de données

Éditer le fichier `config/database.php` et modifier les constantes :

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'can_ticketing');
define('DB_USER', 'root');
define('DB_PASS', 'votre_mot_de_passe');
```

### 4. Configurer l'URL du site

Éditer le fichier `config/config.php` et modifier :

```php
define('SITE_URL', 'http://localhost/can-ticketing');
```

### 5. Démarrer le serveur

#### Option 1 : Serveur PHP intégré
```bash
php -S localhost:8000
```

#### Option 2 : Serveur web (Apache/Nginx)
Configurer votre serveur web pour pointer vers le dossier du projet.

### 6. Accéder à l'application

Ouvrir votre navigateur et aller à :
- `http://localhost:8000` (si serveur PHP intégré)
- Ou l'URL configurée dans votre serveur web

## 👤 Comptes par défaut

Après l'import de la base de données, vous pouvez créer un compte via la page d'inscription.

Pour créer un compte administrateur, exécutez cette requête SQL :

```sql
UPDATE users SET role = 'admin' WHERE email = 'votre_email@example.com';
```

## 📁 Structure du projet

```
can-ticketing/
├── assets/
│   ├── css/
│   │   └── style.css          # Styles CSS
│   └── js/
│       └── main.js             # JavaScript
├── config/
│   ├── config.php              # Configuration générale
│   └── database.php            # Connexion BDD
├── includes/
│   ├── header.php              # En-tête
│   └── footer.php              # Pied de page
├── admin/
│   └── index.php               # Interface admin
├── index.php                   # Page d'accueil
├── matchs.php                  # Liste des matchs
├── match-details.php           # Détails d'un match
├── register.php                # Inscription
├── login.php                   # Connexion
├── panier.php                  # Panier
├── checkout.php                # Paiement
├── mes-commandes.php           # Commandes utilisateur
├── commande-details.php        # Détails commande
├── add-to-cart.php             # Ajout au panier
├── logout.php                  # Déconnexion
├── database.sql                # Schéma BDD
└── README.md                   # Documentation
```

## 🎨 Fonctionnalités détaillées

### Pour les utilisateurs

1. **Inscription/Connexion** : Création de compte et authentification
2. **Parcourir les matchs** : Liste avec filtres par type et recherche
3. **Voir les détails** : Informations complètes sur un match
4. **Acheter des tickets** : Sélection de catégorie et quantité
5. **Gérer le panier** : Ajout, modification, suppression
6. **Passer commande** : Finalisation de l'achat
7. **Suivre les commandes** : Historique et détails

### Pour les administrateurs

1. **Tableau de bord** : Statistiques et vue d'ensemble
2. **Gestion des commandes** : Suivi et gestion
3. **Gestion des matchs** : (À implémenter)
4. **Gestion des utilisateurs** : (À implémenter)

## 🔒 Sécurité

- Mots de passe hashés avec `password_hash()`
- Protection contre les injections SQL avec PDO et requêtes préparées
- Échappement des données avec `htmlspecialchars()`
- Sessions sécurisées
- Validation des données côté serveur

## 🚧 Améliorations possibles

- [ ] Intégration d'un système de paiement réel (Stripe, PayPal, etc.)
- [ ] Génération de QR codes pour les tickets
- [ ] Envoi d'emails de confirmation
- [ ] Gestion avancée des matchs (CRUD complet)
- [ ] Upload d'images pour les équipes et stades
- [ ] Système de réservation avec sièges numérotés
- [ ] API REST pour mobile
- [ ] Tests unitaires

## 📝 Notes

- Cette application est une démonstration pour un projet académique
- Le système de paiement est simulé (à remplacer par un vrai système en production)
- Les données de test sont incluses dans `database.sql`

## 👨‍💻 Auteur

Projet développé pour le cours de Programmation PHP et Framework - EMSI S5

## 📄 Licence

Ce projet est à des fins éducatives.
