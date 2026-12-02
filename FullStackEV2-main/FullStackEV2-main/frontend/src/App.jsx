import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Login from './Login';
import Registro from './Registro';
import { cerrarSesion } from './auth';
import { useSesion } from './services/useSesion';
import OrdenesPage from './features/admin/OrdenesPage';
import ErrorBoundary from './components/ErrorBoundary';
import CartPage from './features/cart/CartPage';
import CheckoutPage, { ReceiptPage } from './features/checkout/CheckoutPage';
import AdminLayout, { RequireAdmin } from './features/admin/AdminLayout';
import AdminDashboard from './features/admin/AdminDashboard';
import ProductsPage from './features/admin/ProductsPage';
import UsersPage from './features/admin/UsersPage';
import PublicLayout from './features/store/PublicLayout';
import HomePage from './features/home/HomePage';
import CatalogPage from './features/catalog/CatalogPage';
import ProductDetailPage from './features/catalog/ProductDetailPage';

function Cuenta() {
  const sesion = useSesion();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  if (!sesion) return <Navigate to="/login" replace />;
  if (sesion.rol === "VENDEDOR") return <Navigate to="/admin/productos" replace />;
  async function salir() {
    try { await cerrarSesion(); navigate('/login', { replace: true }); }
    catch { setError('No se pudo cerrar la sesión. Intenta nuevamente.'); }
  }
  return <main className="auth-page"><section className="auth-card">
    <p className="marca">Level Up Gamer</p><h1>Bienvenido, {sesion.nombre}</h1>
    <p>Has iniciado sesión como {sesion.rol || 'Cliente'}.</p><p>{sesion.correo}</p>
    <nav className="d-flex flex-wrap gap-3 mb-3" aria-label="Mi cuenta">
      <Link to="/">Inicio</Link><Link to="/productos">Catálogo</Link>
      <Link to="/carrito">Ir al carrito</Link>
      {sesion.rol === 'ADMIN' && <Link to="/admin">Panel administrador</Link>}
    </nav>
    <button onClick={salir}>Cerrar sesión</button>{error && <p role="alert">{error}</p>}
  </section></main>;
}
function InicioPanel() {
  const sesion = useSesion();
  return sesion?.rol === "VENDEDOR" ? <Navigate to="/admin/productos" replace /> : <AdminDashboard />;
}

function Tienda({ children }) {
  const sesion = useSesion();
  return sesion?.rol === "VENDEDOR" ? <Navigate to="/admin/productos" replace /> : children;
}

function NotFound() {
  return <main className="auth-page"><section className="auth-card">
    <h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link>
  </section></main>;
}
export function AppRoutes() {
  return <Routes>
    <Route element={<Tienda><PublicLayout /></Tienda>}>
      <Route path="/" element={<HomePage />} />
      <Route path="/productos" element={<CatalogPage />} />
      <Route path="/productos/:id" element={<ProductDetailPage />} />
    </Route>
    <Route path="/index.html" element={<Navigate to="/" replace />} />
    <Route path="/productos/productos.html" element={<Navigate to="/productos" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/registro" element={<Registro />} />
    <Route path="/cuenta" element={<Cuenta />} />
    <Route path="/carrito" element={<Tienda><CartPage /></Tienda>} />
    <Route path="/checkout" element={<Tienda><CheckoutPage /></Tienda>} />
    <Route path="/checkout/orden/:id" element={<Tienda><ReceiptPage /></Tienda>} />
    <Route path="/admin" element={<RequireAdmin />}>
      <Route element={<AdminLayout />}>
        <Route index element={<InicioPanel />} />
        <Route path="productos" element={<ProductsPage />} />
        <Route path="usuarios" element={<RequireAdmin roles={["ADMIN"]}><UsersPage /></RequireAdmin>} />
        <Route path="ordenes" element={<OrdenesPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Route>
    <Route path="/login/login.html" element={<Navigate to="/login" replace />} />
    <Route path="/registro/registro.html" element={<Navigate to="/registro" replace />} />
    <Route path="/carrito/carrito.html" element={<Navigate to="/carrito" replace />} />
    <Route path="/checkout/checkout.html" element={<Navigate to="/checkout" replace />} />
    <Route path="/admin/admin.html" element={<Navigate to="/admin" replace />} />
    <Route path="/admin/productos-admin.html" element={<Navigate to="/admin/productos" replace />} />
    <Route path="/admin/usuarios-admin.html" element={<Navigate to="/admin/usuarios" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
export default function App() {
  return <BrowserRouter><ErrorBoundary><AppRoutes /></ErrorBoundary></BrowserRouter>;
}
