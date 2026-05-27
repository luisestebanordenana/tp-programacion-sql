package com.culturagamer.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Respuesta del login/register: token JWT + datos básicos del usuario.
 * El frontend guarda el token y lo manda en cada request subsiguiente.
 */
@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String username;
    private String email;
    private String nombre;
    private String rol;
}
