# Mesures Lighthouse

Ces mesures servent à comparer l'avant et l'après de la refonte. Elles sont prises en local, sans latence réseau réelle : les temps sont donc plus optimistes qu'en ligne.

## Conditions

- Lighthouse 12.8.2, Chrome sans interface.
- Profil mobile par défaut : téléphone de milieu de gamme simulé, réseau 4G lent simulé (aller-retour de 150 ms, 1,6 Mbit/s), processeur ralenti 4 fois. Profil desktop en complément.
- Site servi par Apache 2.4.58 (XAMPP) dans `/can-ticketing`, avec la compression et le cache de `.htaccess`. Base MariaDB 10.4, données de démonstration.
- Pages : accueil (`index.php`), liste des matchs (`matchs.php`), détail du match 1 (`match-details.php?id=1`).
- Trois passages par page et par profil ; le tableau garde le passage médian selon le score de performance.
- « Poids » : octets transférés pour la page et ses ressources. « Tiers » : requêtes vers un autre site.

## Avant la refonte

État à la fin du nettoyage (PR #1), mesuré le 13 décembre 2026.

### Mobile

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP | TBT | CLS | Poids | Requêtes | Tiers |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Accueil | 99 | 91 | 96 | 90 | 1,7 s | 1,7 s | 0 ms | 0 | 173,6 Ko | 6 | 2 (166,2 Ko) |
| Matchs | 99 | 97 | 96 | 90 | 1,7 s | 1,7 s | 0 ms | 0 | 174,9 Ko | 6 | 2 (166,2 Ko) |
| Détail du match | 99 | 100 | 96 | 90 | 1,6 s | 1,6 s | 0 ms | 0 | 173,2 Ko | 6 | 2 (166,2 Ko) |

### Desktop

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP |
|---|---|---|---|---|---|---|
| Accueil | 100 | 91 | 96 | 90 | 0,6 s | 0,6 s |
| Matchs | 99 | 97 | 96 | 90 | 0,8 s | 0,8 s |
| Détail du match | 100 | 100 | 96 | 90 | 0,5 s | 0,5 s |

### Ce que Lighthouse relève

- **Font Awesome**, chargé depuis un CDN pour 9 icônes, pèse 166 Ko sur les 174 Ko de la page. Sa feuille de style bloque le rendu pendant environ 1,1 s en mobile simulé.
- **Accessibilité** :
  - sur l'accueil, contraste insuffisant (texte blanc sur le vert `#16C060`, 2,4:1) ;
  - sur la liste des matchs, niveaux de titres sautés.

  Lighthouse ne voit pas les défauts relevés à la main dans l'audit du plan de refonte, par exemple le menu mobile inaccessible au clavier.
- **Bonnes pratiques** : une erreur dans la console, le `favicon.ico` absent (404).
- **SEO** : pas de balise `meta description`.

## Après le lot 1 (fondations et design tokens)

### Mobile

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP | TBT | CLS | Poids | Requêtes | Tiers |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Accueil | 100 | 92 | 96 | 90 | 1,5 s | 1,5 s | 0 ms | 0,015 | 78,3 Ko | 9 | 0 |
| Matchs | 100 | 97 | 96 | 90 | 1,5 s | 1,5 s | 0 ms | 0,001 | 79,7 Ko | 9 | 0 |
| Détail du match | 100 | 100 | 96 | 90 | 1,5 s | 1,5 s | 0 ms | 0 | 77,9 Ko | 9 | 0 |

### Desktop

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP |
|---|---|---|---|---|---|---|
| Accueil | 100 | 92 | 96 | 90 | 0,4 s | 0,4 s |
| Matchs | 100 | 97 | 96 | 90 | 0,4 s | 0,4 s |
| Détail du match | 100 | 100 | 96 | 90 | 0,4 s | 0,4 s |

### Ce qui a changé

- Font Awesome est remplacé par un sprite SVG de 9 icônes : 2,9 Ko, 1,3 Ko transférés. Plus aucune requête vers un autre site.
- Les polices auto-hébergées pèsent 65 Ko sur une page en français : Reem Kufi latin (20 Ko) et IBM Plex Sans latin (45 Ko). Aucune police arabe n'est téléchargée.
- Le poids des pages baisse de 55 % : 174 Ko avant, 78 Ko après.
- Le changement de police au chargement (`font-display: swap`) décale un peu la mise en page de l'accueil (CLS 0,015, le seuil est 0,1).
- Les autres défauts relevés plus haut restent pour les lots suivants :
  - le contraste et l'ordre des titres aux lots 3 et 5 (gabarit, accueil et liste des matchs) ;
  - le `favicon` et la `meta description` à la recette du lot 10.
