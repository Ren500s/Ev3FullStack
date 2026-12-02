import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { iniciarSesion, leerSesion, registrarUsuario, restaurarSesion, cerrarSesion, validarAcceso, validarRegistro, validarRut } from './auth';
import { solicitarPrivado } from './services/api';
import { apiFalsa, cuentaPrueba } from '../tests/api-falsa';

describe('Autenticación React sobre REST', () => {
  let api;
  beforeEach(() => {
    api = apiFalsa();
    vi.stubGlobal('fetch', api.fetch);
  });
  afterEach(() => cerrarSesion());

  it('valida el RUN y correo y conserva las reglas del formulario', () => {
    expect(validarRut(cuentaPrueba.rut)).toBe(true);
    expect(validarRut('123456784')).toBe(false);
    expect(validarAcceso({ ...cuentaPrueba, correo: 'a@example.com' }).correo).toBeDefined();
    expect(validarRegistro(cuentaPrueba)).toEqual({});
    expect(validarRegistro({ ...cuentaPrueba, confirmarPassword: 'distinta' }).confirmarPassword).toBeDefined();
  });
  it('muestra el rechazo de credenciales y duplicados de la API', async () => {
    await registrarUsuario(cuentaPrueba);
    await expect(registrarUsuario(cuentaPrueba)).rejects.toThrow(/correo ya/);
    await expect(registrarUsuario({ ...cuentaPrueba, correo: 'otro@gmail.com' })).rejects.toThrow(/RUT ya/);
    await expect(iniciarSesion({ ...cuentaPrueba, password: 'otra' })).rejects.toThrow(/incorrectos/);
  });
  it('envía el registro normalizado sin contraseña de confirmación', async () => {
    await registrarUsuario({ ...cuentaPrueba, correo: ' JORDAN@GMAIL.COM ' });
    const registro = api.peticiones.at(-1).datos;
    expect(registro.correo).toBe(cuentaPrueba.correo);
    expect(registro.run).toBe(cuentaPrueba.rut);
    expect(registro.confirmarPassword).toBeUndefined();
    expect(localStorage.getItem('usuariosAdmin')).toBeNull();
  });
  it('carga el perfil con Bearer y restaura la sesión por cookie', async () => {
    await registrarUsuario(cuentaPrueba);
    await iniciarSesion(cuentaPrueba);
    expect(leerSesion().nombre).toBe('Jordan');
    expect(leerSesion().password).toBeUndefined();
    expect(api.peticiones.at(-1).cabeceras.Authorization).toBe('Bearer jwt-prueba');
    await restaurarSesion();
    expect(api.peticiones.at(-2).credenciales).toBe('include');
    expect(localStorage.getItem('usuarioActivo')).toBeNull();
  });
  it('renueva una vez y reintenta una petición tras expirar el acceso', async () => {
    await registrarUsuario(cuentaPrueba);
    await iniciarSesion(cuentaPrueba);
    api.vencerAcceso();
    const perfil = await solicitarPrivado('/usuarios/perfil');
    expect(perfil.correo).toBe(cuentaPrueba.correo);
    expect(api.peticiones.slice(-3).map(item => item.ruta)).toEqual([
      'usuarios/perfil', 'auth/renovar', 'usuarios/perfil',
    ]);
  });
  it('revoca la sesión al cerrar y rechaza datos ficticios de almacenamiento', async () => {
    await registrarUsuario(cuentaPrueba);
    await iniciarSesion(cuentaPrueba);
    localStorage.setItem('usuarioActivo', JSON.stringify({ nombre: 'Falso', rol: 'ADMIN' }));
    await cerrarSesion();
    await restaurarSesion();
    expect(leerSesion()).toBeNull();
  });
});
