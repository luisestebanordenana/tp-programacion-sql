import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración de Vite (servidor de desarrollo y build).
// El proxy redirige /api/* al backend Spring Boot para evitar lidiar con CORS manualmente.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
