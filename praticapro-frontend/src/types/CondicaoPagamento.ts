import type { FormaPagamento } from './FormaPagamento';

export interface ParcelaCondicaoPagamento {
  id?: number;
  numeroParcela: number;
  dias: number;
  percentual: number;
  formaPagamento?: FormaPagamento | null;
}

export interface CondicaoPagamento {
  id?: number;
  condicaoPagamento: string;
  descricao?: string;
  numeroParcelas: number;
  aVista?: boolean;
  percentualJuros?: number;
  percentualMulta?: number;
  percentualDesconto?: number;
  ativo?: boolean;
  parcelas: ParcelaCondicaoPagamento[];
}