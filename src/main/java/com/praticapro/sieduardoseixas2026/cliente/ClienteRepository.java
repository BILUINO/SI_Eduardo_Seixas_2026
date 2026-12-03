package com.praticapro.sieduardoseixas2026.cliente;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Integer> {

    List<Cliente> findByAtivoTrue();

    Optional<Cliente> findByCpfCnpj(String cpfCnpj);

    List<Cliente> findByClienteContainingIgnoreCase(String cliente);

    List<Cliente> findByTipo(Integer tipo);
}
