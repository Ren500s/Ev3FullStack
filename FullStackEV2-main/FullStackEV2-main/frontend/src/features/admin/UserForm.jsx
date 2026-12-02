import FormField from "../../components/FormField";
import { regions, roles } from "../../services/validation";
export default function UserForm({ values, errors, onChange }) {
  const fields = [
    [
      "run",
      "RUN sin puntos ni guion *",
      { minLength: 7, maxLength: 9, required: true },
    ],
    ["nombre", "Nombre *", { maxLength: 50, required: true }],
    ["apellidos", "Apellidos *", { maxLength: 100, required: true }],
    [
      "correo",
      "Correo electrónico *",
      { type: "email", maxLength: 100, required: true },
    ],
    [
      "password",
      "Contraseña *",
      {
        type: "password",
        minLength: 4,
        maxLength: 10,
        autoComplete: "new-password",
        required: true,
      },
    ],
    ["fechaNacimiento", "Fecha de nacimiento (opcional)", { type: "date" }],
    ["rol", "Tipo de usuario *", { options: roles, required: true }],
    ["region", "Región (opcional)", { options: Object.keys(regions) }],
    [
      "comuna",
      "Comuna (opcional)",
      { options: regions[values.region] || [], disabled: !values.region },
    ],
    ["direccion", "Dirección *", { maxLength: 300, required: true }],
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
            onChange({
              ...values,
              [key]: event.target.value,
              ...(key === "region" ? { comuna: "" } : {}),
            })
          }
          {...props}
        />
      ))}
    </div>
  );
}
