import api from '../../api/axios';
import type { CondicaoPagamento } from '../../types/CondicaoPagamento';

const BASE = '/condicao-pagamento';

export const condicaoPagamentoService = {
  listar: async (): Promise<CondicaoPagamento[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<CondicaoPagamento> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: CondicaoPagamento): Promise<CondicaoPagamento> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: CondicaoPagamento): Promise<CondicaoPagamento> => (await api.put(`${BASE}/${id}`, item)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};