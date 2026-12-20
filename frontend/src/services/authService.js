import { isDemoMode } from '../config/env';
import { DEMO_USERS } from '../data/demoData';
import { apiClient, setStoredToken, simulateDemoDelay } from './api';

const DEMO_USER_STORAGE_KEY = 'instock_demo_user';

export function normalizeBackendUser(rawUser) {
  if (!rawUser) return null;
  const userId = rawUser.user_id ?? rawUser.id;
  const warehouseId = rawUser.warehouse_id ?? rawUser.warehouseId ?? null;
  const assignedWarehouseIds = Array.isArray(rawUser.assignedWarehouseIds)
    ? rawUser.assignedWarehouseIds
    : warehouseId !== null && warehouseId !== undefined
    ? [warehouseId]
    : [];

  return {
    id: userId,
    userId,
    name: rawUser.name || rawUser.email || 'Authenticated User',
    email: rawUser.email || '',
    role: rawUser.role || '',
    warehouseId,
    assignedWarehouseIds,
    active: rawUser.active ?? true,
  };
}

export const authService = {
  async login({ email, password }) {
    if (isDemoMode()) {
      await simulateDemoDelay(260);
      const matched =
        DEMO_USERS.find((u) => u.email.toLowerCase() === (email || '').trim().toLowerCase()) ||
        null;

      if (!matched) {
        throw {
          status: 401,
          code: 'INVALID_CREDENTIALS',
          message: 'Use one of the listed sample demo accounts (any password accepted in Demo Mode).',
        };
      }
      if (!password || String(password).trim().length < 3) {
        throw {
          status: 400,
          code: 'VALIDATION_ERROR',
          message: 'Please enter a password (minimum 3 characters in Demo Mode).',
        };
      }

      const token = `demo-token-${matched.id}`;
      setStoredToken(token);
      localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(matched));
      return { token, user: matched, isDemo: true };
    }

    const { data } = await apiClient.post('/auth/login', {
      email: String(email || '').trim().toLowerCase(),
      password,
    });

    const token = data?.access_token || data?.token;
    if (token) {
      setStoredToken(token);
    }

    const user = normalizeBackendUser(data?.user);
    return {
      token,
      tokenType: data?.token_type || 'Bearer',
      message: data?.message || 'Login successful.',
      user,
      isDemo: false,
    };
  },

  async logout() {
    if (isDemoMode()) {
      setStoredToken(null);
      localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      return { ok: true, isDemo: true };
    }

    try {
      await apiClient.post('/auth/logout');
    } finally {
      setStoredToken(null);
    }
    return { ok: true, isDemo: false };
  },

  async getCurrentUser() {
    if (isDemoMode()) {
      const saved = localStorage.getItem(DEMO_USER_STORAGE_KEY);
      if (!saved) return null;
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }

    const { data } = await apiClient.get('/auth/me');
    const rawUser = data?.user || data;
    return normalizeBackendUser(rawUser);
  },

  persistDemoUser(user) {
    if (isDemoMode() && user) {
      localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(user));
    }
  },
};
