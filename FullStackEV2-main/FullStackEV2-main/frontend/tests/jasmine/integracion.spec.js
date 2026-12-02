import { render, screen, fireEvent, cleanup, act, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../src/App';
import { iniciarSesion, registrarUsuario, restaurarSesion, cerrarSesion } from '../../src/auth';
import { addToCart } from '../../src/services/cart';
import { apiFalsa, cuentaPrueba } from '../api-falsa';

const admin = {
  ...cuentaPrueba, id: 90, run: '111111111', nombre: 'Admin', correo: 'admin@gmail.com', rol: 'ADMIN',
};
const vendedor = { nombre: 'Vendedor', correo: 'ventas@gmail.com', password: 'abcd', rol: 'VENDEDOR' };
const abrir = ruta => render(<MemoryRouter initialEntries={[ruta]}><AppRoutes /></MemoryRouter>);
const pulsar = nombre => fireEvent.click(screen.getByRole('button', { name: nombre }));

describe('Integración React con el contrato REST', () => {
  let api;
  beforeEach(() => {
    localStorage.clear();
    api = apiFalsa({ usuarios: [admin, vendedor] });
    spyOn(window, 'fetch').and.callFake(api.fetch);
  });
  afterEach(async () => { cleanup(); await cerrarSesion(); localStorage.clear(); });

  it('registra, compra y consulta el comprobante tras restaurar la sesión', async () => {
    await registrarUsuario(cuentaPrueba);
    await iniciarSesion(cuentaPrueba);
    addToCart(api.listas.productos[0], 2);
    abrir('/checkout');
    expect(screen.getByLabelText('Correo de la sesión *').value).toBe(cuentaPrueba.correo);
    pulsar('Confirmar compra');
    await screen.findByRole('heading', { name: 'Compra realizada correctamente' });
    const compra = api.peticiones.find(item => item.ruta === 'ordenes' && item.metodo === 'POST');
    expect(compra.datos.productos).toEqual([{ id: 'catan', cantidad: 2 }]);
    expect(api.listas.ordenes[0].total).toBe(59980);
    expect(JSON.parse(localStorage.getItem('carrito'))).toEqual([]);
    expect(localStorage.getItem('ordenes')).toBeNull();
    cleanup();
    await restaurarSesion();
    abrir('/checkout/orden/1');
    await screen.findByRole('heading', { name: 'Compra realizada correctamente' });
  });

  it('la salida revoca el panel y un cliente no entra por URL', async () => {
    await iniciarSesion(admin);
    abrir('/admin/usuarios');
    expect(screen.getByRole('heading', { name: 'Administrar usuarios' })).toBeTruthy();
    await act(() => cerrarSesion());
    expect(screen.getByRole('heading', { name: 'Acceso restringido' })).toBeTruthy();
    cleanup();
    await registrarUsuario(cuentaPrueba);
    await iniciarSesion(cuentaPrueba);
    abrir('/admin/productos');
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('actualiza el perfil de la cuenta administradora después de editarla', async () => {
    await iniciarSesion(admin);
    abrir('/admin/usuarios');
    fireEvent.click(await screen.findByRole('button', { name: 'Editar Admin' }));
    fireEvent.change(document.getElementById('nombre'), { target: { value: 'Admin actualizado' } });
    pulsar('Guardar cambios');
    await screen.findByRole('button', { name: 'Editar Admin actualizado' });
    fireEvent.click(screen.getByRole('link', { name: 'Mi cuenta' }));
    expect(screen.getByRole('heading', { name: 'Bienvenido, Admin actualizado' })).toBeTruthy();
  });

  it('el vendedor ve productos y órdenes sin acciones de administración', async () => {
    await iniciarSesion(vendedor);
    abrir('/cuenta');
    expect(screen.getByRole('heading', { name: 'Consultar productos' })).toBeTruthy();
    expect(await screen.findByText('Catan')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Guardar|Editar|Eliminar/ })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Órdenes' }));
    expect(screen.getByRole('heading', { name: 'Órdenes' })).toBeTruthy();
    cleanup();
    abrir('/admin/usuarios');
    expect(screen.getByRole('heading', { name: 'Acceso restringido' })).toBeTruthy();
  });

  it('edita un usuario con región acentuada y elimina con confirmación', async () => {
    await registrarUsuario(cuentaPrueba);
    await iniciarSesion(admin);
    abrir('/admin/usuarios');
    fireEvent.click(await screen.findByRole('button', { name: 'Editar Jordan' }));
    expect(screen.getByLabelText('Región (opcional)').value).toBe('Valparaíso');
    expect(screen.getByLabelText('Comuna (opcional)').value).toBe('Viña del Mar');
    fireEvent.change(document.getElementById('nombre'), { target: { value: 'Jordan editado' } });
    pulsar('Guardar cambios');
    await screen.findByRole('button', { name: 'Editar Jordan editado' });
    expect(api.listas.usuarios.find(item => item.correo === cuentaPrueba.correo).region).toBe('Valparaíso');
    pulsar('Eliminar Jordan editado');
    const dialogo = screen.getByRole('dialog');
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Eliminar' }));
    expect((await screen.findByText('Usuario eliminado correctamente.'))).toBeTruthy();
  });

  for (const [ruta, titulo] of [
    ['/carrito/carrito.html', 'Mi Carrito'],
    ['/checkout/checkout.html', 'Checkout'],
    ['/admin/usuarios-admin.html', 'Acceso restringido'],
  ]) {
    it(`resuelve el enlace histórico ${ruta}`, () => {
      abrir(ruta);
      expect(screen.getByRole('heading', { name: titulo })).toBeTruthy();
    });
  }
});
