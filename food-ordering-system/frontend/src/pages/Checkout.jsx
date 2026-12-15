import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/cartContext.js'
import { createOrder } from '../services/api.js'

const initialCustomer = {
  customerName: '',
  email: '',
  phone: '',
  address: '',
}

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function isValidPhone(phone) {
  if (!/^[+\d\s().-]+$/.test(phone)) {
    return false
  }

  const digits = phone.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

function Checkout() {
  const navigate = useNavigate()
  const { cartItems, totalItems, totalPrice, clearCart } = useCart()
  const [customer, setCustomer] = useState(initialCustomer)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setCustomer((currentCustomer) => ({ ...currentCustomer, [name]: value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (cartItems.length === 0) {
      setError('Your cart is empty. Add food before placing an order.')
      return
    }

    if (customer.customerName.trim().length < 2) {
      setError('Enter your full name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      setError('Enter a valid email address.')
      return
    }

    if (!isValidPhone(customer.phone.trim())) {
      setError('Enter a valid phone number with 7 to 15 digits.')
      return
    }

    if (customer.address.trim().length < 5) {
      setError('Enter a complete delivery address.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const order = await createOrder({
        ...customer,
        customerName: customer.customerName.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        items: cartItems.map((item) => ({
          foodId: item._id,
          quantity: item.quantity,
        })),
      })

      clearCart()
      navigate(`/order-success?orderId=${encodeURIComponent(order._id)}`, {
        replace: true,
        state: { order },
      })
    } catch (submitError) {
      setError(
        submitError.message ||
          'We could not place your order. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page site-shell">
        <div className="cart-empty">
          <span className="eyebrow">Checkout</span>
          <div className="cart-empty__icon" aria-hidden="true">
            🛍️
          </div>
          <h1>Your cart is empty</h1>
          <p>Add something from the menu before checking out.</p>
          <Link className="cart-primary-button" to="/menu">
            Explore the menu
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="checkout-page site-shell">
      <div className="checkout-heading">
        <span className="eyebrow">Almost there</span>
        <h1>Checkout</h1>
        <p>Tell us where to deliver your freshly made favourites.</p>
      </div>

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <section className="checkout-customer">
          <h2>Customer information</h2>
          <div className="checkout-fields">
            <label className="checkout-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                name="customerName"
                value={customer.customerName}
                onChange={handleChange}
                minLength={2}
                required
              />
            </label>

            <label className="checkout-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                type="email"
                name="email"
                value={customer.email}
                onChange={handleChange}
                required
              />
            </label>

            <label className="checkout-field">
              <span>Phone number</span>
              <input
                autoComplete="tel"
                type="tel"
                name="phone"
                value={customer.phone}
                onChange={handleChange}
                pattern="[+0-9() .-]{7,24}"
                title="Use 7 to 15 digits; spaces, +, parentheses, dots, and hyphens are allowed."
                required
              />
            </label>

            <label className="checkout-field checkout-field--full">
              <span>Delivery address</span>
              <textarea
                autoComplete="street-address"
                name="address"
                value={customer.address}
                onChange={handleChange}
                minLength={5}
                rows={4}
                required
              />
            </label>
          </div>

          {error && (
            <p className="checkout-error" role="alert">
              {error}
            </p>
          )}
        </section>

        <aside className="checkout-summary">
          <h2>Order summary</h2>
          <div className="checkout-summary__items">
            {cartItems.map((item) => (
              <div className="checkout-summary__item" key={item._id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {formatPrice(item.price)} × {item.quantity}
                  </span>
                </div>
                <strong>
                  {formatPrice(Number(item.price) * item.quantity)}
                </strong>
              </div>
            ))}
          </div>
          <div className="checkout-summary__total">
            <span>Estimated total ({totalItems} items)</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <p className="checkout-summary__note">
            The final total is calculated using current menu prices when your
            order is placed.
          </p>
          <button
            className="cart-checkout-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Placing order...' : 'Place Order'}
          </button>
          <Link className="checkout-back-link" to="/cart">
            Back to cart
          </Link>
        </aside>
      </form>
    </main>
  )
}

export default Checkout
