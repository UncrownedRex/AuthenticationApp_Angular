# Authentication App (Angular 21)

Aplicación Angular 21 standalone que consume la API ASP.NET Core de autenticación
(JWT + Identity) descrita en el contexto del proyecto.

## Requisitos

- Node.js 20+ (probado con Node 22)
- npm
- El API de ASP.NET Core corriendo (ver `environment.ts`)

## Configuración de la URL del API

La URL base está en:

```
src/environments/environment.ts
src/environments/environment.prod.ts
```

Actualmente apunta a:

```ts
apiUrl: 'https://localhost:7105/api'
```

Si el puerto del API cambia, solo edita ese valor.

> **Nota sobre HTTPS con certificado de desarrollo:** como el API corre en
> `https://localhost:7105` con el certificado de desarrollo de .NET, el
> navegador puede bloquear las peticiones si no confías en ese certificado.
> Ejecuta una vez `dotnet dev-certs https --trust` en la máquina donde
> corre el API (Windows) para evitar errores de "conexión no privada" al
> llamar desde Angular.

## Instalación

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm start
```

La app quedará disponible en `http://localhost:4200`, que ya coincide con
la política de CORS configurada en el API (`AddPolicy("Angular", ...)`).

## Estructura del proyecto

```
src/app/
  models/            -> Interfaces TS (LoginRequest, RegisterRequest, AuthResponse, User)
  services/
    auth.service.ts  -> login, register, logout, getMe, isLoggedIn (maneja LocalStorage)
  interceptors/
    auth.interceptor.ts -> Agrega automáticamente "Authorization: Bearer <token>"
  guards/
    auth.guard.ts    -> Protege la ruta /home si no hay JWT válido
  login/             -> Pantalla única con Login + Registro (con pestañas)
  home/              -> Consume GET /api/users/me y muestra Nombre, Correo, ID, Roles, Token
  app.routes.ts       -> Rutas: /login (público), /home (protegida con authGuard)
  app.config.ts       -> provideHttpClient + interceptor + router
```

## Flujo implementado

1. Pantalla única (`/login`) con dos pestañas: **Iniciar sesión** y **Registrarse**.
2. Registro -> `POST /api/Auth/register` (nombreCompleto, email, password).
3. Login -> `POST /api/Auth/login` (email, password).
   - Si `success = true`, se guardan `token` y `refreshToken` en LocalStorage
     y se navega a `/home`.
4. `/home` está protegida por `authGuard` (redirige a `/login` si no hay token).
   - Al entrar, consume `GET /api/users/me` (con el JWT agregado automáticamente
     por el interceptor) y muestra Nombre, Correo, ID, Roles y el Token JWT.
5. Logout -> `POST /api/Auth/logout`, limpia LocalStorage y regresa a `/login`
   (si la llamada al servidor falla, igual se limpia la sesión local para no
   dejar al usuario atascado).

## Notas técnicas

- 100% Standalone Components (sin NgModules).
- Sin Angular Material ni Bootstrap: solo HTML + CSS + TypeScript, como pedía
  el contexto del proyecto.
- Reactive Forms con validaciones (email válido, password mínimo 8 caracteres, etc.).
- El interceptor es funcional (`HttpInterceptorFn`), estilo Angular moderno.
- El guard es funcional (`CanActivateFn`).
- `AuthService.loggedIn` es una signal reactiva por si luego quieres mostrar/ocultar
  elementos de UI según el estado de sesión en otros componentes.
