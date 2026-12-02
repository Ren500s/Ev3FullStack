package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.ProductoDatos;
import com.levelupgamer.backend.model.Producto;
import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.repository.CategoriaRepository;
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
    private final CategoriaRepository categorias;

    public ProductoService(ProductoRepository productos, CategoriaRepository categorias) {
        this.productos = productos;
        this.categorias = categorias;
    }

    public List<ProductoDatos> listar() {
        return productos.findAllByActivoTrue(Sort.by("nombre")).stream().map(ProductoDatos::desde).toList();
    }

    public ProductoDatos buscar(String id) {
        return ProductoDatos.desde(productos.findByIdAndActivoTrue(id).orElseThrow(this::noEncontrado));
    }

    @Transactional
    public ProductoDatos crear(ProductoDatos datos) {
        Producto producto = new Producto();
        producto.setId(UUID.randomUUID().toString());
        aplicar(producto, datos);
        return ProductoDatos.desde(productos.save(producto));
    }

    @Transactional
    public ProductoDatos actualizar(String id, ProductoDatos datos) {
        Producto producto = bloquear(id);
        aplicar(producto, datos);
        return ProductoDatos.desde(producto);
    }

    @Transactional
    public void eliminar(String id) {
        bloquear(id).setActivo(false);
    }

    Producto bloquear(String id) {
        return productos.findOneByIdAndActivoTrue(id).orElseThrow(this::noEncontrado);
    }

    @Transactional
    public void importar(ProductoDatos[] catalogo) {
        if (productos.count() != 0) return;
        for (ProductoDatos datos : catalogo) {
            Producto producto = new Producto();
            producto.setId(datos.id());
            aplicar(producto, datos);
            productos.save(producto);
        }
    }

    private void aplicar(Producto producto, ProductoDatos datos) {
        datos.aplicar(producto);
        String nombre = datos.categoria().strip();
        producto.setCategoria(categorias.findById(nombre).orElseGet(() -> categorias.save(new Categoria(nombre))));
    }

    private ResponseStatusException noEncontrado() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado");
    }
}
