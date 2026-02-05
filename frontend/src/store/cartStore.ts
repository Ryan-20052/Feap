import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, ProductVariant } from '@/types';
import { toast } from 'react-hot-toast';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  isHydrated: boolean;
  addItem: (variant: ProductVariant, quantity: number) => void;
  addToCart: (variant: ProductVariant, quantity: number) => void; // Alias for addItem
  removeItem: (variantId: number) => void;
  removeFromCart: (variantId: number) => void; // Alias for removeItem
  updateQuantity: (variantId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getItemQuantity: (variantId: number) => number;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setHydrated: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isHydrated: false,

      setHydrated: () => {
        set({ isHydrated: true });
      },

      addItem: (variant, quantity) => {
        const { items } = get();
        const existingItem = items.find(item => item.variantId === variant.id);

        if (existingItem) {
          const newQuantity = existingItem.quantity + quantity;
          if (newQuantity > variant.stockQuantity) {
            toast.error(`Chỉ còn ${variant.stockQuantity} sản phẩm trong kho`);
            return;
          }
          
          set({
            items: items.map(item =>
              item.variantId === variant.id
                ? { ...item, quantity: newQuantity }
                : item
            ),
          });
          toast.success(`Đã cập nhật số lượng sản phẩm`);
        } else {
          if (quantity > variant.stockQuantity) {
            toast.error(`Chỉ còn ${variant.stockQuantity} sản phẩm trong kho`);
            return;
          }
          
          set({
            items: [...items, { variantId: variant.id, variant, quantity }],
          });
          toast.success('Đã thêm sản phẩm vào giỏ hàng');
        }
      },

      addToCart: (variant, quantity) => {
        get().addItem(variant, quantity);
      },

      removeItem: (variantId) => {
        set({
          items: get().items.filter(item => item.variantId !== variantId),
        });
        toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
      },

      removeFromCart: (variantId) => {
        get().removeItem(variantId);
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId);
          return;
        }

        const { items } = get();
        const item = items.find(item => item.variantId === variantId);
        
        if (item && quantity > item.variant.stockQuantity) {
          toast.error(`Chỉ còn ${item.variant.stockQuantity} sản phẩm trong kho`);
          return;
        }

        set({
          items: items.map(item =>
            item.variantId === variantId
              ? { ...item, quantity }
              : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [] });
        toast.success('Đã xóa tất cả sản phẩm khỏi giỏ hàng');
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + (item.variant.price * item.quantity),
          0
        );
      },

      getItemQuantity: (variantId) => {
        const item = get().items.find(item => item.variantId === variantId);
        return item ? item.quantity : 0;
      },

      toggleCart: () => {
        set({ isOpen: !get().isOpen });
      },

      openCart: () => {
        set({ isOpen: true });
      },

      closeCart: () => {
        set({ isOpen: false });
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        items: state.items,
      }),
      skipHydration: true, // Add this to prevent hydration issues
    }
  )
);