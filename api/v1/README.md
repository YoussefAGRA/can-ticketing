# API ESTADIOSO (v1)

API JSON de la billetterie 3D. PHP 8 et MySQL 8 ou MariaDB 10.4 et plus.

## Installer la base

1. Démarrer MySQL (XAMPP : bouton « Start » de MySQL).
2. Importer `api/sql/estadioso.sql`, par exemple dans phpMyAdmin (onglet Importer),
   ou en ligne de commande depuis la racine du projet :

   ```
   C:\xampp\mysql\bin\mysql.exe -u root -P 3306 -e "source api/sql/estadioso.sql"
   ```

   L'import crée la base `estadioso` : 3 stades, 113 756 places, 6 matchs et des ventes déjà simulées.
   Il efface la base `estadioso` existante : relancez-le pour tout remettre à zéro.

`estadioso.sql` est généré : après une modification des stades 3D (`frontend/src/stadium`),
relancez `npm run export-sql` dans `frontend/` pour que la base et la 3D gardent les mêmes places.
Les matchs et les tarifs se modifient dans `api/sql/matchs.sql`, le schéma dans `api/sql/schema.sql`.

## Lancer l'API en local

Depuis la racine du projet :

```
C:\xampp\php\php.exe -S 127.0.0.1:8000 api/v1/index.php
```

Puis, dans un autre terminal, `npm run dev` dans `frontend/` : Vite transmet les appels `/api` à ce serveur.

Réglages par variables d'environnement : `DB_HOST` (127.0.0.1), `DB_PORT` (3306), `DB_USER` (root),
`DB_PASS` (vide), `ESTADIOSO_DB` (estadioso). Exemple dans PowerShell si MySQL écoute sur le port 3307 :
`$env:DB_PORT = "3307"` avant de lancer PHP.

## Adresses

Toutes commencent par `/api/v1`. Les requêtes POST et DELETE doivent envoyer l'en-tête `X-Estadioso: 1`
(protection contre les requêtes venues d'un autre site).

| Méthode | Adresse | Rôle |
| --- | --- | --- |
| GET | `/stades` | Les stades |
| GET | `/matchs?stade=rubis` | Les matchs (filtre facultatif par stade), avec le prix minimum |
| GET | `/matchs/{id}` | Un match : tarifs et places libres par catégorie |
| GET | `/matchs/{id}/places` | L'état de chaque place (voir plus bas) et vos places bloquées |
| POST | `/matchs/{id}/blocages` | Bloquer une place 10 minutes : `{"place": "105-R12-P8"}` |
| DELETE | `/matchs/{id}/blocages/{place}` | Libérer une place bloquée |
| POST | `/auth/inscription` | `{"nom", "email", "mot_de_passe"}` (8 caractères minimum) |
| POST | `/auth/connexion` | `{"email", "mot_de_passe"}` |
| POST | `/auth/deconnexion` | Se déconnecter |
| GET | `/auth/moi` | L'utilisateur connecté, ou `null` |
| POST | `/commandes` | Payer les places bloquées d'un match (paiement simulé) : `{"match_id": 1}` |
| GET | `/commandes` | Vos commandes |

**État des places.** Pour chaque rang (clé `"105-R12"`), une chaîne d'un caractère par place :
`0` libre, `1` vendue, `2` bloquée par quelqu'un d'autre, `3` bloquée pour vous.

**Règles.** Une place ne peut être bloquée ou vendue qu'une fois par match (clé unique en base).
Un panier garde au plus 6 places par match. Une place bloquée et non payée redevient libre au bout de 10 minutes.
Le panier est lié à la session : il est conservé quand on se connecte ou qu'on crée un compte.
