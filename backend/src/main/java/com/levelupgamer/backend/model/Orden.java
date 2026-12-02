package com.levelupgamer.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ordenes")
@Getter
@Setter
public class Orden {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Usuario usuario;

    private String cliente;
    private String correo;
    private Instant fecha;

    @Column(length = 300)
    private String direccion;

    private long total;
    private String estado;

    @ElementCollection
    @CollectionTable(name = "detalle_orden", joinColumns = @JoinColumn(name = "orden_id"))
    private List<DetalleOrden> productos = new ArrayList<>();
}
