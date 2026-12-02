# Propuesta de actualización del ERS final

Proyecto: Level Up Gamer, DSY1104, Evaluación Parcial 2. Fecha: 11 de noviembre de 2026. Propuesta basada en el código y pruebas de Jordan/Alejandro integrados en `frontend/`; no reemplaza un ERS oficial ni afirma aprobación de la pauta, que no se encontró en el repositorio.

## Alcance implementado

Una SPA React con Login/Registro/Cuenta, carrito, checkout local, panel administrativo y CRUD de productos y usuarios. Persistencia en localStorage en el mismo origen; Bootstrap 5.3.8 y diseño gamer. Inicio/Home y catálogo público React quedan fuera de esta propuesta implementada y pendientes de Milton.

## Requisitos funcionales derivados del comportamiento existente

| ID propuesto | Requisito implementado | Criterio verificable y trazabilidad |
| --- | --- | --- |
| RF-01 | Registrar cuenta de cliente con RUT y correo únicos | Validar RUT, dominios permitidos, contraseña de 4–10 caracteres y confirmación, nombre/apellidos/dirección, fecha y mayoría de edad, región/comuna. AUTH y FORM |
| RF-02 | Autenticar y cerrar sesión local | Credenciales almacenadas, sesión sin contraseña en `usuarioActivo`, protección Cuenta y actualización por eventos. AUTH/FORM/INTEGRACIÓN |
| RF-03 | Gestionar carrito persistido | Agregar desde selector de productos administrativos, acumular por nombre, cambiar cantidades enteras, eliminar y calcular suma precio × cantidad. CART/CHECKOUT |
| RF-04 | Confirmar pedido de sesión activa | Requerir carrito, comprador válido y correo de sesión; verificar cambios de sesión/carrito; prevenir doble confirmación desde formulario; generar orden con ID correlativo posterior al máximo, cliente, fecha, productos, total y estado Pendiente; limpiar carrito. CART/CHECKOUT/INTEGRACIÓN |
| RF-05 | Consultar comprobante de la compra local | Ruta por ID; sólo muestra orden cuyo correo coincide con la sesión. CART/CHECKOUT/INTEGRACIÓN |
| RF-06 | Restringir administración al rol Administrador | Proteger panel y CRUD; servicios de guardado/borrado también requieren rol. Cerrar sesión revoca acceso. ADMIN/INTEGRACIÓN |
| RF-07 | Administrar productos | Crear/listar/editar/eliminar con confirmación; nombre, descripción, precio no negativo, stock entero, stock crítico opcional, categoría e imagen por nombre de archivo. Validación y rechazo de revisión obsoleta. ADMIN |
| RF-08 | Administrar usuarios | Crear/listar/editar/eliminar, RUN y correo únicos, campos y roles validados; región/comuna dependiente opcional en este formulario. Actualizar/eliminar sesión propia cuando corresponda; sesión sin contraseña. ADMIN/INTEGRACIÓN |
| RF-09 | Conservar datos entre módulos y recargas | Claves existentes compartidas; inicialización demo sólo ante claves ausentes; no sustituir listas ya existentes. INTEGRACIÓN |
| RF-10 | Navegar por rutas integradas y enlaces históricos | Router único con Login/Registro/Cuenta, carrito/checkout/comprobante y administración; alias HTML; rutas desconocidas muestran mensaje. FORM/INTEGRACIÓN y rutas en App.jsx |

Las pruebas no cubren todas las ramas de cada requisito: consultar la matriz para separar casos comprobados de capacidades presentes en el código. Por ejemplo, la búsqueda de tablas, subida de nombre de imagen y eliminación de la propia cuenta existen, pero no tienen una prueba específica en esta ejecución.

## Restricciones de datos y reglas preservadas

- Se conservan `usuariosAdmin`, `usuarioActivo`, `productosAdmin`, `carrito` y `ordenes`; no hay migración automática entre dominios/puertos.
- El registro público siempre crea `Cliente` y exige mayoría de edad. La fecha y región son opcionales en el CRUD administrativo conforme a su implementación; no se igualan artificialmente ambas reglas.
- Carrito identifica productos por nombre; al agregar guarda nombre/precio/cantidad. No se añadió control de stock, descuentos, envíos ni cambios de inventario al confirmar.
- La imagen administrativa conserva el nombre del archivo, no lo sube a un servidor.
- Los pedidos son registros locales `Pendiente`; no hay cobro, pasarela, factura tributaria ni backend.
- La demo conserva contraseñas de cuentas en texto plano por compatibilidad; sólo usa datos ficticios. La comprobación de rol y privacidad del comprobante opera en el navegador, no representa seguridad de servidor.

## Requisitos de interfaz y calidad observados

| ID propuesto | Comportamiento | Evidencia y límite |
| --- | --- | --- |
| RNF-01 | Aplicación compilable y dependencias reproducibles | `npm ci` y build correctos; lockfile actualizado |
| RNF-02 | Estilos adaptables a móvil/escritorio | Bootstrap y reglas responsivas; 12 casos a 390/1366px sin desbordamiento; pendiente revisión visual manual |
| RNF-03 | Formularios con etiquetas y mensajes asociados | aria-invalid/describedby, errores visibles, visibilidad de contraseña y foco; no certificación WCAG completa |
| RNF-04 | Suite principal de regresión automatizada | Jasmine/Karma/Chrome/RTL, 96/96 aprobadas; lint sin diagnósticos; no porcentaje de cobertura de código |
| RNF-05 | Errores de persistencia no ocultos | Mensajes de almacenamiento; escritura conjunta con reversión ya existente. Pruebas de cuota/reversión exhaustivas pendientes |

## Pendientes de evaluación

1. Contrastar esta propuesta con la versión oficial del ERS y pauta DSY1104 para conservar IDs, prioridades y formato exigidos.
2. Integrar Inicio/Home y catálogo React cuando Milton entregue sus componentes, sin presentar sustitutos provisionales como terminados.
3. Completar revisión visual y accesibilidad manual, y las evidencias académicas exigidas por la pauta.
4. Documentar cualquier diferencia entre demo local y alcance esperado antes de declarar cumplimiento; no convertir en requisitos aprobados funcionalidades no implementadas.

Resultados y evidencias: [COBERTURA_TESTING.md](COBERTURA_TESTING.md). Propuesta de commits: [README del frontend](../README.md). Esta tarea no crea commits ni publica cambios.
