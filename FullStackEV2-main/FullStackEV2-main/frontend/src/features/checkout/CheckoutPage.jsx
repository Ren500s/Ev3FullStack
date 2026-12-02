import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import FormField from "../../components/FormField";
import Notice from "../../components/Notice";
import OrderSummary from "../../components/OrderSummary";
import { KEYS } from "../../services/storage";
import { useStored } from "../../services/useStored";
import { useSesion } from "../../services/useSesion";
import { useApi } from "../../services/useApi";
import { normalizeCart } from "../../services/cart";
import { placeOrder } from "../../services/checkout";
import { money } from "../../services/money";
function BuyerForm({ user, items, revision }) {
  const [form, setForm] = useState({
    nombre: user.nombre || "",
    apellidos: user.apellidos || "",
    correo: user.correo || "",
    direccion: user.direccion || "",
  });
  const [errors, setErrors] = useState({}),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const submitted = useRef(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    if (submitted.current) return;
    submitted.current = true;
    setBusy(true);
    setErrors({});
    setError("");
    try {
      const order = await placeOrder(form, revision, user.correo);
      navigate(`/checkout/orden/${order.id}`, { replace: true, state: { carritoVaciado: order.carritoVaciado } });
    } catch (error) {
      setErrors(error.fields || {});
      setError(error.message);
      submitted.current = false;
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate>
      <section className="gamer-panel">
        <h2>Datos del comprador</h2>
        <p className="muted">
          Confirma tus datos. El correo corresponde a la sesión activa.
        </p>
        <Notice error>{error}</Notice>
        <div className="row g-3">
          {Object.entries({
            nombre: "Nombre *",
            apellidos: "Apellidos",
            correo: "Correo de la sesión *",
            direccion: "Dirección (opcional)",
          }).map(([key, label]) => (
            <FormField
              key={key}
              className={key === "direccion" ? "col-12" : "col-md-6"}
              name={`buyer-${key}`}
              label={label}
              type={key === "correo" ? "email" : "text"}
              readOnly={key === "correo"}
              required={key === "nombre" || key === "correo"}
              maxLength={
                key === "nombre" ? 50 : key === "direccion" ? 300 : 100
              }
              value={form[key]}
              error={errors[key]}
              onChange={(event) =>
                setForm({ ...form, [key]: event.target.value })
              }
            />
          ))}
        </div>
      </section>
      <OrderSummary items={items}>
        <p className="muted">
          La confirmación genera una orden pendiente. Esta demostración no
          realiza cobros ni solicita datos bancarios.
        </p>
        <button
          className="btn btn-gamer btn-lg w-100"
          type="submit"
          disabled={busy}
        >
          {busy ? "Confirmando…" : "Confirmar compra"}
        </button>
      </OrderSummary>
    </form>
  );
}
export default function CheckoutPage() {
  const user = useSesion();
  const { value, revision } = useStored(KEYS.cart, []);
  const items = normalizeCart(value);
  return (
    <div className="cart-page">
      <main className="contenedor-carrito">
        <h1>Checkout</h1>
        <p className="subtitulo">
          Revisa tu pedido antes de confirmar la compra.
        </p>
        {!user ? (
          <section className="gamer-panel">
            <h2>Inicia sesión</h2>
            <p>Debes iniciar sesión para finalizar la compra.</p>
            <Link className="btn btn-gamer" to="/login">
              Iniciar sesión
            </Link>
          </section>
        ) : !items.length ? (
          <section className="gamer-panel">
            <p>Tu carrito está vacío.</p>
          </section>
        ) : (
          <BuyerForm
            key={user.correo}
            user={user}
            items={items}
            revision={revision}
          />
        )}
        <Link className="volver" to="/carrito">
          ← Volver al carrito
        </Link>
      </main>
    </div>
  );
}
export function ReceiptPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const user = useSesion();
  const { datos: order, cargando, error } = useApi(user ? `/ordenes/propias/${encodeURIComponent(id)}` : null, true);
  return (
    <div className="cart-page">
      <main className="contenedor-carrito">
        <h1>
          {cargando ? "Cargando orden…" : order ? "Compra realizada correctamente" : "Orden no disponible"}
        </h1>
        {order ? (
          <section className="gamer-panel" role="status">
            <h2>Orden #{order.id}</h2>
            <p>
              {order.cliente} · {order.correo}
            </p>
            <p>
              {new Date(order.fecha).toLocaleString('es-CL')} · Estado: {order.estado}
            </p>
            {order.direccion && <p>Dirección: {order.direccion}</p>}
            <ul className="purchase-lines">
              {order.productos.map((product, index) => (
                <li key={index}>
                  {product.nombre} × {product.cantidad}:{" "}
                  {money(product.precio * product.cantidad)}
                </li>
              ))}
            </ul>
            <p className="h4 mt-4">Total: {money(order.total)}</p>
            <p>{state?.carritoVaciado === true
              ? "Tu pedido fue registrado y el carrito se vació."
              : "Tu pedido fue registrado."}</p>
            {state?.carritoVaciado === false && <p role="alert">Revisa los artículos que quedaron en el carrito.</p>}
          </section>
        ) : (
          <section className="gamer-panel">
            <p>
              Inicia sesión con el correo de esta compra para consultar una
              orden existente.
            </p>
            <Notice error>{error}</Notice><Link to="/login">Iniciar sesión</Link>
          </section>
        )}
        <Link className="volver" to="/carrito">
          Volver al carrito
        </Link>
        <Link className="volver" to="/cuenta">
          Mi cuenta
        </Link>
      </main>
    </div>
  );
}
