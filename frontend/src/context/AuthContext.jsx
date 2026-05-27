import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

// Context: permite compartir el estado de autenticación entre cualquier componente
// sin pasarlo como prop manualmente (prop drilling).
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Al cargar la app, intentamos recuperar la sesión del localStorage
  useEffect(() => {
    const stored = localStorage.getItem('cg_user')
    if (stored) {
      setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password })
    persistirSesion(data)
    return data
  }

  const register = async (datos) => {
    const { data } = await api.post('/auth/register', datos)
    persistirSesion(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('cg_token')
    localStorage.removeItem('cg_user')
    setUser(null)
  }

  // Guardamos token y datos básicos del usuario. El token se manda en cada request.
  const persistirSesion = (data) => {
    localStorage.setItem('cg_token', data.token)
    const userData = {
      username: data.username,
      email: data.email,
      nombre: data.nombre,
      rol: data.rol
    }
    localStorage.setItem('cg_user', JSON.stringify(userData))
    setUser(userData)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personalizado para usar el contexto más cómodamente
export const useAuth = () => useContext(AuthContext)
