import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { formatLongDate, formatPrice, matchLink, matchName, placeLabel, plural } from '../format.js'
import { useTitle } from '../hooks.js'

// Commande payée : /confirmation/ES-1A2B3C4D. Juste après un paiement de plusieurs matchs,
// l'état de navigation donne toutes les références créées (une commande par match).
export default function ConfirmationPage() {
  const { reference } = useParams()
  const location = useLocation()
  const justPaid = Boolean(location.state?.justPaid)
  const wanted = useMemo(() => {
    const list = location.state?.references ?? []
    return list.includes(reference) ? list : [reference]
  }, [location.state, reference])
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)
  useTitle(justPaid ? 'Paiement confirmé' : `Commande ${reference}`)

  useEffect(() => {
    let active = true
    api
      .commandes()
      .then((list) => active && setOrders(list.filter((o) => wanted.includes(o.reference))))
      .catch((err) => active && setError(err.status ? err.message : "L'API ne répond pas. Réessayez dans un instant."))
    return () => {
      active = false
    }
  }, [wanted])

  const seats = orders?.reduce((n, o) => n + o.places.length, 0) ?? 0

  return (
    <main id="contenu" tabIndex={-1} className="page confirmation-page">
      <div className="no-print">
        <h1>{justPaid ? 'Paiement simulé réussi' : `Commande ${reference}`}</h1>
        {justPaid && (
          <p className="lead">
            Démo : aucun paiement réel n'a été effectué. Vos {plural(seats, 'place')}{' '}
            {seats > 1 ? 'sont réservées' : 'est réservée'} : voici vos e-billets.
          </p>
        )}
      </div>

      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
      {!orders && !error && <p className="loading">Chargement de la commande…</p>}
      {orders && orders.length === 0 && (
        <div className="card empty">
          <p>Commande introuvable sur ce compte.</p>
          <Link className="button" to="/mes-billets">
            Voir mes billets
          </Link>
        </div>
      )}

      {orders?.map((order) => (
        <section key={order.reference} className="order" aria-labelledby={`commande-${order.reference}`}>
          <div className="card order-head">
            <h2 id={`commande-${order.reference}`}>
              Commande {order.reference} · {matchName(order.match)}
            </h2>
            <p className="muted">
              {formatLongDate(order.match.coup_envoi)} · {order.match.stade.nom} · {plural(order.places.length, 'place')} ·{' '}
              {formatPrice(order.total)}
            </p>
            <ul className="order-places">
              {order.places.map((p) => (
                <li key={p.place}>
                  {placeLabel(p)} · {p.categorie_libelle} · {formatPrice(p.prix)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {orders && orders.length > 0 && (
        <div className="actions no-print">
          <Link className="button secondary" to="/mes-billets">
            Mes billets
          </Link>
          <Link className="button secondary" to={matchLink(orders[0].match)}>
            Voir mes places dans le stade
          </Link>
        </div>
      )}
    </main>
  )
}
