package com.culturagamer.controller;

import com.culturagamer.model.Producto;
import com.culturagamer.service.ProductoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Endpoints del catálogo (públicos — cualquiera puede navegar productos sin login).
 */
@RestController
@RequestMapping("/productos")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    /**
     * GET /api/productos
     * GET /api/productos?texto=ryzen&categoriaId=1&precioMin=100000&precioMax=500000
     * Todos los parámetros son opcionales.
     */
    @GetMapping
    public ResponseEntity<List<Producto>> listar(
            @RequestParam(required = false) String texto,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) BigDecimal precioMin,
            @RequestParam(required = false) BigDecimal precioMax
    ) {
        return ResponseEntity.ok(productoService.buscar(texto, categoriaId, precioMin, precioMax));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(productoService.obtenerPorId(id));
    }
}
