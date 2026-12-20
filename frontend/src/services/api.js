import axios from 'axios';
import { ENV } from '../config/env';

const TOKEN_STORAGE_KEY = 'instock_auth_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = String(error?.config?.url || '');
    const isLoginAttempt = requestUrl.includes('/auth/login');
    const normalized = normalizeApiError(error);

    if (normalized.status === 401 && !isLoginAttempt) {
      setStoredToken(null);
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler(normalized);
      }
    }

    return Promise.reject(normalized);
  }
);

export function normalizeApiError(error) {
  if (!error) {
    return {
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred.',
      isNetworkError: false,
      isPendingBackend: false,
      details: null,
    };
  }

  // Already normalized error object
  if (typeof error.status === 'number' && typeof error.code === 'string' && !error.response) {
    return {
      isNetworkError: false,
      isPendingBackend: error.status === 404 || error.status === 501,
      details: null,
      ...error,
    };
  }

  if (error.response) {
    const { status, data } = error.response;
    const serverMessage =
      typeof data === 'string'
        ? data
        : data?.message || data?.msg || data?.detail || null;

    const code =
      data?.error ||
      (status === 400
        ? 'VALIDATION_ERROR'
        : status === 401
        ? 'UNAUTHORIZED'
        : status === 403
        ? 'FORBIDDEN'
        : status === 404
        ? 'ENDPOINT_NOT_FOUND'
        : status === 409
        ? 'CONFLICT'
        : status >= 500
        ? 'SERVER_ERROR'
        : `HTTP_${status}`);

    return {
      status,
      code,
      message:
        serverMessage ||
        (status === 400
          ? 'Invalid request payload. Please verify your inputs.'
          : status === 401
          ? 'Your session has expired or credentials are invalid. Please sign in again.'
          : status === 403
          ? 'You do not have permission to perform this action.'
          : status === 404
          ? 'Backend endpoint not found. See frontend/API_COMPATIBILITY_REPORT.md for exposed Flask routes.'
          : status === 409
          ? 'Conflict detected — check transfer/allocation status, stock availability, and permissions.'
          : status >= 500
          ? 'The Flask server encountered an internal error.'
          : 'The server returned an error response.'),
      isNetworkError: false,
      isPendingBackend: status === 404 || status === 501,
      details: data?.details || null,
    };
  }

  if (error.request) {
    return {
      status: 0,
      code: 'BACKEND_UNREACHABLE',
      message: `Unable to reach the Flask backend at ${ENV.API_BASE_URL}. Confirm Flask is running and CORS allows ${window.location?.origin || 'http://localhost:5173'}.`,
      isNetworkError: true,
      isPendingBackend: false,
      details: null,
    };
  }

  return {
    status: 0,
    code: 'REQUEST_ERROR',
    message: error.message || 'Failed to prepare API request.',
    isNetworkError: false,
    isPendingBackend: false,
    details: null,
  };
}

export async function checkBackendHealth() {
  try {
    const { data } = await apiClient.get('/health');
    return {
      online: data?.status === 'success',
      message: data?.message || 'MWRS API is running',
      raw: data,
    };
  } catch (error) {
    return {
      online: false,
      message: error?.message || 'Backend health check failed',
      error,
    };
  }
}

export function generateEventKey(prefix, entityId) {
  const cleanPrefix = String(prefix || 'EVT').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const cleanId = String(entityId ?? '0').replace(/[^A-Za-z0-9_-]/g, '');
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${cleanPrefix}-${cleanId}-${stamp}-${rand}`.slice(0, 120);
}

export function simulateDemoDelay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
