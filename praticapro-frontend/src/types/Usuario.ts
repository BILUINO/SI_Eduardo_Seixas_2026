import type { Funcionario } from './Funcionario';

export interface Usuario {
  id?: number;
  nome: string;
  login: string;
  email?: string;
  senha?: string;
  perfil: 'ADMIN' | 'OPERADOR';
  funcionario?: Funcionario | null;
  ativo?: boolean;
  ultimoAcesso?: string;
  dataCadastro?: string;
}