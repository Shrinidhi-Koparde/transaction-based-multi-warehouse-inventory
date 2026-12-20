const rawDataMode = (import.meta.env.VITE_DATA_MODE || 'demo').toLowerCase();

function normalizeApiBaseUrl(rawUrl) {
  const cleaned = (rawUrl || 'http://localhost:5000').trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export const ENV = Object.freeze({
  API_BASE_URL: normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
  DATA_MODE: rawDataMode === 'api' ? 'api' : 'demo',
  API_TIMEOUT_MS: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 15000,
  APP_NAME: 'InStock',
  APP_SUBTITLE: 'Multi-Warehouse Inventory Redistribution',
});

export const BACKEND_CAPABILITIES = Object.freeze({
  health: true,
  auth: true,
  monitoringSummary: true,
  monitoringByTransfer: true,
  approveTransfer: true,
  rejectTransfer: true,
  reserveAllocation: true,
  pickupAllocation: true,
  receiveAllocation: true,
  // Not yet exposed as Flask HTTP routes in backend/app/routes/
  inventoryList: false,
  productsList: false,
  warehousesList: false,
  riskEndpoints: false,
  recommendationEndpoints: false,
  transfersList: false,
  createTransfer: false,
  reportsSummary: false,
  userManagement: false,
  eventsFeed: false,
});

export const isDemoMode = () => ENV.DATA_MODE === 'demo';
export const isApiMode = () => ENV.DATA_MODE === 'api';
