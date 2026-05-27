import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Catalogo from './pages/Catalogo.jsx'
import ProductoDetalle from './pages/ProductoDetalle.jsx'
import Carrito from './pages/Carrito.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Checkout from './pages/Checkout.jsx'
import MisOrdenes from './pages/MisOrdenes.jsx'
import { useAuth } from './context/AuthContext.jsx'

// Componente para proteger rutas: si no hay usuario logueado redirige a /login
function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="container">Cargando...</div>
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/producto/:id" element={<ProductoDetalle />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/checkout" element={
            <PrivateRoute><Checkout /></PrivateRoute>
          } />
          <Route path="/mis-ordenes" element={
            <PrivateRoute><MisOrdenes /></PrivateRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>Cultura Gamer — TP universitario sin fines comerciales.</p>
        <p>Las marcas pertenecen a sus respectivos dueños y se usan únicamente con fines educativos.</p>
      </footer>
    </>
  )
}
