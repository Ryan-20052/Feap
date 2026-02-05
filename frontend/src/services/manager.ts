import apiService from './api';

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  outOfStockProducts: number;
  hiddenProducts: number;
  totalOrders: number;
  pendingOrders: number;
  shippingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
}

export const managerService = {
  // Dashboard
  getDashboardStats: async (): Promise<any> => {
    return await apiService.get('/manager/dashboard/stats');
  },

  // Product visibility
  updateProductVisibility: async (productId: number, isActive: boolean): Promise<any> => {
    return await apiService.patch(`/manager/products/${productId}/visibility`, { isActive });
  },

  // Stock management
  updateVariantStock: async (variantId: number, stockQuantity: number): Promise<any> => {
    return await apiService.patch(`/manager/variants/${variantId}/stock`, { stockQuantity });
  },

  // Price management
  updateVariantPrice: async (variantId: number, price: number, comparePrice?: number): Promise<any> => {
    return await apiService.patch(`/manager/variants/${variantId}/price`, { price, comparePrice });
  },

  // Product CRUD
  createProduct: async (productData: any): Promise<any> => {
    return await apiService.post('/manager/products', productData);
  },

  updateProduct: async (productId: number, productData: any): Promise<any> => {
    return await apiService.put(`/manager/products/${productId}`, productData);
  },

  getById: async (productId: number): Promise<any> => {
    return await apiService.get(`/manager/products/${productId}`);
  },
};

export default managerService;
