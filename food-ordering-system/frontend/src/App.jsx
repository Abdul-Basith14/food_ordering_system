import { Link, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Menu from './pages/Menu.jsx'
import OrderDetails from './pages/OrderDetails.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import Orders from './pages/Orders.jsx'

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/" element={<Menu />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetails />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer site-shell">
        <Link className="brand brand--footer" to="/" aria-label="Foodie home">
          <span className="brand__mark" aria-hidden="true">
            F
          </span>
          <span>Foodie</span>
        </Link>
        <p>Freshly made, just for you.</p>
        <span>© {new Date().getFullYear()} Foodie</span>
      </footer>
    </div>
  )
}

export default App
