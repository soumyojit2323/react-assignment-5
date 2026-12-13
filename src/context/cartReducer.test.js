import assert from 'node:assert/strict'
import test from 'node:test'
import { cartReducer, getCartTotals, initialCartState } from './cartReducer.js'

const mug = { id: 'mug', title: 'Stoneware mug', price: 1200 }

test('adding a product increments its quantity and zero removes it', () => {
  let state = cartReducer(initialCartState, { type: 'ADD_ITEM', product: mug })
  state = cartReducer(state, { type: 'ADD_ITEM', product: mug })
  assert.equal(state.items[0].quantity, 2)

  state = cartReducer(state, { type: 'SET_QUANTITY', productId: mug.id, quantity: 0 })
  assert.deepEqual(state.items, [])
})

test('coupon validation and GST totals use the discounted subtotal', () => {
  let state = cartReducer(initialCartState, { type: 'ADD_ITEM', product: mug })
  state = cartReducer(state, { type: 'APPLY_COUPON', code: 'save10' })
  assert.deepEqual(getCartTotals(state), {
    subtotal: 1200,
    discount: 120,
    gst: 194.4,
    grandTotal: 1274.4,
    itemCount: 1,
  })

  const invalidState = cartReducer(state, { type: 'APPLY_COUPON', code: 'constructor' })
  assert.equal(invalidState.coupon.code, 'SAVE10')
  assert.equal(invalidState.couponFeedback.type, 'error')
})

test('removing the final item clears its coupon', () => {
  let state = cartReducer(initialCartState, { type: 'ADD_ITEM', product: mug })
  state = cartReducer(state, { type: 'APPLY_COUPON', code: 'SAVE20' })
  state = cartReducer(state, { type: 'REMOVE_ITEM', productId: mug.id })

  assert.equal(state.coupon, null)
  assert.equal(state.couponFeedback, null)
})
