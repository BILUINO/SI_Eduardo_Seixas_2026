package com.praticapro.sieduardoseixas2026.produto;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, String> {

    List<Produto> findByNomeContainingIgnoreCase(String nome);

    List<Produto> findByAtivoTrue();

    List<Produto> findByCategoriaId(Integer categoriaId);

    List<Produto> findByMarcaId(Integer marcaId);
}