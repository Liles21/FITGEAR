import apiClient from './api';

const notificationService = {
    getNotifications: async (page = 1, perPage = 10) => {
        const response = await apiClient.get('/notifications', {
            params: { page, per_page: perPage },
        });
        return response.data;
    },

    markAsRead: async (id) => {
        await apiClient.post(`/notifications/${id}/read`);
    },

    markAllAsRead: async () => {
        await apiClient.post('/notifications/read-all');
    },
};

export default notificationService;
