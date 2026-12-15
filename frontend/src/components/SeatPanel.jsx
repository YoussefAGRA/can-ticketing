import { Link } from 'react-router-dom'
import { formatPrice } from '../format.js'
import { seatRange } from '../seating.js'
import { CATEGORIES, isTaken } from '../stadium/data.js'
import { Countdown } from './Countdown.jsx'

function SeatInfo({ info, price }) {
  const { seat, block } = info
  const category = CATEGORIES[block.category]
  return (
    <>
      <h2>{block.label}</h2>
      <p>
        Rang {seat.row} · Place {seat.number}
      </p>
      <p>
        <span className="dot" style={{ background: category.color }} />
        {category.label} · {formatPrice(price)}
      </p>
    </>
  )
}

// Panneau de la place choisie (ou des places proposées), avec ses actions.
// in3d : la caméra est à la place choisie (stade 3D) ; sinon plan 2D.
export function SeatPanel({
  current,
  proposed,
  hovered,
  priceOf,
  cart,
  online,
  in3d,
  className = 'panel seat',
  onHold,
  onRelease,
  onBack,
  onViewIn3d,
}) {
  const lookAround = in3d && <p className="muted">Glissez pour regarder autour de vous · Échap pour revenir</p>
  const backLabel = in3d ? 'Retour au stade' : 'Fermer'

  if (proposed) {
    const { block, seats } = proposed
    const category = CATEGORIES[block.category]
    const price = priceOf(block.category)
    const allFree = seats.every((s) => s.status === 'libre')
    const allMine = seats.every((s) => s.status === 'moi')
    const entry = allMine && cart.find((c) => c.place === seats[0].id)
    return (
      <aside className={className} aria-label="Places proposées">
        <p className="eyebrow">
          {seats.length > 1 ? `${seats.length} places côte à côte` : 'Meilleure place libre'}
          {in3d && ' · vue depuis la première'}
        </p>
        <h2>{block.label}</h2>
        <p>
          Rang {seats[0].row} · {seatRange(seats)}
        </p>
        <p>
          <span className="dot" style={{ background: category.color }} />
          {category.label} · {seats.length > 1 && `${seats.length} × `}
          {formatPrice(price)}
          {seats.length > 1 && ` = ${formatPrice(price * seats.length)}`}
        </p>
        {allMine && (
          <p className="status mine">
            Bloquées pour vous{entry && <> · encore <Countdown deadline={entry.deadline} /></>} ·{' '}
            <Link to="/panier">Voir le panier</Link>
          </p>
        )}
        {!allFree && !allMine && (
          <p className="status reserved">Une de ces places vient d'être prise. Relancez la recherche.</p>
        )}
        {lookAround}
        {online && allFree && (
          <button type="button" onClick={() => onHold(seats.map((s) => s.id))}>
            Bloquer ces places
          </button>
        )}
        {online === false && <p className="muted">Mode hors ligne : impossible de bloquer des places.</p>}
        <button type="button" className="secondary" onClick={onBack}>
          {backLabel}
        </button>
      </aside>
    )
  }

  if (current) {
    const entry = cart.find((c) => c.place === current.seat.id)
    return (
      <aside className={className} aria-label="Place choisie">
        <p className="eyebrow">{in3d ? 'Vue depuis votre place' : 'Place choisie'}</p>
        <SeatInfo info={current} price={priceOf(current.block.category)} />
        {current.seat.status === 'moi' && (
          <p className="status mine">
            Bloquée pour vous{entry && <> · encore <Countdown deadline={entry.deadline} /></>} ·{' '}
            <Link to="/panier">Voir le panier</Link>
          </p>
        )}
        {current.seat.status === 'libre' && <p className="status free">Libre</p>}
        {isTaken(current.seat) && <p className="status reserved">Cette place vient d'être prise.</p>}
        {lookAround}
        {online && current.seat.status === 'libre' && (
          <button type="button" onClick={() => onHold([current.seat.id])}>
            Ajouter au panier <span className="button-note">(bloquée 10 min)</span>
          </button>
        )}
        {online && current.seat.status === 'moi' && (
          <button type="button" className="secondary" onClick={() => onRelease(current.seat.id)}>
            Retirer du panier
          </button>
        )}
        {onViewIn3d && (
          <button type="button" className="secondary" onClick={onViewIn3d}>
            Voir depuis cette place (3D)
          </button>
        )}
        <button type="button" className="secondary" onClick={onBack}>
          {backLabel}
        </button>
      </aside>
    )
  }

  if (hovered) {
    return (
      <aside className={className}>
        <SeatInfo info={hovered} price={priceOf(hovered.block.category)} />
        <p className={isTaken(hovered.seat) ? 'status reserved' : 'status free'}>
          {isTaken(hovered.seat)
            ? 'Déjà prise'
            : hovered.seat.status === 'moi'
              ? 'Bloquée pour vous · cliquez pour la voir'
              : 'Libre · cliquez pour voir depuis cette place'}
        </p>
      </aside>
    )
  }

  return null
}
