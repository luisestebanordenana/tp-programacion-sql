package com.culturagamer.repository;

import com.culturagamer.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByCategoriaId(Long categoriaId);

    /**
     * Búsqueda combinada: por texto (en nombre o descripción), categoría y rango de precio.
     * Los parámetros pueden ser null → en ese caso no se filtra por ese criterio.
     * LOWER + LIKE permite búsqueda case-insensitive.
     */
    @Query("""
        SELECT p FROM Producto p
        WHERE (:texto IS NULL OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :texto, '%'))
                              OR LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :texto, '%')))
          AND (:categoriaId IS NULL OR p.categoria.id = :categoriaId)
          AND (:precioMin IS NULL OR p.precio >= :precioMin)
          AND (:precioMax IS NULL OR p.precio <= :precioMax)
        """)
    List<Producto> buscar(
            @Param("texto") String texto,
            @Param("categoriaId") Long categoriaId,
            @Param("precioMin") BigDecimal precioMin,
            @Param("precioMax") BigDecimal precioMax
    );
}
