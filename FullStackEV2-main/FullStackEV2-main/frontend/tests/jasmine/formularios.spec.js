import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../src/App';
import { cerrarSesion } from '../../src/auth';
import { apiFalsa } from '../api-falsa';
function abrir(ruta) { render(<MemoryRouter initialEntries={[ruta]}><AppRoutes /></MemoryRouter>); }
function escribir(id,value) { fireEvent.change(document.getElementById(id),{target:{value}}); }
describe('Formularios React — Jasmine en navegador real', () => {
  beforeEach(() => { localStorage.clear(); spyOn(window, 'fetch').and.callFake(apiFalsa().fetch); });
  afterEach(async () => { cleanup(); await cerrarSesion(); localStorage.clear(); });
  it('muestra Login al abrir /login', () => { abrir('/login'); expect(screen.getByRole('heading',{name:'Iniciar sesión'})).toBeTruthy(); });
  it('valida Login vacío y enfoca correo', () => { abrir('/login'); fireEvent.click(screen.getByRole('button',{name:'Ingresar'})); expect(document.activeElement.id).toBe('correo'); expect(document.getElementById('correo').getAttribute('aria-invalid')).toBe('true'); });
  it('muestra y oculta contraseña', () => { abrir('/login'); fireEvent.click(screen.getByRole('button',{name:'Mostrar contraseña'})); expect(document.getElementById('password').type).toBe('text'); fireEvent.click(screen.getByRole('button',{name:'Ocultar contraseña'})); expect(document.getElementById('password').type).toBe('password'); });
  it('navega desde Login a Registro', () => { abrir('/login'); fireEvent.click(screen.getByRole('link',{name:'Regístrate'})); expect(screen.getByRole('heading',{name:'Crea tu cuenta'})).toBeTruthy(); });
  it('limpia comuna al cambiar región', () => { abrir('/registro'); escribir('region','Metropolitana'); escribir('comuna','Santiago'); escribir('region','Biobío'); expect(document.getElementById('comuna').value).toBe(''); expect([...document.getElementById('comuna').options].some(o=>o.value==='Santiago')).toBeFalse(); });
  it('rechaza Registro incompleto sin guardar cuenta', () => { abrir('/registro'); fireEvent.click(screen.getByRole('button',{name:'Registrarse'})); expect(document.querySelectorAll('[aria-invalid=true]').length).toBeGreaterThan(0); expect(localStorage.getItem('usuariosAdmin')).toBeNull(); });
  it('completa registro, login y cierre de sesión', async () => {
    abrir('/registro');
    for(const [id,value] of Object.entries({nombre:'Jordan',apellidos:'Caro',rut:'123456785',correo:'jordan@gmail.com',password:'abcd',confirmarPassword:'abcd',fechaNacimiento:'2000-01-01',direccion:'Calle 123',region:'Metropolitana',comuna:'Santiago'})) escribir(id,value);
    fireEvent.click(screen.getByRole('button',{name:'Registrarse'}));
    expect((await screen.findByRole('status')).textContent).toContain('Registro exitoso');
    escribir('correo','jordan@gmail.com'); escribir('password','abcd');
    fireEvent.click(screen.getByRole('button',{name:'Ingresar'}));
    expect(await screen.findByRole('heading',{name:'Bienvenido, Jordan'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'Cerrar sesión'}));
    expect(localStorage.getItem('usuarioActivo')).toBeNull();
    expect(await screen.findByRole('heading',{name:'Iniciar sesión'})).toBeTruthy();
  });
  it('protege /cuenta sin sesión', () => { abrir('/cuenta'); expect(screen.getByRole('heading',{name:'Iniciar sesión'})).toBeTruthy(); });
  it('informa credenciales incorrectas', async () => { abrir('/login'); escribir('correo','nadie@gmail.com'); escribir('password','abcd'); fireEvent.click(screen.getByRole('button',{name:'Ingresar'})); expect((await screen.findByRole('alert')).textContent).toContain('incorrectos'); });
});
