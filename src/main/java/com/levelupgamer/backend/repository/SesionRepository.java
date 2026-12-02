package com.levelupgamer.backend.repository;

import com.levelupgamer.backend.model.Sesion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.time.Instant;

public interface SesionRepository extends JpaRepository<Sesion, String> {
    @Modifying
    @Query("delete from Sesion s where s.huella = :huella")
    int consumir(String huella);

    boolean existsByFamiliaAndUsuarioIdAndVencimientoAfter(String familia, Long id, Instant fecha);

    void deleteByVencimientoBefore(Instant fecha);
    void deleteByUsuarioId(Long id);
}
