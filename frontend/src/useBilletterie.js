import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api.js'
import { applySeatState, buildBlocks, simulateSales } from './stadium/data.js'

const REFRESH_MS = 15000 // l'état des places est relu toutes les 15 secondes

// Données de billetterie d'un stade : matchs, places prises, panier.
// Si l'API ne répond pas, on passe en mode démo hors ligne avec des ventes simulées.
export function useBilletterie(stadium) {
  const [online, setOnline] = useState(null) // null : on ne sait pas encore
  const [matches, setMatches] = useState([])
  const [chosenId, setChosenId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [etat, setEtat] = useState(null)
  const [cart, setCart] = useState([]) // [{ place, deadline }]
  const [message, setMessage] = useState(null)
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

  const baseBlocks = useMemo(() => buildBlocks(stadium), [stadium])
  const blocks = useMemo(() => {
    if (online === false) return simulateSales(baseBlocks)
    // l'état reçu doit être celui de ce stade (il change avec le match)
    if (!etat || detail?.stade.id !== stadium.id) return baseBlocks
    return applySeatState(baseBlocks, etat)
  }, [online, baseBlocks, etat, detail, stadium])

  const flash = useCallback((text) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 4000)
  }, [])

  const hold = useCallback(
    async (place) => {
      try {
        await api.bloquer(matchId, place)
      } catch (error) {
        flash(error.message)
      }
      await refresh().catch(() => {})
    },
    [matchId, refresh, flash],
  )

  const release = useCallback(
    async (place) => {
      try {
        await api.liberer(matchId, place)
      } catch (error) {
        flash(error.message)
      }
      await refresh().catch(() => {})
    },
    [matchId, refresh, flash],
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
    chooseMatch: setChosenId,
    blocks,
    categories,
    cart,
    hold,
    release,
    message,
  }
}
