import { create } from 'zustand';
import { api } from '../lib/api';
export const useAuth = create((set) => ({
    token: localStorage.getItem('token'),
    login: async (email, password) => {
        const { token } = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', token);
        set({ token });
    },
    logout: () => {
        localStorage.removeItem('token');
        set({ token: null });
    },
}));
