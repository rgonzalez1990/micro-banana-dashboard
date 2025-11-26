import api from './api.service';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  email: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/admin/auth/login', credentials);
    if (response.data.access_token) {
      localStorage.setItem('admin_token', response.data.access_token);
    }
    return response.data;
  },

  logout() {
    localStorage.removeItem('admin_token');
  },

  getToken(): string | null {
    return localStorage.getItem('admin_token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};

