// Contrato compartido con la demostración HTML y el administrador.
import { guardarToken, renovarToken, solicitar, solicitarPrivado } from './services/api';
import { regions as comunas } from './services/regions';
export { comunas };
export const normalizarCorreo = correo => correo.trim().toLowerCase();
export function validarRut(rut) {
  if (!/^[1-9]\d{5,7}[\dkK]$/.test(rut)) return false;
  let suma = 0, factor = 2;
  for (const numero of rut.slice(0, -1).split('').reverse()) {
    suma += Number(numero) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const dv = 11 - suma % 11;
  return rut.slice(-1).toUpperCase() === (dv === 11 ? '0' : dv === 10 ? 'K' : String(dv));
}
export function validarAcceso(datos) {
  const errores = {};
  const correo = normalizarCorreo(datos.correo);
  if (correo.length > 100 || !/^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(correo))
    errores.correo = 'Ingresa un correo válido @duoc.cl, @profesor.duoc.cl o @gmail.com (máximo 100 caracteres).';
  if (!datos.password.trim() || datos.password.length < 4 || datos.password.length > 10)
    errores.password = 'La contraseña debe tener entre 4 y 10 caracteres.';
  return errores;
}
export function validarRegistro(datos, hoy = new Date()) {
  const errores = validarAcceso(datos);
  for (const [campo, limite] of [['nombre', 50], ['apellidos', 100], ['direccion', 300]]) {
    if (!datos[campo]?.trim() || datos[campo].trim().length > limite)
      errores[campo] = `Campo obligatorio, máximo ${limite} caracteres.`;
  }
  if (!validarRut(datos.rut.trim())) errores.rut = 'Ingresa un RUT válido sin puntos ni guion.';
  if (datos.confirmarPassword !== datos.password || !datos.confirmarPassword)
    errores.confirmarPassword = 'Las contraseñas no coinciden.';
  const nacimiento = new Date(`${datos.fechaNacimiento}T00:00:00`);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  if (hoy.getMonth() < nacimiento.getMonth() || (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate())) edad--;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fechaNacimiento) || Number.isNaN(nacimiento.getTime()) || nacimiento.toLocaleDateString('sv-SE') !== datos.fechaNacimiento || edad < 18 || nacimiento > hoy)
    errores.fechaNacimiento = 'Debes tener al menos 18 años e ingresar una fecha válida.';
  if (!Object.hasOwn(comunas, datos.region)) errores.region = 'Selecciona una región.';
  if (!comunas[datos.region]?.includes(datos.comuna)) errores.comuna = 'Selecciona una comuna de tu región.';
  return errores;
}
let sesion = null;
const evento = 'levelup:sesion';

export function actualizarSesion(perfil) {
  if (perfil === null) guardarToken(null);
  sesion = perfil;
  window.dispatchEvent(new Event(evento));
}

window.addEventListener('levelup:sesion-vencida', () => actualizarSesion(null));

export function suscribirSesion(escuchar) {
  window.addEventListener(evento, escuchar);
  return () => window.removeEventListener(evento, escuchar);
}

export async function registrarUsuario(datos) {
  if (Object.keys(validarRegistro(datos)).length) throw new Error('Revisa los campos del formulario.');
  const { rut, confirmarPassword: _confirmacion, ...registro } = datos;
  return solicitar('/auth/registro', {
    metodo: 'POST',
    datos: { ...registro, run: rut.trim().toUpperCase(), correo: normalizarCorreo(registro.correo) },
  });
}

export async function iniciarSesion(datos) {
  const acceso = await solicitar('/auth/login', {
    metodo: 'POST',
    sesion: true,
    datos: { correo: normalizarCorreo(datos.correo), password: datos.password },
  });
  guardarToken(acceso.token);
  const perfil = await solicitarPrivado('/usuarios/perfil');
  actualizarSesion(perfil);
  return perfil;
}

export async function restaurarSesion() {
  try {
    await renovarToken();
    actualizarSesion(await solicitarPrivado('/usuarios/perfil'));
  } catch (error) {
    if (error.estado !== 401) throw error;
    actualizarSesion(null);
  }
}

export function leerSesion() {
  return sesion;
}

export async function cerrarSesion() {
  const cerrar = () => solicitar('/auth/salir', { metodo: 'POST', sesion: true });
  await (navigator.locks ? navigator.locks.request('levelup-sesion', cerrar) : cerrar());
  guardarToken(null);
  actualizarSesion(null);
}
