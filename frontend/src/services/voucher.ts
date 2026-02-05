import apiService from './api';

export interface Voucher {
  id: number;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  startDate?: string;
  endDate?: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VoucherRequest {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  startDate?: string;
  endDate?: string;
  usageLimit?: number;
  isActive?: boolean;
}

export const voucherService = {
  // Admin endpoints
  getVouchers: async (page: number = 0, size: number = 10, keyword?: string, isActive?: boolean): Promise<any> => {
    let url = `/vouchers?page=${page}&size=${size}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    if (isActive !== undefined) url += `&isActive=${isActive}`;
    return await apiService.get(url);
  },

  createVoucher: async (data: VoucherRequest): Promise<any> => {
    return await apiService.post('/vouchers', data);
  },

  updateVoucher: async (id: number, data: VoucherRequest): Promise<any> => {
    return await apiService.put(`/vouchers/${id}`, data);
  },

  deleteVoucher: async (id: number): Promise<any> => {
    return await apiService.delete(`/vouchers/${id}`);
  },

  // Public endpoint
  validateVoucher: async (code: string, orderTotal: number): Promise<any> => {
    return await apiService.post('/vouchers/validate', { code, orderTotal });
  },
};

export default voucherService;
