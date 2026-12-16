package com.Vulkania.ev3.vulkanIA.service;

import com.Vulkania.ev3.vulkanIA.model.Producto;
import com.Vulkania.ev3.vulkanIA.repository.ProductoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class ProductoService {

    static final Set<String> CATEGORIAS = Set.of(
            "Cilindros Completos", "Cargas / Recargas", "Válvulas y Accesorios", "Calefacción");

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<Producto> listarTodos() {
        return productoRepository.findAll();
    }

    public Producto obtenerPorId(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado con ID: " + id));
    }

    public Producto crear(Producto producto) {
        validar(producto, null);
        producto.setId(null); // el ID lo genera MySQL
        if (producto.getDestacado() == null) producto.setDestacado(false);
        return productoRepository.save(producto);
    }

    public Producto actualizar(Long id, Producto datos) {
        Producto existente = obtenerPorId(id);
        validar(datos, id);
        existente.setNombre(datos.getNombre().trim());
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());
        existente.setCategoria(datos.getCategoria());
        existente.setPeso(datos.getPeso());
        existente.setStock(datos.getStock());
        existente.setDestacado(datos.getDestacado() != null && datos.getDestacado());
        existente.setImagen(datos.getImagen());
        return productoRepository.save(existente);
    }

    public void eliminar(Long id) {
        productoRepository.delete(obtenerPorId(id));
    }

    void validar(Producto p, Long idEditando) {
        if (p.getNombre() == null || p.getNombre().isBlank())
            throw new IllegalArgumentException("El nombre es obligatorio.");
        if (p.getPrecio() == null || p.getPrecio() <= 0)
            throw new IllegalArgumentException("El precio debe ser un entero mayor a 0 (CLP).");
        if (p.getStock() == null || p.getStock() < 0)
            throw new IllegalArgumentException("El stock debe ser un entero igual o mayor a 0.");
        if (p.getCategoria() == null || !CATEGORIAS.contains(p.getCategoria()))
            throw new IllegalArgumentException("Selecciona una categoría válida.");
        if (p.getPeso() == null || p.getPeso().isBlank())
            throw new IllegalArgumentException("El peso es obligatorio (Ej: 11 kg).");

        String imagen = p.getImagen() == null ? "" : p.getImagen().trim();
        if (!imagen.isEmpty() && !imagen.startsWith("/") && !imagen.matches("(?i)^https?://\\S+$"))
            throw new IllegalArgumentException("La imagen debe ser una URL http(s) o una ruta que comience con /.");

        productoRepository.findByNombreIgnoreCase(p.getNombre().trim())
                .filter(otro -> !otro.getId().equals(idEditando))
                .ifPresent(otro -> {
                    throw new IllegalStateException("Ya existe un producto con ese nombre.");
                });
    }
}