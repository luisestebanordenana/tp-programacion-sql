import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cantidadTotal } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="brand">
          <span className="brand-cultura">CULTURA</span>
          <span className="brand-gamer">GAMER</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/catalogo">Catálogo</NavLink>
          {user && <NavLink to="/mis-ordenes">Mis Órdenes</NavLink>}
        </div>

        <div className="nav-actions">
          <Link to="/carrito" className="cart-button">
            🛒 Carrito
            {cantidadTotal > 0 && <span className="cart-badge">{cantidadTotal}</span>}
          </Link>
          {user ? (
            <>
              <span className="user-greeting">Hola, {user.nombre || user.username}</span>
              <button onClick={handleLogout} className="btn btn-secondary">Salir</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">Ingresar</Link>
              <Link to="/register" className="btn btn-primary">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
