# AGENTS.md — Marco Operativo para Agentes de IA

> Este archivo define el contexto, tecnologías, estructura y reglas permanentes
> que todo agente de IA debe respetar al trabajar en este proyecto.
> Se mantiene actualizado ante cada cambio autorizado.

---

## 1. Contexto del Proyecto

**Proyecto:** PruebaTecnica — Gestión de Usuarios  
**Tipo:** API REST · .NET 10 · ASP.NET Core Minimal API  
**Estado:** Base estructural creada. Funcionalidades de negocio pendientes.  
**Objetivo:** Administrar usuarios y registrar una traza de auditoría de operaciones.

> [!IMPORTANT]
> **El contrato de la prueba técnica tiene prioridad sobre las convenciones de este AGENTS.md.**
> Las decisiones autorizadas del contrato están marcadas con `[CONTRATO]` en las secciones que sobreescriben convenciones anteriores.

---

## 2. Tecnologías y Versiones

| Tecnología | Versión | Rol |
|---|---|---|
| .NET | 10.0 | Runtime y SDK |
| ASP.NET Core Minimal API | 10.0 | Framework web |
| Microsoft.AspNetCore.OpenApi | 10.x | Generación de spec OpenAPI |
| Scalar.AspNetCore | 3.x | UI interactiva en `/scalar/v1` |
| System.Text.Json | Built-in | Serialización JSON (camelCase) |
| xUnit | 2.x | Pruebas unitarias |
| Microsoft.AspNetCore.Mvc.Testing | 10.x | Pruebas de integración |

---

## 3. Estructura de Capas

```
BackEnd/
├── PruebaTecnica.sln              ← Solución
├── PruebaTecnica.Api/             ← Proyecto principal de la API
│   ├── Data/                      ← Archivos JSON con datos ficticios
│   │   ├── users.json
│   │   └── audit.json
│   ├── Endpoints/                 ← Operaciones HTTP (solo camino feliz)
│   ├── Exceptions/                ← Excepciones de dominio (sin conceptos HTTP)
│   │   ├── EntityNotFoundException.cs
│   │   ├── ConflictException.cs
│   │   └── ValidationException.cs
│   ├── Middleware/                ← Mapa único excepción → HTTP
│   │   └── ExceptionHandlingMiddleware.cs
│   ├── Models/                    ← Records inmutables compartidos
│   │   ├── ApiResponse.cs
│   │   └── PagedResult.cs
│   ├── Services/                  ← Lógica de negocio pura
│   └── Program.cs                 ← Composición de la aplicación
└── PruebaTecnica.Tests/           ← Proyecto de pruebas
    ├── Integration/               ← WebApplicationFactory
    └── Unit/                      ← Pruebas xUnit puras
```

---

## 4. Responsabilidades de Capas

### `Endpoints/`
- Recibe peticiones HTTP y delega **todo** a un Service.
- **Solo maneja el camino feliz**: devuelve `Results.Ok(ApiResponse<T>.Ok(...))`.
- **No contiene** condicionales de error ni conoce códigos HTTP de fallo.
- **No accede** directamente a datos ni aplica lógica de negocio.

### `Services/`
- Contiene la lógica de negocio.
- Comunica errores **exclusivamente mediante excepciones de dominio**.
- **Nunca devuelve null** para señalizar ausencia; lanza `EntityNotFoundException`.
- Independiente de HTTP: no conoce `IHttpContextAccessor` ni `Results`.

### `Exceptions/`
- Excepciones con nombres de **negocio**, nunca HTTP.
- Clases disponibles: `EntityNotFoundException`, `ConflictException`, `ValidationException`.
- Agregar nuevas excepciones aquí si se necesitan nuevos casos de negocio.

### `Middleware/`
- **Un único middleware** (`ExceptionHandlingMiddleware`) intercepta todas las excepciones.
- Mapeo canónico de excepción → código HTTP:
  | Excepción | HTTP |
  |---|---|
  | `EntityNotFoundException` | 404 Not Found |
  | `ConflictException` | 409 Conflict |
  | `ValidationException` | 400 Bad Request |
  | Cualquier otra | 500 Internal Server Error |
- Siempre responde con `ApiResponse<object>.Fail(message)`.

### `Models/`
- `ApiResponse<T>`: envoltorio estándar `{ success, data, message }`.
- `PagedResult<T>`: resultado paginado `{ items, page, pageSize, totalCount, totalPages }`.
- Son **records inmutables**; no deben contener lógica de negocio.

### `Data/`
- Archivos JSON con datos ficticios (`users.json`, `audit.json`).
- El backend lee, modifica en memoria y sobrescribe el archivo.
- Se crea automáticamente si no existe.

---

## 5. Convenciones

| Convención | Valor |
|---|---|
| Rutas base | ~~`/api/v{n}/{recurso}`~~ → **`/api/{recurso}`** `[CONTRATO]` |
| Salud | `GET /health` |
| Docs interactivas | `GET /scalar/v1` (todos los entornos) |
| Envoltorio respuesta exitosa | **JSON directo del recurso** (sin `ApiResponse<T>`) `[CONTRATO]` |
| Envoltorio respuesta de error | `{ "message": "..." }` plano (sin `success/data`) `[CONTRATO]` |
| `ApiResponse<T>` | Solo en `/health` (legado) |
| Serialización | camelCase (System.Text.Json) |
| Clases y métodos | PascalCase |
| Variables locales | camelCase |
| Interfaces | prefijo `I` (ej. `IUserService`) |

---

## 6. Endpoints Requeridos

| Método | Ruta | Acción | Estado |
|---|---|---|---|
| GET | `/health` | Estado de salud | ✅ Implementado |
| GET | `/api/users` | Listar todos los usuarios (activos e inactivos), orden `id` asc | ✅ Implementado |
| QUERY | `/api/users` | Búsqueda con filtros en el body (`UserQuery`: name, email, role, active) | ✅ Implementado |
| GET | `/api/users/{id}/audit` | Historial de auditoría del usuario, desc por fecha → 200 / 404 | ✅ Implementado |
| POST | `/api/users` | Crear usuario → 201 | ✅ Implementado |
| PUT | `/api/users/{id}` | Actualizar usuario (incl. reactivación) → 200 | ✅ Implementado |
| DELETE | `/api/users/{id}` | Soft delete (`active=false`) → 204 | ✅ Implementado |
| GET | `/api/audit` | Auditoría orden descendente por fecha → 200 | ✅ Implementado |

> `[CONTRATO]` Rutas sin prefijo de versión. No se implementa versionado.

---

## 7. Reglas Permanentes para Agentes de IA

### 7.1 Contexto e Identificación
- **Leer este archivo antes de cualquier tarea** para entender el estado actual del proyecto.
- Si el contexto es insuficiente para una tarea, **solicitar aclaraciones** antes de implementar.
- Identificar explícitamente qué capa y archivo se ve afectado por cada cambio.

### 7.2 Respeto a la Arquitectura
- Respetar estrictamente las **tecnologías y versiones** definidas en §2.
- No introducir dependencias externas sin autorización explícita.
- No mezclar responsabilidades entre capas (ej. lógica HTTP en Services).
- No agregar condicionales de error en Endpoints.

### 7.3 Priorizar Simplicidad
- Preferir la solución más simple que cumpla los requisitos.
- Evitar sobre-ingeniería: no abstraer hasta que haya al menos dos usos concretos.
- Código legible supera código "inteligente".

### 7.4 Planificación antes de Implementación
- **Analizar** el impacto completo antes de proponer cambios.
- **Generar un plan** (archivos afectados, dependencias, pruebas necesarias) antes de implementar.
- Presentar el plan y esperar autorización explícita antes de ejecutar.

### 7.5 Sin Cambios No Autorizados
- **No ejecutar cambios** (crear, editar, eliminar archivos; instalar paquetes) sin autorización explícita.
- Proponer; no imponer.

### 7.6 Manejo de Errores Reportados
Ante cualquier error identificado, reportar:
1. **Ubicación**: archivo y línea aproximada.
2. **Causa**: descripción técnica del problema.
3. **Impacto**: qué funcionalidades o tests se ven afectados.
4. **Solución propuesta**: con el código o cambio concreto sugerido.

### 7.7 Calidad y Pruebas
- Toda nueva funcionalidad debe incluir **pruebas de integración** (WebApplicationFactory) y **pruebas unitarias** (xUnit).
- Considerar validaciones de entrada en la capa Service antes de procesar.
- Considerar seguridad: nunca exponer stack traces en respuestas HTTP.
- Verificar que `dotnet build` y `dotnet test` pasen antes de reportar como completo.

### 7.8 Resultados Verificados
- Reportar **únicamente resultados comprobados** (compilación, tests verdes).
- No reportar una tarea como completa sin haber ejecutado y verificado.
- Incluir la salida del comando de verificación en el reporte.

### 7.9 Actualización del Contexto
- **Mantener este archivo actualizado** ante cada cambio autorizado:
  - Nuevos endpoints → actualizar tabla §6.
  - Nuevos paquetes → actualizar tabla §2.
  - Nuevas capas o convenciones → actualizar §3, §4 o §5.

---

## 8. Decisiones Autorizadas del Contrato `[CONTRATO]`

Estas decisiones sobreescriben las convenciones anteriores de este archivo:

| Decisión | Valor |
|---|---|
| Rutas | Sin versionado: `/api/users`, `/api/audit` |
| Respuesta exitosa | JSON directo del recurso (sin `ApiResponse<T>`) |
| Respuesta de error | `{ "message": "..." }` plano |
| Soft delete | `active=false`; no se reutilizan IDs |
| Email | Único case-insensitive; se normaliza a minúsculas |
| Auditoría | Solo operaciones exitosas: `USER_CREATED`, `USER_UPDATED`, `USER_DELETED`, `USER_REACTIVATED` (PUT inactivo → activo) |
| Fecha auditoría | UTC ISO 8601 con sufijo `Z` |
| Persistencia | `System.Text.Json`, archivo temporal + `File.Replace()`, `SemaphoreSlim`; `users.json` es un arreglo plano de usuarios |
| Configuración | Variable de entorno `DATA_DIR` (default `./data`) |
| Puerto | 8080 (HTTP, sin HTTPS en contenedor) |
| Tests | xUnit unitarios sobre `UserService` con archivos temporales por GUID |
| `DELETE` sobre inactivo | 204 sin duplicar evento de auditoría |
| Proyecto activo | `PruebaTecnica.Api` / `PruebaTecnica.Tests` |

---

## 9. Registro de Cambios

| Fecha | Versión | Cambio | Autor |
|---|---|---|---|
| 2026-11-26 | 1.0.0 | Creación del proyecto base (estructura, modelos, middleware, pruebas) | Agente IA |
| 2026-11-26 | 1.1.0 | Decisiones autorizadas del contrato de prueba técnica: rutas sin versión, JSON directo, soft delete, `DATA_DIR`, auditoría, ExceptionMiddleware actualizado | Agente IA |
| 2026-11-26 | 1.3.0 | Verbo `QUERY /api/users` con filtros en body (OpenAPI 3.2 lo admite, pero el generador de .NET 10 emite 3.1 y lo omite); `GET /api/users/{id}/audit`; pruebas unitarias e integración | Agente IA |
| 2026-11-26 | 1.2.0 | Fix: `users.json` como arreglo plano (NextId = max(id)+1); JSON mal formado → 400 (`BadHttpRequestException`); carpeta `data/` raíz con seed compartida por Docker y `dotnet run` (`DATA_DIR=../../data` en launchSettings); pruebas de integración de `/api/users` y `/api/audit` | Agente IA |
