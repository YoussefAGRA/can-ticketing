<?php
require_once 'config/config.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

$pdo = getDBConnection();
$total = 0;
$cart_items = [];

if (isset($_SESSION['cart']) && !empty($_SESSION['cart'])) {
    foreach ($_SESSION['cart'] as $item) {
        $stmt = $pdo->prepare("
            SELECT t.*, c.nom as categorie_nom, c.coefficient,
                   m.prix_base, m.date_match,
                   e1.nom as equipe1_nom, e2.nom as equipe2_nom,
                   s.nom as stade_nom
            FROM tickets t
            JOIN categories_tickets c ON t.categorie_id = c.id
            JOIN matchs m ON t.match_id = m.id
            JOIN equipes e1 ON m.equipe1_id = e1.id
            JOIN equipes e2 ON m.equipe2_id = e2.id
            JOIN stades s ON m.stade_id = s.id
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
                'prix_total' => $prix_total
            ];
        }
    }
}

// Supprimer un article
if (isset($_GET['remove']) && is_numeric($_GET['remove'])) {
    $index = (int)$_GET['remove'];
    if (isset($_SESSION['cart'][$index])) {
        unset($_SESSION['cart'][$index]);
        $_SESSION['cart'] = array_values($_SESSION['cart']);
        $_SESSION['cart_count'] = array_sum(array_column($_SESSION['cart'], 'quantite'));
        redirect('panier.php');
    }
}

$pageTitle = "Panier";
include 'includes/header.php';
?>

<div class="container">
    <h1 class="page-title">Mon panier</h1>
    
    <?php if (isset($_SESSION['success_message'])): ?>
        <div class="alert alert-success"><?php echo $_SESSION['success_message']; unset($_SESSION['success_message']); ?></div>
    <?php endif; ?>
    
    <?php if (empty($cart_items)): ?>
        <div class="empty-cart">
            <i class="fas fa-shopping-cart"></i>
            <h2>Votre panier est vide</h2>
            <p>Parcourez nos matchs et ajoutez des tickets à votre panier.</p>
            <a href="matchs.php" class="btn btn-primary">Voir les matchs</a>
        </div>
    <?php else: ?>
        <div class="cart-container">
            <div class="cart-items">
                <?php foreach ($cart_items as $index => $item): ?>
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <h3><?php echo htmlspecialchars($item['ticket']['equipe1_nom']); ?> VS <?php echo htmlspecialchars($item['ticket']['equipe2_nom']); ?></h3>
                            <p><strong>Catégorie :</strong> <?php echo htmlspecialchars($item['ticket']['categorie_nom']); ?></p>
                            <p><strong>Date :</strong> <?php echo date('d/m/Y H:i', strtotime($item['ticket']['date_match'])); ?></p>
                            <p><strong>Stade :</strong> <?php echo htmlspecialchars($item['ticket']['stade_nom']); ?></p>
                            <p><strong>Quantité :</strong> <?php echo $item['quantite']; ?></p>
                            <p class="item-price"><strong>Prix unitaire :</strong> <?php echo number_format($item['prix_unitaire'], 2); ?> MAD</p>
                        </div>
                        <div class="cart-item-actions">
                            <p class="item-total"><?php echo number_format($item['prix_total'], 2); ?> MAD</p>
                            <a href="?remove=<?php echo $index; ?>" class="btn btn-danger btn-sm">Supprimer</a>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
            
            <div class="cart-summary">
                <h2>Résumé de la commande</h2>
                <div class="summary-line">
                    <span>Total :</span>
                    <strong><?php echo number_format($total, 2); ?> MAD</strong>
                </div>
                <a href="checkout.php" class="btn btn-primary btn-block">Passer la commande</a>
            </div>
        </div>
    <?php endif; ?>
</div>

<?php include 'includes/footer.php'; ?>
