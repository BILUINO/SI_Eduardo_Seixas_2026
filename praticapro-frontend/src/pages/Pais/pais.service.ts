import api from '../../api/axios';
import type { Pais } from '../../types/Pais';

const BASE = '/pais';

export const paisService = {
  listar: async (): Promise<Pais[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Pais> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Pais): Promise<Pais> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Pais): Promise<Pais> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};