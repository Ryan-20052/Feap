import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, JwtResponse } from '@/types';
import { authService } from '@/services/auth';
import { useCartStore } from './cartStore';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrated: boolean;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  checkAuth: () => Promise<void>;
  setHydrated: (val: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      isHydrated: false,

      setHydrated: (val) => set({ isHydrated: val }),

      login: async (credentials) => {
        console.log('Auth store login called with:', credentials);
        set({ isLoading: true });
        try {
          const response = await authService.login(credentials);
          console.log('Auth service response:', response);
          if (response.success && response.data) {
            const { token, roles, ...userData } = response.data;
            
            // Backend returns roles as array of strings: ["ADMIN"], ["MANAGER"], or ["USER"]
            // We need to convert to Role objects with ROLE_ prefix
            const roleObjects = roles.map(roleName => {
              // Remove ROLE_ prefix if it exists, then add it back
              const cleanRole = roleName.replace('ROLE_', '');
              return {
                id: cleanRole === 'ADMIN' ? 3 : cleanRole === 'MANAGER' ? 2 : 1,
                name: `ROLE_${cleanRole}` as 'ROLE_USER' | 'ROLE_MANAGER' | 'ROLE_ADMIN',
                description: cleanRole
              };
            });
            
            const user = {
              ...userData,
              roles: roleObjects,
              status: 'ACTIVE' as const,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            
            console.log('Setting auth state with token:', token.substring(0, 20) + '...');
            console.log('User data with roles:', user);
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            console.log('Auth state updated successfully');
          } else {
            console.error('Login response not successful:', response);
            set({ isLoading: false });
            throw new Error(response.message || 'Login failed');
          }
        } catch (error) {
          console.error('Auth store login error:', error);
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        console.log('Logging out...');
        authService.logout();
        // Clear cart on logout to prevent cart sharing
        useCartStore.getState().clearCart();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      setUser: (user) => {
        console.log('Setting user:', user);
        set({ user, isAuthenticated: true });
      },

      setToken: (token) => {
        console.log('Setting token:', token.substring(0, 20) + '...');
        set({ token, isAuthenticated: true });
      },

      checkAuth: async () => {
        const token = authService.getToken();
        console.log('Checking auth, token exists:', !!token);
        if (!token) {
          set({ isAuthenticated: false, user: null, token: null });
          return;
        }

        set({ isLoading: true });
        try {
          const response = await authService.getCurrentUser();
          console.log('Current user response:', response);
          if (response.success && response.data) {
            set({
              user: response.data,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            console.log('Auth check successful');
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      skipHydration: true,
    }
  )
);