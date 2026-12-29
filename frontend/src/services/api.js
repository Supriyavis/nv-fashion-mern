import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('nv_jwt_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    (res) => res.data,
    (err) => {
        const message =
            err.response?.data?.error ||
            err.message ||
            'Something went wrong. Please try again.';
        const customErr = new Error(message);
        customErr.status = err.response?.status || 500;
        return Promise.reject(customErr);
    }
);

export const api = {
    // Store & Categories
    getStoreConfig: () => apiClient.get('/store'),
    getCategories: () => apiClient.get('/categories'),
    validateCoupon: (code, subtotal) => apiClient.post('/coupons/validate', { code, subtotal }),

    // Products & Reviews
    getProducts: (params = {}) => apiClient.get('/products', { params }),
    searchSuggestions: (q) => apiClient.get('/products/search', { params: { q } }),
    getProductById: (id) => apiClient.get(`/products/${id}`),
    submitReview: (payload) => apiClient.post('/reviews', payload),

    // Auth
    register: (payload) => apiClient.post('/auth/register', payload),
    login: (payload) => apiClient.post('/auth/login', payload),
    logout: () => apiClient.post('/auth/logout'),
    getMe: () => apiClient.get('/auth/me'),
    updateProfile: (payload) => apiClient.put('/auth/profile', payload),
    changePassword: (payload) => apiClient.put('/auth/change-password', payload),
    forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
    resetPassword: (payload) => apiClient.post('/auth/reset-password', payload),

    // Cart
    getCart: () => apiClient.get('/cart'),
    addToCart: (payload) => apiClient.post('/cart/add', payload),
    updateCartItem: (payload) => apiClient.put('/cart/update', payload),
    removeCartItem: (itemId, fromSaved = false) =>
        apiClient.delete(`/cart/remove/${itemId}?fromSaved=${fromSaved ? '1' : '0'}`),
    applyCartCoupon: (code) => apiClient.post('/cart/apply-coupon', { code }),

    // Wishlist
    getWishlist: () => apiClient.get('/wishlist'),
    toggleWishlist: (productId) => apiClient.post('/wishlist/toggle', { productId }),

    // Addresses
    getAddresses: () => apiClient.get('/addresses'),
    createAddress: (payload) => apiClient.post('/addresses', payload),
    updateAddress: (id, payload) => apiClient.put(`/addresses/${id}`, payload),
    deleteAddress: (id) => apiClient.delete(`/addresses/${id}`),

    // Orders & Payments
    placeCodOrder: (payload) => apiClient.post('/orders', payload),
    getMyOrders: () => apiClient.get('/orders/my-orders'),
    getOrderById: (id) => apiClient.get(`/orders/${id}`),
    trackOrder: (id) => apiClient.get(`/orders/${id}/track`),
    cancelOrder: (id, reason) => apiClient.post(`/orders/${id}/cancel`, { reason }),
    requestReturn: (id, reason) => apiClient.post(`/orders/${id}/return`, { reason }),

    createPaymentOrder: (payload) => apiClient.post('/payments/create-order', payload),
    verifyPayment: (payload) => apiClient.post('/payments/verify', payload),
    getPaymentStatus: (orderId) => apiClient.get(`/payments/status/${orderId}`),

    // Notifications
    getNotifications: () => apiClient.get('/notifications'),
    markNotificationRead: (id) => apiClient.patch(`/notifications/${id}/read`),
    markAllNotificationsRead: () => apiClient.patch('/notifications/read-all'),

    // Admin
    adminDashboard: () => apiClient.get('/admin/dashboard'),
    adminReports: () => apiClient.get('/admin/reports'),
    adminUploadImages: (formData) =>
        apiClient.post('/admin/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    adminGetProducts: () => apiClient.get('/admin/products'),
    adminCreateProduct: (payload) => apiClient.post('/admin/products', payload),
    adminUpdateProduct: (id, payload) => apiClient.patch(`/admin/products/${id}`, payload),
    adminDeleteProduct: (id) => apiClient.delete(`/admin/products/${id}`),
    adminGetOrders: (params) => apiClient.get('/admin/orders', { params }),
    adminUpdateOrderStatus: (id, payload) => apiClient.patch(`/admin/orders/${id}/status`, payload),
    adminRefundOrder: (id, payload) => apiClient.post(`/admin/orders/${id}/refund`, payload),
    adminGetCustomers: (q) => apiClient.get('/admin/customers', { params: { q } }),
    adminGetCustomerDetails: (id) => apiClient.get(`/admin/customers/${id}`),
    adminUpdateCustomer: (id, payload) => apiClient.patch(`/admin/customers/${id}`, payload),
    adminGetInventory: () => apiClient.get('/admin/inventory'),
    adminAdjustInventory: (payload) => apiClient.post('/admin/inventory/adjust', payload),
    adminGetCategories: () => apiClient.get('/admin/categories'),
    adminCreateCategory: (payload) => apiClient.post('/admin/categories', payload),
    adminDeleteCategory: (id) => apiClient.delete(`/admin/categories/${id}`),
    adminGetCoupons: () => apiClient.get('/admin/coupons'),
    adminCreateCoupon: (payload) => apiClient.post('/admin/coupons', payload),
    adminDeleteCoupon: (id) => apiClient.delete(`/admin/coupons/${id}`),
    adminGetReviews: () => apiClient.get('/admin/reviews'),
    adminToggleReview: (id, isApproved) => apiClient.patch(`/admin/reviews/${id}`, { isApproved }),
    adminGetSettings: () => apiClient.get('/admin/settings'),
    adminUpdateSettings: (payload) => apiClient.put('/admin/settings', payload)
};
