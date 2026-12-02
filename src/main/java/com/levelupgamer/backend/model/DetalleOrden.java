package com.levelupgamer.backend.model;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class DetalleOrden {
    private String productoId;
    private String nombre;
    private int precio;
    private int cantidad;
}
