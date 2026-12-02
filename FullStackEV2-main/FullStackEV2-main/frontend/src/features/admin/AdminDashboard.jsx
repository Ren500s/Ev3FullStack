import { Link } from "react-router-dom";
import { useSesion } from "../../services/useSesion";
import { useApi } from "../../services/useApi";
export default function AdminDashboard() {
  const user = useSesion();
    const { datos: products = [] } = useApi("/productos");
    const { datos: users = [] } = useApi("/usuarios", true);
  return (
    <>
      <header className="admin-header">
        <h1>Panel de administración</h1>
        <p className="muted mb-0">
          Gestiona los productos y usuarios de Level-Up Gamer.
        </p>
      </header>
      <h2 className="h3" style={{ color: "#1e90ff" }}>
        Bienvenido, {user.nombre}
      </h2>
      <p className="muted">
        Selecciona una opción para administrar los registros.
      </p>
      <div className="row g-4 mt-2">
        <div className="col-lg-6">
          <section className="gamer-panel admin-card">
            <h2>Productos</h2>
            <p className="muted">
              {products?.length ?? "…"} productos registrados. Crea, consulta, edita y
              elimina productos.
            </p>
            <Link className="btn btn-gamer w-100" to="/admin/productos">
              Administrar productos
            </Link>
          </section>
        </div>
        <div className="col-lg-6">
          <section className="gamer-panel admin-card">
            <h2>Usuarios</h2>
            <p className="muted">
              {users?.length ?? "…"} usuarios registrados. Gestiona los datos y roles de
              las cuentas.
            </p>
            <Link className="btn btn-gamer w-100" to="/admin/usuarios">
              Administrar usuarios
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
