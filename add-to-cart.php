<?php
require_once 'config/config.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ticket_id = (int)($_POST['ticket_id'] ?? 0);
    $match_id = (int)($_POST['match_id'] ?? 0);
    $quantite = (int)($_POST['quantite'] ?? 1);

    if ($ticket_id > 0 && $match_id > 0 && $quantite > 0) {
        // Initialiser le panier s'il n'existe pas
        if (!isset($_SESSION['cart'])) {
            $_SESSION['cart'] = [];
        }

        // Vérifier si le ticket est déjà dans le panier
        $found = false;
        foreach ($_SESSION['cart'] as &$item) {
            if ($item['ticket_id'] === $ticket_id) {
                $item['quantite'] += $quantite;
                $found = true;
                break;
            }
        }

        if (!$found) {
            $_SESSION['cart'][] = [
                'ticket_id' => $ticket_id,
                'match_id' => $match_id,
                'quantite' => $quantite
            ];
        }

        // Mettre à jour le compteur
        $_SESSION['cart_count'] = array_sum(array_column($_SESSION['cart'], 'quantite'));
        
        $_SESSION['success_message'] = 'Ticket ajouté au panier avec succès !';
    }
}

redirect('panier.php');
?>
