package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.OrdenDatos;
import com.levelupgamer.backend.service.OrdenService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/ordenes")
@SecurityRequirement(name = "bearerAuth")
public class OrdenController {
    private final OrdenService ordenes;

    public OrdenController(OrdenService ordenes) {
        this.ordenes = ordenes;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenDatos comprar(@Valid @RequestBody OrdenDatos.Compra datos, Authentication autenticacion) {
        return ordenes.comprar(datos, autenticacion.getName());
    }

    @GetMapping
    public List<OrdenDatos> listar() {
        return ordenes.listar();
    }

    @GetMapping("/{id}")
    public OrdenDatos obtener(@PathVariable Long id) {
        return ordenes.obtener(id, null);
    }

    @GetMapping("/propias/{id}")
    public OrdenDatos comprobante(@PathVariable Long id, Authentication autenticacion) {
        return ordenes.obtener(id, autenticacion.getName());
    }
}
