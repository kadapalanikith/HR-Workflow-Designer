import axios from 'axios';

/**
 * Central Axios instance — all API calls flow through here.
 *
 * In development: Vite's proxy forwards /api/* → http://localhost:5000
 * In production:  VITE_API_URL must point to the deployed backend, e.g.
 *                 https://my-hr-workflow-api.onrender.com
 */
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Unwrap response data; surface readable error messages
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.message ||
      err.message ||
      'Network error — check your connection.';
    return Promise.reject(new Error(message));
  }
);

export default api;
