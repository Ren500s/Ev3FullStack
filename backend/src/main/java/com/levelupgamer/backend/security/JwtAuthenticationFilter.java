package com.levelupgamer.backend.security;

import com.levelupgamer.backend.repository.UsuarioRepository;
import com.levelupgamer.backend.repository.SesionRepository;
import java.time.Instant;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final UsuarioRepository usuarios;
    private final SesionRepository sesiones;

    public JwtAuthenticationFilter(JwtService jwt, UsuarioRepository usuarios, SesionRepository sesiones) {
        this.jwt = jwt;
        this.usuarios = usuarios;
        this.sesiones = sesiones;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest solicitud, HttpServletResponse respuesta, FilterChain cadena)
            throws ServletException, IOException {
        String encabezado = solicitud.getHeader("Authorization");
        if (encabezado != null && encabezado.startsWith("Bearer ")) {
            jwt.extraerAcceso(encabezado.substring(7))
                .filter(acceso -> sesiones.existsByFamiliaAndUsuarioIdAndVencimientoAfter(acceso.familia(), acceso.id(), Instant.now()))
                .flatMap(acceso -> usuarios.findById(acceso.id())).ifPresent(usuario -> {
                var permisos = List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getRol().name()));
                var autenticacion = new UsernamePasswordAuthenticationToken(usuario.getCorreo(), null, permisos);
                SecurityContextHolder.getContext().setAuthentication(autenticacion);
            });
        }
        cadena.doFilter(solicitud, respuesta);
    }
}
