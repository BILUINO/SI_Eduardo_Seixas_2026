package com.praticapro.sieduardoseixas2026.produto;

import com.praticapro.sieduardoseixas2026.categoria.Categoria;
import com.praticapro.sieduardoseixas2026.marca.Marca;
import com.praticapro.sieduardoseixas2026.unidademedida.UnidadeMedida;
import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "tb_produto")
public class Produto {

    @Id
    @Column(name = "codigo", length = 10, nullable = false)
    private String codigo;

    @Column(name = "produto", nullable = false, length = 70)
    private String nome;

    @Column(name = "descricao", length = 200)
    private String descricao;

    @Column(name = "preco", precision = 15, scale = 2)
    private BigDecimal preco = BigDecimal.ZERO;

    @Column(name = "custo", precision = 15, scale = 4)
    private BigDecimal custo = BigDecimal.ZERO;

    @Column(name = "percentual_lucro", precision = 5, scale = 2)
    private BigDecimal percentualLucro;

    @Column(name = "quantidade", precision = 15, scale = 3)
    private BigDecimal quantidade = BigDecimal.ZERO;

    @Column(name = "quantidade_minima", precision = 15, scale = 3)
    private BigDecimal quantidadeMinima = BigDecimal.ZERO;

    @Column(name = "valor_ultima_compra", precision = 15, scale = 4)
    private BigDecimal valorUltimaCompra;

    @Column(name = "data_ultima_compra")
    private LocalDate dataUltimaCompra;

    @Column(name = "valor_ultima_venda", precision = 15, scale = 4)
    private BigDecimal valorUltimaVenda;

    @Column(name = "data_ultima_venda")
    private LocalDate dataUltimaVenda;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "marca_id")
    private Marca marca;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "unidade_medida_id")
    private UnidadeMedida unidadeMedida;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @Column(name = "observacao", length = 300)
    private String observacao;

    @Column(name = "ativo", nullable = false)
    private Boolean ativo = true;

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    @Column(name = "data_alteracao")
    private LocalDateTime dataAlteracao;

    @Column(name = "usuario_cadastro", length = 100)
    private String usuarioCadastro;

    @Column(name = "usuario_alteracao", length = 100)
    private String usuarioAlteracao;

    @Column(name = "percentual_desconto", precision = 5, scale = 2)
    private BigDecimal percentualDesconto = BigDecimal.ZERO;

    @Column(name = "imagem_url", length = 255)
    private String imagemUrl;

    @PrePersist
    public void prePersist() {
        this.dataCadastro = LocalDateTime.now();
        if (this.ativo == null) this.ativo = true;
        calcularPercentualLucro();
    }

    @PreUpdate
    public void preUpdate() {
        this.dataAlteracao = LocalDateTime.now();
        calcularPercentualLucro();
    }

    private void calcularPercentualLucro() {
        if (this.preco != null && this.custo != null && this.custo.compareTo(BigDecimal.ZERO) > 0) {
            this.percentualLucro = this.preco.subtract(this.custo)
                    .divide(this.custo, 4, java.math.RoundingMode.HALF_UP)
                    .multiply(new BigDecimal("100"))
                    .setScale(2, java.math.RoundingMode.HALF_UP);
        } else {
            this.percentualLucro = BigDecimal.ZERO;
        }
    }
}