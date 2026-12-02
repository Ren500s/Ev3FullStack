package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.UsuarioDatos;
import com.levelupgamer.backend.service.UsuarioService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@SecurityRequirement(name = "bearerAuth")
public class UsuarioController {
    private final UsuarioService usuarios;

    public UsuarioController(UsuarioService usuarios) {
        this.usuarios = usuarios;
    }

    @GetMapping("/perfil")
    public UsuarioDatos obtenerPerfil(Authentication autenticacion) {
        return usuarios.buscarPorCorreo(autenticacion.getName()).map(UsuarioDatos::desde)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @GetMapping
    public List<UsuarioDatos> listar() {
        return usuarios.listarUsuarios().stream().map(UsuarioDatos::desde).toList();
    }

    @GetMapping("/{id}")
    public UsuarioDatos buscar(@PathVariable Long id) {
        return UsuarioDatos.desde(usuarios.obtener(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioDatos crear(@Valid @RequestBody UsuarioDatos datos, Authentication autenticacion) {
        return usuarios.guardar(null, datos, autenticacion.getName());
    }

    @PutMapping("/{id}")
    public UsuarioDatos actualizar(@PathVariable Long id, @Valid @RequestBody UsuarioDatos datos,
                                    Authentication autenticacion) {
        return usuarios.guardar(id, datos, autenticacion.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id, Authentication autenticacion) {
        usuarios.eliminar(id, autenticacion.getName());
    }
}
