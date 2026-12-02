# Jasmine y Karma — cobertura de la aplicación integrada

## Ejecutar desde frontend

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run lint
```

Karma usa Jasmine, esbuild y Chrome Headless. Detecta Chrome en rutas habituales de Windows o respeta `CHROME_BIN`. No desactiva sandbox del navegador. Cuando el entorno restringe procesos, se requiere permiso para ejecutar esbuild/Chrome/Vite; un fallo de lanzamiento no es una prueba aprobada.

## Matriz final — 11 de noviembre de 2026

| Archivo | Casos ejecutados | Código verificado |
| --- | ---: | --- |
| `jasmine/auth.spec.js` | 28 | Autenticación y validación de Jordan en `src/auth.js` |
| `jasmine/formularios.spec.js` | 9 | Login/Registro/Cuenta y navegación React de producción |
| `jasmine/comercio.spec.js` | 4 | Catálogo HTML/JavaScript original mediante iframe |
| `jasmine/alejandro.spec.js` | 32 | Componentes y servicios de Alejandro integrados en `src/`; 16 carrito/checkout y 16 administración |
| `jasmine/integracion.spec.js` | 11 | Flujos entre Jordan/Alejandro, sesiones, regiones, inicialización y enlaces históricos |
| `jasmine/responsivo.spec.js` | 12 | CSS de producción y Bootstrap, seis rutas a dos anchos reales del iframe |
| **Total** | **96** | **96 aprobadas, 0 fallidas, 0 deshabilitadas/pendientes** |

**92 casos verifican React, sus servicios o su diseño; 4 verifican código original.** No es un porcentaje de cobertura de líneas: no se instrumentó cobertura de código. Se conservaron las 73 pruebas existentes; no se eliminaron casos para obtener el resultado.

## Producción como única fuente

`alejandro.spec.js` importa `../../src/App` y los servicios de `../../src/services/`. Monta `AppRoutes` dentro de `MemoryRouter`, igual que las pruebas de formularios. Se trasladaron los módulos desde `tests/fixtures/alejandro/src/` a `src/`, y se retiraron los puntos de entrada duplicados de esa copia. No quedan imports a fixtures de Alejandro. El Router de producción es único (`BrowserRouter`); las pruebas usan su propio Router en memoria para aislar la URL.

Los cambios de integración respecto a `origin/Alejandro@239980d` son navegación interna, región compartida, saneamiento de contraseña al actualizar sesión, enlace de error a login y carga del fondo desde `public/img`. La lógica de carrito, órdenes y CRUD se conserva.

`legacy-fixture.js` sigue siendo necesario únicamente para los cuatro casos del catálogo original. No se implementó ni se probaron funcionalidades React de Milton ausentes.

## Casos de integración añadidos

1. Registro real, login, agregar producto en carrito, checkout y comprobante conservado al volver a montar.
2. Login de administrador demo, acceso al CRUD y logout sin abandonar SPA.
3. Revocación inmediata de panel mediante cierre de sesión compartido.
4. Cuenta reacciona al evento de sesión de otra pestaña (evento simulado, no dos navegadores).
5. Edición de administrador activo conserva contraseña en cuenta y la excluye de sesión.
6. Registro con región acentuada se puede editar desde CRUD.
7. Región histórica sin tilde se normaliza conservando comuna.
8. Inicialización repetida conserva cuentas existentes y productos vacíos.
9–11. Enlaces históricos de carrito, checkout y usuarios llegan a las rutas correspondientes.

Los doce casos de diseño prueban `/login`, `/registro`, `/carrito`, `/checkout`, `/admin/productos` y `/admin/usuarios` a 390 y 1366px. Cargan Bootstrap y los CSS reales por links servidos por Karma; comprueban ancho de viewport, ausencia de desbordamiento de documento, tamaño de controles y cambios de columnas/menú. No certifican estética, contraste completo ni todos los dispositivos.

## Resultados y evidencia

- [Salida Karma](evidence/karma.txt): `Executed 96 of 96 SUCCESS`, `EXIT_CODE=0`.
- [Salida build](evidence/build.txt): 59 módulos, `EXIT_CODE=0`.
- [Salida lint](evidence/lint.txt): sin diagnósticos, `EXIT_CODE=0`.
- [Preview HTTP](evidence/rutas-preview.txt): nueve rutas responden 200 al abrir directamente el build. La validación funcional procede de las pruebas, no de esos códigos HTTP.
- Instalación: `npm.cmd ci` terminó con código 0, 284 paquetes instalados y auditoría de 285 paquetes sin vulnerabilidades reportadas. No se capturó su salida en archivo; el resultado se observó en la herramienta de ejecución.

Los logs pueden contener códigos ANSI y rutas temporales del entorno. PowerShell presenta el aviso de dependencia `util._extend` como `NativeCommandError` al redirigir stderr; Karma ejecutó los 96 casos y el proceso terminó con código 0. No se ocultó el aviso.

Vitest se conserva como suite adicional (`npm.cmd run test:vitest`), sin ejecución en esta actualización y sin sumarlo al total Jasmine/Karma.

## Límites

No se han probado exhaustivamente cuotas de storage, reversión ante fallos, corrupción de cada clave, carreras entre pestañas reales ni todas las combinaciones de campos CRUD. No hay backend, pago real, ni autorización del servidor. El catálogo público React e Inicio/Home quedan pendientes de Milton. Falta contrastar con la pauta oficial y completar revisión visual y accesibilidad manual.

Detalle de trazabilidad en [COBERTURA_TESTING.md](../docs/COBERTURA_TESTING.md).
