<?php
require_once 'config/config.php';

if (isLoggedIn()) {
    redirect('index.php');
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($email === '' || $password === '') {
        $error = 'Veuillez remplir tous les champs.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Email invalide.';
    } else {
        $pdo = getDBConnection();

        $stmt = $pdo->prepare("
            SELECT id, nom, prenom, password, role
            FROM users
            WHERE email = ?
            LIMIT 1
        ");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user['password'])) {
            $error = 'Email ou mot de passe incorrect.';
        } else {
            session_regenerate_id(true); // nouvel identifiant de session après connexion

            $_SESSION['user_id'] = (int)$user['id'];
            $_SESSION['user_nom'] = $user['nom'];
            $_SESSION['user_prenom'] = $user['prenom'];
            $_SESSION['user_email'] = $email;
            $_SESSION['user_role'] = $user['role'];

            redirect('index.php');
        }
    }
}

$pageTitle = "Connexion";
render('partials/header', ['pageTitle' => $pageTitle]);
?>

<div class="container">
    <div class="auth-container">
        <div class="auth-card">
            <h1>Connexion</h1>

            <?php if ($error): ?>
                <div class="alert alert-error"><?php echo $error; ?></div>
            <?php endif; ?>

            <form method="POST" action="">
                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required autocomplete="email" value="<?php echo htmlspecialchars($_POST['email'] ?? ''); ?>">
                </div>

                <div class="form-group">
                    <label for="password">Mot de passe</label>
                    <input type="password" id="password" name="password" required autocomplete="current-password">
                </div>

                <button type="submit" class="btn btn-primary btn-block">Se connecter</button>
            </form>

            <p class="auth-link">Pas encore de compte ? <a href="register.php">Inscrivez-vous</a></p>
        </div>
    </div>
</div>

<?php render('partials/footer'); ?>
