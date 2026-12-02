import { apiFalsa, cuentaPrueba } from '../api-falsa';
import { solicitarPrivado } from '../../src/services/api';
import { iniciarSesion, leerSesion, registrarUsuario, restaurarSesion, cerrarSesion, validarAcceso, validarRegistro, validarRut } from '../../src/auth';
const cuenta = {nombre:'Jordan',apellidos:'Caro',rut:'123456785',correo:'jordan@gmail.com',password:'abcd',confirmarPassword:'abcd',fechaNacimiento:'2000-01-01',region:'Metropolitana',comuna:'Santiago',direccion:'Calle 123'};
describe('Login y Registro — lógica real React', () => {
  let api;
  beforeEach(() => {
    localStorage.clear();
    api = apiFalsa();
    spyOn(window, 'fetch').and.callFake(api.fetch);
  });
  afterEach(async () => { await cerrarSesion(); localStorage.clear(); });
  it('acepta RUT chileno con módulo 11', () => expect(validarRut(cuenta.rut)).toBeTrue());
  it('acepta dígito K en minúscula', () => expect(validarRut('1000005k')).toBeTrue());
  it('rechaza dígito verificador incorrecto', () => expect(validarRut('123456784')).toBeFalse());
  it('rechaza RUT con puntos y guion', () => expect(validarRut('12.345.678-5')).toBeFalse());
  for (const correo of ['a@duoc.cl','a@profesor.duoc.cl',' A@GMAIL.COM '])
    it(`acepta correo ${correo}`, () => expect(validarAcceso({...cuenta,correo})).toEqual({}));
  for (const correo of ['@gmail.com','a@@gmail.com','a@example.com','a b@gmail.com'])
    it(`rechaza correo ${correo}`, () => expect(validarAcceso({...cuenta,correo}).correo).toBeDefined());
  it('rechaza correo de más de 100 caracteres', () => expect(validarAcceso({...cuenta,correo:'a'.repeat(100)+'@gmail.com'}).correo).toBeDefined());
  it('acepta contraseñas en ambos límites', () => { for(const password of ['1234','1234567890']) expect(validarAcceso({...cuenta,password})).toEqual({}); });
  it('rechaza contraseñas fuera de límites', () => { for(const password of ['123','12345678901','    ']) expect(validarAcceso({...cuenta,password}).password).toBeDefined(); });
  it('rechaza confirmación distinta', () => expect(validarRegistro({...cuenta,confirmarPassword:'otra'}).confirmarPassword).toBeDefined());
  it('requiere nombre, apellidos y dirección', () => { const e=validarRegistro({...cuenta,nombre:' ',apellidos:'',direccion:''}); for(const c of ['nombre','apellidos','direccion']) expect(e[c]).toBeDefined(); });
  it('respeta máximos de longitud', () => { const e=validarRegistro({...cuenta,nombre:'a'.repeat(51),apellidos:'a'.repeat(101),direccion:'a'.repeat(301)}); for(const c of ['nombre','apellidos','direccion']) expect(e[c]).toBeDefined(); });
  it('acepta mayoría de edad el día exacto del cumpleaños', () => expect(validarRegistro({...cuenta,fechaNacimiento:'2008-11-11'},new Date(2026,10,11))).toEqual({}));
  it('rechaza un menor por un día', () => expect(validarRegistro({...cuenta,fechaNacimiento:'2008-11-12'},new Date(2026,10,11)).fechaNacimiento).toBeDefined());
  it('rechaza fecha inexistente', () => expect(validarRegistro({...cuenta,fechaNacimiento:'2000-02-31'}).fechaNacimiento).toBeDefined());
  it('rechaza comuna de otra región', () => expect(validarRegistro({...cuenta,comuna:'Concepción'}).comuna).toBeDefined());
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
  it('rechaza credenciales incorrectas y registros duplicados', async () => {
    await registrarUsuario(cuentaPrueba);
    await expectAsync(iniciarSesion({ ...cuentaPrueba, password: 'otra' })).toBeRejectedWithError(/incorrectos/);
    await expectAsync(registrarUsuario(cuentaPrueba)).toBeRejectedWithError(/correo ya/);
    await expectAsync(registrarUsuario({ ...cuentaPrueba, correo: 'otro@gmail.com' })).toBeRejectedWithError(/RUT ya/);
  });
});
