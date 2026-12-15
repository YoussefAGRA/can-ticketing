import { useCallback, useMemo, useRef, useState } from 'react'
import { NoticesContext } from './contexts.js'

// Annonces passagères (erreurs, confirmations, places expirées), affichées sous l'en-tête.
// notify(texte, { type: 'info' | 'succes' | 'erreur', link: { to, label } })
export function NoticesProvider({ children }) {
  const [notices, setNotices] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => setNotices((list) => list.filter((n) => n.id !== id)), [])

  const notify = useCallback(
    (text, { type = 'info', link = null } = {}) => {
      const id = nextId.current++
      // trois annonces au plus à l'écran
      setNotices((list) => [...list.slice(-2), { id, text, type, link }])
      setTimeout(() => dismiss(id), type === 'erreur' ? 9000 : 7000)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ notices, notify, dismiss }), [notices, notify, dismiss])
  return <NoticesContext.Provider value={value}>{children}</NoticesContext.Provider>
}
