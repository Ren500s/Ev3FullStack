package com.levelupgamer.backend;

import com.levelupgamer.backend.dto.UsuarioDatos;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.repository.UsuarioRepository;
import com.levelupgamer.backend.service.UsuarioService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.ObjectMapper;
import java.security.SecureRandom;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:levelup;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class BackendApplicationTests {
    private static final String API = "/api/v1";
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UsuarioService usuarios;
    @Autowired UsuarioRepository repositorio;

    @DynamicPropertySource
    static void configurarClave(DynamicPropertyRegistry propiedades) {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        String clave = Base64.getEncoder().encodeToString(bytes);
        propiedades.add("jwt.secret", () -> clave);
    }

    @Test
    void registroCorsPerfilRenovacionYSalida() throws Exception {
        mvc.perform(options(API + "/auth/registro")
                .header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "Content-Type"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
        mvc.perform(post(API + "/auth/registro").contentType("application/json").content("{}"))
            .andExpect(status().isBadRequest());
        registrar("cuenta@gmail.com");
        var guardado = repositorio.findByCorreo("cuenta@gmail.com").orElseThrow();
        assertThat(guardado.getRol()).isEqualTo(Rol.CLIENTE);
        assertThat(guardado.getPassword()).startsWith("$2");
        mvc.perform(get(API + "/usuarios/perfil")).andExpect(status().isUnauthorized());

        var acceso = login("cuenta@gmail.com").andExpect(status().isOk()).andReturn().getResponse();
        assertThat(acceso.getHeader("Set-Cookie")).contains("HttpOnly", "Secure", "SameSite=Strict");
        mvc.perform(get(API + "/usuarios/perfil").header("Authorization", bearer(acceso.getContentAsString())))
            .andExpect(status().isOk()).andExpect(jsonPath("$.rol").value("CLIENTE"))
            .andExpect(jsonPath("$.password").doesNotExist());
        assertThat(acceso.getHeader("Set-Cookie")).contains("Path=/api/v1/auth");
        Cookie anterior = cookie(acceso.getHeader("Set-Cookie"));
        mvc.perform(post(API + "/auth/renovar").cookie(anterior)).andExpect(status().isBadRequest());
        var renovado = mvc.perform(post(API + "/auth/renovar").cookie(anterior).header("X-Sesion", "web"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.token").isString()).andReturn().getResponse();
        mvc.perform(post(API + "/auth/renovar").cookie(anterior).header("X-Sesion", "web"))
            .andExpect(status().isUnauthorized());
        String jwtNuevo = bearer(renovado.getContentAsString());
        assertThat(jwtNuevo).isNotEqualTo(bearer(acceso.getContentAsString()));
        mvc.perform(get(API + "/usuarios/perfil").header("Authorization", jwtNuevo))
            .andExpect(status().isOk());
        Cookie nueva = cookie(renovado.getHeader("Set-Cookie"));
        mvc.perform(post(API + "/auth/salir").cookie(nueva).header("X-Sesion", "web"))
            .andExpect(status().isNoContent());
        mvc.perform(get(API + "/usuarios/perfil").header("Authorization", jwtNuevo))
            .andExpect(status().isUnauthorized());
        mvc.perform(post(API + "/auth/renovar").cookie(nueva).header("X-Sesion", "web"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void permisosCrudYCompraConPrecioDelServidor() throws Exception {
        crearUsuario("admin@gmail.com", Rol.ADMIN);
        crearUsuario("vendedor@gmail.com", Rol.VENDEDOR);
        registrar("cliente@gmail.com");
        String admin = acceso("admin@gmail.com");
        String vendedor = acceso("vendedor@gmail.com");
        String cliente = acceso("cliente@gmail.com");

        String datos = """
            {"nombre":"Control","precio":19990,"stock":3,"categoria":"Accesorios"}
            """;
        mvc.perform(post(API + "/productos").header("Authorization", vendedor)
                 .contentType("application/json").content(datos)).andExpect(status().isForbidden());
        mvc.perform(get(API + "/usuarios").header("Authorization", cliente)).andExpect(status().isForbidden());
        mvc.perform(get(API + "/usuarios").header("Authorization", admin)).andExpect(status().isOk());
        String cuenta = """
            {"nombre":"Temporal","correo":"temporal@gmail.com","password":"prueba123","rol":"CLIENTE"}
            """;
        var nuevaCuenta = mvc.perform(post(API + "/usuarios").header("Authorization", admin)
                .contentType("application/json").content(cuenta)).andExpect(status().isCreated())
            .andExpect(jsonPath("$.password").doesNotExist()).andReturn().getResponse().getContentAsString();
        String usuarioId = json.readTree(nuevaCuenta).get("id").asText();
        mvc.perform(put(API + "/usuarios/" + usuarioId).header("Authorization", admin)
                .contentType("application/json").content(cuenta.replace("Temporal", "Cuenta editada")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.nombre").value("Cuenta editada"));
        mvc.perform(delete(API + "/usuarios/" + usuarioId).header("Authorization", admin))
            .andExpect(status().isNoContent());
        mvc.perform(get(API + "/usuarios/" + usuarioId).header("Authorization", admin))
            .andExpect(status().isNotFound());
        var creado = mvc.perform(post(API + "/productos").header("Authorization", admin)
                .contentType("application/json").content(datos)).andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        String id = json.readTree(creado).get("id").asText();
        mvc.perform(put(API + "/productos/" + id).header("Authorization", admin)
                .contentType("application/json").content(datos.replace("19990", "20000")))
            .andExpect(status().isOk());
        String compra = """
            {"nombre":"Cliente","productos":[{"id":"%s","cantidad":2}]}
            """.formatted(id);
        var comprada = mvc.perform(post(API + "/ordenes").header("Authorization", cliente)
                .contentType("application/json").content(compra)).andExpect(status().isCreated())
            .andExpect(jsonPath("$.total").value(40000)).andReturn().getResponse().getContentAsString();
        String orden = json.readTree(comprada).get("id").asText();
        mvc.perform(post(API + "/ordenes").header("Authorization", cliente)
                .contentType("application/json").content(compra)).andExpect(status().isConflict());
        mvc.perform(get(API + "/productos/" + id)).andExpect(status().isOk()).andExpect(jsonPath("$.stock").value(1));
        mvc.perform(get(API + "/ordenes/" + orden).header("Authorization", vendedor)).andExpect(status().isOk());
        mvc.perform(get(API + "/ordenes/" + orden).header("Authorization", cliente)).andExpect(status().isForbidden());
        mvc.perform(get(API + "/ordenes/propias/" + orden).header("Authorization", cliente)).andExpect(status().isOk());
        mvc.perform(delete(API + "/productos/" + id).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(get(API + "/productos/" + id)).andExpect(status().isNotFound());
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/api/v1/productos'].post").exists());

        Long idAdmin = repositorio.findByCorreo("admin@gmail.com").orElseThrow().getId();
        String cambioPropio = """
            {"nombre":"Admin actualizado","correo":"admin.actualizado@gmail.com","rol":"ADMIN"}
            """;
        mvc.perform(put(API + "/usuarios/" + idAdmin).header("Authorization", admin)
                .contentType("application/json").content(cambioPropio)).andExpect(status().isOk());
        mvc.perform(get(API + "/usuarios/perfil").header("Authorization", admin))
            .andExpect(status().isOk()).andExpect(jsonPath("$.correo").value("admin.actualizado@gmail.com"));
        mvc.perform(delete(API + "/usuarios/" + idAdmin).header("Authorization", admin))
            .andExpect(status().isNoContent());
        mvc.perform(get(API + "/usuarios/perfil").header("Authorization", admin))
            .andExpect(status().isUnauthorized());
    }

    private void registrar(String correo) throws Exception {
        mvc.perform(post(API + "/auth/registro").contentType("application/json").content("""
            {"nombre":"Cliente","correo":"%s","password":"prueba123","rol":"ADMIN"}
            """.formatted(correo))).andExpect(status().isCreated());
    }

    private void crearUsuario(String correo, Rol rol) {
        usuarios.guardar(null, new UsuarioDatos(null, "Prueba", correo, rol, null, null,
            null, null, null, null, "prueba123"));
    }

    private ResultActions login(String correo) throws Exception {
        return mvc.perform(post(API + "/auth/login").header("X-Sesion", "web")
            .contentType("application/json").content("""
                {"correo":"%s","password":"prueba123"}
                """.formatted(correo)));
    }

    private String acceso(String correo) throws Exception {
        return bearer(login(correo).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    private String bearer(String cuerpo) {
        return "Bearer " + json.readTree(cuerpo).get("token").asText();
    }

    private Cookie cookie(String encabezado) {
        String par = encabezado.split(";", 2)[0];
        return new Cookie("sesionLevelUp", par.substring(par.indexOf('=') + 1));
    }
}
