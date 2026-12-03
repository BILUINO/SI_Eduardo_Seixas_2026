export interface Pais {
  id?: number;
  nome: string;
  sigla: string;
  ddi: string;
  moeda: string;
  ativo?: boolean;
  dataCadastro?: string;
  dataAlteracao?: string;
}