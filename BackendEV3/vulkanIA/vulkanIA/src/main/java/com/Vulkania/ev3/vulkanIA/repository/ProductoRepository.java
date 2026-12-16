package com.Vulkania.ev3.vulkanIA.repository;

import com.Vulkania.ev3.vulkanIA.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    Optional<Producto> findByNombreIgnoreCase(String nombre);


}