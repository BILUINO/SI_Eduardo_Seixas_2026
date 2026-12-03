import api from '../../api/axios';
import type { Cliente } from '../../types/Cliente';

const BASE = '/cliente';

export const clienteService = {
  listar: async (): Promise<Cliente[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Cliente> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Cliente): Promise<Cliente> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Cliente): Promise<Cliente> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};