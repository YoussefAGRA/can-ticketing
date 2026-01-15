<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo isset($pageTitle) ? $pageTitle . ' - ' : ''; ?><?php echo SITE_NAME; ?></title>
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <nav class="navbar">
        <div class="container">
            <div class="nav-brand">
                <a href="<?php echo SITE_URL; ?>/index.php">
                    <strong>CAF</strong> AFRICA CUP OF NATIONS MOROCCO 25<br>
                    <small style="font-size: 0.7rem; display: block; margin-top: 0.2rem;">OFFICIAL TICKETING PLATFORM</small>
                </a>
            </div>
            <ul class="nav-menu">
                <li><a href="<?php echo SITE_URL; ?>/index.php" class="<?php echo basename($_SERVER['PHP_SELF']) == 'index.php' ? 'active' : ''; ?>">HOME</a></li>
                <li><a href="<?php echo SITE_URL; ?>/matchs.php" class="<?php echo basename($_SERVER['PHP_SELF']) == 'matchs.php' ? 'active' : ''; ?>">ALL MATCHES</a></li>
                <?php if (isLoggedIn()): ?>
                    <li><a href="<?php echo SITE_URL; ?>/panier.php">
                        <i class="fas fa-shopping-cart"></i> Panier
                        <?php if (isset($_SESSION['cart_count']) && $_SESSION['cart_count'] > 0): ?>
                            <span class="badge"><?php echo $_SESSION['cart_count']; ?></span>
                        <?php endif; ?>
                    </a></li>
                    <li><a href="<?php echo SITE_URL; ?>/mes-commandes.php">Mes Commandes</a></li>
                    <?php if (isAdmin()): ?>
                        <li><a href="<?php echo SITE_URL; ?>/admin/index.php">Admin</a></li>
                    <?php endif; ?>
                    <li><a href="<?php echo SITE_URL; ?>/logout.php">Déconnexion</a></li>
                <?php else: ?>
                    <li><a href="<?php echo SITE_URL; ?>/login.php">Connexion</a></li>
                    <li><a href="<?php echo SITE_URL; ?>/register.php" class="btn-primary">Inscription</a></li>
                <?php endif; ?>
            </ul>
            <div class="hamburger">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    </nav>
    <main class="main-content">
