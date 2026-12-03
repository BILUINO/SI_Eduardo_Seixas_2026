package com.praticapro.sieduardoseixas2026.cidade;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CidadeService {

    @Autowired
    private CidadeRepository cidadeRepository;

    public List<Cidade> listarTodos() {
        return cidadeRepository.findAll();
    }

    public List<Cidade> listarAtivos() {
        return cidadeRepository.findByAtivoTrue();
    }

    public Optional<Cidade> buscarPorId(Integer id) {
        return cidadeRepository.findById(id);
    }

    public Cidade salvar(Cidade cidade) {
        validar(cidade);
        return cidadeRepository.save(cidade);
    }

    public Cidade atualizar(Integer id, Cidade cidadeAtualizada) {
        validar(cidadeAtualizada);
        return cidadeRepository.findById(id).map(c -> {
            c.setNome(cidadeAtualizada.getNome());
            c.setEstado(cidadeAtualizada.getEstado());
            c.setAtivo(cidadeAtualizada.getAtivo());
            return cidadeRepository.save(c);
        }).orElseThrow(() -> new RuntimeException("Cidade não encontrada com id: " + id));
    }

    public void deletar(Integer id) {
        if (!cidadeRepository.existsById(id)) {
            throw new RuntimeException("Cidade não encontrada com id: " + id);
        }
        cidadeRepository.deleteById(id);
    }

    private void validar(Cidade c) {
        if (c.getNome() == null || c.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome da cidade é obrigatório");
        }
        if (c.getEstado() == null || c.getEstado().getId() == null) {
            throw new RuntimeException("Estado é obrigatório");
        }
    }
}