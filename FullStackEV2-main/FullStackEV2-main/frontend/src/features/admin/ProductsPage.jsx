import CrudPage from "./CrudPage";
import ProductForm from "./ProductForm";
import { productDefaults, normalizeProduct } from "../../services/admin";
import { KEYS } from "../../services/storage";
import { money } from "../../services/money";
const config = {
  kind: "products",
  key: KEYS.products,
  noun: "productos",
  singular: "Producto",
  defaults: productDefaults,
  normalize: normalizeProduct,
  Form: ProductForm,
  description:
    "Gestiona precios, categorías y disponibilidad de Level Up Gamer.",
  columns: [
    { key: "nombre", label: "Nombre" },
    { key: "precio", label: "Precio", render: (item) => money(item.precio) },
    {
      key: "stock",
      label: "Stock",
      render: (item) =>
        Number(item.stock) === 0 ? (
          <span className="badge text-bg-danger">Sin stock</span>
        ) : (
          <span>
            {item.stock}
            {item.stockCritico !== "" &&
              Number(item.stock) <= Number(item.stockCritico) && (
                <span className="badge text-bg-warning ms-2">
                  Stock crítico
                </span>
              )}
          </span>
        ),
    },
    {
      key: "stockCritico",
      label: "Stock crítico",
      render: (item) =>
        item.stockCritico === "" ? "No definido" : item.stockCritico,
    },
    { key: "categoria", label: "Categoría" },
  ],
  search: (item) => [item.nombre, item.categoria, item.descripcion],
  details: (item) => (
    <>
      <p>Descripción: {item.descripcion || "Sin descripción"}</p>
      <p>Imagen: {item.imagen || "Sin imagen"}</p>
    </>
  ),
};
export default function ProductsPage() {
  return <CrudPage config={config} />;
}
