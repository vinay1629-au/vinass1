import axios from 'axios';

const API_BASE =
  (process && process.env && process.env.REACT_APP_API_BASE_URL && process.env.REACT_APP_API_BASE_URL.trim()) ||
  'http://localhost:5001';

const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT from localStorage unless caller already set Authorization
axiosInstance.interceptors.request.use((config) => {
  if (!config.headers) config.headers = {};
  if (!config.headers.Authorization) {
    try {
      const raw = localStorage.getItem('rw_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.token) {
          // Use string concatenation to avoid backtick / escaping issues
          config.headers.Authorization = 'Bearer ' + parsed.token;
        }
      }
    } catch (e) { /* ignore */ }
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      (err && err.response && err.response.data && err.response.data.message) ||
      err.message ||
      'Request failed';
    return Promise.reje
