import axios from 'axios';

const API_BASE_URL = 'http://localhost:2005';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vault_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally (e.g. 401 Unauthorized)
api.interceptors.response.use(
  (response) => {
    // Backend uses a wrapper ApiResponse<T>: { success, message, data }
    // If response.data is the wrapper, we return it or its data component.
    // For convenience in frontend services, we can return the whole response or response.data.
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token is invalid/expired
      localStorage.removeItem('vault_token');
      localStorage.removeItem('vault_user');
      // Dispatch a custom event to notify components/Context
      window.dispatchEvent(new Event('vault-auth-expired'));
    }
    return Promise.reject(error);
  }
);

export default api;
