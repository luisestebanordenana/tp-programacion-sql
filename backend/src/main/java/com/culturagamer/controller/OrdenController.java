package com.culturagamer.controller;

import com.culturagamer.dto.CheckoutRequest;
import com.culturagamer.model.Orden;
import com.culturagamer.service.OrdenService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Endpoints de órdenes. Requieren autenticación.
 * @AuthenticationPrincipal: Spring Security inyecta el usuario actual (extraído del JWT por el filtro).
 */
@RestController
@RequestMapping("/ordenes")
public class OrdenController {

    private final OrdenService ordenService;

    public OrdenController(OrdenService ordenService) {
        this.ordenService = ordenService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<Orden> checkout(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CheckoutRequest request
    ) {
        Orden orden = ordenService.checkout(userDetails.getUsername(), request);
        return ResponseEntity.ok(orden);
    }

    @GetMapping("/mis-ordenes")
    public ResponseEntity<List<Orden>> misOrdenes(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ordenService.obtenerOrdenesDelUsuario(userDetails.getUsername()));
    }
}
