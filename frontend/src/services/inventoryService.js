import { isDemoMode } from '../config/env';
import { DEMO_INVENTORY, DEMO_PRODUCTS, DEMO_WAREHOUSES } from '../data/demoData';
import { enrichInventoryRecord } from '../utils/inventoryMath';
import { apiClient, simulateDemoDelay } from './api';

export const inventoryService = {
  async getInventory(params = {}) {
    if (isDemoMode()) {
      await simulateDemoDelay(160);
      let rows = [...DEMO_INVENTORY];

      const { search, warehouseId, tier, status, category, sortBy, sortDir } = params;
      if (search) {
        const q = search.trim().toLowerCase();
        rows = rows.filter(
          (r) =>
            r.productName.toLowerCase().includes(q) ||
            r.sku.toLowerCase().includes(q) ||
            r.productId.toLowerCase().includes(q) ||
            r.warehouseName.toLowerCase().includes(q)
        );
      }
      if (warehouseId && warehouseId !== 'ALL') {
        rows = rows.filter((r) => r.warehouseId === warehouseId);
      }
      if (tier && tier !== 'ALL') {
        rows = rows.filter((r) => String(r.tier) === String(tier));
      }
      if (status && status !== 'ALL') {
        rows = rows.filter((r) => r.status === status);
      }
      if (category && category !== 'ALL') {
        rows = rows.filter((r) => r.category === category);
      }

      if (sortBy) {
        const dir = sortDir === 'desc' ? -1 : 1;
        rows.sort((a, b) => {
          const av = a[sortBy];
          const bv = b[sortBy];
          if (av === null || av === undefined) return 1;
          if (bv === null || bv === undefined) return -1;
          if (typeof av === 'number' && typeof bv === 'number') {
            return (av - bv) * dir;
          }
          return String(av).localeCompare(String(bv)) * dir;
        });
      }

      return {
        items: rows,
        total: rows.length,
        warehouses: DEMO_WAREHOUSES,
        products: DEMO_PRODUCTS,
        categories: [...new Set(DEMO_PRODUCTS.map((p) => p.category))],
        isDemo: true,
      };
    }

    const { data } = await apiClient.get('/inventory', { params });
    const rawItems = Array.isArray(data) ? data : data?.items || [];
    return {
      ...data,
      items: rawItems.map(enrichInventoryRecord),
      total: data?.total ?? rawItems.length,
      isDemo: false,
    };
  },

  async getProducts(params = {}) {
    if (isDemoMode()) {
      await simulateDemoDelay(100);
      return { items: DEMO_PRODUCTS, isDemo: true };
    }
    const { data } = await apiClient.get('/products', { params });
    return { items: Array.isArray(data) ? data : data?.items || [], isDemo: false };
  },
};
