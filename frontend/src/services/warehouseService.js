import { isDemoMode } from '../config/env';
import { DEMO_INVENTORY, DEMO_TRANSFERS, DEMO_WAREHOUSES } from '../data/demoData';
import { INVENTORY_STATUS } from '../utils/inventoryMath';
import { apiClient, simulateDemoDelay } from './api';

function enrichWarehouseWithMetrics(wh) {
  const stock = DEMO_INVENTORY.filter((item) => item.warehouseId === wh.id);
  const onHandUnits = stock.reduce((s, r) => s + r.onHand, 0);
  const reservedUnits = stock.reduce((s, r) => s + r.reserved, 0);
  const availableUnits = stock.reduce((s, r) => s + r.availableStock, 0);
  const transferableUnits = stock.reduce((s, r) => s + r.transferableStock, 0);
  const criticalCount = stock.filter((r) => r.status === INVENTORY_STATUS.CRITICAL).length;
  const lowCount = stock.filter((r) => r.status === INVENTORY_STATUS.LOW).length;
  const utilizationPct = Math.min(100, Number(((onHandUnits / wh.capacity) * 100).toFixed(1)));

  return {
    ...wh,
    skuCount: stock.length,
    onHandUnits,
    reservedUnits,
    availableUnits,
    transferableUnits,
    criticalCount,
    lowCount,
    utilizationPct,
  };
}

export const warehouseService = {
  async getWarehouses() {
    if (isDemoMode()) {
      await simulateDemoDelay(150);
      return {
        items: DEMO_WAREHOUSES.map(enrichWarehouseWithMetrics),
        isDemo: true,
      };
    }

    const { data } = await apiClient.get('/warehouses');
    return {
      items: Array.isArray(data) ? data : data?.items || [],
      isDemo: false,
    };
  },

  async getWarehouseById(warehouseId) {
    if (isDemoMode()) {
      await simulateDemoDelay(150);
      const base = DEMO_WAREHOUSES.find((w) => w.id === warehouseId);
      if (!base) {
        throw { status: 404, code: 'NOT_FOUND', message: `Warehouse ${warehouseId} not found.` };
      }
      const stock = DEMO_INVENTORY.filter((r) => r.warehouseId === warehouseId);
      const transfers = DEMO_TRANSFERS.filter(
        (t) => t.destinationWarehouseId === warehouseId || t.sourceWarehouseId === warehouseId
      );
      return {
        warehouse: enrichWarehouseWithMetrics(base),
        inventory: stock,
        transfers,
        isDemo: true,
      };
    }

    const { data } = await apiClient.get(`/warehouses/${warehouseId}`);
    return { ...data, isDemo: false };
  },
};
