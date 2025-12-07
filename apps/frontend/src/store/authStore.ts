import { create } from 'zustand';
import { persist } from "zustand/middleware";
import { AuthStore } from '../types/authTypes';

export const useAuthStore = create<AuthStore>()(persist((set) => ({
    isAuthenticated: false,
    setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
    accessToken: '',
    refreshToken: '',
    user: null,
    setAccessToken: (accessToken) => set({ accessToken }),
    setRefreshToken: (refreshToken) => set({ refreshToken }),
    setUser: (user) => set({ user }),
    clearAuth: () => set({ isAuthenticated: false, accessToken: '', refreshToken: '', user: null }),
}), {
    name: 'auth-store',
}));