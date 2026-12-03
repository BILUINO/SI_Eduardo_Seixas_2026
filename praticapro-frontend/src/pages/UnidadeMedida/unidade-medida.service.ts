import api from '../../api/axios';
import type { UnidadeMedida } from '../../types/UnidadeMedida';

const BASE = '/unidade-medida';

export const unidadeMedidaService = {
  listar: async (): Promise<UnidadeMedida[]> => {
    const { data } = await api.get(BASE);
    return data;
  },
  buscarPorId: async (id: number): Promise<UnidadeMedida> => {
    const { data } = await api.get(`${BASE}/${id}`);
    return data;
  },
  criar: async (item: UnidadeMedida): Promise<UnidadeMedida> => {
    const { data } = await api.post(BASE, item);
    return data;
  },
  atualizar: async (id: number, item: UnidadeMedida): Promise<UnidadeMedida> => {
    const { data } = await api.put(`${BASE}/${id}`, item);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },
};