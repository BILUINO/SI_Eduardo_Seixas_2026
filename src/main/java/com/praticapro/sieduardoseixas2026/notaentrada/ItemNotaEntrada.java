package com.praticapro.sieduardoseixas2026.notaentrada;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.praticapro.sieduardoseixas2026.produto.Produto;
import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Entity
@Table(name = "tb_item_nota_entrada")
public class ItemNotaEntrada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "nota_entrada_id", nullable = false)
    @JsonBackReference("nota-entrada-item")
    private NotaEntrada notaEntrada;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "produto_codigo", nullable = false)
    private Produto produto;

    @Column(name = "quantidade", nullable = false, precision = 15, scale = 3)
    private BigDecimal quantidade;

    @Column(name = "valor_unitario", nullable = false, precision = 15, scale = 6)
    private BigDecimal valorUnitario;

    @Column(name = "valor_desconto", precision = 15, scale = 4)
    private BigDecimal valorDesconto = BigDecimal.ZERO;

    @Column(name = "valor_total", precision = 15, scale = 2)
    private BigDecimal valorTotal;

    @Column(name = "observacao", length = 255)
    private String observacao;

    @Column(name = "percentual_desconto", precision = 7, scale = 4)
    private BigDecimal percentualDesconto = BigDecimal.ZERO;

    @Column(name = "rateio_frete", precision = 15, scale = 6)
    private BigDecimal rateioFrete = BigDecimal.ZERO;

    @Column(name = "rateio_seguro", precision = 15, scale = 6)
    private BigDecimal rateioSeguro = BigDecimal.ZERO;

    @Column(name = "rateio_outras", precision = 15, scale = 6)
    private BigDecimal rateioOutras = BigDecimal.ZERO;

    @Column(name = "custo_unitario_final", precision = 15, scale = 6)
    private BigDecimal custoUnitarioFinal = BigDecimal.ZERO;

    @PrePersist
    @PreUpdate
    public void calcularTotal() {
        if (this.quantidade != null && this.valorUnitario != null) {
            // desconto é unitário: total = quantidade × (valor unitário − desconto unitário)
            BigDecimal unitLiquido = this.valorUnitario;
            if (this.valorDesconto != null) {
                unitLiquido = unitLiquido.subtract(this.valorDesconto).max(BigDecimal.ZERO);
            }
            BigDecimal total = this.quantidade.multiply(unitLiquido);
            this.valorTotal = total.setScale(2, java.math.RoundingMode.HALF_UP);
        }
        if (this.valorDesconto == null) this.valorDesconto = BigDecimal.ZERO;
    }
}
