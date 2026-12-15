import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api.js'
import { useCart, useNotices } from './session/contexts.js'
import { applySeatState, buildBlocks, simulateSales } from './stadium/data.js'

const REFRESH_MS = 15000 // l'état des places est relu toutes les 15 secondes

// Données de billetterie d'un stade : matchs, places prises, places bloquées pour ce match.
// chosenId : le match demandé (sinon le premier match du stade).
// Si l'API ne répond pas, on passe en mode démo hors ligne avec des ventes simulées.
export function useBilletterie(stadium, chosenId) {
  const cartContext = useCart()
  const { notify } = useNotices()
  const [online, setOnline] = useState(null) // null : on ne sait pas encore
  const [matches, setMatches] = useState([])
  const [detail, setDetail] = useState(null)
  const [etat, setEtat] = useState(null)
  const [cart, setCart] = useState([]) // [{ place, deadline }] pour ce match
  const lastEtat = useRef('')

  useEffect(() => {
    api
      .matchs()
      .then((list) => {
        setMatches(list)
        setOnline(true)
      })
      .catch(() => setOnline(false))
  }, [])

  const stadiumMatches = useMemo(() => matches.filter((m) => m.stade.id === stadium.id), [matches, stadium])
  const match = stadiumMatches.find((m) => m.id === chosenId) ?? stadiumMatches[0] ?? null
  const matchId = match?.id ?? null

  const refresh = useCallback(async () => {
    if (!matchId) return
    const [info, places] = await Promise.all([api.match(matchId), api.places(matchId)])
    setDetail(info)
    // on ne redessine les sièges que si quelque chose a changé
    const signature = JSON.stringify(places.etat)
    if (signature !== lastEtat.current) {
      lastEtat.current = signature
      setEtat(places.etat)
    }
    setCart(places.mes_blocages.map((b) => ({ place: b.place, deadline: Date.now() + b.expire_dans * 1000 })))
  }, [matchId])

  useEffect(() => {
    if (!matchId) return undefined
    const first = setTimeout(() => refresh().catch(() => setOnline(false)), 0)
    const timer = setInterval(() => refresh().catch(() => {}), REFRESH_MS)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [matchId, refresh])

  // une place du panier a expiré : le stade est relu tout de suite (elle redevient libre)
  const { expirations } = cartContext
  useEffect(() => {
    if (!expirations) return undefined
    const timer = setTimeout(() => refresh().catch(() => {}), 1500)
    return () => clearTimeout(timer)
  }, [expirations, refresh])

  const baseBlocks = useMemo(() => buildBlocks(stadium), [stadium])
  const blocks = useMemo(() => {
    if (online === false) return simulateSales(baseBlocks)
    // l'état reçu doit être celui de ce stade (il change avec le match)
    if (!etat || detail?.stade.id !== stadium.id) return baseBlocks
    return applySeatState(baseBlocks, etat)
  }, [online, baseBlocks, etat, detail, stadium])

  const refreshCart = cartContext.refresh

  // Ajoute des places au panier (blocage 10 min). Tout ou rien : si une place est refusée,
  // celles qui venaient d'être bloquées sont libérées. Renvoie true si tout est bloqué.
  const hold = useCallback(
    async (places) => {
      const list = Array.isArray(places) ? places : [places]
      const done = []
      let ok = true
      try {
        for (const place of list) {
          await api.bloquer(matchId, place)
          done.push(place)
        }
        notify(
          list.length === 1
            ? `Place ${list[0]} ajoutée au panier : elle vous est réservée 10 minutes.`
            : `${list.length} places ajoutées au panier : elles vous sont réservées 10 minutes.`,
          { type: 'succes', link: { to: '/panier', label: 'Voir le panier' } },
        )
      } catch (error) {
        ok = false
        await Promise.all(done.map((place) => api.liberer(matchId, place).catch(() => {})))
        notify(done.length ? `${error.message} Aucune des places n'a été gardée.` : error.message, { type: 'erreur' })
      }
      await Promise.all([refresh().catch(() => {}), refreshCart()])
      return ok
    },
    [matchId, refresh, refreshCart, notify],
  )

  const removeFromCart = cartContext.remove
  const release = useCallback(
    async (place) => {
      await removeFromCart(matchId, place)
      await refresh().catch(() => {})
    },
    [matchId, refresh, removeFromCart],
  )

  // prix et places libres par catégorie, quand l'API les donne
  const categories = useMemo(() => {
    if (!detail || detail.id !== matchId) return null
    return Object.fromEntries(detail.categories.map((c) => [c.id, c]))
  }, [detail, matchId])

  return {
    online,
    matches: stadiumMatches,
    match,
    blocks,
    categories,
    cart,
    hold,
    release,
  }
}
