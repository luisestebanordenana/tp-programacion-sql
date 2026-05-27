// Helpers de formato reusables.

export function formatearPrecio(precio) {
  // Intl.NumberFormat formatea según locale; usamos es-AR para mostrar como pesos argentinos.
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(Number(precio))
}

export function formatearFecha(fechaIso) {
  const fecha = new Date(fechaIso)
  return fecha.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
