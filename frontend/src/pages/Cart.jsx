import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Countdown } from '../components/Countdown.jsx'
import { formatLongDate, formatPrice, matchLink, matchName, placeLabel, plural } from '../format.js'
import { useNow, useTitle } from '../hooks.js'
import { useCart } from '../session/contexts.js'
import { CATEGORIES } from '../stadium/categories.js'

// Temps restant d'une place, en orange quand il reste moins d'une minute
function TimeLeft({ deadline }) {
  const now = useNow()
  const urgent = deadline - now < 60000
  return (
    <span className={urgent ? 'time-left urgent' : 'time-left'}>
      <span className="sr-only">Bloquée encore </span>
      <Countdown deadline={deadline} />
    </span>
  )
}

function CartGroup({ group, onRemove, removing }) {
  const { match, places } = group
  const subtotal = places.reduce((sum, p) => sum + p.prix, 0)
  const titleId = `panier-match-${match.id}`
  return (
    <section className="card cart-group" aria-labelledby={titleId}>
      <div className="group-head">
        <div>
          <h2 id={titleId}>{matchName(match)}</h2>
          <p className="muted">
            {formatLongDate(match.coup_envoi)} · {match.stade.nom}
          </p>
        </div>
        <Link className="button secondary small" to={matchLink(match)}>
          Voir dans le stade
        </Link>
      </div>
      <ul className="cart-lines">
        {places.map((p) => (
          <li key={p.key} className="cart-line">
            <div className="line-place">
              <strong>
                {p.tribune} · Bloc {p.bloc}
              </strong>
              <span>
                Rang {p.rang} · Place {p.numero}
              </span>
            </div>
            <div className="line-category">
              <span className="dot" style={{ background: CATEGORIES[p.categorie]?.color }} aria-hidden="true" />
              {p.categorie_libelle}
            </div>
            <div className="line-price">{formatPrice(p.prix)}</div>
            <TimeLeft deadline={p.deadline} />
            <button
              type="button"
              className="button secondary small"
              aria-label={`Retirer ${placeLabel(p)}`}
              disabled={removing.has(p.key)}
              onClick={() => onRemove(p)}
            >
              {removing.has(p.key) ? 'Retrait…' : 'Retirer'}
            </button>
          </li>
        ))}
      </ul>
      <p className="subtotal">
        Sous-total ({plural(places.length, 'place')}) : <strong>{formatPrice(subtotal)}</strong>
      </p>
    </section>
  )
}

export default function CartPage() {
  useTitle('Panier')
  const cart = useCart()
  const [removing, setRemoving] = useState(() => new Set())

  async function remove(item) {
    setRemoving((set) => new Set(set).add(item.key))
    await cart.remove(item.match.id, item.place)
    setRemoving((set) => {
      const next = new Set(set)
      next.delete(item.key)
      return next
    })
  }

  return (
    <main id="contenu" tabIndex={-1} className="page cart-page">
      <h1>Panier</h1>

      {cart.status === 'chargement' && <p className="loading">Chargement du panier…</p>}

      {cart.status === 'indisponible' && cart.count === 0 && (
        <p className="error-text" role="alert">
          Le panier est indisponible : l'API ne répond pas. Réessayez dans un instant.
        </p>
      )}

      {cart.status === 'pret' && cart.count === 0 && (
        <div className="card empty">
          <p>Votre panier est vide.</p>
          <p className="muted">Choisissez un match, puis vos places dans le stade.</p>
          <Link className="button" to="/">
            Voir les matchs
          </Link>
        </div>
      )}

      {cart.count > 0 && (
        <>
          <p className="lead">
            Chaque place vous est réservée 10 minutes. Passé ce délai, elle est libérée et quitte votre panier.
          </p>
          {cart.groups.map((group) => (
            <CartGroup key={group.match.id} group={group} onRemove={remove} removing={removing} />
          ))}
          <div className="card cart-total">
            <p>
              Total · {plural(cart.count, 'place')}
              <strong>{formatPrice(cart.total)}</strong>
            </p>
            <Link className="button" to="/paiement">
              Continuer vers le paiement
            </Link>
          </div>
        </>
      )}
    </main>
  )
}
