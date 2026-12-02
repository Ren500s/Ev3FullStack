export const money = (value) => "$" + Number(value).toLocaleString("es-CL");
export function cartTotal(items) {
  const total = items.reduce(
    (sum, item) => sum + item.precio * item.cantidad,
    0,
  );
  if (!Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER)
    throw new Error(
      "El total supera el monto admitido. Reduce las cantidades.",
    );
  return total;
}
