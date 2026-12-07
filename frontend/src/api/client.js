import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'smartfarm_token';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD && !rawApiUrl) {
  throw new Error('VITE_API_URL is required in production');
}

export const API_BASE_URL = rawApiUrl || 'http://localhost:8080';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthRequest =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    if (!error.response) {
      error.isNetworkError = true;
      error.friendlyMessage = 'Server is waking up, please wait';
    }

    return Promise.reject(error);
  }
);

export function parseApiError(error, t) {
  if (!error) {
    return { message: t('errors.unexpected'), fieldErrors: {}, isNetworkError: false };
  }
  if (error.isNetworkError || !error.response) {
    return {
      message: t('errors.serverWakingUp'),
      fieldErrors: {},
      isNetworkError: true,
    };
  }
  const data = error.response.data || {};
  const fieldErrors = data.errors && typeof data.errors === 'object' ? data.errors : {};
  const message =
    data.message ||
    (typeof data.error === 'string' && data.error) ||
    t('errors.unexpected');

  return {
    message,
    fieldErrors,
    isNetworkError: false,
  };
}

export default client;
