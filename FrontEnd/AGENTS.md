# AGENTS.md — Komatzu Frontend

> Documento de referencia permanente para agentes de IA y desarrolladores que trabajen en este proyecto.
> **Toda instrucción aquí es vinculante.** No ejecutar cambios sin autorización explícita del usuario.

---

## 1. Tecnologías

| Tecnología | Versión | Rol |
|---|---|---|
| **Angular** | ^22.0.0 | Framework principal |
| **TypeScript** | ~5.8.0 | Lenguaje (modo estricto) |
| **Standalone Components** | — | Arquitectura sin NgModules |
| **Signals / Signal Forms** | Angular Core | Reactividad granular |
| **Control Flow** | Angular templates | `@if`, `@for`, `@switch` |
| **HttpClient** | Angular | Comunicación HTTP |
| **Interceptores funcionales** | Angular | Manejo centralizado HTTP |
| **Tailwind CSS** | ^4.0.0 | Estilos utility-first |
| **Vitest** | ^3.0.0 | Testing unitario |
| **RxJS** | ~7.8.0 | Streams y operadores |

---

## 2. Estructura del Proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── interceptors/      # Interceptores funcionales HTTP
│   │   │   ├── error.interceptor.ts     # Manejo centralizado de errores
│   │   │   └── headers.interceptor.ts  # Headers comunes de API
│   │   ├── models/            # Contratos/interfaces compartidos
│   │   │   └── api.model.ts   # ApiResponse, PaginatedResponse, ApiError
│   │   └── services/          # Servicios globales (providedIn: 'root')
│   │       ├── api.service.ts            # CRUD genérico con HttpClient
│   │       └── notification.service.ts  # Notificaciones con Signals
│   ├── shared/
│   │   └── components/        # Componentes reutilizables sin lógica de negocio
│   │       ├── navbar/
│   │       ├── not-found/
│   │       ├── notification/
│   │       ├── modal/
│   │       └── loading/
│   ├── features/              # Módulos de negocio (lazy-loaded)
│   │   └── home/              # Página de inicio / demo del sistema
│   ├── app.component.ts       # Shell principal
│   ├── app.config.ts          # bootstrapApplication config
│   └── app.routes.ts          # Rutas raíz
├── environments/
│   ├── environment.ts              # Desarrollo
│   └── environment.production.ts  # Producción
├── index.html
├── main.ts
└── styles.css                 # Tailwind CSS 4 + tokens CSS
```

---

## 3. Responsabilidades

### `core/interceptors/`
- **Solo** manejo transversal de peticiones HTTP.
- `error.interceptor.ts` → captura errores HTTP, los normaliza e invoca `NotificationService`.
- `headers.interceptor.ts` → agrega headers comunes (`Content-Type`, `Accept`) solo a peticiones hacia `environment.apiUrl`.
- No contener lógica de negocio.

### `core/models/`
- Interfaces y tipos TypeScript puros (no clases con lógica).
- Contratos compartidos entre servicios y componentes.
- Nunca importar desde `features/`.

### `core/services/`
- Servicios `providedIn: 'root'` de alcance global.
- `api.service.ts` → wrapper de HttpClient (GET, POST, PUT, PATCH, DELETE, paginado).
- `notification.service.ts` → sistema de notificaciones reactivo con Signals.
- Los servicios de negocio van en `features/<feature>/services/`.

### `shared/components/`
- Componentes puramente presentacionales.
- No dependen de servicios de negocio.
- Usan `input()` para datos y `output()` para eventos.
- Siempre `standalone: true`.

### `features/`
- Una carpeta por funcionalidad de negocio.
- Estructura interna recomendada:
  ```
  features/<nombre>/
  ├── components/   # Componentes específicos del feature
  ├── services/     # Servicios HTTP del feature
  ├── models/       # Modelos específicos del feature
  └── <nombre>.component.ts  # Componente routable (lazy-loaded)
  ```
- Se cargan con `loadComponent()` desde `app.routes.ts`.

### `environments/`
- Solo configuración de ambientes (URLs, flags, versión).
- Nunca lógica de negocio.

---

## 4. Convenciones de Código

### Inyección de dependencias
```typescript
// ✅ Correcto — usar inject()
readonly http = inject(HttpClient);

// ❌ Incorrecto — no usar constructor DI
constructor(private http: HttpClient) {}
```

### Reactividad
```typescript
// ✅ Correcto — Signals
readonly count = signal(0);
readonly doubled = computed(() => this.count() * 2);

// Solo usar Observables cuando sea necesario (HttpClient, streams)
// Convertir con toSignal() cuando sea posible
```

### Templates
```html
<!-- ✅ Control flow moderno -->
@if (isLoading()) { <app-loading /> }
@for (item of items(); track item.id) { ... }
@switch (status()) {
  @case ('active') { ... }
  @default { ... }
}

<!-- ❌ Directivas antiguas — no usar -->
*ngIf, *ngFor, *ngSwitch
```

### Componentes
```typescript
// ✅ Siempre standalone, inputs/outputs con funciones
@Component({
  standalone: true,  // siempre
  imports: [...],    // solo lo necesario
})
export class MiComponent {
  readonly value = input<string>();         // Input signal
  readonly changed = output<string>();      // Output
}
```

### Nomenclatura
| Elemento | Convención | Ejemplo |
|---|---|---|
| Archivo componente | `kebab-case.component.ts` | `user-card.component.ts` |
| Archivo servicio | `kebab-case.service.ts` | `user.service.ts` |
| Archivo modelo | `kebab-case.model.ts` | `user.model.ts` |
| Clase | `PascalCase` | `UserCardComponent` |
| Signal / propiedad | `camelCase` | `readonly isLoading = signal(false)` |
| Constante global | `UPPER_SNAKE_CASE` | `MAX_RETRIES` |

---

## 5. Reglas Permanentes para Agentes

### Contexto
- Leer este archivo antes de cualquier tarea.
- Si el contexto es insuficiente, **preguntar antes de asumir**.
- No inferir comportamiento no documentado.

### Planificación
- Analizar el impacto completo antes de proponer cambios.
- Presentar un plan explícito y esperar autorización.
- **Nunca ejecutar cambios sin autorización explícita** del usuario.

### Implementación
- Respetar estrictamente las tecnologías y estructura definidas aquí.
- No introducir dependencias nuevas sin autorización.
- No crear NgModules (arquitectura standalone únicamente).
- No usar `any` — TypeScript estricto siempre.
- No usar `constructor()` para DI — solo `inject()`.

### Errores
Ante cualquier error, reportar:
1. **Ubicación**: archivo y línea aproximada.
2. **Causa**: qué lo origina.
3. **Impacto**: qué se ve afectado.
4. **Solución propuesta**: con código si aplica.

### Calidad
- Considerar validaciones de entrada en formularios y servicios.
- Considerar manejo de estados de carga y error en componentes.
- Incluir o proponer pruebas unitarias para lógica nueva.
- Accesibilidad: `aria-*`, roles semánticos y `role="status"` en estados de carga.

### Reporte
- Reportar **solo resultados comprobados**.
- No inventar ni asumir que algo funciona sin verificar.
- Ante dudas, indicar claramente la incertidumbre.

### Mantenimiento
- Actualizar este archivo cuando se autoricen cambios de tecnología, estructura o convenciones.
- Mantener la sección de estructura sincronizada con el sistema de archivos real.

---

## 6. Comandos Útiles

```bash
# Desarrollo
npm start              # ng serve (puerto 4200)

# Build
npm run build          # Producción
npm run build:prod     # Alias explícito

# Tests
npm test               # ng test (builder @angular/build:unit-test + Vitest, AOT)
npm run test:ui        # Vitest UI en navegador
npm run test:coverage  # Cobertura de código
```

---

## 7. Variables de Entorno

| Variable | Dev | Prod |
|---|---|---|
| `apiUrl` | `/api` | `/api` |
| `production` | `false` | `true` |
| `appName` | `Komatzu Frontend` | `Komatzu Frontend` |

> En desarrollo se usa `proxy.conf.json` para redirigir `/api` al backend.
> En producción nginx hace el proxy reverso.
> Para cambiar el host backend, editar `proxy.conf.json` (dev) o `nginx.conf` (prod).

---

## 8. Feature: Gestión de Usuarios y Auditoría

> Implementado.

### 8.1 Rutas API
| Operación | Ruta real (backend) |
|---|---|
| Buscar/listar usuarios | `QUERY /api/users` (filtros en body) |
| Crear usuario | `POST /api/users` |
| Editar usuario | `PUT /api/users/{id}` |
| Eliminar (soft) | `DELETE /api/users/{id}` → 204 |
| Reactivar | `PUT /api/users/{id}` con `active: true` |
| Historial de usuario | `GET /api/users/{id}/audit` |

### 8.2 Modelos
```typescript
// features/users/models/user.model.ts
export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}

export interface UserPayload {
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
}

// features/users/models/audit.model.ts
export interface AuditEvent {
  date: string;   // ISO 8601
  action: string;
  userId: string;
}
```

### 8.3 Decisiones técnicas
| Tema | Decisión |
|---|---|
| **ApiResponse wrapper** | `UserService` llama `ApiService` y extrae `.data`; no modifica `ApiService` |
| **DELETE 204** | `UserService` llama `HttpClient` directamente con `{ observe: 'response' }` para manejar cuerpo vacío |
| **Signal Forms** | Reactive Forms (`FormGroup`) + `toSignal()` para exponer estado a plantilla |
| **Confirmación eliminación** | Diálogo inline en la tabla (sin librería externa) |
| **Crear / editar** | Formulario dentro de `shared/components/modal`; botón «Nuevo usuario» en la tabla |
| **Historial** | Botón «Historial» por fila → modal con el nombre del usuario (fecha, hora, acción) |
| **Filtros** | Card sobre la tabla (nombre, correo, rol, estado) → `QUERY /api/users` |
| **Recarga** | La lista se recarga con los filtros vigentes tras cada operación exitosa |
| **Modales** | El padre controla la apertura con `@if`, así el contenido proyectado se crea limpio |
| **Tests** | Signal inputs requieren compilación AOT: usar `ng test`, no `vitest` directo |

### 8.4 Estructura de la feature
```
src/app/features/users/
├── models/
│   ├── user.model.ts
│   └── audit.model.ts
├── services/
│   ├── user.service.ts
│   └── user.service.spec.ts
├── components/
│   ├── user-form/
│   ├── user-table/
│   ├── user-filters/
│   ├── user-audit/
│   └── confirm-dialog/
├── users.component.ts
└── users.component.spec.ts
```

### 8.5 Infraestructura añadida
| Archivo | Propósito |
|---|---|
| `proxy.conf.json` | Proxy dev: `/api → http://localhost:5000` |
| `Dockerfile` | Multi-stage: node build + nginx serve |
| `nginx.conf` | SPA routing + reverse proxy `/api` |

### 8.6 Interceptor — casos cubiertos
El `error.interceptor.ts` se ampliará con:
- `409 Conflict` → "El recurso ya existe."

---

## 9. Registro de Cambios

| Fecha | Versión | Cambio | Autor |
|---|---|---|---|
| 2026-11-26 | 1.0.0 | Creación del proyecto base (estructura, componentes, servicios, interceptores) | Agente IA |
| 2026-11-26 | 1.2.0 | Filtros con QUERY, modales de creación/edición e historial por usuario; tests con `ng test` | Agente IA |
| 2026-11-26 | 1.1.0 | Decisiones de diseño autorizadas: feature users, rutas API, contratos, infraestructura Docker | Agente IA |

---

*Última actualización: 2026-11-26 | Versión del proyecto: 0.1.0*
