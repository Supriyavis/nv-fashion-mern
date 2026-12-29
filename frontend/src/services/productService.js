import apiClient from './apiClient';

export const productService = {
    getProducts: async (params = {}) => {
        const { data } = await apiClient.get('/products', { params });
        return data;
    },
    getCategories: async () => {
        const { data } = await apiClient.get('/products/categories');
        return data;
    },
    getBrands: async () => {
        const { data } = await apiClient.get('/products/brands');
        return data;
    },
    getSuggestions: async (q) => {
        const { data } = await apiClient.get('/products/suggestions', { params: { q } });
        return data;
    },
    getProductById: async (id) => {
        const { data } = await apiClient.get(`/products/${encodeURIComponent(id)}`);
        return data;
    }
};
