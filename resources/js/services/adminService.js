import apiClient from './api';

const adminService = {
    // Products
    getAdminProducts: async (page = 1, perPage = 15, search = '') => {
        const response = await apiClient.get('/admin/products', {
            params: { page, per_page: perPage, search },
        });
        return response.data;
    },

    createProduct: async (productData) => {
        const formData = new FormData();
        Object.keys(productData).forEach((key) => {
            formData.append(key, productData[key]);
        });
        const response = await apiClient.post('/admin/products', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data.product;
    },

    updateProduct: async (id, productData) => {
        const formData = new FormData();

        // Laravel only processes file uploads for POST, so use POST
        // with a method override to support file uploads on update.
        formData.append('_method', 'PUT');

        Object.keys(productData).forEach((key) => {
            if (productData[key] !== undefined && productData[key] !== null) {
                formData.append(key, productData[key]);
            }
        });

        const response = await apiClient.post(`/admin/products/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data.product;
    },

    deleteProduct: async (id) => {
        await apiClient.delete(`/admin/products/${id}`);
    },

    // Categories
    getAdminCategories: async (page = 1, perPage = 15) => {
        const response = await apiClient.get('/admin/categories', {
            params: { page, per_page: perPage },
        });
        return response.data;
    },

    createCategory: async (categoryData) => {
        const response = await apiClient.post('/admin/categories', categoryData);
        return response.data.category;
    },

    updateCategory: async (id, categoryData) => {
        const response = await apiClient.put(`/admin/categories/${id}`, categoryData);
        return response.data.category;
    },

    deleteCategory: async (id) => {
        await apiClient.delete(`/admin/categories/${id}`);
    },

    // Orders
    getAdminOrders: async (page = 1, perPage = 15, filters = {}) => {
        const response = await apiClient.get('/admin/orders', {
            params: { page, per_page: perPage, ...filters },
        });
        return response.data;
    },

    getAdminOrder: async (id) => {
        const response = await apiClient.get(`/admin/orders/${id}`);
        return response.data.order;
    },

    updateOrderStatus: async (id, status) => {
        const response = await apiClient.put(`/admin/orders/${id}/status`, { status });
        return response.data.order;
    },

    getDashboardStats: async () => {
        const response = await apiClient.get('/admin/dashboard/stats');
        return response.data;
    },

    getAdminUsers: async () => {
        const response = await apiClient.get('/admin/users');
        return response.data;
    },

    deleteAdminUser: async (id) => {
        const response = await apiClient.delete(`/admin/users/${id}`);
        return response.data;
    },
};

export default adminService;
