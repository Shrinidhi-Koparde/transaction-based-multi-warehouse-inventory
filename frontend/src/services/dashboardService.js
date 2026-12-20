import { isDemoMode } from '../config/env';
import {
  DEMO_EVENTS,
  DEMO_INVENTORY,
  DEMO_PRODUCTS,
  DEMO_TRANSFERS,
  DEMO_WAREHOUSES,
} from '../data/demoData';
import { INVENTORY_STATUS } from '../utils/inventoryMath';
import { TRANSFER_STATUS } from '../utils/transferWorkflow';
import { checkBackendHealth, simulateDemoDelay } from './api';
import { transferService } from './transferService';

export const dashboardService = {
  async getSummary() {
    if (isDemoMode()) {
      await simulateDemoDelay(180);

      const totalUnits = DEMO_INVENTORY.reduce((sum, item) => sum + item.onHand, 0);
      const totalAvailable = DEMO_INVENTORY.reduce((sum, item) => sum + item.availableStock, 0);
      const totalReserved = DEMO_INVENTORY.reduce((sum, item) => sum + item.reserved, 0);

      const statusCounts = {
        [INVENTORY_STATUS.CRITICAL]: 0,
        [INVENTORY_STATUS.LOW]: 0,
        [INVENTORY_STATUS.HEALTHY]: 0,
        [INVENTORY_STATUS.OVERSTOCK]: 0,
        [INVENTORY_STATUS.NO_DEMAND]: 0,
      };
      for (const item of DEMO_INVENTORY) {
        statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
      }

      const warehousePerformance = DEMO_WAREHOUSES.map((wh) => {
        const items = DEMO_INVENTORY.filter((r) => r.warehouseId === wh.id);
        const onHand = items.reduce((s, r) => s + r.onHand, 0);
        const available = items.reduce((s, r) => s + r.availableStock, 0);
        const transferable = items.reduce((s, r) => s + r.transferableStock, 0);
        const criticalCount = items.filter((r) => r.status === INVENTORY_STATUS.CRITICAL).length;
        return {
          id: wh.id,
          name: wh.shortName,
          fullName: wh.name,
          tier: wh.tier,
          capacity: wh.capacity,
          onHand,
          available,
          transferable,
          utilizationPct: Math.min(100, Number(((onHand / wh.capacity) * 100).toFixed(1))),
          status: wh.status,
          criticalCount,
        };
      });

      const pendingTransfers = DEMO_TRANSFERS.filter((t) =>
        [
          TRANSFER_STATUS.REQUESTED,
          TRANSFER_STATUS.RECOMMENDED,
          TRANSFER_STATUS.PENDING_APPROVAL,
        ].includes(t.status)
      ).length;
      const inTransitTransfers = DEMO_TRANSFERS.filter((t) =>
        [TRANSFER_STATUS.DISPATCHED, TRANSFER_STATUS.IN_TRANSIT].includes(t.status)
      ).length;
      const completedTransfers = DEMO_TRANSFERS.filter(
        (t) => t.status === TRANSFER_STATUS.RECEIVED
      ).length;

      const riskAlerts = [...DEMO_INVENTORY]
        .filter((i) => i.status === INVENTORY_STATUS.CRITICAL || i.status === INVENTORY_STATUS.LOW)
        .sort((a, b) => (a.doi ?? 999) - (b.doi ?? 999))
        .slice(0, 6);

      return {
        isDemo: true,
        kpis: {
          totalWarehouses: DEMO_WAREHOUSES.length,
          totalProducts: DEMO_PRODUCTS.length,
          totalInventoryUnits: totalUnits,
          totalAvailableUnits: totalAvailable,
          totalReservedUnits: totalReserved,
          lowStockProducts: statusCounts[INVENTORY_STATUS.LOW],
          criticalAlerts: statusCounts[INVENTORY_STATUS.CRITICAL],
          pendingTransfers,
          inTransitTransfers,
          completedTransfers,
        },
        riskDistribution: [
          { name: 'Healthy', key: INVENTORY_STATUS.HEALTHY, value: statusCounts[INVENTORY_STATUS.HEALTHY], color: '#10b981' },
          { name: 'Low Stock', key: INVENTORY_STATUS.LOW, value: statusCounts[INVENTORY_STATUS.LOW], color: '#f59e0b' },
          { name: 'Critical', key: INVENTORY_STATUS.CRITICAL, value: statusCounts[INVENTORY_STATUS.CRITICAL], color: '#dc2626' },
          { name: 'Overstock', key: INVENTORY_STATUS.OVERSTOCK, value: statusCounts[INVENTORY_STATUS.OVERSTOCK], color: '#2563eb' },
          { name: 'No Demand', key: INVENTORY_STATUS.NO_DEMAND, value: statusCounts[INVENTORY_STATUS.NO_DEMAND], color: '#64748b' },
        ],
        warehousePerformance,
        recentTransfers: DEMO_TRANSFERS.slice(0, 6),
        riskAlerts,
        recentEvents: DEMO_EVENTS.slice(0, 6),
      };
    }

    // API Mode: use ONLY actual Flask endpoints (/api/health + /api/monitoring/summary).
    // Never fabricate warehouse, product, or inventory counts that Flask does not expose yet.
    const health = await checkBackendHealth();
    let monitoring = null;
    let monitoringError = null;

    if (!health.online) {
      throw health.error || {
        status: 0,
        code: 'BACKEND_UNREACHABLE',
        message: health.message,
        isNetworkError: true,
      };
    }

    try {
      monitoring = await transferService.getMonitoringSummary();
    } catch (err) {
      monitoringError = err;
    }

    const transfers = monitoring?.transfers || [];
    const pendingTransfers = transfers.filter((t) =>
      ['PROPOSED', 'REQUESTED', 'RECOMMENDED', 'PENDING_APPROVAL'].includes(String(t.status).toUpperCase())
    ).length;
    const inTransitTransfers = transfers.filter((t) =>
      ['DISPATCHED', 'IN_TRANSIT'].includes(String(t.status).toUpperCase())
    ).length;
    const receivedTransfers = transfers.filter((t) =>
      ['RECEIVED', 'COMPLETED'].includes(String(t.status).toUpperCase())
    ).length;

    return {
      isDemo: false,
      health,
      monitoringError,
      missingEndpoints: [
        '/api/dashboard/summary',
        '/api/inventory',
        '/api/warehouses',
        '/api/risk/summary',
      ],
      kpis: {
        totalWarehouses: null,
        totalProducts: null,
        totalInventoryUnits: null,
        totalAvailableUnits: null,
        totalReservedUnits: null,
        lowStockProducts: null,
        criticalAlerts: monitoring?.discrepancyTransfers ?? null,
        pendingTransfers: monitoring ? pendingTransfers : null,
        inTransitTransfers: monitoring ? inTransitTransfers : null,
        completedTransfers: monitoring ? receivedTransfers : null,
        totalTransfers: monitoring?.totalTransfers ?? null,
        overdueTransfers: monitoring?.overdueTransfers ?? null,
        activeTransfers: monitoring?.activeTransfers ?? null,
      },
      riskDistribution: [],
      warehousePerformance: [],
      recentTransfers: transfers.slice(0, 8),
      riskAlerts: [],
      recentEvents: [],
    };
  },
};
