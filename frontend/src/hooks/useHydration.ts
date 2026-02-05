import { useEffect } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';

export const useHydration = () => {
  const setHydrated = useCartStore((state) => state.setHydrated);
  const isHydrated = useCartStore((state) => state.isHydrated);

  useEffect(() => {
    // Manually hydrate stores
    useCartStore.persist.rehydrate();
    useAuthStore.persist.rehydrate();
    setHydrated();
  }, [setHydrated]);

  return isHydrated;
};