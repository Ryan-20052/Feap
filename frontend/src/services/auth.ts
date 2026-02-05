import { ApiResponse, JwtResponse, LoginRequest, RegisterRequest, User } from '@/types';
import apiService from './api';

export const authService = {
  async login(credentials: LoginRequest): Promise<ApiResponse<JwtResponse>> {
    console.log('Auth service login called with:', credentials);
    try {
      const response = await apiService.post<ApiResponse<JwtResponse>>('/auth/login', credentials);
      console.log('API response:', response);
      
      if (response.success && response.data?.token) {
        console.log('Setting token in API service');
        apiService.setToken(response.data.token);
      }
      
      return response;
    } catch (error) {
      console.error('Auth service login error:', error);
      throw error;
    }
  },

  async register(userData: RegisterRequest): Promise<ApiResponse<string>> {
    return await apiService.post<ApiResponse<string>>('/auth/register', userData);
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return await apiService.get<ApiResponse<User>>('/auth/me');
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  },

  isAuthenticated(): boolean {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      return !!token;
    }
    return false;
  },

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  },

  hasRole(roles: string[], requiredRole: string): boolean {
    return roles.some(role => role === requiredRole);
  },

  hasAnyRole(roles: string[], requiredRoles: string[]): boolean {
    return roles.some(role => requiredRoles.includes(role));
  }
};