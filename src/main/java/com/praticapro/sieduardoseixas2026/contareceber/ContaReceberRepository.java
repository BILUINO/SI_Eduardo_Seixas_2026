package com.praticapro.sieduardoseixas2026.contareceber;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ContaReceberRepository extends JpaRepository<ContaReceber, Integer> {

    List<ContaReceber> findByStatus(String status);

    List<ContaReceber> findByClienteId(Integer clienteId);

    List<ContaReceber> findByNotaSaidaId(Integer notaSaidaId);

    List<ContaReceber> findByDataVencimentoBetween(LocalDate inicio, LocalDate fim);

    List<ContaReceber> findByStatusAndDataVencimentoBefore(String status, LocalDate data);
}
