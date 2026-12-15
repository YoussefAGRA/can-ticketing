// Mise en forme commune : prix, dates, noms de match et de place.

export const formatPrice = (amount) => `${new Intl.NumberFormat('fr-FR').format(amount)} MAD`

// L'API renvoie « 2027-01-16 20:00:00 »
export const parseDate = (text) => new Date(text.replace(' ', 'T'))

export const formatKickoff = (text) =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parseDate(text))

export const formatLongDate = (text) =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parseDate(text))

export const matchName = (m) => `${m.domicile.nom} – ${m.exterieur.nom}`

// « Tribune Sud · Bloc 106 · Rang 10 · Place 12 » (place décrite par l'API)
export const placeLabel = (p) => `${p.tribune} · Bloc ${p.bloc} · Rang ${p.rang} · Place ${p.numero}`

export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('fr-FR')} ${n > 1 ? many : one}`

// Adresse du stade sur un match donné
export const matchLink = (m) => `/?stade=${encodeURIComponent(m.stade.id)}&match=${m.id}`
