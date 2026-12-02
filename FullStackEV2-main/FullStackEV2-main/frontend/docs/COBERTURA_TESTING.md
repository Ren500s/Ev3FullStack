# Cobertura de testing — integración Jordan/Alejandro

Fecha: 11 de noviembre de 2026. Rama de trabajo: Jordan, cambios sin commit. Base Jordan `bd34859`; fuente de Alejandro `239980dea5b3b68d9db20cb7415c23b92c7174b8`. Entorno observado: Windows, Node 25.2.1, Chrome Headless 156, Vite 8.3.8, Jasmine/Karma y React Testing Library. No se dispone de pauta oficial o ERS final en los archivos revisados.

## Casos y trazabilidad

| Grupo | Casos | Comportamientos comprobados | Evidencia |
| --- | ---: | --- | --- |
| AUTH | 28 | RUT módulo 11/K, formato, correo permitido, longitudes, contraseña/confirmación, campos obligatorios, mayoría de edad, fecha, comuna, registro normalizado, unicidad, credenciales, sesión sin contraseña y error de almacenamiento | `tests/jasmine/auth.spec.js` |
| FORM | 9 | Login render/validación/foco, visibilidad de contraseña, navegación Registro, región/comuna dependiente, rechazo de registro incompleto, registro/login/logout, protección Cuenta, credenciales incorrectas | `tests/jasmine/formularios.spec.js` |
| LEGACY | 4 | Tarjetas/filtro y agregar/acumular en catálogo original; sin catálogo React nuevo | `tests/jasmine/comercio.spec.js` |
| CART/CHECKOUT | 16 | Agregar/acumular, aumentar/disminuir, eliminación última unidad/expresa, persistencia con nuevo montaje, total múltiple, cantidades inválidas de servicio/UI, sesión/carrito requeridos, comprador obligatorio, doble clic/orden única/comprobante, IDs máximos, carrito o sesión cambiados, carrito vacío y privacidad de comprobante | `tests/jasmine/alejandro.spec.js`, primer describe |
| ADMIN | 16 | Crear/editar usuario desde formulario; diez casos parametrizados (listar, CRUD servicio, confirmar/cancelar eliminación, revisión obsoleta, protección ruta/escritura para cada tipo); panel sin sesión; formulario producto vacío; crear/editar producto UI; precio/stock; RUN/duplicados | `tests/jasmine/alejandro.spec.js`, segundo describe |
| INTEGRACIÓN | 11 | Registro a compra/comprobante, login admin a CRUD/logout, revocación, evento de otra pestaña, edición propia sin password en sesión, regiones acentuadas/históricas, inicialización preserva datos y tres alias HTML | `tests/jasmine/integracion.spec.js` |
| RESPONSIVO | 12 | Login, Registro, carrito, checkout, CRUD productos/usuarios × 390/1366px, CSS Bootstrap real, ancho/control/columnas/menú | `tests/jasmine/responsivo.spec.js` |
| **TOTAL** | **96** | **96 aprobados; 0 fallidos; 0 pendientes o deshabilitados** | [Log de ejecución](../tests/evidence/karma.txt) |

Son casos ejecutados, no porcentaje de cobertura de código. Cada caso puede tener varias aserciones; no se cuentan aserciones como pruebas. De los 96, 92 prueban código React, sus servicios o diseño y 4 el código original. Los 73 anteriores se conservan y se suman 23 (11 integración + 12 diseño).

## Verificaciones realizadas

| Comando desde frontend | Código de salida | Resultado |
| --- | ---: | --- |
| `npm.cmd ci` | 0 | Instalación reproducible del lockfile; 284 paquetes instalados, 285 auditados, 0 vulnerabilidades reportadas; avisos de dependencias antiguas observados |
| `npm.cmd test` | 0 | 96/96 en Chrome Headless 156; [salida](../tests/evidence/karma.txt) |
| `npm.cmd run build` | 0 | 59 módulos, CSS 236.73kB y JS 301.39kB; [salida](../tests/evidence/build.txt) |
| `npm.cmd run lint` | 0 | Sin advertencias ni errores; [salida](../tests/evidence/lint.txt) |
| Vite Preview + HTTP | 0 | Nueve rutas principales con HTTP 200; [lista](../tests/evidence/rutas-preview.txt) |

La instalación fue observada en la herramienta, sin log en archivo. Las salidas de los otros comandos están guardadas. El aviso `util._extend` pertenece a una dependencia y no produjo fallo de Karma. Un HTTP 200 de la SPA sólo demuestra disponibilidad del documento: no reemplaza las aserciones de rutas, autorización y flujo.

## Problemas encontrados y correcciones

- Dos árboles independientes impedían que el build incluyera carrito/CRUD. Los módulos de referencia se movieron a `src/`, los puntos de entrada duplicados se retiraron y las pruebas apuntan a producción.
- Enlaces al login HTML y logout con `location.assign` abandonaban la SPA. Ahora utilizan Link/navegación del mismo Router; se mantienen alias históricos.
- Autenticación escribía directamente en storage sin avisar a los componentes suscritos. Ahora comparte `storage.write/read`, claves y eventos; Cuenta también se suscribe.
- CRUD de cuenta activa copiaba la contraseña a sesión. Ahora la excluye; una prueba confirma que continúa en la cuenta y no en `usuarioActivo`.
- Regiones sin tilde en el CRUD no reconocían las cuentas de Registro. Se comparten regiones canónicas y se normalizan las variantes históricas al editar/guardar, sin borrar comuna.
- Fondo de carrito apuntaba a una ruta relativa al árbol antiguo. Usa `/img/fondo-carrito.png` existente en `public`.
- Riesgo de estilos globales al añadir Bootstrap: una sola carga ordenada, selectores de autenticación acotados y pruebas con CSS real. Advertencias de lint por import sobrante/BOM intermedio/arranque se corrigieron.

## Pendientes y alcance real

- No se certifica cumplimiento completo de la pauta: falta la rúbrica oficial y cotejar sus entregables.
- Inicio/Home y catálogo público React corresponden a Milton: no desarrollados ni marcados completos. No se modificaron sus archivos ni su rama.
- Revisión visual manual de escritorio/móvil, navegación por lector de pantalla y contraste completos siguen pendientes. Hay medición automatizada en Chrome; no se tomaron capturas visuales en esta tarea.
- Concurrencia entre pestañas reales, fallos de cuota/reversión, corrupción de todas las claves y combinaciones exhaustivas de validación quedan fuera de esta ejecución.
- Demo con datos locales: sin backend/pago real/seguridad de servidor. No se agregaron descuentos, reservas, control de stock al comprar u otras reglas que no estaban implementadas.
- Vitest existente no se ejecutó ni se presenta como aprobado en esta tarea.

No se realizaron commits, push, merge o reset. Los archivos de evidencia describen el estado probado, pendiente de revisión del usuario.
