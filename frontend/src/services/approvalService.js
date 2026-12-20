import { transferService } from './transferService';

/**
 * Approval & E3 Reservation Service facade.
 * Delegates directly to transferService so payload alignment and
 * idempotency handling remain centralized in one place.
 */
export const approvalService = {
  getQueue: (params) => transferService.getTransfers(params),
  approve: (transferId, options, user) => transferService.approveTransfer(transferId, options, user),
  reject: (transferId, options, user) => transferService.rejectTransfer(transferId, options, user),
  reserveAllocation: (allocationId, options) => transferService.reserveAllocation(allocationId, options),
};
