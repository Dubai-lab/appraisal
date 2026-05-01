/**
 * Centralized Axios Configuration
 * Base setup for all API calls to the backend
 */

import axios, { type AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors and token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't log 404 errors as they can be expected (e.g., no active cycle)
    if (error.response?.status !== 404) {
      const errorData = error.response?.data;
      console.error('❌ API Error:', {
        status: error.response?.status,
        message: errorData?.message,
        error: errorData?.error,
        fullError: errorData,
        // Extract validation errors if available
        validationErrors: Array.isArray(errorData?.message) ? errorData.message : null,
      });
      // Log detailed validation errors
      if (Array.isArray(errorData?.message)) {
        console.error('Validation Errors:', errorData.message);
      }
    }

    if (error.response?.status === 401) {
      // Only redirect if we're not on the login page and token was actually stored
      const token = localStorage.getItem('authToken');
      if (token && window.location.pathname !== '/login') {
        // Token expired or invalid
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;
