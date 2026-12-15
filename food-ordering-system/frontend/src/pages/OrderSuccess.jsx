import { Link, useLocation, useSearchParams } from 'react-router-dom'

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function OrderSuccess() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const order = location.state?.order
  const orderId = order?._id || searchParams.get('orderId')
  const isConfirmed = Boolean(orderId)

  return (
    <main className="order-success-page site-shell">
      <div className="order-success">
        <div
          className={`order-success__icon${isConfirmed ? '' : ' order-success__icon--missing'}`}
          aria-hidden="true"
        >
          {isConfirmed ? '✓' : '!'}
        </div>
        <span className="eyebrow">Thank you</span>
        <h1>{isConfirmed ? 'Your order is placed!' : 'No order confirmation'}</h1>
        <p className="order-success__message">
          {isConfirmed
            ? 'We’ve received your order and saved it successfully.'
            : 'Place an order at checkout to see its confirmation here.'}
        </p>

        {isConfirmed ? (
          <div className="order-success__details">
            <span>Order ID</span>
            <strong className="order-success__id">{orderId}</strong>
            {order && (
              <>
                <span className="order-success__total-label">Order total</span>
                <strong className="order-success__total">
                  {formatPrice(order.totalAmount)}
                </strong>
              </>
            )}
          </div>
        ) : null}

        {isConfirmed && (
          <Link
            className="order-success__history-link"
            to={`/orders/${encodeURIComponent(orderId)}`}
          >
            View order details
          </Link>
        )}

        <Link className="cart-primary-button" to="/menu">
          Back to menu
        </Link>
      </div>
    </main>
  )
}

export default OrderSuccess
