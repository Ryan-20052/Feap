import { ApiResponse, Product, ProductVariant } from '@/types';
import apiService from './api';
import { mockProducts } from '@/data/mockProducts';

interface ProductsResponse {
  content: Product[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const productService = {
  async getProducts(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    keyword?: string;
    category?: string;
    brand?: string;
    search?: string;
    sort?: string;
    limit?: number;
  } = {}): Promise<ApiResponse<{ products: Product[]; total: number }>> {
    const queryParams = new URLSearchParams();
    
    // Map frontend params to backend params
    if (params.search) params.keyword = params.search;
    if (params.sort) {
      if (params.sort === 'price_asc') {
        params.sortBy = 'variants.price';
        params.sortDir = 'asc';
      } else if (params.sort === 'price_desc') {
        params.sortBy = 'variants.price';
        params.sortDir = 'desc';
      } else if (params.sort === 'newest') {
        params.sortBy = 'createdAt';
        params.sortDir = 'desc';
      } else if (params.sort === 'popular') {
        params.sortBy = 'name';
        params.sortDir = 'asc';
      }
    }
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && 
          key !== 'search' && key !== 'sort' && key !== 'limit') {
        queryParams.append(key, value.toString());
      }
    });

    const response = await apiService.get<ApiResponse<ProductsResponse>>(
      `/products?${queryParams.toString()}`
    );
    
    // Transform Spring Boot Page response to our format
    if (response.success && response.data) {
      return {
        ...response,
        data: {
          products: response.data.content || [],
          total: response.data.totalElements || 0
        }
      };
    }
    
    return {
      ...response,
      data: { products: [], total: 0 }
    };
  },

  async getProductBySlug(slug: string): Promise<ApiResponse<Product>> {
    try {
      return await apiService.get<ApiResponse<Product>>(`/products/${slug}`);
    } catch (error) {
      console.warn('API not available, using mock data');
      // Fallback to mock data
      const product = mockProducts.find(p => p.slug === slug);
      if (product) {
        return {
          success: true,
          message: 'Product found',
          data: product
        };
      } else {
        return {
          success: false,
          message: 'Product not found',
          data: undefined
        };
      }
    }
  },

  async getProductVariants(productId: number): Promise<ApiResponse<ProductVariant[]>> {
    return await apiService.get<ApiResponse<ProductVariant[]>>(`/products/${productId}/variants`);
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    return await apiService.get<ApiResponse<string[]>>('/products/categories');
  },

  async getBrands(): Promise<ApiResponse<string[]>> {
    return await apiService.get<ApiResponse<string[]>>('/products/brands');
  },

  async getFeaturedProducts(limit: number = 8): Promise<ApiResponse<Product[]>> {
    return await apiService.get<ApiResponse<Product[]>>(`/products/featured?limit=${limit}`);
  },

  // Admin methods
  async getProductsForAdmin(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    keyword?: string;
    status?: string;
  } = {}): Promise<ApiResponse<ProductsResponse>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return await apiService.get<ApiResponse<ProductsResponse>>(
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
  }
};