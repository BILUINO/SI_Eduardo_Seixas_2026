package com.praticapro.sieduardoseixas2026.notaentrada;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface NotaEntradaRepository extends JpaRepository<NotaEntrada, Integer> {

    List<NotaEntrada> findByFornecedorId(Integer fornecedorId);

    List<NotaEntrada> findByStatus(String status);

    List<NotaEntrada> findByDataEntradaBetween(LocalDate inicio, LocalDate fim);

    Optional<NotaEntrada> findByNumeroAndSerieAndFornecedorId(String numero, String serie, Integer fornecedorId);

    boolean existsByNumeroAndSerieAndFornecedorId(String numero, String serie, Integer fornecedorId);

    // Número da nota não pode repetir para o mesmo fornecedor (outros fornecedores podem repetir)
    boolean existsByNumeroAndFornecedorIdAndStatusNot(String numero, Integer fornecedorId, String status);

    boolean existsByNumeroAndFornecedorIdAndStatusNotAndIdNot(String numero, Integer fornecedorId, String status, Integer id);
}
