import api from '../../api/axios';
import type { Funcionario } from '../../types/Funcionario';

const BASE = '/funcionario';

export const funcionarioService = {
  listar: async (): Promise<Funcionario[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Funcionario> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Funcionario): Promise<Funcionario> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Funcionario): Promise<Funcionario> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
  demitir: async (id: number, dataDemissao?: string): Promise<Funcionario> => {
    const body = dataDemissao ? { dataDemissao } : {};
    return (await api.patch(`${BASE}/${id}/demitir`, body)).data;
  },
};