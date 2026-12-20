/**
 * Frontend Role-Based Access Control (RBAC) configuration.
 *
 * Map these role identifiers to match the exact role strings returned by your
 * Flask backend when connecting in API mode.
 *
 * Reminder: Frontend guards only control UX visibility. Real authorization
 * must always be enforced server-side by Flask.
 */

export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  OPERATIONS_MANAGER: 'OPERATIONS_MANAGER',
  WAREHOUSE_OPERATOR: 'WAREHOUSE_OPERATOR',
  LOGISTICS_STAFF: 'LOGISTICS_STAFF',
  VIEWER_AUDITOR: 'VIEWER_AUDITOR',
});

export const ROLE_META = Object.freeze({
  [ROLES.ADMIN]: {
    label: 'Admin',
    shortLabel: 'Admin',
    description: 'Full access to users, roles, system monitoring, and overall operations.',
    badgeVariant: 'teal',
  },
  [ROLES.OPERATIONS_MANAGER]: {
    label: 'Operations Manager',
    shortLabel: 'Ops Manager',
    description: 'Oversees dashboard, transfer requests, E2 recommendations, approvals, and monitoring.',
    badgeVariant: 'info',
  },
  [ROLES.WAREHOUSE_OPERATOR]: {
    label: 'Warehouse Operator',
    shortLabel: 'Warehouse Op',
    description: 'Manages assigned warehouse inventory, transfer requests, dispatch, and receipt.',
    badgeVariant: 'success',
  },
  [ROLES.LOGISTICS_STAFF]: {
    label: 'Logistics Staff',
    shortLabel: 'Logistics',
    description: 'Handles assigned shipments, transit updates, and delivery confirmation.',
    badgeVariant: 'warning',
  },
  [ROLES.VIEWER_AUDITOR]: {
    label: 'Viewer / Auditor',
    shortLabel: 'Auditor',
    description: 'Read-only access to authorized dashboards, inventory, monitoring, and reports.',
    badgeVariant: 'neutral',
  },
});

export const PERMISSIONS = Object.freeze({
  VIEW_DASHBOARD: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
    ROLES.VIEWER_AUDITOR,
  ],
  VIEW_INVENTORY: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.VIEWER_AUDITOR,
  ],
  VIEW_WAREHOUSES: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
    ROLES.VIEWER_AUDITOR,
  ],
  VIEW_RISK: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.VIEWER_AUDITOR,
  ],
  VIEW_TRANSFERS: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.VIEWER_AUDITOR,
  ],
  CREATE_TRANSFER: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
  ],
  VIEW_RECOMMENDATIONS: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.VIEWER_AUDITOR,
  ],
  VIEW_APPROVALS: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.VIEWER_AUDITOR,
  ],
  APPROVE_TRANSFERS: [ROLES.ADMIN, ROLES.OPERATIONS_MANAGER],
  RESERVE_STOCK: [ROLES.ADMIN, ROLES.OPERATIONS_MANAGER],
  VIEW_SHIPMENTS: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
    ROLES.VIEWER_AUDITOR,
  ],
  UPDATE_SHIPMENT: [
    ROLES.ADMIN,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
  ],
  DISPATCH_SHIPMENT: [ROLES.ADMIN, ROLES.WAREHOUSE_OPERATOR],
  RECEIVE_SHIPMENT: [
    ROLES.ADMIN,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
  ],
  VIEW_MONITORING: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
    ROLES.VIEWER_AUDITOR,
  ],
  VIEW_REPORTS: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.VIEWER_AUDITOR,
  ],
  MANAGE_USERS: [ROLES.ADMIN],
  VIEW_SETTINGS: [
    ROLES.ADMIN,
    ROLES.OPERATIONS_MANAGER,
    ROLES.WAREHOUSE_OPERATOR,
    ROLES.LOGISTICS_STAFF,
    ROLES.VIEWER_AUDITOR,
  ],
});

export function normalizeRole(rawRole) {
  if (!rawRole) return null;
  const upper = String(rawRole).trim().toUpperCase().replace(/[\s/-]+/g, '_');
  if (ROLES[upper]) return ROLES[upper];
  if (upper === 'OPS_MANAGER') return ROLES.OPERATIONS_MANAGER;
  if (upper === 'VIEWER' || upper === 'AUDITOR') return ROLES.VIEWER_AUDITOR;
  if (upper === 'WAREHOUSE_MANAGER') return ROLES.WAREHOUSE_OPERATOR;
  if (upper === 'LOGISTICS') return ROLES.LOGISTICS_STAFF;
  return null;
}

export function hasPermission(role, permissionKey) {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  const allowed = PERMISSIONS[permissionKey];
  if (!allowed) return false;
  return allowed.includes(normalized);
}
