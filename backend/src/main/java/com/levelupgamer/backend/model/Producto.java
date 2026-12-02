package com.levelupgamer.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "productos")
@Getter
@Setter
public class Producto {
    @Id
    @Column(length = 40)
    private String id;
    @Column(nullable = false)
    private String nombre;
    private int precio;
    private int stock;
    private Integer stockCritico;
    @ManyToOne(optional = false)
    @JoinColumn(name = "categoria_nombre", nullable = false)
    private Categoria categoria;
    @Column(nullable = false, columnDefinition = "boolean default true")
    private boolean activo = true;
    @Column(length = 1000)
    private String descripcion;
    @Column(length = 500)
    private String imagen;
}
