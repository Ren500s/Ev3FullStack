import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { cerrarSesion } from '../../auth';
import { useSesion } from '../../services/useSesion';
import { KEYS } from '../../services/storage';
import { useStored } from '../../services/useStored';
import { normalizeCart } from '../../services/cart';
import './store.css';

export default function PublicLayout() {
  const user = useSesion();
  const { value: cart } = useStored(KEYS.cart, []);
  const [error, setError] = useState('');
  const count = normalizeCart(cart).reduce((total, item) => total + item.cantidad, 0);
  async function logout() {
    try { await cerrarSesion(); setError(''); }
    catch (cause) { setError(cause.message); }
  }
  return <div className="public-store">
    <a className="skip-link" href="#store-main">Saltar al contenido</a>
    <header className="store-header">
      <div className="container d-flex flex-column flex-lg-row align-items-center justify-content-between gap-3 py-3">
        <Link to="/" aria-label="Level-Up Gamer — Inicio"><img className="store-logo" src="/img/logo-level-up.png" alt="Level-Up Gamer" /></Link>
        <nav className="d-flex flex-wrap justify-content-center align-items-center gap-2" aria-label="Navegación principal">
          <NavLink to="/" end>Inicio</NavLink><NavLink to="/productos" end>Catálogo</NavLink>
          <NavLink to="/login">Login</NavLink><NavLink to="/registro">Registro</NavLink>
          <NavLink to="/carrito" aria-label={`Carrito (${count})`}>Carrito (<span aria-label="Cantidad en el carrito">{count}</span>)</NavLink>
          {user && <><NavLink to="/cuenta">Mi cuenta: {user.nombre}</NavLink><button className="btn btn-outline-gamer" onClick={logout}>Cerrar sesión</button></>}
        </nav>
      </div>
      {error && <p className="container" role="alert">{error}</p>}
    </header>
    <Outlet />
    <footer className="container text-center py-5"><h2>LEVEL-UP GAMER</h2><p>Tu tienda gamer con despachos a todo Chile.</p><p>Level-Up Gamer — Proyecto académico.</p></footer>
  </div>;
}
