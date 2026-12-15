const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

export async function getFoods({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/foods`, { signal })
  let result

  try {
    result = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('The food service returned an invalid response.', {
        cause: error,
      })
    }

    throw error
  }

  if (!response.ok) {
    throw new Error(result?.message || 'Unable to load food items.')
  }

  if (!Array.isArray(result?.data)) {
    throw new Error('The food service returned an unexpected response.')
  }

  return result.data
}

export async function createOrder(orderDetails) {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderDetails),
  })
  let result

  try {
    result = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('The order service returned an invalid response.', {
        cause: error,
      })
    }

    throw error
  }

  if (!response.ok) {
    throw new Error(result?.message || 'Unable to place your order.')
  }

  if (!result?.success || !result.data?._id) {
    throw new Error('The order service did not confirm the order.')
  }

  return result.data
}

export async function getOrders({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/orders`, { signal })
  let result

  try {
    result = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('The order service returned an invalid response.', {
        cause: error,
      })
    }

    throw error
  }

  if (!response.ok) {
    throw new Error(result?.message || 'Unable to load orders.')
  }

  if (!result?.success || !Array.isArray(result.data)) {
    throw new Error('The order service returned an unexpected response.')
  }

  return result.data
}

export async function getOrderById(id, { signal } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/orders/${encodeURIComponent(id)}`,
    { signal },
  )
  let result

  try {
    result = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('The order service returned an invalid response.', {
        cause: error,
      })
    }

    throw error
  }

  if (!response.ok) {
    throw new Error(result?.message || 'Unable to load this order.')
  }

  if (
    !result?.success ||
    !result.data ||
    typeof result.data !== 'object' ||
    Array.isArray(result.data) ||
    !result.data._id
  ) {
    throw new Error('The order service returned an unexpected response.')
  }

  return result.data
}
