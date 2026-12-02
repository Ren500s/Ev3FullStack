package com.levelupgamer.backend.service;

import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.dto.RegistroRequest;
import com.levelupgamer.backend.dto.LoginRequest;
import com.levelupgamer.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> buscarPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo);
    }

    public boolean existeCorreo(String correo) {
        return usuarioRepository.existsByCorreo(correo);
    }

    public void registrar(RegistroRequest request) {

        if (usuarioRepository.existsByCorreo(request.getCorreo())) {
            throw new IllegalArgumentException(
                "El correo ya está registrado");
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(request.getNombre());
        usuario.setCorreo(request.getCorreo());
        usuario.setPassword(
            passwordEncoder.encode(request.getPassword()));
        usuario.setRol(Rol.CLIENTE);

        usuarioRepository.save(usuario);
    }

    public Usuario login(LoginRequest request) {

        Usuario usuario = usuarioRepository
            .findByCorreo(request.getCorreo())
            .orElseThrow(() -> new IllegalArgumentException(
                "Correo o contraseña incorrectos"));

        if (!passwordEncoder.matches(
                request.getPassword(), usuario.getPassword())) {

            throw new IllegalArgumentException(
                "Correo o contraseña incorrectos");
        }

        return usuario;
    }
}