package com.levelupgamer.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LoginRequest {

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no es válido")
    @jakarta.validation.constraints.Size(max = 100)
    private String correo;

    @NotBlank(message = "La contraseña es obligatoria")
    @jakarta.validation.constraints.Size(max = 72)
    private String password;
}