<?php
/**
 * Icône du sprite assets/icons/sprite.svg, à la taille et à la couleur du texte.
 * Elle est décorative : le texte à côté porte le sens, les lecteurs d'écran l'ignorent.
 *
 * icon('calendar')
 */
function icon(string $name): string {
    return '<svg class="icon" aria-hidden="true" width="1em" height="1em">'
        . '<use href="' . e(asset('assets/icons/sprite.svg') . '#' . $name) . '"></use>'
        . '</svg>';
}
