import api from '../../api/axios';
import type { Estado } from '../../types/Estado';

const BASE = '/estado';

export const estadoService = {
  listar: async (): Promise<Estado[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Estado> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Estado): Promise<Estado> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Estado): Promise<Estado> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};