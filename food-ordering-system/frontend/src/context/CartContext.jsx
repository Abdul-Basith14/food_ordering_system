import { useEffect, useMemo, useState } from 'react'

import { CartContext } from './cartContext.js'
const CART_STORAGE_KEY = 'foodie-cart'

function readStoredCart() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!storedCart) {
      return []
    }

    const parsedCart = JSON.parse(storedCart)
    if (!Array.isArray(parsedCart)) {
      console.warn('Saved cart data is invalid. Starting with an empty cart.')
      return []
    }

    return parsedCart.filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item._id === 'string' &&
        item._id.length > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0,
    )
  } catch (error) {
    console.warn('Could not read saved cart data. Starting with an empty cart.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(readStoredCart)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
    } catch (error) {
      console.error('Could not save cart data to local storage.', error)
    }
  }, [cartItems])

  function addToCart(food) {
    if (!food || typeof food._id !== 'string' || !food._id) {
      console.error('Cannot add a food item without a valid MongoDB ID.')
      return
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item._id === food._id)

      if (existingItem) {
        return currentItems.map((item) =>
          item._id === food._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [...currentItems, { ...food, quantity: 1 }]
    })
  }

  function removeFromCart(foodId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item._id !== foodId),
    )
  }

  function increaseQuantity(foodId) {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item._id === foodId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    )
  }

  function decreaseQuantity(foodId) {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item._id === foodId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function clearCart() {
    setCartItems([])
  }

  const totalItems = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  )

  const totalPrice = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + Number(item.price) * item.quantity,
        0,
      ),
    [cartItems],
  )

  const value = {
    cartItems,
    totalItems,
    totalPrice,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
