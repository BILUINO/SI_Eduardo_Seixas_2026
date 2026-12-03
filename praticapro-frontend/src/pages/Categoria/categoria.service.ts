import api from '../../api/axios';
import type { Categoria } from '../../types/Categoria';

const BASE = '/categoria';

export const categoriaService = {
  listar: async (): Promise<Categoria[]> => {
    const { data } = await api.get(BASE);
    return data;
  },
  buscarPorId: async (id: number): Promise<Categoria> => {
    const { data } = await api.get(`${BASE}/${id}`);
    return data;
  },
  criar: async (categoria: Categoria): Promise<Categoria> => {
    const { data } = await api.post(BASE, categoria);
    return data;
  },
  atualizar: async (id: number, categoria: Categoria): Promise<Categoria> => {
    const { data } = await api.put(`${BASE}/${id}`, categoria);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },
};