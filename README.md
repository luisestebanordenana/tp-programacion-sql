# Cultura Gamer — versión SQL

TP universitario — sitio e-commerce de muestra inspirado en **elit.com.ar**.
**No es un sitio comercial real**: se construyó como ejercicio educativo para la materia *Programación Avanzada*.

Esta es la **versión con base de datos MySQL persistente** (la primera versión usaba H2 en memoria).

---

## Stack

| Capa     | Tecnología                                |
|----------|--------------------------------------------|
| Frontend | React 18 + Vite + React Router + Axios     |
| Backend  | Java 17 + Spring Boot 3 + Spring Security  |
| DB       | **MySQL 8 / MariaDB 10** (persistente)     |
| Auth     | JWT (JSON Web Tokens) + BCrypt             |
| Build    | Maven (back) / npm (front)                 |

---

## Requisitos previos

- **Java 17+** (`java -version`)
- **Maven 3.8+** (`mvn -v`)
- **Node 18+** y **npm** (`node -v`, `npm -v`)
- **MySQL 8+** o **MariaDB 10+** corriendo en `localhost:3306`
  - Alternativa rápida con Docker: `docker run --name cg-mysql -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8`

> Para el setup paso-a-paso de MySQL (crear usuario y base) y para agregar tus propios productos/fotos, mirá [`INSTRUCCIONES.md`](./INSTRUCCIONES.md).

---

## Cómo levantar el proyecto

### 1. Preparar la base de datos (una sola vez)

Conectate a MySQL como root y creá un usuario para la app:

```sql
CREATE USER 'culturagamer'@'localhost' IDENTIFIED BY 'culturagamer';
GRANT ALL PRIVILEGES ON culturagamer.* TO 'culturagamer'@'localhost';
FLUSH PRIVILEGES;
```

La base `culturagamer` la crea la app sola en el primer arranque (gracias al parámetro `createDatabaseIfNotExist=true` en la URL JDBC).

Si querés usar otro usuario/password/host, editá `backend/src/main/resources/application.properties`.

### 2. Backend (puerto 8080)

```bash
cd backend
mvn spring-boot:run
```

Al primer arranque:
- Hibernate crea las tablas a partir de las entidades JPA.
- `data.sql` carga el catálogo de muestra (~29 productos con fotos oficiales).
- Levanta la API REST en `http://localhost:8080/api`.

> Re-arranques posteriores: `ddl-auto=update` mantiene los datos existentes. Si querés reiniciar todo desde cero, ejecutá `DROP DATABASE culturagamer;` en MySQL y arrancá de nuevo.

### 3. Frontend (puerto 5173)

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abrí `http://localhost:5173`.

---

## Endpoints REST principales

| Método | Endpoint                       | Auth | Descripción                           |
|--------|--------------------------------|------|----------------------------------------|
| POST   | `/api/auth/register`           | No   | Crea un usuario nuevo                  |
| POST   | `/api/auth/login`              | No   | Login → devuelve token JWT             |
| GET    | `/api/productos`               | No   | Lista productos (acepta filtros)       |
| GET    | `/api/productos/{id}`          | No   | Detalle de un producto                 |
| GET    | `/api/categorias`              | No   | Lista todas las categorías             |
| POST   | `/api/ordenes/checkout`        | Sí   | Crea una orden a partir del carrito    |
| GET    | `/api/ordenes/mis-ordenes`     | Sí   | Lista las órdenes del usuario logueado |

Filtros disponibles en `/api/productos`:
`?texto=ryzen&categoriaId=1&precioMin=100000&precioMax=500000`

Los endpoints autenticados requieren el header:
`Authorization: Bearer <token>`

---

## Diferencias con la versión H2

| Aspecto              | Versión H2 (original)            | Versión SQL (esta)                       |
|----------------------|-----------------------------------|-------------------------------------------|
| Motor                | H2 en memoria                     | MySQL / MariaDB persistente               |
| Persistencia         | Se borra al reiniciar la app      | Sobrevive a reinicios                     |
| Setup                | Cero — viene en el JAR            | Requiere MySQL corriendo + usuario        |
| Consola de DB        | Web (`/api/h2-console`)           | Cliente MySQL (`mysql`, Workbench…)       |
| `ddl-auto`           | `create-drop`                     | `update` (no borra datos)                 |
| Imágenes             | Placeholders genéricos            | URLs reales de `images.elit.com.ar`       |
| Estética del front   | Tema oscuro neón                  | E-commerce limpio (blanco + azul)         |

---

## Estructura

```
cultura-gamer-sql/
├── backend/
│   ├── pom.xml                              # con mysql-connector-j en vez de h2
│   └── src/main/
│       ├── java/com/culturagamer/...        # (idéntico a la versión H2)
│       └── resources/
│           ├── application.properties       # URL JDBC de MySQL + ddl-auto=update
│           └── data.sql                     # INSERT IGNORE para no duplicar al reiniciar
│
├── frontend/
│   ├── index.html                           # carga Inter desde Google Fonts
│   └── src/
│       ├── components/ProductoCard.jsx      # con fallback de imagen onError
│       ├── pages/...
│       └── styles/global.css                # rediseño e-commerce limpio
│
├── README.md                                # este archivo
└── INSTRUCCIONES.md                         # guía MySQL + cómo agregar productos/fotos
```

---

## Aviso legal

Las URLs de imagen apuntan a `images.elit.com.ar` (sitio del que se inspiró el catálogo). Este sitio **no realiza ventas reales** y no tiene relación con elit.com.ar. Las marcas y productos pertenecen a sus respectivos dueños y se usan únicamente con fines educativos.
