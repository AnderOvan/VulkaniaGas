# Vulkania Gas Online

**Asignatura:** DSY1104 Desarrollo Fullstack II · **Evaluación:** EFT · **Caso:** Forma C — Distribuidora Gas El Volcán

Aplicación web de la distribuidora de gas licuado: una SPA en React (carpeta raíz, `src/`) que consume una API REST en
Spring Boot (carpeta `BackendEV3/`). Los datos de negocio (usuarios y productos) viven en MySQL; `localStorage` solo
guarda la sesión (token JWT).

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Frontend | React 19 · Vite · React Router 7 · Vitest + React Testing Library · oxlint |
| Backend | Spring Boot 4 · Spring Security + JWT · JPA/Hibernate · Swagger (springdoc) · JDK 25 |
| Base de datos | MySQL (XAMPP, puerto 3307) |

## Requisitos
- Node.js 20 o superior
- JDK 25 (el `pom.xml` define `java.version` 25); Maven viene incluido con el wrapper `mvnw`
- MySQL en `localhost:3307` (XAMPP). La base `vulkania_gas_db` se crea sola

## Ejecución

### Orden para levantar todo el sistema
1. **MySQL** (XAMPP, puerto 3307).
2. **Backend** (puerto 8080):
   ```bash
   cd BackendEV3/vulkanIA/vulkanIA
   ./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
   ```
   - API: http://localhost:8080/api
   - Swagger: http://localhost:8080/swagger-ui.html (botón **Authorize**: pega el token del login, sin la palabra Bearer)
3. **Frontend** (puerto 5173), desde la raíz del repositorio:
   ```bash
   npm install
   npm run dev                   # http://localhost:5173
   ```
   La URL de la API se define en `.env` (`VITE_API_URL=http://localhost:8080/api`).

### Configuración del backend
- Revisa `BackendEV3/vulkanIA/vulkanIA/src/main/resources/application.properties` (hay un ejemplo en `application.properties.example`).
- Recomendado: definir la clave JWT con la variable de entorno `JWT_SECRET` (mínimo 32 caracteres). Si no se define, se usa un valor de desarrollo.
  - Windows PowerShell: `$env:JWT_SECRET="una-clave-propia-de-al-menos-32-caracteres"`

### Cuentas de demostración
- **Administrador:** `admin@vulkania.cl` / `admin123` (lo crea el backend al iniciar si la base está vacía, junto con cuatro productos de ejemplo).
- **Cliente:** se crea desde «Registrarse» (RUT sin puntos ni guion, por ejemplo `123456785`).

## Funcionalidad

| Ruta | Acceso | Descripción |
|---|---|---|
| `/`, `/nosotros`, `/blog`, `/contacto` | Público | Páginas informativas |
| `/productos` | Público | Catálogo desde la base de datos |
| `/registro`, `/login` | Público | Alta de clientes e inicio de sesión (JWT) |
| `/admin` | ADMIN | Resumen: total, stock crítico, valor del inventario |
| `/admin/productos` | ADMIN | CRUD de productos |
| `/admin/usuarios` | ADMIN | CRUD de usuarios, rol y estado |

Sin sesión, `/admin` redirige al login; con un cliente muestra «Acceso denegado». Si el backend está detenido,
la aplicación informa el error y no muestra datos simulados.

## API REST

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/usuarios/login`, `/api/usuarios/registro` | Público |
| GET | `/api/productos`, `/api/productos/{id}` | Público |
| POST / PUT / DELETE | `/api/productos[/{id}]` | ADMIN |
| GET / POST | `/api/usuarios` | ADMIN |
| GET / PUT / DELETE | `/api/usuarios/{id}` | ADMIN |
| PATCH | `/api/usuarios/{id}/estado` | ADMIN |

Sin token: 401. Con rol insuficiente: 403. Errores de negocio: `{"mensaje": "..."}` con 400 (dato inválido), 404 o 409 (regla de negocio).

## Estructura

```
.
├── src/                          Frontend (React)
│   ├── services/api.js           cliente HTTP: agrega el token, trata 401/403
│   ├── context/AuthContext.jsx   sesión (persiste al recargar, vence con el token)
│   ├── components/RutaAdmin.jsx  protección de rutas por rol
│   ├── components/layout/        Header, Navbar, Footer, Layout, AdminLayout
│   ├── pages/                    páginas públicas y pages/admin
│   └── tests/                    pruebas (Vitest)
└── BackendEV3/
    ├── GuiaInicio.md             guía de inicio del backend
    └── vulkanIA/
        ├── scripts/              scripts SQL
        └── vulkanIA/             proyecto Spring Boot (config, controller, service, repository, model, dto)
```

## Pruebas

```bash
npm test                 # frontend (Vitest)
npm run test:coverage    # frontend con cobertura
npm run lint             # oxlint

cd BackendEV3/vulkanIA/vulkanIA
./mvnw test              # backend: JWT, reglas de usuarios (RUT, correo repetido, cuenta inactiva, último administrador) y validaciones de productos
```

## Scripts SQL (`BackendEV3/vulkanIA/scripts/`)
- `01_schema.sql`: esquema de referencia (no es obligatorio; Hibernate crea las tablas).
- `02_ajuste_categorias.sql`: solo si tu base tiene productos con la categoría antigua «Cilindros».
- `03_consultas_protocolo.sql`: consultas para verificar el protocolo de integración.

## Nota
Las dependencias de Eureka y Gateway del `pom.xml` no se utilizan en esta evaluación.
