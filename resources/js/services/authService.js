import apiClient from './api';

const authService = {
    register: async (name, email, password, passwordConfirmation, phone = null, address = null) => {
        const response = await apiClient.post('/auth/register', {
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
            phone,
            address,
        });
        if (response.data.token) {
            localStorage.setItem('auth_token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    login: async (email, password) => {
        const response = await apiClient.post('/auth/login', {
            email,
            password,
        });
        if (response.data.token) {
            localStorage.setItem('auth_token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    logout: async () => {
        try {
            await apiClient.post('/auth/logout');
        } finally {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
        }
    },

    getCurrentUser: async () => {
        const response = await apiClient.get('/auth/me');
        return response.data.user;
    },

    updateProfile: async (name, phone, address, gender, dateOfBirth) => {
        const response = await apiClient.put('/auth/profile', {
            name,
            phone,
            address,
            gender,
            date_of_birth: dateOfBirth,
        });
        if (response.data.user) {
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data.user;
    },

    changePassword: async (currentPassword, newPassword, newPasswordConfirmation) => {
        const response = await apiClient.post('/auth/change-password', {
            current_password: currentPassword,
            new_password: newPassword,
            new_password_confirmation: newPasswordConfirmation,
        });
        return response.data;
    },

    getUser: () => {
        const user = localStorage.getItem('user');
        if (!user) return null;

        try {
            return JSON.parse(user);
        } catch (e) {
            console.error('Error parsing stored user from localStorage, clearing invalid data', e);
            localStorage.removeItem('user');
            localStorage.removeItem('auth_token');
            return null;
        }
    },

    isLoggedIn: () => {
        return !!localStorage.getItem('auth_token');
    },

    getToken: () => {
        return localStorage.getItem('auth_token');
    },
};

export default authService;
