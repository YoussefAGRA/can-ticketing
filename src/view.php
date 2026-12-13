<?php
// Fonctions d'affichage communes aux pages et aux gabarits (dossier templates/).

/**
 * Échappe une valeur pour l'insérer dans du HTML, en texte comme en attribut.
 * À utiliser pour toute donnée qui vient de la base, de l'utilisateur ou de l'URL.
 */
function e($value): string {
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Adresse d'une page du site, à partir de sa racine.
 * url('matchs.php', ['type' => 'finale']) donne « /can-ticketing/matchs.php?type=finale »
 * sous Apache et « /matchs.php?type=finale » avec php -S.
 */
function url(string $path = '', array $query = []): string {
    $url = SITE_URL . '/' . ltrim($path, '/');
    if ($query) {
        $url .= '?' . http_build_query($query);
    }
    return $url;
}

/**
 * Adresse d'un fichier statique (CSS, JS, sprite), suivie de sa date de
 * modification : le navigateur garde le fichier en cache tant qu'il ne change pas.
 */
function asset(string $path): string {
    $file = ROOT_PATH . '/' . ltrim($path, '/');
    $version = is_file($file) ? filemtime($file) : false;
    return url($path) . ($version ? '?v=' . $version : '');
}

/**
 * Affiche un gabarit du dossier templates/ avec ses variables :
 * render('partials/header', ['pageTitle' => 'Matchs']) lit templates/partials/header.php,
 * où $pageTitle est disponible. Le gabarit ne voit que les variables passées.
 */
function render(string $template, array $data = []): void {
    $file = ROOT_PATH . '/templates/' . $template . '.php';
    if (!preg_match('~^[a-z0-9_-]+(/[a-z0-9_-]+)*$~', $template) || !is_file($file)) {
        throw new InvalidArgumentException('Gabarit introuvable : ' . $template);
    }

    (static function (string $__file, array $__data): void {
        extract($__data, EXTR_SKIP);
        require $__file;
    })($file, $data);
}

// Composants d'interface : une fonction par fichier dans templates/components/.
foreach (glob(ROOT_PATH . '/templates/components/*.php') ?: [] as $component) {
    require_once $component;
}
