# Explicación detallada — Cultura Gamer

Este documento recorre **archivo por archivo** todo el proyecto, explicando qué hace, por qué está, y cómo se conecta con el resto. Está pensado para que puedas defender el TP con confianza.

---

## Tabla de contenidos

### Conceptos generales
- [1. Flujo end-to-end (visión general)](#1-flujo-end-to-end-visión-general)
- [2. Arquitectura por capas en el backend](#2-arquitectura-por-capas-en-el-backend)

### Backend
- [3. `pom.xml` — dependencias Maven](#3-pomxml--dependencias-maven)
- [4. `application.properties` — configuración](#4-applicationproperties--configuración)
- [5. `CulturaGamerApplication.java` — punto de entrada](#5-culturagameraplicationjava--punto-de-entrada)
- [6. Entidades JPA (`model/`)](#6-entidades-jpa-model)
  - [6.1 `Categoria.java`](#61-categoriajava)
  - [6.2 `Producto.java`](#62-productojava)
  - [6.3 `Usuario.java`](#63-usuariojava)
  - [6.4 `Orden.java`](#64-ordenjava)
  - [6.5 `OrdenItem.java`](#65-ordenitemjava)
- [7. Repositorios (`repository/`)](#7-repositorios-repository)
  - [7.1 `CategoriaRepository.java`](#71-categoriarepositoryjava)
  - [7.2 `ProductoRepository.java`](#72-productorepositoryjava)
  - [7.3 `UsuarioRepository.java`](#73-usuariorepositoryjava)
  - [7.4 `OrdenRepository.java`](#74-ordenrepositoryjava)
- [8. DTOs (`dto/`)](#8-dtos-dto)
  - [8.1 `LoginRequest.java`](#81-loginrequestjava)
  - [8.2 `RegisterRequest.java`](#82-registerrequestjava)
  - [8.3 `AuthResponse.java`](#83-authresponsejava)
  - [8.4 `ItemCarritoDto.java`](#84-itemcarritodtojava)
  - [8.5 `CheckoutRequest.java`](#85-checkoutrequestjava)
- [9. Servicios (`service/`)](#9-servicios-service)
  - [9.1 `ProductoService.java`](#91-productoservicejava)
  - [9.2 `CategoriaService.java`](#92-categoriaservicejava)
  - [9.3 `AuthService.java`](#93-authservicejava)
  - [9.4 `OrdenService.java`](#94-ordenservicejava)
- [10. Seguridad (`security/` + `config/`)](#10-seguridad-security--config)
  - [10.1 `JwtUtils.java`](#101-jwtutilsjava)
  - [10.2 `CustomUserDetailsService.java`](#102-customuserdetailsservicejava)
  - [10.3 `JwtAuthenticationFilter.java`](#103-jwtauthenticationfilterjava)
  - [10.4 `SecurityConfig.java`](#104-securityconfigjava)
- [11. Controllers (`controller/`)](#11-controllers-controller)
  - [11.1 `AuthController.java`](#111-authcontrollerjava)
  - [11.2 `ProductoController.java`](#112-productocontrollerjava)
  - [11.3 `CategoriaController.java`](#113-categoriacontrollerjava)
  - [11.4 `OrdenController.java`](#114-ordencontrollerjava)
- [12. Manejo de errores (`GlobalExceptionHandler.java`)](#12-manejo-de-errores-globalexceptionhandlerjava)
- [13. `data.sql` — catálogo inicial](#13-datasql--catálogo-inicial)

### Frontend
- [14. `package.json` y dependencias](#14-packagejson-y-dependencias)
- [15. `vite.config.js` y el proxy](#15-viteconfigjs-y-el-proxy)
- [16. `index.html`](#16-indexhtml)
- [17. `main.jsx` — bootstrapping de React](#17-mainjsx--bootstrapping-de-react)
- [18. `App.jsx` — rutas](#18-appjsx--rutas)
- [19. `services/api.js` — cliente HTTP](#19-servicesapijs--cliente-http)
- [20. Contextos](#20-contextos)
  - [20.1 `AuthContext.jsx`](#201-authcontextjsx)
  - [20.2 `CartContext.jsx`](#202-cartcontextjsx)
- [21. `utils/formato.js`](#21-utilsformatojs)
- [22. Componentes reusables](#22-componentes-reusables)
  - [22.1 `Navbar.jsx`](#221-navbarjsx)
  - [22.2 `ProductoCard.jsx`](#222-productocardjsx)
- [23. Páginas](#23-páginas)
  - [23.1 `Home.jsx`](#231-homejsx)
  - [23.2 `Catalogo.jsx`](#232-catalogojsx)
  - [23.3 `ProductoDetalle.jsx`](#233-productodetallejsx)
  - [23.4 `Carrito.jsx`](#234-carritojsx)
  - [23.5 `Login.jsx`](#235-loginjsx)
  - [23.6 `Register.jsx`](#236-registerjsx)
  - [23.7 `Checkout.jsx`](#237-checkoutjsx)
  - [23.8 `MisOrdenes.jsx`](#238-misordenesjsx)
- [24. `styles/global.css`](#24-stylesglobalcss)

### Apéndices
- [25. Glosario de anotaciones de Spring](#25-glosario-de-anotaciones-de-spring)
- [26. Glosario de hooks de React](#26-glosario-de-hooks-de-react)
- [27. Preguntas frecuentes para la defensa](#27-preguntas-frecuentes-para-la-defensa)

---

## 1. Flujo end-to-end (visión general)

Para entender cualquier proyecto cliente-servidor, conviene seguir el **camino de un dato**. Veamos el flujo más completo: **un usuario hace una compra**.

```
[Usuario en el navegador]
        │
        │  1. Hace click en "Agregar al carrito"
        ▼
[React: ProductoCard.jsx]
        │  llama a useCart().agregar(producto)
        ▼
[React: CartContext.jsx]
        │  actualiza el estado del carrito y lo guarda en localStorage
        ▼
[Usuario hace click en "Finalizar compra"]
        │
        ▼
[React: Checkout.jsx]
        │  hace POST /api/ordenes/checkout
        │  con el carrito en el body, y el header Authorization: Bearer <jwt>
        ▼
[Vite dev server] → proxy hacia http://localhost:8080
        │
        ▼
[Spring Boot: JwtAuthenticationFilter]
        │  intercepta la request, valida el token JWT
        │  carga el usuario en el SecurityContext
        ▼
[Spring Boot: OrdenController.checkout()]
        │  recibe los datos del carrito y el usuario autenticado
        ▼
[Spring Boot: OrdenService.checkout()]  ← @Transactional
        │  1. Busca al usuario en la DB
        │  2. Por cada item, valida stock y lo descuenta
        │  3. Crea la Orden + OrdenItems
        │  4. Guarda todo en la DB
        ▼
[H2 in-memory DB]
        │  INSERT INTO ordenes ...
        │  INSERT INTO orden_items ...
        │
        ▼
[Spring Boot devuelve JSON con la orden creada]
        ▼
[React: Checkout.jsx muestra pantalla de éxito]
```

Esa cadena de archivos es el **camino crítico** del proyecto. El resto (catálogo, registro, login) son variantes más simples del mismo patrón.

---

## 2. Arquitectura por capas en el backend

El backend sigue una arquitectura clásica de **4 capas**:

```
┌─────────────────────────────────────────────────────┐
│ Controller   ← recibe HTTP, valida, devuelve JSON   │  (capa de presentación)
├─────────────────────────────────────────────────────┤
│ Service      ← lógica de negocio                    │  (capa de negocio)
├─────────────────────────────────────────────────────┤
│ Repository   ← acceso a la DB (queries)             │  (capa de persistencia)
├─────────────────────────────────────────────────────┤
│ Model/Entity ← clases que representan tablas        │  (capa de datos)
└─────────────────────────────────────────────────────┘
```

**¿Por qué separar?** Para que cada clase haga una sola cosa (principio de responsabilidad única). Si mañana querés cambiar de H2 a MySQL, solo tocás la capa de persistencia. Si cambiás cómo calculás un total, solo tocás el service.

**DTO** (Data Transfer Object): clase que viaja entre cliente y servidor por la red. **No** son entidades JPA, son objetos puros para el JSON. Esto evita exponer detalles internos (ej. el hash de la contraseña) y permite que la API y la DB evolucionen por separado.

---

## 3. `pom.xml` — dependencias Maven

Ubicación: `backend/pom.xml`

Maven es el gestor de dependencias y build de Java. El `pom.xml` declara:

- **Padre**: `spring-boot-starter-parent` 3.2.5 — nos da versiones compatibles de todas las dependencias de Spring.
- **Java 17**: requerido por Spring Boot 3.
- **Dependencias clave**:

| Dependencia                          | Qué aporta                                                     |
|--------------------------------------|----------------------------------------------------------------|
| `spring-boot-starter-web`            | Tomcat embebido + Spring MVC para controllers REST             |
| `spring-boot-starter-data-jpa`       | Hibernate + Spring Data JPA para persistencia                  |
| `spring-boot-starter-validation`     | Anotaciones como `@NotBlank`, `@Email` en DTOs                 |
| `spring-boot-starter-security`       | Filtros, autenticación, BCrypt                                 |
| `h2database`                         | Base de datos en memoria                                       |
| `jjwt-api/impl/jackson`              | Generar y validar JWTs (3 artefactos porque la lib se divide así) |
| `lombok`                             | Genera getters/setters/constructores automáticamente con `@Data` |
| `spring-boot-starter-test`           | JUnit + utilidades de testing                                  |

**Plugin importante**: `spring-boot-maven-plugin` permite hacer `mvn spring-boot:run` y arrancar la app sin instalar Tomcat ni nada externo.

---

## 4. `application.properties` — configuración

Ubicación: `backend/src/main/resources/application.properties`

```properties
server.port=8080
server.servlet.context-path=/api
```
- El servidor corre en `localhost:8080`.
- Todos los endpoints arrancan con `/api`. Ej.: `/api/productos`, `/api/auth/login`.

```properties
spring.datasource.url=jdbc:h2:mem:culturagamer;DB_CLOSE_DELAY=-1
```
- `mem:culturagamer` → DB en memoria con ese nombre.
- `DB_CLOSE_DELAY=-1` → mantiene la DB viva mientras la JVM corra (sin esto, se cierra al perder la última conexión).

```properties
spring.jpa.hibernate.ddl-auto=create-drop
```
Opciones:
- `none` — no toca nada.
- `validate` — valida que las tablas coincidan con las entidades.
- `update` — agrega columnas faltantes (no borra nada).
- `create` — borra y recrea tablas al arrancar.
- `create-drop` — como `create`, pero también borra al apagar. Ideal para dev.

```properties
spring.jpa.defer-datasource-initialization=true
spring.sql.init.mode=always
```
Esto es importante: por defecto, Spring intenta correr `data.sql` **antes** de que Hibernate cree las tablas. Con estas dos líneas le decimos: "primero crea las tablas, después corre el script".

```properties
app.jwt.secret=...
app.jwt.expiration-ms=86400000
```
- `secret`: clave usada para firmar los tokens. En producción iría en una variable de entorno (`${JWT_SECRET}`).
- `expiration-ms`: 86.400.000 ms = 24 horas. Después de eso, el usuario tiene que hacer login de nuevo.

---

## 5. `CulturaGamerApplication.java` — punto de entrada

```java
@SpringBootApplication
public class CulturaGamerApplication {
    public static void main(String[] args) {
        SpringApplication.run(CulturaGamerApplication.class, args);
    }
}
```

`@SpringBootApplication` es 3 anotaciones combinadas:

1. **`@Configuration`** → esta clase puede definir beans.
2. **`@EnableAutoConfiguration`** → Spring detecta las dependencias del classpath y autoconfigura cosas. Por ejemplo, ve `spring-boot-starter-web` y configura Tomcat automáticamente.
3. **`@ComponentScan`** → busca clases anotadas con `@Component`, `@Service`, `@Repository`, `@Controller` en el paquete actual y subpaquetes, y las registra como beans.

Por eso esta clase está en `com.culturagamer` (la raíz): todo lo que pongas en subpaquetes va a ser detectado.

`SpringApplication.run()` arranca el contenedor de Spring, lanza Tomcat y deja la app escuchando requests.

---

## 6. Entidades JPA (`model/`)

Una **entidad JPA** es una clase Java que representa una tabla. Cada instancia es una fila.

### 6.1 `Categoria.java`

```java
@Entity
@Table(name = "categorias")
@Data @NoArgsConstructor @AllArgsConstructor
public class Categoria {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String nombre;

    @Column(length = 255)
    private String descripcion;
}
```

- `@Entity` → JPA la mapea a una tabla.
- `@Table(name = "categorias")` → fuerza el nombre de la tabla (sin esto sería `categoria`).
- `@Id` → marca la clave primaria.
- `@GeneratedValue(IDENTITY)` → la DB genera el ID (auto-increment).
- `@Column(nullable = false, unique = true, length = 80)` → equivale a `NOT NULL UNIQUE VARCHAR(80)`.
- `@Data` (de Lombok) → genera getters, setters, `toString()`, `equals()` y `hashCode()`.
- `@NoArgsConstructor` → constructor vacío (JPA lo necesita).
- `@AllArgsConstructor` → constructor con todos los campos (útil para tests).

### 6.2 `Producto.java`

Lo más importante:

```java
@Column(nullable = false, precision = 12, scale = 2)
private BigDecimal precio;
```

**¿Por qué `BigDecimal` y no `double`?** Porque `double` usa coma flotante binaria y produce errores:
```java
0.1 + 0.2 == 0.3  // false, da 0.30000000000000004
```
Con plata real eso es inaceptable. `BigDecimal` es decimal exacto.
- `precision = 12` → hasta 12 dígitos totales.
- `scale = 2` → 2 decimales (los centavos).

```java
@ManyToOne(fetch = FetchType.EAGER)
@JoinColumn(name = "categoria_id")
private Categoria categoria;
```

Esto define una **relación**: muchos productos pertenecen a una categoría.
- Crea una columna `categoria_id` en la tabla `productos` (FK).
- `FetchType.EAGER` → cuando cargás un producto, también traés la categoría en la misma query. Lo contrario (`LAZY`) la trae solo si la accedés. Usamos EAGER acá porque siempre queremos mostrar la categoría junto con el producto.

### 6.3 `Usuario.java`

```java
@Column(nullable = false)
private String password;
```

**Importantísimo**: este campo guarda el **hash BCrypt**, nunca la contraseña en texto plano. Si alguien roba la DB, no consigue las contraseñas.

```java
@Enumerated(EnumType.STRING)
@Column(nullable = false, length = 20)
private Rol rol = Rol.USER;

public enum Rol { USER, ADMIN }
```

- `@Enumerated(STRING)` → guarda el enum como texto (`"USER"`, `"ADMIN"`). La alternativa es `ORDINAL` (guarda el índice 0, 1, ...), que es peligrosa: si reordenás el enum, los datos viejos quedan desreferenciados.
- El valor por defecto es `USER`. Solo los `ADMIN` pueden hacer tareas administrativas (este TP no las implementa, pero está la base).

### 6.4 `Orden.java`

```java
@OneToMany(mappedBy = "orden", cascade = CascadeType.ALL, orphanRemoval = true)
private List<OrdenItem> items = new ArrayList<>();
```

Esto es la **relación inversa** del `@ManyToOne` que tiene `OrdenItem`:

- `mappedBy = "orden"` → "el dueño de la relación es el campo `orden` de la clase OrdenItem". Esto le dice a JPA que no cree una tabla intermedia: la FK ya está en `orden_items.orden_id`.
- `cascade = CascadeType.ALL` → cualquier operación en la orden (save, delete, ...) se propaga a sus items. Si guardás la orden, los items se guardan automáticamente.
- `orphanRemoval = true` → si quitás un item de la lista, JPA lo borra de la DB.

```java
@Enumerated(EnumType.STRING)
@Column(nullable = false, length = 30)
private EstadoOrden estado = EstadoOrden.CONFIRMADA;

public enum EstadoOrden { CONFIRMADA, ENVIADA, ENTREGADA, CANCELADA }
```

Estados posibles del pedido. Acá las órdenes se crean en `CONFIRMADA`. En un sistema real habría un proceso (manual o automático) para ir cambiando el estado.

### 6.5 `OrdenItem.java`

```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "orden_id", nullable = false)
@JsonIgnore
private Orden orden;
```

**`@JsonIgnore`** es crucial. Sin esto, cuando devolvés una orden como JSON pasaría esto:

```
Orden → tiene items → cada item tiene una orden → que tiene items → ...
```

Y Jackson (el serializador JSON) entra en **bucle infinito** y tira `StackOverflowError`. Con `@JsonIgnore` decimos: "no serialices la orden cuando estés serializando un item".

```java
@Column(nullable = false, precision = 12, scale = 2)
private BigDecimal precioUnitario;
```

**Pregunta clásica**: ¿Por qué guardamos `precioUnitario` si el producto ya tiene `precio`?

**Respuesta**: porque el precio del producto puede cambiar en el futuro. Si solo guardara el ID del producto, una orden de hace 6 meses mostraría el precio actual, no el precio que se pagó. Acá guardamos el **precio histórico**.

---

## 7. Repositorios (`repository/`)

Spring Data JPA es magia: con solo definir una interfaz que extiende `JpaRepository<Entidad, TipoDeID>`, ya tenés todos los métodos CRUD.

### 7.1 `CategoriaRepository.java`

```java
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    Optional<Categoria> findByNombreIgnoreCase(String nombre);
}
```

`findByNombreIgnoreCase` es un **derived query method**: Spring lee el nombre del método y genera la query automáticamente:

```sql
SELECT * FROM categorias WHERE LOWER(nombre) = LOWER(?)
```

Convenciones (todas las que entiende Spring): `findBy`, `existsBy`, `countBy`, `deleteBy`, `OrderBy`, `IgnoreCase`, `Between`, `LessThan`, `Like`, ...

### 7.2 `ProductoRepository.java`

Acá usamos algo más complejo: una **JPQL query** personalizada con `@Query`.

```java
@Query("""
    SELECT p FROM Producto p
    WHERE (:texto IS NULL OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :texto, '%'))
                          OR LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :texto, '%')))
      AND (:categoriaId IS NULL OR p.categoria.id = :categoriaId)
      AND (:precioMin IS NULL OR p.precio >= :precioMin)
      AND (:precioMax IS NULL OR p.precio <= :precioMax)
""")
List<Producto> buscar(...);
```

Cosas a notar:
- Es **JPQL**, no SQL puro. Las consultas son sobre la entidad `Producto`, no sobre la tabla `productos`. JPA traduce eso a SQL para la DB que tengas configurada.
- Los `:texto`, `:categoriaId`, etc., son **parámetros nombrados**, ligados con `@Param`.
- El truco `(:param IS NULL OR ...)` permite filtros **opcionales**: si pasás `null`, esa condición se ignora. Así un solo método sirve para todas las combinaciones de filtros.
- `LOWER(...) LIKE LOWER(CONCAT('%', :texto, '%'))` → búsqueda case-insensitive de texto parcial.

### 7.3 `UsuarioRepository.java`

```java
Optional<Usuario> findByUsername(String username);
boolean existsByUsername(String username);
```

- `Optional<T>` → forma idiomática de manejar "puede o no existir" sin null pointer.
- `existsByUsername` → genera `SELECT COUNT(*) > 0`. Más eficiente que `findBy` + `.isPresent()` porque no carga la entidad completa.

### 7.4 `OrdenRepository.java`

```java
List<Orden> findByUsuarioIdOrderByFechaDesc(Long usuarioId);
```

Spring entiende `findBy<campo>OrderBy<campo>Desc`. Genera:

```sql
SELECT * FROM ordenes WHERE usuario_id = ? ORDER BY fecha DESC
```

---

## 8. DTOs (`dto/`)

Los DTOs son los objetos que el cliente envía o recibe. Son **distintos** de las entidades JPA.

### 8.1 `LoginRequest.java`

```java
@Data
public class LoginRequest {
    @NotBlank private String username;
    @NotBlank private String password;
}
```

`@NotBlank` valida que el string no sea `null`, vacío ni solo espacios. Esto se dispara cuando el controller marca el parámetro con `@Valid`.

### 8.2 `RegisterRequest.java`

```java
@NotBlank @Size(min = 3, max = 80) private String username;
@NotBlank @Email                   private String email;
@NotBlank @Size(min = 6, max = 100) private String password;
```

Las validaciones se hacen automáticamente **antes** de que llegue al método del controller. Si fallan, se lanza `MethodArgumentNotValidException`, capturada por el `GlobalExceptionHandler` y devuelta como `400 Bad Request` con los mensajes.

### 8.3 `AuthResponse.java`

```java
@Data @AllArgsConstructor
public class AuthResponse {
    private String token;
    private String username;
    private String email;
    private String nombre;
    private String rol;
}
```

Lo que se devuelve después de login/register. **Nunca** incluye la contraseña (¡ni siquiera el hash!). El `token` es el JWT que el frontend va a guardar y enviar en cada request.

### 8.4 `ItemCarritoDto.java`

```java
@NotNull               private Long productoId;
@NotNull @Min(1)       private Integer cantidad;
```

Un item del carrito tal como lo manda el front al checkout. **Solo** el ID del producto + cantidad. Nada de precios: el backend los recalcula desde la DB (sino podríamos confiar en que el cliente diga "este iPhone vale $1").

### 8.5 `CheckoutRequest.java`

```java
@NotEmpty(message = "El carrito no puede estar vacío")
@Valid
private List<ItemCarritoDto> items;
```

- `@NotEmpty` → la lista no puede ser nula ni vacía.
- `@Valid` (sobre la lista) → valida cada `ItemCarritoDto` adentro. Sin esto, las anotaciones de los items se ignorarían.

---

## 9. Servicios (`service/`)

La capa de negocio. Los controllers solo orquestan HTTP; toda la lógica vive acá.

### 9.1 `ProductoService.java`

```java
@Service
public class ProductoService {
    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }
    ...
}
```

- `@Service` → es un `@Component` semánticamente "de negocio". Spring la registra como bean.
- **Inyección por constructor** (en vez de `@Autowired` en el campo). Es la forma moderna recomendada porque:
  - Permite declarar el campo `final` (inmutable, menos bugs).
  - Hace explícitas las dependencias.
  - Facilita testear con mocks (no necesitás Spring).

```java
public Producto obtenerPorId(Long id) {
    return productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + id));
}
```

`findById` devuelve `Optional<Producto>`. `orElseThrow` extrae el valor o lanza la excepción. Esa excepción es capturada por el `GlobalExceptionHandler`.

```java
public List<Producto> buscar(String texto, Long categoriaId, BigDecimal precioMin, BigDecimal precioMax) {
    String textoLimpio = (texto == null || texto.isBlank()) ? null : texto.trim();
    return productoRepository.buscar(textoLimpio, categoriaId, precioMin, precioMax);
}
```

Convertimos strings vacíos a `null` para que la query los ignore (recordá la lógica de `:param IS NULL OR ...` en el repository).

### 9.2 `CategoriaService.java`

Muy simple, solo expone `listarTodas()`. Está separado porque mañana podría tener lógica más compleja (cache, filtros, etc.).

### 9.3 `AuthService.java`

Esta clase coordina el flujo de autenticación. Veamos `registrar`:

```java
public AuthResponse registrar(RegisterRequest request) {
    if (usuarioRepository.existsByUsername(request.getUsername())) {
        throw new RuntimeException("El nombre de usuario ya está en uso");
    }
    if (usuarioRepository.existsByEmail(request.getEmail())) {
        throw new RuntimeException("El email ya está registrado");
    }

    Usuario usuario = new Usuario();
    usuario.setUsername(request.getUsername());
    ...
    usuario.setPassword(passwordEncoder.encode(request.getPassword()));
    usuario.setRol(Usuario.Rol.USER);

    usuarioRepository.save(usuario);

    String token = jwtUtils.generarToken(usuario.getUsername());
    return new AuthResponse(token, usuario.getUsername(), ...);
}
```

Flujo:
1. Valida unicidad de username y email.
2. Crea la entidad.
3. **Hashea la contraseña** con `passwordEncoder.encode(...)` (BCrypt). Esto produce algo como `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy`.
4. Guarda en DB.
5. Genera un token JWT para el nuevo usuario.
6. Devuelve la respuesta.

`login`:

```java
authenticationManager.authenticate(
    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
);
```

Esa única línea hace lo siguiente:
1. Spring busca el usuario via `CustomUserDetailsService.loadUserByUsername`.
2. Compara la contraseña recibida con el hash guardado usando `passwordEncoder.matches`.
3. Si falla, tira `BadCredentialsException` (capturada por el GlobalExceptionHandler).

Si pasa, generamos el token y lo devolvemos.

### 9.4 `OrdenService.java`

Esta es la **lógica más rica** del proyecto. Veámosla con detalle:

```java
@Transactional
public Orden checkout(String username, CheckoutRequest request) {
    Usuario usuario = usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

    List<ItemCarritoDto> items = request.getItems();
    ...

    Orden orden = new Orden();
    orden.setUsuario(usuario);
    BigDecimal total = BigDecimal.ZERO;

    for (ItemCarritoDto item : items) {
        Producto producto = productoRepository.findById(item.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + item.getProductoId()));

        if (producto.getStock() < item.getCantidad()) {
            throw new RuntimeException("Stock insuficiente para: " + producto.getNombre());
        }

        producto.setStock(producto.getStock() - item.getCantidad());

        OrdenItem ordenItem = new OrdenItem();
        ordenItem.setOrden(orden);
        ordenItem.setProducto(producto);
        ordenItem.setCantidad(item.getCantidad());
        ordenItem.setPrecioUnitario(producto.getPrecio());

        orden.getItems().add(ordenItem);

        BigDecimal subtotal = producto.getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()));
        total = total.add(subtotal);
    }

    orden.setTotal(total);
    return ordenRepository.save(orden);
}
```

**Por qué `@Transactional` es crítico**:

Imaginá que estamos descontando stock de 3 productos y al guardar el tercero falla algo (DB caída, restricción violada). Sin transacción, el stock del primero y segundo ya quedó descontado pero no se creó la orden → **inconsistencia**.

`@Transactional` abre una transacción al entrar al método. Si todo termina ok, hace commit. Si se lanza una excepción no chequeada, hace rollback automático: todos los cambios se descartan como si no hubiera pasado nada.

**Por qué guardamos `precioUnitario`**: ya lo discutimos en `OrdenItem`. Es el snapshot del precio al momento de la compra.

**Cascade en acción**: cuando llamamos `ordenRepository.save(orden)`, Hibernate detecta los items adentro y los guarda también (por el `cascade = ALL` en la relación).

**Modificación del producto**: cuando hacemos `producto.setStock(...)`, Hibernate detecta que la entidad está en estado "managed" (porque la cargamos en esta transacción) y al hacer commit emite un `UPDATE productos SET stock = ? WHERE id = ?` automáticamente. No hace falta llamar `save()` explícitamente.

---

## 10. Seguridad (`security/` + `config/`)

Acá es donde más se cocina. JWT puede ser confuso al principio, así que vayamos despacio.

### 10.1 `JwtUtils.java`

Tres responsabilidades: **generar**, **validar** y **leer** tokens.

```java
private final SecretKey signingKey;
private final long expirationMs;

public JwtUtils(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiration-ms}") long expirationMs) {
    this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.expirationMs = expirationMs;
}
```

`@Value` inyecta valores de `application.properties`. Convertimos el secret en una `SecretKey` para firmar con HMAC-SHA256.

```java
public String generarToken(String username) {
    Date ahora = new Date();
    Date expiracion = new Date(ahora.getTime() + expirationMs);

    return Jwts.builder()
            .subject(username)
            .issuedAt(ahora)
            .expiration(expiracion)
            .signWith(signingKey, Jwts.SIG.HS256)
            .compact();
}
```

Un JWT tiene 3 partes separadas por puntos: `header.payload.signature`. Ej.:

```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJsdWlzIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDAwODY0MDB9.X8a...
```

- **Header**: `{"alg":"HS256"}` (algoritmo de firma).
- **Payload (claims)**: `{"sub":"luis","iat":1700000000,"exp":1700086400}`.
- **Signature**: HMAC del header+payload usando el secret.

El **secret nunca se manda al cliente**. La validez del token se prueba recalculando la firma con el secret y comparándola con la que viene en el token. Si alguien modifica el payload (ej. cambia el username para hacerse pasar por otro), la firma deja de coincidir.

```java
public boolean esTokenValido(String token) {
    try {
        Jwts.parser().verifyWith(signingKey).build().parseSignedClaims(token);
        return true;
    } catch (Exception e) {
        return false;
    }
}
```

`parseSignedClaims` valida la firma **y** la expiración (si está vencido, tira `ExpiredJwtException`).

### 10.2 `CustomUserDetailsService.java`

Spring Security necesita una forma de cargar usuarios. La interfaz estándar es `UserDetailsService`. Nuestro impl lee de nuestra tabla `usuarios`:

```java
@Override
public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    Usuario usuario = usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + username));

    return new User(
        usuario.getUsername(),
        usuario.getPassword(),
        List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getRol().name()))
    );
}
```

Convierte nuestra entidad `Usuario` en el `UserDetails` que entiende Spring. Notar que pasamos el **hash** de la contraseña, no la original.

`"ROLE_USER"` o `"ROLE_ADMIN"` — Spring espera el prefijo `ROLE_` para sus checks de autorización.

### 10.3 `JwtAuthenticationFilter.java`

Este es **el corazón** del flujo de autenticación con JWT. Se ejecuta una vez por cada request.

```java
@Override
protected void doFilterInternal(HttpServletRequest request,
                                HttpServletResponse response,
                                FilterChain filterChain) throws ServletException, IOException {
    String token = extraerToken(request);

    if (token != null && jwtUtils.esTokenValido(token)) {
        String username = jwtUtils.obtenerUsernameDelToken(token);
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    filterChain.doFilter(request, response);
}
```

Paso a paso:

1. Lee el header `Authorization`. Si dice `"Bearer <token>"`, extrae el `<token>`.
2. Si el token es válido (firma + no expirado), extrae el username del payload.
3. Carga el usuario completo desde la DB (via `UserDetailsService`).
4. Crea un objeto `Authentication` y lo pone en el `SecurityContextHolder`. **Desde este punto en la request, Spring considera al usuario "logueado"**.
5. Llama a `filterChain.doFilter(...)` para que la request continúe hacia el controller.

Si el token falta o es inválido, no setea nada. La request sigue su camino "no autenticada" y el `SecurityConfig` decidirá si la deja pasar o devuelve 401.

`OncePerRequestFilter`: garantiza que el filtro se ejecuta **una sola vez** aunque haya forwards internos.

### 10.4 `SecurityConfig.java`

Configuración central de Spring Security:

```java
.csrf(csrf -> csrf.disable())
```

CSRF (Cross-Site Request Forgery) es un ataque relevante cuando usás sesiones con cookies. Como nosotros usamos JWT en headers (no cookies automáticas), no aplica. Lo desactivamos.

```java
.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
```

Le decimos a Spring que **no cree sesiones HTTP**. Cada request es independiente: trae su token, se autentica, se procesa. No hay estado del lado del servidor. Esto es lo que hace una API "stateless" — más fácil de escalar (no hay que sincronizar sesiones entre múltiples servidores).

```java
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/auth/**").permitAll()
    .requestMatchers(HttpMethod.GET, "/productos/**", "/categorias/**").permitAll()
    .requestMatchers("/h2-console/**").permitAll()
    .anyRequest().authenticated()
)
```

Define qué endpoints son públicos vs protegidos:
- `/auth/login`, `/auth/register` → públicos.
- `GET /productos`, `GET /categorias` → públicos (cualquiera puede ver el catálogo).
- Todo lo demás → requiere autenticación.

```java
.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
```

Registra nuestro filtro JWT antes del filtro estándar de Spring. Así, cuando una request llega, primero pasa por nuestro filtro (que potencialmente autentica al usuario via JWT) y después por el resto de la cadena.

**CORS**:

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration cfg = new CorsConfiguration();
    cfg.setAllowedOrigins(List.of("http://localhost:5173", ...));
    cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
    cfg.setAllowedHeaders(List.of("*"));
    cfg.setAllowCredentials(true);
    ...
}
```

CORS (Cross-Origin Resource Sharing) es una protección del navegador: si tu JS está en `localhost:5173` y querés llamar a `localhost:8080`, el navegador exige que el servidor de destino diga explícitamente "te permito venir". Esta configuración hace eso. En producción habría que cambiar el origen a tu dominio real.

**PasswordEncoder**:

```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

BCrypt es:
- **Salted**: cada hash incluye un salt aleatorio embebido, así dos contraseñas iguales producen hashes distintos. Esto previene ataques con rainbow tables.
- **Slow on purpose**: tarda ~100ms por hash. En un login normal eso no se nota, pero para un atacante que intenta millones de combinaciones es prohibitivo.

---

## 11. Controllers (`controller/`)

Capa "delgada" que recibe HTTP y delega al service.

### 11.1 `AuthController.java`

```java
@RestController
@RequestMapping("/auth")
public class AuthController {
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.registrar(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}
```

- `@RestController` = `@Controller` + `@ResponseBody`. Significa: "los métodos de esta clase devuelven objetos que se serializan a JSON automáticamente".
- `@RequestMapping("/auth")` → prefijo para todos los endpoints. Combinado con `server.servlet.context-path=/api`, el endpoint completo es `/api/auth/login`.
- `@PostMapping("/login")` → atajo de `@RequestMapping(method=POST, path="/login")`.
- `@RequestBody` → toma el JSON del body de la request y lo deserializa al DTO.
- `@Valid` → dispara las validaciones declaradas en el DTO (`@NotBlank`, `@Email`, ...).
- `ResponseEntity<T>` → permite controlar el status code y los headers. `.ok(...)` = 200 OK + el cuerpo.

### 11.2 `ProductoController.java`

```java
@GetMapping
public ResponseEntity<List<Producto>> listar(
        @RequestParam(required = false) String texto,
        @RequestParam(required = false) Long categoriaId,
        @RequestParam(required = false) BigDecimal precioMin,
        @RequestParam(required = false) BigDecimal precioMax
) {
    return ResponseEntity.ok(productoService.buscar(texto, categoriaId, precioMin, precioMax));
}
```

- `@RequestParam` → query parameters (los que van después del `?` en la URL).
- `required = false` → opcionales. Si no vienen, son `null`.

URL resultantes válidas:
- `GET /api/productos`
- `GET /api/productos?texto=ryzen`
- `GET /api/productos?categoriaId=1&precioMin=100000&precioMax=500000`

```java
@GetMapping("/{id}")
public ResponseEntity<Producto> obtenerPorId(@PathVariable Long id) { ... }
```

- `@PathVariable` → toma el valor de la URL. `/productos/5` → `id = 5`.

### 11.3 `CategoriaController.java`

Igual de simple. Solo `GET /api/categorias`.

### 11.4 `OrdenController.java`

```java
@PostMapping("/checkout")
public ResponseEntity<Orden> checkout(
        @AuthenticationPrincipal UserDetails userDetails,
        @Valid @RequestBody CheckoutRequest request
) {
    Orden orden = ordenService.checkout(userDetails.getUsername(), request);
    return ResponseEntity.ok(orden);
}
```

`@AuthenticationPrincipal UserDetails userDetails` → Spring inyecta el usuario actual (el que cargó el `JwtAuthenticationFilter` en el SecurityContext). Así sabemos quién está comprando sin pedirle al cliente que mande su username (que podría manipular).

---

## 12. Manejo de errores (`GlobalExceptionHandler.java`)

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntime(RuntimeException ex) {
        Map<String, String> body = new HashMap<>();
        body.put("error", ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }
    ...
}
```

- `@RestControllerAdvice` → se aplica globalmente a todos los `@RestController`.
- Cada `@ExceptionHandler` captura una clase de excepción específica.

Sin esto, una `RuntimeException` cualquiera devuelve `500 Internal Server Error` con un stack trace HTML feo. Acá la convertimos en un JSON limpio:

```json
{ "error": "Stock insuficiente para: RTX 4060" }
```

Para errores de validación:

```java
@ExceptionHandler(MethodArgumentNotValidException.class)
public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
    Map<String, String> errores = new HashMap<>();
    ex.getBindingResult().getFieldErrors().forEach(err ->
            errores.put(err.getField(), err.getDefaultMessage()));
    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errores);
}
```

Devuelve un mapa campo → mensaje:

```json
{
  "email": "debe ser una dirección de correo electrónico con formato correcto",
  "password": "el tamaño debe estar entre 6 y 100"
}
```

Esto permite al frontend mostrar el error junto a cada campo.

---

## 13. `data.sql` — catálogo inicial

Spring ejecuta este script automáticamente al arrancar (gracias a `spring.sql.init.mode=always`). Como configuramos `defer-datasource-initialization=true`, corre **después** de que Hibernate cree las tablas.

Estructura: primero insertamos categorías con IDs explícitos, después productos referenciando esas categorías.

```sql
INSERT INTO categorias (id, nombre, descripcion) VALUES (1, 'Procesadores', '...');

INSERT INTO productos (nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 ('AMD Ryzen 5 5600', '...', 280000.00, 15, 'https://placehold.co/...', 'AMD', 1);
```

Notar el mapeo de nombres: la columna Java `imagenUrl` se convierte en `imagen_url` por la convención por defecto de Hibernate (camelCase → snake_case).

Las imágenes apuntan a `placehold.co`, un servicio gratuito que genera imágenes de cualquier color y texto. No usamos imágenes reales para evitar problemas de derechos de autor.

---

## 14. `package.json` y dependencias

Ubicación: `frontend/package.json`

```json
{
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.7.2",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.23.1"
  }
}
```

- `"type": "module"` → habilita los imports ESM nativos.
- `"scripts"` → `npm run dev` arranca el servidor de desarrollo de Vite.
- **react / react-dom**: el core de React.
- **react-router-dom**: navegación entre páginas sin refrescar (SPA).
- **axios**: cliente HTTP (más cómodo que `fetch`, soporta interceptors).

Dev dependencies:
- **@vitejs/plugin-react**: permite a Vite procesar JSX.
- **vite**: el build tool. Mucho más rápido que webpack para dev (usa ESM nativos).

---

## 15. `vite.config.js` y el proxy

```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
```

El **proxy** es lo más importante. Sin él, tendrías dos problemas:
1. **CORS**: el navegador rechazaría las requests cross-origin.
2. **Inconveniente**: tendrías que hacer `axios.get('http://localhost:8080/api/productos')` en cada llamada.

Con el proxy, podés escribir `axios.get('/api/productos')` y Vite intercepta esas requests y las redirige a `localhost:8080/api/productos`. El navegador "cree" que están en el mismo origen.

`changeOrigin: true` → modifica el header `Host` de la request para que coincida con el target. Necesario para algunos servidores.

---

## 16. `index.html`

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

Solo dos cosas relevantes: el `<div id="root">` donde React va a montar la app, y el `<script>` que carga el entry point. Todo lo demás (CSS, otras importaciones) lo maneja React/Vite.

---

## 17. `main.jsx` — bootstrapping de React

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
```

Acá montamos React y envolvemos `<App />` en varios Providers. **El orden importa**:

- `BrowserRouter` (más externo) → habilita el routing.
- `AuthProvider` → el estado de auth está disponible para todo lo que esté adentro.
- `CartProvider` → idem para el carrito.
- `<App />` → la aplicación.

`React.StrictMode` activa chequeos extra en desarrollo (renderiza componentes dos veces para detectar efectos no idempotentes). No se incluye en producción.

---

## 18. `App.jsx` — rutas

```jsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/catalogo" element={<Catalogo />} />
  <Route path="/producto/:id" element={<ProductoDetalle />} />
  <Route path="/carrito" element={<Carrito />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/checkout" element={
    <PrivateRoute><Checkout /></PrivateRoute>
  } />
  <Route path="/mis-ordenes" element={
    <PrivateRoute><MisOrdenes /></PrivateRoute>
  } />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

- `:id` es un **path parameter dinámico**. En `ProductoDetalle.jsx`, lo leemos con `useParams().id`.
- `path="*"` → catch-all para URLs desconocidas, redirige al home.

```jsx
function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="container">Cargando...</div>
  return user ? children : <Navigate to="/login" replace />
}
```

Patrón "ruta protegida": si no hay usuario, redirige a login. El `loading` evita el flash de "no autenticado" mientras el AuthProvider chequea el localStorage.

---

## 19. `services/api.js` — cliente HTTP

```js
const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cg_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
```

- Creamos una **instancia** de axios con baseURL `/api`. Así escribimos `api.get('/productos')` y termina siendo `GET /api/productos`.
- El **interceptor** corre antes de cada request: si hay token guardado, lo agrega al header. Una sola vez, en un solo lugar.

Sin esto, tendríamos que hacer manualmente en cada llamada:
```js
axios.get('/api/ordenes/mis-ordenes', {
  headers: { Authorization: `Bearer ${localStorage.getItem('cg_token')}` }
})
```
Tedioso y fácil de olvidar.

---

## 20. Contextos

### 20.1 `AuthContext.jsx`

```jsx
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('cg_user')
    if (stored) setUser(JSON.parse(stored))
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password })
    persistirSesion(data)
    return data
  }
  ...
}
```

**Context API** resuelve el "prop drilling": en vez de pasar `user`, `login`, `logout` por props a través de muchos componentes, los exponemos via contexto y cualquier componente los toma con `useContext`.

El estado:
- `user`: el usuario logueado (o `null`).
- `loading`: indica si todavía estamos chequeando localStorage al cargar la app.

Acciones:
- `login(username, password)` → llama al backend, guarda token y user, actualiza el estado.
- `register(datos)` → idem para registro.
- `logout()` → limpia todo.

```jsx
export const useAuth = () => useContext(AuthContext)
```

**Custom hook**. Hace dos cosas:
1. Centraliza el `useContext(AuthContext)` (importás una sola cosa: `useAuth`).
2. Esconde el detalle de implementación.

Uso típico en un componente:
```jsx
const { user, login, logout } = useAuth()
```

### 20.2 `CartContext.jsx`

Patrón idéntico al de Auth, pero para el carrito:

```jsx
const [items, setItems] = useState(() => {
    const stored = localStorage.getItem('cg_cart')
    return stored ? JSON.parse(stored) : []
})

useEffect(() => {
    localStorage.setItem('cg_cart', JSON.stringify(items))
}, [items])
```

**Lazy initialization** con `useState(() => ...)`. La función solo corre en el primer render. Sin esto, leeríamos localStorage en cada render (innecesario y costoso).

El `useEffect` corre cada vez que `items` cambia y sincroniza con localStorage.

```jsx
const agregar = (producto, cantidad = 1) => {
    setItems((prev) => {
        const existente = prev.find((item) => item.producto.id === producto.id)
        if (existente) {
            return prev.map((item) =>
                item.producto.id === producto.id
                    ? { ...item, cantidad: Math.min(item.cantidad + cantidad, producto.stock) }
                    : item
            )
        }
        return [...prev, { producto, cantidad }]
    })
}
```

Notar:
- **Inmutabilidad**: nunca modificamos `prev` directamente. Hacemos `.map(...)` y devolvemos un nuevo array. Esto es clave en React: cambia la referencia, dispara el re-render.
- **`setItems((prev) => ...)`**: usar la función del setter (en vez de leer `items` afuera) garantiza que tenemos el estado más reciente, incluso si hay actualizaciones rápidas en cascada.
- `Math.min(item.cantidad + cantidad, producto.stock)` → no permite sobrepasar el stock.

```jsx
const total = items.reduce(
    (acc, item) => acc + Number(item.producto.precio) * item.cantidad,
    0
)
```

`reduce` calcula el total sumando precio × cantidad por cada item. Se recalcula en cada render — barato para arrays chicos. Si fuera grande, usaríamos `useMemo`.

---

## 21. `utils/formato.js`

```js
export function formatearPrecio(precio) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(Number(precio))
}
```

`Intl` es API nativa del navegador para internacionalización. `es-AR` + `ARS` produce formatos como `$280.000`. Sin decimales (porque los precios en pesos no suelen mostrarlos en e-commerce argentino).

`formatearFecha` hace lo mismo para fechas, con día/mes/año + hora.

Separar estos helpers evita repetir la lógica en cada componente.

---

## 22. Componentes reusables

### 22.1 `Navbar.jsx`

```jsx
const { user, logout } = useAuth()
const { cantidadTotal } = useCart()
```

Lee de **ambos** contextos. Lo que muestra cambia según el estado:
- Si hay usuario logueado → muestra "Hola, X" y botón "Salir".
- Si no → muestra "Ingresar" y "Registrarse".

```jsx
<Link to="/carrito" className="cart-button">
  🛒 Carrito
  {cantidadTotal > 0 && <span className="cart-badge">{cantidadTotal}</span>}
</Link>
```

**Renderizado condicional**: el badge solo aparece si hay items. `<expresión> && <jsx>` se evalúa a `false` si la expresión es falsy (y React no renderiza nada), o al JSX si es truthy.

`<NavLink>` (de react-router) es como `<Link>` pero agrega la clase `active` cuando la URL coincide. Útil para resaltar la página actual.

### 22.2 `ProductoCard.jsx`

```jsx
export default function ProductoCard({ producto }) {
  const { agregar } = useCart()
  ...
}
```

Recibe el `producto` por props. Es un componente "tonto": solo presenta datos y dispara acciones cuando se hace click. Toda la lógica de estado vive afuera (en CartContext).

`disabled={producto.stock === 0}` → desactiva el botón si no hay stock. Sin esto el botón se vería habilitado pero el usuario clicaría infructuosamente.

---

## 23. Páginas

### 23.1 `Home.jsx`

```jsx
useEffect(() => {
  api.get('/productos').then(({ data }) => {
    setDestacados(data.slice(0, 6))
  })
}, [])
```

`useEffect(fn, [])` con array de dependencias vacío → corre **una sola vez** al montar el componente. Es el equivalente moderno a "componentDidMount".

Tomamos los primeros 6 como destacados. En un sistema real habría una columna "destacado" en la DB.

### 23.2 `Catalogo.jsx`

La página más rica del frontend. Tiene 3 estados:
- `productos`: resultados del backend.
- `categorias`: para el dropdown del filtro.
- `filtros`: lo que escribe el usuario.

```jsx
useEffect(() => {
  const timeout = setTimeout(() => {
    buscar()
  }, 300)
  return () => clearTimeout(timeout)
}, [filtros])
```

**Debounce**: cuando el usuario escribe, no queremos hacer una request por cada tecla. Esperamos 300ms desde el último cambio.

- Cada vez que `filtros` cambia, programa un timeout que ejecuta `buscar()` en 300ms.
- La función que devuelve el `useEffect` (`return () => clearTimeout(timeout)`) es la **cleanup**: cancela el timeout anterior si llega un nuevo cambio antes de que dispare.
- Resultado: la búsqueda solo se ejecuta cuando el usuario para de tipear 300ms.

```jsx
const buscar = () => {
  setCargando(true)
  const params = {}
  if (filtros.texto) params.texto = filtros.texto
  if (filtros.categoriaId) params.categoriaId = filtros.categoriaId
  ...
  api.get('/productos', { params })
    .then(({ data }) => setProductos(data))
    .finally(() => setCargando(false))
}
```

Construimos los `params` dinámicamente. Axios convierte el objeto a query string: `{ texto: 'ryzen', categoriaId: 1 }` → `?texto=ryzen&categoriaId=1`.

### 23.3 `ProductoDetalle.jsx`

```jsx
const { id } = useParams()
```

`useParams` lee los parámetros dinámicos de la URL (el `:id` definido en App.jsx).

```jsx
useEffect(() => {
  api.get(`/productos/${id}`)
    .then(({ data }) => setProducto(data))
    .catch(() => setError('No se pudo cargar el producto.'))
}, [id])
```

El array `[id]` significa: "re-correr el efecto si `id` cambia". Si el usuario navega de `/producto/5` a `/producto/6` sin recargar la página, vuelve a hacer la request.

### 23.4 `Carrito.jsx`

Casi todo el trabajo está en el contexto. Esta página solo lo presenta:

```jsx
const { items, quitar, cambiarCantidad, total, vaciar } = useCart()

if (items.length === 0) {
  return <div className="carrito-vacio">...</div>
}
```

**Early return**: si el carrito está vacío, mostramos un estado vacío y nos vamos. Sin esto, el resto del componente intentaría renderizar items inexistentes.

```jsx
const irACheckout = () => {
  if (!user) {
    navigate('/login')
  } else {
    navigate('/checkout')
  }
}
```

Si el usuario no está logueado, lo mandamos a login. (Una mejora futura: después del login, volver al carrito automáticamente.)

### 23.5 `Login.jsx`

```jsx
const [error, setError] = useState(null)
const [enviando, setEnviando] = useState(false)

const handleSubmit = async (e) => {
  e.preventDefault()
  setError(null)
  setEnviando(true)
  try {
    await login(username, password)
    navigate('/')
  } catch (err) {
    setError(err.response?.data?.error || 'No se pudo iniciar sesión.')
  } finally {
    setEnviando(false)
  }
}
```

Tres detalles importantes:

1. **`e.preventDefault()`** → evita que el form recargue la página (comportamiento HTML por defecto).
2. **`setEnviando(true)` → ... → `finally { setEnviando(false) }`** → patrón para deshabilitar el botón mientras está en curso. Sin esto, el usuario podría clickear 10 veces.
3. **`err.response?.data?.error`** → el `?.` es optional chaining. Si `err.response` no existe (ej. la red no respondió), no tira error: simplemente devuelve `undefined` y caemos al fallback.

### 23.6 `Register.jsx`

Mismo patrón que Login. Lo único nuevo:

```jsx
} else if (data && typeof data === 'object') {
  setError(Object.values(data).join(', '))
}
```

Si el backend devuelve un mapa de errores de validación (`{ email: "...", password: "..." }`), unimos los valores en un solo string. Una versión más pulida mostraría cada error junto al campo correspondiente.

### 23.7 `Checkout.jsx`

```jsx
const payload = {
  items: items.map((item) => ({
    productoId: item.producto.id,
    cantidad: item.cantidad
  }))
}
const { data } = await api.post('/ordenes/checkout', payload)
setOrden(data)
vaciar()
```

Solo enviamos `productoId` y `cantidad`. El backend recalcula precios y total — nunca confiar en el cliente para datos sensibles.

Después del éxito, mostramos una pantalla diferente:

```jsx
if (orden) {
  return <div className="checkout-exito">...</div>
}
```

El mismo componente renderiza dos cosas según el estado. Patrón muy común en React.

### 23.8 `MisOrdenes.jsx`

```jsx
useEffect(() => {
  api.get('/ordenes/mis-ordenes')
    .then(({ data }) => setOrdenes(data))
    .finally(() => setCargando(false))
}, [])
```

Esta es una **ruta protegida** (envuelta en `<PrivateRoute>` en App.jsx). Sabemos que hay usuario logueado, así que el JWT está en localStorage, el interceptor de axios lo agrega al header, y el backend identifica al usuario por el `@AuthenticationPrincipal`.

```jsx
<span className={`orden-estado estado-${orden.estado.toLowerCase()}`}>
  {orden.estado}
</span>
```

Generamos clases CSS dinámicamente: `estado-confirmada`, `estado-entregada`, etc. En el CSS están definidas con colores distintos.

---

## 24. `styles/global.css`

### Variables CSS

```css
:root {
  --bg: #0f0f17;
  --primary: #a259ff;
  --accent: #00f5a0;
  ...
}
```

Las **variables CSS** (también llamadas custom properties) permiten reusar valores. `var(--primary)` en cualquier parte del CSS resuelve a `#a259ff`. Si querés cambiar el color de marca, lo cambiás acá y se actualiza todo.

### Layout responsivo

```css
.catalogo-layout {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
}
@media (max-width: 768px) {
  .catalogo-layout { grid-template-columns: 1fr; }
}
```

CSS Grid divide la pantalla en dos columnas: 250px para los filtros, el resto para los productos. En pantallas chicas (< 768px), pasamos a una sola columna apilada.

### Grid de productos auto-responsivo

```css
.productos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
}
```

`auto-fill, minmax(240px, 1fr)` significa: "cuantas columnas quepan, cada una con mínimo 240px y máximo 1fr (espacio disponible)". Adapta automáticamente la cantidad de columnas al ancho de la pantalla, **sin** media queries.

### Estados con clases dinámicas

```css
.estado-confirmada { background: rgba(46, 213, 115, 0.2); color: var(--success); }
.estado-enviada    { background: rgba(255, 165, 2, 0.2);  color: var(--warning); }
```

Cada estado de orden tiene su propio color, generado por el className dinámico del componente.

### Posición sticky

```css
.filtros { position: sticky; top: 90px; }
```

Los filtros y el resumen del carrito quedan "pegados" al hacer scroll. `top: 90px` deja espacio para el navbar (también sticky).

---

## 25. Glosario de anotaciones de Spring

| Anotación | Qué hace |
|-----------|----------|
| `@SpringBootApplication` | Marca la clase principal. Combina `@Configuration`, `@EnableAutoConfiguration`, `@ComponentScan`. |
| `@Component` | Marca una clase como bean de Spring (gestionada por el contenedor). |
| `@Service` | Como `@Component`, pero indica "capa de negocio". |
| `@Repository` | Como `@Component`, pero indica "capa de persistencia". |
| `@Controller` / `@RestController` | Como `@Component`, pero para HTTP. `@RestController` = `@Controller` + `@ResponseBody` (devuelve JSON). |
| `@Configuration` | Clase que define beans con métodos `@Bean`. |
| `@Bean` | Marca un método cuyo retorno es un bean. |
| `@Autowired` | Inyección de dependencias por campo (no usado acá; usamos constructor). |
| `@Value("${prop}")` | Inyecta una propiedad de `application.properties`. |
| `@RequestMapping`, `@GetMapping`, `@PostMapping`, etc. | Mapean URL + método HTTP a un método Java. |
| `@RequestBody` | El body de la request se deserializa al parámetro. |
| `@RequestParam` | Query parameter (`?nombre=valor`). |
| `@PathVariable` | Parte dinámica de la URL (`/recurso/{id}`). |
| `@Valid` | Dispara validaciones del DTO. |
| `@AuthenticationPrincipal` | Inyecta el usuario actualmente autenticado. |
| `@Entity` | Marca una clase como entidad JPA (tabla). |
| `@Table(name=...)` | Nombre de la tabla. |
| `@Id`, `@GeneratedValue` | Clave primaria + auto-generación. |
| `@Column` | Configuración de columna (nullable, length, unique). |
| `@ManyToOne`, `@OneToMany` | Relaciones. |
| `@JoinColumn` | Configura la FK. |
| `@Transactional` | Ejecuta el método en una transacción (rollback automático si falla). |
| `@RestControllerAdvice` | Manejo global de excepciones. |
| `@ExceptionHandler(X.class)` | Captura excepciones de tipo X. |

---

## 26. Glosario de hooks de React

| Hook | Para qué |
|------|----------|
| `useState(inicial)` | Estado local del componente. Devuelve `[valor, setValor]`. |
| `useEffect(fn, [deps])` | Side effects (fetch, suscripciones, timers). Corre después de renderizar. Re-corre si cambian las deps. |
| `useContext(ctx)` | Lee el valor de un Context. |
| `useNavigate()` | (router) Devuelve una función para navegar programáticamente. |
| `useParams()` | (router) Lee los parámetros dinámicos de la URL. |
| `useLocation()` | (router) Info sobre la URL actual. |

**Custom hooks**: cualquier función que empiece con `use` y use hooks adentro. Ej.: `useAuth()`, `useCart()`. Sirven para reusar lógica entre componentes.

---

## 27. Preguntas frecuentes para la defensa

**P: ¿Por qué separar entidades y DTOs?**
R: Las entidades reflejan la estructura de la DB y pueden tener relaciones complejas. Los DTOs son lo que viaja por la red. Separarlos permite que la API evolucione independientemente del schema, evita exponer datos sensibles (hash de password) y previene ciclos infinitos al serializar JSON.

**P: ¿Qué pasa si dos usuarios compran el último ítem al mismo tiempo?**
R: Con `@Transactional` y H2 en su modo por defecto, el segundo en intentar verá un stock actualizado pero **no hay locking optimista** en este TP. Una mejora real sería agregar `@Version` a la entidad Producto para forzar control de concurrencia.

**P: ¿Por qué JWT y no sesiones tradicionales?**
R: JWT permite que el servidor sea **stateless**: no guarda sesiones, solo valida tokens. Esto hace más fácil escalar (cualquier servidor del cluster puede validar el token) y separa cleanly el front del back. La contra es que invalidar un token antes de su expiración requiere mecanismos extra (ej. blacklist).

**P: ¿Por qué BigDecimal y no double para los precios?**
R: `double` usa coma flotante binaria y produce errores de redondeo (`0.1 + 0.2 = 0.30000000000000004`). Con dinero eso es inaceptable. `BigDecimal` es decimal exacto.

**P: ¿Cómo evitan que un cliente manipule precios?**
R: El frontend solo envía `productoId` y `cantidad` al checkout. El backend recalcula el precio y el total leyendo de la DB. Nunca se confía en datos sensibles del cliente.

**P: ¿Qué pasaría con la DB al reiniciar?**
R: H2 está configurada en modo `mem:` (memoria). Cada vez que se reinicia la app, las tablas se recrean y `data.sql` vuelve a cargar el catálogo. Los usuarios y órdenes creados durante la sesión se pierden. En producción usaríamos PostgreSQL/MySQL persistentes.

**P: ¿Por qué un proxy en Vite si ya hay CORS configurado?**
R: El CORS en el backend nos cubre, pero el proxy es **más conveniente** en desarrollo: el navegador "cree" que todas las llamadas están en el mismo origen, no hay preflights ni configuración adicional. En producción serviríamos los assets de React desde el mismo dominio que la API, y el proxy ya no sería necesario.

**P: ¿Cómo agregarían un panel de admin?**
R: 
1. Backend: nuevos endpoints con `@PreAuthorize("hasRole('ADMIN')")` (Spring Security ya tiene el rol en el SecurityContext).
2. Frontend: rutas separadas para admin, mostrar/ocultar links según `user.rol`.
3. Setear el primer admin manualmente en la DB o vía data.sql.

**P: ¿Cuál es la diferencia entre `useEffect(fn, [])` y `useEffect(fn)` (sin deps)?**
R: 
- `[]` → corre **una sola vez** al montar.
- Sin array → corre **después de cada render** (peligroso, suele crear loops).
- `[x, y]` → corre cuando montás y cuando `x` o `y` cambian.

**P: ¿Por qué Context API y no Redux?**
R: Para este tamaño de proyecto, Context API alcanza y no agrega dependencias. Redux brilla en apps grandes con estado complejo, devtools y time-travel debugging. Para un TP es overkill.

---

¿Hay algún punto que quieras profundizar más o que no te haya quedado claro? Avisame y lo amplío.
