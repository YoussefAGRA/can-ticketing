<?php
require_once 'config/config.php';
$pageTitle = "Contact";
include 'includes/header.php';
?>

<div class="container">
    <h1 class="page-title">Contactez-nous</h1>
    
    <div class="contact-container">
        <div class="contact-info">
            <h2>À propos du projet</h2>
            <div class="contact-item">
                <i class="fas fa-graduation-cap"></i>
                <div>
                    <h3>Projet académique</h3>
                    <p>Ce site est un projet d'étude, non affilié à la CAF. Aucun billet réel n'y est vendu.</p>
                </div>
            </div>
            <div class="contact-item">
                <i class="fas fa-code"></i>
                <div>
                    <h3>Code source</h3>
                    <p>Pour une question ou un bug, ouvrez une issue sur <a href="https://github.com/YoussefAGRA/can-ticketing">GitHub</a>.</p>
                </div>
            </div>
            <div class="contact-item">
                <i class="fas fa-info-circle"></i>
                <div>
                    <h3>Formulaire</h3>
                    <p>Le formulaire est une démonstration : aucun message n'est envoyé.</p>
                </div>
            </div>
        </div>
        
        <div class="contact-form-container">
            <h2>Envoyez-nous un message</h2>
            <form method="POST" action="" class="contact-form">
                <div class="form-group">
                    <label for="name">Nom complet *</label>
                    <input type="text" id="name" name="name" required>
                </div>
                
                <div class="form-group">
                    <label for="email">Email *</label>
                    <input type="email" id="email" name="email" required>
                </div>
                
                <div class="form-group">
                    <label for="subject">Sujet *</label>
                    <input type="text" id="subject" name="subject" required>
                </div>
                
                <div class="form-group">
                    <label for="message">Message *</label>
                    <textarea id="message" name="message" rows="6" required></textarea>
                </div>
                
                <button type="submit" class="btn btn-primary btn-block">Envoyer</button>
            </form>
        </div>
    </div>
</div>

<style>
.contact-container {
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    gap: 3rem;
    margin: 2rem 0;
}

.contact-info {
    background: var(--white);
    padding: 2rem;
    border-radius: 12px;
    box-shadow: var(--shadow);
}

.contact-info h2 {
    margin-bottom: 2rem;
    color: var(--primary-color);
}

.contact-item {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    align-items: start;
}

.contact-item i {
    font-size: 1.5rem;
    color: var(--primary-color);
    margin-top: 0.25rem;
}

.contact-item h3 {
    margin-bottom: 0.5rem;
    color: var(--text-color);
}

.contact-item p {
    color: var(--text-light);
    margin: 0.25rem 0;
}

.contact-form-container {
    background: var(--white);
    padding: 2rem;
    border-radius: 12px;
    box-shadow: var(--shadow);
}

.contact-form-container h2 {
    margin-bottom: 2rem;
    color: var(--primary-color);
}

@media (max-width: 768px) {
    .contact-container {
        grid-template-columns: 1fr;
    }
}
</style>

<?php include 'includes/footer.php'; ?>
