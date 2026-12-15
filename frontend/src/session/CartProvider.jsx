import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api.js'
import { matchName } from '../format.js'
import { CartContext, useAccount, useNotices } from './contexts.js'

const REFRESH_MS = 15000 // le panier est relu toutes les 15 secondes

const keyOf = (matchId, place) => `${matchId}|${place}`

// Le panier : toutes les places bloquées de la session, tous matchs confondus (GET /panier).
// Une place dont le délai est écoulé disparaît toute seule, avec une annonce.
export function CartProvider({ children }) {
  const { user } = useAccount()
  const { notify } = useNotices()
  const [items, setItems] = useState([]) // [{ match, place, bloc, rang, numero, tribune, categorie, prix, deadline, key }]
  const [status, setStatus] = useState('chargement') // 'pret' ou 'indisponible'
  const [expirations, setExpirations] = useState(0) // augmente à chaque place expirée
  const current = useRef([])
  const expected = useRef(new Set()) // places retirées ou payées par l'utilisateur : pas d'annonce

  const announceExpired = useCallback(
    (gone) => {
      if (!gone.length) return
      const text =
        gone.length === 1
          ? `Temps écoulé : la place ${gone[0].place} (${matchName(gone[0].match)}) a été retirée de votre panier.`
          : `Temps écoulé : ${gone.length} places ont été retirées de votre panier.`
      notify(text, { type: 'info' })
      setExpirations((n) => n + 1)
    },
    [notify],
  )

  const apply = useCallback((next, silent) => {
    const keys = new Set(next.map((i) => i.key))
    const vanished = current.current.filter((i) => !keys.has(i.key))
    const gone = vanished.filter((i) => !expected.current.has(i.key))
    for (const item of vanished) expected.current.delete(item.key)
    current.current = next
    setItems(next)
    setStatus('pret')
    return silent ? [] : gone
  }, [])

  // silent : après une connexion, une déconnexion ou un paiement, des places peuvent partir sans annonce
  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      try {
        const data = await api.panier()
        const now = Date.now()
        const next = data.matchs.flatMap((group) =>
          group.places
            .filter((p) => p.expire_dans > 1)
            .map((p) => ({
              ...p,
              match: group.match,
              key: keyOf(group.match.id, p.place),
              deadline: now + p.expire_dans * 1000,
            })),
        )
        announceExpired(apply(next, silent))
      } catch {
        setStatus('indisponible')
      }
    },
    [apply, announceExpired],
  )

  // au chargement, puis à chaque connexion ou déconnexion (la session change)
  useEffect(() => {
    if (user === undefined) return undefined
    const first = setTimeout(() => refresh({ silent: true }), 0)
    return () => clearTimeout(first)
  }, [user, refresh])

  // relecture régulière, et au retour sur l'onglet
  useEffect(() => {
    const timer = setInterval(() => refresh(), REFRESH_MS)
    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  // une place arrivée au bout de ses 10 minutes quitte le panier sans attendre la relecture
  const hasItems = items.length > 0
  useEffect(() => {
    if (!hasItems) return undefined
    const timer = setInterval(() => {
      const now = Date.now()
      const gone = current.current.filter((i) => i.deadline <= now)
      if (!gone.length) return
      current.current = current.current.filter((i) => i.deadline > now)
      setItems(current.current)
      announceExpired(gone)
      setTimeout(() => refresh({ silent: true }), 1500)
    }, 1000)
    return () => clearInterval(timer)
  }, [hasItems, announceExpired, refresh])

  // Retirer une place du panier (la libérer)
  const remove = useCallback(
    async (matchId, place) => {
      const key = keyOf(matchId, place)
      expected.current.add(key)
      try {
        await api.liberer(matchId, place)
      } catch (error) {
        expected.current.delete(key)
        notify(error.message, { type: 'erreur' })
      }
      await refresh()
    },
    [refresh, notify],
  )

  // Payer tout le panier (paiement simulé) : renvoie les commandes créées
  const pay = useCallback(async () => {
    const keys = current.current.map((i) => i.key)
    for (const key of keys) expected.current.add(key)
    try {
      return await api.payerPanier()
    } catch (error) {
      for (const key of keys) expected.current.delete(key)
      throw error
    } finally {
      await refresh()
    }
  }, [refresh])

  const value = useMemo(() => {
    const groups = new Map()
    for (const item of items) {
      if (!groups.has(item.match.id)) groups.set(item.match.id, { match: item.match, places: [] })
      groups.get(item.match.id).places.push(item)
    }
    return {
      status,
      items,
      groups: [...groups.values()],
      count: items.length,
      total: items.reduce((sum, i) => sum + i.prix, 0),
      nextDeadline: items.length ? Math.min(...items.map((i) => i.deadline)) : null,
      expirations,
      refresh,
      remove,
      pay,
    }
  }, [status, items, expirations, refresh, remove, pay])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
