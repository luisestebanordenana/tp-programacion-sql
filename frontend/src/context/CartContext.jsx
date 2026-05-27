import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

/**
 * Maneja el estado del carrito de compras.
 * El carrito se persiste en localStorage para que sobreviva refrescos de la página.
 * Cada item es: { producto, cantidad }.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const stored = localStorage.getItem('cg_cart')
    return stored ? JSON.parse(stored) : []
  })

  // Cada vez que cambia el carrito, lo guardamos
  useEffect(() => {
    localStorage.setItem('cg_cart', JSON.stringify(items))
  }, [items])

  const agregar = (producto, cantidad = 1) => {
    setItems((prev) => {
      const existente = prev.find((item) => item.producto.id === producto.id)
      if (existente) {
        // Si ya está en el carrito, sumamos cantidad (sin pasarse del stock)
        return prev.map((item) =>
          item.producto.id === producto.id
            ? { ...item, cantidad: Math.min(item.cantidad + cantidad, producto.stock) }
            : item
        )
      }
      return [...prev, { producto, cantidad }]
    })
  }

  const quitar = (productoId) => {
    setItems((prev) => prev.filter((item) => item.producto.id !== productoId))
  }

  const cambiarCantidad = (productoId, cantidad) => {
    if (cantidad <= 0) {
      quitar(productoId)
      return
    }
    setItems((prev) =>
      prev.map((item) =>
        item.producto.id === productoId
          ? { ...item, cantidad: Math.min(cantidad, item.producto.stock) }
          : item
      )
    )
  }

  const vaciar = () => setItems([])

  const total = items.reduce(
    (acc, item) => acc + Number(item.producto.precio) * item.cantidad,
    0
  )

  const cantidadTotal = items.reduce((acc, item) => acc + item.cantidad, 0)

  return (
    <CartContext.Provider
      value={{ items, agregar, quitar, cambiarCantidad, vaciar, total, cantidadTotal }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
