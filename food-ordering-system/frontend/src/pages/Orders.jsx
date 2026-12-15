import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../services/api.js'

function formatOrderDate(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function getItemCount(items) {
  return Array.isArray(items)
    ? items.reduce((total, item) => total + (Number(item.quantity) || 0), 0)
    : 0
}

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshVersion, setRefreshVersion] = useState(0)

  function refreshOrders() {
    setIsLoading(true)
    setError('')
    setRefreshVersion((version) => version + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    getOrders({ signal })
      .then((fetchedOrders) => {
        const newestFirst = [...fetchedOrders].sort((first, second) => {
          const firstDate = Date.parse(first.createdAt)
          const secondDate = Date.parse(second.createdAt)
          return (Number.isNaN(secondDate) ? 0 : secondDate) -
            (Number.isNaN(firstDate) ? 0 : firstDate)
        })

        if (!signal.aborted) {
          setOrders(newestFirst)
          setError('')
        }
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError' && !signal.aborted) {
          setError(loadError.message || 'We could not load your order history.')
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [refreshVersion])

  return (
    <main className="orders-page site-shell">
      <div className="orders-heading">
        <div>
          <span className="eyebrow">Your Foodie activity</span>
          <h1>Order history</h1>
          <p>Keep track of the meals you have ordered.</p>
        </div>
        <button
          className="orders-refresh"
          type="button"
          onClick={refreshOrders}
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {isLoading ? (
        <p className="orders-message" role="status">
          Loading your orders…
        </p>
      ) : error ? (
        <div className="orders-message orders-message--error" role="alert">
          <p>{error}</p>
          <button type="button" className="orders-retry" onClick={refreshOrders}>
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="orders-empty">
          <div className="placeholder-page__icon" aria-hidden="true">
            🧾
          </div>
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <Link className="cart-primary-button" to="/menu">
            Explore the menu
          </Link>
        </div>
      ) : (
        <section className="orders-list" aria-label="Previous orders">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card__main">
                <div className="order-card__heading">
                  <div>
                    <span className="order-card__label">Order ID</span>
                    <code>{order._id}</code>
                  </div>
                  <span className="order-status">
                    {order.status || 'Placed'}
                  </span>
                </div>

                <div className="order-card__facts">
                  <div>
                    <span className="order-card__label">Customer</span>
                    <strong>{order.customerName}</strong>
                  </div>
                  <div>
                    <span className="order-card__label">Date</span>
                    <time dateTime={order.createdAt}>
                      {formatOrderDate(order.createdAt)}
                    </time>
                  </div>
                  <div>
                    <span className="order-card__label">Items</span>
                    <strong>{getItemCount(order.items)}</strong>
                  </div>
                  <div>
                    <span className="order-card__label">Total</span>
                    <strong>{formatPrice(order.totalAmount)}</strong>
                  </div>
                </div>
              </div>

              <Link
                className="order-card__link"
                to={`/orders/${encodeURIComponent(order._id)}`}
                aria-label={`View details for order ${order._id}`}
              >
                View Details <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

export default Orders
