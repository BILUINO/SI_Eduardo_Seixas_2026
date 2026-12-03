package com.praticapro.sieduardoseixas2026.usuario;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public List<Usuario> listarAtivos() {
        return usuarioRepository.findByAtivoTrue();
    }

    public Optional<Usuario> buscarPorId(Integer id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> buscarPorLogin(String login) {
        return usuarioRepository.findByLogin(login);
    }

    public Usuario salvar(Usuario u) {
        validar(u);
        if (usuarioRepository.existsByLogin(u.getLogin())) {
            throw new RuntimeException("Login já cadastrado");
        }
        if (u.getEmail() != null && !u.getEmail().isEmpty()
                && usuarioRepository.existsByEmail(u.getEmail())) {
            throw new RuntimeException("E-mail já cadastrado");
        }
        u.setSenha(passwordEncoder.encode(u.getSenha()));
        return usuarioRepository.save(u);
    }

    public Usuario atualizar(Integer id, Usuario atualizado) {
        return usuarioRepository.findById(id).map(u -> {
            if (atualizado.getLogin() != null && !atualizado.getLogin().equals(u.getLogin())
                    && usuarioRepository.existsByLogin(atualizado.getLogin())) {
                throw new RuntimeException("Login já cadastrado por outro usuário");
            }
            u.setNome(atualizado.getNome());
            u.setLogin(atualizado.getLogin());
            u.setEmail(atualizado.getEmail());
            u.setPerfil(atualizado.getPerfil());
            u.setAtivo(atualizado.getAtivo());
            u.setFuncionario(atualizado.getFuncionario());
            return usuarioRepository.save(u);
        }).orElseThrow(() -> new RuntimeException("Usuário não encontrado: " + id));
    }

    public Usuario alterarSenha(Integer id, String senhaNova) {
        if (senhaNova == null || senhaNova.length() < 6) {
            throw new RuntimeException("Senha deve ter no mínimo 6 caracteres");
        }
        return usuarioRepository.findById(id).map(u -> {
            u.setSenha(passwordEncoder.encode(senhaNova));
            return usuarioRepository.save(u);
        }).orElseThrow(() -> new RuntimeException("Usuário não encontrado: " + id));
    }

    public Usuario inativar(Integer id) {
        return usuarioRepository.findById(id).map(u -> {
            u.setAtivo(false);
            return usuarioRepository.save(u);
        }).orElseThrow(() -> new RuntimeException("Usuário não encontrado: " + id));
    }

    public void deletar(Integer id) {
        if (!usuarioRepository.existsById(id)) {
            throw new RuntimeException("Usuário não encontrado: " + id);
        }
        usuarioRepository.deleteById(id);
    }

    private void validar(Usuario u) {
        if (u.getNome() == null || u.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome é obrigatório");
        }
        if (u.getLogin() == null || u.getLogin().trim().isEmpty()) {
            throw new RuntimeException("Login é obrigatório");
        }
        if (u.getSenha() == null || u.getSenha().length() < 6) {
            throw new RuntimeException("Senha deve ter no mínimo 6 caracteres");
        }
        if (u.getPerfil() == null || (!u.getPerfil().equals("ADMIN") && !u.getPerfil().equals("OPERADOR"))) {
            throw new RuntimeException("Perfil inválido. Use ADMIN ou OPERADOR");
        }
    }
}