# Matriz de permisos de StayHub

Cada endpoint declara los roles que pueden ejecutarlo con `AutenticacionJwtGuard` y `RolesGuard`.
Una petición sin token o con un token inválido responde **401**. Una petición con un token válido pero con un rol no autorizado responde **403**.
Las únicas rutas públicas son `POST /api/auth/registro` y `POST /api/auth/login`.

Convenciones: ✅ permitido · ❌ responde 403 · 👤 permitido solo sobre sus propios datos (si no son suyos responde 403).

## Autenticación (`/api/auth`)

| Funcionalidad | Método y ruta | ADMIN | RECEPCIONISTA | HUESPED |
|---|---|:---:|:---:|:---:|
| Registrarse (nace con rol HUESPED) | `POST /registro` | público | público | público |
| Iniciar sesión | `POST /login` | público | público | público |
| Ver los datos de su token | `GET /perfil` | ✅ | ✅ | ✅ |
| Listar usuarios (filtros rol y activo) | `GET /usuarios` | ✅ | ❌ | ❌ |
| Consultar un usuario | `GET /usuarios/:id` | ✅ | ❌ | ❌ |
| Cambiar el rol de un usuario | `PATCH /usuarios/:id/rol` | ✅ | ❌ | ❌ |
| Activar un usuario | `PATCH /usuarios/:id/activar` | ✅ | ❌ | ❌ |
| Desactivar un usuario | `PATCH /usuarios/:id/desactivar` | ✅ | ❌ | ❌ |

## Hotel (`/api/hotel`)

| Funcionalidad | Método y ruta | ADMIN | RECEPCIONISTA | HUESPED |
|---|---|:---:|:---:|:---:|
| Crear sede | `POST /sedes` | ✅ | ❌ | ❌ |
| Listar y consultar sedes | `GET /sedes`, `GET /sedes/:id` | ✅ | ✅ | ✅ |
| Actualizar, activar y desactivar sede | `PUT /sedes/:id`, `PATCH /sedes/:id/activar`, `PATCH /sedes/:id/desactivar` | ✅ | ❌ | ❌ |
| Crear, actualizar y eliminar tipo de habitación | `POST`, `PUT /:id`, `DELETE /:id` en `/tipos-habitacion` | ✅ | ❌ | ❌ |
| Listar y consultar tipos de habitación | `GET /tipos-habitacion`, `GET /tipos-habitacion/:id` | ✅ | ✅ | ✅ |
| Crear y actualizar habitación | `POST /habitaciones`, `PUT /habitaciones/:id` | ✅ | ❌ | ❌ |
| Listar y consultar habitaciones | `GET /habitaciones`, `GET /habitaciones/:id` | ✅ | ✅ | ✅ |
| Cambiar el estado operativo de una habitación | `PATCH /habitaciones/:id/estado` | ✅ | ✅ | ❌ |
| Crear, actualizar y eliminar temporada | `POST`, `PUT /:id`, `DELETE /:id` en `/temporadas` | ✅ | ❌ | ❌ |
| Listar y consultar temporadas | `GET /temporadas`, `GET /temporadas/:id` | ✅ | ✅ | ❌ |
| Registrar huésped | `POST /huespedes` | ✅ | ✅ | 👤 |
| Listar huéspedes | `GET /huespedes` | ✅ | ✅ | ❌ |
| Consultar su propio perfil de huésped | `GET /huespedes/mi-perfil` | ❌ | ❌ | ✅ |
| Consultar y actualizar un huésped | `GET /huespedes/:id`, `PUT /huespedes/:id` | ✅ | ✅ | 👤 |
| Crear reserva | `POST /reservas` | ✅ | ✅ | 👤 |
| Listar y consultar reservas | `GET /reservas`, `GET /reservas/:id` | ✅ | ✅ | 👤 |
| Modificar reserva | `PUT /reservas/:id` | ✅ | ✅ | ❌ |
| Confirmar reserva | `PATCH /reservas/:id/confirmar` | ✅ | ✅ | ❌ |
| Cancelar reserva | `PATCH /reservas/:id/cancelar` | ✅ | ✅ | 👤 |
| Check-in | `PATCH /reservas/:id/check-in` | ✅ | ✅ | ❌ |
| Registrar consumo | `POST /reservas/:id/consumos` | ✅ | ✅ | ❌ |
| Listar consumos de una reserva | `GET /reservas/:id/consumos` | ✅ | ✅ | 👤 |
| Check-out y generación de factura | `PATCH /reservas/:id/check-out` | ✅ | ✅ | ❌ |
| Listar facturas | `GET /facturas` | ✅ | ✅ | ❌ |
| Consultar factura | `GET /facturas/:id`, `GET /facturas/reserva/:reservaId` | ✅ | ✅ | 👤 |
| Reporte de ocupación por sede | `GET /reportes/ocupacion` | ✅ | ❌ | ❌ |
| Reporte de ingresos por sede | `GET /reportes/ingresos` | ✅ | ❌ | ❌ |
| Reporte de huéspedes con estadía en curso | `GET /reportes/huespedes-en-curso` | ✅ | ✅ | ❌ |
| Reporte de tasa de cancelación por sede | `GET /reportes/tasa-cancelacion` | ✅ | ❌ | ❌ |

## Auditoría (`/api/audit`)

| Funcionalidad | Método y ruta | ADMIN | RECEPCIONISTA | HUESPED |
|---|---|:---:|:---:|:---:|
| Listar eventos con filtros | `GET /eventos` | ✅ | ❌ | ❌ |
| Historial de cambios de un registro | `GET /eventos/historial/:entidad/:registroId` | ✅ | ❌ | ❌ |
| Registrar evento | `POST /eventos` | solo Gateway y Hotel con la cabecera `x-clave-interna` | | |

No existen endpoints para editar ni eliminar eventos, y la base de datos los bloquea con dos triggers.
