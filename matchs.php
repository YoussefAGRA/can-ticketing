<?php
require_once 'config/config.php';
$pageTitle = "Matchs";
render('partials/header', ['pageTitle' => $pageTitle]);

$pdo = getDBConnection();

// Filtres
$type_match = $_GET['type'] ?? 'all';
$search = $_GET['search'] ?? '';

$sql = "
    SELECT m.*,
           e1.nom as equipe1_nom, e1.pays as equipe1_pays, e1.drapeau as equipe1_drapeau,
           e2.nom as equipe2_nom, e2.pays as equipe2_pays, e2.drapeau as equipe2_drapeau,
           s.nom as stade_nom, s.ville as stade_ville
    FROM matchs m
    JOIN equipes e1 ON m.equipe1_id = e1.id
    JOIN equipes e2 ON m.equipe2_id = e2.id
    JOIN stades s ON m.stade_id = s.id
    WHERE 1=1
";

$params = [];

if ($type_match !== 'all') {
    $sql .= " AND m.type_match = ?";
    $params[] = $type_match;
}

if (!empty($search)) {
    $sql .= " AND (e1.nom LIKE ? OR e2.nom LIKE ? OR s.ville LIKE ?)";
    $searchParam = "%$search%";
    $params[] = $searchParam;
    $params[] = $searchParam;
    $params[] = $searchParam;
}

$sql .= " ORDER BY m.date_match ASC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$matchs = $stmt->fetchAll();
?>

<div class="container">
    <h1 class="page-title">Tous les matchs</h1>

    <div class="filters">
        <form method="GET" class="filter-form">
            <div class="filter-group">
                <label for="type">Type de match :</label>
                <select name="type" id="type">
                    <option value="all" <?php echo $type_match === 'all' ? 'selected' : ''; ?>>Tous</option>
                    <option value="groupe" <?php echo $type_match === 'groupe' ? 'selected' : ''; ?>>Phase de groupes</option>
                    <option value="huitieme" <?php echo $type_match === 'huitieme' ? 'selected' : ''; ?>>Huitièmes de finale</option>
                    <option value="quart" <?php echo $type_match === 'quart' ? 'selected' : ''; ?>>Quarts de finale</option>
                    <option value="demi" <?php echo $type_match === 'demi' ? 'selected' : ''; ?>>Demi-finales</option>
                    <option value="finale" <?php echo $type_match === 'finale' ? 'selected' : ''; ?>>Finale</option>
                </select>
            </div>
            <div class="filter-group">
                <input type="text" name="search" placeholder="Rechercher..." value="<?php echo htmlspecialchars($search); ?>">
            </div>
            <button type="submit" class="btn btn-primary">Filtrer</button>
        </form>
    </div>

    <div class="matchs-grid">
        <?php if (empty($matchs)): ?>
            <p class="no-data">Aucun match trouvé.</p>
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
</div>

<?php render('partials/footer'); ?>
