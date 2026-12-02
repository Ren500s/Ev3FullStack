package com.levelupgamer.backend.repository;

import com.levelupgamer.backend.model.Producto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.domain.Sort;
import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, String> {
    List<Producto> findAllByActivoTrue(Sort orden);
    Optional<Producto> findByIdAndActivoTrue(String id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Producto> findOneByIdAndActivoTrue(String id);
}
