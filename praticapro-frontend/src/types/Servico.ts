import type { Categoria } from './Categoria';
import type { UnidadeMedida } from './UnidadeMedida';

export interface Servico {
  id?: number;
  codigo?: string;
  servico: string;
  preco: number;
  percentualDesconto?: number;
  imagemUrl?: string;
  tempoEstimadoMinutos?: number;
  categoria?: Categoria | null;
  unidadeMedida?: UnidadeMedida | null;
  ativo?: boolean;
}