# Billetterie CAN 2025

Application web de vente de billets pour la Coupe d'Afrique des Nations 2025. Le visiteur parcourt les matchs, choisit une catégorie de place, remplit son panier et passe commande. Un administrateur suit les commandes depuis un tableau de bord.

Projet académique réalisé en PHP natif (sans framework) avec MySQL. Le paiement est simulé.

## Fonctionnalités

- **Comptes** : inscription et connexion. Les mots de passe sont hachés avec `password_hash()`.
- **Matchs** : liste filtrable par type de match, avec recherche, et page de détail par match.
- **Billets** : quatre catégories (VIP, Premium, Standard, Économique), avec suivi des places disponibles.
- **Panier et commandes** : ajout et modification des quantités, validation de la commande, historique.
- **Administration** : tableau de bord des commandes, réservé au rôle `admin`.

## Stack

| Partie | Technologies |
|---|---|
| Back-end | PHP 7.4+ (PDO, requêtes préparées, sessions) |
| Base de données | MySQL 5.7+ |
| Front-end | HTML, CSS, JavaScript |

## Installation

### Prérequis

- PHP 7.4 ou plus récent, avec l'extension PDO MySQL
- MySQL 5.7 ou plus récent (XAMPP convient)

### 1. Récupérer le projet

```bash
git clone https://github.com/YoussefAGRA/can-ticketing.git
cd can-ticketing
```

### 2. Créer la base de données

```bash
mysql -u root -p -P 3307 < database.sql
```

Avec phpMyAdmin, importez `database.sql`. Le script crée la base `can_ticketing`, son schéma et des données de démonstration : équipes, stades, matchs et billets.

### 3. Configurer la connexion

Le projet se connecte à MySQL sur le **port 3307**. Si votre MySQL écoute sur un autre port (3306 par défaut avec XAMPP), modifiez `DB_PORT` dans `config/database.php` :

```php
define('DB_HOST', 'localhost');
define('DB_PORT', '3307');   // à remplacer par 3306 pour un MySQL par défaut
define('DB_NAME', 'can_ticketing');
define('DB_USER', 'root');
define('DB_PASS', '');
```

Dans `config/config.php`, `SITE_URL` doit correspondre à l'adresse du site.

### 4. Démarrer

```bash
php -S localhost:8000
```

Ouvrez http://localhost:8000. Avec XAMPP, vous pouvez aussi copier le dossier dans `htdocs/` et ouvrir http://localhost/can-ticketing.

### Compte administrateur

Créez un compte depuis la page d'inscription, puis donnez-lui le rôle administrateur :

```sql
UPDATE users SET role = 'admin' WHERE email = 'votre_email@example.com';
```

## Structure

```
config/          connexion à la base et réglages du site
includes/        en-tête et pied de page communs
admin/           tableau de bord administrateur
assets/          CSS et JavaScript
*.php            une page par écran : matchs, panier, commande…
database.sql     schéma et données de démonstration
```

## Pistes d'amélioration

- Paiement réel (Stripe, PayPal)
- Billets avec QR code et e-mail de confirmation
- Gestion complète des matchs et des utilisateurs côté administration
- Tests automatisés

## Auteur

Youssef Agra : [portfolio](https://youssef-agra.vercel.app) · [LinkedIn](https://www.linkedin.com/in/youssef-agra)

Projet réalisé pour le cours de programmation PHP de l'EMSI (semestre 5).
