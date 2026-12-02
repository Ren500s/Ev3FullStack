import { KEYS, readRaw, write } from "./storage";
import { getCart } from "./cart";
import { normalizeFields, validateBuyer, ValidationError } from "./validation";
import { leerSesion } from "../auth";
import { solicitar, solicitarPrivado } from "./api";

export async function placeOrder(values, expectedCart, expectedEmail) {
  const confirm = async () => {
    const user = leerSesion();
    if (!user?.correo || user.correo !== expectedEmail)
      throw new Error("La sesión cambió. Revisa los datos del cliente antes de confirmar.");
    const buyer = normalizeFields(values);
    buyer.correo = user.correo;
    const errors = validateBuyer(buyer);
    if (Object.keys(errors).length) throw new ValidationError(errors);
    if (readRaw(KEYS.cart) !== expectedCart)
      throw new Error("El carrito cambió en otra pestaña. Revisa el resumen y confirma nuevamente.");
    const products = getCart();
    if (!products.length) throw new Error("Tu carrito está vacío.");
    const catalogo = products.some(item => !item.id) ? await solicitar('/productos') : [];
    const productos = products.map(item => {
      const id = item.id || catalogo.find(producto => producto.nombre === item.nombre)?.id;
      if (!id) throw new Error(`El producto ${item.nombre} ya no está disponible.`);
      return { id, cantidad: item.cantidad };
    });
    const orden = await solicitarPrivado('/ordenes', {
      metodo: 'POST',
      datos: { nombre: buyer.nombre, apellidos: buyer.apellidos, direccion: buyer.direccion, productos },
    });
    let carritoVaciado = false;
    try {
      if (readRaw(KEYS.cart) === expectedCart) {
        write(KEYS.cart, []);
        carritoVaciado = true;
      }
    } catch {
      carritoVaciado = false;
    }
    return { ...orden, carritoVaciado };
  };
  // Serializa confirmaciones de pestañas del mismo origen cuando Web Locks está disponible.
  return navigator.locks ? navigator.locks.request("levelup-confirm-order", confirm) : confirm();
}
