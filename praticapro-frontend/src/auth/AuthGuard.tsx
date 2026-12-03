import type { ReactNode } from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from './AuthContext';

export default function AuthGuard({ children }: { children: ReactNode }) {
  // TODO: descomentar pra reativar a verificação de login
  // const { isAuthenticated } = useAuth();
  // if (!isAuthenticated) {
  //   return <Navigate to="/login" replace />;
  // }
  return <>{children}</>;
}