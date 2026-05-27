import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useCart } from '../context/CartContext.jsx'
import { formatearPrecio } from '../utils/formato.js'

const IMAGEN_FALLBACK = 'https://placehold.co/800x800/f5f6fa/8088a0/png?text=Sin+imagen'

export default function ProductoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { agregar } = useCart()
  const [producto, setProducto] = useState(null)
  const [cantidad, setCantidad] = useState(1)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get(`/productos/${id}`)
      .then(({ data }) => setProducto(data))
      .catch(() => setError('No se pudo cargar el producto.'))
  }, [id])

  if (error) return <p className="empty-state">{error}</p>
  if (!producto) return <p className="resultado-count">Cargando producto…</p>

  const handleImgError = (e) => {
    if (e.currentTarget.src !== IMAGEN_FALLBACK) {
      e.currentTarget.src = IMAGEN_FALLBACK
    }
  }

  const agregarYContinuar = () => {
    agregar(producto, cantidad)
    navigate('/carrito')
  }

  return (
    <div className="producto-detalle">
      <Link to="/catalogo" className="back-link">← Volver al catálogo</Link>

      <div className="detalle-grid">
        <div className="detalle-imagen">
          <img
            src={producto.imagenUrl}
            alt={producto.nombre}
            onError={handleImgError}
          />
        </div>

        <div className="detalle-info">
          {producto.categoria && (
            <span className="producto-categoria">{producto.categoria.nombre}</span>
          )}
          <h1>{producto.nombre}</h1>
          <p className="detalle-marca">Marca: {producto.marca}</p>
          <p className="detalle-precio">{formatearPrecio(producto.precio)}</p>
          <p className={`detalle-stock ${producto.stock === 0 ? 'sin-stock' : ''}`}>
            {producto.stock > 0
              ? `✓ Stock disponible: ${producto.stock} unidades`
              : '✗ Sin stock'}
          </p>

          <p className="detalle-descripcion">{producto.descripcion}</p>

          {producto.stock > 0 && (
            <div className="detalle-acciones">
              <label htmlFor="cantidad">Cantidad:</label>
              <input
                id="cantidad"
                type="number"
                min="1"
                max={producto.stock}
                value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, Math.min(producto.stock, Number(e.target.value))))}
              />
              <button className="btn btn-secondary" onClick={() => agregar(producto, cantidad)}>
                Agregar al carrito
              </button>
              <button className="btn btn-primary" onClick={agregarYContinuar}>
                Comprar ahora
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
