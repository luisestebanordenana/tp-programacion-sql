import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../services/api'
import { formatearPrecio } from '../utils/formato.js'

export default function Checkout() {
  const { items, total, vaciar } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState(null)
  const [orden, setOrden] = useState(null)

  const confirmar = async () => {
    setProcesando(true)
    setError(null)
    try {
      const payload = {
        items: items.map((item) => ({
          productoId: item.producto.id,
          cantidad: item.cantidad
        }))
      }
      const { data } = await api.post('/ordenes/checkout', payload)
      setOrden(data)
      vaciar()
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo procesar la compra.')
    } finally {
      setProcesando(false)
    }
  }

  if (orden) {
    return (
      <div className="checkout-exito">
        <h1>¡Compra confirmada! 🎮</h1>
        <p>Gracias por tu compra, {user.nombre || user.username}.</p>
        <p>Número de orden: <strong>#{orden.id}</strong></p>
        <p>Total: <strong>{formatearPrecio(orden.total)}</strong></p>
        <p className="aviso-tp">(Esta es una compra simulada — no hay cobro real, este TP es solo de muestra)</p>
        <div className="checkout-acciones">
          <button className="btn btn-primary" onClick={() => navigate('/mis-ordenes')}>
            Ver mis órdenes
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/catalogo')}>
            Seguir comprando
          </button>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div>
        <h1>Tu carrito está vacío</h1>
        <button className="btn btn-primary" onClick={() => navigate('/catalogo')}>
          Ir al catálogo
        </button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Confirmar compra</h1>

      <div className="checkout-layout">
        <div className="checkout-items">
          <h3>Productos</h3>
          {items.map(({ producto, cantidad }) => (
            <div key={producto.id} className="checkout-item">
              <span>{producto.nombre} <span className="qty">× {cantidad}</span></span>
              <span>{formatearPrecio(producto.precio * cantidad)}</span>
            </div>
          ))}
        </div>

        <aside className="checkout-resumen">
          <h3>Total a pagar</h3>
          <p className="checkout-total">{formatearPrecio(total)}</p>
          <p className="aviso-tp">Compra simulada — TP universitario sin fines comerciales</p>

          {error && <p className="form-error">{error}</p>}

          <button className="btn btn-primary btn-full btn-large" onClick={confirmar} disabled={procesando}>
            {procesando ? 'Procesando...' : 'Confirmar compra'}
          </button>
        </aside>
      </div>
    </div>
  )
}
