import api from '../../api/axios';
import type { Marca } from '../../types/Marca';

const BASE = '/marca';

export const marcaService = {
  listar: async (): Promise<Marca[]> => {
    const { data } = await api.get(BASE);
    return data;
  },
  buscarPorId: async (id: number): Promise<Marca> => {
    const { data } = await api.get(`${BASE}/${id}`);
    return data;
  },
  criar: async (marca: Marca): Promise<Marca> => {
    const { data } = await api.post(BASE, marca);
    return data;
  },
  atualizar: async (id: number, marca: Marca): Promise<Marca> => {
    const { data } = await api.put(`${BASE}/${id}`, marca);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },
};