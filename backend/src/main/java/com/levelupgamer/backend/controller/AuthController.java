package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.*;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.security.JwtService;
import com.levelupgamer.backend.service.SesionService;
import com.levelupgamer.backend.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private static final String COOKIE = "sesionLevelUp";
    private final UsuarioService usuarios;
    private final JwtService jwt;
    private final SesionService sesiones;
    private final boolean cookieSegura;

    public AuthController(UsuarioService usuarios, JwtService jwt, SesionService sesiones,
                          @Value("${app.cookie-segura}") boolean cookieSegura) {
        this.usuarios = usuarios;
        this.jwt = jwt;
        this.sesiones = sesiones;
        this.cookieSegura = cookieSegura;
    }

    @Operation(summary = "Registrar una cuenta cliente")
    @ApiResponse(responseCode = "201", description = "Cliente registrado")
    @ApiResponse(responseCode = "400", description = "Datos inválidos o duplicados")
    @PostMapping("/registro")
    public ResponseEntity<String> registrar(@Valid @RequestBody RegistroRequest datos) {
        try {
            usuarios.registrar(datos);
            return ResponseEntity.status(201).body("Usuario registrado correctamente");
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest().body(error.getMessage());
        }
    }

    @Operation(summary = "Iniciar sesion y emitir JWT")
    @ApiResponse(responseCode = "401", description = "Credenciales incorrectas")
    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest datos,
            @CookieValue(name = COOKIE, required = false) String anterior) {
        Usuario usuario = usuarios.login(datos);
        sesiones.cerrar(anterior);
        return autenticado(sesiones.crear(usuario));
    }

    @Operation(summary = "Renovar el JWT y rotar la cookie")
    @ApiResponse(responseCode = "401", description = "Cookie vencida, inválida o consumida")
    @PostMapping("/renovar")
    public ResponseEntity<LoginResponse> renovar(@CookieValue(name = COOKIE, required = false) String token,
                                                  @RequestHeader("X-Sesion") String origen) {
        return autenticado(sesiones.renovar(token));
    }

    @Operation(summary = "Revocar la sesión y sus JWT de acceso")
    @ApiResponse(responseCode = "204", description = "Sesión cerrada")
    @PostMapping("/salir")
    public ResponseEntity<Void> salir(@CookieValue(name = COOKIE, required = false) String token,
                                      @RequestHeader("X-Sesion") String origen) {
        sesiones.cerrar(token);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", 0)).build();
    }

    private ResponseEntity<LoginResponse> autenticado(SesionService.Renovacion acceso) {
        Usuario usuario = acceso.usuario();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .header(HttpHeaders.SET_COOKIE, cookie(acceso.token(), Math.max(1, acceso.restante().toSeconds())))
            .body(new LoginResponse(jwt.generarToken(usuario, acceso.familia()), usuario.getNombre(), usuario.getCorreo(),
                usuario.getRol().name()));
    }

    private String cookie(String valor, long segundos) {
        return ResponseCookie.from(COOKIE, valor).httpOnly(true).secure(cookieSegura)
            .sameSite("Strict").path("/api/v1/auth").maxAge(segundos).build().toString();
    }
}
