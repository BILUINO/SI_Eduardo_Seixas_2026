package com.praticapro.sieduardoseixas2026.formapagamento;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FormaPagamentoService {

    @Autowired
    private FormaPagamentoRepository formaPagamentoRepository;

    public List<FormaPagamento> listarTodos() {
        return formaPagamentoRepository.findAll();
    }

    public List<FormaPagamento> listarAtivos() {
        return formaPagamentoRepository.findByAtivoTrue();
    }

    public Optional<FormaPagamento> buscarPorId(Integer id) {
        return formaPagamentoRepository.findById(id);
    }

    public FormaPagamento salvar(FormaPagamento formaPagamento) {
        validar(formaPagamento);
        return formaPagamentoRepository.save(formaPagamento);
    }

    public FormaPagamento atualizar(Integer id, FormaPagamento atualizada) {
        validar(atualizada);
        return formaPagamentoRepository.findById(id).map(fp -> {
            fp.setNome(atualizada.getNome());
            fp.setDescricao(atualizada.getDescricao());
            fp.setAtivo(atualizada.getAtivo());
            return formaPagamentoRepository.save(fp);
        }).orElseThrow(() -> new RuntimeException("Forma de pagamento não encontrada com id: " + id));
    }

    public void deletar(Integer id) {
        if (!formaPagamentoRepository.existsById(id)) {
            throw new RuntimeException("Forma de pagamento não encontrada com id: " + id);
        }
        formaPagamentoRepository.deleteById(id);
    }

    private void validar(FormaPagamento fp) {
        if (fp.getNome() == null || fp.getNome().trim().isEmpty()) {
            throw new RuntimeException("Nome é obrigatório");
        }
    }
}