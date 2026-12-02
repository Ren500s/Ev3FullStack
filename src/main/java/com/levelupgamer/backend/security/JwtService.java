package com.levelupgamer.backend.security;

import com.levelupgamer.backend.model.Usuario;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    private SecretKey obtenerClave() {
        byte[] bytes = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(bytes);
    }

    public String generarToken(Usuario usuario, String familia) {

        return Jwts.builder()
                .subject(usuario.getId().toString())
                .claim("rol", usuario.getRol().name())
                .claim("sesion", familia)
                .id(UUID.randomUUID().toString())
                .issuedAt(new Date())
                .expiration(new Date(
                    System.currentTimeMillis() + expiration))
                .signWith(obtenerClave(), Jwts.SIG.HS256)
                .compact();
    }

    private Claims extraerClaims(String token) {

        return Jwts.parser()
                .verifyWith(obtenerClave())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public Optional<Acceso> extraerAcceso(String token) {
        try {
            Claims datos = extraerClaims(token);
            String familia = datos.get("sesion", String.class);
            if (familia == null) return Optional.empty();
            return Optional.of(new Acceso(Long.valueOf(datos.getSubject()), familia));
        } catch (JwtException | IllegalArgumentException error) {
            return Optional.empty();
        }
    }

    public record Acceso(Long id, String familia) {}
}
