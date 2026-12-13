# Billetterie CAN 2025

Application web de vente de billets pour la Coupe d'Afrique des Nations 2025 (Maroc). Le visiteur parcourt les matchs, choisit une catégorie de place, remplit son panier et passe commande. Un administrateur suit les commandes depuis un tableau de bord.

> **Projet académique, non affilié à la CAF.** Aucun billet réel n'est vendu : le paiement est simulé et les données sont fictives.

Réalisé en PHP natif (sans framework) avec MySQL.

## Fonctionnalités

- **Comptes** : inscription et connexion. Les mots de passe sont hachés avec `password_hash()`.
- **Matchs** : liste filtrable par phase (groupes, huitièmes, quarts, demies, finale), avec recherche, et page de détail par match.
- **Billets** : quatre catégories (VIP, Premium, Standard, Économique), avec suivi des places disponibles.
- **Panier et commandes** : ajout et suppression de billets, validation de la commande, historique et détail des commandes.
- **Administration** : statistiques et dernières commandes, réservées au rôle `admin`.

## Stack

| Partie | Technologies |
|---|---|
| Back-end | PHP 7.4+ (PDO, requêtes préparées, sessions) |
| Base de données | MySQL 5.7+ ou MariaDB 10.4+ |
| Front-end | HTML, CSS, JavaScript |

## Installation

### Prérequis

- PHP 7.4 ou plus récent, avec l'extension `pdo_mysql`
- MySQL 5.7+ ou MariaDB 10.4+ (celui de XAMPP convient)

### 1. Récupérer le projet

```bash
git clone https://github.com/YoussefAGRA/can-ticketing.git
cd can-ticketing
```

### 2. Créer la base de données

```bash
mysql -u root -p < database.sql
```

Avec phpMyAdmin, importez `database.sql`. Le script crée la base `can_ticketing`, son schéma et les données de démonstration : 24 équipes en six groupes, 6 stades et 51 matchs (du 21 décembre 2025 au 18 janvier 2026), chacun avec ses quatre catégories de billets.

Le script n'est pas fait pour être rejoué sur une base existante : il ajouterait les données une seconde fois. Pour repartir de zéro, supprimez d'abord la base (`DROP DATABASE can_ticketing;`).

### 3. Configurer la connexion

La connexion se règle par variables d'environnement. Sans elles, l'application se connecte à un MySQL local avec l'utilisateur `root` sans mot de passe.

| Variable | Défaut | Rôle |
|---|---|---|
| `DB_HOST` | `localhost` | Hôte MySQL |
| `DB_PORT` | `3306` | Port MySQL |
| `DB_NAME` | `can_ticketing` | Nom de la base |
| `DB_USER` | `root` | Utilisateur |
| `DB_PASS` | *(vide)* | Mot de passe |
| `SITE_URL` | *(déduit)* | Adresse de base du site, à définir seulement si la détection automatique ne convient pas (proxy, domaine dédié) |

### 4. Démarrer

Avec le serveur intégré de PHP, depuis le dossier du projet :

```bash
php -S localhost:8000
```

Puis ouvrez http://localhost:8000. Pour passer des variables, sous PowerShell :

```powershell
$env:DB_PORT = "3307"; $env:DB_PASS = "motdepasse"; php -S localhost:8000
```

ou sous Bash :

```bash
DB_PORT=3307 DB_PASS=motdepasse php -S localhost:8000
```

Avec XAMPP (Apache), copiez le dossier dans `htdocs/` et ouvrez http://localhost/can-ticketing. Les variables se définissent avec `SetEnv` dans la configuration d'Apache, par exemple `SetEnv DB_PORT 3307`. Le fichier `.htaccess` interdit l'accès direct à `config/`, `includes/`, aux fichiers cachés et aux fichiers `.sql` et `.md`.

L'adresse du site est déduite de la page demandée : les liens et la feuille de style fonctionnent aussi bien à la racine (`php -S`) que dans un sous-dossier (`/can-ticketing`).

### Compte administrateur

Créez un compte depuis la page d'inscription, puis donnez-lui le rôle administrateur :

```sql
UPDATE users SET role = 'admin' WHERE email = 'votre_email@example.com';
```

## Structure

```
config/          réglages du site et connexion à la base (variables d'environnement)
includes/        en-tête et pied de page communs
admin/           tableau de bord administrateur
assets/          CSS et JavaScript
*.php            une page par écran : matchs, panier, commande…
database.sql     schéma et données de démonstration
.htaccess        règles Apache (accès interdits, cache, compression)
```

## Pistes d'amélioration

- **Interface** : refonte complète de l'UI (design system, menu accessible, drapeaux en SVG au lieu d'emoji, dates en français, parcours d'achat plus court).
- **Sécurité** : jeton CSRF sur les formulaires, suppression du panier en POST plutôt qu'en GET, données d'inscription stockées brutes et échappées à l'affichage (au lieu d'être encodées en HTML à l'enregistrement).
- **Stock** : vérifier les places disponibles à l'ajout au panier et à la validation de la commande.
- **Administration** : détail de n'importe quelle commande, gestion des matchs et des utilisateurs.
- **Paiement** : intégration d'un prestataire en mode test (Stripe, PayPal), billets avec QR code et e-mail de confirmation.
- **Qualité** : tests automatisés et intégration continue.

## Auteur

Youssef Agra : [portfolio](https://youssef-agra.vercel.app) · [LinkedIn](https://www.linkedin.com/in/youssef-agra)

Projet réalisé pour le cours de programmation PHP de l'EMSI (semestre 5).
