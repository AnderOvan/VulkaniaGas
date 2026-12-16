package com.Vulkania.ev3.vulkanIA;

import com.Vulkania.ev3.vulkanIA.config.JwtUtil;
import org.junit.jupiter.api.Test;

import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String SECRETO = "clave-de-prueba-de-mas-de-32-caracteres-123456";

    @Test
    void tokenValidoDevuelveEmailYRol() {
        JwtUtil jwt = new JwtUtil(SECRETO, 60);
        String[] datos = jwt.validarYExtraer(jwt.generarToken("admin@vulkania.cl", "ADMIN"));
        assertNotNull(datos);
        assertEquals("admin@vulkania.cl", datos[0]);
        assertEquals("ADMIN", datos[1]);
    }

    @Test
    void tokenVencidoEsRechazado() {
        JwtUtil jwt = new JwtUtil(SECRETO, -10);
        assertNull(jwt.validarYExtraer(jwt.generarToken("a@b.cl", "ADMIN")));
    }

    @Test
    void tokenFirmadoConOtraClaveEsRechazado() {
        String token = new JwtUtil(SECRETO, 60).generarToken("a@b.cl", "ADMIN");
        assertNull(new JwtUtil("otra-clave-totalmente-distinta-de-32-caracteres", 60).validarYExtraer(token));
    }

    @Test
    void tokenAdulteradoEsRechazado() {
        JwtUtil jwt = new JwtUtil(SECRETO, 60);
        String[] partes = jwt.generarToken("a@b.cl", "CLIENTE").split("\\.");
        String payloadFalso = Base64.getUrlEncoder().withoutPadding()
                .encodeToString("{\"sub\":\"a@b.cl\",\"rol\":\"ADMIN\",\"exp\":9999999999}".getBytes());
        assertNull(jwt.validarYExtraer(partes[0] + "." + payloadFalso + "." + partes[2]));
    }
}
