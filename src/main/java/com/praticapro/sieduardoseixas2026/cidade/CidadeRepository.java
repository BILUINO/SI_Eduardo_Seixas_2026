package com.praticapro.sieduardoseixas2026.cidade;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CidadeRepository extends JpaRepository<Cidade, Integer> {

    List<Cidade> findByAtivoTrue();

    List<Cidade> findByEstadoId(Integer estadoId);
}