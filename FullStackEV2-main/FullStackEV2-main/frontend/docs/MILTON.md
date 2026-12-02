# Inicio y Catálogo — trabajo local de Milton

Las rutas `/` y `/productos` usan HomePage y CatalogPage. PublicLayout comparte navegación, sesión mediante `useStored`/`cerrarSesion` y contador de unidades. Cuenta y carrito permiten regresar a las páginas públicas. Las rutas de autenticación, compra y administración se conservan.

`src/data/publicProducts.js` conserva los seis destacados de `index.html` y los nueve productos de `productos/productos.js`, con textos, precios e imágenes originales. Ambas selecciones derivan de una lista común. Las variantes PS5, silla, mouse y audífonos mantienen nombres distintos: no se unifican ni sustituyen precios. No se escribe en `productosAdmin`.

ProductGrid reutiliza `addToCart` y el formato `{ nombre, precio, cantidad }`. Las adiciones repetidas aumentan cantidad; los cambios compartidos de almacenamiento actualizan el contador. Los fallos de guardado muestran un error. Los detalles enlazan a `/productos/:id`, con una vista para IDs desconocidos, en lugar de rutas HTML ausentes en el frontend.

Bootstrap controla las columnas y la navegación adaptable. Todos los estilos añadidos están limitados a `.public-store`; no se importan los CSS globales del sitio HTML. Los colores, fondos, logo e imágenes proceden de la tienda original.

La página no encontrada ofrece “Volver al inicio” con destino `/`. Vitest comprueba que llega al hero público antes de continuar al login y registro.

## Ejecución

Desde `C:\Users\milto\FullStackEV2\frontend`:

```powershell
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run lint
npm.cmd run test:vitest
```

Abrir la URL que muestra Vite, normalmente `http://localhost:5173/`. El mismo origen debe usarse para compartir sesión y carrito.

## Comprobaciones y límites

- Resultado final local: Jasmine/Karma **114/114**, Vitest **51/51**, build y lint correctos; `git diff --check` sin errores. Karma conserva un aviso de obsolescencia de `util._extend` sin afectar el resultado.
- Jasmine/Karma: pruebas de navegación, filtros, contador, persistencia, sesión, detalles, errores de guardado y entradas antiguas en `tests/jasmine/tienda.spec.js`.
- Diseño: `responsivo.spec.js` incluye Inicio y Catálogo a 390/1366 px con Bootstrap y CSS reales; verifica desbordamiento, columnas y controles.
- Se comprueba que las quince imágenes públicas y los fondos/logo existen en `public/img`.
- No hubo navegador interactivo disponible durante la implementación. Milton informó después que completó satisfactoriamente la revisión manual de navegación, productos, filtros, carrito, sesión, pantalla estrecha y teclado.
- Las evidencias históricas de Jordan permanecen como referencia de su entrega; no representan los nuevos resultados de Milton.
- Tras aprobar la revisión manual, Milton autorizó guardar la implementación en un commit y subirla a `origin/Milton`, sin modificar `main` ni integrar un pull request.
