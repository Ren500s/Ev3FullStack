const base = import.meta.env?.VITE_API_URL || 'http://localhost:8080/api/v1';
let token = null;
let renovacion;

export class ErrorApi extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

export function guardarToken(nuevo) {
  token = nuevo;
}

export async function solicitar(ruta, { metodo = 'GET', datos, sesion = false, signal } = {}) {
  const headers = {};
  if (datos !== undefined) headers['Content-Type'] = 'application/json';
  if (token && !sesion) headers.Authorization = `Bearer ${token}`;
  if (sesion) headers['X-Sesion'] = 'web';
  const respuesta = await fetch(base + ruta, {
    method: metodo,
    headers,
    credentials: sesion ? 'include' : 'omit',
    body: datos === undefined ? undefined : JSON.stringify(datos),
    signal,
  });
  if (respuesta.status === 204) return null;
  const tipo = respuesta.headers.get('content-type') || '';
  const cuerpo = tipo.includes('json') ? await respuesta.json() : await respuesta.text();
  if (!respuesta.ok) {
    const mensaje = typeof cuerpo === 'string' ? cuerpo : cuerpo?.detail || cuerpo?.message;
    throw new ErrorApi(respuesta.status, mensaje || `La solicitud falló (${respuesta.status}).`);
  }
  return cuerpo;
}

export function renovarToken() {
  if (!renovacion) {
    const renovar = () => solicitar('/auth/renovar', { metodo: 'POST', sesion: true })
      .then(sesion => guardarToken(sesion.token));
    renovacion = (navigator.locks ? navigator.locks.request('levelup-sesion', renovar) : renovar())
      .finally(() => { renovacion = undefined; });
  }
  return renovacion;
}

export async function solicitarPrivado(ruta, opciones) {
  const anterior = token;
  try {
    return await solicitar(ruta, opciones);
  } catch (error) {
    if (error.estado !== 401) throw error;
    if (anterior === token || !token) {
      try {
        await renovarToken();
      } catch (fallo) {
        if (fallo.estado === 401) {
          guardarToken(null);
          window.dispatchEvent(new Event('levelup:sesion-vencida'));
        }
        throw fallo;
      }
    }
    return solicitar(ruta, opciones);
  }
}
