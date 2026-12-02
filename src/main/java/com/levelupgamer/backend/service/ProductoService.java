package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.ProductoDatos;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Sort;
import java.util.List;
import java.util.UUID;

@Service
public class ProductoService {
    private final ProductoRepository productos;

    public ProductoService(ProductoRepository productos) {
        this.productos = productos;
    }

    public List<ProductoDatos> listar() {
        return productos.findAll(Sort.by("nombre")).stream().map(ProductoDatos::desde).toList();
    }

    public ProductoDatos buscar(String id) {
        return ProductoDatos.desde(productos.findById(id).orElseThrow(this::noEncontrado));
    }

    @Transactional
    public ProductoDatos crear(ProductoDatos datos) {
        Producto producto = new Producto();
        producto.setId(UUID.randomUUID().toString());
        datos.aplicar(producto);
        return ProductoDatos.desde(productos.save(producto));
    }

    @Transactional
    public ProductoDatos actualizar(String id, ProductoDatos datos) {
        Producto producto = bloquear(id);
        datos.aplicar(producto);
        return ProductoDatos.desde(producto);
    }

    @Transactional
    public void eliminar(String id) {
        productos.delete(bloquear(id));
    }

    Producto bloquear(String id) {
        return productos.findOneById(id).orElseThrow(this::noEncontrado);
    }

    private ResponseStatusException noEncontrado() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado");
    }
}
