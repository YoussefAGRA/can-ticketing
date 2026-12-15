-- Matchs de la démo, tarifs et ventes simulées.
-- Repris tel quel à la fin d'estadioso.sql par npm run export-sql.

INSERT INTO matchs (id, stade_id, equipe_domicile_id, equipe_exterieur_id, coup_envoi, competition, remplissage) VALUES
  (1, 'rubis', 1, 2, '2027-01-16 20:00:00', 'Tournoi ESTADIOSO (démo)', 0.55),
  (2, 'rubis', 3, 4, '2027-01-23 18:00:00', 'Tournoi ESTADIOSO (démo)', 0.35),
  (3, 'azur', 5, 6, '2027-01-17 17:00:00', 'Tournoi ESTADIOSO (démo)', 0.45),
  (4, 'azur', 7, 8, '2027-01-24 20:00:00', 'Tournoi ESTADIOSO (démo)', 0.30),
  (5, 'plata', 1, 3, '2027-01-30 21:00:00', 'Tournoi ESTADIOSO (démo)', 0.60),
  (6, 'plata', 2, 5, '2027-02-06 19:00:00', 'Tournoi ESTADIOSO (démo)', 0.40);

-- Prix de base par catégorie, majorés de 25 % pour les matchs du Maroc (1 et 5)
INSERT INTO tarifs (match_id, categorie_id, prix)
SELECT m.id, c.id,
       ROUND(CASE c.id WHEN 'vip' THEN 1200 WHEN 'premium' THEN 800 WHEN 'standard' THEN 400 ELSE 200 END
             * CASE WHEN m.id IN (1, 5) THEN 1.25 ELSE 1 END)
FROM matchs m CROSS JOIN categories c;

-- Ventes simulées : chaque place est déjà vendue avec la probabilité « remplissage » du match.
-- CRC32 donne un tirage stable : la même place est vendue à chaque import.
INSERT INTO reservations (match_id, bloc, rang, place, statut)
SELECT m.id, r.bloc, r.rang, n.n, 'vendu'
FROM matchs m
JOIN rangs r ON r.stade_id = m.stade_id
JOIN nombres n ON n.n <= r.places
WHERE CRC32(CONCAT(m.id, '-', r.bloc, '-', r.rang, '-', n.n)) % 1000 < m.remplissage * 1000;
