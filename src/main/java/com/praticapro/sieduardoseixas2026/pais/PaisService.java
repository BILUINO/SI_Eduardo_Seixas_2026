package com.praticapro.sieduardoseixas2026.pais;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PaisService {

    @Autowired
    private PaisRepository paisRepository;

    public List<Pais> listarTodos() {
        return paisRepository.findAll();
    }

    public List<Pais> listarAtivos() {
        return paisRepository.findByAtivoTrue();
    }

    public Optional<Pais> buscarPorId(Integer id) {
        return paisRepository.findById(id);
    }

    public Pais salvar(Pais pais) {
        validar(pais);
        return paisRepository.save(pais);
    }

    public Pais atualizar(Integer id, Pais paisAtualizado) {
        validar(paisAtualizado);
        return paisRepository.findById(id).map(pais -> {
            pais.setNome(paisAtualizado.getNome());
            pais.setSigla(paisAtualizado.getSigla());
            pais.setDdi(paisAtualizado.getDdi());
            pais.setMoeda(paisAtualizado.getMoeda());
            pais.setAtivo(paisAtualizado.getAtivo());
            return paisRepository.save(pais);
        }).orElseThrow(() -> new RuntimeException("País não encontrado com id: " + id));
    }

    public void deletar(Integer id) {
        if (!paisRepository.existsById(id)) {
            throw new RuntimeException("País não encontrado com id: " + id);
        }
        paisRepository.deleteById(id);
    }

    private void validar(Pais p) {
        if (p.getNome() == null || p.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome do país é obrigatório");
        }
        if (p.getSigla() == null || p.getSigla().trim().isEmpty()) {
            throw new RuntimeException("Sigla é obrigatória");
        }
        if (p.getDdi() == null || p.getDdi().trim().isEmpty()) {
            throw new RuntimeException("DDI é obrigatório");
        }
        if (p.getMoeda() == null || p.getMoeda().trim().isEmpty()) {
            throw new RuntimeException("Moeda é obrigatória");
        }
    }
}