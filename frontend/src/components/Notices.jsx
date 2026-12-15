import { Link } from 'react-router-dom'
import { useNotices } from '../session/contexts.js'

// Zone d'annonces sous l'en-tête. Elle existe toujours, vide ou non, pour que les lecteurs d'écran la suivent.
export function Notices() {
  const { notices, dismiss } = useNotices()
  return (
    <div className="notices" aria-live="polite">
      {notices.map((n) => (
        <div key={n.id} className={`notice ${n.type}`} role={n.type === 'erreur' ? 'alert' : 'status'}>
          <p>
            {n.text}
            {n.link && (
              <>
                {' '}
                <Link to={n.link.to} onClick={() => dismiss(n.id)}>
                  {n.link.label}
                </Link>
              </>
            )}
          </p>
          <button type="button" className="notice-close" aria-label="Fermer l'annonce" onClick={() => dismiss(n.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
