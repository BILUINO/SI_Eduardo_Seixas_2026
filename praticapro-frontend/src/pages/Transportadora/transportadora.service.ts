import api from '../../api/axios';
import type { Transportadora } from '../../types/Transportadora';

const BASE = '/transportadora';

export const transportadoraService = {
  listar: async (): Promise<Transportadora[]> => (await api.get(BASE)).data,
  buscarPorCpfCnpj: async (cpfCnpj: string): Promise<Transportadora> => (await api.get(`${BASE}/${cpfCnpj}`)).data,
  criar: async (item: Transportadora): Promise<Transportadora> => (await api.post(BASE, item)).data,
  atualizar: async (cpfCnpj: string, item: Transportadora): Promise<Transportadora> => (await api.put(`${BASE}/${cpfCnpj}`, item)).data,
  deletar: async (cpfCnpj: string): Promise<void> => { await api.delete(`${BASE}/${cpfCnpj}`); },
};