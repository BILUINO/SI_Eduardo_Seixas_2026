import type { Categoria } from './Categoria';
import type { Marca } from './Marca';
import type { UnidadeMedida } from './UnidadeMedida';

export interface Produto {
  codigo: string;
  nome: string;
  descricao?: string;
  preco?: number;
  custo?: number;
  valorUltimaCompra?: number;
  quantidade?: number;
  percentualDesconto?: number;
  imagemUrl?: string;
  marca?: Marca | null;
  unidadeMedida?: UnidadeMedida | null;
  categoria?: Categoria | null;
  ativo?: boolean;
}