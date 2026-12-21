import { useState } from 'react';
import {
  MapPin,
  Navigation,
  PackageCheck,
  RefreshCw,
  Send,
  Truck,
  User,
} from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { shipmentService } from '../services/shipmentService';
import { generateEventKey } from '../services/api';
import { TRANSFER_STATUS, getTransferStatusMeta } from '../utils/transferWorkflow';
import { formatDateTime, formatNumber } from '../utils/formatters';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
} from '../components/common';
import { TransferStatusStepper } from '../components/transfers/TransferStatusStepper';

function LiveShipmentsView() {
  const { can } = useAuth();
  const { addToast } = useToast();
  const { data, loading, error, refetch } = useAsyncData(() => shipmentService.getShipments(), []);

  const [directAllocId, setDirectAllocId] = useState('');
  const [modalState, setModalState] = useState(null); // { type: 'pickup' | 'receive', allocationId, defaultQty }
  const [qty, setQty] = useState('');
  const [eventKey, setEventKey] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const transfers = data?.items || [];

  const openAllocationModal = (type, allocationId, defaultQty = '') => {
    setFormError('');
    setQty(defaultQty !== '' ? String(defaultQty) : '');
    setEventKey(generateEventKey(type === 'pickup' ? 'PICKUP' : 'RECEIVE', allocationId));
    setModalState({ type, allocationId });
  };

  const handleConfirm = async () => {
    if (!modalState) return;
    const numericQty = Number(qty);
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      setFormError('Quantity must be greater than zero.');
      return;
    }
    if (!eventKey.trim()) {
      setFormError('An idempotency event_key is required by E3.');
      return;
    }

    setBusy(true);
    try {
      const res =
        modalState.type === 'pickup'
          ? await shipmentService.confirmPickup(modalState.allocationId, {
              quantity: numericQty,
              eventKey: eventKey.trim(),
            })
          : await shipmentService.confirmReceipt(modalState.allocationId, {
              quantity: numericQty,
              eventKey: eventKey.trim(),
            });
      addToast({
        type: 'success',
        title: modalState.type === 'pickup' ? 'Pickup confirmed' : 'Receipt confirmed',
        message: `${res.message} (Tx ID: ${res.transactionId ?? 'N/A'})`,
      });
      setModalState(null);
      await refetch();
    } catch (err) {
      setFormError(err?.message || 'Transaction failed.');
      addToast({
        type: 'error',
        title: err?.status === 409 ? 'Allocation Conflict' : 'Update failed',
        message: err?.message,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Logistics & Shipment Tracking"
        badge={<Badge variant="info">Live Flask E3 / E4</Badge>}
        description="Execute allocation pickup and destination receipt confirmation directly against PostgreSQL via idempotent transactions."
        actions={
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
            Refresh
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Direct Allocation Action"
          subtitle="POST /api/transfers/allocations/<allocation_id>/{pickup,receive}"
        />
        <CardBody className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            min="1"
            value={directAllocId}
            onChange={(e) => setDirectAllocId(e.target.value)}
            placeholder="Allocation ID"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono w-36 focus:border-teal-600 focus:outline-none"
          />
          <Button
            size="sm"
            variant="primary"
            icon={Send}
            disabled={!directAllocId || !can('DISPATCH_SHIPMENT')}
            onClick={() => openAllocationModal('pickup', Number(directAllocId))}
          >
            Confirm Pickup
          </Button>
          <Button
            size="sm"
            variant="navy"
            icon={PackageCheck}
            disabled={!directAllocId || !can('RECEIVE_SHIPMENT')}
            onClick={() => openAllocationModal('receive', Number(directAllocId))}
          >
            Confirm Receipt
          </Button>
        </CardBody>
      </Card>

      {loading ? (
        <Card><LoadingState label="Loading allocations from /api/monitoring/summary..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : transfers.length === 0 ? (
        <Card>
          <EmptyState
            icon={Truck}
            title="No monitored transfers found"
            message="Transfers and allocations from PostgreSQL will appear here."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {transfers.map((trf) => {
            const statusMeta = getTransferStatusMeta(trf.status);
            return (
              <Card key={trf.id} className="overflow-hidden">
                <CardHeader
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-mono">Transfer #{trf.transferId}</span>
                      <Badge variant={statusMeta.variant} dot>{trf.status}</Badge>
                      {trf.overdue && <Badge variant="danger">Overdue</Badge>}
                      {trf.hasDiscrepancy && <Badge variant="warning">Discrepancy</Badge>}
                    </span>
                  }
                  subtitle={`Progress: ${trf.progressPercentage}% · Received ${formatNumber(trf.quantities.received)} / ${formatNumber(trf.quantities.allocated)}`}
                />
                {(trf.allocations || []).length === 0 ? (
                  <CardBody className="text-xs text-slate-500">
                    No source allocations attached to this transfer.
                  </CardBody>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-slate-50 border-t border-b border-slate-200/80 text-slate-500 text-left">
                        <tr>
                          <th className="px-5 py-2.5 font-medium">Allocation ID</th>
                          <th className="px-3 py-2.5 font-medium">Source WH</th>
                          <th className="px-3 py-2.5 font-medium">Status</th>
                          <th className="px-3 py-2.5 font-medium text-right">Reserved</th>
                          <th className="px-3 py-2.5 font-medium text-right">Picked</th>
                          <th className="px-3 py-2.5 font-medium text-right">Received</th>
                          <th className="px-3 py-2.5 font-medium text-right">Pending</th>
                          <th className="px-5 py-2.5 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {trf.allocations.map((alloc) => {
                          const canPick = Math.max(0, alloc.reservedQty - alloc.pickedQty) > 0;
                          const canRec = alloc.pendingReceiptQty > 0;
                          return (
                            <tr key={alloc.allocationId} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3 font-mono font-semibold">#{alloc.allocationId}</td>
                              <td className="px-3 py-3">WH #{alloc.sourceWarehouseId}</td>
                              <td className="px-3 py-3"><Badge variant="info">{alloc.status}</Badge></td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(alloc.reservedQty)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(alloc.pickedQty)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(alloc.receivedQty)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(alloc.pendingReceiptQty)}</td>
                              <td className="px-5 py-3 text-right whitespace-nowrap space-x-2">
                                {canPick && can('DISPATCH_SHIPMENT') && (
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    icon={Send}
                                    onClick={() =>
                                      openAllocationModal('pickup', alloc.allocationId, alloc.reservedQty - alloc.pickedQty)
                                    }
                                  >
                                    Pickup
                                  </Button>
                                )}
                                {canRec && can('RECEIVE_SHIPMENT') && (
                                  <Button
                                    size="sm"
                                    variant="navy"
                                    icon={PackageCheck}
                                    onClick={() =>
                                      openAllocationModal('receive', alloc.allocationId, alloc.pendingReceiptQty)
                                    }
                                  >
                                    Receive
                                  </Button>
                                )}
                                {!canPick && !canRec && <span className="text-slate-400">—</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(modalState)}
        onClose={() => setModalState(null)}
        title={
          modalState?.type === 'pickup'
            ? `Confirm Pickup — Allocation #${modalState?.allocationId}`
            : `Confirm Receipt — Allocation #${modalState?.allocationId}`
        }
        subtitle={`Calls POST /api/transfers/allocations/${modalState?.allocationId}/${modalState?.type}`}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalState(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={busy} onClick={handleConfirm}>
              Submit Transaction
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Quantity</label>
            <input
              type="number"
              min="0.001"
              step="any"
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
                setFormError('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Idempotency Event Key</label>
            <input
              type="text"
              value={eventKey}
              onChange={(e) => {
                setEventKey(e.target.value);
                setFormError('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-teal-600 focus:outline-none"
            />
          </div>
          {formError && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
              {formError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default function ShipmentTracking() {
  const { user, can, isDemo } = useAuth();
  const { addToast } = useToast();

  if (!isDemo) {
    return <LiveShipmentsView />;
  }

  return <DemoShipmentsView user={user} can={can} addToast={addToast} />;
}

function DemoShipmentsView({ user, can, addToast }) {
  const { data, loading, error, refetch } = useAsyncData(() => shipmentService.getShipments(), []);

  const [tab, setTab] = useState('active');
  const [modalState, setModalState] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const transfers = data?.items || [];
  const activeShipments = transfers.filter((t) =>
    [TRANSFER_STATUS.RESERVED, TRANSFER_STATUS.DISPATCHED, TRANSFER_STATUS.IN_TRANSIT].includes(t.status)
  );
  const completedShipments = transfers.filter((t) =>
    [TRANSFER_STATUS.RECEIVED, TRANSFER_STATUS.PARTIALLY_FULFILLED].includes(t.status)
  );

  const displayed = tab === 'active' ? activeShipments : completedShipments;

  const openModal = (type, transfer) => {
    setFormError('');
    if (type === 'dispatch') {
      setForm({
        assignedStaff: transfer.assignedStaff || 'Manjunath Gowda',
        vehicleRef: transfer.vehicleRef || 'KA-01-AG-4821',
        expectedDelivery: new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 16),
      });
    } else if (type === 'transit') {
      setForm({ checkpoint: 'Outer Ring Road Hub', notes: '' });
    } else {
      setForm({ receivedQuantity: String(transfer.requiredQuantity), notes: '' });
    }
    setModalState({ type, transfer });
  };

  const handleConfirm = async () => {
    if (!modalState) return;
    const { type, transfer } = modalState;
    setFormError('');

    if (type === 'dispatch' && !form.assignedStaff?.trim()) {
      setFormError('Assign a logistics staff member before dispatching.');
      return;
    }
    if (type === 'receive') {
      const qty = Number(form.receivedQuantity);
      if (form.receivedQuantity === '' || !Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) {
        setFormError('Enter a valid non-negative integer for received quantity.');
        return;
      }
      if (qty > transfer.requiredQuantity) {
        setFormError(`Received quantity cannot exceed dispatched quantity (${transfer.requiredQuantity}).`);
        return;
      }
    }

    setBusy(true);
    try {
      if (type === 'dispatch') {
        await shipmentService.dispatchShipment(
          transfer.id,
          {
            assignedStaff: form.assignedStaff.trim(),
            vehicleRef: form.vehicleRef?.trim(),
            expectedDelivery: form.expectedDelivery ? new Date(form.expectedDelivery).toISOString() : null,
          },
          user
        );
        addToast({ type: 'success', title: 'Shipment dispatched', message: `${transfer.id} is now DISPATCHED.` });
      } else if (type === 'transit') {
        await shipmentService.markInTransit(
          transfer.id,
          { checkpoint: form.checkpoint?.trim(), notes: form.notes?.trim() },
          user
        );
        addToast({ type: 'info', title: 'Marked in transit', message: `${transfer.id} updated to IN_TRANSIT.` });
      } else {
        const res = await shipmentService.receiveGoods(
          transfer.id,
          { receivedQuantity: Number(form.receivedQuantity), notes: form.notes?.trim() },
          user
        );
        const partial = res.item.status === TRANSFER_STATUS.PARTIALLY_FULFILLED;
        addToast({
          type: partial ? 'warning' : 'success',
          title: partial ? 'Partial fulfillment recorded' : 'Goods received in full',
          message: `${transfer.id} recorded ${form.receivedQuantity}/${transfer.requiredQuantity} ${transfer.unit}.`,
        });
      }
      setModalState(null);
      await refetch();
    } catch (err) {
      addToast({ type: 'error', title: 'Workflow update failed', message: err?.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Logistics & Shipment Tracking"
        badge={<Badge variant="info">E4 Fulfillment</Badge>}
        description="Track reserved, dispatched, and in-transit transfers with delivery confirmation and partial receipt capture."
        actions={
          <>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTab('active')}
                className={`px-3 py-1.5 rounded-md font-medium cursor-pointer transition-colors ${
                  tab === 'active' ? 'bg-[#0D9488] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172B4D]'
                }`}
              >
                Active ({activeShipments.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('completed')}
                className={`px-3 py-1.5 rounded-md font-medium cursor-pointer transition-colors ${
                  tab === 'completed' ? 'bg-[#0D9488] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172B4D]'
                }`}
              >
                Received / Partial ({completedShipments.length})
              </button>
            </div>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
          </>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading shipments..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : displayed.length === 0 ? (
        <Card>
          <EmptyState
            icon={Truck}
            title={tab === 'active' ? 'No active shipments' : 'No completed receipts'}
            message={
              tab === 'active'
                ? 'Reserved transfers will appear here ready for dispatch.'
                : 'Completed and partially fulfilled deliveries will be listed here.'
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {displayed.map((sh) => {
            const statusMeta = getTransferStatusMeta(sh.status);
            return (
              <Card key={sh.id}>
                <CardHeader
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-mono">{sh.id}</span>
                      <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
                    </span>
                  }
                  subtitle={`${sh.productName} (${sh.sku}) · ${formatNumber(sh.requiredQuantity)} ${sh.unit}`}
                  action={
                    <div className="flex flex-wrap items-center gap-2">
                      {sh.status === TRANSFER_STATUS.RESERVED && can('DISPATCH_SHIPMENT') && (
                        <Button variant="primary" size="sm" icon={Send} onClick={() => openModal('dispatch', sh)}>
                          Dispatch
                        </Button>
                      )}
                      {sh.status === TRANSFER_STATUS.DISPATCHED && can('UPDATE_SHIPMENT') && (
                        <Button variant="navy" size="sm" icon={Navigation} onClick={() => openModal('transit', sh)}>
                          Mark In Transit
                        </Button>
                      )}
                      {sh.status === TRANSFER_STATUS.IN_TRANSIT && can('RECEIVE_SHIPMENT') && (
                        <Button variant="primary" size="sm" icon={PackageCheck} onClick={() => openModal('receive', sh)}>
                          Record Receipt
                        </Button>
                      )}
                    </div>
                  }
                />
                <CardBody className="space-y-4">
                  <TransferStatusStepper status={sh.status} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <p className="text-slate-400 text-[10px] uppercase">Source</p>
                      <p className="font-medium text-slate-900 mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-teal-600 shrink-0" />
                        <span className="truncate">{sh.sourceShortName || '—'}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px] uppercase">Destination</p>
                      <p className="font-medium text-slate-900 mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-500 shrink-0" />
                        <span className="truncate">{sh.destinationShortName}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px] uppercase">Assigned Staff</p>
                      <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1">
                        <User className="h-3 w-3 text-slate-400 shrink-0" />
                        {sh.assignedStaff || 'Unassigned'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px] uppercase">Expected Delivery</p>
                      <p className="font-medium text-slate-800 mt-0.5">
                        {sh.expectedDelivery ? formatDateTime(sh.expectedDelivery) : 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px] uppercase">Actual Received</p>
                      <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                        {sh.receivedQuantity !== null && sh.receivedQuantity !== undefined
                          ? `${formatNumber(sh.receivedQuantity)} / ${formatNumber(sh.requiredQuantity)} ${sh.unit}`
                          : 'Pending delivery'}
                      </p>
                    </div>
                  </div>

                  {sh.vehicleRef && (
                    <p className="text-[11px] text-slate-500">
                      Vehicle / Carrier: <span className="font-mono font-medium text-slate-700">{sh.vehicleRef}</span>
                      {sh.remarks && <> · {sh.remarks}</>}
                    </p>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(modalState)}
        onClose={() => setModalState(null)}
        title={
          modalState?.type === 'dispatch'
            ? `Dispatch ${modalState?.transfer?.id}`
            : modalState?.type === 'transit'
            ? `Update Transit — ${modalState?.transfer?.id}`
            : `Record Receipt — ${modalState?.transfer?.id}`
        }
        subtitle={modalState?.transfer?.productName}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalState(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={busy} onClick={handleConfirm}>
              Confirm Update
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {modalState?.type === 'dispatch' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assigned Logistics Staff <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.assignedStaff || ''}
                  onChange={(e) => setForm((p) => ({ ...p, assignedStaff: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Reference</label>
                <input
                  type="text"
                  value={form.vehicleRef || ''}
                  onChange={(e) => setForm((p) => ({ ...p, vehicleRef: e.target.value }))}
                  placeholder="e.g. KA-01-AG-4821"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Expected Delivery</label>
                <input
                  type="datetime-local"
                  value={form.expectedDelivery || ''}
                  onChange={(e) => setForm((p) => ({ ...p, expectedDelivery: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </>
          )}

          {modalState?.type === 'transit' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Current Checkpoint</label>
                <input
                  type="text"
                  value={form.checkpoint || ''}
                  onChange={(e) => setForm((p) => ({ ...p, checkpoint: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Transit Notes</label>
                <textarea
                  rows={2}
                  value={form.notes || ''}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </>
          )}

          {modalState?.type === 'receive' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Actual Received Quantity (out of {modalState?.transfer?.requiredQuantity})
                </label>
                <input
                  type="number"
                  min="0"
                  max={modalState?.transfer?.requiredQuantity}
                  step="1"
                  value={form.receivedQuantity ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, receivedQuantity: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
                {Number(form.receivedQuantity) < modalState?.transfer?.requiredQuantity && (
                  <p className="text-[11px] text-amber-700 mt-1">
                    Quantity is below expected — status will be logged as <strong>PARTIALLY_FULFILLED</strong>.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Receipt Notes</label>
                <textarea
                  rows={2}
                  value={form.notes || ''}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Condition check, variance remarks..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </>
          )}

          {formError && (
            <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              {formError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
