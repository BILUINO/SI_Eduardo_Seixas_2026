import api from './axios';
import type { ViaCepResponse } from '../types/ViaCep';

export const viaCepService = {
  buscar: async (cep: string): Promise<ViaCepResponse> => {
    const cepLimpo = cep.replace(/\D/g, '');
    const { data } = await api.get(`/via-cep/${cepLimpo}`);
    return data;
  },
};