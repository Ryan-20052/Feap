// User types
export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED' | 'SUSPENDED';
  roles: Role[];
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: number;
  name: 'ROLE_USER' | 'ROLE_MANAGER' | 'ROLE_ADMIN';
  description: string;
}

// Product types
export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  mainImage: string;
  images: string[];
  brand: string;
  category: string;
  isActive: boolean;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  variants: ProductVariant[];
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductVariant {
  id: number;
  sku: string;
  price: number;
  comparePrice?: number;
  costPrice?: number;
  color?: string;
  storage?: string;
  size?: string;
  stockQuantity: number;
  reservedQuantity: number;
  variantImage?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';
  product: Product;
  createdAt: string;
  updatedAt: string;
}

// Order types
export interface Order {
  id: number;
  orderNumber: string;
  user: User;
  orderItems: OrderItem[];
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: 'PENDING_CONFIRM' | 'PACKING' | 'SHIPPING' | 'SUCCESS' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  vnpayTransactionId?: string;
  vnpayResponseCode?: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity?: string;
  shippingDistrict?: string;
  shippingWard?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export interface OrderItem {
  id: number;
  productVariant: ProductVariant;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productName: string;
  variantSku: string;
  variantColor?: string;
  variantStorage?: string;
  variantSize?: string;
}

// Cart types
export interface CartItem {
  variantId: number;
  variant: ProductVariant;
  quantity: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// Auth types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  address?: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
}

// Order creation types
export interface CreateOrderRequest {
  items: OrderItemRequest[];
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity?: string;
  shippingDistrict?: string;
  shippingWard?: string;
  notes?: string;
  paymentMethod: string;
  voucherCode?: string;
}

export interface OrderItemRequest {
  productVariantId: number;
  quantity: number;
}