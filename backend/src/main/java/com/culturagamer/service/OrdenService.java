package com.culturagamer.service;

import com.culturagamer.dto.CheckoutRequest;
import com.culturagamer.dto.ItemCarritoDto;
import com.culturagamer.model.*;
import com.culturagamer.repository.OrdenRepository;
import com.culturagamer.repository.ProductoRepository;
import com.culturagamer.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrdenService {

    private final OrdenRepository ordenRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public OrdenService(OrdenRepository ordenRepository,
                        ProductoRepository productoRepository,
                        UsuarioRepository usuarioRepository) {
        this.ordenRepository = ordenRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    /**
     * Crea una orden a partir del carrito recibido.
     * @Transactional: si algo falla a mitad del proceso, se revierte todo (no queda una orden a medias).
     * Validamos stock y descontamos del inventario.
     */
    @Transactional
    public Orden checkout(String username, CheckoutRequest request) {
        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        List<ItemCarritoDto> items = request.getItems();
        if (items == null || items.isEmpty()) {
            throw new RuntimeException("El carrito está vacío");
        }

        Orden orden = new Orden();
        orden.setUsuario(usuario);
        BigDecimal total = BigDecimal.ZERO;

        for (ItemCarritoDto item : items) {
            Producto producto = productoRepository.findById(item.getProductoId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + item.getProductoId()));

            if (producto.getStock() < item.getCantidad()) {
                throw new RuntimeException("Stock insuficiente para: " + producto.getNombre());
            }

            // Descuento de stock
            producto.setStock(producto.getStock() - item.getCantidad());

            OrdenItem ordenItem = new OrdenItem();
            ordenItem.setOrden(orden);
            ordenItem.setProducto(producto);
            ordenItem.setCantidad(item.getCantidad());
            ordenItem.setPrecioUnitario(producto.getPrecio());

            orden.getItems().add(ordenItem);

            // Sumamos al total: precio * cantidad
            BigDecimal subtotal = producto.getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()));
            total = total.add(subtotal);
        }

        orden.setTotal(total);
        return ordenRepository.save(orden);
    }

    public List<Orden> obtenerOrdenesDelUsuario(String username) {
        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return ordenRepository.findByUsuarioIdOrderByFechaDesc(usuario.getId());
    }
}
