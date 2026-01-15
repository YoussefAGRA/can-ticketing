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

-- Insertion des données de base
-- Catégories de tickets
INSERT INTO categories_tickets (nom, description, coefficient) VALUES
('VIP', 'Zone VIP avec accès privilégié', 3.00),
('Premium', 'Zone premium avec vue optimale', 2.00),
('Standard', 'Zone standard', 1.00),
('Economique', 'Zone économique', 0.70);

-- Stades (exemples)
INSERT INTO stades (nom, ville, capacite, adresse) VALUES
('Stade Mohammed V', 'Casablanca', 67000, 'Casablanca, Maroc'),
('Stade Ibn Batouta', 'Tanger', 65000, 'Tanger, Maroc'),
('Stade Moulay Abdellah', 'Rabat', 52000, 'Rabat, Maroc'),
('Stade de Marrakech', 'Marrakech', 45000, 'Marrakech, Maroc');

-- Équipes (exemples) avec drapeaux
INSERT INTO equipes (nom, pays, drapeau, groupe) VALUES
('Lions Indomptables', 'Cameroun', '🇨🇲', 'A'),
('Éléphants', 'Côte d\'Ivoire', '🇨🇮', 'A'),
('Atlas Lions', 'Maroc', '🇲🇦', 'B'),
('Pharaons', 'Égypte', '🇪🇬', 'B'),
('Super Eagles', 'Nigeria', '🇳🇬', 'C'),
('Teranga Lions', 'Sénégal', '🇸🇳', 'C'),
('Black Stars', 'Ghana', '🇬🇭', 'D'),
('Fennecs', 'Algérie', '🇩🇿', 'D'),
('Carthage Eagles', 'Tunisie', '🇹🇳', 'A'),
('Leopards', 'RD Congo', '🇨🇩', 'B'),
('Squirrels', 'Bénin', '🇧🇯', 'C'),
('Indomitable Lions', 'Cameroun', '🇨🇲', 'D');

-- Matchs (exemples)
INSERT INTO matchs (equipe1_id, equipe2_id, stade_id, date_match, type_match, prix_base, statut) VALUES
(1, 2, 1, '2024-01-15 20:00:00', 'groupe', 500.00, 'a_venir'),
(3, 4, 2, '2024-01-16 18:00:00', 'groupe', 600.00, 'a_venir'),
(5, 6, 3, '2024-01-17 20:00:00', 'groupe', 550.00, 'a_venir'),
(7, 8, 4, '2024-01-18 18:00:00', 'groupe', 500.00, 'a_venir');

-- Tickets pour chaque match
INSERT INTO tickets (match_id, categorie_id, quantite_disponible) 
SELECT m.id, c.id, 1000
FROM matchs m
CROSS JOIN categories_tickets c;
