package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.RegistroRequest;
import com.levelupgamer.backend.dto.LoginRequest;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    public AuthController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/registro")
    public ResponseEntity<String> registrar(
            @Valid @RequestBody RegistroRequest request) {

        try {
            usuarioService.registrar(request);

            return ResponseEntity.status(201)
                .body("Usuario registrado correctamente");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(
            @Valid @RequestBody LoginRequest request) {

        try {
            Usuario usuario = usuarioService.login(request);

            return ResponseEntity.ok(
                "Bienvenido " + usuario.getNombre());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(401)
                .body(e.getMessage());
        }
    }
}