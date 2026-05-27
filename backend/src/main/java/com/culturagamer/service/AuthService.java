package com.culturagamer.service;

import com.culturagamer.dto.AuthResponse;
import com.culturagamer.dto.LoginRequest;
import com.culturagamer.dto.RegisterRequest;
import com.culturagamer.model.Usuario;
import com.culturagamer.repository.UsuarioRepository;
import com.culturagamer.security.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    public AuthService(UsuarioRepository usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtils jwtUtils) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
    }

    public AuthResponse registrar(RegisterRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("El nombre de usuario ya está en uso");
        }
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("El email ya está registrado");
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setEmail(request.getEmail());
        usuario.setNombre(request.getNombre());
        // ¡Nunca guardar la contraseña en texto plano!
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setRol(Usuario.Rol.USER);

        usuarioRepository.save(usuario);

        String token = jwtUtils.generarToken(usuario.getUsername());
        return new AuthResponse(token, usuario.getUsername(), usuario.getEmail(),
                usuario.getNombre(), usuario.getRol().name());
    }

    public AuthResponse login(LoginRequest request) {
        // authenticate() verifica la contraseña usando el PasswordEncoder y el UserDetailsService;
        // si falla tira una excepción automáticamente
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        Usuario usuario = usuarioRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        String token = jwtUtils.generarToken(usuario.getUsername());
        return new AuthResponse(token, usuario.getUsername(), usuario.getEmail(),
                usuario.getNombre(), usuario.getRol().name());
    }
}
