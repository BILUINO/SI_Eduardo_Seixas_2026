import api from '../../api/axios';
import type { Usuario } from '../../types/Usuario';

const BASE = '/usuario';

export const usuarioService = {
  listar: async (): Promise<Usuario[]> => (await api.get(BASE)).data,
  buscarPorId: async (id: number): Promise<Usuario> => (await api.get(`${BASE}/${id}`)).data,
  criar: async (item: Usuario): Promise<Usuario> => (await api.post(BASE, item)).data,
  atualizar: async (id: number, item: Usuario): Promise<Usuario> => (await api.put(`${BASE}/${id}`, item)).data,
  alterarSenha: async (id: number, senha: string): Promise<void> => {
    await api.patch(`${BASE}/${id}/senha`, { senha });
  },
  inativar: async (id: number): Promise<Usuario> => (await api.patch(`${BASE}/${id}/inativar`)).data,
  deletar: async (id: number): Promise<void> => { await api.delete(`${BASE}/${id}`); },
};