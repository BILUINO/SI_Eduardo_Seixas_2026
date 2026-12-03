import type { Fornecedor } from './Fornecedor';
import type { FormaPagamento } from './FormaPagamento';

export type StatusContaPagar = 'PENDENTE' | 'PAGA' | 'PARCIAL' | 'CANCELADA';

export interface ContaPagar {
  id?: number;
  contaPagar: string;
  numeroDocumento?: string;
  fornecedor?: Fornecedor | null;
  formaPagamento?: FormaPagamento | null;
  valorOriginal: number;
  valorPago?: number;
  dataEmissao: string;
  dataVencimento: string;
  dataPagamento?: string;
  status?: StatusContaPagar;
  observacao?: string;
  ativo?: boolean;
}