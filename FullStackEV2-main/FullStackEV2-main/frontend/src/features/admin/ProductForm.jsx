import FormField from "../../components/FormField";
import { categories } from "../../services/validation";
export default function ProductForm({ values, errors, onChange }) {
  const fields = [
    ["nombre", "Nombre *", { maxLength: 100, required: true }],
    [
      "descripcion",
      "Descripción (opcional)",
      { maxLength: 500, multiline: true },
    ],
    [
      "precio",
      "Precio (CLP) *",
      { type: "number", min: 0, step: "any", required: true },
    ],
    ["stock", "Stock *", { type: "number", min: 0, step: 1, required: true }],
    [
      "stockCritico",
      "Stock crítico (opcional)",
      { type: "number", min: 0, step: 1 },
    ],
    ["categoria", "Categoría *", { options: categories, required: true }],
  ];
  return (
    <div className="row g-3">
      {fields.map(([key, label, props]) => (
        <FormField
          className="col-md-6"
          key={key}
          name={key}
          label={label}
          value={values[key]}
          error={errors[key]}
          onChange={(event) =>
            onChange({ ...values, [key]: event.target.value })
          }
          {...props}
        />
      ))}
      <div className="col-12">
        <label className="form-label" htmlFor="imagen">
          Imagen (opcional)
        </label>
        <input
          className="form-control"
          id="imagen"
          name="imagen"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files[0];
            if (file) onChange({ ...values, imagen: file.name });
          }}
        />
        <p className="form-text">
          Archivo guardado: {values.imagen || "Sin imagen"}. Se conserva el
          nombre del archivo, como en el proyecto original.
        </p>
      </div>
    </div>
  );
}
