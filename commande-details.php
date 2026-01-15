<?php
require_once 'config/config.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

if (!isset($_GET['id'])) {
    redirect('mes-commandes.php');
}

$pdo = getDBConnection();
$commande_id = (int)$_GET['id'];

// Vérifier que la commande appartient à l'utilisateur
$stmt = $pdo->prepare("SELECT * FROM commandes WHERE id = ? AND user_id = ?");
$stmt->execute([$commande_id, $_SESSION['user_id']]);
$commande = $stmt->fetch();

if (!$commande) {
    redirect('mes-commandes.php');
}

// Récupérer les détails
$stmt = $pdo->prepare("
    SELECT dc.*, 
           t.id as ticket_id,
           c.nom as categorie_nom,
           m.date_match, m.prix_base,
           e1.nom as equipe1_nom, e2.nom as equipe2_nom,
           s.nom as stade_nom, s.ville as stade_ville
    FROM details_commande dc
    JOIN tickets t ON dc.ticket_id = t.id
    JOIN categories_tickets c ON t.categorie_id = c.id
    JOIN matchs m ON t.match_id = m.id
    JOIN equipes e1 ON m.equipe1_id = e1.id
    JOIN equipes e2 ON m.equipe2_id = e2.id
    JOIN stades s ON m.stade_id = s.id
    WHERE dc.commande_id = ?
");
$stmt->execute([$commande_id]);
$details = $stmt->fetchAll();

$pageTitle = "Détails de la commande";
include 'includes/header.php';
?>

<div class="container">
    <a href="mes-commandes.php" class="back-link"><i class="fas fa-arrow-left"></i> Retour aux commandes</a>
    
    <div class="commande-details">
        <div class="commande-header-large">
            <h1>Commande #<?php echo $commande['id']; ?></h1>
            <p class="commande-date-large">
                <i class="fas fa-calendar"></i> 
                <?php echo date('l d F Y à H:i', strtotime($commande['date_commande'])); ?>
            </p>
            <span class="statut-badge statut-<?php echo $commande['statut']; ?>">
                <?php 
                $statuts = [
                    'en_attente' => 'En attente',
                    'payee' => 'Payée',
                    'annulee' => 'Annulée'
                ];
                echo $statuts[$commande['statut']] ?? $commande['statut'];
                ?>
            </span>
        </div>
        
        <div class="details-list">
            <h2>Tickets</h2>
            <?php foreach ($details as $detail): ?>
                <div class="detail-card">
                    <h3><?php echo htmlspecialchars($detail['equipe1_nom']); ?> VS <?php echo htmlspecialchars($detail['equipe2_nom']); ?></h3>
                    <p><strong>Catégorie :</strong> <?php echo htmlspecialchars($detail['categorie_nom']); ?></p>
                    <p><strong>Date :</strong> <?php echo date('d/m/Y à H:i', strtotime($detail['date_match'])); ?></p>
                    <p><strong>Stade :</strong> <?php echo htmlspecialchars($detail['stade_nom']); ?>, <?php echo htmlspecialchars($detail['stade_ville']); ?></p>
                    <p><strong>Quantité :</strong> <?php echo $detail['quantite']; ?></p>
                    <p><strong>Prix unitaire :</strong> <?php echo number_format($detail['prix_unitaire'], 2); ?> MAD</p>
                    <p class="detail-total"><strong>Sous-total :</strong> <?php echo number_format($detail['prix_unitaire'] * $detail['quantite'], 2); ?> MAD</p>
                </div>
            <?php endforeach; ?>
        </div>
        
        <div class="commande-total-large">
            <h2>Total : <?php echo number_format($commande['total'], 2); ?> MAD</h2>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
