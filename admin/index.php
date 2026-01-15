<?php
require_once '../config/config.php';

if (!isLoggedIn() || !isAdmin()) {
    redirect('../index.php');
}

$pdo = getDBConnection();

// Statistiques
$stats = [
    'total_users' => $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn(),
    'total_matchs' => $pdo->query("SELECT COUNT(*) FROM matchs")->fetchColumn(),
    'total_commandes' => $pdo->query("SELECT COUNT(*) FROM commandes")->fetchColumn(),
    'total_revenus' => $pdo->query("SELECT SUM(total) FROM commandes WHERE statut = 'payee'")->fetchColumn() ?: 0
];

// Dernières commandes
$stmt = $pdo->query("
    SELECT c.*, u.nom, u.prenom, u.email
    FROM commandes c
    JOIN users u ON c.user_id = u.id
    ORDER BY c.date_commande DESC
    LIMIT 10
");
$recent_orders = $stmt->fetchAll();

$pageTitle = "Administration";
include '../includes/header.php';
?>

<div class="container">
    <h1 class="page-title">Tableau de bord</h1>
    
    <div class="stats-grid">
        <div class="stat-card">
            <h3>Utilisateurs</h3>
            <p class="stat-number"><?php echo $stats['total_users']; ?></p>
        </div>
        <div class="stat-card">
            <h3>Matchs</h3>
            <p class="stat-number"><?php echo $stats['total_matchs']; ?></p>
        </div>
        <div class="stat-card">
            <h3>Commandes</h3>
            <p class="stat-number"><?php echo $stats['total_commandes']; ?></p>
        </div>
        <div class="stat-card">
            <h3>Revenus</h3>
            <p class="stat-number"><?php echo number_format($stats['total_revenus'], 2); ?> MAD</p>
        </div>
    </div>
    
    <div class="admin-section">
        <h2>Dernières commandes</h2>
        <div class="table-container">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($recent_orders as $order): ?>
                        <tr>
                            <td>#<?php echo $order['id']; ?></td>
                            <td><?php echo htmlspecialchars($order['prenom'] . ' ' . $order['nom']); ?></td>
                            <td><?php echo date('d/m/Y H:i', strtotime($order['date_commande'])); ?></td>
                            <td><?php echo number_format($order['total'], 2); ?> MAD</td>
                            <td>
                                <span class="statut-badge statut-<?php echo $order['statut']; ?>">
                                    <?php 
                                    $statuts = [
                                        'en_attente' => 'En attente',
                                        'payee' => 'Payée',
                                        'annulee' => 'Annulée'
                                    ];
                                    echo $statuts[$order['statut']] ?? $order['statut'];
                                    ?>
                                </span>
                            </td>
                            <td>
                                <a href="commande-details.php?id=<?php echo $order['id']; ?>" class="btn btn-sm btn-secondary">Voir</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
    
    <div class="admin-actions">
        <a href="matchs.php" class="btn btn-primary">Gérer les matchs</a>
        <a href="users.php" class="btn btn-primary">Gérer les utilisateurs</a>
    </div>
</div>

<style>
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
    margin: 2rem 0;
}

.stat-card {
    background: var(--white);
    padding: 2rem;
    border-radius: 12px;
    box-shadow: var(--shadow);
    text-align: center;
}

.stat-card h3 {
    color: var(--text-light);
    margin-bottom: 1rem;
}

.stat-number {
    font-size: 2.5rem;
    font-weight: bold;
    color: var(--primary-color);
}

.admin-section {
    background: var(--white);
    padding: 2rem;
    border-radius: 12px;
    box-shadow: var(--shadow);
    margin: 2rem 0;
}

.table-container {
    overflow-x: auto;
}

.admin-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}

.admin-table th,
.admin-table td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid var(--border-color);
}

.admin-table th {
    background: var(--bg-color);
    font-weight: bold;
}

.admin-actions {
    display: flex;
    gap: 1rem;
    margin: 2rem 0;
    justify-content: center;
}
</style>

<?php include '../includes/footer.php'; ?>
