import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { cerrarSesion, iniciarSesion, restaurarSesion } from './auth';
import { apiFalsa } from '../tests/api-falsa';
beforeEach(() => vi.stubGlobal('fetch', apiFalsa().fetch));
afterEach(() => cerrarSesion());
const datos = { nombre:'Jordan', apellidos:'Caro', rut:'123456785', correo:'jordan@gmail.com', password:'abcd', confirmarPassword:'abcd', fechaNacimiento:'2000-01-01', direccion:'Calle 123' };
function abrir(ruta) { render(<MemoryRouter initialEntries={[ruta]}><AppRoutes /></MemoryRouter>); return userEvent.setup(); }
it('completa registro, login y cierre de sesión', async () => {
  const user = abrir('/registro');
  for (const [nombre, value] of Object.entries(datos)) {
    const campo = document.getElementById(nombre);
    if (nombre === 'fechaNacimiento') await user.type(campo,value);
    else await user.type(campo,value);
  }
  await user.selectOptions(screen.getByLabelText('Región'), 'Metropolitana');
  await user.selectOptions(screen.getByLabelText('Comuna'), 'Santiago');
  await user.click(screen.getByRole('button',{name:'Registrarse'}));
  expect(await screen.findByRole('status')).toHaveTextContent('Registro exitoso');
  await user.type(screen.getByLabelText('Correo electrónico'),datos.correo);
  await user.type(screen.getByLabelText('Contraseña',{exact:true}),datos.password);
  await user.click(screen.getByRole('button',{name:'Ingresar'}));
  expect(await screen.findByRole('heading',{name:'Bienvenido, Jordan'})).toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:'Cerrar sesión'}));
  expect(await screen.findByRole('heading',{name:'Iniciar sesión'})).toBeInTheDocument();
  expect(localStorage.getItem('usuarioActivo')).toBeNull();
});
it('muestra errores asociados y enfoca el primer campo inválido', async () => {
  const user = abrir('/login');
  await user.click(screen.getByRole('button',{name:'Ingresar'}));
  expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-invalid','true');
  expect(screen.getByLabelText('Correo electrónico')).toHaveFocus();
  expect(screen.getByLabelText('Contraseña',{exact:true})).toHaveAccessibleDescription(/entre 4 y 10/);
});
it('permite mostrar y ocultar contraseña sin enviar', async () => {
  const user = abrir('/login');
  await user.click(screen.getByRole('button',{name:'Mostrar contraseña'}));
  expect(screen.getByLabelText('Contraseña',{exact:true})).toHaveAttribute('type','text');
  await user.click(screen.getByRole('button',{name:'Ocultar contraseña'}));
  expect(screen.getByLabelText('Contraseña',{exact:true})).toHaveAttribute('type','password');
});
it('cambia las comunas y limpia la selección al cambiar región', async () => {
  const user = abrir('/registro');
  expect(screen.getByLabelText('Comuna')).toBeDisabled();
  await user.selectOptions(screen.getByLabelText('Región'),'Metropolitana');
  await user.selectOptions(screen.getByLabelText('Comuna'),'Santiago');
  await user.selectOptions(screen.getByLabelText('Región'),'Biobío');
  expect(screen.getByLabelText('Comuna')).toHaveValue('');
  expect(screen.queryByRole('option',{name:'Santiago'})).not.toBeInTheDocument();
});
it('protege la cuenta sin sesión', () => { abrir('/cuenta'); expect(screen.getByRole('heading',{name:'Iniciar sesión'})).toBeInTheDocument(); });
it('restaura el perfil al volver a abrir cuenta', async () => {
  vi.stubGlobal('fetch', apiFalsa({ usuarios: [{ ...datos, rol: 'CLIENTE' }] }).fetch);
  await iniciarSesion(datos);
  await restaurarSesion();
  abrir('/cuenta');
  expect(screen.getByRole('heading',{name:'Bienvenido, Jordan'})).toBeInTheDocument();
});
it('ofrece navegación entre formularios y ruta inexistente', async () => {
  const user = abrir('/desconocida');
  await user.click(screen.getByRole('link',{name:'Volver al inicio'}));
  expect(screen.getByRole('heading',{name:'TU PRÓXIMA PARTIDA COMIENZA AQUÍ'})).toBeInTheDocument();
  await user.click(screen.getByRole('link',{name:'Login'}));
  await user.click(screen.getByRole('link',{name:'Regístrate'}));
  expect(screen.getByRole('heading',{name:'Crea tu cuenta'})).toBeInTheDocument();
  await user.click(screen.getByRole('link',{name:'Inicia sesión'}));
  expect(screen.getByRole('heading',{name:'Iniciar sesión'})).toBeInTheDocument();
});
it('informa credenciales incorrectas', async () => {
  const user = abrir('/login');
  await user.type(screen.getByLabelText('Correo electrónico'),'nadie@gmail.com');
  await user.type(screen.getByLabelText('Contraseña',{exact:true}),'abcd');
  await user.click(screen.getByRole('button',{name:'Ingresar'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
});

it('ignora una sesión ficticia guardada en localStorage', () => {
  localStorage.setItem('usuarioActivo', JSON.stringify({ nombre: 'Falso', rol: 'ADMIN' }));
  abrir('/admin');
  expect(screen.getByRole('heading', { name: 'Acceso restringido' })).toBeInTheDocument();
});
