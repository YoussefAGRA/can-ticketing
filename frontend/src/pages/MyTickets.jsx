import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { formatLongDate, formatPrice, matchName, placeLabel, plural } from '../format.js'
import { useTitle } from '../hooks.js'
import { CATEGORIES } from '../stadium/categories.js'

// Toutes les commandes du compte, des plus récentes aux plus anciennes
export default function MyTicketsPage() {
  useTitle('Mes billets')
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    api
      .commandes()
      .then((list) => active && setOrders(list))
      .catch((err) => active && setError(err.status ? err.message : "L'API ne répond pas. Réessayez dans un instant."))
    return () => {
      active = false
    }
  }, [])

  return (
    <main id="contenu" tabIndex={-1} className="page my-tickets-page">
      <h1>Mes billets</h1>
      <p className="lead">Toutes les commandes de votre compte, des plus récentes aux plus anciennes.</p>

      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
      {!orders && !error && <p className="loading">Chargement de vos commandes…</p>}
      {orders?.length === 0 && (
        <div className="card empty">
          <p>Vous n'avez encore aucune commande.</p>
          <Link className="button" to="/">
            Voir les matchs
          </Link>
        </div>
      )}

      {orders?.map((order) => (
        <article key={order.reference} className="card order-card" aria-labelledby={`commande-${order.reference}`}>
          <div className="order-card-head">
            <div>
              <h2 id={`commande-${order.reference}`}>{matchName(order.match)}</h2>
              <p className="muted">
                {formatLongDate(order.match.coup_envoi)} · {order.match.stade.nom}
              </p>
            </div>
            <p className="order-ref">
              Commande <strong>{order.reference}</strong>
              <br />
              <span className="muted">Payée le {formatLongDate(order.date)}</span>
            </p>
          </div>
          <ul className="order-lines">
            {order.places.map((p) => (
              <li key={p.place}>
                <span>{placeLabel(p)}</span>
                <span>
                  <span className="dot" style={{ background: CATEGORIES[p.categorie]?.color }} aria-hidden="true" />
                  {p.categorie_libelle}
                </span>
                <strong>{formatPrice(p.prix)}</strong>
              </li>
            ))}
          </ul>
          <div className="order-card-foot">
            <p>
              {plural(order.places.length, 'place')} · <strong>{formatPrice(order.total)}</strong>
            </p>
            <Link className="button small" to={`/confirmation/${order.reference}`}>
              Voir et imprimer {order.places.length > 1 ? 'les e-billets' : "l'e-billet"}
              <span className="sr-only"> de la commande {order.reference}</span>
            </Link>
          </div>
        </article>
      ))}
    </main>
  )
}
