<?php
// Les routes de l'API. Chaque fonction lit la requête et répond en JSON.

declare(strict_types=1);

const MAX_PLACES_BLOQUEES = 6; // par match et par panier
const DUREE_BLOCAGE_MINUTES = 10;

// Une place s'écrit « 105-R12-P8 » : bloc 105, rang 12, place 8 (le même code que la 3D)
function parse_seat(string $code): array
{
    if (!preg_match('/^(\d{3})-R(\d{1,2})-P(\d{1,3})$/', $code, $m)) {
        error_response(400, 'Code de place invalide (attendu : 105-R12-P8).');
    }
    return ['bloc' => (int) $m[1], 'rang' => (int) $m[2], 'place' => (int) $m[3]];
}

function seat_code(array $row): string
{
    return sprintf('%d-R%d-P%d', $row['bloc'], $row['rang'], $row['place']);
}

function find_match(int $id): array
{
    $match = query(
        'SELECT m.id, m.stade_id, s.nom AS stade_nom, s.style AS stade_style, m.coup_envoi, m.competition,
                d.nom AS dom_nom, d.code AS dom_code, d.couleur AS dom_couleur,
                e.nom AS ext_nom, e.code AS ext_code, e.couleur AS ext_couleur
         FROM matchs m
         JOIN stades s ON s.id = m.stade_id
         JOIN equipes d ON d.id = m.equipe_domicile_id
         JOIN equipes e ON e.id = m.equipe_exterieur_id
         WHERE m.id = ?',
        [$id]
    )->fetch();
    if (!$match) {
        error_response(404, 'Match introuvable.');
    }
    return $match;
}

function format_match(array $m): array
{
    return [
        'id' => (int) $m['id'],
        'stade' => ['id' => $m['stade_id'], 'nom' => $m['stade_nom'], 'style' => $m['stade_style']],
        'domicile' => ['nom' => $m['dom_nom'], 'code' => $m['dom_code'], 'couleur' => $m['dom_couleur']],
        'exterieur' => ['nom' => $m['ext_nom'], 'code' => $m['ext_code'], 'couleur' => $m['ext_couleur']],
        'coup_envoi' => $m['coup_envoi'],
        'competition' => $m['competition'],
    ];
}

// Places prises (vendues ou bloquées encore valides), pour un match
const PLACE_PRISE = "(r.statut = 'vendu' OR r.expire_le > NOW())";

// ---------- Stades et matchs ----------

function route_stades(): void
{
    json_response(200, query('SELECT id, nom, style FROM stades ORDER BY nom')->fetchAll());
}

function route_matchs(): void
{
    $params = [];
    $where = '';
    if (!empty($_GET['stade'])) {
        $where = 'WHERE m.stade_id = ?';
        $params[] = (string) $_GET['stade'];
    }
    $rows = query(
        "SELECT m.id, m.stade_id, s.nom AS stade_nom, s.style AS stade_style, m.coup_envoi, m.competition,
                d.nom AS dom_nom, d.code AS dom_code, d.couleur AS dom_couleur,
                e.nom AS ext_nom, e.code AS ext_code, e.couleur AS ext_couleur,
                (SELECT MIN(t.prix) FROM tarifs t WHERE t.match_id = m.id) AS prix_min
         FROM matchs m
         JOIN stades s ON s.id = m.stade_id
         JOIN equipes d ON d.id = m.equipe_domicile_id
         JOIN equipes e ON e.id = m.equipe_exterieur_id
         $where
         ORDER BY m.coup_envoi",
        $params
    )->fetchAll();
    json_response(200, array_map(
        fn ($row) => format_match($row) + ['prix_min' => (float) $row['prix_min']],
        $rows
    ));
}

// Détail d'un match : tarifs et places libres par catégorie
function route_match(int $id): void
{
    $match = find_match($id);
    $categories = query(
        "SELECT c.id, c.libelle, t.prix,
                (SELECT COALESCE(SUM(g.places), 0) FROM rangs g JOIN blocs b ON b.stade_id = g.stade_id AND b.numero = g.bloc
                 WHERE g.stade_id = ? AND b.categorie_id = c.id) AS places,
                (SELECT COUNT(*) FROM reservations r JOIN blocs b ON b.stade_id = ? AND b.numero = r.bloc
                 WHERE r.match_id = ? AND b.categorie_id = c.id AND " . PLACE_PRISE . ") AS prises
         FROM categories c
         JOIN tarifs t ON t.categorie_id = c.id AND t.match_id = ?
         ORDER BY c.ordre",
        [$match['stade_id'], $match['stade_id'], $id, $id]
    )->fetchAll();

    json_response(200, format_match($match) + [
        'categories' => array_map(fn ($c) => [
            'id' => $c['id'],
            'libelle' => $c['libelle'],
            'prix' => (float) $c['prix'],
            'places' => (int) $c['places'],
            'libres' => (int) $c['places'] - (int) $c['prises'],
        ], $categories),
    ]);
}

// État de toutes les places d'un match. Pour chaque rang (« 105-R12 »), une chaîne d'un caractère
// par place : 0 libre, 1 vendue, 2 bloquée par quelqu'un d'autre, 3 bloquée pour vous.
function route_places(int $id): void
{
    $match = find_match($id);
    $etat = [];
    foreach (query('SELECT bloc, rang, places FROM rangs WHERE stade_id = ?', [$match['stade_id']]) as $row) {
        $etat["{$row['bloc']}-R{$row['rang']}"] = str_repeat('0', (int) $row['places']);
    }

    $session = session_id();
    $mine = [];
    $taken = query(
        'SELECT r.bloc, r.rang, r.place, r.statut, r.session_id, TIMESTAMPDIFF(SECOND, NOW(), r.expire_le) AS reste
         FROM reservations r WHERE r.match_id = ? AND ' . PLACE_PRISE,
        [$id]
    );
    foreach ($taken as $row) {
        $key = "{$row['bloc']}-R{$row['rang']}";
        if (!isset($etat[$key]) || $row['place'] > strlen($etat[$key])) {
            continue;
        }
        $code = '1';
        if ($row['statut'] === 'bloque') {
            $code = $row['session_id'] === $session ? '3' : '2';
            if ($code === '3') {
                $mine[] = ['place' => seat_code($row), 'expire_dans' => (int) $row['reste']];
            }
        }
        $etat[$key][(int) $row['place'] - 1] = $code;
    }

    json_response(200, ['match' => $id, 'etat' => $etat, 'mes_blocages' => $mine]);
}

// ---------- Panier : bloquer et libérer une place ----------

function route_bloquer(int $id): void
{
    $match = find_match($id);
    $seat = parse_seat((string) (json_input()['place'] ?? ''));

    $places = query(
        'SELECT places FROM rangs WHERE stade_id = ? AND bloc = ? AND rang = ?',
        [$match['stade_id'], $seat['bloc'], $seat['rang']]
    )->fetchColumn();
    if ($places === false || $seat['place'] < 1 || $seat['place'] > (int) $places) {
        error_response(404, "Cette place n'existe pas dans ce stade.");
    }

    $session = session_id();
    $pdo = db();
    $pdo->beginTransaction();
    try {
        // une place bloquée puis abandonnée redevient libre au bout de 10 minutes
        query(
            "DELETE FROM reservations
             WHERE match_id = ? AND bloc = ? AND rang = ? AND place = ? AND statut = 'bloque' AND expire_le <= NOW()",
            [$id, $seat['bloc'], $seat['rang'], $seat['place']]
        );

        $count = (int) query(
            "SELECT COUNT(*) FROM reservations WHERE match_id = ? AND session_id = ? AND statut = 'bloque' AND expire_le > NOW()",
            [$id, $session]
        )->fetchColumn();
        if ($count >= MAX_PLACES_BLOQUEES) {
            $pdo->rollBack();
            error_response(409, 'Vous avez déjà ' . MAX_PLACES_BLOQUEES . ' places dans votre panier pour ce match.');
        }

        query(
            "INSERT INTO reservations (match_id, bloc, rang, place, statut, session_id, utilisateur_id, expire_le)
             VALUES (?, ?, ?, ?, 'bloque', ?, ?, NOW() + INTERVAL " . DUREE_BLOCAGE_MINUTES . ' MINUTE)',
            [$id, $seat['bloc'], $seat['rang'], $seat['place'], $session, current_user_id()]
        );
        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e->getCode() !== '23000') {
            throw $e;
        }
        // la clé unique a refusé : la place est déjà prise… peut-être par vous
        $owner = query(
            'SELECT session_id FROM reservations WHERE match_id = ? AND bloc = ? AND rang = ? AND place = ?',
            [$id, $seat['bloc'], $seat['rang'], $seat['place']]
        )->fetchColumn();
        if ($owner !== $session) {
            error_response(409, "Cette place vient d'être prise. Choisissez-en une autre.");
        }
    }

    json_response(201, ['place' => seat_code($seat), 'expire_dans' => DUREE_BLOCAGE_MINUTES * 60]);
}

function route_liberer(int $id, string $code): void
{
    $seat = parse_seat($code);
    query(
        "DELETE FROM reservations
         WHERE match_id = ? AND bloc = ? AND rang = ? AND place = ? AND statut = 'bloque' AND session_id = ?",
        [$id, $seat['bloc'], $seat['rang'], $seat['place'], session_id()]
    );
    json_response(204, null);
}

// ---------- Comptes ----------

function public_user(array $user): array
{
    return ['id' => (int) $user['id'], 'nom' => $user['nom'], 'email' => $user['email']];
}

function route_moi(): void
{
    $id = current_user_id();
    $user = $id ? query('SELECT id, nom, email FROM utilisateurs WHERE id = ?', [$id])->fetch() : false;
    json_response(200, ['utilisateur' => $user ? public_user($user) : null]);
}

function route_inscription(): void
{
    $input = json_input();
    $nom = trim((string) ($input['nom'] ?? ''));
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $password = (string) ($input['mot_de_passe'] ?? '');

    if (mb_strlen($nom) < 2 || mb_strlen($nom) > 80) {
        error_response(422, 'Le nom doit faire entre 2 et 80 caractères.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
        error_response(422, "L'adresse e-mail n'est pas valide.");
    }
    if (strlen($password) < 8) {
        error_response(422, 'Le mot de passe doit faire au moins 8 caractères.');
    }

    try {
        query(
            'INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES (?, ?, ?)',
            [$nom, $email, password_hash($password, PASSWORD_DEFAULT)]
        );
        // à lire tout de suite : la requête suivante remettrait lastInsertId à zéro
        $userId = (int) db()->lastInsertId();
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            error_response(409, 'Un compte existe déjà avec cette adresse e-mail.');
        }
        throw $e;
    }

    renew_session_keep_cart();
    $_SESSION['utilisateur_id'] = $userId;
    json_response(201, ['utilisateur' => ['id' => $userId, 'nom' => $nom, 'email' => $email]]);
}

function route_connexion(): void
{
    $input = json_input();
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $password = (string) ($input['mot_de_passe'] ?? '');

    $user = query('SELECT id, nom, email, mot_de_passe FROM utilisateurs WHERE email = ?', [$email])->fetch();
    if (!$user || !password_verify($password, $user['mot_de_passe'])) {
        error_response(401, 'E-mail ou mot de passe incorrect.');
    }

    renew_session_keep_cart();
    $_SESSION['utilisateur_id'] = (int) $user['id'];
    json_response(200, ['utilisateur' => public_user($user)]);
}

function route_deconnexion(): void
{
    $_SESSION = [];
    session_regenerate_id(true);
    json_response(204, null);
}

// ---------- Panier : toutes les places bloquées de la session ----------

// Colonnes et jointures qui décrivent une place réservée : bloc, tribune, catégorie et prix du match.
// Le prix est le tarif de la catégorie pour ce match (table tarifs).
const SEAT_DETAILS_COLUMNS = 'r.bloc, r.rang, r.place, b.niveau, b.tribune, b.categorie_id,
        c.libelle AS categorie_libelle, t.prix';
const SEAT_DETAILS_JOINS = 'JOIN matchs m ON m.id = r.match_id
         JOIN blocs b ON b.stade_id = m.stade_id AND b.numero = r.bloc
         JOIN categories c ON c.id = b.categorie_id
         JOIN tarifs t ON t.match_id = r.match_id AND t.categorie_id = b.categorie_id';

function seat_details(array $row): array
{
    return [
        'place' => seat_code($row),
        'bloc' => (int) $row['bloc'],
        'rang' => (int) $row['rang'],
        'numero' => (int) $row['place'],
        'niveau' => (int) $row['niveau'],
        'tribune' => $row['tribune'],
        'categorie' => $row['categorie_id'],
        'categorie_libelle' => $row['categorie_libelle'],
        'prix' => (float) $row['prix'],
    ];
}

// Places bloquées et encore valides de la session, d'un match ou de tous.
// $lock : à appeler dans une transaction, pour les verrouiller jusqu'au paiement.
function held_seats(?int $matchId, bool $lock): array
{
    $params = [session_id()];
    $onlyMatch = '';
    if ($matchId !== null) {
        $onlyMatch = 'AND r.match_id = ?';
        $params[] = $matchId;
    }
    return query(
        'SELECT r.id, r.match_id, ' . SEAT_DETAILS_COLUMNS . ',
                TIMESTAMPDIFF(SECOND, NOW(), r.expire_le) AS reste
         FROM reservations r
         ' . SEAT_DETAILS_JOINS . "
         WHERE r.session_id = ? AND r.statut = 'bloque' AND r.expire_le > NOW() $onlyMatch
         ORDER BY m.coup_envoi, r.match_id, r.bloc, r.rang, r.place" . ($lock ? ' FOR UPDATE' : ''),
        $params
    )->fetchAll();
}

// Le panier, groupé par match : chaque place avec sa tribune, sa catégorie, son prix
// et le nombre de secondes avant qu'elle soit libérée (expire_dans).
function route_panier(): void
{
    $groups = [];
    $total = 0.0;
    $seats = held_seats(null, false);
    foreach ($seats as $seat) {
        $id = (int) $seat['match_id'];
        if (!isset($groups[$id])) {
            $groups[$id] = ['match' => format_match(find_match($id)), 'places' => [], 'sous_total' => 0.0];
        }
        $groups[$id]['places'][] = seat_details($seat) + ['expire_dans' => max(0, (int) $seat['reste'])];
        $groups[$id]['sous_total'] += (float) $seat['prix'];
        $total += (float) $seat['prix'];
    }

    json_response(200, [
        'matchs' => array_values($groups),
        'nombre_places' => count($seats),
        'total' => $total,
        'max_par_match' => MAX_PLACES_BLOQUEES,
    ]);
}

// ---------- Commandes (paiement simulé) ----------

// Paie des places bloquées d'un même match : une commande, et les places passent en « vendu ».
// À appeler dans la transaction qui a verrouillé les places.
function create_order(int $userId, array $match, array $seats): array
{
    $total = array_sum(array_map(fn ($s) => (float) $s['prix'], $seats));
    $reference = 'ES-' . strtoupper(bin2hex(random_bytes(4)));
    query(
        'INSERT INTO commandes (reference, utilisateur_id, match_id, total) VALUES (?, ?, ?, ?)',
        [$reference, $userId, (int) $match['id'], $total]
    );
    $orderId = (int) db()->lastInsertId();

    $ids = array_column($seats, 'id');
    $marks = implode(',', array_fill(0, count($ids), '?'));
    query(
        "UPDATE reservations SET statut = 'vendu', commande_id = ?, utilisateur_id = ?, session_id = NULL, expire_le = NULL
         WHERE id IN ($marks)",
        array_merge([$orderId, $userId], $ids)
    );

    return [
        'reference' => $reference,
        'match' => format_match($match),
        'total' => $total,
        'date' => query('SELECT cree_le FROM commandes WHERE id = ?', [$orderId])->fetchColumn(),
        'places' => array_map('seat_details', $seats),
    ];
}

// Avec match_id : paie les places de ce match (une commande).
// Sans match_id : paie tout le panier, avec une commande par match.
function route_commander(): void
{
    $userId = require_user();
    $input = json_input();
    $matchId = null;
    if (isset($input['match_id'])) {
        $matchId = (int) $input['match_id'];
        find_match($matchId); // 404 si le match n'existe pas
    }

    $pdo = db();
    $pdo->beginTransaction();
    $seats = held_seats($matchId, true);
    if (!$seats) {
        $pdo->rollBack();
        error_response(422, 'Votre panier est vide ou vos places ont expiré.');
    }

    $byMatch = [];
    foreach ($seats as $seat) {
        $byMatch[(int) $seat['match_id']][] = $seat;
    }
    $orders = [];
    foreach ($byMatch as $id => $matchSeats) {
        $orders[] = create_order($userId, find_match($id), $matchSeats);
    }
    $pdo->commit();

    if ($matchId !== null) {
        json_response(201, $orders[0]);
    }
    json_response(201, [
        'commandes' => $orders,
        'total' => array_sum(array_column($orders, 'total')),
        'nombre_places' => count($seats),
    ]);
}

// Les commandes du compte, des plus récentes aux plus anciennes, avec le détail de chaque place
function route_commandes(): void
{
    $userId = require_user();
    $orders = query(
        'SELECT c.id, c.reference, c.match_id, c.total, c.cree_le FROM commandes c
         WHERE c.utilisateur_id = ? ORDER BY c.cree_le DESC, c.id DESC',
        [$userId]
    )->fetchAll();

    $seatsByOrder = [];
    $seats = query(
        'SELECT r.commande_id, ' . SEAT_DETAILS_COLUMNS . '
         FROM reservations r
         JOIN commandes o ON o.id = r.commande_id
         ' . SEAT_DETAILS_JOINS . '
         WHERE o.utilisateur_id = ?
         ORDER BY r.bloc, r.rang, r.place',
        [$userId]
    );
    foreach ($seats as $seat) {
        $seatsByOrder[(int) $seat['commande_id']][] = seat_details($seat);
    }

    $matches = [];
    $result = [];
    foreach ($orders as $order) {
        $matchId = (int) $order['match_id'];
        $matches[$matchId] ??= format_match(find_match($matchId));
        $result[] = [
            'reference' => $order['reference'],
            'match' => $matches[$matchId],
            'total' => (float) $order['total'],
            'date' => $order['cree_le'],
            'places' => $seatsByOrder[(int) $order['id']] ?? [],
        ];
    }
    json_response(200, $result);
}
