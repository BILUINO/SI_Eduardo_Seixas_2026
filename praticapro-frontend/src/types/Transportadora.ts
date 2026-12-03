import type { Cidade } from './Cidade';
import type { Pais } from './Pais';

export interface TransportadoraEmail {
  id?: number;
  email: string;
  tipo?: string;
  principal?: boolean;
  ativo?: boolean;
}

export interface TransportadoraTelefone {
  id?: number;
  telefone: string;
  tipo?: string;
  principal?: boolean;
  ativo?: boolean;
}

export interface Transportadora {
  cpfCnpj: string;
  transportadora: string;
  apelido?: string;
  tipo: number;
  rgIe?: string;
  antt?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: Cidade | null;
  nacionalidade?: Pais | null;
  observacao?: string;
  ativo?: boolean;
  emails?: TransportadoraEmail[];
  telefones?: TransportadoraTelefone[];
}