import type { Pais } from './Pais';

export interface Estado {
  id?: number;
  nome: string;
  uf: string;
  pais?: Pais | null;
  ativo?: boolean;
}