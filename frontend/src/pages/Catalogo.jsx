import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import ProductoCard from '../components/ProductoCard.jsx'

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [filtros, setFiltros] = useState({
    texto: searchParams.get('texto') || '',
    categoriaId: searchParams.get('categoriaId') || '',
    precioMin: searchParams.get('precioMin') || '',
    precioMax: searchParams.get('precioMax') || ''
  })
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    api.get('/categorias').then(({ data }) => setCategorias(data))
  }, [])

  useEffect(() => {
    const timeout = setTimeout(() => {
      buscar()
      // Sincronizo la URL con los filtros para que se puedan compartir links
      const next = {}
      Object.entries(filtros).forEach(([k, v]) => { if (v) next[k] = v })
      setSearchParams(next, { replace: true })
    }, 300)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros])

  const buscar = () => {
    setCargando(true)
    const params = {}
    if (filtros.texto) params.texto = filtros.texto
    if (filtros.categoriaId) params.categoriaId = filtros.categoriaId
    if (filtros.precioMin) params.precioMin = filtros.precioMin
    if (filtros.precioMax) params.precioMax = filtros.precioMax

    api.get('/productos', { params })
      .then(({ data }) => setProductos(data))
      .finally(() => setCargando(false))
  }

  const actualizarFiltro = (campo, valor) => {
    setFiltros((prev) => ({ ...prev, [campo]: valor }))
  }

  const limpiar = () => {
    setFiltros({ texto: '', categoriaId: '', precioMin: '', precioMax: '' })
  }

  return (
    <div>
      <h1 className="page-title">Catálogo</h1>

      <div className="catalogo-layout">
        <aside className="filtros">
          <h3>Filtros</h3>

          <div className="filtro-grupo">
            <label htmlFor="f-texto">Buscar</label>
            <input
              id="f-texto"
              type="text"
              placeholder="Ej: Ryzen, RTX..."
              value={filtros.texto}
              onChange={(e) => actualizarFiltro('texto', e.target.value)}
            />
          </div>

          <div className="filtro-grupo">
            <label htmlFor="f-cat">Categoría</label>
            <select
              id="f-cat"
              value={filtros.categoriaId}
              onChange={(e) => actualizarFiltro('categoriaId', e.target.value)}
            >
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div className="filtro-grupo">
            <label htmlFor="f-min">Precio mínimo</label>
            <input
              id="f-min"
              type="number"
              placeholder="0"
              value={filtros.precioMin}
              onChange={(e) => actualizarFiltro('precioMin', e.target.value)}
            />
          </div>

          <div className="filtro-grupo">
            <label htmlFor="f-max">Precio máximo</label>
            <input
              id="f-max"
              type="number"
              placeholder="Sin tope"
              value={filtros.precioMax}
              onChange={(e) => actualizarFiltro('precioMax', e.target.value)}
            />
          </div>

          <button className="btn btn-secondary btn-full" onClick={limpiar}>
            Limpiar filtros
          </button>
        </aside>

        <section className="productos-resultado">
          {cargando ? (
            <p className="resultado-count">Buscando…</p>
          ) : productos.length === 0 ? (
            <div className="empty-state">
              <p>No se encontraron productos con esos filtros.</p>
            </div>
          ) : (
            <>
              <p className="resultado-count">{productos.length} producto(s) encontrado(s)</p>
              <div className="productos-grid">
                {productos.map((p) => (
                  <ProductoCard key={p.id} producto={p} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
