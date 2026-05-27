import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatearPrecio } from '../utils/formato.js'

const IMAGEN_FALLBACK = 'https://placehold.co/200x200/f5f6fa/8088a0/png?text=Sin+imagen'

const handleImgError = (e) => {
  if (e.currentTarget.src !== IMAGEN_FALLBACK) {
    e.currentTarget.src = IMAGEN_FALLBACK
  }
}

export default function Carrito() {
  const { items, quitar, cambiarCantidad, total, vaciar } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const irACheckout = () => {
    if (!user) {
      // Si no está logueado, lo mandamos a login. Después puede volver al carrito.
      navigate('/login')
    } else {
      navigate('/checkout')
    }
  }

  if (items.length === 0) {
    return (
      <div className="carrito-vacio">
        <h1>Tu carrito está vacío</h1>
        <p>Agregá productos desde el catálogo para empezar.</p>
        <Link to="/catalogo" className="btn btn-primary">Ir al catálogo</Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Tu carrito</h1>

      <div className="carrito-layout">
        <div className="carrito-items">
          {items.map(({ producto, cantidad }) => (
            <div key={producto.id} className="carrito-item">
              <img src={producto.imagenUrl} alt={producto.nombre} onError={handleImgError} />
              <div className="carrito-item-info">
                <strong>{producto.nombre}</strong>
                <small>{producto.marca}</small>
                <small>{formatearPrecio(producto.precio)} c/u</small>
              </div>
              <div className="carrito-item-cantidad">
                <button onClick={() => cambiarCantidad(producto.id, cantidad - 1)}>-</button>
                <span>{cantidad}</span>
                <button onClick={() => cambiarCantidad(producto.id, cantidad + 1)}>+</button>
              </div>
              <div className="carrito-item-subtotal">
                <p>{formatearPrecio(producto.precio * cantidad)}</p>
                <button className="btn-link" onClick={() => quitar(producto.id)}>
                  Quitar
                </button>
              </div>
            </div>
          ))}

          <button className="btn btn-secondary" style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }} onClick={vaciar}>
            Vaciar carrito
          </button>
        </div>

        <aside className="carrito-resumen">
          <h3>Resumen</h3>
          <div className="resumen-fila">
            <span>Productos</span>
            <span>{items.length}</span>
          </div>
          <div className="resumen-fila resumen-total">
            <span>Total</span>
            <span>{formatearPrecio(total)}</span>
          </div>
          <button className="btn btn-primary btn-full" onClick={irACheckout}>
            {user ? 'Finalizar compra' : 'Ingresá para comprar'}
          </button>
        </aside>
      </div>
    </div>
  )
}
