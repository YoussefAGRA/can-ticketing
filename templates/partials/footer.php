    </main>
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <h3><?php echo e(SITE_NAME); ?></h3>
                    <p>Billetterie de démonstration pour la Coupe d'Afrique des Nations 2025.</p>
                </div>
                <div class="footer-section">
                    <h4>Liens rapides</h4>
                    <ul>
                        <li><a href="<?php echo e(url('index.php')); ?>">Accueil</a></li>
                        <li><a href="<?php echo e(url('matchs.php')); ?>">Matchs</a></li>
                        <li><a href="<?php echo e(url('contact.php')); ?>">Contact</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>À propos</h4>
                    <p>Projet académique, non affilié à la CAF.</p>
                    <p>Le paiement est simulé : aucun billet réel n'est vendu.</p>
                    <ul>
                        <li><a href="https://github.com/YoussefAGRA/can-ticketing">Code source sur GitHub</a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; <?php echo date('Y'); ?> <?php echo e(SITE_NAME); ?></p>
            </div>
        </div>
    </footer>
    <script src="<?php echo e(asset('assets/js/main.js')); ?>"></script>
</body>
</html>
