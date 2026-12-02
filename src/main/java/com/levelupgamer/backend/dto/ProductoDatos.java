package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Producto;
import jakarta.validation.constraints.*;

public record ProductoDatos(String id, @NotBlank @Size(max = 100) String nombre,
    @NotNull @PositiveOrZero Integer precio, @NotNull @PositiveOrZero Integer stock,
    @PositiveOrZero Integer stockCritico, @NotBlank @Size(max = 100) String categoria,
    @Size(max = 1000) String descripcion, @Size(max = 500) String imagen) {
    public static ProductoDatos desde(Producto producto) {
        return new ProductoDatos(producto.getId(), producto.getNombre(), producto.getPrecio(), producto.getStock(),
            producto.getStockCritico(), producto.getCategoria(), producto.getDescripcion(), producto.getImagen());
    }

    public void aplicar(Producto producto) {
        producto.setNombre(nombre.strip());
        producto.setPrecio(precio);
        producto.setStock(stock);
        producto.setStockCritico(stockCritico);
        producto.setCategoria(categoria.strip());
        producto.setDescripcion(descripcion);
        producto.setImagen(imagen);
    }
}
