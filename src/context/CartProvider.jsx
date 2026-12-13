import { useMemo, useReducer } from 'react'
import { CartContext } from './cartContext.js'
import { cartReducer, initialCartState } from './cartReducer.js'

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState)
  const value = useMemo(() => ({ state, dispatch }), [state])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
