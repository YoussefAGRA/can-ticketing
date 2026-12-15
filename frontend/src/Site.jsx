import { lazy, Suspense, useEffect, useRef } from 'react'
import { Link, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header.jsx'
import { RequireAccount } from './components/RequireAccount.jsx'
import { Notices } from './components/Notices.jsx'
import { useTitle } from './hooks.js'
import CartPage from './pages/Cart.jsx'
import ConfirmationPage from './pages/Confirmation.jsx'
import LoginPage from './pages/Login.jsx'
import MyTicketsPage from './pages/MyTickets.jsx'
import PaymentPage from './pages/Payment.jsx'
import { AccountProvider } from './session/AccountProvider.jsx'
import { CartProvider } from './session/CartProvider.jsx'
import { NoticesProvider } from './session/NoticesProvider.jsx'
import './site.css'

// Le stade 3D (three.js) n'est chargé que sur sa page
const StadiumPage = lazy(() => import('./App.jsx'))

function Layout() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)

  // À chaque changement de page : en haut, et le focus sur le contenu (lecteurs d'écran, clavier)
  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    window.scrollTo(0, 0)
    document.getElementById('contenu')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <Header />
      <Notices />
      <Suspense
        fallback={
          <main id="contenu" tabIndex={-1} className="page">
            <p className="loading">Chargement…</p>
          </main>
        }
      >
        <Outlet />
      </Suspense>
    </>
  )
}

function NotFound() {
  useTitle('Page introuvable')
  return (
    <main id="contenu" tabIndex={-1} className="page">
      <h1>Page introuvable</h1>
      <p>Cette adresse ne correspond à aucune page.</p>
      <p>
        <Link className="button" to="/">
          Voir les matchs
        </Link>
      </p>
    </main>
  )
}

export default function Site() {
  return (
    <NoticesProvider>
      <AccountProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<StadiumPage />} />
              <Route path="panier" element={<CartPage />} />
              <Route path="connexion" element={<LoginPage />} />
              <Route
                path="paiement"
                element={
                  <RequireAccount>
                    <PaymentPage />
                  </RequireAccount>
                }
              />
              <Route
                path="confirmation/:reference"
                element={
                  <RequireAccount>
                    <ConfirmationPage />
                  </RequireAccount>
                }
              />
              <Route
                path="mes-billets"
                element={
                  <RequireAccount>
                    <MyTicketsPage />
                  </RequireAccount>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </CartProvider>
      </AccountProvider>
    </NoticesProvider>
  )
}
