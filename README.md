# Gestión de Usuarios — Prueba Técnica Full Stack

Aplicación web para administrar usuarios (crear, editar, eliminar, reactivar, buscar con filtros) y consultar el historial de auditoría de cada usuario. Los datos se guardan en archivos JSON.

## Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Frontend | Angular 22 (standalone components, signals, Reactive Forms), TypeScript, Tailwind CSS 4 |
| Pruebas frontend | Vitest mediante el builder `@angular/build:unit-test` |
| Backend | ASP.NET Core 10 (Minimal API), System.Text.Json |
| Documentación API | OpenAPI + Scalar |
| Pruebas backend | xUnit, `Microsoft.AspNetCore.Mvc.Testing` |
| Almacenamiento | Archivos JSON (`data/users.json`, `data/audit.json`) |
| Contenedores | Docker / Podman Compose, nginx (sirve el frontend y hace de proxy hacia la API) |

## Cómo levantar el proyecto

Desde la raíz del repositorio:

```bash
docker compose up --build
```

o con Podman:

```bash
podman compose up --build
```

La carpeta `./data` se monta como volumen en el contenedor del backend (`/data`), por lo que los cambios se conservan al reiniciar.

### Ejecución local sin contenedores (opcional)

```bash
# Backend (usa ../../data como carpeta de datos)
cd BackEnd/PruebaTecnica.Api
dotnet run

# Frontend (en otra terminal; /api se redirige al backend con proxy.conf.json)
cd FrontEnd
npm install
npm start
```

### Pruebas

```bash
cd BackEnd && dotnet test PruebaTecnica.slnx
cd FrontEnd && npm test -- --watch=false
```

## URLs

| Servicio | URL |
|---|---|
| Frontend | http://localhost:4200 |
| Backend (API) | http://localhost:5085/api/users |
| Documentación interactiva (Scalar) | http://localhost:5085/scalar/v1 |
| Salud | http://localhost:5085/health |

Desde el frontend, las llamadas a `/api` pasan por nginx (Docker) o por el proxy de `ng serve` (local).

## API

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/api/users` | Lista todos los usuarios, orden por `id` | 200 |
| QUERY | `/api/users` | Busca usuarios con filtros en el body | 200, 400 |
| GET | `/api/users/{id}` | Obtiene un usuario | 200, 404 |
| POST | `/api/users` | Crea un usuario | 201, 400, 409 |
| PUT | `/api/users/{id}` | Edita o reactiva un usuario | 200, 400, 404, 409 |
| DELETE | `/api/users/{id}` | Eliminación lógica (`active = false`) | 204, 404 |
| GET | `/api/users/{id}/audit` | Historial de auditoría del usuario, más reciente primero | 200, 404 |
| GET | `/api/audit` | Auditoría completa, más reciente primero | 200 |

Los errores se devuelven como `{ "message": "..." }`.

### Búsqueda con QUERY

`QUERY` es un método HTTP seguro e idempotente, igual que `GET`, pero admite body. Todos los filtros son opcionales; un campo vacío u omitido no filtra. `name` y `email` buscan por coincidencia parcial sin distinguir mayúsculas; `role` y `active` buscan por coincidencia exacta.

```bash
curl -X QUERY http://localhost:5085/api/users \
  -H "Content-Type: application/json" \
  -d '{ "name": "ana", "email": "ejemplo.com", "role": "ADMIN", "active": true }'
```

## Ejemplo de los archivos JSON

`data/users.json`: un arreglo de usuarios.

```json
[
  {
    "id": 1,
    "name": "Ana García",
    "email": "ana.garcia@ejemplo.com",
    "role": "ADMIN",
    "active": true
  },
  {
    "id": 2,
    "name": "Carlos López",
    "email": "carlos.lopez@ejemplo.com",
    "role": "USER",
    "active": false
  }
]
```

`data/audit.json`: un arreglo de eventos de auditoría.

```json
[
  { "date": "2026-11-26T13:00:00Z", "action": "USER_CREATED", "userId": 1 },
  { "date": "2026-11-26T13:05:12.481920Z", "action": "USER_UPDATED", "userId": 1 },
  { "date": "2026-11-26T13:10:03.117450Z", "action": "USER_DELETED", "userId": 2 },
  { "date": "2026-11-26T13:15:47.902311Z", "action": "USER_REACTIVATED", "userId": 2 }
]
```

## Funcionalidad del frontend

- **Filtros**: una card sobre el listado permite buscar por nombre, correo, rol y estado. La búsqueda se hace con `QUERY /api/users`, y los filtros se mantienen al recargar el listado después de cada operación.
- **Listado**: cada fila tiene las acciones *Historial*, *Editar* y *Eliminar* (o *Reactivar* si el usuario está inactivo).
- **Crear y editar**: el botón *Nuevo usuario* y la acción *Editar* abren el mismo formulario en un modal. Si el guardado falla (por ejemplo, un correo duplicado), el modal sigue abierto para corregir los datos.
- **Historial**: abre un modal con el nombre del usuario como título y la lista de eventos (fecha, hora y acción registrada).
- **Eliminar**: pide confirmación antes de desactivar al usuario.

## Decisiones y limitaciones relevantes

- **Eliminación lógica**: `DELETE` marca `active = false`; el usuario se conserva y se puede reactivar con `PUT`. Los IDs nunca se reutilizan (`nuevo id = máximo id + 1`). Eliminar un usuario que ya está inactivo responde 204 y no registra un evento nuevo.
- **Auditoría**: solo se registran las operaciones exitosas (`USER_CREATED`, `USER_UPDATED`, `USER_DELETED` y `USER_REACTIVATED`, que se registra cuando un `PUT` cambia un usuario de inactivo a activo), con fecha en UTC (ISO 8601 con sufijo `Z`). El frontend muestra la fecha y la hora en la zona horaria del navegador.
- **Email**: es único sin distinguir mayúsculas y se guarda en minúsculas. Un duplicado devuelve 409.
- **Validaciones**: el nombre debe tener entre 2 y 80 caracteres, el correo debe tener un formato válido y el rol debe ser `ADMIN` o `USER`. Se validan en el frontend y en el backend.
- **Persistencia**: cada escritura se hace primero en un archivo temporal y luego reemplaza el original, para que el JSON nunca quede a medio escribir. Un `SemaphoreSlim` serializa los accesos dentro del proceso. No se contempla concurrencia entre varias instancias del backend.
- **Archivos de datos**: si no existen, se crean vacíos al iniciar. La carpeta de datos se configura con la variable de entorno `DATA_DIR`.
- **Método QUERY**: se usa para búsquedas porque es seguro e idempotente como `GET`, pero admite body. Así se evita poner filtros complejos en la URL o usar `POST` para una lectura. Funciona con `HttpClient` de Angular, el proxy de desarrollo y nginx. OpenAPI lo admite desde la versión 3.2, pero el generador de ASP.NET Core 10 (`Microsoft.AspNetCore.OpenApi`, basado en `Microsoft.OpenApi` 2.x) produce documentos OpenAPI 3.1 y omite la operación, por lo que **no aparece en Scalar**. Para probarlo se puede usar `curl` o el archivo `BackEnd/PruebaTecnica.Api/PruebaTecnica.Api.http`. Se conserva `GET /api/users` para listar sin filtros.
- **Métricas del encabezado**: los contadores Total, Activos y Admins reflejan el resultado de la búsqueda actual.
- **Fuera de alcance**: no hay autenticación ni paginación. CORS está abierto para facilitar el desarrollo.
