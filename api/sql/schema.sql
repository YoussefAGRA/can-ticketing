-- Base de données ESTADIOSO (démo de billetterie 3D)
-- MySQL 8 ou MariaDB 10.4 et plus.
--
-- Ne pas importer ce fichier seul : importer estadioso.sql, qui contient ce schéma
-- suivi des blocs et des rangs générés depuis la 3D (npm run export-sql dans frontend/).

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP DATABASE IF EXISTS estadioso;
CREATE DATABASE estadioso CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE estadioso;

-- Stades de la démo (les mêmes identifiants que dans frontend/src/stadium/stadiums.js)
CREATE TABLE stades (
  id VARCHAR(20) PRIMARY KEY,
  nom VARCHAR(80) NOT NULL,
  style VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE categories (
  id VARCHAR(20) PRIMARY KEY,
  libelle VARCHAR(40) NOT NULL,
  ordre TINYINT NOT NULL
) ENGINE=InnoDB;

-- Un bloc = une portion de tribune entre deux escaliers (ex. bloc 105 : niveau 1, 5e bloc)
CREATE TABLE blocs (
  stade_id VARCHAR(20) NOT NULL,
  numero SMALLINT NOT NULL,
  niveau TINYINT NOT NULL,
  tribune VARCHAR(30) NOT NULL,
  categorie_id VARCHAR(20) NOT NULL,
  PRIMARY KEY (stade_id, numero),
  FOREIGN KEY (stade_id) REFERENCES stades (id),
  FOREIGN KEY (categorie_id) REFERENCES categories (id)
) ENGINE=InnoDB;

-- Chaque rang d'un bloc et son nombre de places. Une place = (bloc, rang, numéro de 1 à places) :
-- inutile de stocker les 113 000 sièges un par un.
CREATE TABLE rangs (
  stade_id VARCHAR(20) NOT NULL,
  bloc SMALLINT NOT NULL,
  rang SMALLINT NOT NULL,
  places SMALLINT NOT NULL,
  PRIMARY KEY (stade_id, bloc, rang),
  FOREIGN KEY (stade_id, bloc) REFERENCES blocs (stade_id, numero)
) ENGINE=InnoDB;

CREATE TABLE equipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(60) NOT NULL,
  code CHAR(3) NOT NULL,
  couleur CHAR(7) NOT NULL
) ENGINE=InnoDB;

-- remplissage : part des places déjà vendues au lancement de la démo (ventes simulées)
CREATE TABLE matchs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  stade_id VARCHAR(20) NOT NULL,
  equipe_domicile_id INT NOT NULL,
  equipe_exterieur_id INT NOT NULL,
  coup_envoi DATETIME NOT NULL,
  competition VARCHAR(80) NOT NULL,
  remplissage DECIMAL(3, 2) NOT NULL DEFAULT 0.40,
  FOREIGN KEY (stade_id) REFERENCES stades (id),
  FOREIGN KEY (equipe_domicile_id) REFERENCES equipes (id),
  FOREIGN KEY (equipe_exterieur_id) REFERENCES equipes (id)
) ENGINE=InnoDB;

CREATE TABLE tarifs (
  match_id INT NOT NULL,
  categorie_id VARCHAR(20) NOT NULL,
  prix DECIMAL(8, 2) NOT NULL,
  PRIMARY KEY (match_id, categorie_id),
  FOREIGN KEY (match_id) REFERENCES matchs (id),
  FOREIGN KEY (categorie_id) REFERENCES categories (id)
) ENGINE=InnoDB;

CREATE TABLE utilisateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE commandes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(12) NOT NULL UNIQUE,
  utilisateur_id INT NOT NULL,
  match_id INT NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id),
  FOREIGN KEY (match_id) REFERENCES matchs (id)
) ENGINE=InnoDB;

-- Une ligne par place prise pour un match : bloquée 10 minutes (panier) ou vendue.
-- La clé unique empêche de vendre ou de bloquer deux fois la même place pour un match.
CREATE TABLE reservations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL,
  bloc SMALLINT NOT NULL,
  rang SMALLINT NOT NULL,
  place SMALLINT NOT NULL,
  statut ENUM('bloque', 'vendu') NOT NULL,
  session_id VARCHAR(128) NULL,
  utilisateur_id INT NULL,
  commande_id INT NULL,
  expire_le DATETIME NULL,
  cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY une_place_par_match (match_id, bloc, rang, place),
  KEY par_session (session_id, match_id),
  FOREIGN KEY (match_id) REFERENCES matchs (id),
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id),
  FOREIGN KEY (commande_id) REFERENCES commandes (id)
) ENGINE=InnoDB;

-- Nombres de 1 à 100, pour énumérer les places d'un rang en SQL
CREATE TABLE nombres (n SMALLINT PRIMARY KEY) ENGINE=InnoDB;
INSERT INTO nombres (n)
SELECT a.d * 10 + b.d + 1
FROM (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
      UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a,
     (SELECT 0 d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
      UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b;

INSERT INTO categories (id, libelle, ordre) VALUES
  ('vip', 'VIP', 1),
  ('premium', 'Premium', 2),
  ('standard', 'Standard', 3),
  ('eco', 'Économique', 4);

INSERT INTO equipes (id, nom, code, couleur) VALUES
  (1, 'Maroc', 'MAR', '#c1272d'),
  (2, 'Sénégal', 'SEN', '#00853f'),
  (3, 'Égypte', 'EGY', '#ce1126'),
  (4, 'Tunisie', 'TUN', '#e70013'),
  (5, 'Côte d''Ivoire', 'CIV', '#f77f00'),
  (6, 'Nigeria', 'NGA', '#008751'),
  (7, 'Algérie', 'ALG', '#006233'),
  (8, 'Cameroun', 'CMR', '#007a5e');
