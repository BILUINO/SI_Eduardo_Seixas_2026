import type { Cidade } from './Cidade';

export interface Funcionario {
  id?: number;
  funcionario: string;
  apelido?: string;
  cpf: string;
  rg?: string;
  dataNascimento?: string;
  sexo?: string;
  estadoCivil?: string;
  nacionalidade?: string;
  email?: string;
  telefone: string;
  contato?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: Cidade | null;
  funcao: string;
  salario?: number;
  comissao?: number;
  dataAdmissao: string;
  dataDemissao?: string;
  observacao?: string;
  ativo?: boolean;
}