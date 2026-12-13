const couponDiscounts = {
  SAVE10: 10,
  SAVE20: 20,
  WELCOME50: 50,
}

export const initialCartState = {
  items: [],
  coupon: null,
  couponFeedback: null,
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find((item) => item.id === action.product.id)
      const items = existingItem
        ? state.items.map((item) => (
          item.id === action.product.id ? { ...item, quantity: item.quantity + 1 } : item
        ))
        : [...state.items, { ...action.product, quantity: 1 }]
      return { ...state, items }
    }
    case 'REMOVE_ITEM': {
      const items = state.items.filter((item) => item.id !== action.productId)
      return items.length === 0
        ? { ...state, items, coupon: null, couponFeedback: null }
        : { ...state, items }
    }
    case 'SET_QUANTITY': {
      if (action.quantity <= 0) {
        const items = state.items.filter((item) => item.id !== action.productId)
        return items.length === 0
          ? { ...state, items, coupon: null, couponFeedback: null }
          : { ...state, items }
      }
      return {
        ...state,
        items: state.items.map((item) => (
          item.id === action.productId ? { ...item, quantity: action.quantity } : item
        )),
      }
    }
    case 'APPLY_COUPON': {
      const code = action.code.trim().toUpperCase()
      if (state.items.length === 0) {
        return {
          ...state,
          couponFeedback: { type: 'error', message: 'Add an item to your bag before applying a code.' },
        }
      }
      if (!Object.hasOwn(couponDiscounts, code)) {
        return {
          ...state,
          couponFeedback: { type: 'error', message: 'That code didn’t work. Check it and try again.' },
        }
      }
      return {
        ...state,
        coupon: { code, percent: couponDiscounts[code] },
        couponFeedback: { type: 'success', message: `${code} applied — ${couponDiscounts[code]}% off your subtotal.` },
      }
    }
    case 'CLEAR_COUPON':
      return { ...state, coupon: null, couponFeedback: null }
    default:
      return state
  }
}

export function getCartTotals(state) {
  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = state.coupon ? subtotal * (state.coupon.percent / 100) : 0
  const gst = (subtotal - discount) * 0.18
  return {
    subtotal,
    discount,
    gst,
    grandTotal: subtotal - discount + gst,
    itemCount: state.items.reduce((sum, item) => sum + item.quantity, 0),
  }
}
