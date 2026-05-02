import apiClient from './api';

const addressService = {
    getAddresses: async () => {
        const response = await apiClient.get('/addresses');
        return response.data.addresses || [];
    },

    addAddress: async (addressData) => {
        const response = await apiClient.post('/addresses', addressData);
        return response.data.address;
    },

    updateAddress: async (addressId, addressData) => {
        const response = await apiClient.put(`/addresses/${addressId}`, addressData);
        return response.data.address;
    },

    deleteAddress: async (addressId) => {
        await apiClient.delete(`/addresses/${addressId}`);
    },

    setDefaultAddress: async (addressId) => {
        const response = await apiClient.put(`/addresses/${addressId}/default`);
        return response.data.address;
    },
};

export default addressService;
