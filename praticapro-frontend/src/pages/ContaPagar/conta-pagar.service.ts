import api from '../../api/axios';
import type { ContaPagar } from '../../types/ContaPagar';

const BASE = '/conta-pagar';

export const contaPagarService = {
  listar: async (): Promise<ContaPagar[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<ContaPagar> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: ContaPagar): Promise<ContaPagar> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: ContaPagar): Promise<ContaPagar> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};