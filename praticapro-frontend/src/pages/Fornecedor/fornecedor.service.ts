import api from '../../api/axios';
import type { Fornecedor } from '../../types/Fornecedor';

const BASE = '/fornecedor';

export const fornecedorService = {
  listar: async (): Promise<Fornecedor[]> => (await api.get(BASE)).data,
  buscarPorCpfCnpj: async (cpfCnpj: string): Promise<Fornecedor> => (await api.get(`${BASE}/${cpfCnpj}`)).data,
  criar: async (item: Fornecedor): Promise<Fornecedor> => (await api.post(BASE, item)).data,
  atualizar: async (cpfCnpj: string, item: Fornecedor): Promise<Fornecedor> => (await api.put(`${BASE}/${cpfCnpj}`, item)).data,
  deletar: async (cpfCnpj: string): Promise<void> => { await api.delete(`${BASE}/${cpfCnpj}`); },
};