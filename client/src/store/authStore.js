import { create } from 'zustand';
import api from '../services/api';

const useAuthStore = create((set, get) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

    // Initialize auth state
    initialize: async () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            set({ isLoading: false, isAuthenticated: false });
            return;
        }
        try {
            const { data } = await api.get('/auth/me');
            set({ user: data.data.user, isAuthenticated: true, isLoading: false });
        } catch {
            localStorage.removeItem('accessToken');
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    },

    register: async (userData) => {
        set({ error: null });
        try {
            const { data } = await api.post('/auth/register', userData);
            localStorage.setItem('accessToken', data.data.accessToken);
            set({ user: data.data.user, isAuthenticated: true, error: null });
            return data;
        } catch (error) {
            const msg = error.response?.data?.message || 'Registration failed';
            set({ error: msg });
            throw error;
        }
    },

    login: async (credentials) => {
        set({ error: null });
        try {
            const { data } = await api.post('/auth/login', credentials);
            localStorage.setItem('accessToken', data.data.accessToken);
            set({ user: data.data.user, isAuthenticated: true, error: null });
            return data;
        } catch (error) {
            const msg = error.response?.data?.message || 'Login failed';
            set({ error: msg });
            throw error;
        }
    },

    logout: async () => {
        try {
            await api.post('/auth/logout');
        } catch { } // silent
        localStorage.removeItem('accessToken');
        set({ user: null, isAuthenticated: false, error: null });
    },

    updateUser: (userData) => set({ user: { ...get().user, ...userData } }),

    clearError: () => set({ error: null }),
}));

export default useAuthStore;
