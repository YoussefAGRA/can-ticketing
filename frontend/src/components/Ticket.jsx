import { formatLongDate, formatPrice } from '../format.js'
import { CATEGORIES } from '../stadium/categories.js'
import { QrCode } from './QrCode.jsx'

// Contenu du QR code : aucune donnée personnelle, seulement la commande, la place et le match
const ticketCode = (order, place) => `ESTADIOSO|${order.reference}|${place.place}|${order.match.id}`

// Un e-billet : une place d'une commande
export function Ticket({ order, place }) {
  const { match } = order
  const color = CATEGORIES[place.categorie]?.color ?? '#999'
  const stand = place.tribune.replace(/^Tribune /, '')
  return (
    <article
      className="ticket"
      style={{ '--category': color }}
      aria-label={`E-billet ${match.domicile.nom} – ${match.exterieur.nom}, ${place.tribune}, bloc ${place.bloc}, rang ${place.rang}, place ${place.numero}`}
    >
      <div className="ticket-main">
        <p className="ticket-top">
          <span className="ticket-brand">ESTADIOSO · E-billet</span>
          <span className="ticket-category">{place.categorie_libelle}</span>
        </p>
        <h3 className="ticket-match">
          <span className="team" style={{ '--team': match.domicile.couleur }}>
            {match.domicile.nom}
          </span>{' '}
          –{' '}
          <span className="team" style={{ '--team': match.exterieur.couleur }}>
            {match.exterieur.nom}
          </span>
        </h3>
        <p className="ticket-when">
          <strong>{formatLongDate(match.coup_envoi)}</strong>
          <br />
          {match.stade.nom} · {match.competition}
        </p>
        <dl className="ticket-seat">
          <div>
            <dt>Tribune</dt>
            <dd>{stand}</dd>
          </div>
          <div>
            <dt>Niveau</dt>
            <dd>{place.niveau}</dd>
          </div>
          <div>
            <dt>Bloc</dt>
            <dd>{place.bloc}</dd>
          </div>
          <div>
            <dt>Rang</dt>
            <dd>{place.rang}</dd>
          </div>
          <div>
            <dt>Place</dt>
            <dd>{place.numero}</dd>
          </div>
        </dl>
        <p className="ticket-foot">
          {place.categorie_libelle} · {formatPrice(place.prix)} · Commande <strong>{order.reference}</strong>
        </p>
      </div>
      <div className="ticket-stub">
        <QrCode
          text={ticketCode(order, place)}
          label={`QR code du billet ${place.place}, commande ${order.reference}`}
        />
        <p className="ticket-code">{place.place}</p>
        <p className="ticket-demo">Billet de démonstration, sans valeur</p>
      </div>
    </article>
  )
}
