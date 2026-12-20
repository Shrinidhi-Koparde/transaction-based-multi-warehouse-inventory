import { isDemoMode } from '../config/env';
import {
  DEMO_DEMAND_TRENDS,
  DEMO_INVENTORY,
  DEMO_PRODUCTS,
  DEMO_TRANSFERS,
  DEMO_WAREHOUSES,
} from '../data/demoData';
import { INVENTORY_STATUS } from '../utils/inventoryMath';
import { apiClient, simulateDemoDelay } from './api';

export const reportService = {
  async getReports(params = {}) {
    if (isDemoMode()) {
      await simulateDemoDelay(180);
      let inventory = [...DEMO_INVENTORY];
      let transfers = [...DEMO_TRANSFERS];

      if (params.warehouseId && params.warehouseId !== 'ALL') {
        inventory = inventory.filter((i) => i.warehouseId === params.warehouseId);
        transfers = transfers.filter(
          (t) =>
            t.destinationWarehouseId === params.warehouseId ||
            t.sourceWarehouseId === params.warehouseId
        );
      }
      if (params.productId && params.productId !== 'ALL') {
        inventory = inventory.filter((i) => i.productId === params.productId);
        transfers = transfers.filter((t) => t.productId === params.productId);
      }
      if (params.status && params.status !== 'ALL') {
        transfers = transfers.filter((t) => t.status === params.status);
      }
      if (params.startDate) {
        const start = new Date(params.startDate).getTime();
        transfers = transfers.filter((t) => new Date(t.requestDate).getTime() >= start);
      }
      if (params.endDate) {
        const end = new Date(params.endDate).getTime() + 86400000;
        transfers = transfers.filter((t) => new Date(t.requestDate).getTime() <= end);
      }

      const warehouseSummary = DEMO_WAREHOUSES.filter(
        (w) => !params.warehouseId || params.warehouseId === 'ALL' || w.id === params.warehouseId
      ).map((w) => {
        const rows = inventory.filter((i) => i.warehouseId === w.id);
        const onHand = rows.reduce((s, r) => s + r.onHand, 0);
        const available = rows.reduce((s, r) => s + r.availableStock, 0);
        const reserved = rows.reduce((s, r) => s + r.reserved, 0);
        const transferable = rows.reduce((s, r) => s + r.transferableStock, 0);
        return {
          warehouseId: w.id,
          name: w.shortName,
          fullName: w.name,
          tier: w.tier,
          capacity: w.capacity,
          onHand,
          available,
          reserved,
          transferable,
          utilizationPct: Math.min(100, Number(((onHand / w.capacity) * 100).toFixed(1))),
          criticalCount: rows.filter((r) => r.status === INVENTORY_STATUS.CRITICAL).length,
        };
      });

      const transferStatusMap = {};
      for (const t of transfers) {
        transferStatusMap[t.status] = (transferStatusMap[t.status] || 0) + 1;
      }
      const transferStats = Object.entries(transferStatusMap).map(([status, count]) => ({
        status,
        count,
      }));

      const riskBreakdown = Object.values(INVENTORY_STATUS).map((status) => ({
        status,
        count: inventory.filter((i) => i.status === status).length,
      }));

      const productDistribution = DEMO_PRODUCTS.filter(
        (p) => !params.productId || params.productId === 'ALL' || p.id === params.productId
      )
        .map((p) => {
          const rows = inventory.filter((i) => i.productId === p.id);
          return {
            productId: p.id,
            sku: p.sku,
            name: p.name,
            category: p.category,
            totalOnHand: rows.reduce((s, r) => s + r.onHand, 0),
            totalAvailable: rows.reduce((s, r) => s + r.availableStock, 0),
            totalTransferable: rows.reduce((s, r) => s + r.transferableStock, 0),
            warehousesCovered: rows.length,
          };
        })
        .filter((p) => p.warehousesCovered > 0 || !params.warehouseId || params.warehouseId === 'ALL');

      return {
        isDemo: true,
        warehouses: DEMO_WAREHOUSES,
        products: DEMO_PRODUCTS,
        warehouseSummary,
        productDistribution,
        riskBreakdown,
        transferStats,
        transferHistory: transfers,
        demandTrends: DEMO_DEMAND_TRENDS,
      };
    }

    const { data } = await apiClient.get('/reports/summary', { params });
    return { ...data, isDemo: false };
  },
};
