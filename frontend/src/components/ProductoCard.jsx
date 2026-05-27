import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatearPrecio } from '../utils/formato.js'

// Placeholder generico cuando una URL externa falla.
const IMAGEN_FALLBACK = 'https://placehold.co/600x600/f5f6fa/8088a0/png?text=Sin+imagen'

export default function ProductoCard({ producto }) {
  const { agregar } = useCart()

  const handleImgError = (e) => {
    if (e.currentTarget.src !== IMAGEN_FALLBACK) {
      e.currentTarget.src = IMAGEN_FALLBACK
    }
  }

  return (
    <div className="producto-card">
      <Link to={`/producto/${producto.id}`} className="producto-img-link">
        <img
          src={producto.imagenUrl}
          alt={producto.nombre}
          className="producto-img"
          loading="lazy"
          onError={handleImgError}
        />
      </Link>
      <div className="producto-info">
        {producto.categoria && (
          <span className="producto-categoria">{producto.categoria.nombre}</span>
        )}
        <Link to={`/producto/${producto.id}`} className="producto-nombre">
          {producto.nombre}
        </Link>
        <p className="producto-marca">{producto.marca}</p>
        <p className="producto-precio">{formatearPrecio(producto.precio)}</p>
        <button
          className="btn btn-primary btn-full"
          onClick={() => agregar(producto)}
          disabled={producto.stock === 0}
        >
          {producto.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
        </button>
      </div>
    </div>
  )
}
