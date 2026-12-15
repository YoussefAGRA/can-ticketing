// Contextes partagés par toutes les pages : compte connecté, panier (tous matchs) et annonces.
import { createContext, useContext } from 'react'

export const AccountContext = createContext(null)
export const CartContext = createContext(null)
export const NoticesContext = createContext(null)

export const useAccount = () => useContext(AccountContext)
export const useCart = () => useContext(CartContext)
export const useNotices = () => useContext(NoticesContext)
