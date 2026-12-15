import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

// L'heure courante, mise à jour chaque seconde (comptes à rebours)
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

// Un réglage gardé le temps de l'onglet (sessionStorage) : il survit au passage par le panier.
export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = sessionStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw)
    } catch {
      // stockage indisponible (navigation privée stricte) : valeur par défaut
    }
    return typeof initial === 'function' ? initial() : initial
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch {
      // rien à faire : le réglage ne sera simplement pas gardé
    }
  }, [key, value])
  return [value, setValue]
}

// Titre de l'onglet
export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ESTADIOSO` : 'ESTADIOSO · Billetterie 3D'
  }, [title])
}

export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

// Adresse de retour après la connexion : seulement un chemin de ce site
export function safeReturnPath(value) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/connexion')) return '/'
  return value
}
