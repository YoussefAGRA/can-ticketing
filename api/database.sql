-- Base de données pour l'application de vente de tickets CAN
CREATE DATABASE IF NOT EXISTS can_ticketing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE can_ticketing;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    role ENUM('client', 'admin') DEFAULT 'client',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des équipes
CREATE TABLE IF NOT EXISTS equipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    pays VARCHAR(100) NOT NULL,
    drapeau VARCHAR(255),
    groupe VARCHAR(1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des stades
CREATE TABLE IF NOT EXISTS stades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    ville VARCHAR(100) NOT NULL,
    capacite INT NOT NULL,
    adresse TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des matchs
CREATE TABLE IF NOT EXISTS matchs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipe1_id INT NOT NULL,
    equipe2_id INT NOT NULL,
    stade_id INT NOT NULL,
    date_match DATETIME NOT NULL,
    type_match ENUM('groupe', 'huitieme', 'quart', 'demi', 'finale') DEFAULT 'groupe',
    prix_base DECIMAL(10, 2) NOT NULL,
    statut ENUM('a_venir', 'en_cours', 'termine') DEFAULT 'a_venir',
    FOREIGN KEY (equipe1_id) REFERENCES equipes(id),
    FOREIGN KEY (equipe2_id) REFERENCES equipes(id),
    FOREIGN KEY (stade_id) REFERENCES stades(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des catégories de tickets
CREATE TABLE IF NOT EXISTS categories_tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    coefficient DECIMAL(3, 2) DEFAULT 1.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des tickets
CREATE TABLE IF NOT EXISTS tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    match_id INT NOT NULL,
    categorie_id INT NOT NULL,
    quantite_disponible INT NOT NULL DEFAULT 0,
    FOREIGN KEY (match_id) REFERENCES matchs(id),
    FOREIGN KEY (categorie_id) REFERENCES categories_tickets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des commandes
CREATE TABLE IF NOT EXISTS commandes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    date_commande TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10, 2) NOT NULL,
    statut ENUM('en_attente', 'payee', 'annulee') DEFAULT 'en_attente',
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des détails de commande
CREATE TABLE IF NOT EXISTS details_commande (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commande_id INT NOT NULL,
    ticket_id INT NOT NULL,
    quantite INT NOT NULL,
    prix_unitaire DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (commande_id) REFERENCES commandes(id),
    FOREIGN KEY (ticket_id) REFERENCES tickets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Données de démonstration
-- Calendrier fictif calé sur les dates du tournoi (21 décembre 2025 –
-- 18 janvier 2026) : 36 matchs de groupes puis les phases finales, dont les
-- affiches sont des exemples. Projet académique, non affilié à la CAF.

-- Catégories de tickets
INSERT INTO categories_tickets (id, nom, description, coefficient) VALUES
(1, 'VIP', 'Zone VIP avec accès privilégié', 3.00),
(2, 'Premium', 'Zone premium avec vue optimale', 2.00),
(3, 'Standard', 'Zone standard', 1.00),
(4, 'Économique', 'Zone économique', 0.70);

-- Stades (capacités arrondies)
INSERT INTO stades (id, nom, ville, capacite, adresse) VALUES
(1, 'Complexe sportif Prince Moulay Abdellah', 'Rabat', 69000, 'Rabat, Maroc'),
(2, 'Stade Mohammed V', 'Casablanca', 45000, 'Casablanca, Maroc'),
(3, 'Stade Ibn Batouta', 'Tanger', 75000, 'Tanger, Maroc'),
(4, 'Grand Stade de Marrakech', 'Marrakech', 45000, 'Marrakech, Maroc'),
(5, 'Complexe sportif de Fès', 'Fès', 45000, 'Fès, Maroc'),
(6, 'Grand Stade d\'Agadir', 'Agadir', 45000, 'Agadir, Maroc');

-- Équipes : six groupes de quatre
INSERT INTO equipes (id, nom, pays, drapeau, groupe) VALUES
(1, 'Lions de l\'Atlas', 'Maroc', '🇲🇦', 'A'),
(2, 'Aigles du Mali', 'Mali', '🇲🇱', 'A'),
(3, 'Chipolopolo', 'Zambie', '🇿🇲', 'A'),
(4, 'Cœlacanthes', 'Comores', '🇰🇲', 'A'),
(5, 'Pharaons', 'Égypte', '🇪🇬', 'B'),
(6, 'Bafana Bafana', 'Afrique du Sud', '🇿🇦', 'B'),
(7, 'Palancas Negras', 'Angola', '🇦🇴', 'B'),
(8, 'Warriors', 'Zimbabwe', '🇿🇼', 'B'),
(9, 'Super Eagles', 'Nigeria', '🇳🇬', 'C'),
(10, 'Aigles de Carthage', 'Tunisie', '🇹🇳', 'C'),
(11, 'Cranes', 'Ouganda', '🇺🇬', 'C'),
(12, 'Taifa Stars', 'Tanzanie', '🇹🇿', 'C'),
(13, 'Lions de la Teranga', 'Sénégal', '🇸🇳', 'D'),
(14, 'Léopards', 'RD Congo', '🇨🇩', 'D'),
(15, 'Guépards', 'Bénin', '🇧🇯', 'D'),
(16, 'Zèbres', 'Botswana', '🇧🇼', 'D'),
(17, 'Fennecs', 'Algérie', '🇩🇿', 'E'),
(18, 'Étalons', 'Burkina Faso', '🇧🇫', 'E'),
(19, 'Nzalang Nacional', 'Guinée équatoriale', '🇬🇶', 'E'),
(20, 'Crocodiles du Nil', 'Soudan', '🇸🇩', 'E'),
(21, 'Éléphants', 'Côte d\'Ivoire', '🇨🇮', 'F'),
(22, 'Lions Indomptables', 'Cameroun', '🇨🇲', 'F'),
(23, 'Panthères', 'Gabon', '🇬🇦', 'F'),
(24, 'Mambas', 'Mozambique', '🇲🇿', 'F');

-- Matchs : (id, équipe 1, équipe 2, stade, date, phase, prix de base en MAD, statut)
INSERT INTO matchs (id, equipe1_id, equipe2_id, stade_id, date_match, type_match, prix_base, statut) VALUES
(1, 1, 4, 1, '2025-12-21 20:00:00', 'groupe', 500.00, 'a_venir'), -- Maroc – Comores, Rabat
(2, 2, 3, 2, '2025-12-22 15:00:00', 'groupe', 300.00, 'a_venir'), -- Mali – Zambie, Casablanca
(3, 5, 8, 6, '2025-12-22 18:00:00', 'groupe', 300.00, 'a_venir'), -- Égypte – Zimbabwe, Agadir
(4, 6, 7, 4, '2025-12-22 21:00:00', 'groupe', 300.00, 'a_venir'), -- Afrique du Sud – Angola, Marrakech
(5, 9, 12, 5, '2025-12-23 13:30:00', 'groupe', 300.00, 'a_venir'), -- Nigeria – Tanzanie, Fès
(6, 10, 11, 1, '2025-12-23 16:00:00', 'groupe', 300.00, 'a_venir'), -- Tunisie – Ouganda, Rabat
(7, 13, 16, 3, '2025-12-23 18:30:00', 'groupe', 300.00, 'a_venir'), -- Sénégal – Botswana, Tanger
(8, 14, 15, 2, '2025-12-23 21:00:00', 'groupe', 300.00, 'a_venir'), -- RD Congo – Bénin, Casablanca
(9, 17, 20, 3, '2025-12-24 13:30:00', 'groupe', 300.00, 'a_venir'), -- Algérie – Soudan, Tanger
(10, 18, 19, 5, '2025-12-24 16:00:00', 'groupe', 300.00, 'a_venir'), -- Burkina Faso – Guinée équatoriale, Fès
(11, 21, 24, 4, '2025-12-24 18:30:00', 'groupe', 300.00, 'a_venir'), -- Côte d'Ivoire – Mozambique, Marrakech
(12, 22, 23, 6, '2025-12-24 21:00:00', 'groupe', 300.00, 'a_venir'), -- Cameroun – Gabon, Agadir
(13, 5, 6, 4, '2025-12-26 13:30:00', 'groupe', 300.00, 'a_venir'), -- Égypte – Afrique du Sud, Marrakech
(14, 7, 8, 6, '2025-12-26 16:00:00', 'groupe', 300.00, 'a_venir'), -- Angola – Zimbabwe, Agadir
(15, 3, 4, 1, '2025-12-26 18:30:00', 'groupe', 300.00, 'a_venir'), -- Zambie – Comores, Rabat
(16, 1, 2, 2, '2025-12-26 21:00:00', 'groupe', 450.00, 'a_venir'), -- Maroc – Mali, Casablanca
(17, 9, 10, 1, '2025-12-27 13:30:00', 'groupe', 300.00, 'a_venir'), -- Nigeria – Tunisie, Rabat
(18, 11, 12, 5, '2025-12-27 16:00:00', 'groupe', 300.00, 'a_venir'), -- Ouganda – Tanzanie, Fès
(19, 13, 14, 2, '2025-12-27 18:30:00', 'groupe', 300.00, 'a_venir'), -- Sénégal – RD Congo, Casablanca
(20, 15, 16, 3, '2025-12-27 21:00:00', 'groupe', 300.00, 'a_venir'), -- Bénin – Botswana, Tanger
(21, 17, 18, 5, '2025-12-28 13:30:00', 'groupe', 300.00, 'a_venir'), -- Algérie – Burkina Faso, Fès
(22, 19, 20, 3, '2025-12-28 16:00:00', 'groupe', 300.00, 'a_venir'), -- Guinée équatoriale – Soudan, Tanger
(23, 21, 22, 6, '2025-12-28 18:30:00', 'groupe', 300.00, 'a_venir'), -- Côte d'Ivoire – Cameroun, Agadir
(24, 23, 24, 4, '2025-12-28 21:00:00', 'groupe', 300.00, 'a_venir'), -- Gabon – Mozambique, Marrakech
(25, 7, 5, 6, '2025-12-29 17:00:00', 'groupe', 300.00, 'a_venir'), -- Angola – Égypte, Agadir
(26, 8, 6, 4, '2025-12-29 17:00:00', 'groupe', 300.00, 'a_venir'), -- Zimbabwe – Afrique du Sud, Marrakech
(27, 3, 1, 1, '2025-12-29 20:00:00', 'groupe', 450.00, 'a_venir'), -- Zambie – Maroc, Rabat
(28, 4, 2, 2, '2025-12-29 20:00:00', 'groupe', 300.00, 'a_venir'), -- Comores – Mali, Casablanca
(29, 11, 9, 5, '2025-12-30 17:00:00', 'groupe', 300.00, 'a_venir'), -- Ouganda – Nigeria, Fès
(30, 12, 10, 1, '2025-12-30 17:00:00', 'groupe', 300.00, 'a_venir'), -- Tanzanie – Tunisie, Rabat
(31, 15, 13, 3, '2025-12-30 20:00:00', 'groupe', 300.00, 'a_venir'), -- Bénin – Sénégal, Tanger
(32, 16, 14, 2, '2025-12-30 20:00:00', 'groupe', 300.00, 'a_venir'), -- Botswana – RD Congo, Casablanca
(33, 19, 17, 3, '2025-12-31 17:00:00', 'groupe', 300.00, 'a_venir'), -- Guinée équatoriale – Algérie, Tanger
(34, 20, 18, 5, '2025-12-31 17:00:00', 'groupe', 300.00, 'a_venir'), -- Soudan – Burkina Faso, Fès
(35, 23, 21, 4, '2025-12-31 20:00:00', 'groupe', 300.00, 'a_venir'), -- Gabon – Côte d'Ivoire, Marrakech
(36, 24, 22, 6, '2025-12-31 20:00:00', 'groupe', 300.00, 'a_venir'), -- Mozambique – Cameroun, Agadir
(37, 13, 20, 3, '2026-01-03 17:00:00', 'huitieme', 500.00, 'a_venir'), -- Sénégal – Soudan, Tanger
(38, 2, 10, 2, '2026-01-03 20:00:00', 'huitieme', 500.00, 'a_venir'), -- Mali – Tunisie, Casablanca
(39, 6, 22, 6, '2026-01-04 17:00:00', 'huitieme', 500.00, 'a_venir'), -- Afrique du Sud – Cameroun, Agadir
(40, 1, 12, 1, '2026-01-04 20:00:00', 'huitieme', 500.00, 'a_venir'), -- Maroc – Tanzanie, Rabat
(41, 5, 15, 6, '2026-01-05 17:00:00', 'huitieme', 500.00, 'a_venir'), -- Égypte – Bénin, Agadir
(42, 9, 24, 5, '2026-01-05 20:00:00', 'huitieme', 500.00, 'a_venir'), -- Nigeria – Mozambique, Fès
(43, 17, 14, 1, '2026-01-06 17:00:00', 'huitieme', 500.00, 'a_venir'), -- Algérie – RD Congo, Rabat
(44, 21, 18, 4, '2026-01-06 20:00:00', 'huitieme', 500.00, 'a_venir'), -- Côte d'Ivoire – Burkina Faso, Marrakech
(45, 2, 13, 3, '2026-01-09 17:00:00', 'quart', 700.00, 'a_venir'), -- Mali – Sénégal, Tanger
(46, 22, 1, 1, '2026-01-09 20:00:00', 'quart', 700.00, 'a_venir'), -- Cameroun – Maroc, Rabat
(47, 17, 9, 4, '2026-01-10 17:00:00', 'quart', 700.00, 'a_venir'), -- Algérie – Nigeria, Marrakech
(48, 5, 21, 6, '2026-01-10 20:00:00', 'quart', 700.00, 'a_venir'), -- Égypte – Côte d'Ivoire, Agadir
(49, 13, 5, 3, '2026-01-14 18:00:00', 'demi', 900.00, 'a_venir'), -- Sénégal – Égypte, Tanger
(50, 9, 1, 1, '2026-01-14 21:00:00', 'demi', 900.00, 'a_venir'), -- Nigeria – Maroc, Rabat
(51, 13, 1, 1, '2026-01-18 20:00:00', 'finale', 1500.00, 'a_venir'); -- Sénégal – Maroc, Rabat

-- Tickets : un stock par match et par catégorie
INSERT INTO tickets (match_id, categorie_id, quantite_disponible)
SELECT m.id, c.id,
       CASE c.id
           WHEN 1 THEN 200
           WHEN 2 THEN 800
           WHEN 3 THEN 3000
           ELSE 5000
       END
FROM matchs m
CROSS JOIN categories_tickets c;

-- Quelques catégories presque épuisées ou complètes, pour montrer ces états
UPDATE tickets SET quantite_disponible = 0 WHERE match_id = 1 AND categorie_id = 1;
UPDATE tickets SET quantite_disponible = 12 WHERE match_id = 51 AND categorie_id = 1;
UPDATE tickets SET quantite_disponible = 45 WHERE match_id = 51 AND categorie_id = 2;
