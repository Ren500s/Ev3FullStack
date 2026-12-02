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

    public String generarToken(Usuario usuario) {

        return Jwts.builder()
                .subject(usuario.getId().toString())
                .claim("rol", usuario.getRol().name())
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

    public Optional<Long> extraerUsuario(String token) {
        try {
            return Optional.of(Long.valueOf(extraerClaims(token).getSubject()));
        } catch (JwtException | IllegalArgumentException error) {
            return Optional.empty();
        }
    }
}
