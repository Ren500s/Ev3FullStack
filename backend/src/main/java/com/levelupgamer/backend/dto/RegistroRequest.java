package com.levelupgamer.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegistroRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 50)
    private String nombre;

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no es válido")
    @Size(max = 100)
    private String correo;

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres")
    private String password;

    @Size(max = 12)
    private String run;
    @Size(max = 100)
    private String apellidos;
    @jakarta.validation.constraints.Past
    private java.time.LocalDate fechaNacimiento;
    @Size(max = 100)
    private String region;
    @Size(max = 100)
    private String comuna;
    @Size(max = 300)
    private String direccion;
}