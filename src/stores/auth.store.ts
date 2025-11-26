import { create } from 'zustand';
import { authService } from '../services/auth.service';
import type { LoginCredentials } from '../services/auth.service';

interface AuthState {
  token: string | null;
  email: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

// Initialize from localStorage on store creation
const initialToken = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;

export const useAuthStore = create<AuthState>((set) => ({
  token: initialToken,
  email: null,
  isAuthenticated: !!initialToken,

  login: async (credentials: LoginCredentials) => {
    try {
      const response = await authService.login(credentials);
      set({
        token: response.access_token,
        email: response.email,
        isAuthenticated: true,
      });
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({
      token: null,
      email: null,
      isAuthenticated: false,
    });
  },

  checkAuth: () => {
    const token = authService.getToken();
    set({
      token,
      isAuthenticated: !!token,
    });
  },
}));

