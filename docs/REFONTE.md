# Plan de refonte du front : billetterie CAN 2025

Ce document prépare la refonte complète de l'interface. Il ne contient pas de code. Il s'appuie sur l'état du dépôt après le nettoyage (branche `chore/nettoyage`).

## Sommaire

0. [Cadrage](#0-cadrage)
1. [Audit page par page](#1-audit-page-par-page)
2. [Choix de la stack](#2-choix-de-la-stack)
3. [Parcours cibles](#3-parcours-cibles)
4. [Direction visuelle et design tokens](#4-direction-visuelle-et-design-tokens)
5. [Composants](#5-composants)
6. [Wireframes, mobile d'abord](#6-wireframes-mobile-dabord)
7. [Accessibilité et performance](#7-accessibilité-et-performance)
8. [Roadmap en lots](#8-roadmap-en-lots)
9. [Hors périmètre, à traiter plus tard](#9-hors-périmètre-à-traiter-plus-tard)
10. [Décisions](#10-décisions)

---

## 0. Cadrage

| Question | Réponse | Conséquence pour le plan |
|---|---|---|
| Stack cible | Option A, PHP natif (décision D0) | Comparaison en [section 2](#2-choix-de-la-stack). |
| Langues | Français, anglais, arabe (RTL) | Textes externalisés dès le premier lot, propriétés CSS logiques, polices latines et arabes, dates et prix localisés. |
| Délai | 1 mois | Environ 21 jours de travail effectif, découpés en 10 lots ; une ligne « produit minimum » est tracée après le lot 7. |
| Usage | Portfolio, en ligne, hébergement gratuit | Un seul hébergeur PHP + MariaDB gratuit ; la qualité mesurable (accessibilité, performance, RTL) devient l'argument du portfolio. |

Ce qui ne change pas : le schéma de la base, les règles métier, les URL des pages et le nom des champs de formulaire. Les quelques retouches côté serveur nécessaires à l'interface sont signalées lot par lot ; elles ont été validées ([section 10](#10-décisions)).

**Sujet, public et tâche principale.** C'est une billetterie pour un tournoi de football au Maroc. Le public : des supporters marocains, africains ou de passage, surtout sur téléphone, en français, en anglais ou en arabe. Leur tâche : trouver un match et acheter des places en moins de deux minutes, puis retrouver leurs billets.

---

## 1. Audit page par page

Gravité : **bloquant** (empêche une tâche ou exclut des utilisateurs), **gênant** (ralentit ou induit en erreur), **mineur**. Les liens pointent vers le code de la branche `chore/nettoyage`.

### 1.1 Transversal : gabarit, en-tête, pied de page, CSS, JS

| # | Constat | Référence | Gravité |
|---|---|---|---|
| T1 | Le menu mélange anglais et français : « HOME », « ALL MATCHES », puis « Panier », « Mes Commandes », « Déconnexion ». | [header.php:20](../includes/header.php#L20), [header.php:21](../includes/header.php#L21), [header.php:29](../includes/header.php#L29) | gênant |
| T2 | Le menu mobile est une `<div>` de trois `<span>` : ce n'est pas un bouton, il n'a ni nom accessible, ni `aria-expanded`, ni `aria-controls`, et il est inaccessible au clavier. Les outils d'accessibilité ne le voient pas (vérifié dans le navigateur : il est absent de l'arbre d'accessibilité). | [header.php:39](../includes/header.php#L39), [main.js:8](../assets/js/main.js#L8) | bloquant au clavier |
| T3 | Les drapeaux sont des emoji (indicateurs régionaux). Chrome et Edge sous Windows n'ont pas de glyphes de drapeau : ils affichent les lettres « MA », « KM » (constaté sur le détail du match 1). | [index.php:70](../index.php#L70), [match-details.php:55](../match-details.php#L55), données dans `equipes.drapeau` | gênant |
| T4 | Styles inline dans les pages (héros de l'accueil, en-tête du détail de match, sous-titre de la marque) et blocs `<style>` dans `contact.php` et `admin/index.php`. Ils échappent aux tokens et ne s'adaptent pas au RTL. | [index.php:27](../index.php#L27), [match-details.php:53](../match-details.php#L53), [header.php:16](../includes/header.php#L16), [contact.php:65](../contact.php#L65), [admin/index.php:94](../admin/index.php#L94) | gênant |
| T5 | Font Awesome complet chargé depuis un CDN pour neuf icônes : 102 Ko de CSS (21,6 Ko compressés) et 150 Ko de police, qui bloquent le rendu. Sans SRI, et une requête vers un tiers sur chaque page. | [header.php:8](../includes/header.php#L8) | gênant (performance) |
| T6 | Contrastes insuffisants : texte blanc sur la bande verte d'information et sur le bouton principal au survol (2,40:1, il faut 4,5:1) ; bordure des champs à 1,35:1 (il faut 3:1). | [style.css:289](../assets/css/style.css#L289), [style.css:201](../assets/css/style.css#L201), [style.css:604](../assets/css/style.css#L604) | bloquant (malvoyants) |
| T7 | Le focus des champs se limite à un changement de couleur de bordure (`outline: none`). Les liens et boutons gardent le contour par défaut du navigateur, peu visible sur le rouge. | [style.css:613](../assets/css/style.css#L613) | gênant |
| T8 | Tous les messages, y compris les erreurs, disparaissent au bout de 5 secondes et ne sont pas annoncés (`role="alert"` ou `aria-live` absents). Un lecteur d'écran ou un lecteur lent les manque. | [main.js:12](../assets/js/main.js#L12), [login.php:56](../login.php#L56) | bloquant (erreurs) |
| T9 | Les majuscules forcées sont partout (menu, titres, boutons, badges : 9 règles `text-transform: uppercase`). La lecture est plus lente, et l'arabe n'a pas de casse. | [style.css:122](../assets/css/style.css#L122) et suivantes | gênant |
| T10 | La mise en page n'est pas prête pour le RTL : propriétés physiques (`border-left`, `padding-left`, `text-align: left`), texte vertical `writing-mode: vertical-rl` dans le héros, `<html lang="fr">` fixe. | [style.css:345](../assets/css/style.css#L345), [style.css:277](../assets/css/style.css#L277), [header.php:2](../includes/header.php#L2) | bloquant pour l'arabe |
| T11 | Dates en anglais (« Sunday 21 December 2025 à 20:00 ») et prix au format anglais (« 1,500.00 MAD » au lieu de « 1 500,00 MAD »). | [match-details.php:67](../match-details.php#L67), [commande-details.php:56](../commande-details.php#L56), [index.php:83](../index.php#L83) | gênant |
| T12 | Les phases s'affichent avec `ucfirst()` : « Huitieme », « Quart », « Demi » au lieu de « Huitième de finale », etc. Le groupe (A à F) n'est jamais affiché. | [index.php:65](../index.php#L65), [matchs.php:76](../matchs.php#L76) | mineur |
| T13 | Le lien actif est calculé sur le nom du fichier : `admin/index.php` allume « HOME ». Il n'y a pas d'`aria-current="page"`. | [header.php:20](../includes/header.php#L20) | mineur |
| T14 | Pas de lien d'évitement vers le contenu ; la pastille du panier n'a pas d'intitulé (« Panier 3 » est lu sans contexte). | [header.php:26](../includes/header.php#L26) | gênant |
| T15 | Rayures décoratives fixes sur les deux bords de l'écran (`body::before/::after`) : bruit visuel sans information. | [style.css:37](../assets/css/style.css#L37) | mineur |
| T16 | Les libellés de statut (« En attente », « Payée », « Annulée ») sont dupliqués dans trois fichiers. | [mes-commandes.php:59](../mes-commandes.php#L59), [commande-details.php:60](../commande-details.php#L60), [admin/index.php:77](../admin/index.php#L77) | mineur |

### 1.2 Accueil (`index.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| A1 | « À partir de 500.00 MAD » affiche le prix de base, celui de la catégorie Standard. La catégorie Économique coûte 30 % de moins : le prix « à partir de » est faux. | [index.php:83](../index.php#L83) | gênant (prix trompeur) |
| A2 | Le héros occupe tout le premier écran sans montrer un seul match ; le bouton « Voir tous les matchs » apparaît deux fois. | [index.php:25](../index.php#L25), [index.php:91](../index.php#L91) | gênant |
| A3 | Seul le bouton « Voir détails » est cliquable, pas la carte entière. Le surnom de l'équipe (« Lions de l'Atlas ») est le titre, et le pays passe en petit dessous, alors que c'est le pays qu'on cherche. | [index.php:85](../index.php#L85), [index.php:71](../index.php#L71) | gênant |
| A4 | La bande « Fin des ventes 24h avant le coup d'envoi » annonce une règle que le serveur n'applique pas. Faute d'orthographe : « Billeterie ». | [index.php:51](../index.php#L51) | mineur |
| A5 | Les cartes se soulèvent au survol (`translateY(-5px)`), sans respect de `prefers-reduced-motion`. | [style.css:366](../assets/css/style.css#L366) | mineur |

### 1.3 Liste des matchs (`matchs.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| L1 | La recherche porte sur le surnom et la ville, pas sur le pays : « Maroc » ne renvoie rien. | [matchs.php:32](../matchs.php#L32) | bloquant (recherche) |
| L2 | Le champ de recherche n'a pas d'étiquette, seulement un placeholder (« Rechercher... »). | [matchs.php:63](../matchs.php#L63) | gênant |
| L3 | Les filtres ne s'appliquent qu'après un clic sur « Filtrer » ; aucun filtre par groupe, ville ou date. | [matchs.php:65](../matchs.php#L65) | gênant |
| L4 | Les 51 matchs forment une seule grille de cartes identiques, sans regroupement par jour ni par phase. Il faut faire défiler 51 cartes pour atteindre la finale. | [matchs.php:69](../matchs.php#L69) | gênant |
| L5 | L'état vide (« Aucun match trouvé. ») ne propose pas d'effacer les filtres. | [matchs.php:71](../matchs.php#L71) | mineur |

### 1.4 Détail d'un match (`match-details.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| D1 | Les catégories épuisées sont masquées (`quantite_disponible > 0`). Le visiteur ne sait pas qu'il existe des places VIP pour le match d'ouverture, ni qu'elles sont complètes. | [match-details.php:37](../match-details.php#L37) | gênant |
| D2 | Chaque catégorie a son propre formulaire. L'étiquette « Quantité » n'est pas reliée au champ (`<label>` sans `for`). Le champ accepte jusqu'au stock entier (5 000) sans plafond par commande. | [match-details.php:100](../match-details.php#L100), [match-details.php:101](../match-details.php#L101) | gênant |
| D3 | Un visiteur non connecté clique « Connectez-vous pour acheter » ; après connexion, il revient sur l'accueil, pas sur le match. | [match-details.php:106](../match-details.php#L106), [login.php:41](../login.php#L41) | bloquant (parcours) |
| D4 | Les drapeaux sont des emoji en 4rem, qui deviennent des lettres sous Windows (T3), et la date est en anglais (T11). | [match-details.php:55](../match-details.php#L55), [match-details.php:67](../match-details.php#L67) | gênant |
| D5 | « Retour aux matchs » perd les filtres et la recherche. | [match-details.php:48](../match-details.php#L48) | mineur |

### 1.5 Panier (`panier.php`, `add-to-cart.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| P1 | Chaque ajout renvoie de force vers le panier. Pour prendre deux catégories, il faut revenir au match à chaque fois. | [add-to-cart.php:44](../add-to-cart.php#L44) | gênant |
| P2 | Impossible de modifier une quantité, seulement de supprimer la ligne. La suppression passe par un lien GET (`?remove=1`), sans confirmation ni annulation. | [panier.php:89](../panier.php#L89), [panier.php:46](../panier.php#L46) | gênant |
| P3 | Il faut être connecté pour avoir un panier : le visiteur est renvoyé vers la connexion avant même de choisir. | [panier.php:5](../panier.php#L5) | gênant |
| P4 | Les lignes n'ont ni drapeau ni lien vers le match, et « VS » est en majuscules. Le message de succès disparaît après 5 s (T8). | [panier.php:80](../panier.php#L80), [panier.php:64](../panier.php#L64) | mineur |

### 1.6 Commande (`checkout.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| C1 | Il n'y a pas d'étapes visibles : on ne sait pas combien il en reste ni où l'on en est. | [checkout.php:87](../checkout.php#L87) | gênant |
| C2 | Le « mode de paiement » (carte, virement, espèces) est ignoré par le serveur ; la commande passe directement « payée ». Le choix est donc trompeur. | [checkout.php:115](../checkout.php#L115), [checkout.php:51](../checkout.php#L51) | gênant |
| C3 | Les étiquettes ne sont pas reliées à leurs champs, et « Total à payer » est un `<label>` sans champ. | [checkout.php:109](../checkout.php#L109), [checkout.php:114](../checkout.php#L114) | gênant |
| C4 | Le bouton « Confirmer et payer » n'est pas désactivé après le clic : un double clic peut créer deux commandes. | [checkout.php:127](../checkout.php#L127) | gênant |
| C5 | Après paiement, on arrive sur la liste des commandes avec un message qui s'efface, pas sur une page de confirmation. | [checkout.php:74](../checkout.php#L74) | gênant |

### 1.7 Mes commandes et détail (`mes-commandes.php`, `commande-details.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| M1 | Une commande se résume à « Commande #12 », une date et un total, sans le nom des matchs : impossible de savoir laquelle contient quoi. | [mes-commandes.php:51](../mes-commandes.php#L51) | gênant |
| M2 | « 3 ticket(s) » : pluriel bricolé et anglicisme. | [mes-commandes.php:69](../mes-commandes.php#L69) | mineur |
| M3 | Le détail liste des paragraphes « Catégorie / Date / Stade / Quantité / Prix unitaire / Sous-total » sans rien qui ressemble à un billet, et sans version imprimable. Dates en anglais. | [commande-details.php:73](../commande-details.php#L73), [commande-details.php:56](../commande-details.php#L56) | gênant |

### 1.8 Connexion et inscription (`login.php`, `register.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| I1 | Après connexion, retour systématique à l'accueil (voir D3). | [login.php:41](../login.php#L41) | bloquant (parcours) |
| I2 | Après inscription, il faut aller se connecter avec les mêmes identifiants. | [register.php:39](../register.php#L39) | gênant |
| I3 | Les erreurs sont globales (« Tous les champs obligatoires doivent être remplis. ») au lieu d'être rattachées au champ fautif, et elles s'effacent (T8). | [register.php:20](../register.php#L20), [register.php:57](../register.php#L57) | gênant |
| I4 | Le formulaire d'inscription n'a pas d'attributs `autocomplete` (nom, prénom, e-mail, téléphone, nouveau mot de passe). L'astérisque des champs obligatoires n'est pas expliqué. | [register.php:67](../register.php#L67) | mineur |

### 1.9 Contact (`contact.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| K1 | Le formulaire se renvoie à lui-même et ne fait rien ; la page l'indique depuis le nettoyage, mais un formulaire factice reste une impasse. | [contact.php:38](../contact.php#L38) | gênant |

### 1.10 Administration (`admin/index.php`)

| # | Constat | Référence | Gravité |
|---|---|---|---|
| X1 | Les dix dernières commandes sont listées sans filtre ni pagination, et sans état vide (le tableau reste avec ses seuls en-têtes). | [admin/index.php:24](../admin/index.php#L24), [admin/index.php:57](../admin/index.php#L57) | gênant |
| X2 | Le tableau n'a ni `<caption>` ni `scope` sur les en-têtes. | [admin/index.php:60](../admin/index.php#L60) | mineur |
| X3 | Aucun accès au détail d'une commande (lien retiré au nettoyage, car il menait à une 404). | — | gênant |
| X4 | L'administration utilise le gabarit public, et les revenus sont au format anglais. | [admin/index.php:50](../admin/index.php#L50) | mineur |

---

## 2. Choix de la stack

### 2.1 Comparaison

Estimations en jours de travail effectif (environ 6 h), pour le périmètre complet du plan, en trois langues.

| Critère | A. PHP natif, templates refaits + design system CSS | B1. PHP en API JSON + React (Vite) | B2. PHP en API JSON + Next.js |
|---|---|---|---|
| Effort | **≈ 21 j** | ≈ 30 j : API ≈ 7 j, front ≈ 19 j, auth et déploiement ≈ 4 j | ≈ 34 j : comme B1, plus le rendu serveur et le routage i18n |
| Retouches côté serveur | Quelques requêtes et redirections (listées par lot) | Une API complète : une dizaine de routes JSON, sessions ou jetons, CORS. C'est une refonte du back. | Idem B1 |
| Parcours pendant les travaux | Toujours fonctionnels : chaque lot remplace une page | Rien ne marche tant que le front et l'API ne sont pas finis (bascule d'un coup) | Idem B1 |
| Hébergement gratuit | Un seul compte PHP + MariaDB (voir 2.3) | Deux : front sur Vercel ou Netlify, API PHP ailleurs ; cookies entre deux domaines ou proxy | Vercel pour Next.js et l'API PHP ailleurs, même difficulté |
| i18n et RTL | Fichiers de langue PHP et `intl` ; le CSS logique fait le RTL | react-i18next ou équivalent ; le CSS logique fait le RTL | next-intl et routage par langue ; le CSS logique fait le RTL |
| Ce qu'on apprend | Architecture CSS (couches, tokens, propriétés logiques), accessibilité, i18n, amélioration progressive : des bases qui servent partout | React, état client, conception d'API, CORS et authentification | Idem B1, plus le rendu serveur et les conventions Next.js |
| Valeur portfolio | Bonne si on la montre : scores Lighthouse, page de référence des composants, démo en arabe. Moins « tendance » sur un CV front. | La plus attendue pour un poste front React | Forte, mais l'histoire se coupe en deux (front moderne, back PHP minimal) |
| Risque sur un mois | Faible | Élevé : trois langues + RTL + API + deux déploiements | Très élevé |

### 2.2 Recommandation : option A

Je recommande l'option A, pour quatre raisons.

1. **Elle tient dans le mois.** Avec trois langues et le RTL, B1 demande environ 30 jours, B2 environ 34. Le RTL et l'i18n coûtent autant dans les trois options ; l'écart vient de l'API à construire.
2. **Elle respecte le cadrage.** Le schéma, les règles métier et le back restent en place. B transforme le back en API, ce qui est précisément la refonte du back exclue de ce chantier.
3. **Les parcours ne cassent jamais.** Chaque lot remplace une page en gardant ses URL et ses formulaires ; on peut s'arrêter à n'importe quel lot avec un site en ligne et cohérent.
4. **L'argument portfolio est plus rare.** Des projets React, les recruteurs en voient beaucoup. Une billetterie trilingue avec un vrai RTL, un design system documenté, 100 en accessibilité sur Lighthouse et moins de 50 Ko de CSS et de JS, ça se remarque, surtout si le README montre les captures en arabe et les scores.

**Quand préférer B1 :** si tu vises spécifiquement des postes front React et que tu acceptes six à huit semaines, ou de livrer d'abord en français seul. Dans ce cas, fais A d'abord. Les design tokens, les maquettes, les textes traduits et les icônes se réutilisent tels quels, et l'API pourra reprendre les requêtes qu'on aura isolées des templates (lot 1).

### 2.3 Architecture proposée (option A)

```
templates/
  layout.php            gabarit : <html lang dir>, en-tête, pied, messages
  partials/             en-tête, navigation, pied de page, sélecteur de langue
  components/           une fonction PHP par composant : button(), field(), match_card()…
lang/
  fr.php  en.php  ar.php   textes de l'interface, et libellés des données par identifiant
src/
  i18n.php              t(), langue courante, formats de date et de prix (intl)
  view.php              e() pour échapper, render(), url(), flag()
assets/
  css/                  tokens.css, base.css, layout.css, components/*.css, utilities.css (@layer)
  js/                   modules courts, chargés en defer : menu, stepper de quantité, toasts, panier
  icons/sprite.svg      une dizaine d'icônes SVG
  flags/*.svg           24 drapeaux SVG (4:3)
  fonts/                polices auto-hébergées, sous-ensembles latin et arabe en woff2
*.php                   les pages actuelles, qui préparent les données puis appellent render()
```

- **Pas d'outil de build obligatoire.** Les couches CSS (`@layer`), l'imbrication CSS et les modules JS natifs suffisent. Un script PHP de 20 lignes peut concaténer et minifier les CSS avant la mise en ligne.
- **Amélioration progressive.** Tout fonctionne sans JavaScript : formulaires classiques et redirections. Le JS ajoute l'ajout au panier sans rechargement, le stepper de quantité et les toasts.
- **Langue.** Elle est choisie avec `?lang=fr|en|ar`, mémorisée dans un cookie et appliquée à `<html lang dir>`. La détection initiale utilise `Accept-Language`.
- **Données en trois langues sans toucher au schéma.**
  - Le code ISO du pays se déduit de l'emoji stocké dans `equipes.drapeau` (les deux caractères régionaux 🇲🇦 donnent `MA`).
  - Ce code sert à la fois pour le drapeau SVG (`flags/ma.svg`) et pour le nom du pays traduit par `intl` (`Locale::getDisplayRegion`).
  - Phases, catégories, villes et surnoms viennent des fichiers de langue, indexés par identifiant.
- **Formats.**
  - Dates : `IntlDateFormatter`, en `fr-MA`, `en-GB` et `ar-MA`. `ar-MA` garde les chiffres 0-9, d'usage au Maroc.
  - Prix : `NumberFormatter`, par exemple « 1 500,00 MAD » en français.
  - Il faut l'extension `intl` : présente chez l'hébergeur, mais à activer dans le `php.ini` de XAMPP (`extension=intl`).

### 2.4 Hébergement gratuit

| Hébergeur | Ce qui est inclus (à revérifier au moment du déploiement) | Limites | Avis |
|---|---|---|---|
| **alwaysdata**, offre gratuite | PHP 8, MariaDB et phpMyAdmin sur le même compte, 1 Go de disque depuis juin 2025, sans carte bancaire, sans limite de durée | Usage personnel ; adresse en `*.alwaysdata.net`, sans domaine personnalisé ; ressources modestes (environ 256 Mo de RAM selon une source tierce) | **Recommandé** : hébergeur français, PHP et MariaDB sur le même compte, environnement proche de XAMPP |
| InfinityFree | PHP 8, MySQL, environ 5 Go de disque, SSL | Pas de SSH, quotas de processus et de requêtes stricts, panneau chargé | Solution de repli |

Le seul point à préparer : `SITE_URL` et `DB_*` passent par des variables d'environnement, ou par `SetEnv` dans `.htaccess` si l'hébergeur l'autorise ; le nettoyage a déjà rendu le code prêt pour ça.

---

## 3. Parcours cibles

### 3.1 Acheter un billet en un minimum d'étapes

**Aujourd'hui, client connecté** : accueil → « Voir détails » → quantité → « Ajouter au panier » → panier (imposé) → « Passer la commande » → choix factice du paiement → « Confirmer et payer » → liste des commandes. Cela fait **4 clics et 5 pages**.

**Aujourd'hui, visiteur non connecté** : il faut ajouter la connexion, le retour forcé à l'accueil et la recherche du match une seconde fois, soit **7 clics et 2 saisies**. S'il n'a pas de compte, il doit en plus s'inscrire puis se connecter.

**Demain** :

```
Accueil ou Matchs ──► Détail du match ──► Commande ──────────► Confirmation
  carte cliquable       choisir la          (connexion en ligne    e-billet
                        catégorie, la       si besoin, puis
                        quantité, puis      retour ici)
                        « Acheter »         « Payer 1 500,00 MAD »
```

- **Client connecté : 4 clics** (la carte, la catégorie, « Acheter », « Payer ») et **4 pages**. La confirmation montre enfin les billets.
- **Visiteur : 5 actions.** La connexion ou l'inscription se fait à l'étape Commande, qui revient ensuite à la même étape. On ne repasse jamais par l'accueil.
- **Le panier reste disponible sans être imposé.** « Ajouter au panier » laisse sur la page, affiche un toast « Ajouté au panier » et met à jour la pastille. C'est utile pour réunir plusieurs matchs ou plusieurs catégories.
- **Le stepper de commande** a trois étapes, Panier → Paiement → Confirmation, plus une étape Connexion insérée seulement pour un visiteur.

Retouches serveur nécessaires (décisions D2 et D3) : un paramètre de retour après connexion (chemin relatif validé), un panier ouvert aux visiteurs (en session, la connexion n'étant exigée qu'à la commande), et une redirection vers la confirmation après paiement.

### 3.2 Gérer son panier

- Une ligne par match et catégorie, avec les drapeaux, la date localisée, le stade et un lien vers le match.
- Un stepper de quantité −/+ (1 à 10 par ligne), mis à jour sans rechargement si le JS est actif. Sans JS, un bouton « Mettre à jour » envoie le formulaire.
- « Retirer » envoie un formulaire POST et non plus un lien GET. Le toast « Billet retiré » propose « Annuler » pendant 10 s.
- Récapitulatif fixe (colonne sur grand écran, barre en bas sur mobile) avec le total et « Commander ».
- État vide : « Votre panier est vide » et un bouton vers les prochains matchs.

La modification des quantités et la suppression en POST demandent deux petites routes serveur (décision D3).

### 3.3 Suivre ses commandes

- **Liste** : chaque commande indique les matchs qu'elle contient (« Maroc – Comores, Sénégal – Maroc »), le nombre de billets, le total et le statut, avec un libellé et une icône en plus de la couleur.
- **Détail** : un e-billet par ligne, avec le match, les drapeaux, la date, le stade, la catégorie et la quantité. Une zone code-barres est marquée « exemple » (il n'y a pas de billet réel). Une feuille de style d'impression fournit une page par billet.
- Après paiement, la page de confirmation reprend ce détail avec un bandeau « Commande confirmée ».

### 3.4 Administration

- **Tableau de bord** : quatre indicateurs (utilisateurs, matchs, commandes, revenus), localisés, et les dernières commandes dans un tableau accessible, avec `caption` et `scope`, des montants alignés en fin de ligne, un état vide et une pagination simple.
- **Gabarit** : il signale clairement qu'on est dans l'administration (bandeau « Administration » et lien de retour au site).
- **Détail d'une commande côté admin** : c'est un écran neuf qui exige une règle d'accès côté serveur (décision D4). Il est prévu en lecture seule, après le lot 7, si le temps le permet ; sinon le tableau reste sans lien, comme après le nettoyage.

---

## 4. Direction visuelle et design tokens

### 4.1 Concept : « Majorelle, soir de match »

On part de deux images. D'abord le bleu Majorelle des jardins de Marrakech, avec ses pots safran. Ensuite le stade le soir, avec son ciel indigo, sa pelouse et ses lignes à la chaux. Les murs blanchis à la chaux, teintés de bleu comme à Chefchaouen, donnent le fond. Le zellige (étoile à huit branches) apparaît en motif, mais à un seul endroit.

**Pas de logo, de mascotte ni de charte officielle de la CAF.** Le rouge et le vert du drapeau ne servent pas de couleurs principales : le site actuel les utilise déjà, et l'identité officielle du tournoi aussi, ce qui entretiendrait la confusion.

**Pistes écartées, et pourquoi** :
- sable et terre cuite : c'est la palette « marocaine » par défaut, et le fond crème avec un accent argile est devenu un poncif des maquettes générées ;
- fond noir et vert fluo : un cliché du « sport », sans lien avec le Maroc ;
- rouge et vert du drapeau : risque de confusion avec une communication officielle.

**L'élément mémorable : le billet.** Une forme de billet à souche, avec deux encoches demi-cercle sur la ligne de perforation et une bande de zellige sur la souche. Elle n'apparaît qu'à trois endroits :
- l'en-tête du détail d'un match ;
- la catégorie sélectionnée dans le sélecteur ;
- l'e-billet, dans la confirmation et dans « Mes commandes ».

Tout le reste reste calme : fonds unis, bordures fines, aucune ombre décorative.

**Le héros de l'accueil, c'est le prochain match.** Le premier écran montre le prochain match sous forme de billet (affiche, date, heure, stade, prix minimum, « Choisir mes places »), puis la liste des rencontres. Pas de grand bandeau sans contenu.

### 4.2 Palette

Six couleurs nommées, puis les nuances d'interface.

| Nom | Hex | Rôle |
|---|---|---|
| Encre de nuit | `#1A1740` | Texte, en-tête, pied de page |
| Chaux | `#F3F6FB` | Fond de page |
| Majorelle | `#5B4BD8` | Actions principales, liens actifs, anneau de focus |
| Majorelle foncé | `#4335B5` | Survol, liens dans le texte |
| Safran | `#F2B233` | Accent rare : pastille du panier, catégorie VIP, focus sur fond sombre |
| Zellige | `#0B6E55` | Disponibilité, succès, catégorie Standard |
| Grenade | `#B3261E` | Erreurs, suppression |
| Blanc | `#FFFFFF` | Surfaces (cartes, billets, champs) |
| Bleu Chefchaouen clair | `#DCE7F7` | Panneaux, catégorie Économique, ligne sélectionnée |
| Encre atténuée | `#4A4870` | Texte secondaire |
| Ambre | `#8A4B00` | Stock faible (« Plus que 12 places ») |
| Bordure de champ | `#7A7FA3` | Contour des champs et des cases (3:1 minimum) |
| Ligne | `#D5D9E8` | Séparateurs décoratifs, qui ne portent pas d'information |

**Contrastes vérifiés** (formule WCAG 2.x, calculés par script) :

| Paire | Avant-plan | Fond | Rapport | Seuil | Résultat |
|---|---|---|---|---|---|
| Encre sur chaux (texte courant) | `#1A1740` | `#F3F6FB` | 15,62:1 | 4,5:1 | AA ✓ |
| Encre sur blanc (cartes) | `#1A1740` | `#FFFFFF` | 16,92:1 | 4,5:1 | AA ✓ |
| Encre atténuée sur chaux | `#4A4870` | `#F3F6FB` | 7,90:1 | 4,5:1 | AA ✓ |
| Encre atténuée sur blanc | `#4A4870` | `#FFFFFF` | 8,56:1 | 4,5:1 | AA ✓ |
| Blanc sur Majorelle (bouton principal) | `#FFFFFF` | `#5B4BD8` | 6,09:1 | 4,5:1 | AA ✓ |
| Blanc sur Majorelle foncé (survol, lien actif) | `#FFFFFF` | `#4335B5` | 8,69:1 | 4,5:1 | AA ✓ |
| Majorelle foncé sur chaux (liens) | `#4335B5` | `#F3F6FB` | 8,02:1 | 4,5:1 | AA ✓ |
| Encre sur safran (badge VIP, pastille panier) | `#1A1740` | `#F2B233` | 9,02:1 | 4,5:1 | AA ✓ |
| Safran sur encre (accents sur l'en-tête sombre) | `#F2B233` | `#1A1740` | 9,02:1 | 4,5:1 | AA ✓ |
| Blanc sur encre (en-tête, pied de page) | `#FFFFFF` | `#1A1740` | 16,92:1 | 4,5:1 | AA ✓ |
| Blanc sur zellige (badge Standard, succès) | `#FFFFFF` | `#0B6E55` | 6,22:1 | 4,5:1 | AA ✓ |
| Zellige sur blanc (« Disponible ») | `#0B6E55` | `#FFFFFF` | 6,22:1 | 4,5:1 | AA ✓ |
| Ambre sur blanc (« Plus que 12 places ») | `#8A4B00` | `#FFFFFF` | 6,80:1 | 4,5:1 | AA ✓ |
| Blanc sur grenade (bouton danger, erreur) | `#FFFFFF` | `#B3261E` | 6,53:1 | 4,5:1 | AA ✓ |
| Grenade sur blanc (message d'erreur de champ) | `#B3261E` | `#FFFFFF` | 6,53:1 | 4,5:1 | AA ✓ |
| Encre sur bleu Chefchaouen clair (panneaux) | `#1A1740` | `#DCE7F7` | 13,55:1 | 4,5:1 | AA ✓ |
| Bordure des champs sur blanc | `#7A7FA3` | `#FFFFFF` | 3,89:1 | 3:1 | AA ✓ |
| Anneau de focus (Majorelle) sur blanc | `#5B4BD8` | `#FFFFFF` | 6,09:1 | 3:1 | AA ✓ |
| Anneau de focus (safran) sur encre | `#F2B233` | `#1A1740` | 9,02:1 | 3:1 | AA ✓ |

Pour comparaison, le site actuel échoue sur trois paires (voir T6) : blanc sur `#16C060` (2,40:1) et bordure `#DDD` sur blanc (1,35:1).

**Règles d'usage :**
- le safran ne porte jamais de texte blanc ;
- la couleur n'est jamais le seul indice : chaque statut ou catégorie a aussi un libellé, et une icône pour les états de stock ;
- la catégorie se reconnaît d'abord à son nom ; la couleur n'est qu'un repère.

### 4.3 Typographie

| Rôle | Police | Pourquoi |
|---|---|---|
| Titres, affiche du match | **Reem Kufi** (latin et arabe, variable 400-700, licence OFL) | Une coufique géométrique, qui fait écho à la calligraphie des zelliges. Les titres arabes deviennent un vrai motif graphique, et le latin reste sobre. |
| Texte, interface, chiffres | **IBM Plex Sans** et **IBM Plex Sans Arabic** (OFL) | Une famille conçue pour les deux écritures, avec des chiffres tabulaires pour les prix, les heures et les tableaux. |

- Deux familles nettement distinctes, et pas une de plus. Elles sont auto-hébergées en woff2 avec un sous-ensemble par écriture (`unicode-range`), si bien qu'une page en français ne charge pas l'arabe.
- **Vérifié au lot 1** :
  - Reem Kufi a tous les accents français ;
  - ses chiffres sont proportionnels, sans option de chiffres tabulaires (`tnum`) : les heures et les montants passent donc en IBM Plex Sans ;
  - son espace est étroite (0,13 em) : les titres reçoivent `word-spacing: 0.1em`.

  La solution de repli reste Alexandria (latin et arabe, OFL, avec `tnum`).
- **Casse** : majuscules en début de phrase uniquement, jamais de capitales forcées (T9) : elles ralentissent la lecture et n'existent pas en arabe.
- **Échelle typographique** (rapport 1,25, base 16 px) :
  - −1 : 12,8 px ;
  - 0 : 16 px ;
  - 1 : 20 px ;
  - 2 : 25 px ;
  - 3 : 31,25 px ;
  - 4 : 39 px, fluide jusqu'à 48 px sur grand écran.
- **Interlignage** : 1,5 pour le texte, 1,15 pour les titres. En arabe, la taille passe à 17 px et l'interligne à 1,7.
- **Lignes** : 70 caractères au plus.
- **Chiffres** : les heures de coup d'envoi s'affichent en grand, en IBM Plex Sans semi-gras, avec des chiffres tabulaires, pour rester alignées d'une ligne à l'autre.

### 4.4 Espacements, rayons, ombres, mouvement

| Famille | Tokens |
|---|---|
| Espacements (base 4 px) | `--space-1` 4 · `--space-2` 8 · `--space-3` 12 · `--space-4` 16 · `--space-5` 24 · `--space-6` 32 · `--space-7` 48 · `--space-8` 64 |
| Rayons (hiérarchie selon la taille) | `--radius-s` 6 px (cases, puces) · `--radius-m` 10 px (boutons, champs) · `--radius-l` 16 px (cartes, billets) · `--radius-full` (pastilles, badges) |
| Ombres (teintées d'encre, rares) | `--shadow-raised` : `0 1px 2px rgb(26 23 64 / .08), 0 6px 16px rgb(26 23 64 / .08)`, pour la barre fixe, le menu et les toasts uniquement. Les cartes n'ont pas d'ombre, juste une bordure `--color-line`. |
| Mouvement | `--duration-fast` 120 ms · `--duration-base` 200 ms · `--ease-out` `cubic-bezier(.2, .8, .2, 1)`. Mis à 0 si `prefers-reduced-motion: reduce`. |
| Couches | `--z-header` 100 · `--z-sticky` 200 · `--z-toast` 300 |
| Points de rupture | 40rem (640 px) et 64rem (1024 px), conçus d'abord pour le mobile |

**Mouvement.** Aucune animation ne se déclenche seule. Les seuls mouvements répondent à une action :
- la pastille du panier pulse une fois à l'ajout ;
- le toast glisse depuis le bas ;
- le menu s'ouvre.

**Alignement.** Le texte s'aligne en début de ligne : à gauche en français et en anglais, à droite en arabe. Seuls les états vides sont centrés. Les montants s'alignent en fin de ligne dans les tableaux.

### 4.5 Organisation des tokens

```
tokens.css
  @layer tokens {
    :root {
      /* primitives */   --majorelle-500: #5B4BD8; --encre-900: #1A1740; …
      /* sémantiques */  --color-bg: var(--chaux); --color-text: var(--encre-900);
                         --color-action: var(--majorelle-500); --color-focus: …;
                         --color-stock-low: #8A4B00; --color-category-vip: var(--safran-400); …
      /* typo, espaces, rayons, ombres, mouvement */
    }
    :root:lang(ar) { --font-body: "IBM Plex Sans Arabic", …; --step-0: 1.0625rem; --leading: 1.7; }
  }
```

Les composants n'emploient que des tokens sémantiques (`--color-action`), jamais de primitives (`--majorelle-500`) ni d'hexadécimaux. Toutes les marges utilisent des propriétés logiques (`margin-inline-start`, `padding-block`, `inset-inline-end`) pour que le RTL fonctionne sans feuille de style dédiée.

---

## 5. Composants

Chaque composant est une fonction PHP (`templates/components/`), avec sa feuille CSS et, au besoin, un module JS. Une page de référence (`/styleguide.php`, réservée au développement ou aux administrateurs) les montre tous, dans les trois langues : c'est aussi une vitrine pour le portfolio.

| Composant | Variantes et états | Accessibilité |
|---|---|---|
| **Bouton** | Principal (Majorelle), secondaire (contour), discret (texte), danger (grenade). Tailles M (44 px) et S (36 px). États survol, actif, focus, désactivé, chargement (indicateur et libellé « Paiement… »). Le libellé dit ce qui se passe (« Payer 1 500,00 MAD », pas « Valider ») et ne finit pas par une flèche. | `<button>` pour les actions et `<a>` pour la navigation. Le focus est un anneau de 2 px décalé de 2 px. Cible d'au moins 24×24 px (WCAG 2.2), 44 px visés. Pendant le chargement : `aria-disabled` et une annonce polie. |
| **Champ** | Texte, e-mail, mot de passe (bouton « Afficher »), téléphone, liste, case à cocher. Aide sous le champ, erreur sous le champ avec icône, mention « facultatif » plutôt qu'astérisque. | `<label for>` toujours visible. Le message d'aide et d'erreur est relié par `aria-describedby`, l'erreur par `aria-invalid="true"`. Un récapitulatif des erreurs en tête de formulaire, avec des liens vers les champs, reçoit le focus après l'envoi. `autocomplete` partout. |
| **Carte match** (ligne de rencontre) | Heure du coup d'envoi en grand, les deux pays avec leur drapeau SVG, la phase et le groupe (« Groupe A »), le stade et la ville, le prix minimum réel (catégorie la moins chère encore disponible). États « Presque complet » et « Complet ». | Toute la carte est cliquable avec un seul lien (le titre « Maroc – Comores », étendu par un pseudo-élément). Le drapeau a `alt=""` puisque le pays est écrit à côté. |
| **Sélecteur de catégorie** | Une option par catégorie (VIP, Premium, Standard, Économique) : nom, description courte, prix et places restantes. Seuils : plus de 100 places, « Disponible » ; de 1 à 100, « Plus que N places » en ambre ; 0, « Complet », grisé et non sélectionnable. L'option sélectionnée prend la forme du billet. Un stepper de quantité (1 à 10, plafonné au stock) suit le choix. | Groupe de boutons radio natifs dans un `<fieldset>` avec `<legend>`, navigable aux flèches. L'option complète est `disabled` mais reste lue (« Complet »). Le stepper a des boutons −/+ avec `aria-label` et un champ numérique étiqueté. |
| **Stepper de commande** | Panier → (Connexion) → Paiement → Confirmation. Étapes faites (coche), courante, à venir. Sur mobile : « Étape 2 sur 3 : Paiement ». | `<ol>` avec `aria-current="step"` sur l'étape courante. Les étapes faites sont des liens et les étapes à venir du texte. C'est une vraie séquence, donc la numérotation est justifiée. |
| **Badge panier** | Pastille safran avec le nombre total de billets ; elle disparaît à 0 et pulse une fois à l'ajout (sauf avec mouvement réduit). | L'intitulé du lien est « Panier, 3 billets » (texte masqué visuellement). La mise à jour est annoncée par la région live du toast, pas par la pastille. |
| **Toast** | Succès (« Ajouté au panier », avec le lien « Voir le panier »), information, erreur. Il apparaît en bas, au-dessus de la barre fixe sur mobile. | Les succès et informations passent par `role="status"` (annonce polie) et disparaissent après 6 s, avec une pause au survol ou au focus. Les erreurs passent par `role="alert"` et restent jusqu'à leur fermeture : on corrige T8. |
| **État vide** | Panier vide, aucune commande, aucun match pour ces filtres, aucune commande côté admin. Une phrase qui dit quoi faire, et une action. | Un titre de niveau cohérent ; l'action est un vrai lien ou bouton. |
| **État de chargement** | Bouton en chargement (envoi de formulaire, ajout au panier), squelette de la liste quand on filtre sans recharger. | `aria-busy` sur la zone et annonce de la fin du chargement. Pas d'indicateur qui tourne avec le mouvement réduit. |
| **État d'erreur** | Erreur de champ, erreur de formulaire, page 404 (« Ce match n'existe pas ») et page 503 (base indisponible), avec un retour vers les matchs. | Messages précis, sans excuses et sans jargon : ils disent ce qui s'est passé et comment s'en sortir. |
| **Drapeau** | SVG 4:3 de 24 à 48 px, arrondi `--radius-s`, avec un liseré `--color-line` pour les drapeaux à fond blanc. Le code ISO est déduit de l'emoji stocké. | `alt=""` quand le pays est écrit à côté, sinon `alt` au nom du pays. |
| **Prix et date** | Fonctions `price()` et `date_match()` en `intl`, sensibles à la langue. | Prix complets (« 1 500,00 MAD »), pas d'abréviation ambiguë. |
| **Badge de statut** | Payée (zellige), en attente (ambre), annulée (grenade), chacune avec une icône. | Libellé texte toujours présent. |
| **Navigation** | En-tête sombre (encre) avec la marque, les liens, la pastille du panier et le sélecteur de langue. Sur mobile, un bouton « Menu » ouvre un panneau. | `<nav aria-label="Principale">` et `aria-current="page"`. Le bouton menu a `aria-expanded` et `aria-controls` ; Échap ferme le panneau et rend le focus au bouton. Un lien d'évitement mène au contenu. |
| **Sélecteur de langue** | « Français · English · العربية », chaque langue écrite dans sa propre langue. | `lang` sur chaque lien et `hreflang` sur les liens. La page change `lang` et `dir` ensemble. |
| **Tableau (admin)** | En-têtes fixes, montants alignés en fin de ligne, pagination. Sur mobile, chaque ligne devient une carte. | `<caption>`, `scope="col"` ; la pagination est dans une `<nav aria-label>`. |

---

## 6. Wireframes, mobile d'abord

Largeur de référence : 360 px. En arabe, tout s'inverse horizontalement (le drapeau du pays 1 passe à droite, le menu à gauche), sauf les chiffres et les heures.

### 6.1 Accueil

```
┌────────────────────────────────────┐
│ CAN 2025 Billetterie     [🛒3] [≡] │  en-tête encre
├────────────────────────────────────┤
│ Billets pour la CAN 2025           │  titre Reem Kufi
│ Du 21 décembre 2025 au 18 janvier  │
│ 2026, dans six villes du Maroc.    │
│                                    │
│ ╭─ Prochain match ───────────────╮ │  forme de billet
│ │ Groupe A        dim. 21 déc.   │ │
│ │ [MA] Maroc                     │ │
│ │ [KM] Comores          20:00    │ │  heure en grand
│ ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤ │  perforation
│ │ Rabat, Prince Moulay Abdellah  │ │
│ │ dès 350,00 MAD                 │ │
│ │ [  Choisir mes places        ] │ │
│ ╰────────────────────────────────╯ │
│                                    │
│ Prochains matchs     Tout voir     │
│ ── lun. 22 déc. ────────────────── │  en-tête de jour collant
│ 15:00  [ML] Mali                   │
│        [ZM] Zambie     dès 210 MAD │
│        Casablanca · Groupe A       │
│ 18:00  [EG] Égypte                 │
│        [ZW] Zimbabwe   dès 210 MAD │
│ …                                  │
├────────────────────────────────────┤
│ Projet académique, non affilié à   │  pied de page
│ la CAF. Paiement simulé.           │
└────────────────────────────────────┘
```

### 6.2 Liste des matchs

```
┌────────────────────────────────────┐
│ Matchs                             │
│ ┌────────────────────────────────┐ │
│ │ Rechercher un pays ou une ville│ │  champ étiqueté
│ └────────────────────────────────┘ │
│ (Tous) (Groupes) (8es) (Quarts) …  │  filtres en puces, défilement horizontal
│ [Groupe ▾]  [Ville ▾]   51 matchs  │
│ ── dim. 21 déc. ────────────────── │
│ 20:00  [MA] Maroc                  │
│        [KM] Comores    dès 350 MAD │
│        Rabat · Groupe A            │
│        VIP complet                 │
│ ── lun. 22 déc. ────────────────── │
│ …                                  │
│ ── dim. 18 janv. ───────────────── │
│ 20:00  [SN] Sénégal                │
│        [MA] Maroc     dès 1 050 MAD│
│        Rabat · Finale              │
└────────────────────────────────────┘
Vide : « Aucun match pour "Ghana". » [Effacer les filtres]
Grand écran : filtres en colonne à gauche (à droite en arabe), liste de 720 px maximum.
```

### 6.3 Détail du match et sélecteur

```
┌────────────────────────────────────┐
│ ‹ Matchs (filtres conservés)       │
│ ╭────────────────────────────────╮ │  billet : en-tête du match
│ │ Groupe A · Match d'ouverture   │ │
│ │ [MA]  Maroc                    │ │
│ │ [KM]  Comores                  │ │
│ │ dimanche 21 décembre 2025      │ │
│ │ 20:00   Rabat                  │ │
│ ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤ │
│ │ ✶✶✶✶ zellige ✶✶✶✶✶✶✶✶✶✶✶✶✶✶ │ │
│ ╰────────────────────────────────╯ │
│ Choisissez vos places              │  <fieldset><legend>
│ ┌────────────────────────────────┐ │
│ │ ○ VIP               1 500 MAD  │ │
│ │   Complet                      │ │  désactivé, toujours lu
│ ├────────────────────────────────┤ │
│ │ ◉ Premium           1 000 MAD  │ │  sélectionné : forme de billet
│ │   Vue optimale · Disponible    │ │
│ ├────────────────────────────────┤ │
│ │ ○ Standard            500 MAD  │ │
│ ├────────────────────────────────┤ │
│ │ ○ Économique          350 MAD  │ │
│ └────────────────────────────────┘ │
│ Nombre de places   [ − ] 2 [ + ]   │
│ Stade : Complexe sportif Prince    │
│ Moulay Abdellah, Rabat, 69 000 pl. │
├────────────────────────────────────┤
│ 2 × Premium        2 000,00 MAD    │  barre fixe en bas
│ [Ajouter au panier] [  Acheter   ] │
└────────────────────────────────────┘
```

### 6.4 Panier

```
┌────────────────────────────────────┐
│ ① Panier  ─ ② Paiement ─ ③ Confirm.│  stepper
│ Votre panier                       │
│ ┌────────────────────────────────┐ │
│ │ [MA] Maroc – Comores [KM]      │ │
│ │ dim. 21 déc., 20:00 · Rabat    │ │
│ │ Premium · 1 000,00 MAD         │ │
│ │ [ − ] 2 [ + ]        2 000,00  │ │
│ │ Retirer                        │ │
│ └────────────────────────────────┘ │
├────────────────────────────────────┤
│ Total (2 billets)   2 000,00 MAD   │  barre fixe
│ [          Commander            ]  │
└────────────────────────────────────┘
Toast après retrait : « Billet retiré. Annuler »
```

### 6.5 Commande (paiement simulé)

```
┌────────────────────────────────────┐
│ ✓ Panier ─ ② Paiement ─ ③ Confirm. │
│ Paiement                           │
│ Récapitulatif (replié, 2 billets)  │
│ ┌ ℹ Paiement simulé : aucune ────┐ │
│ │   carte n'est demandée ni      │ │
│ │   débitée.                     │ │
│ └────────────────────────────────┘ │
│ Facturé à : Salma E.               │
│ sal***@exemple.org   Modifier      │
├────────────────────────────────────┤
│ [    Payer 2 000,00 MAD         ]  │  désactivé après le clic
└────────────────────────────────────┘
Visiteur : l'étape « Connexion » s'insère avant, avec les onglets
« J'ai un compte » et « Créer un compte », puis revient ici.
```

### 6.6 Confirmation et e-billet

```
┌────────────────────────────────────┐
│ ✓ Commande n° 12 confirmée         │
│ Vos billets sont aussi dans        │
│ « Mes commandes ».                 │
│ ╭────────────────────────────────╮ │
│ │ [MA] Maroc – Comores [KM]      │ │
│ │ dim. 21 déc. 2025, 20:00       │ │
│ │ Prince Moulay Abdellah, Rabat  │ │
│ │ Premium · 2 places             │ │
│ ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤ │
│ │ ▌▌▌ ▌ ▌▌ ▌▌▌ ▌  exemple, non   │ │
│ │                 valable        │ │
│ ╰────────────────────────────────╯ │
│ [Imprimer]   [Voir d'autres matchs]│
└────────────────────────────────────┘
```

### 6.7 Mes commandes

```
┌────────────────────────────────────┐
│ Mes commandes                      │
│ ┌────────────────────────────────┐ │
│ │ Commande n° 12     ✓ Payée     │ │
│ │ 13 déc. 2026 · 2 billets       │ │
│ │ Maroc – Comores                │ │
│ │ 2 000,00 MAD       Voir        │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
Vide : « Vous n'avez pas encore de billets. » [Voir les prochains matchs]
```

### 6.8 Connexion

```
┌────────────────────────────────────┐
│ Connexion                          │
│ Pour finaliser votre commande.     │  contexte si on vient du parcours d'achat
│ E-mail                             │
│ [                                ] │
│ Mot de passe            Afficher   │
│ [                                ] │
│ [         Se connecter          ]  │
│ Pas encore de compte ? Créer un    │
│ compte                             │
└────────────────────────────────────┘
Erreur : récapitulatif en tête (focus), message sous le champ concerné.
```

### 6.9 Administration (grand écran)

```
┌──────────────────────────────────────────────────────────────┐
│ Administration                              ‹ Retour au site │
├──────────────┬──────────────┬──────────────┬─────────────────┤
│ Utilisateurs │ Matchs       │ Commandes    │ Revenus         │
│ 128          │ 51           │ 342          │ 412 500,00 MAD  │
├──────────────┴──────────────┴──────────────┴─────────────────┤
│ Dernières commandes                                          │
│ N°   Client          Date              Total        Statut   │
│ 342  Salma E.        13/12/2026 18:42  2 000,00     ✓ Payée  │
│ …                                                            │
│ ‹ Précédent   Page 1 sur 35   Suivant ›                      │
└──────────────────────────────────────────────────────────────┘
Mobile : indicateurs en grille 2×2 et chaque commande en carte.
```

---

## 7. Accessibilité et performance

### 7.1 Accessibilité : objectif WCAG 2.2 niveau AA

- **Clavier** : tout se fait au clavier, dans un ordre logique. Le lien d'évitement est le premier élément focalisable. Le menu mobile se ferme avec Échap et rend le focus. Les radios du sélecteur se parcourent aux flèches. Aucun piège à focus.
- **Focus visible** : anneau de 2 px `--color-focus` décalé de 2 px, à 3:1 minimum sur tous les fonds (vérifié en 4.2), via `:focus-visible`. On ne retire jamais `outline` sans le remplacer.
- **Étiquettes** : chaque champ a un `<label for>` visible ; aide et erreurs passent par `aria-describedby`. Le placeholder ne sert pas d'étiquette, et les icônes seules ont un `aria-label`.
- **Structure** : `lang` et `dir` sur `<html>`, régions (`header`, `nav`, `main`, `footer`), un seul `h1` par page, des titres sans saut de niveau, `<title>` de page localisé.
- **Messages** : `role="status"` pour les confirmations et `role="alert"` pour les erreurs ; les erreurs ne disparaissent pas seules.
- **Couleur** : jamais seule porteuse d'information (stock, statut, catégorie).
- **Mouvement** : avec `prefers-reduced-motion: reduce`, les durées passent à 0, la pastille ne pulse pas et le défilement n'est pas animé.
- **Cibles** : 44×44 px visés, 24×24 px au minimum (critère 2.5.8).
- **Zoom et reflow** : lisible à 200 % et à 320 px de large sans défilement horizontal (sauf les puces de filtres, défilables volontairement).
- **Arabe** : taille et interligne relevés, pas de capitales ni d'italique simulé ; les icônes directionnelles (‹ ›, flèches) s'inversent avec `:dir(rtl)`, pas les autres.
- **Tests à chaque lot** : axe DevTools (0 violation), parcours complet au clavier, NVDA sous Windows sur le parcours d'achat, Lighthouse accessibilité = 100, contrôle visuel en arabe.

### 7.2 Performance

Mesures actuelles (aujourd'hui) :
- `style.css` : 18,2 Ko (3,5 Ko compressés) ;
- `main.js` : 0,7 Ko ;
- Font Awesome : 102 Ko de CSS (21,6 Ko compressés) et 150 Ko de police, depuis un CDN, pour 9 icônes ;
- polices système, pas de drapeaux à charger (emoji).

| Poste | Budget cible | Moyens |
|---|---|---|
| CSS | ≤ 40 Ko bruts, ≤ 10 Ko compressés | Couches et tokens, pas de framework CSS, concaténation et minification au déploiement |
| JS | ≤ 8 Ko compressés, en `defer`, aucun script bloquant | Modules natifs courts, pas de bibliothèque |
| Icônes | Un sprite SVG ≤ 6 Ko, en cache | Une dizaine d'icônes (Lucide, licence ISC) en remplacement de Font Awesome |
| Drapeaux | 24 SVG ≤ 1,5 Ko chacun, `width` et `height` fixés (pas de décalage de mise en page) | Fichiers 4:3 de flag-icons (licence MIT), seulement les 24 pays utilisés |
| Polices | ≤ 120 Ko par langue, woff2 avec sous-ensemble, `font-display: swap`, préchargement de la seule police du titre | Une page en français ne télécharge aucun glyphe arabe, et inversement |
| Indicateurs | LCP < 2,5 s et CLS < 0,1 en 4G simulée ; Lighthouse performance ≥ 90 sur mobile | Pas d'image lourde : le héros est typographique ; en-têtes de cache pour svg et woff2 dans `.htaccess` |

Une mesure Lighthouse de l'existant est faite au lot 1, pour pouvoir montrer l'avant et l'après dans le README.

---

## 8. Roadmap en lots

Un lot = une PR, mergeable seule, sans casser de parcours. Les estimations sont en jours de travail effectif (environ 6 h). Total : **environ 21 jours**.

**Ligne de « produit minimum »** : après le lot 7, le parcours d'achat complet est refait. Si le mois déborde, les lots 8 et 9 peuvent garder l'ancien style, puisque la feuille de style de transition reste chargée jusqu'au lot 10.

### Lot 1 : fondations et design tokens (2 j)

Contenu :
- dossiers `templates/` et `src/` ;
- fonctions `e()`, `url()`, `render()` ;
- `tokens.css`, `base.css` (reset, typographie) et les polices auto-hébergées ;
- sprite d'icônes, et Font Awesome retiré ;
- en-têtes de cache pour svg et woff2 ;
- mesure Lighthouse de l'existant.

Critères d'acceptation :
- aucun appel à un CDN ;
- toutes les pages s'affichent sans erreur PHP ;
- les 9 icônes existantes sont remplacées par le sprite ;
- les tokens de la section 4 sont présents ;
- accents français et chiffres vérifiés dans Reem Kufi (sinon, passage à Alexandria) ;
- les mesures « avant » sont consignées.

### Lot 2 : i18n FR / EN / AR et RTL (2,5 j)

Contenu :
- `t()` et les fichiers `lang/fr.php`, `en.php`, `ar.php` ;
- choix de la langue (`?lang`, cookie, `Accept-Language`) ;
- `<html lang dir>` ;
- `price()` et `date_match()` en `intl` ;
- libellés des phases, catégories et statuts ;
- noms des pays par `intl` ;
- passage du CSS existant en propriétés logiques.

Critères d'acceptation :
- plus aucun texte d'interface en dur dans les pages ;
- les dates et les prix suivent la langue (« dimanche 21 décembre 2025 », « 1 500,00 MAD ») ;
- en arabe, la page est en `dir="rtl"`, sans élément désaligné sur les 11 pages ;
- `intl` est documentée dans le README.

### Lot 3 : gabarit global (2 j)

Contenu :
- en-tête sombre, navigation accessible avec bouton menu, `aria-current`, pastille du panier avec intitulé ;
- sélecteur de langue ;
- pied de page ;
- lien d'évitement ;
- toasts à la place des alertes qui s'effacent ;
- pages 404 et 503.

Critères d'acceptation :
- le menu s'ouvre et se ferme au clavier (Entrée, Échap) avec `aria-expanded` à jour ;
- les erreurs restent affichées et sont annoncées ;
- axe ne signale aucune violation sur l'accueil.

### Lot 4 : bibliothèque de composants (2,5 j)

Contenu :
- boutons, champs, badges, drapeaux SVG (avec le code ISO déduit de l'emoji), prix, dates ;
- carte match, sélecteur de catégorie, stepper de quantité et stepper de commande ;
- états vide, chargement et erreur ;
- page `/styleguide.php`.

Critères d'acceptation :
- chaque composant apparaît dans la page de référence en FR, EN et AR, avec tous ses états ;
- les contrastes de la section 4.2 sont respectés ;
- aucune couleur en dur hors de `tokens.css`.

### Lot 5 : accueil et liste des matchs (2,5 j)

Contenu :
- accueil avec le prochain match en billet et la liste des rencontres groupées par jour ;
- liste des matchs avec filtres (phase, groupe, ville), recherche étiquetée et état vide ;
- prix minimum réel.

Côté serveur (décision D1) : la recherche porte aussi sur le pays, avec ajout de `e1.pays` et `e2.pays` dans la requête. Les filtres groupe et ville et le prix minimum sont de simples requêtes en lecture.

Critères d'acceptation :
- « Maroc » et « Rabat » trouvent leurs matchs ;
- la carte entière est cliquable avec un seul lien ;
- les filtres sont conservés au retour depuis un match ;
- le prix affiché est celui de la catégorie la moins chère disponible.

### Lot 6 : détail du match et sélecteur de catégorie (2,5 j)

Contenu :
- en-tête du match en billet ;
- sélecteur avec les quatre catégories, y compris les complètes ;
- stepper de quantité de 1 à 10 ;
- barre fixe avec « Ajouter au panier » et « Acheter » ;
- ajout sans rechargement quand le JS est actif.

Côté serveur (décision D2) :
- afficher les catégories complètes (retirer `quantite_disponible > 0` de la requête, garder le contrôle à l'ajout) ;
- réponse JSON d'`add-to-cart.php` quand la requête la demande ;
- action « Acheter » qui ajoute puis redirige vers la commande.

Critères d'acceptation :
- la catégorie VIP du match 1 apparaît « Complet » et n'est pas sélectionnable ;
- sans JS, l'ajout fonctionne par formulaire classique ;
- avec JS, la pastille et le toast se mettent à jour sans rechargement ;
- le sélecteur se parcourt aux flèches.

### Lot 7 : panier, commande et confirmation (2,5 j)

Contenu :
- panier refait avec stepper de quantité et retrait annulable ;
- stepper de commande ;
- étape de paiement simulé sans le faux choix de moyen de paiement ;
- bouton désactivé après le clic ;
- page de confirmation avec e-billets.

Côté serveur (décision D3) :
- modification de quantité ;
- retrait en POST ;
- panier ouvert aux visiteurs ;
- retour après connexion vers la commande ;
- redirection vers la confirmation après paiement.

Critères d'acceptation :
- un client connecté achète en 4 clics depuis l'accueil, un visiteur en 5 actions ;
- un double clic sur « Payer » ne crée qu'une commande ;
- la confirmation affiche le numéro de commande et les billets ;
- les parcours vérifiés pour la PR de nettoyage (#1) passent toujours : accueil, matchs, détail, panier, commande, mes commandes, connexion, inscription et admin (URL et champs inchangés).

### Lot 8 : compte (2 j)

Contenu :
- connexion et inscription avec erreurs par champ, `autocomplete` et affichage du mot de passe ;
- connexion automatique après inscription (décision D3) ;
- « Mes commandes » avec le nom des matchs ;
- détail de commande en e-billets, avec une feuille d'impression.

Critères d'acceptation :
- après connexion depuis un match, on revient au match ;
- chaque erreur est reliée à son champ et le récapitulatif reçoit le focus ;
- l'impression donne une page par billet.

### Lot 9 : administration et contact (1 j)

Contenu :
- gabarit d'administration, indicateurs localisés ;
- tableau accessible avec pagination et état vide ;
- page contact : le formulaire est remplacé par un lien vers les issues GitHub (décision D5) ;
- si le temps le permet : détail d'une commande en lecture seule (décision D4, environ 0,5 j, hors total).

Critères d'acceptation :
- le tableau a `caption` et `scope` ;
- la liste se pagine par 20 ;
- plus aucun formulaire factice.

### Lot 10 : recette, nettoyage et mise en ligne (1,5 j)

Contenu :
- suppression de l'ancienne feuille de style et des styles inline restants ;
- recette accessibilité (axe, clavier, NVDA), performance (Lighthouse), RTL ;
- déploiement sur alwaysdata ;
- README avec captures FR, EN et AR et scores avant/après.

Critères d'acceptation :
- aucun attribut `style=` ni bloc `<style>` dans les pages ;
- Lighthouse mobile accessibilité = 100 et performance ≥ 90 sur l'accueil, la liste et le détail ;
- budgets de la section 7.2 tenus ;
- le site est en ligne et les parcours passent en ligne.

| Lot | Jours | Cumul |
|---|---|---|
| 1. Fondations et tokens | 2 | 2 |
| 2. i18n et RTL | 2,5 | 4,5 |
| 3. Gabarit global | 2 | 6,5 |
| 4. Composants | 2,5 | 9 |
| 5. Accueil et matchs | 2,5 | 11,5 |
| 6. Détail du match | 2,5 | 14 |
| 7. Panier et commande | 2,5 | 16,5 |
| — produit minimum — | | |
| 8. Compte | 2 | 18,5 |
| 9. Admin et contact | 1 | 19,5 |
| 10. Recette et mise en ligne | 1,5 | 21 |

---

## 9. Hors périmètre, à traiter plus tard

Ces points dépassent le front. Ils sont consignés pour un chantier « back » ultérieur.

- **Aucun jeton CSRF** sur les formulaires (connexion, inscription, ajout au panier, commande, contact). La suppression du panier passe en plus par un lien GET ([panier.php:46](../panier.php#L46)) : un lien piégé ou un préchargement suffit à vider un panier.
- **`sanitize()` à l'inscription** ([config.php:56](../config/config.php#L56), appelée dans [register.php:12](../register.php#L12)) : nom, prénom, e-mail et téléphone sont stockés encodés en HTML. Par exemple « O'Neil » devient `O&#039;Neil` en base, puis s'affiche « O&amp;#039;Neil » une fois échappé à la sortie. Il faut stocker les valeurs brutes, échapper à l'affichage, et migrer les comptes existants.
- **Paiement simulé** : la commande passe directement « payée » ([checkout.php:51](../checkout.php#L51)) et le moyen de paiement est ignoré. L'étape suivante serait un prestataire en mode test (Stripe ou PayPal sandbox) avec un statut « en attente » jusqu'à confirmation.
- **Stock non contrôlé** : ni à l'ajout ni à la commande. On peut commander plus de places qu'il n'en reste, et deux commandes simultanées peuvent passer le stock en négatif. Il faut un `UPDATE … WHERE quantite_disponible >= ?` qui vérifie le nombre de lignes modifiées.
- **Session** :
  - drapeaux du cookie (`HttpOnly`, `Secure`, `SameSite`) ;
  - la déconnexion ne supprime pas le cookie ([logout.php:3](../logout.php#L3)) ;
  - pas de limite de tentatives de connexion ;
  - mot de passe de 6 caractères minimum ([register.php:23](../register.php#L23)).
- **Fin des ventes 24 h avant le coup d'envoi** : annoncée sur l'accueil mais pas appliquée.
- **Administration** : gestion des matchs et des utilisateurs, changement de statut, et le détail de commande s'il n'a pas trouvé sa place au lot 9 (décision D4).
- **Données multilingues en base** : si l'on ajoute des équipes ou des stades depuis l'administration, il faudra des tables de traduction. En attendant, les fichiers de langue suffisent.
- **Tests automatisés et intégration continue** : le script curl qui a vérifié les 58 étapes de la PR de nettoyage (#1) peut devenir un test versionné, lancé en CI.

---

## 10. Décisions

Prises le 13 décembre 2026.

| # | Sujet | Décision | Conséquence pour le plan |
|---|---|---|---|
| D0 | Stack | Option A, PHP natif | Plan inchangé : 10 lots, environ 21 jours. |
| D1 | Recherche par pays | Oui | Lot 5 : `e1.pays` et `e2.pays` s'ajoutent à la requête de `matchs.php`. |
| D2 | Catégories complètes et achat direct | Oui. Les catégories complètes restent affichées, grisées. Le bouton d'achat direct s'appelle « Acheter » (« Buy » en anglais, « شراء » en arabe). | Lot 6. Le bouton « Commander » du panier garde son nom : il lance la commande de tout le panier. |
| D3 | Retouches du parcours d'achat | Oui pour les six | Lot 7 : panier ouvert aux visiteurs, retour après connexion, quantités modifiables, retrait en POST, page de confirmation. Lot 8 : connexion automatique après inscription. |
| D4 | Détail d'une commande côté admin | Oui, en lecture seule, après le lot 7 si le temps le permet | Option du lot 9, environ 0,5 j, hors total. |
| D5 | Page contact | Lien vers les issues GitHub | Lot 9 : le formulaire factice disparaît. |
| D6 | Extension `intl` | Activée dans XAMPP | Lot 2 : `price()`, `date_match()` et les noms de pays s'appuient sur `intl`. Sa présence chez alwaysdata se vérifie au lot 10. |
| D7 | Relecture de l'arabe et de l'anglais | Faite par l'auteur du projet | Chaque PR qui ajoute des textes en anglais ou en arabe les regroupe dans sa description, et signale ceux dont la traduction est incertaine. |
| D8 | Hébergeur | alwaysdata, offre gratuite | Lot 10 : mise en ligne sur une adresse en `*.alwaysdata.net`. |
| D9 | Polices | Reem Kufi + IBM Plex Sans et IBM Plex Sans Arabic, sous réserve du test du lot 1 | Test du lot 1 (PR #4) : accents français corrects, Reem Kufi retenue pour les titres. Ses chiffres sont proportionnels, sans option tabulaire : les heures et les montants passent en IBM Plex Sans (section 4.3). |
