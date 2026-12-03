import type { Cidade } from './Cidade';
import type { CondicaoPagamento } from './CondicaoPagamento';

export interface Fornecedor {
  id?: number;
  cpfCnpj: string;
  fornecedor: string;
  nomeFantasia?: string;
  tipo: number;
  rgIe?: string;
  email: string;
  telefone: string;
  contato?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: Cidade | null;
  condicaoPagamento?: CondicaoPagamento | null;
  observacao?: string;
  ativo?: boolean;
}