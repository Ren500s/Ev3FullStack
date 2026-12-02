package com.levelupgamer.backend.service;

import com.levelupgamer.backend.model.Sesion;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.repository.SesionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class SesionService {
    public static final Duration DURACION = Duration.ofDays(7);
    private final SesionRepository repositorio;
    private final SecureRandom azar = new SecureRandom();

    public SesionService(SesionRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Transactional
    public String crear(Usuario usuario) {
        repositorio.deleteByVencimientoBefore(Instant.now());
        return guardar(usuario, Instant.now().plus(DURACION));
    }

    @Transactional
    public Renovacion renovar(String token) {
        String huella = calcularHuella(token);
        Sesion anterior = repositorio.findById(huella).orElseThrow(this::sesionInvalida);
        if (!anterior.getVencimiento().isAfter(Instant.now()) || repositorio.consumir(huella) != 1) {
            throw sesionInvalida();
        }
        return new Renovacion(anterior.getUsuario(), guardar(anterior.getUsuario(), anterior.getVencimiento()));
    }

    @Transactional
    public void cerrar(String token) {
        if (token != null) repositorio.consumir(calcularHuella(token));
    }

    private String guardar(Usuario usuario, Instant vencimiento) {
        byte[] bytes = new byte[32];
        azar.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Sesion sesion = new Sesion();
        sesion.setHuella(calcularHuella(token));
        sesion.setUsuario(usuario);
        sesion.setVencimiento(vencimiento);
        repositorio.save(sesion);
        return token;
    }

    private String calcularHuella(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{43}")) throw sesionInvalida();
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                .digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException(error);
        }
    }

    private ResponseStatusException sesionInvalida() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesion vencida o invalida");
    }

    public record Renovacion(Usuario usuario, String token) {}
}
