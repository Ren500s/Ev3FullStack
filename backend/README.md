# Level-Up Gamer · Backend

API REST v1 para la Evaluación Parcial 3 de DSY1104. Requiere Java 21 y MySQL 8.4. Configura `DB_PASSWORD` y `JWT_SECRET` en la consola antes de arrancar. El secreto JWT se proporciona como Base64 de al menos 32 bytes aleatorios.

```powershell
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

Swagger está en http://localhost:8080/swagger-ui/index.html. El recurso OpenAPI está en http://localhost:8080/v3/api-docs.

Consulta `GUIA_ESTUDIO.md` en la entrega para la configuración completa, los permisos y la demostración.
