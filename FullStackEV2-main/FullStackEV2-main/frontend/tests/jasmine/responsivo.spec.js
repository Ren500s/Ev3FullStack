import { render, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../src/App';
import { cerrarSesion, iniciarSesion } from '../../src/auth';
import { apiFalsa } from '../api-falsa';
const admin = { nombre: 'Admin', correo: 'admin@gmail.com', rol: 'ADMIN', password: 'abcd' };
// Viewports reales del iframe de Chrome; carga el mismo CSS de producción.
const styles=['/base/frontend/node_modules/bootstrap/dist/css/bootstrap.min.css','/base/frontend/src/styles/theme.css','/base/frontend/src/login.css','/base/frontend/src/registro.css','/base/frontend/src/features/store/store.css'];
describe('Diseño integrado con Bootstrap en Chrome',()=>{
 let frame;
 beforeEach(async()=>{
  localStorage.clear();
  spyOn(window, 'fetch').and.callFake(apiFalsa({ usuarios: [admin] }).fetch);
  await iniciarSesion(admin);
  localStorage.setItem('carrito',JSON.stringify([{nombre:'Control gamer',precio:10000,cantidad:2}]));
 });
 afterEach(async()=>{cleanup();await cerrarSesion();frame?.remove();localStorage.clear();});
 for(const width of [390,1366]) for(const route of ['/','/productos','/login','/registro','/carrito','/checkout','/admin/productos','/admin/usuarios']){
  it(`${route} a ${width}px no desborda y mantiene controles visibles`,async()=>{
   frame=document.createElement('iframe');frame.style.cssText=`width:${width}px;height:900px;border:0`;document.body.append(frame);
   const doc=frame.contentDocument;
   await Promise.all(styles.map(href=>new Promise((resolve,reject)=>{const link=doc.createElement('link');link.rel='stylesheet';link.href=href;link.onload=resolve;link.onerror=()=>reject(new Error('No se cargó '+href));doc.head.append(link);}))); 
   const root=doc.createElement('div');doc.body.append(root);render(<MemoryRouter initialEntries={[route]}><AppRoutes /></MemoryRouter>,{container:root,baseElement:root});
   await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));
   expect(frame.contentWindow.innerWidth).toBe(width);
   expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(width+1);
   expect(root.querySelector('h1').getBoundingClientRect().width).toBeGreaterThan(0);
   for(const input of root.querySelectorAll('input:not([type=file]),select'))expect(input.getBoundingClientRect().width).toBeGreaterThan(0);
   if(route==='/registro')expect(frame.contentWindow.getComputedStyle(root.querySelector('.registro-grid')).gridTemplateColumns.split(' ').length).toBe(width===390?1:2);
   if(route.startsWith('/admin'))expect(frame.contentWindow.getComputedStyle(root.querySelector('.admin-shell')).flexDirection).toBe(width===390?'column':'row');
   if(route==='/'||route==='/productos') {
    const cards=await within(root).findAllByRole('article');
    expect(cards[0].getBoundingClientRect().width).toBeGreaterThan(0);
    expect(Math.abs(cards[0].getBoundingClientRect().top-cards[1].getBoundingClientRect().top)<2).toBe(width===1366);
    for(const control of root.querySelectorAll('button,nav a')) {
     const rect=control.getBoundingClientRect();
     expect(rect.width).toBeGreaterThan(0);expect(rect.left).toBeGreaterThanOrEqual(0);expect(rect.right).toBeLessThanOrEqual(width+1);
    }
   }
  });
 }
});
