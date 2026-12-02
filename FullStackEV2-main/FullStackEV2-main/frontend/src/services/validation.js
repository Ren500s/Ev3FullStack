import { regions, normalizeRegion } from './regions';
export const categories = [
  "Juegos",
  "Consolas",
  "Accesorios",
  "Computadores Gamer",
  "Computadores",
  "Sillas Gamer",
  "Mouse",
  "Mousepad",
];
export const roles = ["Administrador", "Vendedor", "Cliente"];
export { regions } from './regions';
export function normalizeFields(values) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      key === "password" ? String(value ?? "") : String(value ?? "").trim(),
    ]),
  );
}
export function validRun(run) {
  if (!/^[0-9]{6,8}[0-9K]$/.test(run)) return false;
  let sum = 0,
    multiplier = 2;
  for (let i = run.length - 2; i >= 0; i--) {
    sum += Number(run[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const digit = 11 - (sum % 11);
  return (
    run.at(-1) === (digit === 11 ? "0" : digit === 10 ? "K" : String(digit))
  );
}
export function validEmail(email) {
  return (
    email.length <= 100 &&
    /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(
      email.toLowerCase(),
    )
  );
}
export function validateBuyer(buyer) {
  const errors = {};
  if (!buyer.nombre || buyer.nombre.length > 50)
    errors.nombre =
      "El nombre es obligatorio y no puede superar 50 caracteres.";
  if ((buyer.apellidos || "").length > 100)
    errors.apellidos = "Los apellidos no pueden superar 100 caracteres.";
  if (!validEmail(buyer.correo || ""))
    errors.correo =
      "Use un correo válido @duoc.cl, @profesor.duoc.cl o @gmail.com (máximo 100 caracteres).";
  if ((buyer.direccion || "").length > 300)
    errors.direccion = "La dirección no puede superar 300 caracteres.";
  return errors;
}
export function validateProduct(product) {
  const errors = {};
  if (!product.nombre || product.nombre.length > 100)
    errors.nombre =
      "El nombre es obligatorio y no puede superar 100 caracteres.";
  if (product.descripcion.length > 500)
    errors.descripcion = "La descripción no puede superar 500 caracteres.";
  for (const key of ["precio", "stock", "stockCritico"]) {
    if (key === "stockCritico" && product[key] === "") continue;
    const number = Number(product[key]);
    if (
      product[key] === "" ||
      !Number.isFinite(number) ||
      number < 0 ||
      number > 2147483647 ||
      !Number.isSafeInteger(number)
    )
      errors[key] =
        key === "precio"
          ? "Ingrese un precio entero igual o mayor a 0."
          : "Ingrese un número entero igual o mayor a 0.";
  }
  if (!categories.includes(product.categoria))
    errors.categoria = "Seleccione una categoría.";
  return errors;
}
export function validateUser(user, users, editingIndex = null) {
  const errors = validateBuyer(user);
  if (!validRun(user.run))
    errors.run =
      "Ingrese un RUN chileno válido, sin puntos ni guion (7 a 9 caracteres).";
  if (!user.apellidos) errors.apellidos = "Los apellidos son obligatorios.";
  if (!user.direccion) errors.direccion = "La dirección es obligatoria.";
  if (user.password.length < 4 || user.password.length > 10)
    errors.password = "La contraseña debe tener entre 4 y 10 caracteres.";
  if (!roles.includes(user.rol)) errors.rol = "Seleccione un tipo de usuario.";
  for (const key of ["run", "correo"]) {
    if (
      users.some(
        (item, index) =>
          index !== editingIndex &&
          String(item[key] || "").toLowerCase() === user[key].toLowerCase(),
      )
    )
      errors[key] =
        key === "run"
          ? "Este RUN ya está registrado."
          : "Este correo ya está registrado.";
  }
  if (user.region && !regions[normalizeRegion(user.region)])
    errors.region = "Seleccione una región válida.";
  if (user.comuna && !regions[normalizeRegion(user.region)]?.includes(user.comuna))
    errors.comuna = "La comuna debe pertenecer a la región seleccionada.";
  return errors;
}
export class ValidationError extends Error {
  constructor(errors) {
    super("Revisa los campos indicados.");
    this.fields = errors;
  }
}
