import { checkBackendHealth } from './api';
import { dashboardService } from './dashboardService';
import { reportService } from './reportService';
import { transferService } from './transferService';

/**
 * Monitoring, Health, and Analytics Service facade.
 */
export const analyticsService = {
  checkHealth: () => checkBackendHealth(),
  getDashboardSummary: () => dashboardService.getSummary(),
  getMonitoringSummary: () => transferService.getMonitoringSummary(),
  getTransferMonitoring: (transferId) => transferService.monitorTransfer(transferId),
  getReports: (params) => reportService.getReports(params),
};
