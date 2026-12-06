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

El diagrama de despliegue también está como imagen en [`docs/arquitectura.png`](docs/arquitectura.png) y en PDF en [`docs/arquitectura.pdf`](docs/arquitectura.pdf).

![Arquitectura de StayHub en Kubernetes](docs/arquitectura.png)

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
| Tomás Martínez (coordinador) | Tomy008 | Microservicio de Autenticación, base del microservicio Hotel, README |
| Samuel Agudelo | AgudeloSamuel | API Gateway, sedes y temporadas |
| Isaac García | isaac-garcia-a | Microservicio de Auditoría, tipos de habitación y habitaciones |
| Juan David Patiño Gómez | juandapago | Huéspedes, reservas y matriz de permisos |
| Juan Esteban Giraldo | juanesgiraldob | Estadías, consumos, facturación y reportes |

## Aportes por integrante y rama

Cada rama salió de `develop`, se integró con un pull request revisado por el coordinador y se conserva en el repositorio como evidencia.

| Integrante | Fase 1 — local | Fase 2 — Docker Compose | Fase 3 — Kubernetes |
|---|---|---|---|
| Tomás Martínez | `feature/autenticacion` (microservicio de Autenticación), `feature/hotel-base` (configuración, guards, filtro de errores y cliente de Auditoría del Hotel), `feature/readme-fase-1` | `feature/docker-autenticacion`, `bugfix/conexion-mysql-docker` (autenticación de MySQL 8.4), `feature/readme-fase-2` | `feature/k8s-autenticacion`, `feature/readme-fase-3` (README y diagrama de arquitectura) |
| Samuel Agudelo | `feature/gateway` (API Gateway, validación del JWT y envío de eventos a Auditoría), `feature/hotel-sedes-temporadas` | `feature/docker-gateway` | `feature/k8s-base-y-gateway` (namespace, ConfigMap, Secret, Gateway e Ingress) |
| Isaac García | `feature/auditoria` (microservicio de Auditoría con triggers de inmutabilidad), `feature/hotel-habitaciones` (tipos de habitación y habitaciones) | `feature/docker-auditoria` | `feature/k8s-auditoria` |
| Juan David Patiño Gómez | `feature/hotel-huespedes-reservas` (huéspedes, reservas y matriz de permisos) | `feature/docker-hotel` | `feature/k8s-hotel` |
| Juan Esteban Giraldo | `feature/hotel-estadias-facturacion-reportes` (estadías, consumos, facturas con IVA y reportes) | `feature/docker-compose` | `feature/k8s-kustomization` |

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

## Despliegue en Kubernetes (minikube) desde cero

Requisitos: minikube, kubectl y Docker.

1. Iniciar minikube y activar el Ingress:

   ```bash
   minikube start --memory=6144 --cpus=4
   minikube addons enable ingress
   ```

2. Construir las imágenes dentro de minikube (los Deployments usan `imagePullPolicy: Never`):

   ```bash
   minikube image build -t stayhub-autenticacion:1.0 ./autenticacion
   minikube image build -t stayhub-hotel:1.0 ./hotel
   minikube image build -t stayhub-auditoria:1.0 ./auditoria
   minikube image build -t stayhub-gateway:1.0 ./gateway
   ```

3. Aplicar todos los manifiestos con kustomize (crea el namespace `stayhub`, el ConfigMap, los Secrets, los volúmenes persistentes, las bases de datos, los microservicios, el Gateway y el Ingress, y carga los `init.sql` como ConfigMaps):

   ```bash
   kubectl apply -k k8s/
   ```

4. Esperar a que todos los pods estén en `Running`:

   ```bash
   kubectl get pods -n stayhub -w
   ```

5. Abrir el túnel hacia el Ingress (dejar esta terminal abierta):

   ```bash
   minikube tunnel
   ```

6. Probar con Bruno usando el entorno `minikube` (`http://127.0.0.1`). Todo el tráfico entra por el Ingress al Gateway; los microservicios y las bases de datos solo tienen Services `ClusterIP`.

Organización de los manifiestos en `k8s/`:

| Archivos | Contenido |
|---|---|
| `01-namespace.yml`, `02-configmap.yml` | Namespace `stayhub` y variables no sensibles (URLs internas, entorno) |
| `03` a `06` | Secrets con las credenciales de cada base de datos, el secreto JWT y la clave interna |
| `07` a `11` | Autenticación: PVC, MySQL, Service de MySQL, Deployment y Service |
| `12` a `16` | Hotel: PVC, MySQL, Service de MySQL, Deployment y Service |
| `17` a `21` | Auditoría: PVC, MySQL, Service de MySQL, Deployment y Service |
| `22` a `24` | Gateway: Deployment, Service e Ingress (única entrada externa) |
| `kustomization.yml` | Orden de aplicación y ConfigMaps generados desde los `*_db.sql` |

Para ver el Swagger de un servicio dentro del clúster: `kubectl port-forward -n stayhub svc/hotel-svc 3002:3002` y abrir http://localhost:3002/documentacion (igual con `autenticacion-svc` 3001 y `auditoria-svc` 3003).

Cada componente se escala de forma independiente, por ejemplo: `kubectl scale deployment hotel -n stayhub --replicas=2`.

Para borrar todo: `kubectl delete -k k8s/` (los PVC se borran con `kubectl delete pvc --all -n stayhub`).

## Estructura del repositorio

```
autenticacion/   microservicio de autenticación (NestJS)
hotel/           microservicio de negocio (NestJS)
auditoria/       microservicio de auditoría (NestJS)
gateway/         API Gateway (Spring Boot)
bruno/           colección de Bruno
k8s/             manifiestos de Kubernetes y kustomization.yml
docs/            matriz de permisos y diagrama de arquitectura (PNG y PDF)
docker-compose.yml  despliegue de la fase 2
```

## Control de versiones

El repositorio sigue Git Flow: `main` y `develop`, una rama `feature/...` por cada funcionalidad o componente integrada a `develop` mediante pull request, y la entrega final integrada en `main`.

Al cerrar cada fase se creó una rama de respaldo desde `develop`: `respaldo/fase-1-local`, `respaldo/fase-2-docker-compose` y `respaldo/fase-3-kubernetes`. La entrega final pasa por `release/1.0.0` hacia `main` y queda marcada con la etiqueta `v1.0.0`.
