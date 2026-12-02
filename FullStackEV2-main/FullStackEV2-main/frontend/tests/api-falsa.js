import { publicProducts } from '../src/data/publicProducts';

export const cuentaPrueba = {
  nombre: 'Jordan', apellidos: 'Caro', rut: '123456785', correo: 'jordan@gmail.com',
  password: 'abcd', confirmarPassword: 'abcd', fechaNacimiento: '2000-01-01',
  region: 'Valparaíso', comuna: 'Viña del Mar', direccion: 'Calle 123',
};

function respuesta(datos, status = 200) {
  return new Response(status === 204 ? null : JSON.stringify(datos), {
    status, headers: { 'Content-Type': 'application/json' },
  });
}

export function apiFalsa({ productos = publicProducts, usuarios = [], ordenes = [] } = {}) {
  const peticiones = [];
  const listas = {
    productos: productos.map(item => ({ stock: 5, ...item })),
    usuarios: usuarios.map(item => ({ ...item })),
    ordenes: ordenes.map(item => ({ ...item })),
  };
  let perfil = null;
  let acceso = false;
  function iniciar(usuario) {
    const { password: _clave, ...datos } = usuario;
    perfil = datos;
    acceso = true;
    return respuesta({ ...datos, token: 'jwt-prueba' });
  }
  const fetch = async (url, opciones = {}) => {
    const ruta = new URL(url).pathname.replace('/api/v1/', '');
    const metodo = opciones.method || 'GET';
    const datos = opciones.body ? JSON.parse(opciones.body) : null;
    const cabeceras = opciones.headers || {};
    peticiones.push({ ruta, metodo, datos, cabeceras, credenciales: opciones.credentials });
    if (ruta === 'auth/registro') {
      if (listas.usuarios.some(item => item.correo === datos.correo)) return respuesta({ detail: 'El correo ya está registrado' }, 400);
      if (listas.usuarios.some(item => item.run === datos.run)) return respuesta({ detail: 'El RUT ya está registrado' }, 400);
      listas.usuarios.push({ ...datos, rol: 'CLIENTE', id: listas.usuarios.length + 1 });
      return respuesta('Registrado', 201);
    }
    if (ruta === 'auth/login') {
      const usuario = listas.usuarios.find(item => item.correo === datos.correo && item.password === datos.password);
      return usuario ? iniciar(usuario) : respuesta({ detail: 'Correo o contraseña incorrectos' }, 401);
    }
    if (ruta === 'auth/renovar') return perfil ? iniciar(perfil) : respuesta(null, 401);
    if (ruta === 'auth/salir') {
      perfil = null;
      acceso = false;
      return respuesta(null, 204);
    }
    if (ruta === 'usuarios/perfil') {
      return acceso && cabeceras.Authorization ? respuesta(perfil) : respuesta(null, 401);
    }

    const [recurso, id, idPropio] = ruta.split('/');
    const lista = listas[recurso];
    if (!lista) return respuesta(null, 404);
    if (!(recurso === 'productos' && metodo === 'GET') && !(acceso && cabeceras.Authorization)) return respuesta(null, 401);
    if (recurso === 'usuarios' && perfil.rol !== 'ADMIN') return respuesta(null, 403);
    if (recurso === 'ordenes' && id === 'propias') {
      const orden = lista.find(item => String(item.id) === idPropio && item.correo === perfil.correo);
      return orden ? respuesta(orden) : respuesta(null, 404);
    }
    if (recurso === 'ordenes' && metodo === 'POST') {
      const lineas = datos.productos.map(({ id, cantidad }) => ({
        ...listas.productos.find(item => String(item.id) === id), cantidad,
      }));
      const orden = {
        id: Math.max(0, ...lista.map(item => item.id)) + 1,
        cliente: [datos.nombre, datos.apellidos].filter(Boolean).join(' '),
        correo: perfil.correo, direccion: datos.direccion, productos: lineas,
        fecha: '2026-12-02T10:00:00Z', estado: 'Pendiente',
        total: lineas.reduce((total, linea) => total + linea.precio * linea.cantidad, 0),
      };
      lista.push(orden);
      return respuesta(orden, 201);
    }
    const publicar = ({ password: _clave, ...datos }) => datos;
    if (metodo === 'POST') {
      const item = { ...datos, id: String(lista.length + 1) };
      lista.push(item);
      return respuesta(publicar(item), 201);
    }
    const indice = lista.findIndex(item => String(item.id) === id);
    if (id && indice < 0) return respuesta({ detail: 'Registro no encontrado' }, 404);
    if (metodo === 'PUT') {
      lista[indice] = { ...lista[indice], ...datos };
      return respuesta(publicar(lista[indice]));
    }
    if (metodo === 'DELETE') {
      lista.splice(indice, 1);
      return respuesta(null, 204);
    }
    return respuesta(id ? publicar(lista[indice]) : lista.map(publicar));
  };
  return { fetch, peticiones, listas, vencerAcceso: () => { acceso = false; } };
}
