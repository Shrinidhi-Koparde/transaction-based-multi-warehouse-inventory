import { isDemoMode } from '../config/env';
import { DEMO_USERS, DEMO_WAREHOUSES } from '../data/demoData';
import { apiClient, simulateDemoDelay } from './api';

let demoUsersStore = DEMO_USERS.map((u) => ({ ...u }));

export const userService = {
  async getUsers() {
    if (isDemoMode()) {
      await simulateDemoDelay(160);
      return {
        items: [...demoUsersStore],
        warehouses: DEMO_WAREHOUSES,
        isDemo: true,
      };
    }

    const { data } = await apiClient.get('/users');
    return {
      items: Array.isArray(data) ? data : data?.items || [],
      isDemo: false,
    };
  },

  async createUser(payload) {
    if (isDemoMode()) {
      await simulateDemoDelay(200);
      const created = {
        id: `USR-${String(demoUsersStore.length + 1).padStart(3, '0')}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        role: payload.role,
        status: payload.status || 'ACTIVE',
        assignedWarehouseIds: payload.assignedWarehouseIds || [],
        phone: payload.phone || '—',
        lastActive: new Date().toISOString(),
      };
      demoUsersStore.unshift(created);
      return { item: created, isDemo: true };
    }

    const { data } = await apiClient.post('/users', payload);
    return { item: data?.item || data, isDemo: false };
  },

  async updateUser(id, patch) {
    if (isDemoMode()) {
      await simulateDemoDelay(180);
      const index = demoUsersStore.findIndex((u) => u.id === id);
      if (index === -1) throw { status: 404, code: 'NOT_FOUND', message: 'User not found.' };
      demoUsersStore[index] = { ...demoUsersStore[index], ...patch };
      return { item: demoUsersStore[index], isDemo: true };
    }

    const { data } = await apiClient.patch(`/users/${id}`, patch);
    return { item: data?.item || data, isDemo: false };
  },
};
