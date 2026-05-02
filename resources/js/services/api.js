import axios from 'axios';

const apiBaseMeta = document.querySelector('meta[name="api-base-url"]');
const API_URL = apiBaseMeta?.getAttribute('content') || window.location.origin + '/api';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add interceptor to include token in requests
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error);
        if (error.response?.status === 401) {
            // Token expired or invalid, clear auth
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            // Optionally redirect to login, but let components handle it
        }
        return Promise.reject(error);
    }
);

export default apiClient;
