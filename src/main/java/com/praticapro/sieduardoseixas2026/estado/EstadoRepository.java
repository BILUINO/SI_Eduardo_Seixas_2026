package com.praticapro.sieduardoseixas2026.estado;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EstadoRepository extends JpaRepository<Estado, Integer> {

    List<Estado> findByAtivoTrue();

    List<Estado> findByPaisId(Integer paisId);
}