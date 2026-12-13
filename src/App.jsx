import { useMemo, useState } from 'react'
import { useCart } from './context/useCart.js'
import { getCartTotals } from './context/cartReducer.js'
import { products, categories } from './data/products.js'
import './App.css'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})
const currentYear = new Date().getFullYear()

function BagIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 8h14l1 13H4L5 8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function ProductCard({ product, quantity }) {
  const { dispatch } = useCart()

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img className="product-image" src={product.image} alt={product.title} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          className={`quick-add${quantity ? ' quick-add--added' : ''}`}
          type="button"
          aria-label={`Add ${product.title} to cart`}
          onClick={() => dispatch({ type: 'ADD_ITEM', product })}
        >
          {quantity ? `In bag · ${quantity}` : '＋ Add'}
        </button>
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <div className="product-name-row">
          <h3>{product.title}</h3>
          <span className="product-rating" aria-label={`${product.rating} out of 5 stars`}>
            <span aria-hidden="true">★</span> {product.rating}
          </span>
        </div>
        <p className="product-price">{currency.format(product.price)}</p>
      </div>
    </article>
  )
}

function CartLine({ item }) {
  const { dispatch } = useCart()

  return (
    <li className="cart-line">
      <img className="cart-line-image" src={item.image} alt="" />
      <div className="cart-line-detail">
        <div className="cart-line-heading">
          <div>
            <h3>{item.title}</h3>
            <span>{currency.format(item.price)}</span>
          </div>
          <button
            type="button"
            className="remove-button"
            aria-label={`Remove ${item.title} from cart`}
            onClick={() => dispatch({ type: 'REMOVE_ITEM', productId: item.id })}
          >
            Remove
          </button>
        </div>
        <div className="quantity-row">
          <div className="quantity-control" aria-label={`Quantity of ${item.title}`}>
            <button
              type="button"
              aria-label={`Decrease ${item.title} quantity`}
              onClick={() => dispatch({ type: 'SET_QUANTITY', productId: item.id, quantity: item.quantity - 1 })}
            >
              −
            </button>
            <span aria-live="polite">{item.quantity}</span>
            <button
              type="button"
              aria-label={`Increase ${item.title} quantity`}
              onClick={() => dispatch({ type: 'SET_QUANTITY', productId: item.id, quantity: item.quantity + 1 })}
            >
              +
            </button>
          </div>
          <strong>{currency.format(item.price * item.quantity)}</strong>
        </div>
      </div>
    </li>
  )
}

function CartPanel() {
  const { state, dispatch } = useCart()
  const totals = getCartTotals(state)
  const [couponInput, setCouponInput] = useState('')

  const applyCoupon = (event) => {
    event.preventDefault()
    dispatch({ type: 'APPLY_COUPON', code: couponInput })
  }

  return (
    <aside className="cart-panel" id="cart" aria-labelledby="cart-title">
      <div className="panel-title-row">
        <div>
          <span className="eyebrow">YOUR SELECTION</span>
          <h2 id="cart-title">Shopping bag</h2>
        </div>
        <span className="item-count">{totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}</span>
      </div>

      {state.items.length === 0 ? (
        <div className="empty-cart">
          <span className="empty-bag-icon"><BagIcon /></span>
          <h3>Your bag is taking a break</h3>
          <p>Find something you love and it’ll show up here.</p>
          <a href="#shop" className="text-link">Explore the collection <span aria-hidden="true">→</span></a>
        </div>
      ) : (
        <>
          <ul className="cart-items">
            {state.items.map((item) => <CartLine key={item.id} item={item} />)}
          </ul>

          <form className="coupon-form" onSubmit={applyCoupon}>
            <label htmlFor="coupon-code">Promo code</label>
            <div className="coupon-input-row">
              <input
                id="coupon-code"
                value={couponInput}
                onChange={(event) => setCouponInput(event.target.value)}
                placeholder="Try SAVE10"
                autoComplete="off"
                aria-describedby={state.couponFeedback ? 'coupon-feedback' : undefined}
              />
              <button type="submit">Apply</button>
            </div>
            {state.couponFeedback && (
              <p
                id="coupon-feedback"
                className={`coupon-feedback${state.couponFeedback.type === 'success' ? ' coupon-feedback--success' : ''}`}
                role="status"
              >
                {state.couponFeedback.message}
              </p>
            )}
            <p className="coupon-hint">SAVE10 · SAVE20 · WELCOME50</p>
          </form>

          <div className="bill-summary" aria-live="polite">
            <div><span>Subtotal</span><span>{currency.format(totals.subtotal)}</span></div>
            <div className="discount-row">
              <span>Coupon discount{state.coupon ? ` (${state.coupon.code})` : ''}</span>
              <span>{totals.discount > 0 ? `− ${currency.format(totals.discount)}` : currency.format(0)}</span>
            </div>
            <div><span>GST <span className="tax-rate">(18%)</span></span><span>{currency.format(totals.gst)}</span></div>
            <div className="grand-total"><strong>Total</strong><strong>{currency.format(totals.grandTotal)}</strong></div>
          </div>
          <p className="checkout-note"><span aria-hidden="true">✦</span> Good things, thoughtfully delivered.</p>
        </>
      )}
    </aside>
  )
}

function App() {
  const [activeCategory, setActiveCategory] = useState('All')
  const { state } = useCart()
  const itemCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items],
  )
  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter((product) => product.category === activeCategory)

  return (
    <div className="app-shell">
      <header className="site-header">
        <a href="#top" className="wordmark" aria-label="Forma home">forma<span>.</span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#shop">Shop</a>
          <a href="#story">Our story</a>
        </nav>
        <a className="header-bag" href="#cart" aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}>
          <BagIcon />
          <span>Bag</span>
          <span className="bag-count">{itemCount}</span>
        </a>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> THE EVERYDAY EDIT · NO. 05</span>
            <h1 id="hero-title">A little more<br /><em>you, every day.</em></h1>
            <p>Considered pieces for the way you actually live. Made to feel good, and made to last.</p>
            <a className="hero-link" href="#shop">Shop the edit <span aria-hidden="true">↘</span></a>
          </div>
          <div className="hero-art" role="img" aria-label="Sunlit still life with everyday essentials">
            <div className="hero-art-caption"><span>01 / 04</span><span>Objects for living</span></div>
          </div>
          <div className="hero-index">EST. MMXXIV <span>✳</span> MADE WITH INTENTION</div>
        </section>

        <section className="shop-section" id="shop" aria-labelledby="shop-title">
          <div className="shop-intro">
            <div>
              <span className="eyebrow">GOOD DESIGN, GOOD DAYS</span>
              <h2 id="shop-title">The considered edit<span>.</span></h2>
            </div>
            <p>Small details. Better rituals.<br />Meet your new everyday favourites.</p>
          </div>

          <div className="shop-toolbar">
            <div className="category-list" role="group" aria-label="Filter products by category">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={activeCategory === category ? 'category-button is-active' : 'category-button'}
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <span className="results-count">0{filteredProducts.length} PIECES</span>
          </div>

          <div className="store-layout">
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantity={state.items.find((item) => item.id === product.id)?.quantity ?? 0}
                />
              ))}
            </div>
            <CartPanel />
          </div>
        </section>
      </main>

      <footer className="site-footer" id="story">
        <a href="#top" className="wordmark footer-wordmark">forma<span>.</span></a>
        <p>Thoughtful things for everyday living.</p>
        <span>© {currentYear} FORMA STUDIO</span>
      </footer>
    </div>
  )
}

export default App
