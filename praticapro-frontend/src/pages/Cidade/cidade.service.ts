import api from '../../api/axios';
import type { Cidade } from '../../types/Cidade';

const BASE = '/cidade';

export const cidadeService = {
  listar: async (): Promise<Cidade[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Cidade> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Cidade): Promise<Cidade> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Cidade): Promise<Cidade> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};