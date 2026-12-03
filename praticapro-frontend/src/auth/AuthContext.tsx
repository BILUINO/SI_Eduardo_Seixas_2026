import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import api from '../api/axios';

interface Usuario {
  login: string;
  nome: string;
  perfil: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  login: (login: string, senha: string) => Promise<void>;
  logout: () => void;
}

// Usuário fake pra desenvolvimento — remove quando reativar a auth real
const USUARIO_FAKE_DEV: Usuario = {
  login: 'admin',
  nome: 'Administrador',
  perfil: 'ADMIN',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    // MODO DEV — sempre logado como admin
    return USUARIO_FAKE_DEV;

    // Pra reativar autenticação, troca o return de cima por:
    // const stored = localStorage.getItem('usuario');
    // return stored ? JSON.parse(stored) : null;
  });

  const login = async (loginNome: string, senha: string) => {
    const response = await api.post('/auth/login', { login: loginNome, senha });
    const { token, login, nome, perfil } = response.data;
    localStorage.setItem('token', token);
    const usuarioData = { login, nome, perfil };
    localStorage.setItem('usuario', JSON.stringify(usuarioData));
    setUsuario(usuarioData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, isAuthenticated: !!usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de AuthProvider');
  return ctx;
}