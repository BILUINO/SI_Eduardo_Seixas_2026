import api from '../../api/axios';
import type { NotaEntrada } from '../../types/NotaEntrada';

const BASE = '/nota-entrada';

export const notaEntradaService = {
  listar: async (): Promise<NotaEntrada[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<NotaEntrada> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: NotaEntrada): Promise<NotaEntrada> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: NotaEntrada): Promise<NotaEntrada> => (await api.put(`${BASE}/${id}`, item)).data,
  confirmar: async (id: number): Promise<NotaEntrada> => (await api.patch(`${BASE}/${id}/confirmar`)).data,
  cancelar: async (id: number): Promise<NotaEntrada> => (await api.patch(`${BASE}/${id}/cancelar`)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};