# Prueba técnica Full Stack: Gestión básica de usuarios

**Tiempo máximo:** 45 minutos  
**Modalidad:** Individual  
**Entrega:** Proyecto comprimido en formato ZIP

## 1. Objetivo

Desarrollar una aplicación web pequeña que permita administrar usuarios y registrar una traza simple de las operaciones realizadas.

La aplicación debe poder ejecutarse mediante **Docker o Podman**.

## 2. Tecnologías

### Frontend

- Angular, preferentemente una versión estable reciente.
- Se permite una interfaz sencilla, sin diseño avanzado.

### Backend

Elegir una alternativa:

- ASP.NET Core con .NET 8 o superior.
- Spring Boot 3 o superior.

### Almacenamiento

No se requiere una base de datos tradicional.

Los datos deben almacenarse en un archivo JSON, por ejemplo:

```text
data/users.json
data/audit.json
```

El backend debe:

1. Leer los registros desde el archivo JSON.
2. Agregar o modificar información en memoria.
3. Sobrescribir el archivo JSON después de cada cambio.
4. Crear el archivo automáticamente si no existe.

No se evaluará concurrencia avanzada. Se recomienda evitar que una escritura deje el archivo JSON incompleto o inválido.

## 3. Funcionalidades mínimas

La aplicación debe permitir:

- Listar usuarios.
- Crear un usuario.
- Editar un usuario.
- Eliminar un usuario.
- Asignar a cada usuario un rol: `ADMIN` o `USER`.
- Mostrar una traza básica de las operaciones realizadas.

Cada usuario debe contener al menos:

```json
{
  "id": 1,
  "name": "Usuario de prueba",
  "email": "usuario@ejemplo.com",
  "role": "USER",
  "active": true
}
```

Cada evento de auditoría debe contener al menos:

```json
{
  "date": "2026-11-26T13:00:00Z",
  "action": "USER_CREATED",
  "userId": 1
}
```

## 4. API REST

Implementar como mínimo:

| Método | Endpoint | Acción |
|---|---|---|
| GET | `/api/users` | Listar usuarios. |
| POST | `/api/users` | Crear un usuario. |
| PUT o PATCH | `/api/users/{id}` | Editar un usuario. |
| DELETE | `/api/users/{id}` | Eliminar un usuario. |
| GET | `/api/audit` | Consultar la traza de operaciones. |

Se deben utilizar respuestas JSON y códigos HTTP apropiados, como `200`, `201`, `204`, `400` y `404`.

## 5. Frontend Angular

Crear una interfaz simple con:

- Una tabla o lista de usuarios.
- Un formulario para crear y editar usuarios.
- Un botón para eliminar.
- Un selector de rol `ADMIN` o `USER`.
- Una sección o pantalla para visualizar la auditoría.

No es obligatorio implementar login, JWT, refresh tokens, paginación ni una librería visual.

## 6. Docker o Podman

Incluir los archivos necesarios para ejecutar el proyecto con un comando similar a:

```bash
docker compose up --build
```

O:

```bash
podman compose up --build
```

El archivo JSON debe conservarse al reiniciar el contenedor mediante un volumen o una carpeta compartida.

## 7. Uso de inteligencia artificial

Se permite utilizar herramientas como:

- GitHub Copilot.
- Cursor.
- Claude Code.
- OpenAI Codex.
- Antigravity.

El candidato debe comprender el código entregado y ser capaz de explicar brevemente su funcionamiento.

## 8. README.md

Incluir un `README.md` breve con:

1. Tecnologías utilizadas.
2. Comando para levantar el proyecto.
3. URL del frontend y del backend.
4. Ejemplo de los archivos JSON.
5. Decisiones o limitaciones relevantes.

## 9. Entrega

Comprimir el proyecto con el nombre:

```text
PruebaTecnica_Nombre_Apellido.zip
```

Enviar el ZIP a:

**michael.onate@global.komatsu**

Asunto sugerido:

```text
Entrega prueba técnica Full Stack - Nombre Apellido
```

No incluir `node_modules`, carpetas de compilación ni credenciales.

## 10. Criterios de evaluación

| Criterio | Ponderación |
|---|---:|
| Aplicación funcional | 35% |
| API REST y manejo del JSON | 25% |
| Frontend Angular | 20% |
| Docker o Podman | 10% |
| Claridad del README y código | 10% |

## 11. Resultado esperado

Al finalizar los 45 minutos debe ser posible:

1. Levantar la aplicación.
2. Ver los usuarios guardados en el JSON.
3. Crear, editar y eliminar usuarios desde Angular.
4. Asignar un rol básico.
5. Consultar la traza de las operaciones.

> Se evaluará principalmente que exista una solución pequeña, funcional, comprensible y ejecutable. No se espera una arquitectura de producción.
