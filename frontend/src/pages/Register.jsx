import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '',
    email: '',
    nombre: '',
    password: ''
  })
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      // Puede venir { error: "..." } o un mapa de errores de validación
      if (data?.error) {
        setError(data.error)
      } else if (data && typeof data === 'object') {
        setError(Object.values(data).join(', '))
      } else {
        setError('No se pudo crear la cuenta.')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="form-container">
      <h1>Crear cuenta</h1>
      <form onSubmit={handleSubmit} className="form-auth">
        <div className="form-grupo">
          <label>Usuario</label>
          <input type="text" name="username" value={form.username} onChange={handleChange} required />
        </div>
        <div className="form-grupo">
          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-grupo">
          <label>Nombre completo</label>
          <input type="text" name="nombre" value={form.nombre} onChange={handleChange} />
        </div>
        <div className="form-grupo">
          <label>Contraseña (mín. 6 caracteres)</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
        </div>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="btn btn-primary btn-full" disabled={enviando}>
          {enviando ? 'Creando...' : 'Crear cuenta'}
        </button>

        <p className="form-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
      </form>
    </div>
  )
}
