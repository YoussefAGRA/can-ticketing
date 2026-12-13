<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo isset($pageTitle) ? e($pageTitle) . ' - ' : ''; ?><?php echo e(SITE_NAME); ?></title>
    <link rel="preload" href="<?php echo e(url('assets/fonts/reem-kufi-latin-wght.woff2')); ?>" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="<?php echo e(asset('assets/css/tokens.css')); ?>">
    <link rel="stylesheet" href="<?php echo e(asset('assets/css/base.css')); ?>">
    <link rel="stylesheet" href="<?php echo e(asset('assets/css/style.css')); ?>">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <nav class="navbar">
        <div class="container">
            <div class="nav-brand">
                <a href="<?php echo e(url('index.php')); ?>">
                    <strong>CAN 2025</strong> Maroc<br>
                    <small style="font-size: 0.7rem; display: block; margin-top: 0.2rem;">Billetterie</small>
                </a>
            </div>
            <ul class="nav-menu">
                <li><a href="<?php echo e(url('index.php')); ?>" class="<?php echo basename($_SERVER['PHP_SELF']) == 'index.php' ? 'active' : ''; ?>">HOME</a></li>
                <li><a href="<?php echo e(url('matchs.php')); ?>" class="<?php echo basename($_SERVER['PHP_SELF']) == 'matchs.php' ? 'active' : ''; ?>">ALL MATCHES</a></li>
                <?php if (isLoggedIn()): ?>
                    <li><a href="<?php echo e(url('panier.php')); ?>">
                        <i class="fas fa-shopping-cart"></i> Panier
                        <?php if (isset($_SESSION['cart_count']) && $_SESSION['cart_count'] > 0): ?>
                            <span class="badge"><?php echo (int) $_SESSION['cart_count']; ?></span>
                        <?php endif; ?>
                    </a></li>
                    <li><a href="<?php echo e(url('mes-commandes.php')); ?>">Mes Commandes</a></li>
                    <?php if (isAdmin()): ?>
                        <li><a href="<?php echo e(url('admin/index.php')); ?>">Admin</a></li>
                    <?php endif; ?>
                    <li><a href="<?php echo e(url('logout.php')); ?>">Déconnexion</a></li>
                <?php else: ?>
                    <li><a href="<?php echo e(url('login.php')); ?>">Connexion</a></li>
                    <li><a href="<?php echo e(url('register.php')); ?>" class="btn-primary">Inscription</a></li>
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
