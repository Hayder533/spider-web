import axios from 'axios';

// Base URL for API requests
// In production, this would be configured based on the environment
const API_BASE_URL = '/api';

// Create axios instance with configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor - add auth token or other headers
apiClient.interceptors.request.use(
  (config) => {
    // Example: Add auth token if available
    // const token = localStorage.getItem('access_token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors or timeouts
    if (!error.response) {
      error.message = 'Network error - unable to reach the server';
    }

    // Handle specific HTTP error codes
    if (error.response) {
      const { status } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - could redirect to login
          console.warn('Unauthorized: Session may have expired');
          break;
        case 403:
          // Forbidden
          console.warn('Forbidden: Insufficient permissions');
          break;
        case 404:
          // Not found
          console.warn('Resource not found');
          break;
        case 500:
          // Server error
          console.error('Server error: Internal server error');
          break;
        default:
          console.error(`Request failed with status ${status}`);
      }
    }

    return Promise.reject(error);
  }
);

// Helper methods
const api = {
  // Get request
  get: async (endpoint, config = {}) => {
    const response = await apiClient.get(endpoint, config);
    return response.data;
  },

  // Post request
  post: async (endpoint, data = {}, config = {}) => {
    const response = await apiClient.post(endpoint, data, config);
    return response.data;
  },

  // Put request
  put: async (endpoint, data = {}, config = {}) => {
    const response = await apiClient.put(endpoint, data, config);
    return response.data;
  },

  // Patch request
  patch: async (endpoint, data = {}, config = {}) => {
    const response = await apiClient.patch(endpoint, data, config);
    return response.data;
  },

  // Delete request
  delete: async (endpoint, config = {}) => {
    const response = await apiClient.delete(endpoint, config);
    return response.data;
  },

  // Put combined request method
  request: async (method, endpoint, data = {}, config = {}) => {
    const response = await apiClient.request({
      method,
      url: endpoint,
      data,
      ...config,
    });
    return response.data;
  },

  // Set base URL (useful for different environments)
  setBaseURL: (url) => {
    apiClient.defaults.baseURL = url;
  },

  // Get base URL
  getBaseURL: () => apiClient.defaults.baseURL,

  // Check if request is currently in progress
  isLoading: () => {
    // Could be extended to track active requests
    return false;
  },

  // Get all active cancel tokens (for request cancellation)
  getCancelTokens: () => {
    return apiClient._tokenManager ? apiClient._tokenManager.tokens : {};
  },
};

export default api;
export {
  apiClient,
  API_BASE_URL,
};