
import { ApiResponse } from '@/types';
import apiService from './api';

export const paymentService = {
  async verifyVNPayCallback(params: any): Promise<ApiResponse<string>> {
      // Pass all params to the backend for signature verification
      // The backend expects a Map<String, String>
      return await apiService.post<ApiResponse<string>>('/payment/vnpay-callback', params);
  }
};
