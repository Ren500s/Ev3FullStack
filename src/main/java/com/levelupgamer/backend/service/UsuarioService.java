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
import java.time.LocalDate;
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

        validarRun(request.getRun());
        if (request.getFechaNacimiento() != null && request.getFechaNacimiento().isAfter(LocalDate.now().minusYears(18))) {
            throw new IllegalArgumentException("Debes tener al menos 18 años");
        }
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
        usuario.setRun(normalizarRun(request.getRun()));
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
        try {
            validarRun(datos.run());
        } catch (IllegalArgumentException error) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, error.getMessage());
        }
        usuario.setRun(normalizarRun(datos.run()));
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

    private String normalizarRun(String run) {
        return run == null || run.isBlank() ? null : run.strip().toUpperCase(Locale.ROOT);
    }

    private void validarRun(String valor) {
        String run = normalizarRun(valor);
        if (run == null) return;
        if (!run.matches("[0-9]{6,8}[0-9K]")) {
            throw new IllegalArgumentException("Ingresa un RUN válido sin puntos ni guion");
        }
        int suma = 0;
        for (int indice = run.length() - 2, factor = 2; indice >= 0; indice--, factor = factor == 7 ? 2 : factor + 1) {
            suma += Character.digit(run.charAt(indice), 10) * factor;
        }
        int digito = 11 - suma % 11;
        char esperado = digito == 11 ? '0' : digito == 10 ? 'K' : Character.forDigit(digito, 10);
        if (run.charAt(run.length() - 1) != esperado) {
            throw new IllegalArgumentException("El dígito verificador del RUN es inválido");
        }
    }

    private String normalizar(String correo) {
        return correo.strip().toLowerCase(Locale.ROOT);
    }
}
