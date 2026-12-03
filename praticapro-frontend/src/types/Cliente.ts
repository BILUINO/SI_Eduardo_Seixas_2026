import type { Cidade } from './Cidade';
import type { CondicaoPagamento } from './CondicaoPagamento';

export interface Cliente {
  id?: number;
  cliente: string;
  tipo: number; // 1=Física, 2=Jurídica
  cpfCnpj?: string;
  rgIe?: string;
  dataNascimento?: string;
  email?: string;
  telefone?: string;
  contato?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: Cidade | null;
  condicaoPagamento?: CondicaoPagamento | null;
  limiteCredito?: number;
  observacao?: string;
  ativo?: boolean;
}