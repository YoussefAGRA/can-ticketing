<?php
require_once 'config/config.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

$pdo = getDBConnection();
$total = 0;
$cart_items = [];

if (!isset($_SESSION['cart']) || empty($_SESSION['cart'])) {
    redirect('panier.php');
}

foreach ($_SESSION['cart'] as $item) {
    $stmt = $pdo->prepare("
        SELECT t.*, c.nom as categorie_nom, c.coefficient,
               m.prix_base, m.date_match,
               e1.nom as equipe1_nom, e2.nom as equipe2_nom
        FROM tickets t
        JOIN categories_tickets c ON t.categorie_id = c.id
        JOIN matchs m ON t.match_id = m.id
        JOIN equipes e1 ON m.equipe1_id = e1.id
        JOIN equipes e2 ON m.equipe2_id = e2.id
        WHERE t.id = ?
    ");
    $stmt->execute([$item['ticket_id']]);
    $ticket = $stmt->fetch();
    
    if ($ticket) {
        $prix_unitaire = $ticket['prix_base'] * $ticket['coefficient'];
        $prix_total = $prix_unitaire * $item['quantite'];
        $total += $prix_total;
        
        $cart_items[] = [
            'ticket' => $ticket,
            'quantite' => $item['quantite'],
            'prix_unitaire' => $prix_unitaire,
            'prix_total' => $prix_total,
            'ticket_id' => $item['ticket_id']
        ];
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $pdo->beginTransaction();
        
        // Créer la commande
        $stmt = $pdo->prepare("INSERT INTO commandes (user_id, total, statut) VALUES (?, ?, 'payee')");
        $stmt->execute([$_SESSION['user_id'], $total]);
        $commande_id = $pdo->lastInsertId();
        
        // Créer les détails de commande et mettre à jour les stocks
        foreach ($cart_items as $item) {
            // Insérer le détail
            $stmt = $pdo->prepare("INSERT INTO details_commande (commande_id, ticket_id, quantite, prix_unitaire) VALUES (?, ?, ?, ?)");
            $stmt->execute([$commande_id, $item['ticket_id'], $item['quantite'], $item['prix_unitaire']]);
            
            // Mettre à jour le stock
            $stmt = $pdo->prepare("UPDATE tickets SET quantite_disponible = quantite_disponible - ? WHERE id = ?");
            $stmt->execute([$item['quantite'], $item['ticket_id']]);
        }
        
        $pdo->commit();
        
        // Vider le panier
        unset($_SESSION['cart']);
        unset($_SESSION['cart_count']);
        
        $_SESSION['order_success'] = true;
        $_SESSION['order_id'] = $commande_id;
        redirect('mes-commandes.php');
    } catch (Exception $e) {
        $pdo->rollBack();
        error_log('Échec de la commande : ' . $e->getMessage());
        $error = "Une erreur est survenue lors de la commande. Votre panier est conservé, veuillez réessayer.";
    }
}

$pageTitle = "Commande";
include 'includes/header.php';
?>

<div class="container">
    <h1 class="page-title">Finaliser la commande</h1>
    
    <?php if (isset($error)): ?>
        <div class="alert alert-error"><?php echo $error; ?></div>
    <?php endif; ?>
    
    <div class="checkout-container">
        <div class="checkout-items">
            <h2>Récapitulatif</h2>
            <?php foreach ($cart_items as $item): ?>
                <div class="checkout-item">
                    <h3><?php echo htmlspecialchars($item['ticket']['equipe1_nom']); ?> VS <?php echo htmlspecialchars($item['ticket']['equipe2_nom']); ?></h3>
                    <p><?php echo htmlspecialchars($item['ticket']['categorie_nom']); ?> - <?php echo $item['quantite']; ?> x <?php echo number_format($item['prix_unitaire'], 2); ?> MAD</p>
                    <p class="item-total"><?php echo number_format($item['prix_total'], 2); ?> MAD</p>
                </div>
            <?php endforeach; ?>
        </div>
        
        <div class="checkout-form">
            <h2>Informations de paiement</h2>
            <form method="POST" action="">
                <div class="form-group">
                    <label>Total à payer</label>
                    <p class="total-amount"><?php echo number_format($total, 2); ?> MAD</p>
                </div>
                
                <div class="form-group">
                    <label>Mode de paiement</label>
                    <select name="payment_method" required>
                        <option value="carte">Carte bancaire</option>
                        <option value="virement">Virement bancaire</option>
                        <option value="espece">Espèces (sur place)</option>
                    </select>
                </div>
                
                <p class="payment-note">
                    <i class="fas fa-info-circle"></i> 
                    Pour cette démo, le paiement sera simulé. En production, intégrez un système de paiement sécurisé.
                </p>
                
                <button type="submit" class="btn btn-primary btn-block btn-large">Confirmer et payer</button>
            </form>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>
