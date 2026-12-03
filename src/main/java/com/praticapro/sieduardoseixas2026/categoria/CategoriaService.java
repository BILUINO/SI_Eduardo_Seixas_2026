package com.praticapro.sieduardoseixas2026.categoria;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CategoriaService {

    @Autowired
    private CategoriaRepository categoriaRepository;

    public List<Categoria> listarTodos() {
        return categoriaRepository.findAll();
    }

    public List<Categoria> listarAtivos() {
        return categoriaRepository.findByAtivoTrue();
    }

    public Optional<Categoria> buscarPorId(Integer id) {
        return categoriaRepository.findById(id);
    }

    public Categoria salvar(Categoria categoria) {
        validar(categoria);
        return categoriaRepository.save(categoria);
    }

    public Categoria atualizar(Integer id, Categoria categoriaAtualizada) {
        validar(categoriaAtualizada);
        return categoriaRepository.findById(id).map(categoria -> {
            categoria.setCategoria(categoriaAtualizada.getCategoria());
            categoria.setAtivo(categoriaAtualizada.getAtivo());
            return categoriaRepository.save(categoria);
        }).orElseThrow(() -> new RuntimeException("Categoria não encontrada com id: " + id));
    }

    public void deletar(Integer id) {
        if (!categoriaRepository.existsById(id)) {
            throw new RuntimeException("Categoria não encontrada com id: " + id);
        }
        categoriaRepository.deleteById(id);
    }

    private void validar(Categoria c) {
        if (c.getCategoria() == null || c.getCategoria().trim().isEmpty()) {
            throw new RuntimeException("Nome da categoria é obrigatório");
        }
    }
}