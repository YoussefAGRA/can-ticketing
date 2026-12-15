import { Navigate, useLocation } from 'react-router-dom'
import { useAccount } from '../session/contexts.js'

// Page réservée aux comptes connectés : sinon, connexion puis retour ici
export function RequireAccount({ children }) {
  const { user } = useAccount()
  const location = useLocation()
  if (user === undefined) {
    return (
      <main id="contenu" tabIndex={-1} className="page">
        <p className="loading">Chargement…</p>
      </main>
    )
  }
  if (!user) {
    const back = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/connexion?retour=${back}`} replace />
  }
  return children
}
