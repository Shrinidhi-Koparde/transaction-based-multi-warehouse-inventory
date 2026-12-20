/**
 * Domain calculations for inventory availability, protection buffers,
 * transferable stock, and Days of Inventory (DOI).
 *
 * Exact formulas:
 *   Available Stock    = On-hand Stock - Reserved Stock
 *   Protected Stock    = Safety Stock + Forecast Demand During Lead Time
 *   Transferable Stock = max(0, Available Stock - Protected Stock)
 *   DOI                = Available Stock / ADD  (null when ADD <= 0 or missing)
 */

export const INVENTORY_STATUS = Object.freeze({
  CRITICAL: 'CRITICAL',
  LOW: 'LOW',
  HEALTHY: 'HEALTHY',
  OVERSTOCK: 'OVERSTOCK',
  NO_DEMAND: 'NO_DEMAND',
});

export function toSafeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function calculateAvailableStock(onHand, reserved) {
  return Math.max(0, toSafeNumber(onHand) - toSafeNumber(reserved));
}

export function calculateProtectedStock(safetyStock, forecastDemandDuringLeadTime) {
  return Math.max(0, toSafeNumber(safetyStock) + toSafeNumber(forecastDemandDuringLeadTime));
}

export function calculateTransferableStock(availableStock, protectedStock) {
  return Math.max(0, toSafeNumber(availableStock) - toSafeNumber(protectedStock));
}

/**
 * Safely computes Days of Inventory (DOI).
 * Returns null if Average Daily Demand (ADD) is missing, non-numeric, zero, or negative
 * so the UI never displays Infinity, NaN, or misleading numbers.
 */
export function calculateDOI(availableStock, averageDailyDemand) {
  const add = Number(averageDailyDemand);
  if (!Number.isFinite(add) || add <= 0) {
    return null;
  }
  const available = Math.max(0, toSafeNumber(availableStock));
  return available / add;
}

/**
 * Classifies inventory risk status using available vs protected stock and DOI.
 */
export function classifyInventoryStatus({
  availableStock,
  protectedStock,
  safetyStock,
  doi,
  averageDailyDemand,
}) {
  const add = Number(averageDailyDemand);
  if (!Number.isFinite(add) || add <= 0) {
    return INVENTORY_STATUS.NO_DEMAND;
  }
  if (availableStock <= 0 || availableStock < safetyStock || (doi !== null && doi < 2)) {
    return INVENTORY_STATUS.CRITICAL;
  }
  if (availableStock < protectedStock || (doi !== null && doi < 5)) {
    return INVENTORY_STATUS.LOW;
  }
  if (doi !== null && doi > 21) {
    return INVENTORY_STATUS.OVERSTOCK;
  }
  return INVENTORY_STATUS.HEALTHY;
}

/**
 * Enriches a raw inventory record from API or demo data with derived metrics.
 */
export function enrichInventoryRecord(record) {
  const onHand = toSafeNumber(record.onHand ?? record.on_hand_qty);
  const reserved = toSafeNumber(record.reserved ?? record.reserved_qty);
  const safetyStock = toSafeNumber(record.safetyStock ?? record.safety_stock);
  const leadTimeDays = toSafeNumber(record.leadTimeDays ?? record.lead_time_days ?? 2);
  const rawAdd = record.averageDailyDemand ?? record.average_daily_demand ?? record.add;
  const hasValidAdd = Number.isFinite(Number(rawAdd)) && Number(rawAdd) > 0;
  const averageDailyDemand = hasValidAdd ? Number(rawAdd) : 0;

  const forecastDemandDuringLeadTime =
    record.forecastDemandDuringLeadTime !== undefined
      ? toSafeNumber(record.forecastDemandDuringLeadTime)
      : record.forecast_demand_lead_time !== undefined
      ? toSafeNumber(record.forecast_demand_lead_time)
      : Math.round(averageDailyDemand * leadTimeDays);

  const availableStock = calculateAvailableStock(onHand, reserved);
  const protectedStock = calculateProtectedStock(safetyStock, forecastDemandDuringLeadTime);
  const transferableStock = calculateTransferableStock(availableStock, protectedStock);
  const deficitStock = Math.max(0, protectedStock - availableStock);
  const doi = calculateDOI(availableStock, rawAdd);

  const status = classifyInventoryStatus({
    availableStock,
    protectedStock,
    safetyStock,
    doi,
    averageDailyDemand: rawAdd,
  });

  return {
    ...record,
    onHand,
    reserved,
    safetyStock,
    leadTimeDays,
    averageDailyDemand: hasValidAdd ? averageDailyDemand : 0,
    hasValidAdd,
    forecastDemandDuringLeadTime,
    availableStock,
    protectedStock,
    transferableStock,
    deficitStock,
    doi,
    status,
  };
}

export function getStatusMeta(status) {
  switch (status) {
    case INVENTORY_STATUS.CRITICAL:
      return { label: 'Critical', variant: 'danger', rank: 1 };
    case INVENTORY_STATUS.LOW:
      return { label: 'Low Stock', variant: 'warning', rank: 2 };
    case INVENTORY_STATUS.HEALTHY:
      return { label: 'Healthy', variant: 'success', rank: 3 };
    case INVENTORY_STATUS.OVERSTOCK:
      return { label: 'Overstock', variant: 'info', rank: 4 };
    case INVENTORY_STATUS.NO_DEMAND:
    default:
      return { label: 'No Demand', variant: 'neutral', rank: 5 };
  }
}
