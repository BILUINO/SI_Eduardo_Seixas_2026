import type { Estado } from './Estado';

export interface Cidade {
  id?: number;
  nome: string;
  estado?: Estado | null;
  ativo?: boolean;
  dataCadastro?: string;
  dataAlteracao?: string;
}