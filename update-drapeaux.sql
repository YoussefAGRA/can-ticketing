-- Script pour mettre à jour les drapeaux dans la base de données existante
-- Exécutez ce script si vous avez déjà créé la base de données

USE can_ticketing;

-- Mettre à jour les drapeaux des équipes existantes
UPDATE equipes SET drapeau = '🇨🇲' WHERE pays = 'Cameroun';
UPDATE equipes SET drapeau = '🇨🇮' WHERE pays = 'Côte d\'Ivoire';
UPDATE equipes SET drapeau = '🇲🇦' WHERE pays = 'Maroc';
UPDATE equipes SET drapeau = '🇪🇬' WHERE pays = 'Égypte';
UPDATE equipes SET drapeau = '🇳🇬' WHERE pays = 'Nigeria';
UPDATE equipes SET drapeau = '🇸🇳' WHERE pays = 'Sénégal';
UPDATE equipes SET drapeau = '🇬🇭' WHERE pays = 'Ghana';
UPDATE equipes SET drapeau = '🇩🇿' WHERE pays = 'Algérie';

-- Ajouter d'autres équipes avec drapeaux si elles n'existent pas
INSERT IGNORE INTO equipes (nom, pays, drapeau, groupe) VALUES
('Carthage Eagles', 'Tunisie', '🇹🇳', 'A'),
('Leopards', 'RD Congo', '🇨🇩', 'B'),
('Squirrels', 'Bénin', '🇧🇯', 'C'),
('Indomitable Lions', 'Cameroun', '🇨🇲', 'D'),
('Bafana Bafana', 'Afrique du Sud', '🇿🇦', 'A'),
('Cranes', 'Ouganda', '🇺🇬', 'B'),
('Flames', 'Malawi', '🇲🇼', 'C'),
('Chipolopolo', 'Zambie', '🇿🇲', 'D');
