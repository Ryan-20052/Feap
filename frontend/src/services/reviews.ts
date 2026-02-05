import apiService from './api';
import { ApiResponse, Review } from '@/types';

export interface CreateReviewData {
  productId: number;
  rating: number;
  comment: string;
}

export interface ProductReviewsResponse {
  reviews: Review[];
  totalPages: number;
  totalElements: number;
  averageRating: number;
}

export const reviewService = {
  createReview: async (data: CreateReviewData): Promise<ApiResponse<Review>> => {
    return await apiService.post('/reviews', data);
  },

  getProductReviews: async (productId: number, page: number = 0, size: number = 5): Promise<ApiResponse<ProductReviewsResponse>> => {
    return await apiService.get(`/reviews/product/${productId}?page=${page}&size=${size}`);
  },
};
