import { isDemoMode } from '../config/env';
import { DEMO_EVENTS, DEMO_PRODUCTS, DEMO_TRANSFERS, DEMO_WAREHOUSES } from '../data/demoData';
import { canTransition, TRANSFER_STATUS } from '../utils/transferWorkflow';
import { apiClient, checkBackendHealth, generateEventKey, simulateDemoDelay } from './api';

// In-memory demo session state — reset on page reload; NEVER touches any database.
let demoTransfersStore = DEMO_TRANSFERS.map((t) => ({ ...t, history: [...(t.history || [])] }));
let demoEventsStore = DEMO_EVENTS.map((e) => ({ ...e }));

const warehouseMap = Object.fromEntries(DEMO_WAREHOUSES.map((w) => [w.id, w]));
const productMap = Object.fromEntries(DEMO_PRODUCTS.map((p) => [p.id, p]));

function hydrateTransfer(t) {
  return {
    ...t,
    destinationWarehouseName: warehouseMap[t.destinationWarehouseId]?.name || t.destinationWarehouseId,
    destinationShortName: warehouseMap[t.destinationWarehouseId]?.shortName || t.destinationWarehouseId,
    sourceWarehouseName: t.sourceWarehouseId
      ? warehouseMap[t.sourceWarehouseId]?.name || t.sourceWarehouseId
      : null,
    sourceShortName: t.sourceWarehouseId
      ? warehouseMap[t.sourceWarehouseId]?.shortName || t.sourceWarehouseId
      : null,
  };
}

function appendDemoEvent({ type, engine, severity, title, message, actor, relatedId }) {
  demoEventsStore.unshift({
    id: `EVT-${Date.now().toString().slice(-4)}`,
    type,
    engine,
    severity,
    title,
    message,
    actor,
    timestamp: new Date().toISOString(),
    relatedId,
  });
}

function applyDemoTransition(id, nextStatus, { actor, note, patch = {}, event }) {
  const index = demoTransfersStore.findIndex((t) => t.id === id);
  if (index === -1) {
    throw { status: 404, code: 'NOT_FOUND', message: `Transfer ${id} not found.` };
  }
  const current = demoTransfersStore[index];
  if (!canTransition(current.status, nextStatus)) {
    throw {
      status: 409,
      code: 'INVALID_TRANSITION',
      message: `Cannot transition transfer from ${current.status} to ${nextStatus}.`,
    };
  }
  const updated = {
    ...current,
    ...patch,
    status: nextStatus,
    history: [
      ...(current.history || []),
      { status: nextStatus, at: new Date().toISOString(), by: actor || 'Demo User', note },
    ],
  };
  demoTransfersStore[index] = updated;
  if (event) {
    appendDemoEvent({ ...event, actor: actor || 'Demo User', relatedId: id });
  }
  return hydrateTransfer(updated);
}

function validatePositiveQuantity(quantity) {
  const num = Number(quantity);
  if (!Number.isFinite(num) || num <= 0) {
    throw {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Quantity must be a positive number.',
      isNetworkError: false,
      isPendingBackend: false,
      details: null,
    };
  }
  return num;
}

export function normalizeMonitoringTransfer(raw) {
  if (!raw) return null;
  const qty = raw.quantities || {};
  const allocations = Array.isArray(raw.allocations) ? raw.allocations : [];
  return {
    id: String(raw.transfer_id ?? raw.id),
    transferId: raw.transfer_id ?? raw.id,
    requestId: raw.request_id ?? null,
    status: raw.status || 'UNKNOWN',
    createdAt: raw.created_at || null,
    updatedAt: raw.updated_at || null,
    requiredBy: raw.required_by || null,
    overdue: Boolean(raw.overdue),
    progressPercentage: Number(raw.progress_percentage ?? 0),
    quantities: {
      allocated: Number(qty.allocated ?? 0),
      reserved: Number(qty.reserved ?? 0),
      picked: Number(qty.picked ?? 0),
      received: Number(qty.received ?? 0),
      pendingReceipt: Number(qty.pending_receipt ?? 0),
      lost: Number(qty.lost ?? 0),
      damaged: Number(qty.damaged ?? 0),
      missing: Number(qty.missing ?? 0),
    },
    hasDiscrepancy: Boolean(raw.has_discrepancy),
    allocationCount: Number(raw.allocation_count ?? allocations.length),
    allocations: allocations.map((alloc) => ({
      allocationId: alloc.allocation_id,
      sourceWarehouseId: alloc.source_warehouse_id,
      status: alloc.status,
      allocatedQty: Number(alloc.allocated_qty ?? 0),
      reservedQty: Number(alloc.reserved_qty ?? 0),
      releasedQty: Number(alloc.released_qty ?? 0),
      pickedQty: Number(alloc.picked_qty ?? 0),
      receivedQty: Number(alloc.received_qty ?? 0),
      pendingReceiptQty: Number(alloc.pending_receipt_qty ?? 0),
      progressPercentage: Number(alloc.progress_percentage ?? 0),
      lostQty: Number(alloc.lost_qty ?? 0),
      damagedQty: Number(alloc.damaged_qty ?? 0),
      missingQty: Number(alloc.missing_qty ?? 0),
    })),
  };
}

export const transferService = {
  async getTransfers(params = {}) {
    if (isDemoMode()) {
      await simulateDemoDelay(160);
      let rows = demoTransfersStore.map(hydrateTransfer);
      if (params.status && params.status !== 'ALL') {
        rows = rows.filter((t) => t.status === params.status);
      }
      if (params.urgency && params.urgency !== 'ALL') {
        rows = rows.filter((t) => t.urgency === params.urgency);
      }
      if (params.search) {
        const q = params.search.trim().toLowerCase();
        rows = rows.filter(
          (t) =>
            t.id.toLowerCase().includes(q) ||
            t.productName.toLowerCase().includes(q) ||
            t.sku.toLowerCase().includes(q) ||
            (t.destinationWarehouseName || '').toLowerCase().includes(q) ||
            (t.sourceWarehouseName || '').toLowerCase().includes(q)
        );
      }
      rows.sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));
      return { items: rows, isDemo: true };
    }

    // Actual Flask backend does not yet expose GET /api/transfers;
    // return live monitoring records when authorized via GET /api/monitoring/summary.
    const { data } = await apiClient.get('/monitoring/summary');
    const summary = data?.data || data || {};
    const rawTransfers = Array.isArray(summary.transfers) ? summary.transfers : [];
    let items = rawTransfers.map(normalizeMonitoringTransfer);

    if (params.status && params.status !== 'ALL') {
      items = items.filter((t) => String(t.status).toUpperCase() === params.status);
    }
    if (params.search) {
      const q = params.search.trim().toLowerCase();
      items = items.filter(
        (t) =>
          String(t.transferId).toLowerCase().includes(q) ||
          String(t.requestId ?? '').toLowerCase().includes(q) ||
          String(t.status).toLowerCase().includes(q)
      );
    }

    return {
      items,
      summary: {
        totalTransfers: Number(summary.total_transfers ?? items.length),
        completedTransfers: Number(summary.completed_transfers ?? 0),
        overdueTransfers: Number(summary.overdue_transfers ?? 0),
        discrepancyTransfers: Number(summary.discrepancy_transfers ?? 0),
        activeTransfers: Number(summary.active_transfers ?? items.length),
      },
      isDemo: false,
      sourceEndpoint: '/api/monitoring/summary',
    };
  },

  async getMonitoringSummary() {
    if (isDemoMode()) {
      await simulateDemoDelay(140);
      const total = demoTransfersStore.length;
      const completed = demoTransfersStore.filter((t) => t.status === TRANSFER_STATUS.RECEIVED).length;
      return {
        totalTransfers: total,
        completedTransfers: completed,
        overdueTransfers: 0,
        discrepancyTransfers: demoTransfersStore.filter((t) => t.status === TRANSFER_STATUS.PARTIALLY_FULFILLED).length,
        activeTransfers: total - completed,
        transfers: [],
        isDemo: true,
      };
    }

    const { data } = await apiClient.get('/monitoring/summary');
    const summary = data?.data || data || {};
    const transfers = Array.isArray(summary.transfers)
      ? summary.transfers.map(normalizeMonitoringTransfer)
      : [];

    const receivedCount = transfers.filter(
      (t) => ['RECEIVED', 'COMPLETED'].includes(String(t.status).toUpperCase())
    ).length;

    return {
      totalTransfers: Number(summary.total_transfers ?? transfers.length),
      completedTransfers: Number(summary.completed_transfers ?? 0),
      receivedTransfers: receivedCount,
      overdueTransfers: Number(summary.overdue_transfers ?? 0),
      discrepancyTransfers: Number(summary.discrepancy_transfers ?? 0),
      activeTransfers: Number(summary.active_transfers ?? transfers.length),
      transfers,
      isDemo: false,
    };
  },

  async monitorTransfer(transferId) {
    if (isDemoMode()) {
      await simulateDemoDelay(120);
      const match = demoTransfersStore.find((t) => String(t.id) === String(transferId));
      if (!match) {
        throw { status: 404, code: 'NOT_FOUND', message: `Transfer ${transferId} not found.` };
      }
      return { item: hydrateTransfer(match), isDemo: true };
    }

    const { data } = await apiClient.get(`/monitoring/transfers/${transferId}`);
    return {
      item: normalizeMonitoringTransfer(data?.data || data),
      isDemo: false,
    };
  },

  async createTransfer(payload, user) {
    if (isDemoMode()) {
      await simulateDemoDelay(240);
      const product = productMap[payload.productId];
      const dest = warehouseMap[payload.destinationWarehouseId];
      if (!product || !dest) {
        throw { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid product or destination warehouse.' };
      }
      const id = `TRF-2026-${String(413 + demoTransfersStore.length).padStart(4, '0')}`;
      const newTransfer = {
        id,
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        unit: product.unit,
        requiredQuantity: Number(payload.requiredQuantity),
        sourceWarehouseId: null,
        destinationWarehouseId: dest.id,
        requestedBy: user?.name || 'Demo User',
        requestDate: new Date().toISOString(),
        urgency: payload.urgency,
        status: TRANSFER_STATUS.REQUESTED,
        reason: payload.reason.trim(),
        assignedStaff: null,
        expectedDelivery: null,
        receivedQuantity: null,
        remarks: '',
        history: [
          {
            status: TRANSFER_STATUS.REQUESTED,
            at: new Date().toISOString(),
            by: user?.name || 'Demo User',
            note: 'Created in Demo Mode preview.',
          },
        ],
      };
      demoTransfersStore.unshift(newTransfer);
      appendDemoEvent({
        type: 'TRANSFER_REQUESTED',
        engine: 'E4',
        severity: payload.urgency === 'CRITICAL' ? 'WARNING' : 'INFO',
        title: 'Transfer request created (Demo)',
        message: `${id} requested ${payload.requiredQuantity} ${product.unit} of ${product.name} for ${dest.shortName}.`,
        actor: user?.name || 'Demo User',
        relatedId: id,
      });
      return { item: hydrateTransfer(newTransfer), isDemo: true };
    }

    const { data } = await apiClient.post('/transfers', payload);
    return { item: data?.item || data?.data || data, isDemo: false };
  },

  async selectSource(transferId, { sourceWarehouseId }, user) {
    if (isDemoMode()) {
      await simulateDemoDelay(200);
      const t = demoTransfersStore.find((item) => item.id === transferId);
      if (!t) throw { status: 404, code: 'NOT_FOUND', message: 'Transfer not found.' };

      if (t.status === TRANSFER_STATUS.REQUESTED) {
        applyDemoTransition(transferId, TRANSFER_STATUS.RECOMMENDED, {
          actor: 'E2 Engine (Demo)',
          note: `Source selected: ${warehouseMap[sourceWarehouseId]?.shortName || sourceWarehouseId}.`,
          patch: { sourceWarehouseId },
        });
      }
      const updated = applyDemoTransition(transferId, TRANSFER_STATUS.PENDING_APPROVAL, {
        actor: user?.name,
        note: `Submitted for approval with source ${warehouseMap[sourceWarehouseId]?.shortName || sourceWarehouseId}.`,
        patch: { sourceWarehouseId },
        event: {
          type: 'SUBMITTED_FOR_APPROVAL',
          engine: 'E2',
          severity: 'INFO',
          title: 'Source attached & sent for approval (Demo)',
          message: `${transferId} assigned ${warehouseMap[sourceWarehouseId]?.shortName || sourceWarehouseId}.`,
        },
      });
      return { item: updated, isDemo: true };
    }

    const { data } = await apiClient.post(`/transfers/${transferId}/select-source`, { sourceWarehouseId });
    return { item: data?.item || data?.data || data, isDemo: false };
  },

  async approveTransfer(transferId, { note, remarks } = {}, user) {
    if (isDemoMode()) {
      await simulateDemoDelay(220);
      const finalNote = note ?? remarks ?? 'Approved for reservation.';
      const updated = applyDemoTransition(transferId, TRANSFER_STATUS.APPROVED, {
        actor: user?.name,
        note: finalNote,
        patch: { remarks: finalNote },
        event: {
          type: 'TRANSFER_APPROVED',
          engine: 'E4',
          severity: 'SUCCESS',
          title: 'Transfer approved (Demo)',
          message: `${transferId} approved by ${user?.name || 'Operations Manager'}.`,
        },
      });
      return { item: updated, isDemo: true };
    }

    const cleanNote = note ?? remarks ?? null;
    const { data } = await apiClient.post(`/transfers/${transferId}/approve`, {
      note: cleanNote === '' ? null : cleanNote,
    });
    return {
      success: Boolean(data?.data?.success ?? data?.status === 'success'),
      transferId: data?.data?.transfer_id ?? transferId,
      message: data?.data?.message || data?.message || 'Transfer approved successfully.',
      item: data?.data || data,
      isDemo: false,
    };
  },

  async rejectTransfer(transferId, { reason, remarks } = {}, user) {
    const finalReason = String(reason ?? remarks ?? '').trim();
    if (!finalReason) {
      throw {
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'A rejection reason is required.',
        isNetworkError: false,
        isPendingBackend: false,
        details: null,
      };
    }

    if (isDemoMode()) {
      await simulateDemoDelay(220);
      const updated = applyDemoTransition(transferId, TRANSFER_STATUS.REJECTED, {
        actor: user?.name,
        note: finalReason,
        patch: { remarks: finalReason },
        event: {
          type: 'TRANSFER_REJECTED',
          engine: 'E4',
          severity: 'WARNING',
          title: 'Transfer rejected (Demo)',
          message: `${transferId} rejected: ${finalReason}`,
        },
      });
      return { item: updated, isDemo: true };
    }

    const { data } = await apiClient.post(`/transfers/${transferId}/reject`, {
      reason: finalReason,
    });
    return {
      success: Boolean(data?.data?.success ?? data?.status === 'success'),
      transferId: data?.data?.transfer_id ?? transferId,
      message: data?.data?.message || data?.message || 'Transfer rejected successfully.',
      item: data?.data || data,
      isDemo: false,
    };
  },

  /**
   * Authoritative E3 allocation reservation:
   * POST /api/transfers/allocations/<allocation_id>/reserve
   */
  async reserveAllocation(allocationId, { quantity, eventKey } = {}) {
    const validQty = validatePositiveQuantity(quantity);
    const key = (eventKey && String(eventKey).trim()) || generateEventKey('RESERVE', allocationId);

    const { data } = await apiClient.post(`/transfers/allocations/${allocationId}/reserve`, {
      quantity: validQty,
      event_key: key,
    });

    return {
      success: Boolean(data?.data?.success ?? data?.status === 'success'),
      allocationId: data?.data?.allocation_id ?? allocationId,
      transactionId: data?.data?.transaction_id ?? null,
      eventKey: key,
      message: data?.data?.message || data?.message || 'Inventory reserved successfully.',
      data: data?.data || data,
      isDemo: false,
    };
  },

  /**
   * Authoritative E3/E4 allocation pickup/dispatch:
   * POST /api/transfers/allocations/<allocation_id>/pickup
   */
  async confirmPickup(allocationId, { quantity, eventKey } = {}) {
    const validQty = validatePositiveQuantity(quantity);
    const key = (eventKey && String(eventKey).trim()) || generateEventKey('PICKUP', allocationId);

    const { data } = await apiClient.post(`/transfers/allocations/${allocationId}/pickup`, {
      quantity: validQty,
      event_key: key,
    });

    return {
      success: Boolean(data?.data?.success ?? data?.status === 'success'),
      allocationId: data?.data?.allocation_id ?? allocationId,
      transactionId: data?.data?.transaction_id ?? null,
      eventKey: key,
      message: data?.data?.message || data?.message || 'Pickup confirmed successfully.',
      data: data?.data || data,
      isDemo: false,
    };
  },

  /**
   * Authoritative E3/E4 allocation receipt confirmation:
   * POST /api/transfers/allocations/<allocation_id>/receive
   */
  async confirmReceipt(allocationId, { quantity, eventKey } = {}) {
    const validQty = validatePositiveQuantity(quantity);
    const key = (eventKey && String(eventKey).trim()) || generateEventKey('RECEIVE', allocationId);

    const { data } = await apiClient.post(`/transfers/allocations/${allocationId}/receive`, {
      quantity: validQty,
      event_key: key,
    });

    return {
      success: Boolean(data?.data?.success ?? data?.status === 'success'),
      allocationId: data?.data?.allocation_id ?? allocationId,
      transactionId: data?.data?.transaction_id ?? null,
      eventKey: key,
      message: data?.data?.message || data?.message || 'Receipt confirmed successfully.',
      data: data?.data || data,
      isDemo: false,
    };
  },

  /**
   * Legacy transfer-level wrapper kept for Demo Mode compatibility.
   * In API mode, requires allocationId + quantity to hit the real Flask E3 endpoint.
   */
  async reserveInventory(transferId, user, allocationOptions) {
    if (isDemoMode()) {
      await simulateDemoDelay(260);
      const updated = applyDemoTransition(transferId, TRANSFER_STATUS.RESERVED, {
        actor: 'E3 Engine (Demo Preview)',
        note: 'Workflow preview only — real atomic reservation executes in Flask/PostgreSQL.',
        patch: { remarks: 'Reserved (Demo Preview — source inventory counts remain untouched).' },
        event: {
          type: 'INVENTORY_RESERVED',
          engine: 'E3',
          severity: 'SUCCESS',
          title: 'Reservation preview recorded (Demo)',
          message: `${transferId} marked RESERVED in UI preview. Live DB stock is unchanged.`,
        },
      });
      return { item: updated, isDemo: true };
    }

    if (!allocationOptions?.allocationId) {
      throw {
        status: 400,
        code: 'ALLOCATION_REQUIRED',
        message: 'Flask E3 requires an allocation_id and quantity to execute stock reservation.',
        isNetworkError: false,
        isPendingBackend: false,
        details: null,
      };
    }

    return this.reserveAllocation(allocationOptions.allocationId, {
      quantity: allocationOptions.quantity,
      eventKey: allocationOptions.eventKey,
    });
  },

  async dispatchShipment(transferId, { assignedStaff, vehicleRef, expectedDelivery, allocationId, quantity, eventKey } = {}, user) {
    if (isDemoMode()) {
      await simulateDemoDelay(220);
      const updated = applyDemoTransition(transferId, TRANSFER_STATUS.DISPATCHED, {
        actor: user?.name,
        note: `Dispatched with ${assignedStaff || 'Logistics Staff'} (${vehicleRef || 'Vehicle TBD'}).`,
        patch: { assignedStaff, vehicleRef, expectedDelivery },
        event: {
          type: 'DISPATCHED',
          engine: 'E4',
          severity: 'INFO',
          title: 'Shipment dispatched (Demo)',
          message: `${transferId} dispatched via ${vehicleRef || 'assigned carrier'}.`,
        },
      });
      return { item: updated, isDemo: true };
    }

    if (!allocationId) {
      throw {
        status: 400,
        code: 'ALLOCATION_REQUIRED',
        message: 'Flask pickup endpoint requires an allocation_id and quantity.',
        isNetworkError: false,
        isPendingBackend: false,
        details: null,
      };
    }

    return this.confirmPickup(allocationId, { quantity, eventKey });
  },

  async markInTransit(transferId, { checkpoint, notes }, user) {
    if (isDemoMode()) {
      await simulateDemoDelay(200);
      const updated = applyDemoTransition(transferId, TRANSFER_STATUS.IN_TRANSIT, {
        actor: user?.name,
        note: notes || `In transit — checkpoint: ${checkpoint || 'Departed hub'}.`,
        patch: { remarks: notes || checkpoint || '' },
        event: {
          type: 'IN_TRANSIT',
          engine: 'E4',
          severity: 'INFO',
          title: 'Shipment in transit (Demo)',
          message: `${transferId} updated at checkpoint: ${checkpoint || 'En route'}.`,
        },
      });
      return { item: updated, isDemo: true };
    }

    const { data } = await apiClient.post(`/transfers/${transferId}/in-transit`, { checkpoint, notes });
    return { item: data?.item || data, isDemo: false };
  },

  async receiveGoods(transferId, { receivedQuantity, notes, allocationId, eventKey } = {}, user) {
    if (isDemoMode()) {
      await simulateDemoDelay(240);
      const existing = demoTransfersStore.find((t) => t.id === transferId);
      if (!existing) throw { status: 404, code: 'NOT_FOUND', message: 'Transfer not found.' };
      const qty = Number(receivedQuantity);
      const isPartial = qty < existing.requiredQuantity;
      const nextStatus = isPartial ? TRANSFER_STATUS.PARTIALLY_FULFILLED : TRANSFER_STATUS.RECEIVED;

      const updated = applyDemoTransition(transferId, nextStatus, {
        actor: user?.name,
        note: notes || `Received ${qty} of ${existing.requiredQuantity} ${existing.unit}.`,
        patch: { receivedQuantity: qty, remarks: notes || '' },
        event: {
          type: isPartial ? 'PARTIAL_RECEIPT' : 'GOODS_RECEIVED',
          engine: 'E4',
          severity: isPartial ? 'WARNING' : 'SUCCESS',
          title: isPartial ? 'Partial receipt recorded (Demo)' : 'Goods received (Demo)',
          message: `${transferId} recorded ${qty}/${existing.requiredQuantity} ${existing.unit}.`,
        },
      });
      return { item: updated, isDemo: true };
    }

    if (!allocationId) {
      throw {
        status: 400,
        code: 'ALLOCATION_REQUIRED',
        message: 'Flask receipt endpoint requires an allocation_id and quantity.',
        isNetworkError: false,
        isPendingBackend: false,
        details: null,
      };
    }

    return this.confirmReceipt(allocationId, { quantity: receivedQuantity, eventKey });
  },

  async getEvents(params = {}) {
    if (isDemoMode()) {
      await simulateDemoDelay(140);
      let items = [...demoEventsStore];
      if (params.engine && params.engine !== 'ALL') {
        items = items.filter((e) => e.engine === params.engine);
      }
      if (params.severity && params.severity !== 'ALL') {
        items = items.filter((e) => e.severity === params.severity);
      }
      return {
        items,
        engines: [
          { code: 'E1', name: 'Demand & Inventory Risk Engine', status: 'DEMO_PREVIEW', description: 'ADD, DOI, and protected stock evaluation' },
          { code: 'E2', name: 'Source Selection & Route Optimization', status: 'DEMO_PREVIEW', description: 'Weighted scoring (40/25/20/15) + Dijkstra routing' },
          { code: 'E3', name: 'Transaction Management Engine', status: 'PENDING_BACKEND', description: 'Requires PostgreSQL transactional reservation API' },
          { code: 'E4', name: 'Operations Workflow & Monitoring', status: 'DEMO_PREVIEW', description: 'Lifecycle transitions, dispatch, receipt, and events' },
        ],
        isDemo: true,
      };
    }

    const health = await checkBackendHealth();
    let monitoringSummary = null;
    let monitoringError = null;

    try {
      monitoringSummary = await this.getMonitoringSummary();
    } catch (err) {
      monitoringError = err;
    }

    const engines = [
      {
        code: 'E1',
        name: 'Demand & Inventory Risk Engine',
        status: 'PENDING_BACKEND',
        description: 'Python engine implemented in backend/app/engines/e1_inventory_analysis; REST endpoint not yet exposed.',
      },
      {
        code: 'E2',
        name: 'Source Selection & Route Optimization',
        status: 'PENDING_BACKEND',
        description: 'Python engine implemented in backend/app/engines/e2_warehouse_optimization; REST endpoint not yet exposed.',
      },
      {
        code: 'E3',
        name: 'Transaction Management Engine',
        status: health.online ? 'ONLINE' : 'DEGRADED',
        description: 'Active PostgreSQL stored functions via /api/transfers/allocations/:id/{reserve,pickup,receive}.',
      },
      {
        code: 'E4',
        name: 'Operations Workflow & Monitoring',
        status: health.online && !monitoringError ? 'ONLINE' : health.online ? 'RESTRICTED' : 'DEGRADED',
        description: monitoringError
          ? `Monitoring summary restricted (${monitoringError.status || 'ERR'}): ${monitoringError.message}`
          : 'Live approval, rejection, and monitoring endpoints active via /api/transfers and /api/monitoring.',
      },
    ];

    return {
      items: [],
      engines,
      health,
      monitoringSummary,
      monitoringError,
      isDemo: false,
    };
  },
};
