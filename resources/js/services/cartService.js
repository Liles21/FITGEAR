import apiClient from './api';

const cartService = {
    getCart: async () => {
        const response = await apiClient.get('/cart');
        return response.data.cart;
    },

    addItem: async (productId, quantity) => {
        const response = await apiClient.post('/cart/add', {
            product_id: productId,
            quantity,
        });
        return response.data.cart;
    },

    updateItem: async (itemId, quantity) => {
        const response = await apiClient.put(`/cart/items/${itemId}`, {
            quantity,
        });
        return response.data.cart;
    },

    removeItem: async (itemId) => {
        const response = await apiClient.delete(`/cart/items/${itemId}`);
        return response.data.cart;
    },

    clearCart: async () => {
        const response = await apiClient.delete('/cart/clear');
        return response.data.cart;
    },

    getCartCount: async () => {
        try {
            const cart = await cartService.getCart();
            return cart.items.reduce((count, item) => count + item.quantity, 0);
        } catch (error) {
            return 0;
        }
    },
};

export default cartService;
