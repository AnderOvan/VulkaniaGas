package com.Vulkania.ev3.vulkanIA.service;

import com.Vulkania.ev3.vulkanIA.dto.LoginDTO;
import com.Vulkania.ev3.vulkanIA.dto.RegistroDTO;
import com.Vulkania.ev3.vulkanIA.model.Usuario;
import com.Vulkania.ev3.vulkanIA.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UsuarioServiceTest {

    private UsuarioRepository repo;
    private PasswordEncoder encoder;
    private UsuarioService servicio;

    @BeforeEach
    void preparar() {
        repo = mock(UsuarioRepository.class);
        encoder = mock(PasswordEncoder.class);
        servicio = new UsuarioService(repo, encoder);
    }

    private Usuario usuario(Long id, String rol, String estado) {
        Usuario u = new Usuario();
        u.setId(id);
        u.setNombre("Usuario " + id);
        u.setEmail("u" + id + "@vulkania.cl");
        u.setPassword("hash");
        u.setRol(rol);
        u.setEstado(estado);
        return u;
    }

    private RegistroDTO registro(String rut, String email, String password) {
        RegistroDTO dto = new RegistroDTO();
        dto.setNombre("Ana Pérez");
        dto.setRut(rut);
        dto.setEmail(email);
        dto.setPassword(password);
        return dto;
    }

    @Test
    void validaDigitoVerificadorDelRut() {
        assertTrue(UsuarioService.rutValido("123456785"));
        assertTrue(UsuarioService.rutValido("111111111"));
        assertFalse(UsuarioService.rutValido("123456786"));
        assertFalse(UsuarioService.rutValido("12.345.678-5"));
    }

    @Test
    void registroConRutInvalidoSeRechaza() {
        assertThrows(IllegalArgumentException.class,
                () -> servicio.registrar(registro("123456786", "ana@correo.cl", "abc123")));
        verify(repo, never()).save(any());
    }

    @Test
    void registroConContrasenaCortaSeRechaza() {
        assertThrows(IllegalArgumentException.class,
                () -> servicio.registrar(registro("123456785", "ana@correo.cl", "123")));
    }

    @Test
    void registroConCorreoRepetidoSeRechaza() {
        when(repo.findByEmail("ana@correo.cl")).thenReturn(Optional.of(usuario(99L, "CLIENTE", "ACTIVO")));
        assertThrows(IllegalStateException.class,
                () -> servicio.registrar(registro("123456785", "ana@correo.cl", "abc123")));
    }

    @Test
    void registroValidoCreaUnClienteActivo() {
        when(encoder.encode("abc123")).thenReturn("hash");
        when(repo.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

        Usuario creado = servicio.registrar(registro("123456785", "Ana@Correo.cl", "abc123"));

        assertEquals("CLIENTE", creado.getRol());
        assertEquals("ACTIVO", creado.getEstado());
        assertEquals("ana@correo.cl", creado.getEmail());
    }

    @Test
    void loginDeCuentaInactivaSeBloquea() {
        Usuario inactivo = usuario(5L, "CLIENTE", "INACTIVO");
        when(repo.findByEmail("u5@vulkania.cl")).thenReturn(Optional.of(inactivo));
        when(encoder.matches("abc123", "hash")).thenReturn(true);

        LoginDTO dto = new LoginDTO();
        dto.setEmail("u5@vulkania.cl");
        dto.setPassword("abc123");

        RuntimeException error = assertThrows(RuntimeException.class, () -> servicio.login(dto));
        assertTrue(error.getMessage().contains("inactiva"));
    }

    @Test
    void noSePuedeEliminarAlUnicoAdminActivo() {
        when(repo.findById(1L)).thenReturn(Optional.of(usuario(1L, "ADMIN", "ACTIVO")));
        when(repo.countByRolAndEstado("ADMIN", "ACTIVO")).thenReturn(1L);

        assertThrows(IllegalStateException.class, () -> servicio.eliminar(1L));
        verify(repo, never()).delete(any());
    }

    @Test
    void noSePuedeDesactivarAlUnicoAdminActivo() {
        when(repo.findById(1L)).thenReturn(Optional.of(usuario(1L, "ADMIN", "ACTIVO")));
        when(repo.countByRolAndEstado("ADMIN", "ACTIVO")).thenReturn(1L);

        assertThrows(IllegalStateException.class, () -> servicio.cambiarEstado(1L, "INACTIVO"));
    }

    @Test
    void conOtroAdminActivoSiSePuedeEliminar() {
        Usuario admin = usuario(1L, "ADMIN", "ACTIVO");
        when(repo.findById(1L)).thenReturn(Optional.of(admin));
        when(repo.countByRolAndEstado("ADMIN", "ACTIVO")).thenReturn(2L);

        servicio.eliminar(1L);

        verify(repo).delete(admin);
    }
}
