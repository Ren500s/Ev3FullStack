import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { cerrarSesion } from "../../auth";
import { useSesion } from "../../services/useSesion";
import { useState } from "react";
import Notice from "../../components/Notice";
export function RequireAdmin({ roles = ["ADMIN", "VENDEDOR"], children }) {
  const user = useSesion();
  return roles.includes(user?.rol) ? (
    children || <Outlet />
  ) : (
    <main className="container py-5">
      <section className="gamer-panel">
        <h1>Acceso restringido</h1>
        <p>Tu cuenta no tiene permiso para acceder a esta sección.</p>
        <Link className="btn btn-gamer me-3" to="/login">
          Iniciar sesión
        </Link>
        <Link to="/carrito">Volver al carrito</Link>
      </section>
    </main>
  );
}
export default function AdminLayout() {
  const navigate = useNavigate();
  const user = useSesion();
  const [error, setError] = useState("");
  return (
    <div className="admin-shell">
      <a
        className="skip-link"
        href="#admin-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("admin-content")?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <aside className="menu-admin">
        <h2>Level-Up Gamer</h2>
        <p>{user?.rol === "ADMIN" ? "Panel administrador" : "Panel vendedor"}</p>
        <nav aria-label="Administración">
          {user?.rol === "ADMIN" && <NavLink to="/admin" end>
            Inicio
          </NavLink>}
          <NavLink to="/admin/productos">Productos</NavLink>
          {user?.rol === "ADMIN" && <NavLink to="/admin/usuarios">Usuarios</NavLink>}
          <NavLink to="/admin/ordenes">Órdenes</NavLink>
          {user?.rol === "ADMIN" && <Link to="/cuenta">Mi cuenta</Link>}
          <button
            className="btn btn-outline-gamer text-start"
            onClick={async () => {
              try {
                await cerrarSesion();
                navigate('/login', { replace: true });
              } catch (error) {
                setError(error.message);
              }
            }}
          >
            Cerrar sesión
          </button>
        </nav>
        <p className="mt-4 muted">{user?.nombre}</p>
        <Notice error>{error}</Notice>
      </aside>
      <main id="admin-content" tabIndex="-1" className="contenido-admin">
        <Outlet />
      </main>
    </div>
  );
}
