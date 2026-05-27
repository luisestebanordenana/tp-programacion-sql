import { useEffect, useState } from 'react'
import api from '../services/api'
import { formatearPrecio, formatearFecha } from '../utils/formato.js'

export default function MisOrdenes() {
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api.get('/ordenes/mis-ordenes')
      .then(({ data }) => setOrdenes(data))
      .finally(() => setCargando(false))
  }, [])

  if (cargando) return <p>Cargando órdenes...</p>

  if (ordenes.length === 0) {
    return (
      <div>
        <h1>Mis órdenes</h1>
        <p>Todavía no realizaste ninguna compra.</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Mis órdenes</h1>

      {ordenes.map((orden) => (
        <div key={orden.id} className="orden-card">
          <div className="orden-header">
            <h3>Orden #{orden.id}</h3>
            <span className={`orden-estado estado-${orden.estado.toLowerCase()}`}>{orden.estado}</span>
          </div>
          <p className="orden-fecha">{formatearFecha(orden.fecha)}</p>

          <div className="orden-items">
            {orden.items.map((item) => (
              <div key={item.id} className="orden-item">
                <span>{item.producto.nombre} × {item.cantidad}</span>
                <span>{formatearPrecio(item.precioUnitario * item.cantidad)}</span>
              </div>
            ))}
          </div>

          <div className="orden-total">
            <strong>Total: {formatearPrecio(orden.total)}</strong>
          </div>
        </div>
      ))}
    </div>
  )
}
