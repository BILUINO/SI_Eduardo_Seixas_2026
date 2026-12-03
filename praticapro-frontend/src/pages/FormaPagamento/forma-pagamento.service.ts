import api from '../../api/axios';
import type { FormaPagamento } from '../../types/FormaPagamento';

const BASE = '/forma-pagamento';

export const formaPagamentoService = {
  listar: async (): Promise<FormaPagamento[]> => {
    const { data } = await api.get(BASE);
    return data;
  },
  buscarPorId: async (id: number): Promise<FormaPagamento> => {
    const { data } = await api.get(`${BASE}/${id}`);
    return data;
  },
  criar: async (item: FormaPagamento): Promise<FormaPagamento> => {
    const { data } = await api.post(BASE, item);
    return data;
  },
  atualizar: async (id: number, item: FormaPagamento): Promise<FormaPagamento> => {
    const { data } = await api.put(`${BASE}/${id}`, item);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },
};