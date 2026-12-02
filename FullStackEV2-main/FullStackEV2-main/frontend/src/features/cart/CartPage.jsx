import { useState } from "react";
import { Link } from "react-router-dom";
import { KEYS } from "../../services/storage";
import { useStored } from "../../services/useStored";
import {
  addToCart,
  normalizeCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} from "../../services/cart";
import { money } from "../../services/money";
import OrderSummary from "../../components/OrderSummary";
import Notice from "../../components/Notice";
import ConfirmDialog from "../../components/ConfirmDialog";
import QuantityControl from "./QuantityControl";
import ProductPicker from "./ProductPicker";
import { useSesion } from "../../services/useSesion";
export default function CartPage() {
  const { value } = useStored(KEYS.cart, []);
  const sesion = useSesion();
  const items = normalizeCart(value);
  const [notice, setNotice] = useState({});
  const [confirmClear, setConfirmClear] = useState(false);
  function run(action, message) {
    try {
      action();
      setNotice({ message, error: false });
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }
  return (
    <div className="cart-page">
      <main className="contenedor-carrito">
        <h1>Mi Carrito</h1>
        <p className="subtitulo">
          Revisa los productos antes de finalizar tu compra.
        </p>
        <Notice error={notice.error}>{notice.message}</Notice>
        <section className="gamer-panel" aria-label="Productos del carrito">
          {items.length ? (
            items.map((item) => (
              <article className="producto-carrito" key={item.id || item.nombre}>
                <div className="producto-info">
                  <h2>{item.nombre}</h2>
                  <p className="muted">Precio: {money(item.precio)}</p>
                  <QuantityControl
                    key={`${item.id || item.nombre}:${item.cantidad}`}
                    item={item}
                    onChange={(quantity) =>
                      run(
                        () => updateQuantity(item.id || item.nombre, quantity),
                        "Cantidad actualizada.",
                      )
                    }
                  />
                  <p className="muted mb-0">
                    Subtotal: {money(item.precio * item.cantidad)}
                  </p>
                </div>
                <button
                  className="btn btn-danger-outline"
                  aria-label={`Eliminar ${item.nombre}`}
                  onClick={() =>
                    run(
                      () => removeFromCart(item.id || item.nombre),
                      "Producto eliminado.",
                    )
                  }
                >
                  Eliminar
                </button>
              </article>
            ))
          ) : (
            <p className="text-center muted my-3">Tu carrito está vacío.</p>
          )}
        </section>
        <OrderSummary items={items}>
          {items.length ? (
            <div className="d-grid gap-2">
              <Link className="btn btn-gamer btn-lg" to="/checkout">
                Finalizar compra
              </Link>
              <button
                className="btn btn-outline-gamer"
                onClick={() => setConfirmClear(true)}
              >
                Vaciar carrito
              </button>
            </div>
          ) : (
            <button className="btn btn-gamer w-100" disabled>
              Finalizar compra
            </button>
          )}
        </OrderSummary>
        <ProductPicker
          onAdd={(product, quantity) =>
            run(
              () => addToCart(product, quantity),
              `${product.nombre} agregado al carrito.`,
            )
          }
        />
        <Link className="volver" to="/cuenta">
          Mi cuenta
        </Link>
        <Link className="volver" to="/productos">Seguir comprando en el catálogo</Link>
        {sesion?.rol === "ADMIN" && <Link className="volver" to="/admin">
          Administración
        </Link>}
        <ConfirmDialog
          open={confirmClear}
          title="Vaciar carrito"
          confirmLabel="Vaciar"
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            run(clearCart, "Carrito vaciado.");
            setConfirmClear(false);
          }}
        >
          ¿Deseas eliminar todos los productos del carrito?
        </ConfirmDialog>
      </main>
    </div>
  );
}
