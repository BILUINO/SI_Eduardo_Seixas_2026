package com.praticapro.sieduardoseixas2026.unidademedida;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UnidadeMedidaService {

    @Autowired
    private UnidadeMedidaRepository unidadeMedidaRepository;

    public List<UnidadeMedida> listarTodos() {
        return unidadeMedidaRepository.findAll();
    }

    public List<UnidadeMedida> listarAtivos() {
        return unidadeMedidaRepository.findByAtivoTrue();
    }

    public Optional<UnidadeMedida> buscarPorId(Integer id) {
        return unidadeMedidaRepository.findById(id);
    }

    public UnidadeMedida salvar(UnidadeMedida unidadeMedida) {
        validar(unidadeMedida);
        return unidadeMedidaRepository.save(unidadeMedida);
    }

    public UnidadeMedida atualizar(Integer id, UnidadeMedida unidadeAtualizada) {
        validar(unidadeAtualizada);
        return unidadeMedidaRepository.findById(id).map(unidade -> {
            unidade.setNome(unidadeAtualizada.getNome());
            unidade.setSigla(unidadeAtualizada.getSigla());
            unidade.setAtivo(unidadeAtualizada.getAtivo());
            return unidadeMedidaRepository.save(unidade);
        }).orElseThrow(() -> new RuntimeException("Unidade de medida não encontrada com id: " + id));
    }

    public void deletar(Integer id) {
        if (!unidadeMedidaRepository.existsById(id)) {
            throw new RuntimeException("Unidade de medida não encontrada com id: " + id);
        }
        unidadeMedidaRepository.deleteById(id);
    }

    private void validar(UnidadeMedida u) {
        if (u.getNome() == null || u.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome é obrigatório");
        }
        if (u.getSigla() == null || u.getSigla().trim().isEmpty()) {
            throw new RuntimeException("Sigla é obrigatória");
        }
    }
}