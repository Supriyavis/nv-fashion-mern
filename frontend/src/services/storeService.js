import apiClient from './apiClient';

export const storeService = {
    getStoreConfig: async () => {
        const { data } = await apiClient.get('/store');
        return data;
    },
    subscribeNewsletter: async (email) => {
        const { data } = await apiClient.post('/newsletter', { email });
        return data;
    }
};
