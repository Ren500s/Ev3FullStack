package com.levelupgamer.backend.dto;

import lombok.Getter;
import lombok.AllArgsConstructor;

@Getter
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private String nombre;
    private String correo;
    private String rol;
}