<?php
require_once 'config/config.php';

if (!isset($_GET['id'])) {
    redirect('matchs.php');
}

$pdo = getDBConnection();
$match_id = (int)$_GET['id'];

// Récupérer les détails du match
$stmt = $pdo->prepare("
    SELECT m.*, 
           e1.nom as equipe1_nom, e1.pays as equipe1_pays, e1.drapeau as equipe1_drapeau,
           e2.nom as equipe2_nom, e2.pays as equipe2_pays, e2.drapeau as equipe2_drapeau,
           s.nom as stade_nom, s.ville as stade_ville, s.capacite, s.adresse
    FROM matchs m
    JOIN equipes e1 ON m.equipe1_id = e1.id
    JOIN equipes e2 ON m.equipe2_id = e2.id
    JOIN stades s ON m.stade_id = s.id
    WHERE m.id = ?
");
$stmt->execute([$match_id]);
$match = $stmt->fetch();

if (!$match) {
    redirect('matchs.php');
}

// Récupérer les tickets disponibles
$stmt = $pdo->prepare("
    SELECT t.*, c.nom as categorie_nom, c.description, c.coefficient,
           (m.prix_base * c.coefficient) as prix_final
    FROM tickets t
    JOIN categories_tickets c ON t.categorie_id = c.id
    JOIN matchs m ON t.match_id = m.id
    WHERE t.match_id = ? AND t.quantite_disponible > 0
    ORDER BY c.coefficient DESC
");
$stmt->execute([$match_id]);
$tickets = $stmt->fetchAll();

$pageTitle = "Détails du match";
include 'includes/header.php';
?>

<div class="container">
    <a href="matchs.php" class="back-link"><i class="fas fa-arrow-left"></i> Retour aux matchs</a>
    
    <div class="match-details">
        <div class="match-header-large">
            <span class="match-type"><?php echo ucfirst($match['type_match']); ?></span>
            <div style="display: flex; align-items: center; justify-content: center; gap: 2rem; margin: 2rem 0;">
                <div style="text-align: center;">
                    <div style="font-size: 4rem; margin-bottom: 0.5rem;"><?php echo htmlspecialchars($match['equipe1_drapeau'] ?? '🏴'); ?></div>
                    <h2 style="margin: 0;"><?php echo htmlspecialchars($match['equipe1_nom']); ?></h2>
                    <p style="color: var(--text-light); margin: 0.5rem 0 0 0;"><?php echo htmlspecialchars($match['equipe1_pays']); ?></p>
                </div>
                <div style="font-size: 2rem; font-weight: bold; color: var(--primary-color);">VS</div>
                <div style="text-align: center;">
                    <div style="font-size: 4rem; margin-bottom: 0.5rem;"><?php echo htmlspecialchars($match['equipe2_drapeau'] ?? '🏴'); ?></div>
                    <h2 style="margin: 0;"><?php echo htmlspecialchars($match['equipe2_nom']); ?></h2>
                    <p style="color: var(--text-light); margin: 0.5rem 0 0 0;"><?php echo htmlspecialchars($match['equipe2_pays']); ?></p>
                </div>
            </div>
            <p class="match-date-large">
                <i class="fas fa-calendar"></i> <?php echo date('l d F Y à H:i', strtotime($match['date_match'])); ?>
            </p>
        </div>

        <div class="match-info-large">
            <div class="info-card">
                <h3><i class="fas fa-map-marker-alt"></i> Stade</h3>
                <p><strong><?php echo htmlspecialchars($match['stade_nom']); ?></strong></p>
                <p><?php echo htmlspecialchars($match['stade_ville']); ?></p>
                <p><?php echo htmlspecialchars($match['adresse']); ?></p>
                <p>Capacité : <?php echo number_format($match['capacite']); ?> places</p>
            </div>
        </div>

        <div class="tickets-section">
            <h2>Billets disponibles</h2>
            
            <?php if (empty($tickets)): ?>
                <p class="no-data">Aucun ticket disponible pour ce match.</p>
            <?php else: ?>
                <div class="tickets-grid">
                    <?php foreach ($tickets as $ticket): ?>
                        <div class="ticket-card">
                            <h3><?php echo htmlspecialchars($ticket['categorie_nom']); ?></h3>
                            <p class="ticket-description"><?php echo htmlspecialchars($ticket['description']); ?></p>
                            <p class="ticket-price"><?php echo number_format($ticket['prix_final'], 2); ?> MAD</p>
                            <p class="ticket-stock"><?php echo $ticket['quantite_disponible']; ?> places disponibles</p>
                            
                            <?php if (isLoggedIn()): ?>
                                <form method="POST" action="add-to-cart.php" class="ticket-form">
                                    <input type="hidden" name="ticket_id" value="<?php echo $ticket['id']; ?>">
                                    <input type="hidden" name="match_id" value="<?php echo $match_id; ?>">
                                    <div class="quantity-selector">
                                        <label>Quantité :</label>
                                        <input type="number" name="quantite" min="1" max="<?php echo $ticket['quantite_disponible']; ?>" value="1" required>
                                    </div>
                                    <button type="submit" class="btn btn-primary">Ajouter au panier</button>
                                </form>
                            <?php else: ?>
                                <a href="login.php" class="btn btn-primary">Connectez-vous pour acheter</a>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
