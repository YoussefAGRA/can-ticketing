#!/usr/bin/env bash
# Parcours de bout en bout avec curl : visiteur, inscription, connexion,
# panier, commande, mes commandes et administration.
#
# Usage : tests/parcours.sh [adresse-du-site]
#   tests/parcours.sh http://localhost:8000                 (php -S à la racine)
#   tests/parcours.sh http://localhost/can-ticketing        (Apache, sous-dossier)
#
# Attention : le script modifie la base. Il crée un compte, le passe
# administrateur et passe une commande. Lancez-le sur une base fraîchement
# importée depuis database.sql, jamais sur des données à garder.
#
# Réglages, par variables d'environnement (mêmes noms que l'application) :
#   BASE_URL  adresse du site, si elle n'est pas passée en argument
#             (défaut : http://localhost:8000)
#   DB_HOST   hôte MySQL (défaut : 127.0.0.1)
#   DB_PORT   port MySQL (défaut : 3306)
#   DB_NAME   base (défaut : can_ticketing)
#   DB_USER   utilisateur (défaut : root)
#   DB_PASS   mot de passe (défaut : vide)
#   MYSQL     client en ligne de commande (défaut : mysql ou mariadb dans le
#             PATH, sinon celui de XAMPP)
#
# Code de sortie : 0 si tout passe, 1 si un contrôle échoue, 2 si le site ou
# la base est injoignable.

set -u

BASE_URL="${1:-${BASE_URL:-http://localhost:8000}}"
BASE_URL="${BASE_URL%/}"
# Chemin du site sous l'hôte : vide avec php -S, « /can-ticketing » sous Apache.
PREFIX="$(printf '%s' "$BASE_URL" | sed -E 's#^[A-Za-z]+://[^/]+##')"

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-can_ticketing}"
DB_USER="${DB_USER:-root}"
DB_PASS="${DB_PASS:-}"

if [ -z "${MYSQL:-}" ]; then
    if command -v mysql >/dev/null 2>&1; then MYSQL=mysql
    elif command -v mariadb >/dev/null 2>&1; then MYSQL=mariadb
    elif [ -x /c/xampp/mysql/bin/mysql.exe ]; then MYSQL=/c/xampp/mysql/bin/mysql.exe
    else echo "Client MySQL introuvable : définissez la variable MYSQL." >&2; exit 2
    fi
fi
# Le mot de passe passe par l'environnement plutôt que par la ligne de commande.
if [ -n "$DB_PASS" ]; then export MYSQL_PWD="$DB_PASS"; fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
# Sous Git Bash, curl.exe est un programme Windows : on lui donne un chemin Windows.
if command -v cygpath >/dev/null 2>&1; then WORK="$(cygpath -m "$WORK")"; fi
BODY="$WORK/reponse.html"
JAR="$WORK/cookies.txt"

EMAIL="parcours-$(date +%s)-$RANDOM@example.com"
TOTAL=0
FAILED=0

sql()  { "$MYSQL" -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --default-character-set=utf8mb4 -N -B "$DB_NAME" -e "$1"; }
ok()   { TOTAL=$((TOTAL + 1)); echo "OK    $1"; }
ko()   { TOTAL=$((TOTAL + 1)); FAILED=$((FAILED + 1)); echo "ÉCHEC $1"; }
# get <chemin> et post <chemin> <options curl> écrivent la réponse dans $BODY
# et affichent « code-HTTP adresse-de-redirection ».
get()  { curl -s -b "$JAR" -c "$JAR" -o "$BODY" -w "%{http_code} %{redirect_url}" "$BASE_URL$1"; }
post() { local path="$1"; shift; curl -s -b "$JAR" -c "$JAR" -o "$BODY" -w "%{http_code} %{redirect_url}" "$@" "$BASE_URL$path"; }
has()  { grep -qF -- "$1" "$BODY"; }
count() { grep -c -- "$1" "$BODY"; }
# expect <description> <code-attendu> <résultat de get ou post>
# Échoue aussi si la réponse contient un message d'erreur PHP.
expect() {
    local code="${3%% *}" shown="${3% }"
    if [ "$code" != "$2" ]; then
        ko "$1 : attendu $2, obtenu $3"
    elif grep -qE '(Fatal error|Parse error|Warning|Notice|Deprecated)(</b>)?: .* on line' "$BODY"; then
        ko "$1 : erreur PHP dans la réponse"
    else
        ok "$1 ($shown)"
    fi
}

if [ "$(curl -s -o "$BODY" -w '%{http_code}' "$BASE_URL/index.php")" = 000 ]; then
    echo "Site injoignable : $BASE_URL" >&2; exit 2
fi
if ! sql "SELECT 1" >/dev/null; then
    echo "Base injoignable : $DB_USER@$DB_HOST:$DB_PORT/$DB_NAME" >&2; exit 2
fi

echo "Site : $BASE_URL (chemin : ${PREFIX:-racine}), base : $DB_HOST:$DB_PORT/$DB_NAME"

echo "== Visiteur"
expect "accueil" 200 "$(get /index.php)"
has "Coupe d'Afrique des Nations" && ok "accueil : titre neutre" || ko "accueil : titre"
has "href=\"$PREFIX/assets/css/style.css" && ok "accueil : CSS en $PREFIX/assets" || ko "accueil : lien CSS"
grep -qiE "officiel|official|TotalEnergies|canticketing\.ma|6XX" "$BODY" && ko "accueil : mention officielle restante" || ok "accueil : aucune mention officielle"
has "non affilié à la CAF" && ok "pied de page : mention projet académique" || ko "pied de page : mention"
n=$(count 'class="match-card"'); [ "$n" = 6 ] && ok "accueil : 6 prochains matchs" || ko "accueil : $n matchs au lieu de 6"
grep -qE '<(link|script)[^>]+(href|src)="(https?:)?//' "$BODY" && ko "accueil : feuille ou script chargé depuis un autre site" || ok "accueil : aucun CDN"
has "$PREFIX/assets/icons/sprite.svg" && ok "accueil : icônes du sprite" || ko "accueil : sprite absent"
for f in css/tokens.css css/base.css css/style.css js/main.js icons/sprite.svg fonts/reem-kufi-latin-wght.woff2 fonts/ibm-plex-sans-latin-wght.woff2; do
    expect "fichier servi : $f" 200 "$(get "/assets/$f")"
done

expect "matchs" 200 "$(get /matchs.php)"
n=$(count 'class="match-card"'); [ "$n" = 51 ] && ok "matchs : 51 cartes" || ko "matchs : $n cartes"
expect "matchs filtrés (finale)" 200 "$(get '/matchs.php?type=finale')"
n=$(count 'class="match-card"'); [ "$n" = 1 ] && ok "filtre finale : 1 carte" || ko "filtre finale : $n cartes"
expect "matchs recherche (Rabat)" 200 "$(get '/matchs.php?type=all&search=Rabat')"
n=$(count 'class="match-card"'); [ "$n" -gt 0 ] && ok "recherche Rabat : $n cartes" || ko "recherche Rabat : 0 carte"

expect "détail match 1" 200 "$(get '/match-details.php?id=1')"
n=$(count 'class="ticket-card"'); [ "$n" = 3 ] && ok "match 1 : 3 catégories (VIP complet masqué)" || ko "match 1 : $n catégories"
has "Connectez-vous pour acheter" && ok "match 1 : invitation à se connecter" || ko "match 1 : lien connexion"
expect "détail match inconnu -> redirection" 302 "$(get '/match-details.php?id=999')"
expect "détail match sans id -> redirection" 302 "$(get '/match-details.php')"
expect "panier anonyme -> connexion" 302 "$(get /panier.php)"
expect "contact" 200 "$(get /contact.php)"
grep -qE "canticketing\.ma|6XX" "$BODY" && ko "contact : faux contacts" || ok "contact : pas de faux contacts"

echo "== Inscription et connexion"
expect "page connexion" 200 "$(get /login.php)"
has 'name="password"' && ok "connexion : formulaire présent" || ko "connexion : pas de formulaire"
expect "inscription" 200 "$(post /register.php --data-urlencode nom=Test --data-urlencode prenom=Parcours --data-urlencode "email=$EMAIL" --data-urlencode telephone=0600000000 --data-urlencode password=secret123 --data-urlencode password_confirm=secret123)"
has "Inscription réussie" && ok "inscription : succès" || ko "inscription : pas de message de succès"
expect "connexion mauvais mot de passe" 200 "$(post /login.php --data-urlencode "email=$EMAIL" --data-urlencode password=faux)"
has "Email ou mot de passe incorrect" && ok "connexion : erreur affichée" || ko "connexion : erreur absente"
expect "connexion" 302 "$(post /login.php --data-urlencode "email=$EMAIL" --data-urlencode password=secret123)"
expect "accueil connecté" 200 "$(get /index.php)"
has "Mes Commandes" && has "Déconnexion" && ok "menu connecté" || ko "menu connecté"
expect "admin refusé à un client" 302 "$(get /admin/index.php)"

echo "== Panier et commande"
VIP51=$(sql "SELECT id FROM tickets WHERE match_id = 51 AND categorie_id = 1")
STD1=$(sql "SELECT id FROM tickets WHERE match_id = 1 AND categorie_id = 3")
STOCK_AVANT=$(sql "SELECT quantite_disponible FROM tickets WHERE id = $VIP51")
expect "détail finale" 200 "$(get '/match-details.php?id=51')"
has 'action="add-to-cart.php"' && ok "finale : formulaire d'ajout" || ko "finale : formulaire d'ajout"
expect "ajout VIP finale x2" 302 "$(post /add-to-cart.php -d "ticket_id=$VIP51" -d match_id=51 -d quantite=2)"
expect "ajout Standard match 1 x3" 302 "$(post /add-to-cart.php -d "ticket_id=$STD1" -d match_id=1 -d quantite=3)"
expect "panier" 200 "$(get /panier.php)"
n=$(count 'class="cart-item"'); [ "$n" = 2 ] && ok "panier : 2 lignes" || ko "panier : $n lignes"
has '<span class="badge">5</span>' && ok "pastille du panier : 5" || ko "pastille du panier"
has "9,000.00 MAD" && ok "panier : total VIP finale 9 000 MAD (2 x 4 500)" || ko "panier : total VIP finale"
expect "retrait de la ligne 2" 302 "$(get '/panier.php?remove=1')"
expect "panier après retrait" 200 "$(get /panier.php)"
n=$(count 'class="cart-item"'); [ "$n" = 1 ] && ok "panier : 1 ligne" || ko "panier : $n lignes"
expect "page commande" 200 "$(get /checkout.php)"
has "Confirmer et payer" && ok "commande : bouton de paiement" || ko "commande : bouton"
expect "validation de la commande" 302 "$(post /checkout.php -d payment_method=carte)"
expect "mes commandes" 200 "$(get /mes-commandes.php)"
has "passée avec succès" && ok "mes commandes : confirmation" || ko "mes commandes : confirmation"
CMD=$(sql "SELECT c.id FROM commandes c JOIN users u ON u.id = c.user_id WHERE u.email = '$EMAIL'")
expect "détail commande n° $CMD" 200 "$(get "/commande-details.php?id=$CMD")"
{ has "Sénégal" || has "Lions de la Teranga"; } && ok "détail commande : match affiché" || ko "détail commande : match"
STOCK_APRES=$(sql "SELECT quantite_disponible FROM tickets WHERE id = $VIP51")
[ $((STOCK_AVANT - STOCK_APRES)) = 2 ] && ok "stock VIP finale : $STOCK_AVANT -> $STOCK_APRES" || ko "stock : $STOCK_AVANT -> $STOCK_APRES"
expect "panier vide -> la commande redirige" 302 "$(get /checkout.php)"

echo "== Administration"
sql "UPDATE users SET role = 'admin' WHERE email = '$EMAIL'"
expect "déconnexion" 302 "$(get /logout.php)"
expect "connexion admin" 302 "$(post /login.php --data-urlencode "email=$EMAIL" --data-urlencode password=secret123)"
expect "tableau de bord" 200 "$(get /admin/index.php)"
has "Tableau de bord" && has "#$CMD" && ok "admin : commande n° $CMD listée" || ko "admin : liste des commandes"
has "users.php" && ko "admin : lien mort users.php" || ok "admin : pas de lien mort"
has "href=\"$PREFIX/assets/css/style.css" && ok "admin : CSS en $PREFIX/assets" || ko "admin : lien CSS"
expect "déconnexion" 302 "$(get /logout.php)"

echo
if [ "$FAILED" = 0 ]; then
    echo "$TOTAL contrôles, tous passent."
    exit 0
fi
echo "$TOTAL contrôles, $FAILED en échec."
exit 1
