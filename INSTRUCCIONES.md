# Instrucciones — Cultura Gamer SQL

Guía operativa para:
1. [Instalar y configurar MySQL](#1-instalar-y-configurar-mysql)
2. [Agregar productos y fotos al catálogo](#2-agregar-productos-y-fotos-al-catalogo)
3. [Reemplazar URLs de imagen que dejaron de funcionar](#3-reemplazar-urls-de-imagen-que-dejaron-de-funcionar)
4. [Reiniciar la base de datos desde cero](#4-reiniciar-la-base-de-datos-desde-cero)
5. [Troubleshooting frecuente](#5-troubleshooting-frecuente)

---

## 1. Instalar y configurar MySQL

### Opción A — MySQL nativo en Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install -y mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

Entrar como root:

```bash
sudo mysql -u root
```

### Opción B — MySQL con Docker (más simple para TP)

```bash
docker run --name cg-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -p 3306:3306 \
  -d mysql:8
```

Entrar:

```bash
docker exec -it cg-mysql mysql -u root -proot
```

### Crear el usuario que usa la app

Una vez dentro del cliente MySQL, ejecutá:

```sql
CREATE USER 'culturagamer'@'localhost' IDENTIFIED BY 'culturagamer';
GRANT ALL PRIVILEGES ON culturagamer.* TO 'culturagamer'@'localhost';
FLUSH PRIVILEGES;
```

> Si usás Docker, reemplazá `'localhost'` por `'%'` para permitir conexiones desde fuera del contenedor:
> ```sql
> CREATE USER 'culturagamer'@'%' IDENTIFIED BY 'culturagamer';
> GRANT ALL PRIVILEGES ON culturagamer.* TO 'culturagamer'@'%';
> FLUSH PRIVILEGES;
> ```

La base `culturagamer` se crea sola al arrancar el backend gracias a `createDatabaseIfNotExist=true` en la URL JDBC.

### Si querés cambiar el usuario / password / host

Editá `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://TU_HOST:3306/culturagamer?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=TU_USUARIO
spring.datasource.password=TU_PASSWORD
```

---

## 2. Agregar productos y fotos al catálogo

Hay **tres formas**, de la más sencilla a la más permanente.

### Forma A — Directo en la base (rápido, no sobrevive a `DROP DATABASE`)

Cualquier cliente MySQL sirve. Ejemplo con la CLI:

```bash
mysql -u culturagamer -pculturagamer culturagamer
```

Ejecutá un `INSERT`:

```sql
INSERT INTO productos
  (nombre, descripcion, precio, stock, imagen_url, marca, categoria_id)
VALUES
  ('Mi producto nuevo',
   'Una descripción copada',
   199999.00,
   10,
   'https://images.elit.com.ar/p/12345/i/abcde_m.webp',
   'MarcaX',
   8);
```

Notas:
- `categoria_id` debe existir (ver tabla `categorias`).
- No hace falta poner `id`: la columna es `AUTO_INCREMENT`.
- El producto aparece inmediatamente en `http://localhost:5173/catalogo`.

Para listar las categorías disponibles:

```sql
SELECT id, nombre FROM categorias;
```

### Forma B — Editar `data.sql` (sobrevive a reinicios y limpiezas)

Esta es la forma recomendada para que tu catálogo quede versionado en Git.

1. Abrí `backend/src/main/resources/data.sql`
2. Agregá una línea siguiendo el formato existente:

```sql
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (30, 'Mi producto nuevo', 'Descripción copada', 199999.00, 10,
  'https://URL_DE_LA_FOTO',
  'MarcaX', 8);
```

3. **Importante**: `INSERT IGNORE` solo inserta si el `id` no existe. Por eso es importante usar IDs únicos (la última fila del archivo usa `29`, así que el próximo es `30`, `31`, etc.).
4. Si querés que se cargue ahora mismo en una base que ya tiene datos, hacé `DROP DATABASE culturagamer;` y rearrancá el backend (ver [sección 4](#4-reiniciar-la-base-de-datos-desde-cero)).

### Forma C — Agregar categorías nuevas

Editá `data.sql` y agregá una fila al bloque de `INSERT IGNORE INTO categorias`:

```sql
INSERT IGNORE INTO categorias (id, nombre, descripcion) VALUES
 (10, 'Coolers', 'Sistemas de refrigeración por aire y líquido');
```

---

### Cómo conseguir una URL de imagen oficial

#### Opción 1: Scrapearla de elit.com.ar (mismo patrón que el catálogo)

1. Buscá el producto en `https://www.elit.com.ar/`
2. Abrí la página del producto (la URL se ve así: `https://www.elit.com.ar/producto/12345-nombre-del-producto`)
3. Click derecho sobre la foto del producto → "Copiar dirección de imagen"
4. Vas a obtener una URL como: `https://images.elit.com.ar/p/12345/i/abcde_m.webp`

Esa URL es la que va en `imagen_url`. Las URLs de `images.elit.com.ar` son hotlink-friendly y suelen ser estables.

#### Opción 2: Sitio oficial del fabricante

Buscás la foto del producto en `logitech.com`, `corsair.com`, `amd.com`, etc. y copiás la dirección de la imagen. Puede romperse si el fabricante reorganiza su CDN.

#### Opción 3: Wikimedia Commons (URLs muy estables)

Para componentes populares, buscá en `https://commons.wikimedia.org/`. Las URLs `upload.wikimedia.org/...` son extremadamente estables.

#### Opción 4: Hostear las imágenes localmente

Si no querés depender de URLs externas:

1. Creá la carpeta `backend/src/main/resources/static/img/productos/`
2. Guardá tus imágenes ahí (ej. `g502.jpg`)
3. En la DB, usá la URL: `http://localhost:8080/api/img/productos/g502.jpg`

> Spring Boot sirve automáticamente cualquier archivo en `resources/static/` desde la raíz del context-path.

---

## 3. Reemplazar URLs de imagen que dejaron de funcionar

Si una URL deja de andar (el frontend muestra el placeholder gris "Sin imagen"):

### Vía SQL directo

```sql
UPDATE productos
SET imagen_url = 'https://NUEVA_URL.webp'
WHERE id = 5;
```

### Vía data.sql (para que sea permanente)

Editá la línea correspondiente en `backend/src/main/resources/data.sql` y reemplazá la URL. Como `INSERT IGNORE` no actualiza filas existentes, vas a tener que hacer el `UPDATE` también en la DB activa (o reiniciarla — ver siguiente sección).

### Para forzar la recarga del navegador

El navegador puede cachear la imagen rota. Hacé Ctrl+Shift+R (hard refresh) o agregá `?v=2` al final de la URL en la DB.

---

## 4. Reiniciar la base de datos desde cero

Cuando querés volver al estado inicial (limpio + datos de `data.sql`):

```bash
mysql -u root -p -e "DROP DATABASE culturagamer;"
```

Luego rearrancá el backend:

```bash
cd backend
mvn spring-boot:run
```

La app va a:
1. Crear la base `culturagamer` (gracias a `createDatabaseIfNotExist=true`).
2. Hibernate recrea las tablas (`ddl-auto=update`).
3. `data.sql` se ejecuta y carga el catálogo.

---

## 5. Troubleshooting frecuente

### `Access denied for user 'culturagamer'@'localhost'`

No creaste el usuario o la password en `application.properties` no coincide. Re-ejecutá los `CREATE USER` / `GRANT` de la sección 1.

### `Public Key Retrieval is not allowed`

Pasa con MySQL 8 y autenticación `caching_sha2_password`. La URL JDBC ya tiene `allowPublicKeyRetrieval=true`, así que no debería pasarte. Si pasa, verificá que esa flag esté en `application.properties`.

### `Communications link failure`

MySQL no está corriendo o no está escuchando en `localhost:3306`. Verificá con:

```bash
sudo systemctl status mysql      # MySQL nativo
docker ps                        # contenedor Docker
```

### El frontend muestra "Sin imagen" para varios productos

- Las URLs de `images.elit.com.ar` pueden romperse si el producto fue eliminado.
- Solución: reemplazar la URL (ver [sección 3](#3-reemplazar-urls-de-imagen-que-dejaron-de-funcionar)).
- O agregar instructivamente nuevas imágenes locales (opción 4 de la sección 2).

### La consola dice `Table 'culturagamer.productos' doesn't exist`

`ddl-auto=update` no ejecutó la creación de tablas. Causas comunes:
- El usuario MySQL no tiene permiso de `CREATE TABLE`. Hacé `GRANT ALL PRIVILEGES`.
- Hay un error de conexión que aborta el arranque antes de llegar a la creación. Revisá los logs del backend.

### Querés ver qué quedó en la DB

```bash
mysql -u culturagamer -pculturagamer culturagamer

mysql> SHOW TABLES;
mysql> SELECT id, nombre, precio, stock FROM productos;
mysql> SELECT * FROM categorias;
mysql> SELECT * FROM usuarios;          -- usuarios registrados
mysql> SELECT * FROM ordenes;           -- órdenes realizadas
mysql> SELECT * FROM orden_items;       -- detalle de cada orden
```

---

## Apéndice — Mapeo del catálogo a productos reales

El `data.sql` carga 29 productos. La mayoría (26) tienen fotos reales scrapeadas de `images.elit.com.ar`. Tres usan placeholders y vas a querer reemplazarlos primero:

| ID | Producto                       | Estado de la foto                           |
|----|--------------------------------|---------------------------------------------|
| 7  | AMD Radeon RX 7600 8GB         | **Placeholder** — reemplazar                |
| 11 | G.Skill Trident Z5 RGB 32GB    | **Placeholder** — reemplazar                |
| 28 | LG UltraGear 24" 144Hz         | **Placeholder** — reemplazar                |
| 29 | AOC CQ32G2S 32" Curved         | **Placeholder** — reemplazar                |

Ejemplo para reemplazar el RX 7600:

```sql
UPDATE productos
SET imagen_url = 'https://URL_QUE_HAYAS_SACADO_DE_ELIT.webp'
WHERE id = 7;
```
