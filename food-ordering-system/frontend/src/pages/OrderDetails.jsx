import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrderById } from '../services/api.js'

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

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

function OrderDetails() {
  const { id } = useParams()
  const [request, setRequest] = useState({
    orderId: null,
    order: null,
    error: '',
  })
  const isLoading = request.orderId !== id
  const order = isLoading ? null : request.order
  const error = isLoading ? '' : request.error

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    getOrderById(id, { signal })
      .then((fetchedOrder) => {
        if (!signal.aborted) {
          setRequest({ orderId: id, order: fetchedOrder, error: '' })
        }
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError' && !signal.aborted) {
          setRequest({
            orderId: id,
            order: null,
            error: loadError.message || 'We could not load this order.',
          })
        }
      })

    return () => controller.abort()
  }, [id])

  return (
    <main className="order-details-page site-shell">
      <Link className="order-back-link" to="/orders">
        ← Back to order history
      </Link>

      {isLoading ? (
        <p className="orders-message" role="status">
          Loading order details…
        </p>
      ) : error ? (
        <section className="order-details-error" role="alert">
          <span className="eyebrow">Order unavailable</span>
          <h1>We couldn’t find that order</h1>
          <p>{error}</p>
          <Link className="cart-primary-button" to="/orders">
            Return to order history
          </Link>
        </section>
      ) : order ? (
        <>
          <div className="order-details-heading">
            <div>
              <span className="eyebrow">Order details</span>
              <h1>Your order</h1>
            </div>
            <span className="order-status">{order.status || 'Placed'}</span>
          </div>

          <section className="order-details-grid">
            <article className="order-details-panel">
              <h2>Customer details</h2>
              <dl className="order-details-list">
                <div>
                  <dt>Name</dt>
                  <dd>{order.customerName}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{order.email}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{order.phone}</dd>
                </div>
                <div>
                  <dt>Delivery address</dt>
                  <dd>{order.address}</dd>
                </div>
              </dl>
            </article>

            <article className="order-details-panel">
              <h2>Order information</h2>
              <dl className="order-details-list">
                <div>
                  <dt>Order ID</dt>
                  <dd className="order-details-id">{order._id}</dd>
                </div>
                <div>
                  <dt>Order date</dt>
                  <dd>{formatOrderDate(order.createdAt)}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{order.status || 'Placed'}</dd>
                </div>
              </dl>
            </article>
          </section>

          <section className="order-details-panel order-items-panel">
            <h2>Ordered items</h2>
            <div className="order-items-list">
              {(order.items || []).map((item, index) => (
                <article
                  className="order-item-row"
                  key={`${item.foodId || item.name}-${index}`}
                >
                  <div className="order-item-row__name">
                    <strong>{item.name}</strong>
                    <span>
                      {formatPrice(item.price)} × {item.quantity}
                    </span>
                  </div>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </article>
              ))}
            </div>
            <div className="order-total">
              <span>Total amount</span>
              <strong>{formatPrice(order.totalAmount)}</strong>
            </div>
          </section>
        </>
      ) : null}
    </main>
  )
}

export default OrderDetails
