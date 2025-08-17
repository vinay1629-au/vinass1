import axios from 'axios';

// Use env override if present, else default to your backend
const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001';

const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT from localStorage unless caller already set Authorization
axiosInstance.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  if (!config.headers.Authorization) {
    try {
      const raw = localStorage.getItem('rw_user');
      if (raw) {
        const { token } = JSON.parse(raw);
        if (token) {
          // Use simple string concatenation to avoid escape issues
          config.headers.Authorization = 'Bearer ' + token;
        }
      }
    } catch {}
  }
  return config;
});

export default axiosInstance;
