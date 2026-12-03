package com.praticapro.sieduardoseixas2026.usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByLogin(String login);

    Optional<Usuario> findByEmail(String email);

    List<Usuario> findByAtivoTrue();

    boolean existsByLogin(String login);

    boolean existsByEmail(String email);
}