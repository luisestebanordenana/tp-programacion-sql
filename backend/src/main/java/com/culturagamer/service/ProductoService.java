package com.culturagamer.service;

import com.culturagamer.model.Producto;
import com.culturagamer.repository.ProductoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

/**
 * Capa de servicio: lógica de negocio relacionada con productos.
 * Separamos esto del controller para mantenerlo limpio (controller solo orquesta HTTP).
 */
@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<Producto> listarTodos() {
        return productoRepository.findAll();
    }

    public Producto obtenerPorId(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + id));
    }

    public List<Producto> buscar(String texto, Long categoriaId, BigDecimal precioMin, BigDecimal precioMax) {
        // Si vienen strings vacíos los convertimos a null para que la query los ignore
        String textoLimpio = (texto == null || texto.isBlank()) ? null : texto.trim();
        return productoRepository.buscar(textoLimpio, categoriaId, precioMin, precioMax);
    }
}
