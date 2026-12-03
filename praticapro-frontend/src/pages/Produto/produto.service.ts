import api from '../../api/axios';
import type { Produto } from '../../types/Produto';

const BASE = '/produto';

export const produtoService = {
  listar: async (): Promise<Produto[]> => (await api.get(BASE)).data,
  listarAtivos: async (): Promise<Produto[]> => (await api.get(`${BASE}/ativos`)).data,
  listarAbaixoMinimo: async (): Promise<Produto[]> => (await api.get(`${BASE}/abaixo-minimo`)).data,
  buscarPorCodigo: async (codigo: string): Promise<Produto> => (await api.get(`${BASE}/${codigo}`)).data,
  criar: async (item: Produto): Promise<Produto> => (await api.post(BASE, item)).data,
  atualizar: async (codigo: string, item: Produto): Promise<Produto> => (await api.put(`${BASE}/${codigo}`, item)).data,
  deletar: async (codigo: string): Promise<void> => { await api.delete(`${BASE}/${codigo}`); },
};