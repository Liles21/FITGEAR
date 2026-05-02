import apiClient from './api';

const productService = {
    getProducts: async (page = 1, perPage = 12, filters = {}) => {
        const params = { page, per_page: perPage, ...filters };
        const response = await apiClient.get('/products', { params });
        return response.data;
    },

    getProduct: async (id) => {
        const response = await apiClient.get(`/products/${id}`);
        return response.data.product;
    },

    getCategories: async () => {
        const response = await apiClient.get('/categories');
        return response.data.categories;
    },

    getCategory: async (id) => {
        const response = await apiClient.get(`/categories/${id}`);
        return response.data.category;
    },

    searchProducts: async (search) => {
        return productService.getProducts(1, 12, { search });
    },

    filterProducts: async (categoryId = null, minPrice = null, maxPrice = null, inStock = null) => {
        const filters = {};
        if (categoryId) filters.category_id = categoryId;
        if (minPrice) filters.min_price = minPrice;
        if (maxPrice) filters.max_price = maxPrice;
        if (inStock !== null) filters.in_stock = inStock ? '1' : '0';
        return productService.getProducts(1, 12, filters);
    },
};

export default productService;
