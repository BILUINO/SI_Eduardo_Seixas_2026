package com.praticapro.sieduardoseixas2026.categoria;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {

    List<Categoria> findByAtivoTrue();

    List<Categoria> findByCategoriaContainingIgnoreCase(String categoria);
}