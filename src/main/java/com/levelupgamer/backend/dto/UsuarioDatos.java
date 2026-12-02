package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record UsuarioDatos(Long id, @NotBlank @Size(max = 50) String nombre,
    @NotBlank @Email @Size(max = 100) String correo, @NotNull Rol rol,
    @Size(max = 12) String run, @Size(max = 100) String apellidos,
    @Past LocalDate fechaNacimiento, @Size(max = 100) String region,
    @Size(max = 100) String comuna, @Size(max = 300) String direccion,
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY)
    @Size(min = 4, max = 10)
    @io.swagger.v3.oas.annotations.media.Schema(accessMode = io.swagger.v3.oas.annotations.media.Schema.AccessMode.WRITE_ONLY)
    String password) {
    public static UsuarioDatos desde(Usuario usuario) {
        return new UsuarioDatos(usuario.getId(), usuario.getNombre(), usuario.getCorreo(), usuario.getRol(),
            usuario.getRun(), usuario.getApellidos(), usuario.getFechaNacimiento(), usuario.getRegion(),
            usuario.getComuna(), usuario.getDireccion(), null);
    }
}
