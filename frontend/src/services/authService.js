import apiClient from './apiClient';

export const authService = {
    register: async (payload) => {
        const { data } = await apiClient.post('/auth/register', payload);
        return data;
    },
    login: async (payload) => {
        const { data } = await apiClient.post('/auth/login', payload);
        return data;
    },
    demoLogin: async () => {
        const { data } = await apiClient.post('/auth/demo');
        return data;
    },
    getMe: async () => {
        const { data } = await apiClient.get('/auth/me');
        return data;
    },
    updateProfile: async (payload) => {
        const { data } = await apiClient.put('/auth/profile', payload);
        return data;
    }
};
