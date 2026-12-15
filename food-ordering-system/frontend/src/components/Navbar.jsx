import { NavLink } from 'react-router-dom'
import { useCart } from '../context/cartContext.js'

function Navbar() {
  const { totalItems } = useCart()

  return (
    <header className="site-header site-shell">
      <NavLink className="brand" to="/" aria-label="Foodie home">
        <span className="brand__mark" aria-hidden="true">
          F
        </span>
        <span>Foodie</span>
      </NavLink>

      <nav className="site-nav" aria-label="Main navigation">
        <NavLink
          className={({ isActive }) =>
            `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
          }
          end
          to="/"
        >
          Home
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
          }
          to="/menu"
        >
          Menu
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
          }
          to="/cart"
        >
          Cart <span className="cart-count">{totalItems}</span>
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
          }
          to="/orders"
        >
          Orders
        </NavLink>
      </nav>
    </header>
  )
}

export default Navbar
