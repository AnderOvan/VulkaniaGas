package com.Vulkania.ev3.vulkanIA.service;

import com.Vulkania.ev3.vulkanIA.model.Producto;
import com.Vulkania.ev3.vulkanIA.repository.ProductoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProductoServiceTest {

    private ProductoRepository repo;
    private ProductoService servicio;

    @BeforeEach
    void preparar() {
        repo = mock(ProductoRepository.class);
        servicio = new ProductoService(repo);
    }

    private Producto valido() {
        Producto p = new Producto();
        p.setNombre("Cilindro Gas Licuado 11kg");
        p.setDescripcion("Formato estándar");
        p.setPrecio(19990);
        p.setStock(40);
        p.setCategoria("Cilindros Completos");
        p.setPeso("11 kg");
        p.setImagen("/img/gas-11kg.png");
        return p;
    }

    @Test
    void productoValidoSeGuarda() {
        when(repo.save(any(Producto.class))).thenAnswer(inv -> inv.getArgument(0));
        Producto guardado = servicio.crear(valido());
        assertEquals(Boolean.FALSE, guardado.getDestacado());
        verify(repo).save(any(Producto.class));
    }

    @Test
    void precioNoPositivoSeRechaza() {
        Producto p = valido();
        p.setPrecio(0);
        assertThrows(IllegalArgumentException.class, () -> servicio.crear(p));
        verify(repo, never()).save(any());
    }

    @Test
    void stockNegativoSeRechaza() {
        Producto p = valido();
        p.setStock(-1);
        assertThrows(IllegalArgumentException.class, () -> servicio.crear(p));
    }

    @Test
    void categoriaInvalidaSeRechaza() {
        Producto p = valido();
        p.setCategoria("Cilindros");
        assertThrows(IllegalArgumentException.class, () -> servicio.crear(p));
    }

    @Test
    void imagenConFormatoInvalidoSeRechaza() {
        Producto p = valido();
        p.setImagen("foto.png");
        assertThrows(IllegalArgumentException.class, () -> servicio.crear(p));
    }

    @Test
    void nombreRepetidoSeRechaza() {
        Producto existente = valido();
        existente.setId(7L);
        when(repo.findByNombreIgnoreCase("Cilindro Gas Licuado 11kg")).thenReturn(Optional.of(existente));
        assertThrows(IllegalStateException.class, () -> servicio.crear(valido()));
    }

    @Test
    void editarUnProductoConsigoMismoNoEsDuplicado() {
        Producto existente = valido();
        existente.setId(7L);
        when(repo.findById(7L)).thenReturn(Optional.of(existente));
        when(repo.findByNombreIgnoreCase("Cilindro Gas Licuado 11kg")).thenReturn(Optional.of(existente));
        when(repo.save(any(Producto.class))).thenAnswer(inv -> inv.getArgument(0));

        Producto cambios = valido();
        cambios.setStock(55);

        assertEquals(55, servicio.actualizar(7L, cambios).getStock());
    }
}
