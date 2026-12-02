package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.OrdenDatos;
import com.levelupgamer.backend.model.*;
import com.levelupgamer.backend.repository.OrdenRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.List;
import java.util.TreeMap;

@Service
public class OrdenService {
    private final OrdenRepository ordenes;
    private final ProductoService productos;
    private final UsuarioService usuarios;

    public OrdenService(OrdenRepository ordenes, ProductoService productos, UsuarioService usuarios) {
        this.ordenes = ordenes;
        this.productos = productos;
        this.usuarios = usuarios;
    }

    @Transactional
    public OrdenDatos comprar(OrdenDatos.Compra datos, String correo) {
        Usuario usuario = usuarios.buscarPorCorreo(correo)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Orden orden = new Orden();
        orden.setUsuario(usuario);
        orden.setCorreo(correo);
        orden.setCliente((datos.nombre() + " " + (datos.apellidos() == null ? "" : datos.apellidos())).strip());
        orden.setDireccion(datos.direccion());
        orden.setFecha(Instant.now());
        orden.setEstado("Pendiente");

        var cantidades = new TreeMap<String, Integer>();
        try {
            for (var item : datos.productos()) cantidades.merge(item.id(), item.cantidad(), Math::addExact);
            long total = 0;
            for (var item : cantidades.entrySet()) {
                Producto producto = productos.bloquear(item.getKey());
                int cantidad = item.getValue();
                if (cantidad > producto.getStock()) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock insuficiente para " + producto.getNombre());
                }
                producto.setStock(producto.getStock() - cantidad);
                orden.getProductos().add(new DetalleOrden(producto.getId(), producto.getNombre(), producto.getPrecio(), cantidad));
                total = Math.addExact(total, (long) producto.getPrecio() * cantidad);
            }
            orden.setTotal(total);
        } catch (ArithmeticException error) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cantidad o total fuera de rango");
        }
        return OrdenDatos.desde(ordenes.save(orden));
    }

    @Transactional(readOnly = true)
    public List<OrdenDatos> listar() {
        return ordenes.findAll(Sort.by(Sort.Direction.DESC, "id")).stream().map(OrdenDatos::desde).toList();
    }

    @Transactional(readOnly = true)
    public OrdenDatos obtener(Long id, String correo) {
        Orden orden = ordenes.findById(id)
            .filter(item -> correo == null || item.getUsuario().getCorreo().equals(correo))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Orden no encontrada"));
        return OrdenDatos.desde(orden);
    }
}
