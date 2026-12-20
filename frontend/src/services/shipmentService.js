import { transferService } from './transferService';

/**
 * Shipment & Fulfillment Service facade (E3/E4).
 */
export const shipmentService = {
  getShipments: (params) => transferService.getTransfers(params),
  confirmPickup: (allocationId, options) => transferService.confirmPickup(allocationId, options),
  confirmReceipt: (allocationId, options) => transferService.confirmReceipt(allocationId, options),
  dispatchShipment: (transferId, options, user) => transferService.dispatchShipment(transferId, options, user),
  markInTransit: (transferId, options, user) => transferService.markInTransit(transferId, options, user),
  receiveGoods: (transferId, options, user) => transferService.receiveGoods(transferId, options, user),
};
