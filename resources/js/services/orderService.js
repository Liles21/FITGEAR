import apiClient from './api';

const orderService = {
    getOrders: async (page = 1, perPage = 10) => {
        const response = await apiClient.get('/orders', {
            params: { page, per_page: perPage },
        });
        return response.data;
    },

    getOrder: async (id) => {
        const response = await apiClient.get(`/orders/${id}`);
        return response.data.order;
    },

    checkout: async (paymentMethod, shippingAddress, billingAddress = null) => {
        const response = await apiClient.post('/orders/checkout', {
            payment_method: paymentMethod,
            shipping_address: shippingAddress,
            billing_address: billingAddress,
        });
        return response.data.order;
    },

    confirmPayment: async (orderId) => {
        const response = await apiClient.post(`/orders/${orderId}/confirm-payment`);
        return response.data.order;
    },
};

export default orderService;
