import api from '../../api/axios';
import type { Veiculo } from '../../types/Veiculo';

const BASE = '/veiculo';

export const veiculoService = {
  listar: async (): Promise<Veiculo[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Veiculo> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Veiculo): Promise<Veiculo> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Veiculo): Promise<Veiculo> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};