import api from '../../api/axios';
import type { Servico } from '../../types/Servico';

const BASE = '/servico';

export const servicoService = {
  listar: async (): Promise<Servico[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Servico> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Servico): Promise<Servico> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Servico): Promise<Servico> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};