<?php
// Session : sert de panier (les places bloquées sont liées à la session) et de connexion.

declare(strict_types=1);

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('estadioso');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    session_start();
}

function current_user_id(): ?int
{
    return isset($_SESSION['utilisateur_id']) ? (int) $_SESSION['utilisateur_id'] : null;
}

function require_user(): int
{
    $id = current_user_id();
    if ($id === null) {
        error_response(401, 'Connectez-vous pour continuer.');
    }
    return $id;
}

// Change l'identifiant de session à la connexion (contre la fixation de session)
// en gardant les places déjà bloquées dans le panier.
function renew_session_keep_cart(): void
{
    $old = session_id();
    session_regenerate_id(true);
    query(
        "UPDATE reservations SET session_id = ? WHERE session_id = ? AND statut = 'bloque'",
        [session_id(), $old]
    );
}
