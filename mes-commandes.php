<?php
require_once 'config/config.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

$pdo = getDBConnection();

// Récupérer les commandes de l'utilisateur
$stmt = $pdo->prepare("
    SELECT c.*,
           SUM(dc.quantite) as total_quantite
    FROM commandes c
    LEFT JOIN details_commande dc ON c.id = dc.commande_id
    WHERE c.user_id = ?
    GROUP BY c.id
    ORDER BY c.date_commande DESC
");
$stmt->execute([$_SESSION['user_id']]);
$commandes = $stmt->fetchAll();

$pageTitle = "Mes commandes";
render('partials/header', ['pageTitle' => $pageTitle]);
?>

<div class="container">
    <h1 class="page-title">Mes commandes</h1>

    <?php if (isset($_SESSION['order_success']) && $_SESSION['order_success']): ?>
        <div class="alert alert-success">
            <?php echo icon('circle-check'); ?>
            Commande #<?php echo $_SESSION['order_id']; ?> passée avec succès !
        </div>
        <?php unset($_SESSION['order_success'], $_SESSION['order_id']); ?>
    <?php endif; ?>

    <?php if (empty($commandes)): ?>
        <div class="empty-state">
            <?php echo icon('package-open'); ?>
            <h2>Aucune commande</h2>
            <p>Vous n'avez pas encore passé de commande.</p>
            <a href="matchs.php" class="btn btn-primary">Voir les matchs</a>
        </div>
    <?php else: ?>
        <div class="commandes-list">
            <?php foreach ($commandes as $commande): ?>
                <div class="commande-card">
                    <div class="commande-header">
                        <div>
                            <h3>Commande #<?php echo $commande['id']; ?></h3>
                            <p class="commande-date">
                                <?php echo icon('calendar'); ?>
                                <?php echo date('d/m/Y à H:i', strtotime($commande['date_commande'])); ?>
                            </p>
                        </div>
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
                    <div class="commande-info">
                        <p><strong><?php echo $commande['total_quantite']; ?></strong> ticket(s)</p>
                        <p class="commande-total"><strong>Total : <?php echo number_format($commande['total'], 2); ?> MAD</strong></p>
                    </div>
                    <a href="commande-details.php?id=<?php echo $commande['id']; ?>" class="btn btn-secondary">Voir les détails</a>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>

<?php render('partials/footer'); ?>
