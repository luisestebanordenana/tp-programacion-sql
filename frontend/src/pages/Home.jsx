import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../services/api'
import ProductoCard from '../components/ProductoCard.jsx'

export default function Home() {
  const [destacados, setDestacados] = useState([])
  const [categorias, setCategorias] = useState([])

  useEffect(() => {
    api.get('/productos').then(({ data }) => {
      setDestacados(data.slice(0, 8))
    })
    api.get('/categorias').then(({ data }) => setCategorias(data))
  }, [])

  return (
    <div>
      <section className="hero">
        <h1>Armá tu setup en <span className="hero-accent">Cultura Gamer</span></h1>
        <p>Componentes, periféricos y monitores con las mejores marcas. Envíos a todo el país.</p>
        <Link to="/catalogo" className="btn btn-primary btn-large">Ver catálogo completo</Link>
      </section>

      {categorias.length > 0 && (
        <section>
          <h2 className="section-title">Categorías</h2>
          <div className="categorias-row">
            {categorias.map((c) => (
              <Link
                key={c.id}
                to={`/catalogo?categoriaId=${c.id}`}
                className="categoria-chip"
              >
                {c.nombre}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title">Productos destacados</h2>
        <div className="productos-grid">
          {destacados.map((p) => (
            <ProductoCard key={p.id} producto={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
