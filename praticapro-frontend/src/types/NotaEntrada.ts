import type { Fornecedor } from './Fornecedor';
import type { Transportadora } from './Transportadora';
import type { CondicaoPagamento } from './CondicaoPagamento';
import type { FormaPagamento } from './FormaPagamento';
import type { Produto } from './Produto';

export type StatusNota = 'PENDENTE' | 'CONFIRMADA' | 'CANCELADA';

export interface ItemNotaEntrada {
  id?: number;
  produto?: Produto | null;
  quantidade: number;
  valorUnitario: number;
  valorDesconto?: number;
  percentualDesconto?: number;
  valorTotal?: number;
  rateioFrete?: number;
  rateioSeguro?: number;
  rateioOutras?: number;
  custoUnitarioFinal?: number;
}

export interface NotaEntrada {
  id?: number;
  modelo?: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  dataEntrada: string;
  fornecedor?: Fornecedor | null;
  transportadora?: Transportadora | null;
  condicaoPagamento?: CondicaoPagamento | null;
  formaPagamento?: FormaPagamento | null;
  valorProdutos?: number;
  valorFrete?: number;
  valorSeguro?: number;
  valorOutrasDespesas?: number;
  valorDesconto?: number;
  valorTotal?: number;
  status?: StatusNota;
  observacao?: string;
  itens: ItemNotaEntrada[];
}