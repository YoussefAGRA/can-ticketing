import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Countdown } from '../components/Countdown.jsx'
import { formatLongDate, formatPrice, matchName, plural } from '../format.js'
import { useTitle } from '../hooks.js'
import { useAccount, useCart } from '../session/contexts.js'
import { CATEGORIES } from '../stadium/categories.js'

// Paiement SIMULÉ : aucun champ de carte bancaire, aucune donnée de paiement.
// Réservé aux comptes connectés (voir RequireAccount dans Site.jsx).
export default function PaymentPage() {
  useTitle('Paiement')
  const cart = useCart()
  const { user } = useAccount()
  const navigate = useNavigate()
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const checkbox = useRef(null)

  async function pay(event) {
    event.preventDefault()
    if (!accepted) {
      setError("Cochez « J'accepte les conditions de la démo » pour continuer.")
      checkbox.current?.focus()
      return
    }
    setBusy(true)
    setError(null)
    try {
      const result = await cart.pay()
      const references = result.commandes.map((c) => c.reference)
      navigate(`/confirmation/${references[0]}`, { replace: true, state: { references, justPaid: true } })
    } catch (err) {
      setError(err.status ? err.message : 'Le serveur ne répond pas. Réessayez dans un instant.')
      setBusy(false)
    }
  }

  const banner = (
    <div className="demo-banner" role="note">
      <strong>Démo : aucun paiement réel</strong>
      <span>Aucune carte bancaire n'est demandée et aucune somme n'est débitée.</span>
    </div>
  )

  if (cart.count === 0 && !busy) {
    return (
      <main id="contenu" tabIndex={-1} className="page payment-page">
        <h1>Paiement</h1>
        {banner}
        {cart.status === 'chargement' ? (
          <p className="loading">Chargement du panier…</p>
        ) : (
          <div className="card empty">
            <p>Votre panier est vide : il n'y a rien à payer.</p>
            <p className="muted">Les places non payées sont libérées au bout de 10 minutes.</p>
            <Link className="button" to="/">
              Voir les matchs
            </Link>
          </div>
        )}
      </main>
    )
  }

  return (
    <main id="contenu" tabIndex={-1} className="page payment-page">
      <h1>Paiement</h1>
      {banner}

      <section aria-labelledby="recapitulatif" className="card recap">
        <h2 id="recapitulatif">Récapitulatif</h2>
        {cart.groups.map(({ match, places }) => (
          <div key={match.id} className="recap-match">
            <h3>{matchName(match)}</h3>
            <p className="muted">
              {formatLongDate(match.coup_envoi)} · {match.stade.nom}
            </p>
            <ul className="recap-lines">
              {places.map((p) => (
                <li key={p.key}>
                  <span className="recap-place">
                    {p.tribune} · Bloc {p.bloc} · Rang {p.rang} · Place {p.numero}
                  </span>
                  <span className="recap-category">
                    <span className="dot" style={{ background: CATEGORIES[p.categorie]?.color }} aria-hidden="true" />
                    {p.categorie_libelle}
                  </span>
                  <span className="time-left">
                    <span className="sr-only">Bloquée encore </span>
                    <Countdown deadline={p.deadline} />
                  </span>
                  <strong className="recap-price">{formatPrice(p.prix)}</strong>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="recap-total">
          Total · {plural(cart.count, 'place')} <strong>{formatPrice(cart.total)}</strong>
        </p>
        <p className="muted">
          Commande au nom de {user.nom} ({user.email}).{' '}
          {cart.groups.length > 1 && 'Une commande sera créée par match. '}
          <Link to="/panier">Modifier le panier</Link>
        </p>
      </section>

      <form className="card pay-form" onSubmit={pay} noValidate>
        <label className="check">
          <input
            ref={checkbox}
            type="checkbox"
            checked={accepted}
            onChange={(e) => {
              setAccepted(e.target.checked)
              setError(null)
            }}
            aria-describedby="conditions"
            aria-invalid={error && !accepted ? true : undefined}
          />
          <span>J'accepte les conditions de la démo</span>
        </label>
        <p id="conditions" className="field-hint">
          Les billets sont fictifs, sans valeur, et ne donnent accès à aucun match. Les comptes et commandes de la démo
          peuvent être effacés à tout moment.
        </p>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button pay-button" disabled={busy}>
          {busy ? 'Paiement en cours…' : `Payer (simulation) · ${formatPrice(cart.total)}`}
        </button>
      </form>
    </main>
  )
}
