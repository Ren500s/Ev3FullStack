# Evaluación Parcial 3 · Level Up Gamer

Descarga el ZIP de la rama `main` desde **Code → Download ZIP** y descomprímelo. Necesitas Java 21, Node.js 22.12 o posterior, npm, MySQL y Google Chrome para Karma.

## MySQL y backend

1. Inicia el servicio MySQL. En MySQL Workbench o en el cliente de MySQL, crea un esquema vacío llamado `levelupgamer_ep3`. Usa una cuenta local con permisos para crear tablas y leer y escribir datos en ese esquema.
2. Abre PowerShell en la carpeta descomprimida y configura las variables de esa sesión. Escribe en el prompt la contraseña de tu cuenta MySQL.

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/levelupgamer_ep3'
$env:DB_USER = 'tu_usuario_mysql'
$env:DB_PASSWORD = Read-Host 'Contraseña de MySQL'
$jwtBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($jwtBytes)
$rng.Dispose()
$env:JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
$env:COOKIE_SEGURA = 'false'
$env:CARGAR_CATALOGO = 'true'
cd backend
.\mvnw.cmd spring-boot:run
```

El backend escucha en `http://localhost:8080` y crea las tablas del esquema configurado. `COOKIE_SEGURA=false` permite probar con HTTP en localhost. Si necesitas crear un administrador inicial, define `ADMIN_CORREO` y `ADMIN_PASSWORD` en la misma terminal antes de iniciar el backend.

## Frontend

Abre otra terminal en la raíz descomprimida.

```powershell
cd FullStackEV2-main/FullStackEV2-main/frontend
npm.cmd ci
npm.cmd run dev
```

Abre `http://localhost:5173`. El frontend usa `http://localhost:8080/api/v1` por defecto. Si cambias la dirección de la API, configura `VITE_API_URL` antes de iniciar Vite. Si cambias el origen del frontend, configura `FRONTEND_ORIGINS` en la terminal del backend.

## Pruebas

Desde `backend`, ejecuta `.\mvnw.cmd test`. La suite usa H2 en memoria.

Desde `FullStackEV2-main/FullStackEV2-main/frontend`, después de `npm.cmd ci`, ejecuta:

```powershell
npm.cmd test
npm.cmd run test:vitest
npm.cmd run build
```

El primer comando ejecuta Jasmine con Karma y Chrome Headless. Si Karma no encuentra Chrome, define `CHROME_BIN` con la ruta a su ejecutable. Vitest ejecuta la otra suite y el último comando genera la compilación del frontend.

Los documentos de la evaluación están en `outputs/EV3`.
