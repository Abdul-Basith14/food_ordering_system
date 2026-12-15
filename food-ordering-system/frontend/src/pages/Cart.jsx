import { Link } from 'react-router-dom'
import { useCart } from '../context/cartContext.js'

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function Cart() {
  const {
    cartItems,
    totalItems,
    totalPrice,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart()

  if (cartItems.length === 0) {
    return (
      <main className="cart-page site-shell">
        <div className="cart-empty">
          <span className="eyebrow">Your bag</span>
          <div className="cart-empty__icon" aria-hidden="true">
            🛍️
          </div>
          <h1>Your cart is empty</h1>
          <p>There’s nothing delicious in here just yet.</p>
          <Link className="cart-primary-button" to="/menu">
            Explore the menu
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="cart-page site-shell">
      <div className="cart-heading">
        <div>
          <span className="eyebrow">Your picks</span>
          <h1>Your cart</h1>
        </div>
        <Link className="cart-continue-link" to="/menu">
          Continue shopping <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="cart-layout">
        <section className="cart-items" aria-label="Items in your cart">
          {cartItems.map((item) => (
            <article className="cart-item" key={item._id}>
              <img
                className="cart-item__image"
                src={item.image || '/food-placeholder.svg'}
                alt={item.image ? item.name : 'Food image placeholder'}
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = '/food-placeholder.svg'
                }}
              />

              <div className="cart-item__details">
                <span className="cart-item__category">{item.category}</span>
                <h2>{item.name}</h2>
                <p className="cart-item__unit-price">
                  {formatPrice(item.price)} <span>each</span>
                </p>
                <button
                  className="cart-item__remove"
                  type="button"
                  onClick={() => removeFromCart(item._id)}
                >
                  Remove
                </button>
              </div>

              <div className="cart-item__actions">
                <div
                  className="quantity-control"
                  aria-label={`Quantity for ${item.name}`}
                >
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name} quantity`}
                    onClick={() => decreaseQuantity(item._id)}
                  >
                    −
                  </button>
                  <span aria-live="polite">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name} quantity`}
                    onClick={() => increaseQuantity(item._id)}
                  >
                    +
                  </button>
                </div>
                <strong className="cart-item__subtotal">
                  {formatPrice(Number(item.price) * item.quantity)}
                </strong>
              </div>
            </article>
          ))}
        </section>

        <aside className="cart-summary" aria-label="Cart summary">
          <h2>Order summary</h2>
          <div className="cart-summary__row">
            <span>Items</span>
            <span>{totalItems}</span>
          </div>
          <div className="cart-summary__row cart-summary__row--total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <Link className="cart-checkout-button" to="/checkout">
            Proceed to Checkout
          </Link>
          <button className="cart-clear-button" type="button" onClick={clearCart}>
            Clear Cart
          </button>
        </aside>
      </div>
    </main>
  )
}

export default Cart
