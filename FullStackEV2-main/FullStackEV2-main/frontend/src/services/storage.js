// Un único evento permite integrar futuros componentes sin cambiar las claves originales.
const CHANGE_EVENT = "levelup:storage";
export const KEYS = Object.freeze({
  cart: "carrito",
  user: "usuarioActivo",
  products: "productosAdmin",
  users: "usuariosAdmin",
  orders: "ordenes",
});
export function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    throw new Error("El navegador no permite acceder al almacenamiento local.");
  }
}
export function parseStored(key, raw, fallback) {
  if (raw === null) return fallback;
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error(
      `Los datos de ${key} no son JSON válido. No se han borrado; respáldalos y corrígelos antes de continuar.`,
    );
  }
  if (
    Array.isArray(fallback) &&
    (!Array.isArray(value) ||
      value.some(
        (item) => !item || typeof item !== "object" || Array.isArray(item),
      ))
  ) {
    throw new Error(
      `La lista ${key} tiene un formato inválido. No se han reemplazado los datos.`,
    );
  }
  return value;
}
export function read(key, fallback = null) {
  return parseStored(key, readRaw(key), fallback);
}
export function subscribe(listener) {
  window.addEventListener("storage", listener);
  window.addEventListener("pageshow", listener);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("pageshow", listener);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}
// Guardados de varias claves se revierten juntos ante cuotas o permisos insuficientes.
export function writeBatch(changes) {
  const originals = changes.map(([key]) => [key, readRaw(key)]);
  const written = [];
  try {
    for (const [key, value] of changes) {
      if (value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
      written.push(key);
    }
  } catch {
    let restored = true;
    for (const [key, value] of originals
      .filter(([key]) => written.includes(key))
      .reverse()) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {
        restored = false;
      }
    }
    throw new Error(
      restored
        ? "No se pudo guardar. Comprueba el espacio y los permisos del navegador; tus datos anteriores se conservaron."
        : "El almacenamiento falló. Revisa las órdenes y los datos guardados antes de volver a intentarlo.",
    );
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
export function write(key, value) {
  writeBatch([[key, value]]);
}
export function requireAdmin() {
  const user = read(KEYS.user);
  if (user?.rol !== "Administrador")
    throw new Error("Debes iniciar sesión como Administrador.");
  return user;
}
