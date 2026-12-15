import { formatPrice } from '../format.js'
import { CATEGORIES, STATUS_COLORS } from '../stadium/data.js'

export const MAX_SEATS = 6 // par match et par panier, comme l'API

// Choix des places : filtre par catégorie (puces avec prix et places libres), légende des états,
// nombre de places et bouton « Meilleures places libres ».
export function SeatChoice({ prices, free, filter, onFilter, count, onCount, onBest, cartCount }) {
  return (
    <>
      <div className="chips" role="group" aria-label="Filtrer par catégorie">
        <button type="button" className="chip all" aria-pressed={filter === null} onClick={() => onFilter(null)}>
          Toutes les catégories
        </button>
        {Object.entries(CATEGORIES).map(([key, category]) => (
          <button
            key={key}
            type="button"
            className="chip"
            aria-pressed={filter === key}
            onClick={() => onFilter(filter === key ? null : key)}
          >
            <span className="dot" style={{ background: category.color }} aria-hidden="true" />
            <span className="grow">{category.label}</span>
            <span className="price">{formatPrice(prices[key])}</span>
            <span className="muted free">{(free[key] ?? 0).toLocaleString('fr-FR')} libres</span>
          </button>
        ))}
      </div>

      <ul className="statuses">
        <li>
          <span className="dot" style={{ background: STATUS_COLORS.reserved }} aria-hidden="true" />
          Déjà prise
        </li>
        <li>
          <span className="dot" style={{ background: STATUS_COLORS.mine }} aria-hidden="true" />
          Bloquée pour vous
          {cartCount > 0 && <span className="muted"> · {cartCount} dans le panier</span>}
        </li>
        <li>
          <span className="dot" style={{ background: STATUS_COLORS.selected }} aria-hidden="true" />
          Choisie
        </li>
      </ul>

      <div className="best">
        <label>
          <span>Nombre de places</span>
          <select value={count} onChange={(e) => onCount(Number(e.target.value))}>
            {Array.from({ length: MAX_SEATS }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="best-button" onClick={onBest}>
          Meilleures places libres
        </button>
      </div>
    </>
  )
}
