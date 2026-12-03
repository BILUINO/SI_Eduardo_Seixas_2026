package com.praticapro.sieduardoseixas2026.transportadora;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TransportadoraService {

    @Autowired
    private TransportadoraRepository transportadoraRepository;

    public List<Transportadora> listarTodos() {
        return transportadoraRepository.findAll();
    }

    public List<Transportadora> listarAtivos() {
        return transportadoraRepository.findByAtivoTrue();
    }

    public Optional<Transportadora> buscarPorCpfCnpj(String cpfCnpj) {
        return transportadoraRepository.findById(limpar(cpfCnpj));
    }

    public List<Transportadora> buscarPorNome(String nome) {
        return transportadoraRepository.findByTransportadoraContainingIgnoreCase(nome);
    }

    public List<Transportadora> buscarPorTipo(Integer tipo) {
        return transportadoraRepository.findByTipo(tipo);
    }

    public Transportadora salvar(Transportadora t) {
        validar(t);
        String chave = limpar(t.getCpfCnpj());
        if (transportadoraRepository.existsById(chave)) {
            throw new RuntimeException("Já existe uma transportadora com este CPF/CNPJ: " + chave);
        }
        t.setCpfCnpj(chave);
        vincularFilhos(t);
        return transportadoraRepository.save(t);
    }

    public Transportadora atualizar(String cpfCnpj, Transportadora atualizado) {
        String chave = limpar(cpfCnpj);
        return transportadoraRepository.findById(chave).map(t -> {
            validar(atualizado);
            t.setTransportadora(atualizado.getTransportadora());
            t.setApelido(atualizado.getApelido());
            t.setTipo(atualizado.getTipo());
            t.setRgIe(atualizado.getRgIe());
            t.setAntt(atualizado.getAntt());
            t.setCep(atualizado.getCep());
            t.setLogradouro(atualizado.getLogradouro());
            t.setNumero(atualizado.getNumero());
            t.setComplemento(atualizado.getComplemento());
            t.setBairro(atualizado.getBairro());
            t.setCidade(atualizado.getCidade());
            t.setNacionalidade(atualizado.getNacionalidade());
            t.setObservacao(atualizado.getObservacao());
            t.setAtivo(atualizado.getAtivo());
            t.setUsuarioAlteracao(atualizado.getUsuarioAlteracao());

            t.getEmails().clear();
            if (atualizado.getEmails() != null) {
                atualizado.getEmails().forEach(e -> {
                    e.setTransportadora(t);
                    t.getEmails().add(e);
                });
            }
            t.getTelefones().clear();
            if (atualizado.getTelefones() != null) {
                atualizado.getTelefones().forEach(tel -> {
                    tel.setTransportadora(t);
                    t.getTelefones().add(tel);
                });
            }

            return transportadoraRepository.save(t);
        }).orElseThrow(() -> new RuntimeException("Transportadora não encontrada: " + chave));
    }

    public void deletar(String cpfCnpj) {
        String chave = limpar(cpfCnpj);
        if (!transportadoraRepository.existsById(chave)) {
            throw new RuntimeException("Transportadora não encontrada: " + chave);
        }
        transportadoraRepository.deleteById(chave);
    }

    public Transportadora inativar(String cpfCnpj) {
        String chave = limpar(cpfCnpj);
        return transportadoraRepository.findById(chave).map(t -> {
            t.setAtivo(false);
            return transportadoraRepository.save(t);
        }).orElseThrow(() -> new RuntimeException("Transportadora não encontrada: " + chave));
    }

    private String limpar(String cpfCnpj) {
        return cpfCnpj == null ? null : cpfCnpj.replaceAll("[^0-9]", "");
    }

    private void validar(Transportadora t) {
        if (t.getTransportadora() == null || t.getTransportadora().trim().isEmpty()) {
            throw new RuntimeException("Nome/Razão Social da transportadora é obrigatório");
        }
        if (t.getTipo() == null || (t.getTipo() != 1 && t.getTipo() != 2)) {
            throw new RuntimeException("Tipo inválido. Use 1 (PF) ou 2 (PJ)");
        }
        if (t.getCpfCnpj() == null || t.getCpfCnpj().trim().isEmpty()) {
            throw new RuntimeException("CPF/CNPJ é obrigatório");
        }
        String limpo = limpar(t.getCpfCnpj());
        if (t.getTipo() == 1 && limpo.length() != 11) {
            throw new RuntimeException("CPF deve ter 11 dígitos");
        }
        if (t.getTipo() == 2 && limpo.length() != 14) {
            throw new RuntimeException("CNPJ deve ter 14 dígitos");
        }
    }

    private void vincularFilhos(Transportadora t) {
        if (t.getEmails() != null) {
            for (TransportadoraEmail e : t.getEmails()) e.setTransportadora(t);
        }
        if (t.getTelefones() != null) {
            for (TransportadoraTelefone tel : t.getTelefones()) tel.setTransportadora(t);
        }
    }
}