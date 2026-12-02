package com.levelupgamer.backend.service;

import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.dto.UsuarioDatos;
import com.levelupgamer.backend.repository.SesionRepository;
import org.springframework.transaction.annotation.Transactional;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.dto.RegistroRequest;
import com.levelupgamer.backend.dto.LoginRequest;
import com.levelupgamer.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    private final SesionRepository sesiones;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder, SesionRepository sesiones) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.sesiones = sesiones;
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

        if (usuarioRepository.existsByCorreo(normalizar(request.getCorreo()))) {
            throw new IllegalArgumentException(
                "El correo ya está registrado");
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(request.getNombre());
        usuario.setCorreo(normalizar(request.getCorreo()));
        usuario.setPassword(
            passwordEncoder.encode(request.getPassword()));
        usuario.setRol(Rol.CLIENTE);
        usuario.setRun(request.getRun() == null ? null : request.getRun().strip().toUpperCase(Locale.ROOT));
        usuario.setApellidos(request.getApellidos());
        usuario.setFechaNacimiento(request.getFechaNacimiento());
        usuario.setRegion(request.getRegion());
        usuario.setComuna(request.getComuna());
        usuario.setDireccion(request.getDireccion());

        try {
            usuarioRepository.saveAndFlush(usuario);
        } catch (DataIntegrityViolationException error) {
            throw new IllegalArgumentException("El correo o RUN ya está registrado");
        }
    }

    public Usuario login(LoginRequest request) {

        Usuario usuario = usuarioRepository
            .findByCorreo(normalizar(request.getCorreo()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Correo o contraseña incorrectos"));

        if (!passwordEncoder.matches(
                request.getPassword(), usuario.getPassword())) {

            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Correo o contraseña incorrectos");
        }

        return usuario;
    }

    public Usuario obtener(Long id) {
        return buscarPorId(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @Transactional
    public UsuarioDatos guardar(Long id, UsuarioDatos datos, String correoActual) {
        Usuario usuario = id == null ? new Usuario() : obtener(id);
        String correo = normalizar(datos.correo());
        boolean cambioCorreo = !correo.equals(usuario.getCorreo());
        if (correoActual.equals(usuario.getCorreo()) && (cambioCorreo || datos.rol() != Rol.ADMIN)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Conserva el correo y rol de tu cuenta");
        }
        boolean cambioClave = datos.password() != null && !datos.password().isBlank();
        if (id == null && !cambioClave) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ingresa una contraseña");
        }
        if (id != null && (cambioCorreo || cambioClave)) sesiones.deleteByUsuarioId(id);
        usuario.setNombre(datos.nombre().strip());
        usuario.setCorreo(correo);
        usuario.setRol(datos.rol());
        usuario.setRun(datos.run() == null || datos.run().isBlank() ? null : datos.run().strip().toUpperCase(Locale.ROOT));
        usuario.setApellidos(datos.apellidos());
        usuario.setFechaNacimiento(datos.fechaNacimiento());
        usuario.setRegion(datos.region());
        usuario.setComuna(datos.comuna());
        usuario.setDireccion(datos.direccion());
        if (cambioClave) usuario.setPassword(passwordEncoder.encode(datos.password()));
        try {
            return UsuarioDatos.desde(usuarioRepository.saveAndFlush(usuario));
        } catch (DataIntegrityViolationException error) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo o RUN ya está registrado");
        }
    }

    @Transactional
    public void eliminar(Long id, String correoActual) {
        Usuario usuario = obtener(id);
        if (correoActual.equals(usuario.getCorreo())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes eliminar tu propia cuenta");
        }
        sesiones.deleteByUsuarioId(id);
        usuarioRepository.delete(usuario);
        try {
            usuarioRepository.flush();
        } catch (DataIntegrityViolationException error) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El usuario tiene órdenes registradas");
        }
    }

    private String normalizar(String correo) {
        return correo.strip().toLowerCase(Locale.ROOT);
    }
}
