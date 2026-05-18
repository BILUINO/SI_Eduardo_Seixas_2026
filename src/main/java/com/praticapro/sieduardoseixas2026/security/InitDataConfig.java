package com.praticapro.sieduardoseixas2026.config;

import com.praticapro.sieduardoseixas2026.usuario.Usuario;
import com.praticapro.sieduardoseixas2026.usuario.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class InitDataConfig implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (usuarioRepository.findByLogin("admin").isEmpty()) {
            Usuario admin = new Usuario();
            admin.setNome("Administrador");
            admin.setLogin("admin");
            admin.setEmail("admin@rafler.com.br");
            admin.setSenha(passwordEncoder.encode("admin123"));
            admin.setPerfil("ADMIN");
            admin.setAtivo(true);
            usuarioRepository.save(admin);
            System.out.println(">> Usuário admin criado (login: admin, senha: admin123)");
        }
    }
}