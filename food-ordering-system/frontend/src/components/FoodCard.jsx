import { useEffect, useState } from 'react'
import { useCart } from '../context/cartContext.js'

function FoodCard({ food }) {
  const imageUnavailable = !food.image
  const [wasAdded, setWasAdded] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    if (!wasAdded) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => setWasAdded(false), 1800)
    return () => window.clearTimeout(timeoutId)
  }, [wasAdded])

  function handleAddToCart() {
    addToCart(food)
    setWasAdded(true)
  }

  return (
    <article className="food-card">
      <div className="food-card__image-wrap">
        <img
          className="food-card__image"
          src={imageUnavailable ? '/food-placeholder.svg' : food.image}
          alt={imageUnavailable ? 'Food image placeholder' : food.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = '/food-placeholder.svg'
          }}
        />
        <span className="food-card__category">{food.category}</span>
      </div>

      <div className="food-card__content">
        <div className="food-card__details">
          <h3>{food.name}</h3>
          <p>{food.description || 'Freshly prepared and ready to enjoy.'}</p>
        </div>
        <div className="food-card__footer">
          <span className="food-card__price">
            ₹{Number(food.price).toLocaleString('en-IN')}
          </span>
          <button
            className="add-button"
            type="button"
            onClick={handleAddToCart}
            aria-label={`Add ${food.name} to cart`}
          >
            <span aria-hidden="true">+</span>
            {wasAdded ? 'Added!' : 'Add to cart'}
          </button>
        </div>
        {wasAdded && (
          <p className="food-card__success" role="status">
            {food.name} added to cart
          </p>
        )}
      </div>
    </article>
  )
}

export default FoodCard
