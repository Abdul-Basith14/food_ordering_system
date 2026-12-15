import { useEffect, useMemo, useState } from 'react'
import FoodCard from '../components/FoodCard.jsx'
import { getFoods } from '../services/api.js'

function Menu() {
  const [foods, setFoods] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadFoods() {
      setIsLoading(true)
      setError('')

      try {
        const result = await getFoods({ signal: controller.signal })
        setFoods(result.filter((food) => food.isAvailable === true))
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(
            fetchError.message ||
              'We could not connect to the menu. Please try again.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadFoods()

    return () => controller.abort()
  }, [retryCount])

  const categories = useMemo(
    () => ['All', ...new Set(foods.map((food) => food.category).filter(Boolean))],
    [foods],
  )

  const visibleFoods = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return foods.filter((food) => {
      const matchesCategory =
        selectedCategory === 'All' || food.category === selectedCategory
      const matchesSearch = food.name.toLowerCase().includes(normalizedSearch)

      return matchesCategory && matchesSearch
    })
  }, [foods, search, selectedCategory])

  return (
    <main className="site-shell">
      <section className="hero">
        <div className="hero__copy">
          <span className="eyebrow">
            <span aria-hidden="true">✦</span> Fresh from our kitchen
          </span>
          <h1>
            Good food.
            <br />
            <span>Good mood.</span>
          </h1>
          <p>
            Find your new favourite, made fresh and ready to make your day.
          </p>
          <a className="hero__link" href="#menu">
            Explore the menu <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="hero__art" aria-hidden="true">
          <span className="hero__sun" />
          <span className="hero__food">🥗</span>
          <span className="hero__spark hero__spark--one">✳</span>
          <span className="hero__spark hero__spark--two">✦</span>
          <span className="hero__caption">made with a little extra love</span>
        </div>
        <span className="hero__decoration" aria-hidden="true">
          ✳
        </span>
      </section>

      <section className="menu-section" id="menu">
        <div className="menu-heading">
          <div>
            <span className="eyebrow">The good stuff</span>
            <h2>Our menu</h2>
          </div>
          <label className="search-field">
            <span className="search-field__icon" aria-hidden="true">
              ⌕
            </span>
            <span className="visually-hidden">Search food by name</span>
            <input
              type="search"
              placeholder="Find something tasty..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </label>
        </div>

        <div
          className="category-list"
          aria-label="Filter menu by category"
        >
          {categories.map((category) => (
            <button
              className={`category-button${selectedCategory === category ? ' category-button--active' : ''}`}
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category === 'All' && <span aria-hidden="true">✦</span>}
              {category}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="menu-message" role="status">
            <span className="loading-spinner" aria-hidden="true" />
            <p>Loading our menu...</p>
          </div>
        ) : error ? (
          <div className="menu-message menu-message--error" role="alert">
            <span className="menu-message__icon" aria-hidden="true">
              !
            </span>
            <h3>We couldn’t load the menu</h3>
            <p>{error}</p>
            <button
              className="retry-button"
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </button>
          </div>
        ) : foods.length === 0 ? (
          <div className="menu-message">
            <span className="menu-message__icon" aria-hidden="true">
              🍽️
            </span>
            <h3>No food is available right now</h3>
            <p>Please check back soon for something delicious.</p>
          </div>
        ) : visibleFoods.length === 0 ? (
          <div className="menu-message">
            <span className="menu-message__icon" aria-hidden="true">
              ⌕
            </span>
            <h3>No matching food found</h3>
            <p>Try a different name or choose another category.</p>
          </div>
        ) : (
          <>
            <div className="menu-grid">
              {visibleFoods.map((food) => (
                <FoodCard key={food._id} food={food} />
              ))}
            </div>
            <p className="menu-count">
              Showing {visibleFoods.length}{' '}
              {visibleFoods.length === 1 ? 'food item' : 'food items'}
            </p>
          </>
        )}
      </section>
    </main>
  )
}

export default Menu
