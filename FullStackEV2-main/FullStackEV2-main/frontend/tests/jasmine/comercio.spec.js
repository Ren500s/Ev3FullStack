import { abrirModulo, leer } from './legacy-fixture';
describe('Productos — catálogo original', () => {
  let modulo;
  beforeEach(async () => { localStorage.clear(); modulo=await abrirModulo('productos'); });
  afterEach(() => { modulo?.cerrar(); localStorage.clear(); });
  it('muestra las nueve tarjetas del catálogo', () => expect(modulo.doc.querySelectorAll('.producto-card').length).toBe(9));
  it('filtra por categoría', () => {
    [...modulo.doc.querySelectorAll('#filtros button')].find(b => b.textContent==='Consolas').click();
    expect(modulo.doc.querySelectorAll('.producto-card').length).toBe(1);
    expect(modulo.doc.querySelector('.producto-card h3').textContent).toContain('PlayStation');
  });
  it('agrega un producto real al carrito', () => { modulo.w.agregarAlCarrito(0); expect(leer('carrito')[0]).toEqual(jasmine.objectContaining({nombre:'Consola PlayStation 5 1TB',precio:549990,cantidad:1})); });
  it('acumula cantidades sin duplicar filas', () => { modulo.w.agregarAlCarrito(0); modulo.w.agregarAlCarrito(0); expect(leer('carrito').length).toBe(1); expect(leer('carrito')[0].cantidad).toBe(2); expect(modulo.doc.getElementById('contador-carrito').textContent).toBe('2'); });
});
