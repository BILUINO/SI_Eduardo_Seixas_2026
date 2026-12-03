export interface FormaPagamento {
  id?: number;
  nome: string;
  descricao?: string;
  ativo?: boolean;
  dataCadastro?: string;
  dataAlteracao?: string;
}