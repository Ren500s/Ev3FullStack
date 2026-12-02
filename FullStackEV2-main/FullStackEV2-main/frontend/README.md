# Level-Up Gamer · Frontend React

Evaluación Parcial 3 de DSY1104. La SPA conserva los módulos de autenticación de Jordan, carrito y administración de Alejandro, e inicio y catálogo de Milton.

## Ejecución

Requiere Node compatible con Vite 8 (22.12 o superior), una API Spring Boot activa y Chrome para Karma. Desde `frontend`:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run test:vitest
npm.cmd run build
npm.cmd run lint
```

Vite usa http://localhost:8080/api/v1. Configura `VITE_API_URL` si cambia la dirección de la API. Usa el mismo nombre de host para ambos servicios. Si el frontend se publica en otro puerto, agrega su origen exacto a `FRONTEND_ORIGINS` del backend. El alojamiento de la SPA debe reenviar las rutas a `index.html`.

La tienda está en `/`, el catálogo en `/productos`, y el panel de administración y ventas en `/admin`. La aplicación principal se inicia con Vite. El HTML histórico en la raíz corresponde a la entrega anterior.

Consulta `GUIA_ESTUDIO.md` y los anexos de la Evaluación Parcial 3 para ver la configuración completa y la demostración. [Referencia histórica de Milton](docs/MILTON.md).
