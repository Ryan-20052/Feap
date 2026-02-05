import { ApiResponse, Order, CreateOrderRequest, PaginatedResponse } from '@/types';
import apiService from './api';

export const orderService = {
  async createOrder(orderData: CreateOrderRequest): Promise<ApiResponse<{ order: Order; paymentUrl?: string }>> {
    return await apiService.post<ApiResponse<{ order: Order; paymentUrl?: string }>>('/orders', orderData);
  },

  async getMyOrders(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    status?: string;
  } = {}): Promise<ApiResponse<PaginatedResponse<Order>>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return await apiService.get<ApiResponse<PaginatedResponse<Order>>>(
      `/orders/my?${queryParams.toString()}`
    );
  },

  async getOrderById(orderId: number): Promise<ApiResponse<Order>> {
    return await apiService.get<ApiResponse<Order>>(`/orders/${orderId}`);
  },

  async cancelOrder(orderId: number): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(`/orders/${orderId}/cancel`);
  },

  // Admin methods
  async getAllOrders(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    orderNumber?: string;
    status?: string;
    paymentStatus?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<ApiResponse<PaginatedResponse<Order>>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return await apiService.get<ApiResponse<PaginatedResponse<Order>>>(
      `/admin/orders?${queryParams.toString()}`
    );
  },

  async updateOrderStatus(orderId: number, status: string): Promise<ApiResponse<string>> {
    return await apiService.put<ApiResponse<string>>(
      `/admin/orders/${orderId}/status?status=${status}`
    );
  },

  async getOrderStats(): Promise<ApiResponse<{
    totalOrders: number;
    pendingOrders: number;
    shippingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
    monthlyRevenue: number;
  }>> {
    return await apiService.get<ApiResponse<any>>('/admin/orders/stats');
  }
};