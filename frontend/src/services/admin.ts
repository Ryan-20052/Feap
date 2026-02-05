import { ApiResponse, Order, Product, User } from '@/types';
import apiService from './api';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  packingOrders: number;
  shippingOrders: number;
  lowStockProducts: Product[];
}

interface OrdersResponse {
  content: Order[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

interface UsersResponse {
  content: User[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const adminService = {
  // Dashboard & Analytics
  async getDashboardStats(): Promise<ApiResponse<any>> {
    return await apiService.get<ApiResponse<any>>('/admin/dashboard/stats');
  },

  async getRevenueChart(days: number = 7): Promise<ApiResponse<any>> {
    return await apiService.get<ApiResponse<any>>(`/admin/dashboard/chart/revenue?days=${days}`);
  },

  async getTopProducts(limit: number = 5): Promise<ApiResponse<any>> {
    return await apiService.get<ApiResponse<any>>(`/admin/dashboard/top-products?limit=${limit}`);
  },

  // Settings Management
  async getSystemSettings(): Promise<ApiResponse<any>> {
    return await apiService.get<ApiResponse<any>>('/admin/settings');
  },

  async updateSystemSettings(settings: any): Promise<ApiResponse<any>> {
    return await apiService.put<ApiResponse<any>>('/admin/settings', settings);
  },

  // Order Management
  async getAllOrders(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    status?: string;
    paymentStatus?: string;
  } = {}): Promise<ApiResponse<OrdersResponse>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return await apiService.get<ApiResponse<OrdersResponse>>(
      `/admin/orders?${queryParams.toString()}`
    );
  },

  async updateOrderStatus(orderId: number, status: string): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(
      `/admin/orders/${orderId}/status?status=${status}`
    );
  },

  // Product Management
  async getProductsForAdmin(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    keyword?: string;
    status?: string;
  } = {}): Promise<ApiResponse<any>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return await apiService.get<ApiResponse<any>>(
      `/admin/products?${queryParams.toString()}`
    );
  },

  async updateProductStatus(productId: number, status: string): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(
      `/admin/products/${productId}/status?status=${status}`
    );
  },

  async updateVariantStock(variantId: number, stockQuantity: number): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(
      `/admin/products/variants/${variantId}/stock?stockQuantity=${stockQuantity}`
    );
  },

  // User Management
  async getAllUsers(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    keyword?: string;
    status?: string;
  } = {}): Promise<ApiResponse<UsersResponse>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return await apiService.get<ApiResponse<UsersResponse>>(
      `/admin/users?${queryParams.toString()}`
    );
  },

  async updateUserStatus(userId: number, status: string): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(
      `/admin/users/${userId}/status?status=${status}`
    );
  },

  async updateUserRole(userId: number, roleId: number): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(
      `/admin/users/${userId}/role?roleId=${roleId}`
    );
  }
};