package com.levelupgamer.backend.config;

import com.levelupgamer.backend.dto.ProductoDatos;
import com.levelupgamer.backend.dto.UsuarioDatos;
import com.levelupgamer.backend.service.ProductoService;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.service.UsuarioService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.Locale;
import tools.jackson.databind.ObjectMapper;

@Configuration
public class DatosIniciales {
    @Bean
    ApplicationRunner cargarDatos(ProductoService productos, UsuarioService usuarios, ObjectMapper json,
            @Value("${CARGAR_CATALOGO:false}") boolean cargarCatalogo,
            @Value("${ADMIN_CORREO:}") String correo,
            @Value("${ADMIN_PASSWORD:}") String clave) {
        return argumentos -> {
            if (cargarCatalogo) {
                try (var archivo = getClass().getResourceAsStream("/catalogo.json")) {
                    productos.importar(json.readValue(archivo, ProductoDatos[].class));
                }
            }
            String correoAdmin = correo.strip().toLowerCase(Locale.ROOT);
            if (!correoAdmin.isEmpty() && !clave.isBlank() && !usuarios.existeCorreo(correoAdmin)) {
                usuarios.guardar(null, new UsuarioDatos(null, "Administrador", correoAdmin, Rol.ADMIN,
                    null, null, null, null, null, null, clave), "");
            }
        };
    }
}
