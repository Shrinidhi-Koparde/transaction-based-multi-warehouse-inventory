/**
 * CLEARLY ISOLATED SAMPLE DEMONSTRATION DATASET
 * --------------------------------------------------------------------------
 * This file is used ONLY when VITE_DATA_MODE=demo for UI development/preview.
 * It is NEVER presented as live PostgreSQL database data.
 * Switch VITE_DATA_MODE=api in .env to connect to the existing Flask backend.
 */

import { ROLES } from '../utils/roles';
import { TRANSFER_STATUS } from '../utils/transferWorkflow';
import { enrichInventoryRecord } from '../utils/inventoryMath';
import { calculateWeightedSourceScore, computeDijkstraRoute } from '../utils/sourceScoring';

export const DEMO_DATASET_META = Object.freeze({
  isDemo: true,
  label: 'Sample Demonstration Dataset',
  notice: 'Displaying isolated sample data for UI preview. Not connected to PostgreSQL.',
  lastSnapshot: '2026-12-20T06:45:00Z',
});

export const DEMO_USERS = [
  {
    id: 'USR-001',
    name: 'Amruta Jadagoud',
    email: 'admin@instock.demo',
    role: ROLES.ADMIN,
    status: 'ACTIVE',
    assignedWarehouseIds: [],
    lastActive: '2026-12-20T06:40:00Z',
    phone: '+91 98450 01001',
  },
  {
    id: 'USR-002',
    name: 'Rohan Kulkarni',
    email: 'ops@instock.demo',
    role: ROLES.OPERATIONS_MANAGER,
    status: 'ACTIVE',
    assignedWarehouseIds: ['WH-REG-01', 'WH-MOT-01', 'WH-MOT-02'],
    lastActive: '2026-12-20T06:32:00Z',
    phone: '+91 98450 01002',
  },
  {
    id: 'USR-003',
    name: 'Kavya Nair',
    email: 'warehouse@instock.demo',
    role: ROLES.WAREHOUSE_OPERATOR,
    status: 'ACTIVE',
    assignedWarehouseIds: ['DS-BLR-01', 'DS-BLR-02'],
    lastActive: '2026-12-20T06:25:00Z',
    phone: '+91 98450 01003',
  },
  {
    id: 'USR-004',
    name: 'Manjunath Gowda',
    email: 'logistics@instock.demo',
    role: ROLES.LOGISTICS_STAFF,
    status: 'ACTIVE',
    assignedWarehouseIds: ['WH-MOT-01', 'WH-MOT-02', 'DS-BLR-01', 'DS-BLR-03'],
    lastActive: '2026-12-20T06:18:00Z',
    phone: '+91 98450 01004',
  },
  {
    id: 'USR-005',
    name: 'Sneha Deshmukh',
    email: 'auditor@instock.demo',
    role: ROLES.VIEWER_AUDITOR,
    status: 'ACTIVE',
    assignedWarehouseIds: [],
    lastActive: '2026-12-19T17:10:00Z',
    phone: '+91 98450 01005',
  },
];

export const DEMO_WAREHOUSES = [
  {
    id: 'WH-REG-01',
    name: 'Karnataka Regional Warehouse – Bengaluru',
    shortName: 'Regional · Bengaluru',
    tier: 3,
    location: 'Peenya Industrial Area, Bengaluru',
    zone: 'West Bengaluru',
    capacity: 18000,
    status: 'OPERATIONAL',
    reliabilityScore: 96,
    manager: 'Rohan Kulkarni',
    contactEmail: 'regional.blr@instock.demo',
    operatingHours: '24 × 7',
  },
  {
    id: 'WH-MOT-01',
    name: 'Mother Warehouse – Bengaluru North',
    shortName: 'Mother · North',
    tier: 2,
    location: 'Yelahanka Hub, Bengaluru',
    zone: 'North Bengaluru',
    capacity: 8500,
    status: 'OPERATIONAL',
    reliabilityScore: 92,
    manager: 'Deepak Hegde',
    contactEmail: 'mother.north@instock.demo',
    operatingHours: '05:00 – 23:30',
  },
  {
    id: 'WH-MOT-02',
    name: 'Mother Warehouse – Bengaluru South',
    shortName: 'Mother · South',
    tier: 2,
    location: 'Electronic City Phase 1, Bengaluru',
    zone: 'South Bengaluru',
    capacity: 8000,
    status: 'OPERATIONAL',
    reliabilityScore: 89,
    manager: 'Prakash Rao',
    contactEmail: 'mother.south@instock.demo',
    operatingHours: '05:00 – 23:30',
  },
  {
    id: 'DS-BLR-01',
    name: 'Dark Store – Indiranagar',
    shortName: 'DS · Indiranagar',
    tier: 1,
    location: '100 Feet Rd, Indiranagar, Bengaluru',
    zone: 'Central East',
    capacity: 2200,
    status: 'OPERATIONAL',
    reliabilityScore: 91,
    manager: 'Kavya Nair',
    contactEmail: 'ds.indiranagar@instock.demo',
    operatingHours: '06:00 – 00:00',
  },
  {
    id: 'DS-BLR-02',
    name: 'Dark Store – Koramangala',
    shortName: 'DS · Koramangala',
    tier: 1,
    location: '80 Feet Rd, Koramangala, Bengaluru',
    zone: 'South East',
    capacity: 2400,
    status: 'OPERATIONAL',
    reliabilityScore: 88,
    manager: 'Kavya Nair',
    contactEmail: 'ds.koramangala@instock.demo',
    operatingHours: '06:00 – 00:00',
  },
  {
    id: 'DS-BLR-03',
    name: 'Dark Store – Whitefield',
    shortName: 'DS · Whitefield',
    tier: 1,
    location: 'ITPL Main Rd, Whitefield, Bengaluru',
    zone: 'East Bengaluru',
    capacity: 2500,
    status: 'OPERATIONAL',
    reliabilityScore: 86,
    manager: 'Arjun Shetty',
    contactEmail: 'ds.whitefield@instock.demo',
    operatingHours: '06:00 – 00:00',
  },
  {
    id: 'DS-BLR-04',
    name: 'Dark Store – Jayanagar',
    shortName: 'DS · Jayanagar',
    tier: 1,
    location: '4th Block, Jayanagar, Bengaluru',
    zone: 'South Central',
    capacity: 1900,
    status: 'MAINTENANCE',
    reliabilityScore: 84,
    manager: 'Neha Joshi',
    contactEmail: 'ds.jayanagar@instock.demo',
    operatingHours: '07:00 – 22:00',
  },
  {
    id: 'DS-BLR-05',
    name: 'Dark Store – Hebbal',
    shortName: 'DS · Hebbal',
    tier: 1,
    location: 'Bellary Rd, Hebbal, Bengaluru',
    zone: 'North Central',
    capacity: 2100,
    status: 'OPERATIONAL',
    reliabilityScore: 90,
    manager: 'Siddharth Bhat',
    contactEmail: 'ds.hebbal@instock.demo',
    operatingHours: '06:00 – 00:00',
  },
];

/**
 * Weighted undirected graph representing sample road distances between hubs.
 * Used exclusively by Dijkstra shortest-path route calculations (separate from E2 scoring).
 */
export const DEMO_ROUTE_GRAPH = {
  'WH-REG-01': [
    { to: 'WH-MOT-01', distanceKm: 18.4, transitMinutes: 38 },
    { to: 'WH-MOT-02', distanceKm: 28.6, transitMinutes: 56 },
    { to: 'DS-BLR-05', distanceKm: 13.8, transitMinutes: 29 },
  ],
  'WH-MOT-01': [
    { to: 'WH-REG-01', distanceKm: 18.4, transitMinutes: 38 },
    { to: 'DS-BLR-05', distanceKm: 7.2, transitMinutes: 16 },
    { to: 'DS-BLR-01', distanceKm: 14.5, transitMinutes: 31 },
    { to: 'DS-BLR-03', distanceKm: 22.8, transitMinutes: 46 },
  ],
  'WH-MOT-02': [
    { to: 'WH-REG-01', distanceKm: 28.6, transitMinutes: 56 },
    { to: 'DS-BLR-02', distanceKm: 12.4, transitMinutes: 27 },
    { to: 'DS-BLR-04', distanceKm: 13.9, transitMinutes: 30 },
    { to: 'DS-BLR-03', distanceKm: 19.6, transitMinutes: 41 },
  ],
  'DS-BLR-01': [
    { to: 'WH-MOT-01', distanceKm: 14.5, transitMinutes: 31 },
    { to: 'DS-BLR-02', distanceKm: 5.8, transitMinutes: 14 },
    { to: 'DS-BLR-03', distanceKm: 13.2, transitMinutes: 28 },
    { to: 'DS-BLR-05', distanceKm: 10.6, transitMinutes: 24 },
  ],
  'DS-BLR-02': [
    { to: 'WH-MOT-02', distanceKm: 12.4, transitMinutes: 27 },
    { to: 'DS-BLR-01', distanceKm: 5.8, transitMinutes: 14 },
    { to: 'DS-BLR-04', distanceKm: 6.4, transitMinutes: 16 },
  ],
  'DS-BLR-03': [
    { to: 'WH-MOT-01', distanceKm: 22.8, transitMinutes: 46 },
    { to: 'WH-MOT-02', distanceKm: 19.6, transitMinutes: 41 },
    { to: 'DS-BLR-01', distanceKm: 13.2, transitMinutes: 28 },
  ],
  'DS-BLR-04': [
    { to: 'WH-MOT-02', distanceKm: 13.9, transitMinutes: 30 },
    { to: 'DS-BLR-02', distanceKm: 6.4, transitMinutes: 16 },
  ],
  'DS-BLR-05': [
    { to: 'WH-REG-01', distanceKm: 13.8, transitMinutes: 29 },
    { to: 'WH-MOT-01', distanceKm: 7.2, transitMinutes: 16 },
    { to: 'DS-BLR-01', distanceKm: 10.6, transitMinutes: 24 },
  ],
};

export const DEMO_PRODUCTS = [
  { id: 'PRD-101', sku: 'MLK-TON-1L', name: 'Toned Milk 1L Pack', category: 'Dairy & Fresh', unit: 'packs' },
  { id: 'PRD-102', sku: 'BRD-WHL-400', name: 'Whole Wheat Bread 400g', category: 'Dairy & Fresh', unit: 'loaves' },
  { id: 'PRD-103', sku: 'RCE-BSM-5K', name: 'Basmati Rice 5kg', category: 'Staples', unit: 'bags' },
  { id: 'PRD-104', sku: 'OIL-SNF-1L', name: 'Sunflower Cooking Oil 1L', category: 'Staples', unit: 'bottles' },
  { id: 'PRD-105', sku: 'ATT-WHL-5K', name: 'Chakki Fresh Atta 5kg', category: 'Staples', unit: 'bags' },
  { id: 'PRD-106', sku: 'COF-INS-100', name: 'Instant Coffee Jar 100g', category: 'Beverages', unit: 'jars' },
  { id: 'PRD-107', sku: 'TEA-PRM-500', name: 'Assam Leaf Tea 500g', category: 'Beverages', unit: 'packs' },
  { id: 'PRD-108', sku: 'JCE-ORA-1L', name: 'Orange Juice Tetra 1L', category: 'Beverages', unit: 'cartons' },
  { id: 'PRD-109', sku: 'SNK-ALM-250', name: 'Roasted Almonds 250g', category: 'Snacks', unit: 'pouches' },
  { id: 'PRD-110', sku: 'FRZ-PEA-500', name: 'Frozen Green Peas 500g', category: 'Frozen', unit: 'packs' },
  { id: 'PRD-111', sku: 'PRC-SHP-340', name: 'Herbal Shampoo 340ml', category: 'Personal Care', unit: 'bottles' },
  { id: 'PRD-112', sku: 'SES-MNG-250', name: 'Seasonal Alphonso Pulp 250g', category: 'Snacks', unit: 'tins' },
];

const RAW_INVENTORY_RECORDS = [
  // PRD-101 Toned Milk 1L
  { id: 'INV-001', productId: 'PRD-101', warehouseId: 'WH-REG-01', onHand: 2800, reserved: 250, safetyStock: 600, averageDailyDemand: 320, leadTimeDays: 1 },
  { id: 'INV-002', productId: 'PRD-101', warehouseId: 'WH-MOT-01', onHand: 1120, reserved: 140, safetyStock: 260, averageDailyDemand: 190, leadTimeDays: 1 },
  { id: 'INV-003', productId: 'PRD-101', warehouseId: 'WH-MOT-02', onHand: 980, reserved: 110, safetyStock: 240, averageDailyDemand: 175, leadTimeDays: 1 },
  { id: 'INV-004', productId: 'PRD-101', warehouseId: 'DS-BLR-01', onHand: 110, reserved: 35, safetyStock: 80, averageDailyDemand: 85, leadTimeDays: 1 },
  { id: 'INV-005', productId: 'PRD-101', warehouseId: 'DS-BLR-02', onHand: 240, reserved: 25, safetyStock: 75, averageDailyDemand: 68, leadTimeDays: 1 },
  { id: 'INV-006', productId: 'PRD-101', warehouseId: 'DS-BLR-03', onHand: 340, reserved: 20, safetyStock: 70, averageDailyDemand: 55, leadTimeDays: 1 },
  { id: 'INV-007', productId: 'PRD-101', warehouseId: 'DS-BLR-05', onHand: 290, reserved: 30, safetyStock: 65, averageDailyDemand: 48, leadTimeDays: 1 },

  // PRD-102 Whole Wheat Bread
  { id: 'INV-008', productId: 'PRD-102', warehouseId: 'WH-REG-01', onHand: 1650, reserved: 120, safetyStock: 350, averageDailyDemand: 180, leadTimeDays: 1 },
  { id: 'INV-009', productId: 'PRD-102', warehouseId: 'WH-MOT-01', onHand: 780, reserved: 80, safetyStock: 190, averageDailyDemand: 110, leadTimeDays: 1 },
  { id: 'INV-010', productId: 'PRD-102', warehouseId: 'DS-BLR-01', onHand: 220, reserved: 15, safetyStock: 50, averageDailyDemand: 45, leadTimeDays: 1 },
  { id: 'INV-011', productId: 'PRD-102', warehouseId: 'DS-BLR-02', onHand: 72, reserved: 20, safetyStock: 65, averageDailyDemand: 52, leadTimeDays: 1 },
  { id: 'INV-012', productId: 'PRD-102', warehouseId: 'DS-BLR-03', onHand: 160, reserved: 10, safetyStock: 55, averageDailyDemand: 42, leadTimeDays: 1 },

  // PRD-103 Basmati Rice 5kg
  { id: 'INV-013', productId: 'PRD-103', warehouseId: 'WH-REG-01', onHand: 2450, reserved: 200, safetyStock: 400, averageDailyDemand: 95, leadTimeDays: 2 },
  { id: 'INV-014', productId: 'PRD-103', warehouseId: 'WH-MOT-01', onHand: 920, reserved: 90, safetyStock: 180, averageDailyDemand: 48, leadTimeDays: 2 },
  { id: 'INV-015', productId: 'PRD-103', warehouseId: 'WH-MOT-02', onHand: 880, reserved: 120, safetyStock: 170, averageDailyDemand: 52, leadTimeDays: 2 },
  { id: 'INV-016', productId: 'PRD-103', warehouseId: 'DS-BLR-03', onHand: 85, reserved: 25, safetyStock: 60, averageDailyDemand: 38, leadTimeDays: 2 },
  { id: 'INV-017', productId: 'PRD-103', warehouseId: 'DS-BLR-04', onHand: 145, reserved: 15, safetyStock: 40, averageDailyDemand: 18, leadTimeDays: 2 },

  // PRD-104 Sunflower Oil 1L
  { id: 'INV-018', productId: 'PRD-104', warehouseId: 'WH-REG-01', onHand: 2100, reserved: 180, safetyStock: 350, averageDailyDemand: 120, leadTimeDays: 2 },
  { id: 'INV-019', productId: 'PRD-104', warehouseId: 'WH-MOT-02', onHand: 690, reserved: 60, safetyStock: 150, averageDailyDemand: 60, leadTimeDays: 2 },
  { id: 'INV-020', productId: 'PRD-104', warehouseId: 'DS-BLR-01', onHand: 195, reserved: 15, safetyStock: 55, averageDailyDemand: 28, leadTimeDays: 2 },
  { id: 'INV-021', productId: 'PRD-104', warehouseId: 'DS-BLR-02', onHand: 140, reserved: 28, safetyStock: 70, averageDailyDemand: 40, leadTimeDays: 2 },
  { id: 'INV-022', productId: 'PRD-104', warehouseId: 'DS-BLR-05', onHand: 540, reserved: 15, safetyStock: 45, averageDailyDemand: 18, leadTimeDays: 2 },

  // PRD-105 Atta 5kg
  { id: 'INV-023', productId: 'PRD-105', warehouseId: 'WH-REG-01', onHand: 1900, reserved: 150, safetyStock: 320, averageDailyDemand: 110, leadTimeDays: 2 },
  { id: 'INV-024', productId: 'PRD-105', warehouseId: 'WH-MOT-01', onHand: 640, reserved: 55, safetyStock: 140, averageDailyDemand: 55, leadTimeDays: 2 },
  { id: 'INV-025', productId: 'PRD-105', warehouseId: 'DS-BLR-05', onHand: 95, reserved: 22, safetyStock: 55, averageDailyDemand: 44, leadTimeDays: 2 },
  { id: 'INV-026', productId: 'PRD-105', warehouseId: 'DS-BLR-04', onHand: 220, reserved: 18, safetyStock: 40, averageDailyDemand: 22, leadTimeDays: 2 },

  // PRD-106 Instant Coffee
  { id: 'INV-027', productId: 'PRD-106', warehouseId: 'WH-REG-01', onHand: 1180, reserved: 65, safetyStock: 180, averageDailyDemand: 45, leadTimeDays: 2 },
  { id: 'INV-028', productId: 'PRD-106', warehouseId: 'WH-MOT-01', onHand: 460, reserved: 35, safetyStock: 85, averageDailyDemand: 26, leadTimeDays: 2 },
  { id: 'INV-029', productId: 'PRD-106', warehouseId: 'DS-BLR-01', onHand: 64, reserved: 14, safetyStock: 40, averageDailyDemand: 28, leadTimeDays: 2 },
  { id: 'INV-030', productId: 'PRD-106', warehouseId: 'DS-BLR-03', onHand: 265, reserved: 10, safetyStock: 35, averageDailyDemand: 10, leadTimeDays: 2 },

  // PRD-107 Tea
  { id: 'INV-031', productId: 'PRD-107', warehouseId: 'WH-MOT-02', onHand: 720, reserved: 40, safetyStock: 120, averageDailyDemand: 35, leadTimeDays: 2 },
  { id: 'INV-032', productId: 'PRD-107', warehouseId: 'DS-BLR-02', onHand: 180, reserved: 12, safetyStock: 45, averageDailyDemand: 20, leadTimeDays: 2 },

  // PRD-108 Orange Juice
  { id: 'INV-033', productId: 'PRD-108', warehouseId: 'WH-REG-01', onHand: 1420, reserved: 90, safetyStock: 260, averageDailyDemand: 90, leadTimeDays: 1 },
  { id: 'INV-034', productId: 'PRD-108', warehouseId: 'WH-MOT-01', onHand: 530, reserved: 45, safetyStock: 110, averageDailyDemand: 42, leadTimeDays: 1 },
  { id: 'INV-035', productId: 'PRD-108', warehouseId: 'DS-BLR-03', onHand: 148, reserved: 30, safetyStock: 60, averageDailyDemand: 46, leadTimeDays: 1 },

  // PRD-109 Almonds
  { id: 'INV-036', productId: 'PRD-109', warehouseId: 'WH-REG-01', onHand: 950, reserved: 45, safetyStock: 140, averageDailyDemand: 28, leadTimeDays: 2 },
  { id: 'INV-037', productId: 'PRD-109', warehouseId: 'DS-BLR-01', onHand: 190, reserved: 8, safetyStock: 25, averageDailyDemand: 8, leadTimeDays: 2 },

  // PRD-110 Frozen Peas
  { id: 'INV-038', productId: 'PRD-110', warehouseId: 'WH-MOT-01', onHand: 420, reserved: 38, safetyStock: 95, averageDailyDemand: 38, leadTimeDays: 1 },
  { id: 'INV-039', productId: 'PRD-110', warehouseId: 'WH-MOT-02', onHand: 610, reserved: 25, safetyStock: 90, averageDailyDemand: 32, leadTimeDays: 1 },
  { id: 'INV-040', productId: 'PRD-110', warehouseId: 'DS-BLR-02', onHand: 54, reserved: 16, safetyStock: 42, averageDailyDemand: 26, leadTimeDays: 1 },

  // PRD-111 Herbal Shampoo
  { id: 'INV-041', productId: 'PRD-111', warehouseId: 'WH-REG-01', onHand: 1100, reserved: 50, safetyStock: 150, averageDailyDemand: 25, leadTimeDays: 2 },
  { id: 'INV-042', productId: 'PRD-111', warehouseId: 'DS-BLR-04', onHand: 310, reserved: 10, safetyStock: 30, averageDailyDemand: 9, leadTimeDays: 2 },

  // PRD-112 Seasonal product with ZERO / MISSING ADD to verify safe DOI handling
  { id: 'INV-043', productId: 'PRD-112', warehouseId: 'WH-REG-01', onHand: 420, reserved: 0, safetyStock: 50, averageDailyDemand: 0, leadTimeDays: 2 },
  { id: 'INV-044', productId: 'PRD-112', warehouseId: 'DS-BLR-05', onHand: 65, reserved: 0, safetyStock: 15, averageDailyDemand: null, leadTimeDays: 2 },
];

const warehouseById = Object.fromEntries(DEMO_WAREHOUSES.map((w) => [w.id, w]));
const productById = Object.fromEntries(DEMO_PRODUCTS.map((p) => [p.id, p]));

export const DEMO_INVENTORY = RAW_INVENTORY_RECORDS.map((row) => {
  const product = productById[row.productId];
  const warehouse = warehouseById[row.warehouseId];
  return enrichInventoryRecord({
    ...row,
    sku: product?.sku || row.productId,
    productName: product?.name || row.productId,
    category: product?.category || 'General',
    unit: product?.unit || 'units',
    warehouseName: warehouse?.name || row.warehouseId,
    warehouseShortName: warehouse?.shortName || row.warehouseId,
    tier: warehouse?.tier || 1,
    location: warehouse?.location || '—',
  });
});

export const DEMO_TRANSFERS = [
  {
    id: 'TRF-2026-0412',
    productId: 'PRD-101',
    sku: 'MLK-TON-1L',
    productName: 'Toned Milk 1L Pack',
    unit: 'packs',
    requiredQuantity: 180,
    sourceWarehouseId: null,
    destinationWarehouseId: 'DS-BLR-01',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-20T05:50:00Z',
    urgency: 'CRITICAL',
    status: TRANSFER_STATUS.REQUESTED,
    reason: 'Available stock dropped below safety threshold during morning peak orders.',
    assignedStaff: null,
    expectedDelivery: null,
    receivedQuantity: null,
    remarks: '',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-20T05:50:00Z', by: 'Kavya Nair', note: 'Transfer request submitted from Indiranagar Dark Store.' },
    ],
  },
  {
    id: 'TRF-2026-0411',
    productId: 'PRD-103',
    sku: 'RCE-BSM-5K',
    productName: 'Basmati Rice 5kg',
    unit: 'bags',
    requiredQuantity: 120,
    sourceWarehouseId: 'WH-MOT-02',
    destinationWarehouseId: 'DS-BLR-03',
    requestedBy: 'Arjun Shetty',
    requestDate: '2026-12-20T04:15:00Z',
    urgency: 'HIGH',
    status: TRANSFER_STATUS.RECOMMENDED,
    reason: 'DOI fell to 1.6 days ahead of weekend staples surge.',
    assignedStaff: null,
    expectedDelivery: null,
    receivedQuantity: null,
    remarks: 'E2 engine ranked Mother Warehouse – Bengaluru South #1.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-20T04:15:00Z', by: 'Arjun Shetty', note: 'Request logged for Whitefield Dark Store.' },
      { status: TRANSFER_STATUS.RECOMMENDED, at: '2026-12-20T04:18:00Z', by: 'E2 Engine (Demo)', note: 'Top eligible source: Mother Warehouse – Bengaluru South.' },
    ],
  },
  {
    id: 'TRF-2026-0410',
    productId: 'PRD-102',
    sku: 'BRD-WHL-400',
    productName: 'Whole Wheat Bread 400g',
    unit: 'loaves',
    requiredQuantity: 140,
    sourceWarehouseId: 'WH-MOT-01',
    destinationWarehouseId: 'DS-BLR-02',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-20T03:40:00Z',
    urgency: 'CRITICAL',
    status: TRANSFER_STATUS.PENDING_APPROVAL,
    reason: 'Stockout projected within 24 hours based on current ADD.',
    assignedStaff: null,
    expectedDelivery: '2026-12-20T14:00:00Z',
    receivedQuantity: null,
    remarks: 'Awaiting Operations Manager review.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-20T03:40:00Z', by: 'Kavya Nair', note: 'Urgent morning replenishment.' },
      { status: TRANSFER_STATUS.RECOMMENDED, at: '2026-12-20T03:43:00Z', by: 'E2 Engine (Demo)', note: 'Source recommended: Mother Warehouse – Bengaluru North.' },
      { status: TRANSFER_STATUS.PENDING_APPROVAL, at: '2026-12-20T03:46:00Z', by: 'Rohan Kulkarni', note: 'Submitted for approval queue.' },
    ],
  },
  {
    id: 'TRF-2026-0409',
    productId: 'PRD-106',
    sku: 'COF-INS-100',
    productName: 'Instant Coffee Jar 100g',
    unit: 'jars',
    requiredQuantity: 90,
    sourceWarehouseId: 'WH-MOT-01',
    destinationWarehouseId: 'DS-BLR-01',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-19T18:20:00Z',
    urgency: 'HIGH',
    status: TRANSFER_STATUS.PENDING_APPROVAL,
    reason: 'Available stock at 1.8 DOI; approaching holiday beverage promotion.',
    assignedStaff: null,
    expectedDelivery: '2026-12-20T16:30:00Z',
    receivedQuantity: null,
    remarks: 'Recommended from Bengaluru North hub.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-19T18:20:00Z', by: 'Kavya Nair', note: 'Submitted for replenishment.' },
      { status: TRANSFER_STATUS.RECOMMENDED, at: '2026-12-19T18:22:00Z', by: 'E2 Engine (Demo)', note: 'Mother Warehouse – Bengaluru North scored highest.' },
      { status: TRANSFER_STATUS.PENDING_APPROVAL, at: '2026-12-19T18:30:00Z', by: 'Rohan Kulkarni', note: 'Moved to pending approval.' },
    ],
  },
  {
    id: 'TRF-2026-0408',
    productId: 'PRD-105',
    sku: 'ATT-WHL-5K',
    productName: 'Chakki Fresh Atta 5kg',
    unit: 'bags',
    requiredQuantity: 110,
    sourceWarehouseId: 'WH-REG-01',
    destinationWarehouseId: 'DS-BLR-05',
    requestedBy: 'Siddharth Bhat',
    requestDate: '2026-12-19T15:10:00Z',
    urgency: 'HIGH',
    status: TRANSFER_STATUS.APPROVED,
    reason: 'Protected stock gap of 70 bags at Hebbal Dark Store.',
    assignedStaff: null,
    expectedDelivery: '2026-12-20T15:00:00Z',
    receivedQuantity: null,
    remarks: 'Approved; pending E3 atomic stock reservation.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-19T15:10:00Z', by: 'Siddharth Bhat', note: 'Hebbal stock below protected threshold.' },
      { status: TRANSFER_STATUS.PENDING_APPROVAL, at: '2026-12-19T15:20:00Z', by: 'E2 Engine (Demo)', note: 'Regional hub selected.' },
      { status: TRANSFER_STATUS.APPROVED, at: '2026-12-19T16:05:00Z', by: 'Rohan Kulkarni', note: 'Approved for E3 inventory reservation.' },
    ],
  },
  {
    id: 'TRF-2026-0407',
    productId: 'PRD-110',
    sku: 'FRZ-PEA-500',
    productName: 'Frozen Green Peas 500g',
    unit: 'packs',
    requiredQuantity: 75,
    sourceWarehouseId: 'WH-MOT-02',
    destinationWarehouseId: 'DS-BLR-02',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-19T12:00:00Z',
    urgency: 'CRITICAL',
    status: TRANSFER_STATUS.RESERVED,
    reason: 'Cold-chain stock critically low at Koramangala.',
    assignedStaff: 'Manjunath Gowda',
    expectedDelivery: '2026-12-20T11:30:00Z',
    receivedQuantity: null,
    remarks: 'Stock reserved under E3 demo preview; ready for dispatch.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-19T12:00:00Z', by: 'Kavya Nair', note: 'Critical cold-chain replenishment.' },
      { status: TRANSFER_STATUS.APPROVED, at: '2026-12-19T12:45:00Z', by: 'Rohan Kulkarni', note: 'Approved by Ops.' },
      { status: TRANSFER_STATUS.RESERVED, at: '2026-12-19T12:48:00Z', by: 'E3 Engine (Demo)', note: '75 packs reserved at Mother Warehouse – South.' },
    ],
  },
  {
    id: 'TRF-2026-0406',
    productId: 'PRD-104',
    sku: 'OIL-SNF-1L',
    productName: 'Sunflower Cooking Oil 1L',
    unit: 'bottles',
    requiredQuantity: 100,
    sourceWarehouseId: 'WH-REG-01',
    destinationWarehouseId: 'DS-BLR-02',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-19T08:15:00Z',
    urgency: 'MEDIUM',
    status: TRANSFER_STATUS.DISPATCHED,
    reason: 'Rebalance stock to maintain 5-day coverage.',
    assignedStaff: 'Manjunath Gowda',
    vehicleRef: 'KA-01-AG-4821',
    expectedDelivery: '2026-12-20T13:00:00Z',
    receivedQuantity: null,
    remarks: 'Dispatched from Peenya loading bay 3.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-19T08:15:00Z', by: 'Kavya Nair', note: 'Scheduled rebalance.' },
      { status: TRANSFER_STATUS.APPROVED, at: '2026-12-19T09:10:00Z', by: 'Rohan Kulkarni', note: 'Approved.' },
      { status: TRANSFER_STATUS.RESERVED, at: '2026-12-19T09:14:00Z', by: 'E3 Engine (Demo)', note: '100 bottles reserved.' },
      { status: TRANSFER_STATUS.DISPATCHED, at: '2026-12-20T05:10:00Z', by: 'Manjunath Gowda', note: 'Loaded on KA-01-AG-4821.' },
    ],
  },
  {
    id: 'TRF-2026-0405',
    productId: 'PRD-108',
    sku: 'JCE-ORA-1L',
    productName: 'Orange Juice Tetra 1L',
    unit: 'cartons',
    requiredQuantity: 85,
    sourceWarehouseId: 'WH-MOT-01',
    destinationWarehouseId: 'DS-BLR-03',
    requestedBy: 'Arjun Shetty',
    requestDate: '2026-12-19T06:00:00Z',
    urgency: 'HIGH',
    status: TRANSFER_STATUS.IN_TRANSIT,
    reason: 'Prevent stockout before evening beverage rush.',
    assignedStaff: 'Manjunath Gowda',
    vehicleRef: 'KA-05-MN-7734',
    expectedDelivery: '2026-12-20T09:15:00Z',
    receivedQuantity: null,
    remarks: 'Crossed KR Puram checkpoint at 06:30.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-19T06:00:00Z', by: 'Arjun Shetty', note: 'Evening coverage replenishment.' },
      { status: TRANSFER_STATUS.APPROVED, at: '2026-12-19T06:40:00Z', by: 'Rohan Kulkarni', note: 'Approved.' },
      { status: TRANSFER_STATUS.RESERVED, at: '2026-12-19T06:42:00Z', by: 'E3 Engine (Demo)', note: '85 cartons reserved.' },
      { status: TRANSFER_STATUS.DISPATCHED, at: '2026-12-20T04:55:00Z', by: 'Deepak Hegde', note: 'Departed Yelahanka hub.' },
      { status: TRANSFER_STATUS.IN_TRANSIT, at: '2026-12-20T05:30:00Z', by: 'Manjunath Gowda', note: 'En route via Outer Ring Road.' },
    ],
  },
  {
    id: 'TRF-2026-0404',
    productId: 'PRD-107',
    sku: 'TEA-PRM-500',
    productName: 'Assam Leaf Tea 500g',
    unit: 'packs',
    requiredQuantity: 60,
    sourceWarehouseId: 'WH-MOT-02',
    destinationWarehouseId: 'DS-BLR-02',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-18T10:30:00Z',
    urgency: 'MEDIUM',
    status: TRANSFER_STATUS.RECEIVED,
    reason: 'Routine weekly replenishment.',
    assignedStaff: 'Manjunath Gowda',
    vehicleRef: 'KA-01-AG-4821',
    expectedDelivery: '2026-12-18T17:00:00Z',
    receivedQuantity: 60,
    remarks: 'Received intact; verified batch label.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-18T10:30:00Z', by: 'Kavya Nair', note: 'Weekly stock replenishment.' },
      { status: TRANSFER_STATUS.APPROVED, at: '2026-12-18T11:05:00Z', by: 'Rohan Kulkarni', note: 'Approved.' },
      { status: TRANSFER_STATUS.RESERVED, at: '2026-12-18T11:08:00Z', by: 'E3 Engine (Demo)', note: '60 packs reserved.' },
      { status: TRANSFER_STATUS.DISPATCHED, at: '2026-12-18T13:20:00Z', by: 'Prakash Rao', note: 'Dispatched from Electronic City.' },
      { status: TRANSFER_STATUS.IN_TRANSIT, at: '2026-12-18T14:00:00Z', by: 'Manjunath Gowda', note: 'In transit.' },
      { status: TRANSFER_STATUS.RECEIVED, at: '2026-12-18T16:12:00Z', by: 'Kavya Nair', note: 'All 60 packs received and put away.' },
    ],
  },
  {
    id: 'TRF-2026-0403',
    productId: 'PRD-109',
    sku: 'SNK-ALM-250',
    productName: 'Roasted Almonds 250g',
    unit: 'pouches',
    requiredQuantity: 80,
    sourceWarehouseId: 'WH-REG-01',
    destinationWarehouseId: 'DS-BLR-01',
    requestedBy: 'Kavya Nair',
    requestDate: '2026-12-17T14:00:00Z',
    urgency: 'LOW',
    status: TRANSFER_STATUS.PARTIALLY_FULFILLED,
    reason: 'Restock festive snacks shelf.',
    assignedStaff: 'Manjunath Gowda',
    vehicleRef: 'KA-05-MN-7734',
    expectedDelivery: '2026-12-18T12:00:00Z',
    receivedQuantity: 68,
    remarks: '12 pouches damaged in transit; discrepancy logged for review.',
    history: [
      { status: TRANSFER_STATUS.DISPATCHED, at: '2026-12-18T08:00:00Z', by: 'Rohan Kulkarni', note: '80 pouches dispatched.' },
      { status: TRANSFER_STATUS.IN_TRANSIT, at: '2026-12-18T09:10:00Z', by: 'Manjunath Gowda', note: 'In transit.' },
      { status: TRANSFER_STATUS.PARTIALLY_FULFILLED, at: '2026-12-18T11:45:00Z', by: 'Kavya Nair', note: '68 accepted; 12 damaged pouches quarantined.' },
    ],
  },
  {
    id: 'TRF-2026-0402',
    productId: 'PRD-111',
    sku: 'PRC-SHP-340',
    productName: 'Herbal Shampoo 340ml',
    unit: 'bottles',
    requiredQuantity: 150,
    sourceWarehouseId: 'WH-REG-01',
    destinationWarehouseId: 'DS-BLR-04',
    requestedBy: 'Neha Joshi',
    requestDate: '2026-12-17T09:00:00Z',
    urgency: 'LOW',
    status: TRANSFER_STATUS.REJECTED,
    reason: 'Pre-maintenance buffer expansion.',
    assignedStaff: null,
    expectedDelivery: null,
    receivedQuantity: null,
    remarks: 'Rejected: Jayanagar store already has 33.3 DOI (overstock).',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-17T09:00:00Z', by: 'Neha Joshi', note: 'Buffer request.' },
      { status: TRANSFER_STATUS.PENDING_APPROVAL, at: '2026-12-17T09:15:00Z', by: 'Rohan Kulkarni', note: 'Reviewed DOI.' },
      { status: TRANSFER_STATUS.REJECTED, at: '2026-12-17T09:40:00Z', by: 'Rohan Kulkarni', note: 'Unnecessary transfer; destination overstocked.' },
    ],
  },
  {
    id: 'TRF-2026-0401',
    productId: 'PRD-104',
    sku: 'OIL-SNF-1L',
    productName: 'Sunflower Cooking Oil 1L',
    unit: 'bottles',
    requiredQuantity: 50,
    sourceWarehouseId: null,
    destinationWarehouseId: 'DS-BLR-05',
    requestedBy: 'Siddharth Bhat',
    requestDate: '2026-12-16T16:20:00Z',
    urgency: 'LOW',
    status: TRANSFER_STATUS.CANCELLED,
    reason: 'Duplicate manual request.',
    assignedStaff: null,
    expectedDelivery: null,
    receivedQuantity: null,
    remarks: 'Cancelled by requester after verifying existing stock.',
    history: [
      { status: TRANSFER_STATUS.REQUESTED, at: '2026-12-16T16:20:00Z', by: 'Siddharth Bhat', note: 'Request created.' },
      { status: TRANSFER_STATUS.CANCELLED, at: '2026-12-16T16:35:00Z', by: 'Siddharth Bhat', note: 'Cancelled as duplicate.' },
    ],
  },
];

export const DEMO_EVENTS = [
  {
    id: 'EVT-901',
    type: 'TRANSFER_REQUESTED',
    engine: 'E4',
    severity: 'WARNING',
    title: 'Critical transfer requested',
    message: 'TRF-2026-0412 requested 180 packs of Toned Milk 1L for DS · Indiranagar.',
    actor: 'Kavya Nair',
    timestamp: '2026-12-20T05:50:00Z',
    relatedId: 'TRF-2026-0412',
  },
  {
    id: 'EVT-902',
    type: 'IN_TRANSIT',
    engine: 'E4',
    severity: 'INFO',
    title: 'Shipment crossed checkpoint',
    message: 'TRF-2026-0405 (Orange Juice Tetra 1L) passed KR Puram en route to Whitefield.',
    actor: 'Manjunath Gowda',
    timestamp: '2026-12-20T05:30:00Z',
    relatedId: 'TRF-2026-0405',
  },
  {
    id: 'EVT-903',
    type: 'DISPATCHED',
    engine: 'E4',
    severity: 'INFO',
    title: 'Shipment dispatched',
    message: 'TRF-2026-0406 departed Regional Warehouse – Bengaluru on KA-01-AG-4821.',
    actor: 'Manjunath Gowda',
    timestamp: '2026-12-20T05:10:00Z',
    relatedId: 'TRF-2026-0406',
  },
  {
    id: 'EVT-904',
    type: 'RECOMMENDATION_READY',
    engine: 'E2',
    severity: 'INFO',
    title: 'E2 source ranking completed',
    message: 'Ranked 3 eligible sources for TRF-2026-0411 (Basmati Rice 5kg -> Whitefield).',
    actor: 'E2 Engine (Demo)',
    timestamp: '2026-12-20T04:18:00Z',
    relatedId: 'TRF-2026-0411',
  },
  {
    id: 'EVT-905',
    type: 'RISK_ALERT',
    engine: 'E1',
    severity: 'CRITICAL',
    title: 'Low DOI threshold breached',
    message: 'Whole Wheat Bread 400g at DS · Koramangala dropped to 1.0 day DOI.',
    actor: 'E1 Engine (Demo)',
    timestamp: '2026-12-20T03:38:00Z',
    relatedId: 'INV-011',
  },
  {
    id: 'EVT-906',
    type: 'TRANSFER_APPROVED',
    engine: 'E4',
    severity: 'SUCCESS',
    title: 'Transfer approved',
    message: 'TRF-2026-0408 approved for 110 bags of Atta 5kg to Hebbal Dark Store.',
    actor: 'Rohan Kulkarni',
    timestamp: '2026-12-19T16:05:00Z',
    relatedId: 'TRF-2026-0408',
  },
  {
    id: 'EVT-907',
    type: 'INVENTORY_RESERVED',
    engine: 'E3',
    severity: 'SUCCESS',
    title: 'Inventory reserved',
    message: '75 packs of Frozen Green Peas reserved at Mother Warehouse – South for TRF-2026-0407.',
    actor: 'E3 Engine (Demo)',
    timestamp: '2026-12-19T12:48:00Z',
    relatedId: 'TRF-2026-0407',
  },
  {
    id: 'EVT-908',
    type: 'PARTIAL_RECEIPT',
    engine: 'E4',
    severity: 'WARNING',
    title: 'Partial fulfillment logged',
    message: 'TRF-2026-0403 received 68/80 pouches at Indiranagar; 12 units quarantined.',
    actor: 'Kavya Nair',
    timestamp: '2026-12-18T11:45:00Z',
    relatedId: 'TRF-2026-0403',
  },
  {
    id: 'EVT-909',
    type: 'GOODS_RECEIVED',
    engine: 'E4',
    severity: 'SUCCESS',
    title: 'Goods received in full',
    message: 'TRF-2026-0404 (60 packs Assam Leaf Tea) verified at Koramangala.',
    actor: 'Kavya Nair',
    timestamp: '2026-12-18T16:12:00Z',
    relatedId: 'TRF-2026-0404',
  },
];

export const DEMO_DEMAND_TRENDS = [
  { date: '14 Dec', totalDemand: 1840, fulfilled: 1790, transfers: 11 },
  { date: '15 Dec', totalDemand: 1920, fulfilled: 1885, transfers: 14 },
  { date: '16 Dec', totalDemand: 2050, fulfilled: 1980, transfers: 16 },
  { date: '17 Dec', totalDemand: 2140, fulfilled: 2060, transfers: 19 },
  { date: '18 Dec', totalDemand: 2290, fulfilled: 2210, transfers: 17 },
  { date: '19 Dec', totalDemand: 2410, fulfilled: 2335, transfers: 21 },
  { date: '20 Dec', totalDemand: 2560, fulfilled: 2440, transfers: 12 },
];

/**
 * Computes E2 weighted source recommendations + separate Dijkstra routes
 * for a given product, destination warehouse, and required quantity using demo data.
 */
export function buildDemoRecommendations({ productId, destinationWarehouseId, requiredQuantity }) {
  const qty = Math.max(1, Number(requiredQuantity) || 1);
  const candidates = DEMO_INVENTORY.filter(
    (item) => item.productId === productId && item.warehouseId !== destinationWarehouseId
  );

  const eligible = [];
  const excluded = [];

  for (const item of candidates) {
    const wh = warehouseById[item.warehouseId];
    if (!wh) continue;

    if (wh.status !== 'OPERATIONAL') {
      excluded.push({
        warehouseId: wh.id,
        warehouseName: wh.name,
        tier: wh.tier,
        transferableStock: item.transferableStock,
        reason: `Warehouse status is ${wh.status} (unavailable for dispatch).`,
      });
      continue;
    }

    if (item.transferableStock <= 0) {
      excluded.push({
        warehouseId: wh.id,
        warehouseName: wh.name,
        tier: wh.tier,
        transferableStock: 0,
        reason: 'No transferable surplus above protected stock buffer.',
      });
      continue;
    }

    if (item.transferableStock < qty) {
      excluded.push({
        warehouseId: wh.id,
        warehouseName: wh.name,
        tier: wh.tier,
        transferableStock: item.transferableStock,
        reason: `Insufficient transferable stock (${item.transferableStock} < ${qty} required).`,
      });
      continue;
    }

    const route = computeDijkstraRoute(DEMO_ROUTE_GRAPH, wh.id, destinationWarehouseId);
    const totalWarehouseStock = DEMO_INVENTORY.filter((r) => r.warehouseId === wh.id).reduce(
      (sum, r) => sum + r.onHand,
      0
    );
    const utilizationPct = Math.min(100, (totalWarehouseStock / wh.capacity) * 100);

    // Normalized 0–100 component scores
    const availabilityScore = Math.min(100, (item.transferableStock / (qty * 4)) * 100);
    const distanceScore =
      route.found && route.totalDistanceKm !== null
        ? Math.max(10, Math.min(100, 100 - route.totalDistanceKm * 1.9))
        : 0;
    // Lower utilization = healthier spare outbound/staging capacity score
    const capacityScore = Math.max(15, Math.min(100, 100 - utilizationPct * 0.5));
    const reliabilityScore = wh.reliabilityScore || 85;

    const scored = calculateWeightedSourceScore({
      availability: availabilityScore,
      distance: distanceScore,
      capacity: capacityScore,
      reliability: reliabilityScore,
    });

    eligible.push({
      warehouseId: wh.id,
      warehouseName: wh.name,
      shortName: wh.shortName,
      tier: wh.tier,
      location: wh.location,
      transferableStock: item.transferableStock,
      availableStock: item.availableStock,
      protectedStock: item.protectedStock,
      remainingAfterTransfer: item.transferableStock - qty,
      distanceKm: route.totalDistanceKm,
      componentScores: {
        availability: Number(availabilityScore.toFixed(1)),
        distance: Number(distanceScore.toFixed(1)),
        capacity: Number(capacityScore.toFixed(1)),
        reliability: Number(reliabilityScore.toFixed(1)),
      },
      contributions: scored.contributions,
      weightedScore: scored.totalScore,
      route: {
        ...route,
        namedPath: route.path.map((id) => ({
          id,
          name: warehouseById[id]?.shortName || id,
          fullName: warehouseById[id]?.name || id,
          tier: warehouseById[id]?.tier || 1,
        })),
      },
      recommendationStatus: 'ELIGIBLE',
    });
  }

  eligible.sort((a, b) => b.weightedScore - a.weightedScore);
  eligible.forEach((entry, index) => {
    entry.rank = index + 1;
    entry.recommendationStatus = index === 0 ? 'RECOMMENDED' : 'ELIGIBLE';
  });

  return { eligible, excluded, isDemo: true };
}
