<?php
require_once 'config/config.php';
$pageTitle = "Accueil";
render('partials/header', ['pageTitle' => $pageTitle]);

$pdo = getDBConnection();

// Récupérer les prochains matchs
$stmt = $pdo->query("
    SELECT m.*,
           e1.nom as equipe1_nom, e1.pays as equipe1_pays, e1.drapeau as equipe1_drapeau,
           e2.nom as equipe2_nom, e2.pays as equipe2_pays, e2.drapeau as equipe2_drapeau,
           s.nom as stade_nom, s.ville as stade_ville
    FROM matchs m
    JOIN equipes e1 ON m.equipe1_id = e1.id
    JOIN equipes e2 ON m.equipe2_id = e2.id
    JOIN stades s ON m.stade_id = s.id
    WHERE m.statut = 'a_venir'
    ORDER BY m.date_match ASC
    LIMIT 6
");
$matchs = $stmt->fetchAll();
?>

<div class="hero">
    <div class="container hero-content">
        <div style="display: flex; align-items: center; justify-content: center; gap: 3rem; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 300px;">
                <h1>
                    Coupe d'Afrique des Nations<br>
                    <span class="highlight">Maroc 2025</span>
                </h1>
                <p style="font-size: 1.1rem; margin-top: 1rem; text-transform: uppercase; letter-spacing: 2px;">
                    Billetterie en ligne · 21 décembre 2025 – 18 janvier 2026
                </p>
            </div>
            <div class="hero-subtitle">
                Billetterie<br>CAN 2025
            </div>
        </div>
        <div style="margin-top: 3rem;">
            <a href="matchs.php" class="btn btn-primary btn-large">Voir tous les matchs</a>
        </div>
    </div>
</div>

<!-- Barre d'alerte -->
<div class="alert-bar">
    <div class="container">
        <i class="fas fa-info-circle"></i>
        <strong>Informations Billeterie :</strong> Fin des ventes 24h avant le coup d'envoi.
    </div>
</div>

<div class="container">
    <section class="section">
        <h2 class="section-title">Prochains matchs</h2>
        <div class="matchs-grid">
            <?php if (empty($matchs)): ?>
                <p class="no-data">Aucun match disponible pour le moment.</p>
            <?php else: ?>
                <?php foreach ($matchs as $match): ?>
                    <div class="match-card">
                        <div class="match-header">
                            <span class="match-type"><?php echo ucfirst($match['type_match']); ?></span>
                            <span class="match-date"><?php echo date('d/m/Y H:i', strtotime($match['date_match'])); ?></span>
                        </div>
                        <div class="match-teams">
                            <div class="team">
                                <div class="team-flag"><?php echo htmlspecialchars($match['equipe1_drapeau'] ?? '🏴'); ?></div>
                                <h3><?php echo htmlspecialchars($match['equipe1_nom']); ?></h3>
                                <p><?php echo htmlspecialchars($match['equipe1_pays']); ?></p>
                            </div>
                            <div class="vs">VS</div>
                            <div class="team">
                                <div class="team-flag"><?php echo htmlspecialchars($match['equipe2_drapeau'] ?? '🏴'); ?></div>
                                <h3><?php echo htmlspecialchars($match['equipe2_nom']); ?></h3>
                                <p><?php echo htmlspecialchars($match['equipe2_pays']); ?></p>
                            </div>
                        </div>
                        <div class="match-info">
                            <p><i class="fas fa-map-marker-alt"></i> <?php echo htmlspecialchars($match['stade_nom']); ?>, <?php echo htmlspecialchars($match['stade_ville']); ?></p>
                            <p class="price">À partir de <?php echo number_format($match['prix_base'], 2); ?> MAD</p>
                        </div>
                        <a href="match-details.php?id=<?php echo $match['id']; ?>" class="btn btn-primary">Voir détails</a>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
        <div class="text-center" style="margin-top: 2rem;">
            <a href="matchs.php" class="btn btn-secondary">Voir tous les matchs</a>
        </div>
    </section>
</div>

<?php render('partials/footer'); ?>
