package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Orden;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public record OrdenDatos(Long id, String cliente, String correo, Instant fecha, String direccion,
                         long total, String estado, List<Linea> productos) {
    public record Linea(String nombre, int precio, int cantidad) {}
    public record Compra(@NotBlank @Size(max = 50) String nombre, @Size(max = 100) String apellidos,
        @Size(max = 300) String direccion, @NotEmpty @Size(max = 100) List<@NotNull @Valid Item> productos) {}
    public record Item(@NotBlank String id, @NotNull @Positive Integer cantidad) {}

    public static OrdenDatos desde(Orden orden) {
        return new OrdenDatos(orden.getId(), orden.getCliente(), orden.getCorreo(), orden.getFecha(), orden.getDireccion(),
            orden.getTotal(), orden.getEstado(), orden.getProductos().stream()
                .map(item -> new Linea(item.getNombre(), item.getPrecio(), item.getCantidad())).toList());
    }
}
