import { create } from 'zustand';

export type Role = 'admin' | 'team' | 'client';

interface AuthState {
  role: Role;
  setRole: (role: Role) => void;
  // Entidades simuladas do usuário logado
  user: {
    name: string;
    companyName?: string;
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  role: 'client', // Começamos como cliente para mostrar a visão principal
  user: {
    name: 'João',
    companyName: 'Empresa X',
  },
  setRole: (role) => set((state) => ({ 
    role, 
    user: role === 'client' 
      ? { name: 'João', companyName: 'Empresa X' }
      : { name: 'Equipe NEX', companyName: undefined }
  })),
}));
