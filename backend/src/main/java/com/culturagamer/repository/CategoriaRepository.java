package com.culturagamer.repository;

import com.culturagamer.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * JpaRepository<Categoria, Long> ya nos da CRUD básico:
 * findAll(), findById(), save(), deleteById(), etc.
 */
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    Optional<Categoria> findByNombreIgnoreCase(String nombre);
}
