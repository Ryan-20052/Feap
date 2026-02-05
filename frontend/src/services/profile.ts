import { ApiResponse, User } from '@/types';
import apiService from './api';

export interface UpdateProfileRequest {
  fullName?: string;
  phone?: string;
  address?: string;
}

export const profileService = {
  async getProfile(): Promise<ApiResponse<User>> {
    return await apiService.get<ApiResponse<User>>('/auth/me');
  },

  async updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<User>> {
    return await apiService.put<ApiResponse<User>>('/auth/profile', data);
  },

  async uploadAvatar(file: File): Promise<ApiResponse<{ avatar: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    
    return await apiService.post<ApiResponse<{ avatar: string }>>('/auth/upload-avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<ApiResponse<string>> {
    return await apiService.post<ApiResponse<string>>('/auth/change-password', {
      oldPassword,
      newPassword
    });
  }
};
