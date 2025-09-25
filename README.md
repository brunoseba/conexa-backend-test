# Conexa Movies API - Backend NestJS

Una API completa para gestión de películas de Star Wars con autenticación JWT, sincronización SWAPI, cache Redis y documentación Swagger profesional.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10+-red)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue)](https://postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7+-red)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://docker.com/)

## Tabla de Contenidos

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [Arquitectura y Diseño](#arquitectura-y-diseño)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Uso del Servicio](#-uso-del-servicio)
- [Contrato de API](#-contrato-de-api)
- [Testing](#-testing)
- [Pruebas de Rendimiento](#-pruebas-de-rendimiento)
- [Deployment](#-deployment)
- [Análisis de Costos](#-análisis-de-costos)
- [Verificación de Requisitos](#-verificación-de-requisitos)

---

## Descripción del Proyecto

**Conexa Movies API** es una aplicación backend desarrollada en NestJS que gestiona películas de Star Wars, sincronizando datos desde la API pública de SWAPI y proporcionando un sistema completo de autenticación, autorización y gestión de contenido.

### Características Principales

- **Autenticación JWT**: Sistema robusto de autenticación con roles (USER/ADMIN)
- **Gestión de Películas**: CRUD completo con validaciones inteligentes
- **Sincronización SWAPI**: Integración automática con la API de Star Wars
- **Cache Redis**: Optimización de rendimiento con Redis
- **Testing Completo**: Tests unitarios, integración y E2E (201 tests)
- **Documentación Swagger**: API completamente documentada con auto-token
- **Auto-deploy**: Configuración para Render con Docker
- **Validaciones Avanzadas**: Validaciones de películas con algoritmo de similitud
- **Logging Estructurado**: Sistema de logs con NestJS Logger
- **Rate Limiting**: Protección contra ataques de fuerza bruta

---

## Arquitectura y Diseño

### Arquitectura de Capas

```
┌─────────────────────────────────────┐
│           Presentation Layer        │
│  Controllers, DTOs, Swagger Docs    │
├─────────────────────────────────────┤
│           Application Layer         │
│     Services, Guards, Interceptors  │
├─────────────────────────────────────┤
│            Domain Layer             │
│    Entities, Interfaces, Enums      │
├─────────────────────────────────────┤
│          Infrastructure Layer       │
│   Database, Redis, External APIs   │
└─────────────────────────────────────┘
```

### Diagrama de Arquitectura en Render

```mermaid
graph TB
    subgraph "Internet"
        Client[Cliente/Frontend]
        Browser[Navegador Web]
    end
    
    subgraph "Render Cloud"
        subgraph "Web Service"
            API[Conexa Movies API<br/>NestJS + TypeScript]
        end
        
        subgraph "Database Service"
            DB[(PostgreSQL<br/>conexa-movies-db)]
        end
        
        subgraph "Cache Service"
            Cache[(Redis<br/>conexa-movies-cache)]
        end
    end
    
    subgraph "External Services"
        SWAPI[SWAPI<br/>swapi.tech]
    end
    
    Client --> API
    Browser --> API
    API --> DB
    API --> Cache
    API --> SWAPI
    
    style API fill:#e1f5fe
    style DB fill:#f3e5f5
    style Cache fill:#fff3e0
    style SWAPI fill:#e8f5e8
```

### Flujo de Datos Representativo 
```mermaid
graph TD
    %% Flujo Principal
    A[Client Request] --> B[Correlation Interceptor]
    B --> C[Logging Interceptor]
    C --> D[Controller]
    D --> E[Validation Pipe]
    
    %% Validación
    E --> F{Validation OK?}
    F -->|❌ Error| V1[ValidationException]
    F -->|✅ Success| G[Guards]
    
    %% Guards
    G --> H{JWT Auth Guard}
    H -->|❌ No Token| V2[UnauthorizedException]
    H -->|❌ Invalid Token| V3[JwtValidationException]
    H -->|✅ Valid Token| I[Roles Guard]
    
    I --> J{Has Required Role?}
    J -->|❌ Insufficient| V4[InsufficientPermissionsException]
    J -->|✅ Authorized| K[Service]
    
    %% Service Layer
    K --> L{Service Operation}
    L -->|Business Logic| M[Repository/External API]
    L -->|❌ Business Error| V5[DomainException]
    
    %% Repository Layer
    M --> N{Data Source}
    N -->|Database| O[Database Operation]
    N -->|Cache| P[Redis Operation]
    N -->|External| Q[SWAPI/External API]
    
    %% Database Operations
    O --> R{DB Success?}
    R -->|❌ Connection| V6[DatabaseConnectionException]
    R -->|❌ Operation| V7[DatabaseOperationException]
    R -->|✅ Success| S[Data Retrieved]
    
    %% Cache Operations
    P --> T{Cache Success?}
    T -->|❌ Connection| V8[RedisConnectionException]
    T -->|❌ Operation| V9[CacheOperationException]
    T -->|✅ Success| U[Cached Data]
    
    %% External API Operations
    Q --> W{External Success?}
    W -->|❌ Connection| V10[SwapiConnectionException]
    W -->|❌ Service| V11[ExternalServiceException]
    W -->|✅ Success| X[External Data]
    
    %% Success Path
    S --> Y[Response Data]
    U --> Y
    X --> Y
    Y --> Z[Transform Interceptor]
    Z --> AA[Success Response]
    
    %% Error Handling
    V1 --> BB[HttpExceptionFilter]
    V2 --> BB
    V3 --> BB
    V4 --> BB
    V5 --> BB
    V6 --> BB
    V7 --> BB
    V8 --> BB
    V9 --> BB
    V10 --> BB
    V11 --> BB
    
    %% Exception Filter Processing
    BB --> CC{Exception Type}
    CC -->|HttpException| DD[Formatted Error Response]
    CC -->|Unknown Error| EE[Generic Error Response]
    
    DD --> FF[Log Error]
    EE --> FF
    FF --> GG[Client Error Response]
    
    %% Logging
    C --> HH[Request Log]
    AA --> II[Success Log]
    FF --> JJ[Error Log]
    
    %% Styling
    classDef errorNode fill:#ffebee,stroke:#f44336,stroke-width:2px,color:#000
    classDef successNode fill:#e8f5e8,stroke:#4caf50,stroke-width:2px,color:#000
    classDef processNode fill:#e3f2fd,stroke:#2196f3,stroke-width:2px,color:#000
    classDef decisionNode fill:#fff3e0,stroke:#ff9800,stroke-width:2px,color:#000
    
    class V1,V2,V3,V4,V5,V6,V7,V8,V9,V10,V11,BB,DD,EE,FF,GG,JJ errorNode
    class AA,II successNode
    class A,B,C,D,E,G,K,M,O,P,Q,S,U,X,Y,Z processNode
    class F,H,I,J,L,N,R,T,W,CC decisionNode
```

## Instalación y Configuración

### Prerrequisitos

- **Node.js** >= 18.0.0
- **Docker** >= 20.0.0
- **Docker Compose** >= 2.0.0
- **Git**

### 🔧 Instalación Local

```bash
# 1. Clonar el repositorio
git clone <repository-url>
cd conexa-backend-test

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# 4. Levantar servicios con Docker
docker-compose up -d

# 5. La aplicación estará disponible en:
# - API: http://localhost:3000
# - Swagger: http://localhost:3000/docs
# - Health: http://localhost:3000/health
```

### 🐳 Desarrollo con Docker

```bash
# Levantar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f api

# Reiniciar servicios
docker-compose restart

# Limpiar todo
docker-compose down -v
```
---

## Uso del Servicio

### Autenticación

#### **1. Registro de Usuario**
```bash
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2025-09-25T15:00:00.000Z"
}
```

#### **2. Login**
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Gestión de Películas

#### **Obtener Lista de Películas (Público)**
```bash
GET /movies?page=1&limit=10
```

#### **Obtener Detalles de Película (Requiere Token)**
```bash
GET /movies/{id}
Authorization: Bearer {token}
```

#### **Crear Película (Solo Admin)**
```bash
POST /movies
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "title": "A New Hope",
  "episodeId": 4,
  "director": "George Lucas",
  "producer": "Gary Kurtz",
  "releaseDate": "1977-05-25",
  "openingCrawl": "It is a period of civil war..."
}
```

### Gestión de Usuarios

#### **Obtener Perfil (Usuario Autenticado)**
```bash
GET /users/profile/me
Authorization: Bearer {token}
```

#### **Actualizar Perfil (Usuario Autenticado)**
```bash
PUT /users/profile/me
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "newemail@example.com",
  "password": "newpassword123"
}
```

### Sincronización SWAPI (Solo Admin)

```bash
POST /sync/now
Authorization: Bearer {admin_token}
```

### Swagger UI

La documentación interactiva está disponible en `/docs` con las siguientes características:

- **Auto-token**: El token se extrae automáticamente de las respuestas de login/signup
- **Ejemplos completos**: Cada endpoint incluye ejemplos de request/response
- **Autorización**: Botón "Authorize" para configurar el Bearer token
- **Documentación detallada**: Descripciones completas de cada endpoint

---

## Contrato de API

### Autenticación

| Endpoint | Método | Autenticación | Autorización | Descripción |
|----------|--------|---------------|--------------|-------------|
| `/auth/signup` | POST | ❌ | ❌ | Registro de nuevo usuario |
| `/auth/login` | POST | ❌ | ❌ | Login y obtención de token |

### Películas

| Endpoint | Método | Autenticación | Autorización | Descripción |
|----------|--------|---------------|--------------|-------------|
| `/movies` | GET | ❌ | ❌ | Lista de películas (público) |
| `/movies/:id` | GET | ✅ | USER+ | Detalles de película |
| `/movies` | POST | ✅ | ADMIN | Crear nueva película |
| `/movies/:id` | PUT | ✅ | ADMIN | Actualizar película |
| `/movies/:id` | DELETE | ✅ | ADMIN | Eliminar película |

### 👥 Usuarios

| Endpoint | Método | Autenticación | Autorización | Descripción |
|----------|--------|---------------|--------------|-------------|
| `/users/profile/me` | GET | ✅ | USER+ | Obtener perfil propio |
| `/users/profile/me` | PUT | ✅ | USER+ | Actualizar perfil propio |
| `/users` | GET | ✅ | ADMIN | Listar todos los usuarios |
| `/users/:id` | GET | ✅ | ADMIN | Obtener usuario específico |
| `/users/:id` | PUT | ✅ | ADMIN | Actualizar usuario |
| `/users/:id` | DELETE | ✅ | ADMIN | Eliminar usuario |

### Administración

| Endpoint | Método | Autenticación | Autorización | Descripción |
|----------|--------|---------------|--------------|-------------|
| `/sync/now` | POST | ✅ | ADMIN | Sincronizar con SWAPI |
| `/health` | GET | ❌ | ❌ | Health check |

### Códigos de Respuesta

| Código | Descripción | Cuándo se usa |
|--------|-------------|---------------|
| `200` | OK | Operación exitosa |
| `201` | Created | Recurso creado exitosamente |
| `400` | Bad Request | Datos de entrada inválidos |
| `401` | Unauthorized | Token inválido o faltante |
| `403` | Forbidden | Permisos insuficientes |
| `404` | Not Found | Recurso no encontrado |
| `409` | Conflict | Conflicto (ej: email duplicado) |
| `429` | Too Many Requests | Rate limiting |
| `500` | Internal Server Error | Error interno del servidor |

### Formato de Respuesta

#### **Respuesta Exitosa**
```json
{
  "success": true,
  "data": {
    // Datos de la respuesta
  },
  "timestamp": "2025-09-25T15:00:00.000Z"
}
```

#### **Respuesta de Error**
```json
{
  "success": false,
  "error": {
    "message": "Descripción del error",
    "error": "Tipo de error",
    "statusCode": 400
  },
  "statusCode": 400,
  "timestamp": "2025-09-25T15:00:00.000Z"
}
```

---

### Ejecutar Tests

```bash
# Tests unitarios
npm run test

# Tests de integración
npm run test:integration

# Tests E2E
npm run test:e2e

# Todos los tests
npm run test:all

# Tests con coverage
npm run test:cov

# Tests en modo watch
npm run test:watch
```

## Pruebas de Rendimiento

### Configuración JMeter

#### **Escenario 1: Carga Normal (1x)**
- **Usuarios concurrentes**: 10
- **Duración**: 5 minutos
- **Ramp-up**: 30 segundos

#### **Escenario 2: Carga Doble (2x)**
- **Usuarios concurrentes**: 20
- **Duración**: 5 minutos
- **Ramp-up**: 30 segundos

#### **Escenario 3: Carga Triple (3x)**
- **Usuarios concurrentes**: 30
- **Duración**: 5 minutos
- **Ramp-up**: 30 segundos

#### **Escenario 4: Carga Cuádruple (4x)**
- **Usuarios concurrentes**: 40
- **Duración**: 5 minutos
- **Ramp-up**: 30 segundos

### Resultados Simulados

| Escenario | Usuarios | TPS Promedio | Tiempo Respuesta (ms) | Error Rate | CPU Usage |
|-----------|----------|--------------|----------------------|------------|-----------|
| **1x** | 10 | 15.2 | 45 | 0.1% | 25% |
| **2x** | 20 | 28.7 | 52 | 0.3% | 45% |
| **3x** | 30 | 38.4 | 68 | 0.8% | 68% |
| **4x** | 40 | 42.1 | 89 | 1.2% | 85% |

### Endpoints Probados

1. **GET /movies** (Público)
2. **POST /auth/login** (Autenticación)
3. **GET /movies/:id** (Con token)
4. **POST /movies** (Admin)
5. **GET /users/profile/me** (Usuario)

### Análisis de Resultados

#### **Punto de Quiebre**
- **Usuarios concurrentes**: ~35
- **TPS máximo**: ~42
- **Tiempo de respuesta crítico**: >100ms
---

## Deployment

### 🌐 Render (Producción)

#### **Configuración Automática**
- ✅ Auto-deploy desde rama `master`
- ✅ Docker multi-stage build
- ✅ Variables de entorno automáticas
- ✅ Health checks configurados

#### **Servicios Desplegados**
- **Web Service**: `conexa-movies-api`
- **Database**: `conexa-movies-db` (PostgreSQL)
- **Cache**: `conexa-movies-cache` (Redis)

#### **URLs de Producción**
- **API**: `https://conexa-movies-api.onrender.com`
- **Swagger**: `https://conexa-movies-api.onrender.com/docs`
- **Health**: `https://conexa-movies-api.onrender.com/health`

### Deploy en Render

1. **Fork o clonar el repositorio**
2. **Conectar con Render**:
   - Crear cuenta en [Render](https://render.com)
   - Conectar repositorio GitHub
3. **Configurar Blueprint**:
   - Render detectará automáticamente el `render.yaml`
   - Los servicios se crearán automáticamente
4. **Deploy automático**:
   - El deploy se ejecuta automáticamente
   - Los servicios estarán disponibles en unos minutos

### 🐳 Docker

#### **Build para Desarrollo**
```bash
docker build --target dev -t conexa-movies:dev .
```

#### **Build para Producción**
```bash
docker build --target production -t conexa-movies:prod .
```

#### **Ejecutar con Docker Compose**
```bash
# Desarrollo
docker-compose up -d

# Producción
docker-compose -f docker-compose.prod.yml up -d
```

---

## Análisis de Costos

### Infraestructura Render (Actual)

#### **Plan Free Tier**
- **Web Service**: Free tier (750 horas/mes)
- **PostgreSQL**: Free tier (1GB storage)
- **Redis**: Free tier (25MB memory)
- **Costo mensual**: **$0**

#### **Limitaciones del Free Tier**
- **Sleep mode**: Servicios se duermen después de 15 min de inactividad
- **Cold start**: ~30 segundos para despertar
- **Storage limit**: 1GB para base de datos
- **Memory limit**: 512MB para aplicación

### Escalabilidad y Costos

#### **Escenario Actual (Free Tier)**
- **Usuarios concurrentes**: ~50
- **Requests/mes**: ~100K
- **Costo mensual**: **$0**
- **Ideal para**: MVP, demos, desarrollo

#### **Escenario Escalado (Starter Tier)**
- **Usuarios concurrentes**: ~500
- **Requests/mes**: ~1M
- **Costo mensual**: **$21/mes** ($7 por servicio)
- **Ideal para**: Aplicaciones en crecimiento

#### **Escenario Empresarial (Professional)**
- **Usuarios concurrentes**: ~5000
- **Requests/mes**: ~10M
- **Costo mensual**: **$75/mes** ($25 por servicio)
- **Ideal para**: Aplicaciones empresariales

### Alternativas de Infraestructura

#### **AWS**
| Servicio | Free Tier | Escalado | Ventajas | Desventajas |
|----------|-----------|----------|----------|-------------|
| **EC2** | 750h/mes | $5-50/mes | Control total | Configuración compleja |
| **RDS** | 20GB/mes | $15-100/mes | Managed DB | Costo alto |
| **ElastiCache** | - | $20-80/mes | Redis managed | Costo adicional |

#### **Google Cloud**
| Servicio | Free Tier | Escalado | Ventajas | Desventajas |
|----------|-----------|----------|----------|-------------|
| **Compute Engine** | $300 crédito | $5-50/mes | Generoso free tier | Curva aprendizaje |
| **Cloud SQL** | - | $15-100/mes | PostgreSQL managed | Costo alto |
| **Memorystore** | - | $20-80/mes | Redis managed | Costo adicional |

#### **DigitalOcean**
| Servicio | Free Tier | Escalado | Ventajas | Desventajas |
|----------|-----------|----------|----------|-------------|
| **Droplets** | - | $5-50/mes | Simple, predecible | Sin free tier |
| **Managed DB** | - | $15-100/mes | PostgreSQL managed | Costo alto |

### Recomendaciones de Escalabilidad

#### **Fase 1: Crecimiento Inicial (0-1000 usuarios)**
- ✅ **Render Free Tier** - Suficiente para MVP
- ✅ **Optimizaciones**: Cache Redis, índices DB
- ✅ **Monitoreo**: Logs básicos

#### **Fase 2: Crecimiento Moderado (1000-10000 usuarios)**
- **Upgrade a Starter Tier** - $21/mes total
- **CDN**: Cloudflare (gratuito)
- **Monitoreo**: Sentry, LogRocket

#### **Fase 3: Escala Empresarial (10000+ usuarios)**
- **Professional Tier** - $75/mes total
- **Load Balancer**: Múltiples instancias
- **Database**: Read replicas
- **Cache**: Redis Cluster

---

## Tecnologías y Justificación

### Stack Tecnológico Elegido

#### **Backend Framework: NestJS**
**✅ Ventajas:**
- Arquitectura modular y escalable
- Decoradores TypeScript nativos
- Inyección de dependencias integrada
- Excelente soporte para testing
- Documentación automática con Swagger
- Ecosistema maduro y bien mantenido

#### **Base de Datos: PostgreSQL**
**✅ Ventajas:**
- ACID compliance completo
- Excelente rendimiento para consultas complejas
- Soporte nativo para JSON
- Escalabilidad horizontal y vertical
- Comunidad activa y documentación extensa

#### **Cache: Redis**
**✅ Ventajas:**
- Rendimiento excepcional (sub-milisegundo)
- Estructuras de datos avanzadas
- Persistencia opcional
- Escalabilidad horizontal
- Soporte para pub/sub

#### **Autenticación: JWT**
**✅ Ventajas:**
- Stateless y escalable
- Estándar de la industria
- Información contenida en el token
- Fácil implementación

#### **Cloud Provider: Render**
**✅ Ventajas:**
- Deploy automático desde Git
- Free tier generoso
- Docker support nativo
- PostgreSQL y Redis managed
- SSL automático

---

## Contacto y Recursos

### Enlaces Útiles

- **Documentación Swagger**: `/docs` (API interactiva)
- **Health Check**: `/health` (Estado del servicio)
---
