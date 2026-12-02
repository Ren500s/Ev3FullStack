package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.ProductoDatos;
import com.levelupgamer.backend.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/productos")
public class ProductoController {
    private final ProductoService productos;

    public ProductoController(ProductoService productos) {
        this.productos = productos;
    }

    @Operation(summary = "Listar el catalogo")
    @GetMapping
    public List<ProductoDatos> listar() {
        return productos.listar();
    }

    @Operation(summary = "Consultar un producto")
    @GetMapping("/{id}")
    public ProductoDatos buscar(@PathVariable String id) {
        return productos.buscar(id);
    }

    @Operation(summary = "Crear producto (ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoDatos crear(@Valid @RequestBody ProductoDatos datos) {
        return productos.crear(datos);
    }

    @Operation(summary = "Actualizar producto (ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    @PutMapping("/{id}")
    public ProductoDatos actualizar(@PathVariable String id, @Valid @RequestBody ProductoDatos datos) {
        return productos.actualizar(id, datos);
    }

    @Operation(summary = "Eliminar producto (ADMIN)", security = @SecurityRequirement(name = "bearerAuth"))
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable String id) {
        productos.eliminar(id);
    }
}
