# Vulkania Gas — Backend (Spring Boot)

**Asignatura:** DSY1104 Desarrollo Fullstack II · **EFT** · **Caso:** Forma C — Distribuidora Gas El Volcán

API REST con autenticación JWT, roles (CLIENTE / ADMIN) y persistencia en MySQL.

## Requisitos
- JDK 25 (el `pom.xml` define `java.version` 25) y Maven (se incluye el wrapper `mvnw`)
- MySQL en `localhost:3307` (XAMPP). La base `vulkania_gas_db` se crea sola.

## Configuración
1. Revisa `src/main/resources/application.properties` (hay un ejemplo en `application.properties.example`).
2. Opcional pero recomendado: define la clave JWT.
   - Windows PowerShell: `$env:JWT_SECRET="una-clave-propia-de-al-menos-32-caracteres"`
   - Si no se define, se usa un valor de desarrollo.

## Ejecución
```bash
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```
- API: http://localhost:8080/api
- Swagger: http://localhost:8080/swagger-ui.html (botón **Authorize**: pega el token del login, sin la palabra Bearer)

Al iniciar, si la base está vacía, se crean un administrador de demostración (`admin@vulkania.cl` / `admin123`) y cuatro productos de ejemplo.

## Endpoints
| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/usuarios/login`, `/api/usuarios/registro` | Público |
| GET | `/api/productos`, `/api/productos/{id}` | Público |
| POST / PUT / DELETE | `/api/productos[/{id}]` | ADMIN |
| GET / POST | `/api/usuarios` | ADMIN |
| GET / PUT / DELETE | `/api/usuarios/{id}` | ADMIN |
| PATCH | `/api/usuarios/{id}/estado` | ADMIN |

Sin token: 401. Con rol insuficiente: 403. Errores de negocio: `{"mensaje": "..."}` con 400 (dato inválido), 404 o 409 (regla de negocio).

## Pruebas
```bash
./mvnw test
```
Incluye pruebas unitarias de JWT, reglas de usuarios (RUT, correo repetido, cuenta inactiva, último administrador) y validaciones de productos.

## Scripts SQL (carpeta `scripts/`)
- `01_schema.sql`: esquema de referencia (no es obligatorio; Hibernate crea las tablas).
- `02_ajuste_categorias.sql`: solo si tu base tiene productos con la categoría antigua «Cilindros».
- `03_consultas_protocolo.sql`: consultas para verificar el protocolo de integración.

## Nota
Las dependencias de Eureka y Gateway del `pom.xml` no se utilizan en esta evaluación.
