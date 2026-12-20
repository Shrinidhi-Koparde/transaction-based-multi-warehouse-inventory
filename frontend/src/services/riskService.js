import { isDemoMode } from '../config/env';
import { DEMO_INVENTORY, DEMO_WAREHOUSES } from '../data/demoData';
import { INVENTORY_STATUS } from '../utils/inventoryMath';
import { apiClient, simulateDemoDelay } from './api';

export const riskService = {
  async getRiskAnalysis(params = {}) {
    if (isDemoMode()) {
      await simulateDemoDelay(170);
      let items = [...DEMO_INVENTORY];
      if (params.warehouseId && params.warehouseId !== 'ALL') {
        items = items.filter((r) => r.warehouseId === params.warehouseId);
      }
      if (params.tier && params.tier !== 'ALL') {
        items = items.filter((r) => String(r.tier) === String(params.tier));
      }
      if (params.status && params.status !== 'ALL') {
        items = items.filter((r) => r.status === params.status);
      }
      if (params.search) {
        const q = params.search.trim().toLowerCase();
        items = items.filter(
          (r) =>
            r.productName.toLowerCase().includes(q) ||
            r.sku.toLowerCase().includes(q) ||
            r.warehouseName.toLowerCase().includes(q)
        );
      }

      // Sort highest risk first (lowest DOI / largest deficit)
      items.sort((a, b) => {
        if (a.deficitStock !== b.deficitStock) return b.deficitStock - a.deficitStock;
        return (a.doi ?? 9999) - (b.doi ?? 9999);
      });

      const summary = {
        totalEvaluated: items.length,
        criticalCount: items.filter((i) => i.status === INVENTORY_STATUS.CRITICAL).length,
        lowCount: items.filter((i) => i.status === INVENTORY_STATUS.LOW).length,
        healthyCount: items.filter((i) => i.status === INVENTORY_STATUS.HEALTHY).length,
        noDemandCount: items.filter((i) => i.status === INVENTORY_STATUS.NO_DEMAND).length,
        totalDeficitUnits: items.reduce((s, i) => s + i.deficitStock, 0),
        totalTransferableUnits: items.reduce((s, i) => s + i.transferableStock, 0),
      };

      return { items, summary, warehouses: DEMO_WAREHOUSES, isDemo: true };
    }

    const { data } = await apiClient.get('/risk/summary', { params });
    return { ...data, isDemo: false };
  },
};
