import { useLayoutEffect, useRef } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAccount, useCart, useNotices } from '../session/contexts.js'
import { Countdown } from './Countdown.jsx'

// En-tête commun à toutes les pages : marque, panier (nombre de places et temps restant le plus court),
// mes billets, compte connecté ou « Se connecter ».
export function Header() {
  const { user, logout } = useAccount()
  const cart = useCart()
  const { notify } = useNotices()
  const location = useLocation()
  const navigate = useNavigate()
  const header = useRef(null)

  // sa hauteur sert à placer les panneaux posés sur le stade 3D
  useLayoutEffect(() => {
    const element = header.current
    const update = () =>
      document.documentElement.style.setProperty('--header-h', `${Math.round(element.getBoundingClientRect().height)}px`)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  async function onLogout() {
    try {
      await logout()
      notify('Vous êtes déconnecté.', { type: 'info' })
      navigate('/')
    } catch (error) {
      notify(error.message, { type: 'erreur' })
    }
  }

  const here = location.pathname + location.search
  const loginLink = location.pathname === '/connexion' ? '/connexion' : `/connexion?retour=${encodeURIComponent(here)}`

  return (
    <header className="site-header" ref={header}>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Link to="/" className="brand">
        ESTADIOSO <span>Prototype 3D</span>
      </Link>
      <nav className="site-nav" aria-label="Navigation principale">
        <NavLink to="/panier" className="nav-link cart-link">
          Panier
          {cart.count > 0 && (
            <>
              <span className="badge" aria-hidden="true">
                {cart.count}
              </span>
              <span className="sr-only">
                {` : ${cart.count} ${cart.count > 1 ? 'places' : 'place'}, la première expire dans`}
              </span>
              <span className="timer">
                <Countdown deadline={cart.nextDeadline} short />
              </span>
            </>
          )}
        </NavLink>
        <NavLink to="/mes-billets" className="nav-link">
          Mes billets
        </NavLink>
      </nav>
      <div className="account">
        {user ? (
          <>
            <span className="account-name" title={user.email}>
              <span className="sr-only">Connecté : </span>
              {user.nom}
            </span>
            <button type="button" className="nav-link" onClick={onLogout}>
              Se déconnecter
            </button>
          </>
        ) : (
          user === null && (
            <NavLink to={loginLink} className="nav-link">
              Se connecter
            </NavLink>
          )
        )}
      </div>
    </header>
  )
}
