import assert from 'node:assert/strict';
import {
  INVENTORY_STATUS,
  calculateAvailableStock,
  calculateDOI,
  calculateProtectedStock,
  calculateTransferableStock,
  enrichInventoryRecord,
} from '../src/utils/inventoryMath.js';
import {
  SOURCE_WEIGHTS,
  calculateWeightedSourceScore,
  computeDijkstraRoute,
} from '../src/utils/sourceScoring.js';
import {
  TRANSFER_STATUS,
  canTransition,
} from '../src/utils/transferWorkflow.js';
import {
  ROLES,
  hasPermission,
  normalizeRole,
} from '../src/utils/roles.js';
import { formatDOI } from '../src/utils/formatters.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}

// 1. Inventory formulas
check('Available Stock = On-hand - Reserved (clamped at 0)', () => {
  assert.equal(calculateAvailableStock(500, 120), 380);
  assert.equal(calculateAvailableStock(40, 100), 0);
});

check('Protected Stock = Safety + Forecast Demand During Lead Time', () => {
  assert.equal(calculateProtectedStock(80, 170), 250);
});

check('Transferable Stock = max(0, Available - Protected)', () => {
  assert.equal(calculateTransferableStock(380, 250), 130);
  assert.equal(calculateTransferableStock(120, 250), 0);
});

check('DOI handles positive, zero, negative, null, and undefined ADD safely', () => {
  assert.equal(calculateDOI(100, 25), 4);
  assert.equal(calculateDOI(100, 0), null);
  assert.equal(calculateDOI(100, -10), null);
  assert.equal(calculateDOI(100, null), null);
  assert.equal(calculateDOI(100, undefined), null);
  assert.equal(formatDOI(null), 'N/A (No Demand)');
});

check('enrichInventoryRecord classifies CRITICAL and NO_DEMAND accurately', () => {
  const crit = enrichInventoryRecord({
    onHand: 110,
    reserved: 35,
    safetyStock: 80,
    averageDailyDemand: 85,
    leadTimeDays: 1,
  });
  assert.equal(crit.availableStock, 75);
  assert.equal(crit.protectedStock, 165);
  assert.equal(crit.transferableStock, 0);
  assert.equal(crit.deficitStock, 90);
  assert.equal(crit.status, INVENTORY_STATUS.CRITICAL);

  const noDemand = enrichInventoryRecord({
    onHand: 420,
    reserved: 0,
    safetyStock: 50,
    averageDailyDemand: 0,
    leadTimeDays: 2,
  });
  assert.equal(noDemand.doi, null);
  assert.equal(noDemand.hasValidAdd, false);
  assert.equal(noDemand.status, INVENTORY_STATUS.NO_DEMAND);
});

// 2. E2 Weighted Scoring (40 / 25 / 20 / 15)
check('E2 weights sum to 1.00 (40/25/20/15)', () => {
  const total =
    SOURCE_WEIGHTS.availability +
    SOURCE_WEIGHTS.distance +
    SOURCE_WEIGHTS.capacity +
    SOURCE_WEIGHTS.reliability;
  assert.equal(Number(total.toFixed(2)), 1.0);
});

check('E2 weighted source score computes exact weighted sum', () => {
  const res = calculateWeightedSourceScore({
    availability: 100,
    distance: 80,
    capacity: 50,
    reliability: 90,
  });
  // 0.40*100 + 0.25*80 + 0.20*50 + 0.15*90 = 40 + 20 + 10 + 13.5 = 83.5
  assert.equal(res.totalScore, 83.5);
  assert.equal(res.contributions.availability, 40);
  assert.equal(res.contributions.distance, 20);
  assert.equal(res.contributions.capacity, 10);
  assert.equal(res.contributions.reliability, 13.5);
});

// 3. Dijkstra Shortest-Path Routing
check('Dijkstra selects shorter multi-hop path over longer direct edge', () => {
  const graph = {
    A: [
      { to: 'B', distanceKm: 4, transitMinutes: 10 },
      { to: 'C', distanceKm: 20, transitMinutes: 40 },
    ],
    B: [
      { to: 'A', distanceKm: 4, transitMinutes: 10 },
      { to: 'C', distanceKm: 6, transitMinutes: 14 },
    ],
    C: [
      { to: 'A', distanceKm: 20, transitMinutes: 40 },
      { to: 'B', distanceKm: 6, transitMinutes: 14 },
    ],
  };
  const route = computeDijkstraRoute(graph, 'A', 'C');
  assert.equal(route.found, true);
  assert.deepEqual(route.path, ['A', 'B', 'C']);
  assert.equal(route.totalDistanceKm, 10);
  assert.equal(route.totalTransitMinutes, 24);
});

// 4. E4 Transfer Lifecycle Transitions
check('E4 transfer state machine enforces valid and blocks invalid transitions', () => {
  assert.equal(canTransition(TRANSFER_STATUS.REQUESTED, TRANSFER_STATUS.RECOMMENDED), true);
  assert.equal(canTransition(TRANSFER_STATUS.PENDING_APPROVAL, TRANSFER_STATUS.APPROVED), true);
  assert.equal(canTransition(TRANSFER_STATUS.PENDING_APPROVAL, TRANSFER_STATUS.REJECTED), true);
  assert.equal(canTransition(TRANSFER_STATUS.APPROVED, TRANSFER_STATUS.RESERVED), true);
  assert.equal(canTransition(TRANSFER_STATUS.IN_TRANSIT, TRANSFER_STATUS.PARTIALLY_FULFILLED), true);
  // Illegal jumps
  assert.equal(canTransition(TRANSFER_STATUS.REQUESTED, TRANSFER_STATUS.DISPATCHED), false);
  assert.equal(canTransition(TRANSFER_STATUS.RECEIVED, TRANSFER_STATUS.CANCELLED), false);
  assert.equal(canTransition(TRANSFER_STATUS.REJECTED, TRANSFER_STATUS.APPROVED), false);
});

// 5. RBAC Matrix
check('RBAC normalizes roles and restricts sensitive actions appropriately', () => {
  assert.equal(normalizeRole('ops_manager'), ROLES.OPERATIONS_MANAGER);
  assert.equal(hasPermission(ROLES.ADMIN, 'MANAGE_USERS'), true);
  assert.equal(hasPermission(ROLES.OPERATIONS_MANAGER, 'APPROVE_TRANSFERS'), true);
  assert.equal(hasPermission(ROLES.WAREHOUSE_OPERATOR, 'APPROVE_TRANSFERS'), false);
  assert.equal(hasPermission(ROLES.LOGISTICS_STAFF, 'RECEIVE_SHIPMENT'), true);
  assert.equal(hasPermission(ROLES.VIEWER_AUDITOR, 'CREATE_TRANSFER'), false);
  assert.equal(hasPermission(ROLES.VIEWER_AUDITOR, 'VIEW_REPORTS'), true);
});

console.log(`\nAll ${passed} domain verification checks passed.`);
