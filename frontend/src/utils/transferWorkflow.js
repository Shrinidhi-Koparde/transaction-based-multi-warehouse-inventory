/**
 * E4 — Operations Workflow & Monitoring Transfer Lifecycle State Machine.
 *
 * Primary lifecycle:
 *   REQUESTED -> RECOMMENDED -> PENDING_APPROVAL -> APPROVED -> RESERVED
 *             -> DISPATCHED -> IN_TRANSIT -> RECEIVED
 *
 * Exception states:
 *   REJECTED, CANCELLED, PARTIALLY_FULFILLED
 *
 * Note: Frontend transition guards prevent invalid UI actions; the Flask backend
 * remains the single source of truth for enforcing state transitions.
 */

export const TRANSFER_STATUS = Object.freeze({
  REQUESTED: 'REQUESTED',
  PROPOSED: 'PROPOSED',
  RECOMMENDED: 'RECOMMENDED',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  RESERVED: 'RESERVED',
  DISPATCHED: 'DISPATCHED',
  IN_TRANSIT: 'IN_TRANSIT',
  RECEIVED: 'RECEIVED',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
  PARTIALLY_FULFILLED: 'PARTIALLY_FULFILLED',
});

export const PRIMARY_LIFECYCLE = [
  TRANSFER_STATUS.REQUESTED,
  TRANSFER_STATUS.RECOMMENDED,
  TRANSFER_STATUS.PENDING_APPROVAL,
  TRANSFER_STATUS.APPROVED,
  TRANSFER_STATUS.RESERVED,
  TRANSFER_STATUS.DISPATCHED,
  TRANSFER_STATUS.IN_TRANSIT,
  TRANSFER_STATUS.RECEIVED,
];

export const EXCEPTION_STATUSES = [
  TRANSFER_STATUS.REJECTED,
  TRANSFER_STATUS.CANCELLED,
  TRANSFER_STATUS.PARTIALLY_FULFILLED,
];

export const ALLOWED_TRANSITIONS = Object.freeze({
  [TRANSFER_STATUS.REQUESTED]: [TRANSFER_STATUS.RECOMMENDED, TRANSFER_STATUS.CANCELLED],
  [TRANSFER_STATUS.PROPOSED]: [
    TRANSFER_STATUS.APPROVED,
    TRANSFER_STATUS.REJECTED,
    TRANSFER_STATUS.CANCELLED,
  ],
  [TRANSFER_STATUS.RECOMMENDED]: [TRANSFER_STATUS.PENDING_APPROVAL, TRANSFER_STATUS.CANCELLED],
  [TRANSFER_STATUS.PENDING_APPROVAL]: [
    TRANSFER_STATUS.APPROVED,
    TRANSFER_STATUS.REJECTED,
    TRANSFER_STATUS.CANCELLED,
  ],
  [TRANSFER_STATUS.APPROVED]: [TRANSFER_STATUS.RESERVED, TRANSFER_STATUS.CANCELLED],
  [TRANSFER_STATUS.RESERVED]: [TRANSFER_STATUS.DISPATCHED, TRANSFER_STATUS.CANCELLED],
  [TRANSFER_STATUS.DISPATCHED]: [TRANSFER_STATUS.IN_TRANSIT],
  [TRANSFER_STATUS.IN_TRANSIT]: [TRANSFER_STATUS.RECEIVED, TRANSFER_STATUS.PARTIALLY_FULFILLED],
  [TRANSFER_STATUS.RECEIVED]: [],
  [TRANSFER_STATUS.COMPLETED]: [],
  [TRANSFER_STATUS.REJECTED]: [],
  [TRANSFER_STATUS.CANCELLED]: [],
  [TRANSFER_STATUS.PARTIALLY_FULFILLED]: [],
});

export function canTransition(fromStatus, toStatus) {
  const allowed = ALLOWED_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function getNextAllowedStatuses(status) {
  return ALLOWED_TRANSITIONS[status] || [];
}

export function getTransferStatusMeta(status) {
  switch (status) {
    case TRANSFER_STATUS.REQUESTED:
      return { label: 'Requested', variant: 'neutral' };
    case TRANSFER_STATUS.PROPOSED:
      return { label: 'Proposed', variant: 'warning' };
    case TRANSFER_STATUS.RECOMMENDED:
      return { label: 'Recommended', variant: 'info' };
    case TRANSFER_STATUS.PENDING_APPROVAL:
      return { label: 'Pending Approval', variant: 'warning' };
    case TRANSFER_STATUS.APPROVED:
      return { label: 'Approved', variant: 'teal' };
    case TRANSFER_STATUS.RESERVED:
      return { label: 'Reserved', variant: 'teal' };
    case TRANSFER_STATUS.DISPATCHED:
      return { label: 'Dispatched', variant: 'info' };
    case TRANSFER_STATUS.IN_TRANSIT:
      return { label: 'In Transit', variant: 'info' };
    case TRANSFER_STATUS.RECEIVED:
      return { label: 'Received', variant: 'success' };
    case TRANSFER_STATUS.COMPLETED:
      return { label: 'Completed', variant: 'success' };
    case TRANSFER_STATUS.REJECTED:
      return { label: 'Rejected', variant: 'danger' };
    case TRANSFER_STATUS.CANCELLED:
      return { label: 'Cancelled', variant: 'neutral' };
    case TRANSFER_STATUS.PARTIALLY_FULFILLED:
      return { label: 'Partially Fulfilled', variant: 'warning' };
    default:
      return { label: status || 'Unknown', variant: 'neutral' };
  }
}

export function getUrgencyMeta(urgency) {
  switch ((urgency || '').toUpperCase()) {
    case 'CRITICAL':
      return { label: 'Critical', variant: 'danger' };
    case 'HIGH':
      return { label: 'High', variant: 'warning' };
    case 'MEDIUM':
      return { label: 'Medium', variant: 'info' };
    case 'LOW':
    default:
      return { label: 'Low', variant: 'neutral' };
  }
}
