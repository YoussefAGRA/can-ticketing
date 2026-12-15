import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { AccountContext } from './contexts.js'

// Le compte connecté. user : undefined pendant le chargement, null si personne n'est connecté.
export function AccountProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    let active = true
    api
      .moi()
      .then((data) => active && setUser(data.utilisateur))
      .catch(() => active && setUser(null))
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api.connexion(email, password)
    setUser(data.utilisateur)
    return data.utilisateur
  }, [])

  const register = useCallback(async (name, email, password) => {
    const data = await api.inscription(name, email, password)
    setUser(data.utilisateur)
    return data.utilisateur
  }, [])

  const logout = useCallback(async () => {
    await api.deconnexion()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout])
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}
