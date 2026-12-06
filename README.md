# StayHub — Sistema hotelero con microservicios

Sistema para una cadena hotelera: sedes, tipos de habitación, habitaciones, temporadas con multiplicador de precio, huéspedes, reservas con precio calculado noche a noche, check-in, check-out con consumos, facturación con IVA y reportes. Es un sistema basado en roles (`ADMIN`, `RECEPCIONISTA`, `HUESPED`) y cada acción queda registrada en un servicio de auditoría inmutable.

Proyecto final de Arquitectura de Microservicios — Grupo 4 (proyecto extendido).

## Arquitectura

```mermaid
flowchart LR
    Cliente[Cliente / Bruno] --> Ingress[Ingress NGINX]
    Ingress --> Gateway[API Gateway<br/>Spring Boot :9090]
    Gateway -->|/api/auth/**| Auth[Autenticación<br/>NestJS :3001]
    Gateway -->|/api/hotel/**| Hotel[Hotel<br/>NestJS :3002]
    Gateway -->|/api/audit/**| Audit[Auditoría<br/>NestJS :3003]
    Gateway -.evento por cada petición.-> Audit
    Hotel -.evento por cada cambio.-> Audit
    Auth --> DBA[(MySQL<br/>autenticacion_db)]
    Hotel --> DBH[(MySQL<br/>hotel_db)]
    Audit --> DBU[(MySQL<br/>auditoria_db)]
```

| Componente | Tecnología | Carpeta | Puerto | Responsabilidad |
|---|---|---|---|---|
| API Gateway | Spring Boot 4 + Spring Cloud Gateway | `gateway/` | 9090 | Valida el JWT, enruta a los microservicios y reporta cada petición a Auditoría |
| Autenticación | NestJS 12 + TypeORM | `autenticacion/` | 3001 | Registro, login, emisión de JWT con el rol, gestión de usuarios |
| Hotel (negocio) | NestJS 12 + TypeORM | `hotel/` | 3002 | Sedes, habitaciones, temporadas, huéspedes, reservas, estadías, facturas y reportes |
| Auditoría | NestJS 12 + TypeORM | `auditoria/` | 3003 | Registro inmutable de peticiones y de cambios con estado anterior y nuevo |
| Bases de datos | MySQL 8 | `*/db/init.sql` | 3306 | Una base de datos por microservicio, con sus propias credenciales |

Decisiones principales:

- Cada microservicio NestJS sigue la estructura vista en clase: módulos con `controller`, `service`, interfaz del servicio con su token de inyección, entidades de TypeORM y DTOs de entrada (`InDto`) y salida (`OutDto`).
- Ningún servicio consulta la base de datos de otro; el hotel solo conoce el `usuarioId` que viene en el token.
- Todos los DTOs se validan con `class-validator` y ningún endpoint devuelve entidades.
- Los errores tienen el mismo formato en todos los servicios: `{ statusCode, message, timestamp, path }`.
- El envío de eventos a Auditoría no bloquea: si Auditoría no responde, el Gateway y el Hotel siguen funcionando.
- La base de datos de Auditoría tiene triggers que impiden actualizar o borrar eventos.

## Integrantes

| Integrante | Usuario de GitHub | Funcionalidades |
|---|---|---|
| Tomás (coordinador) | Tomy008 | Microservicio de Autenticación, base del microservicio Hotel, README |
| Samuel | AgudeloSamuel | API Gateway, sedes y temporadas |
| Isaac | isaac-garcia-a | Microservicio de Auditoría, tipos de habitación y habitaciones |
| Juan David Patiño Gómez | juandapago | Huéspedes, reservas y matriz de permisos |
| Juan Esteban | juanesgiraldob | Estadías, consumos, facturación y reportes |

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@stayhub.com | Admin123* |
| RECEPCIONISTA | recepcion@stayhub.com | Recepcion123* |
| HUESPED | huesped@stayhub.com | Huesped123* |

Todo usuario que se registra con `POST /api/auth/registro` nace con el rol `HUESPED`; el ADMIN puede cambiarle el rol.

## Reglas de negocio implementadas

- Una habitación no puede tener dos reservas activas (`PENDIENTE`, `CONFIRMADA` o `EN_CURSO`) con fechas que se crucen.
- No se puede reservar una habitación en `MANTENIMIENTO` o `FUERA_DE_SERVICIO`, ni para más huéspedes de los que permite su tipo.
- El valor de la reserva se calcula noche a noche: precio base del tipo × multiplicador de la temporada de la sede en que cae cada noche (1 si no cae en ninguna). El detalle queda guardado en `noches_reserva`.
- Las temporadas de una misma sede no se pueden cruzar.
- El check-in solo se hace el día de entrada y para reservas confirmadas.
- Al hacer check-out se genera la factura (habitación + consumos + 19 % de IVA) y la reserva queda finalizada.
- Si una reserva se cancela con menos de 48 horas de anticipación al check-in (15:00 del día de entrada) se cobra la primera noche como penalidad.
- Un huésped solo puede ver y gestionar sus propias reservas, consumos y facturas.

La matriz completa de permisos está en [`docs/matriz-permisos.md`](docs/matriz-permisos.md).

## Documentación Swagger

| Servicio | URL |
|---|---|
| Autenticación | http://localhost:3001/documentacion |
| Hotel | http://localhost:3002/documentacion |
| Auditoría | http://localhost:3003/documentacion |

## Colección de Bruno

La colección está en `bruno/`. Las carpetas siguen el orden del flujo del negocio (autenticación → catálogo → reservas → estadía y facturación → reportes → auditoría → seguridad del Gateway), e incluyen los casos que deben fallar y los 403 por rol.

1. Abrir Bruno → *Open Collection* → seleccionar la carpeta `bruno/`.
2. Elegir el entorno `local` (Gateway en `http://localhost:9090`) o `minikube` (Ingress en `http://127.0.0.1`).
3. Ejecutar la colección completa con *Run*. Los logins guardan los tokens automáticamente y las fechas de las reservas se calculan con la fecha del día.

## Ejecución local (sin Docker)

Requisitos: Node.js 22 o superior, pnpm, JDK 25, MySQL 8 y Bruno.

1. Crear las tres bases de datos con sus datos de prueba (desde la raíz del repositorio, dentro de `mysql`):

   ```sql
   source autenticacion/db/init.sql
   source hotel/db/init.sql
   source auditoria/db/init.sql
   ```

2. En `autenticacion/`, `hotel/` y `auditoria/` copiar `.env_example` como `.env` y poner la contraseña de MySQL en `DB_PASSWORD`. El `JWT_SECRET` y la `AUDITORIA_CLAVE_INTERNA` ya coinciden entre servicios.
3. En cada uno de los tres servicios NestJS:

   ```bash
   pnpm install
   pnpm run start:dev
   ```

4. Levantar el Gateway:

   ```bash
   cd gateway
   ./mvnw spring-boot:run
   ```

5. Probar con Bruno usando el entorno `local`.

## Ejecución con Docker Compose

Requisitos: Docker Desktop o Docker Engine con Compose.

1. En la raíz del repositorio copiar `.env_example` como `.env` (contiene las credenciales de cada base de datos, el secreto JWT y la clave interna de Auditoría).
2. Construir y levantar todo:

   ```bash
   docker compose up --build -d
   ```

3. Esperar a que las tres bases de datos estén sanas (`docker compose ps`). Cada MySQL ejecuta su `init.sql` la primera vez.
4. Probar con Bruno usando el entorno `local` (Gateway en `http://localhost:9090`).

Para borrar todo, incluidos los datos: `docker compose down -v`.

## Estructura del repositorio

```
autenticacion/   microservicio de autenticación (NestJS)
hotel/           microservicio de negocio (NestJS)
auditoria/       microservicio de auditoría (NestJS)
gateway/         API Gateway (Spring Boot)
bruno/           colección de Bruno
docs/            matriz de permisos
```

## Control de versiones

El repositorio sigue Git Flow: `main` y `develop`, una rama `feature/...` por cada funcionalidad o componente integrada a `develop` mediante pull request, y la entrega final integrada en `main`.
