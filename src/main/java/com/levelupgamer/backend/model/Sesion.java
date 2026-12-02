package com.levelupgamer.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;

@Entity
@Table(name = "sesiones")
@Getter
@Setter
public class Sesion {
    @Id
    private String huella;

    @ManyToOne(optional = false)
    private Usuario usuario;

    @Column(nullable = false)
    private Instant vencimiento;
}
