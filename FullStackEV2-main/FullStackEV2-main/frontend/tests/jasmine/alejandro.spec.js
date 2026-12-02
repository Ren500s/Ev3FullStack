import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../src/App';
import { addToCart, getCart, updateQuantity } from '../../src/services/cart';
import { cartTotal } from '../../src/services/money';
import { placeOrder } from '../../src/services/checkout';
import { saveRecord, deleteRecord } from '../../src/services/admin';
import { iniciarSesion, cerrarSesion } from '../../src/auth';
import { apiFalsa } from '../api-falsa';
const product={id:'control',nombre:'Control',descripcion:'Control gamer',precio:10000,stock:4,stockCritico:1,categoria:'Accesorios',imagen:''};
const buyer={nombre:'Cliente',apellidos:'Demo',correo:'cliente@gmail.com',direccion:'Calle 123'};
const admin={nombre:'Admin',correo:'admin@gmail.com',rol:'ADMIN',password:'abcd'};
const usuarioApi={...buyer,rol:'CLIENTE',password:'abcd'};
const user={...buyer,run:'123456785',password:'abcd',rol:'Cliente',region:'Metropolitana',comuna:'Santiago',fechaNacimiento:'2000-01-01'};
const put=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const read=key=>JSON.parse(localStorage.getItem(key));
const revision=key=>localStorage.getItem(key);
const open=route=>render(<MemoryRouter initialEntries={[route]}><AppRoutes /></MemoryRouter>);
const click=name=>fireEvent.click(screen.getByRole('button',{name}));
const change=(label,value)=>fireEvent.change(screen.getByLabelText(label),{target:{value}});
describe('Alejandro React — carrito y checkout reales',()=>{
 let api;
 beforeEach(()=>{
  localStorage.clear();
  api=apiFalsa({usuarios:[usuarioApi],productos:[product],ordenes:[{id:7,correo:'otro@gmail.com'},{id:3,correo:'otro@gmail.com'}]});
  spyOn(window,'fetch').and.callFake(api.fetch);
 });
 afterEach(async()=>{cleanup();await cerrarSesion();localStorage.clear();});
 it('agrega desde ProductPicker y acumula sin duplicar',async()=>{open('/carrito'); fireEvent.click(screen.getByText('Agregar productos'));await screen.findByRole('option',{name:/Control/});change('Producto','0');click('Agregar al carrito');click('Agregar al carrito');expect(getCart()).toEqual([{id:'control',nombre:'Control',precio:10000,cantidad:2}]);expect(screen.getByLabelText('Cantidad de Control').value).toBe('2');});
 it('aumenta y disminuye cantidades desde botones React',()=>{addToCart(product,2);open('/carrito');click('Aumentar Control');expect(getCart()[0].cantidad).toBe(3);click('Disminuir Control');expect(getCart()[0].cantidad).toBe(2);});
 it('elimina al disminuir la última unidad',()=>{addToCart(product);open('/carrito');click('Disminuir Control');expect(getCart()).toEqual([]);expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy();});
 it('elimina explícitamente y persiste al volver a montar',()=>{addToCart(product);open('/carrito');click('Eliminar Control');cleanup();open('/carrito');expect(getCart()).toEqual([]);expect(screen.getByRole('button',{name:'Finalizar compra'}).disabled).toBeTrue();});
 it('calcula suma de precios por cantidades',()=>{addToCart(product,2);addToCart({...product,id:'mouse',nombre:'Mouse',precio:3500},3);expect(cartTotal(getCart())).toBe(30500);});
 it('rechaza cantidades inválidas sin modificar storage',()=>{addToCart(product);const raw=revision('carrito');for(const q of [-1,1.5,NaN])expect(()=>updateQuantity('Control',q)).toThrow();expect(revision('carrito')).toBe(raw);});
 it('valida cantidad fraccionaria editada en React',()=>{addToCart(product);open('/carrito');change('Cantidad de Control','1.5');fireEvent.blur(screen.getByLabelText('Cantidad de Control'));expect(screen.getByRole('alert').textContent).toContain('entero');expect(getCart()[0].cantidad).toBe(1);});
 it('checkout solicita sesión',()=>{addToCart(product);open('/checkout');expect(screen.getByRole('heading',{name:'Inicia sesión'})).toBeTruthy();expect(screen.queryByRole('button',{name:'Confirmar compra'})).toBeNull();});
 it('checkout vacío no permite confirmar',async()=>{await iniciarSesion(usuarioApi);open('/checkout');expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy();expect(screen.queryByRole('button',{name:'Confirmar compra'})).toBeNull();});
 it('valida comprador en el formulario real',async()=>{api.listas.usuarios[0].nombre='';await iniciarSesion(usuarioApi);addToCart(product);open('/checkout');click('Confirmar compra');expect((await screen.findByText(/El nombre es obligatorio/))).toBeTruthy();expect(read('ordenes')).toBeNull();});
 it('confirma una sola compra ante doble clic y muestra comprobante',async()=>{await iniciarSesion(usuarioApi);addToCart(product,2);open('/checkout');const button=screen.getByRole('button',{name:'Confirmar compra'});fireEvent.click(button);fireEvent.click(button);await screen.findByRole('heading',{name:'Compra realizada correctamente'});expect(api.listas.ordenes.length).toBe(3);expect(api.listas.ordenes.at(-1)).toEqual(jasmine.objectContaining({cliente:'Cliente Demo',correo:buyer.correo,total:20000,estado:'Pendiente'}));expect(read('carrito')).toEqual([]);});
 it('genera ID posterior al máximo y conserva órdenes',async()=>{await iniciarSesion(usuarioApi);put('ordenes',[{id:7},{id:3}]);addToCart(product);await placeOrder(buyer,revision('carrito'),buyer.correo);expect(api.listas.ordenes.map(o=>o.id)).toEqual([7,3,8]);});
 it('rechaza confirmación con carrito cambiado',async()=>{await iniciarSesion(usuarioApi);addToCart(product);const raw=revision('carrito');addToCart(product);await expectAsync(placeOrder(buyer,raw,buyer.correo)).toBeRejectedWithError(/carrito cambió/);expect(read('ordenes')).toBeNull();});
 it('rechaza confirmación con sesión cambiada',async()=>{await iniciarSesion(usuarioApi);addToCart(product);await expectAsync(placeOrder(buyer,revision('carrito'),'otro@gmail.com')).toBeRejectedWithError(/sesión cambió/);expect(read('ordenes')).toBeNull();});
 it('rechaza carrito vacío en el servicio',async()=>{await iniciarSesion(usuarioApi);put('carrito',[]);await expectAsync(placeOrder(buyer,revision('carrito'),buyer.correo)).toBeRejectedWithError(/vacío/);expect(read('ordenes')).toBeNull();});
 it('impide consultar comprobantes de otro cliente',async()=>{await iniciarSesion(usuarioApi);put('ordenes',[{id:1,correo:'otro@gmail.com'}]);open('/checkout/orden/7');expect(await screen.findByRole('heading',{name:'Orden no disponible'})).toBeTruthy();});
});
describe('Alejandro React — administración real',()=>{
 let api;
 beforeEach(async()=>{
  localStorage.clear();
  put('usuarioActivo',{nombre:'Admin',correo:'admin@gmail.com',rol:'Administrador'});
  api=apiFalsa({usuarios:[admin, usuarioApi],productos:[]});
  spyOn(window,'fetch').and.callFake(api.fetch);
  await iniciarSesion(admin);
 });
 it('crea y edita usuario desde formulario React',async()=>{
  localStorage.clear();

  open('/admin/usuarios');
  const fields={run:user.run,nombre:'Nuevo',apellidos:user.apellidos,correo:'nuevo@gmail.com',password:user.password,rol:user.rol,direccion:user.direccion};
  for(const [id,value] of Object.entries(fields)) fireEvent.change(document.getElementById(id),{target:{value}});
  click('Guardar usuario');
  await screen.findByText('Usuario creado correctamente.');
  expect(api.listas.usuarios.at(-1).correo).toBe('nuevo@gmail.com');
  fireEvent.click(await screen.findByRole('button',{name:'Editar Nuevo'}));
  fireEvent.change(document.getElementById('nombre'),{target:{value:'Editado'}});
  click('Guardar cambios');
  expect(await screen.findByText('Editado')).toBeTruthy();
 });

 afterEach(async()=>{cleanup();await cerrarSesion();localStorage.clear();});
 for(const [kind,key,record,route] of [['products','productosAdmin',product,'productos'],['users','usuariosAdmin',user,'usuarios']]){
  it(`${kind}: lista los registros en la tabla React`,async()=>{api.listas[route].push({...record,id:'validacion',nombre:'Registro de prueba'});open('/admin/'+route);expect(await screen.findByText('Registro de prueba')).toBeTruthy();});
  it(`${kind}: crea, edita sin duplicar y elimina con servicios reales`,()=>{saveRecord(kind,record,null,revision(key));expect(read(key).length).toBe(1);saveRecord(kind,{...record,nombre:'Editado'},0,revision(key));expect(read(key)[0].nombre).toBe('Editado');expect(read(key).length).toBe(1);deleteRecord(kind,0,revision(key));expect(read(key)).toEqual([]);});
  it(`${kind}: confirma y cancela eliminación desde React`,async()=>{
   api.listas[route].push({...record,id:'validacion',nombre:'Registro de prueba'});
   open('/admin/'+route);
   fireEvent.click(await screen.findByRole('button',{name:'Eliminar Registro de prueba'}));
   fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Cancelar'}));
   expect(api.listas[route].some(item=>item.id==='validacion')).toBeTrue();
   click('Eliminar Registro de prueba');
   fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Eliminar'}));
   await screen.findByText(/eliminado correctamente/);
   expect(api.listas[route].some(item=>item.id==='validacion')).toBeFalse();
  });
  it(`${kind}: rechaza edición con revisión desactualizada`,()=>{put(key,[record]);const raw=revision(key);put(key,[record,record]);expect(()=>saveRecord(kind,record,0,raw)).toThrowError(/lista cambió/);expect(read(key).length).toBe(2);});
  it(`${kind}: protege la ruta y las escrituras para clientes`,async()=>{await iniciarSesion(usuarioApi);put("usuarioActivo",buyer);open('/admin/'+route);expect(screen.getByRole('heading',{name:'Acceso restringido'})).toBeTruthy();expect(screen.queryByRole('table')).toBeNull();expect(()=>saveRecord(kind,record,null,revision(key))).toThrowError(/Administrador/);expect(()=>deleteRecord(kind,0,revision(key))).toThrowError(/Administrador/);});
 }
 it('protege panel sin sesión',async()=>{await cerrarSesion();localStorage.removeItem('usuarioActivo');open('/admin');expect(screen.getByRole('heading',{name:'Acceso restringido'})).toBeTruthy();});
 it('valida producto vacío desde formulario React',()=>{open('/admin/productos');click('Guardar producto');expect(screen.getByLabelText('Nombre *').getAttribute('aria-invalid')).toBe('true');expect(read('productosAdmin')).toBeNull();});
 it('crea y edita producto desde formulario React',async()=>{
  open('/admin/productos');change('Nombre *','Control');change('Precio (CLP) *','10000');
  change('Stock *','4');change('Categoría *','Accesorios');click('Guardar producto');
  fireEvent.click(await screen.findByRole('button',{name:'Editar Control'}));
  change('Nombre *','Editado');click('Guardar cambios');
  expect(await screen.findByText('Editado')).toBeTruthy();
  expect(api.listas.productos.length).toBe(1);
 });
 it('rechaza precio negativo y stock fraccionario',()=>{for(const values of [{...product,precio:-1},{...product,stock:1.5}])expect(()=>saveRecord('products',values,null,revision('productosAdmin'))).toThrow();expect(read('productosAdmin')).toBeNull();});
 it('rechaza RUN inválido y usuario duplicado',()=>{expect(()=>saveRecord('users',{...user,run:'123'},null,null)).toThrow();saveRecord('users',user,null,null);expect(()=>saveRecord('users',user,null,revision('usuariosAdmin'))).toThrow();expect(read('usuariosAdmin').length).toBe(1);});
});
