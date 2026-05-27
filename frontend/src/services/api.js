import axios from 'axios'

// Instancia de axios configurada para hablar con el backend.
// El baseURL "/api" es interceptado por el proxy de Vite (ver vite.config.js)
// y redirigido a http://localhost:8080/api
const api = axios.create({
  baseURL: '/api'
})

// Interceptor: antes de cada request, si hay token guardado, lo agrega al header.
// Así no tenemos que hacerlo manualmente en cada llamada.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cg_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
