package com.praticapro.sieduardoseixas2026.estado;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EstadoService {

    @Autowired
    private EstadoRepository estadoRepository;

    public List<Estado> listarTodos() {
        return estadoRepository.findAll();
    }

    public List<Estado> listarAtivos() {
        return estadoRepository.findByAtivoTrue();
    }

    public Optional<Estado> buscarPorId(Integer id) {
        return estadoRepository.findById(id);
    }

    public Estado salvar(Estado estado) {
        validar(estado);
        return estadoRepository.save(estado);
    }

    public Estado atualizar(Integer id, Estado estadoAtualizado) {
        validar(estadoAtualizado);
        return estadoRepository.findById(id).map(e -> {
            e.setNome(estadoAtualizado.getNome());
            e.setUf(estadoAtualizado.getUf());
            e.setPais(estadoAtualizado.getPais());
            e.setAtivo(estadoAtualizado.getAtivo());
            return estadoRepository.save(e);
        }).orElseThrow(() -> new RuntimeException("Estado não encontrado com id: " + id));
    }

    public void deletar(Integer id) {
        if (!estadoRepository.existsById(id)) {
            throw new RuntimeException("Estado não encontrado com id: " + id);
        }
        estadoRepository.deleteById(id);
    }

    private void validar(Estado e) {
        if (e.getNome() == null || e.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome do estado é obrigatório");
        }
        if (e.getUf() == null || e.getUf().trim().isEmpty()) {
            throw new RuntimeException("UF é obrigatória");
        }
        if (e.getUf().length() != 2) {
            throw new RuntimeException("UF deve ter 2 letras");
        }
        if (e.getPais() == null || e.getPais().getId() == null) {
            throw new RuntimeException("País é obrigatório");
        }
    }
}