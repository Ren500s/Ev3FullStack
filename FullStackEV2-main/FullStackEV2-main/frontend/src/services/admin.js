import { normalizeRegion } from './regions';
import {
  KEYS,
  read,
  readRaw,
  parseStored,
  requireAdmin,
  writeBatch,
} from "./storage";
import {
  normalizeFields,
  validateProduct,
  validateUser,
  ValidationError,
} from "./validation";
export const productDefaults = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: 0,
  stockCritico: "",
  categoria: "",
  imagen: "",
};
export const userDefaults = {
  run: "",
  nombre: "",
  apellidos: "",
  correo: "",
  password: "",
  fechaNacimiento: "",
  rol: "",
  region: "",
  comuna: "",
  direccion: "",
};
function conValoresIniciales(item, iniciales) {
  const campos = Object.entries(iniciales).map(([campo, inicial]) => [campo, item[campo] ?? inicial]);
  return { ...item, ...Object.fromEntries(campos) };
}

export const normalizeProduct = (item) => conValoresIniciales(item, productDefaults);
export const normalizeUser = (item) => ({
  ...conValoresIniciales(item, userDefaults),
  rol: ({ ADMIN: "Administrador", VENDEDOR: "Vendedor", CLIENTE: "Cliente" })[item.rol] ?? item.rol ?? "",
  region: normalizeRegion(item.region || ""),
});
function currentList(key, revision) {
  requireAdmin();
  const raw = readRaw(key);
  if (raw !== revision)
    throw new Error(
      "La lista cambió en otra pestaña. Cancela la edición y abre nuevamente el registro antes de guardar.",
    );
  return parseStored(key, raw, []);
}
export function saveRecord(kind, values, index, revision) {
  const key = kind === "products" ? KEYS.products : KEYS.users;
  const items = currentList(key, revision);
  if (index !== null && !items[index])
    throw new Error("El registro ya no existe.");
  const defaults = kind === "products" ? productDefaults : userDefaults;
  const record = normalizeFields(
    Object.fromEntries(
      Object.keys(defaults).map((key) => [key, values[key] ?? defaults[key]]),
    ),
  );
  if (kind === "users") {
    record.run = record.run.toUpperCase();
    record.region = normalizeRegion(record.region);
    record.correo = record.correo.toLowerCase();
  }
  const errors =
    kind === "products"
      ? validateProduct(record)
      : validateUser(record, items, index);
  if (Object.keys(errors).length) throw new ValidationError(errors);
  if (kind === "products")
    for (const field of ["precio", "stock", "stockCritico"])
      record[field] = record[field] === "" ? "" : Number(record[field]);
  const saved = { ...(index === null ? {} : items[index]), ...record };
  const next =
    index === null
      ? [...items, saved]
      : items.map((item, i) => (i === index ? saved : item));
  const changes = [[key, next]];
  const active = read(KEYS.user);
  if (
    kind === "users" &&
    index !== null &&
    active?.correo?.toLowerCase() === items[index].correo?.toLowerCase()
  )
    changes.push([KEYS.user, sessionFromUser({ ...active, ...saved })]);
  writeBatch(changes);
}
function sessionFromUser(user) {
  const { password: _password, ...session } = user;
  return session;
}
export function deleteRecord(kind, index, revision) {
  const key = kind === "products" ? KEYS.products : KEYS.users;
  const items = currentList(key, revision);
  if (!items[index]) throw new Error("El registro ya no existe.");
  const changes = [[key, items.filter((_, i) => i !== index)]];
  const active = read(KEYS.user);
  if (
    kind === "users" &&
    active?.correo?.toLowerCase() === items[index].correo?.toLowerCase()
  )
    changes.push([KEYS.user, undefined]);
  writeBatch(changes);
}
