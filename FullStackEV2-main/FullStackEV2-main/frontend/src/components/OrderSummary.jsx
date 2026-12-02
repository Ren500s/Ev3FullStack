import { money, cartTotal } from "../services/money";
export default function OrderSummary({ items, children }) {
  return (
    <section className="gamer-panel resumen-carrito">
      <h2>Resumen de compra</h2>
      <ul className="purchase-lines">
        {items.map((item) => (
          <li
            key={item.id || item.nombre}
            className="d-flex justify-content-between gap-3 flex-wrap"
          >
            <span>
              {item.nombre} × {item.cantidad}
            </span>
            <strong>{money(item.precio * item.cantidad)}</strong>
          </li>
        ))}
      </ul>
      <div className="fila-total" aria-live="polite">
        <span>Total:</span>
        <span>{money(cartTotal(items))}</span>
      </div>
      {children}
    </section>
  );
}
