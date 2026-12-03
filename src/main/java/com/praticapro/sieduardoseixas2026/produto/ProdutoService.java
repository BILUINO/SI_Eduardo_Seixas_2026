package com.praticapro.sieduardoseixas2026.produto;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ProdutoService {

    @Autowired
    private ProdutoRepository produtoRepository;

    public List<Produto> listarTodos() {
        return produtoRepository.findAll();
    }

    public List<Produto> listarAtivos() {
        return produtoRepository.findByAtivoTrue();
    }

    public Optional<Produto> buscarPorCodigo(String codigo) {
        return produtoRepository.findById(codigo);
    }

    public List<Produto> buscarPorNome(String nome) {
        return produtoRepository.findByNomeContainingIgnoreCase(nome);
    }

    public List<Produto> buscarPorCategoria(Integer categoriaId) {
        return produtoRepository.findByCategoriaId(categoriaId);
    }

    public List<Produto> buscarPorMarca(Integer marcaId) {
        return produtoRepository.findByMarcaId(marcaId);
    }

    public List<Produto> listarAbaixoDoMinimo() {
        return produtoRepository.findAll().stream()
                .filter(p -> p.getQuantidade() != null
                        && p.getQuantidadeMinima() != null
                        && p.getQuantidade().compareTo(p.getQuantidadeMinima()) < 0)
                .toList();
    }

    public Produto salvar(Produto produto) {
        validar(produto);
        if (produtoRepository.existsById(produto.getCodigo())) {
            throw new RuntimeException("Já existe um produto com este código: " + produto.getCodigo());
        }
        return produtoRepository.save(produto);
    }

    public Produto atualizar(String codigo, Produto atualizado) {
        return produtoRepository.findById(codigo).map(p -> {
            validar(atualizado);
            p.setNome(atualizado.getNome());
            p.setDescricao(atualizado.getDescricao());
            p.setPreco(atualizado.getPreco());
            p.setCusto(atualizado.getCusto());
            p.setQuantidadeMinima(atualizado.getQuantidadeMinima());
            p.setMarca(atualizado.getMarca());
            p.setUnidadeMedida(atualizado.getUnidadeMedida());
            p.setCategoria(atualizado.getCategoria());
            p.setObservacao(atualizado.getObservacao());
            p.setAtivo(atualizado.getAtivo());
            p.setUsuarioAlteracao(atualizado.getUsuarioAlteracao());
            p.setPercentualDesconto(atualizado.getPercentualDesconto());
            p.setImagemUrl(atualizado.getImagemUrl());
            return produtoRepository.save(p);
        }).orElseThrow(() -> new RuntimeException("Produto não encontrado: " + codigo));
    }

    public void deletar(String codigo) {
        if (!produtoRepository.existsById(codigo)) {
            throw new RuntimeException("Produto não encontrado: " + codigo);
        }
        produtoRepository.deleteById(codigo);
    }

    public Produto inativar(String codigo) {
        return produtoRepository.findById(codigo).map(p -> {
            p.setAtivo(false);
            return produtoRepository.save(p);
        }).orElseThrow(() -> new RuntimeException("Produto não encontrado: " + codigo));
    }

    private void validar(Produto p) {
        if (p.getCodigo() == null || p.getCodigo().trim().isEmpty()) {
            throw new RuntimeException("Código é obrigatório");
        }
        if (p.getCodigo().length() > 10) {
            throw new RuntimeException("Código deve ter no máximo 10 caracteres");
        }
        if (p.getNome() == null || p.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome do produto é obrigatório");
        }
        if (p.getPreco() == null || p.getPreco().compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Preço inválido");
        }
    }
}