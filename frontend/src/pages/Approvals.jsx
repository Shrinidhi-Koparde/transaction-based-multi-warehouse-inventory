import { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { approvalService } from '../services/approvalService';
import { transferService } from '../services/transferService';
import { generateEventKey } from '../services/api';
import { inventoryService } from '../services/inventoryService';
import { TRANSFER_STATUS, getTransferStatusMeta, getUrgencyMeta } from '../utils/transferWorkflow';
import { formatDateTime, formatDOI, formatNumber } from '../utils/formatters';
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

function LiveApprovalsView() {
  const { user, can } = useAuth();
  const { addToast } = useToast();
  const { data, loading, error, refetch } = useAsyncData(() => approvalService.getQueue(), []);

  const [actionModal, setActionModal] = useState(null); // { transferId, type: 'approve' | 'reject' }
  const [noteOrReason, setNoteOrReason] = useState('');
  const [validationError, setValidationError] = useState('');
  const [busyKey, setBusyKey] = useState(null);

  const [reserveModal, setReserveModal] = useState(null); // { allocationId, maxQty }
  const [reserveQty, setReserveQty] = useState('');
  const [reserveEventKey, setReserveEventKey] = useState('');
  const [reserveError, setReserveError] = useState('');

  const [directTransferId, setDirectTransferId] = useState('');
  const [directAllocId, setDirectAllocId] = useState('');

  const transfers = data?.items || [];
  const pendingTransfers = transfers.filter((t) =>
    [TRANSFER_STATUS.PROPOSED, TRANSFER_STATUS.PENDING_APPROVAL].includes(String(t.status).toUpperCase())
  );
  const approvedWithAllocations = transfers.filter((t) =>
    [TRANSFER_STATUS.APPROVED, TRANSFER_STATUS.PARTIALLY_RESERVED, 'PARTIAL_RESERVED'].includes(
      String(t.status).toUpperCase()
    ) ||
    (t.allocations || []).some((a) => Number(a.reservedQty) < Number(a.allocatedQty))
  );

  const openDecisionModal = (transferId, type) => {
    setActionModal({ transferId, type });
    setNoteOrReason('');
    setValidationError('');
  };

  const confirmDecision = async () => {
    if (!actionModal) return;
    if (actionModal.type === 'reject' && !noteOrReason.trim()) {
      setValidationError('A rejection reason is required by the Flask backend.');
      return;
    }

    setBusyKey(`trf-${actionModal.transferId}`);
    try {
      if (actionModal.type === 'approve') {
        const res = await approvalService.approve(
          actionModal.transferId,
          { note: noteOrReason.trim() || null },
          user
        );
        addToast({
          type: 'success',
          title: 'Transfer approved',
          message: res.message,
        });
      } else {
        const res = await approvalService.reject(
          actionModal.transferId,
          { reason: noteOrReason.trim() },
          user
        );
        addToast({
          type: 'warning',
          title: 'Transfer rejected',
          message: res.message,
        });
      }
      setActionModal(null);
      await refetch();
    } catch (err) {
      addToast({
        type: 'error',
        title: err?.status === 409 ? 'Approval/Rejection Conflict' : 'Action failed',
        message: err?.message,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const openReserveModal = (allocationId, defaultQty = '') => {
    setReserveModal({ allocationId, maxQty: defaultQty });
    setReserveQty(defaultQty !== '' ? String(defaultQty) : '');
    setReserveEventKey(generateEventKey('RESERVE', allocationId));
    setReserveError('');
  };

  const confirmReserve = async () => {
    if (!reserveModal) return;
    const qty = Number(reserveQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      setReserveError('Enter a positive quantity to reserve.');
      return;
    }
    if (!reserveEventKey.trim()) {
      setReserveError('An idempotency event_key is required by E3.');
      return;
    }

    setBusyKey(`alloc-${reserveModal.allocationId}`);
    try {
      const res = await approvalService.reserveAllocation(reserveModal.allocationId, {
        quantity: qty,
        eventKey: reserveEventKey.trim(),
      });
      addToast({
        type: 'success',
        title: 'Inventory reserved by E3',
        message: `${res.message} (Tx ID: ${res.transactionId ?? 'N/A'})`,
      });
      setReserveModal(null);
      await refetch();
    } catch (err) {
      setReserveError(err?.message || 'Reservation failed.');
      addToast({
        type: 'error',
        title: err?.status === 409 ? 'E3 Reservation Conflict' : 'Reservation failed',
        message: err?.message,
      });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Approvals & E3 Reservations"
        badge={<Badge variant="teal">Live Flask E3 / E4</Badge>}
        description="Execute authoritative transfer approvals, rejections, and atomic allocation reservations against PostgreSQL."
        actions={
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
            Refresh Queue
          </Button>
        }
      />

      {/* Direct Action Bar (works even for warehouse-scoped users without global summary permission) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader
            title="Direct Transfer Decision"
            subtitle="POST /api/transfers/<transfer_id>/{approve,reject}"
          />
          <CardBody className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min="1"
              value={directTransferId}
              onChange={(e) => setDirectTransferId(e.target.value)}
              placeholder="Transfer ID"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono w-36 focus:border-teal-600 focus:outline-none"
            />
            <Button
              size="sm"
              variant="primary"
              icon={CheckCircle2}
              disabled={!directTransferId || !can('APPROVE_TRANSFERS')}
              onClick={() => openDecisionModal(Number(directTransferId), 'approve')}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={XCircle}
              disabled={!directTransferId || !can('APPROVE_TRANSFERS')}
              onClick={() => openDecisionModal(Number(directTransferId), 'reject')}
            >
              Reject
            </Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Direct E3 Allocation Reservation"
            subtitle="POST /api/transfers/allocations/<allocation_id>/reserve"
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
              variant="navy"
              icon={Lock}
              disabled={!directAllocId || !can('RESERVE_STOCK')}
              onClick={() => openReserveModal(Number(directAllocId))}
            >
              Reserve Stock
            </Button>
          </CardBody>
        </Card>
      </div>

      {loading ? (
        <Card><LoadingState label="Loading transfers from /api/monitoring/summary..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Pending Approval ({pendingTransfers.length})
            </h2>
            {pendingTransfers.length === 0 ? (
              <Card>
                <EmptyState
                  title="No PROPOSED or PENDING_APPROVAL transfers"
                  message="All eligible transfers from PostgreSQL have already been processed."
                />
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingTransfers.map((trf) => {
                  const meta = getTransferStatusMeta(trf.status);
                  return (
                    <Card key={trf.id}>
                      <CardHeader
                        title={
                          <span className="flex items-center gap-2 font-mono">
                            Transfer #{trf.transferId}
                            <Badge variant={meta.variant} dot>{trf.status}</Badge>
                          </span>
                        }
                        subtitle={`Request #${trf.requestId ?? '—'} · Updated ${trf.updatedAt ? formatDateTime(trf.updatedAt) : '—'}`}
                      />
                      <CardBody className="space-y-3 text-xs">
                        <div className="grid grid-cols-3 gap-2">
                          <div>Allocated: <strong>{formatNumber(trf.quantities.allocated)}</strong></div>
                          <div>Reserved: <strong>{formatNumber(trf.quantities.reserved)}</strong></div>
                          <div>Allocations: <strong>{trf.allocationCount}</strong></div>
                        </div>
                        {can('APPROVE_TRANSFERS') ? (
                          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={XCircle}
                              disabled={busyKey === `trf-${trf.transferId}`}
                              onClick={() => openDecisionModal(trf.transferId, 'reject')}
                            >
                              Reject
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={CheckCircle2}
                              loading={busyKey === `trf-${trf.transferId}`}
                              onClick={() => openDecisionModal(trf.transferId, 'approve')}
                            >
                              Approve
                            </Button>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">Restricted — requires Admin/Ops role.</p>
                        )}
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Allocations Ready for E3 Reservation ({approvedWithAllocations.length} transfers)
            </h2>
            {approvedWithAllocations.length === 0 ? (
              <Card>
                <EmptyState
                  title="No unreserved allocations"
                  message="Approved transfers with remaining unreserved quantities will appear here."
                />
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">Transfer</th>
                        <th className="px-3 py-3 font-medium">Allocation ID</th>
                        <th className="px-3 py-3 font-medium">Source WH</th>
                        <th className="px-3 py-3 font-medium">Status</th>
                        <th className="px-3 py-3 font-medium text-right">Allocated</th>
                        <th className="px-3 py-3 font-medium text-right">Reserved</th>
                        <th className="px-5 py-3 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {approvedWithAllocations.flatMap((trf) =>
                        (trf.allocations || []).map((alloc) => {
                          const remaining = Math.max(0, alloc.allocatedQty - alloc.reservedQty - alloc.releasedQty);
                          return (
                            <tr key={alloc.allocationId} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3 font-mono font-semibold text-slate-900">#{trf.transferId}</td>
                              <td className="px-3 py-3 font-mono text-slate-700">#{alloc.allocationId}</td>
                              <td className="px-3 py-3 text-slate-600">WH #{alloc.sourceWarehouseId}</td>
                              <td className="px-3 py-3">
                                <Badge variant="teal">{alloc.status}</Badge>
                              </td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(alloc.allocatedQty)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(alloc.reservedQty)}</td>
                              <td className="px-5 py-3 text-right">
                                {can('RESERVE_STOCK') && remaining > 0 ? (
                                  <Button
                                    variant="navy"
                                    size="sm"
                                    icon={Lock}
                                    loading={busyKey === `alloc-${alloc.allocationId}`}
                                    onClick={() => openReserveModal(alloc.allocationId, remaining)}
                                  >
                                    Reserve
                                  </Button>
                                ) : (
                                  <span className="text-slate-400">{remaining <= 0 ? 'Reserved' : 'Restricted'}</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </section>
        </>
      )}

      {/* Approve / Reject Modal */}
      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={
          actionModal?.type === 'approve'
            ? `Approve Transfer #${actionModal?.transferId}`
            : `Reject Transfer #${actionModal?.transferId}`
        }
        subtitle={
          actionModal?.type === 'approve'
            ? 'Calls POST /api/transfers/<id>/approve with JSON field "note".'
            : 'Calls POST /api/transfers/<id>/reject with required JSON field "reason".'
        }
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setActionModal(null)}>
              Cancel
            </Button>
            <Button
              variant={actionModal?.type === 'approve' ? 'primary' : 'danger'}
              size="sm"
              loading={busyKey === `trf-${actionModal?.transferId}`}
              onClick={confirmDecision}
            >
              {actionModal?.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label htmlFor="live-approval-text" className="block text-xs font-medium text-slate-700">
            {actionModal?.type === 'approve' ? 'Approval Note (optional)' : 'Rejection Reason (required)'}
            {actionModal?.type === 'reject' && <span className="text-rose-500"> *</span>}
          </label>
          <textarea
            id="live-approval-text"
            rows={3}
            value={noteOrReason}
            onChange={(e) => {
              setNoteOrReason(e.target.value);
              setValidationError('');
            }}
            placeholder={
              actionModal?.type === 'approve'
                ? 'Optional operational note...'
                : 'Required reason for rejection...'
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
          {validationError && <p className="text-[11px] text-rose-600">{validationError}</p>}
        </div>
      </Modal>

      {/* Reserve Allocation Modal */}
      <Modal
        open={Boolean(reserveModal)}
        onClose={() => setReserveModal(null)}
        title={`Reserve Allocation #${reserveModal?.allocationId}`}
        subtitle="Calls authoritative E3 endpoint with idempotency event_key."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setReserveModal(null)}>
              Cancel
            </Button>
            <Button
              variant="navy"
              size="sm"
              icon={Lock}
              loading={busyKey === `alloc-${reserveModal?.allocationId}`}
              onClick={confirmReserve}
            >
              Execute Reservation
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Quantity to Reserve</label>
            <input
              type="number"
              min="0.001"
              step="any"
              value={reserveQty}
              onChange={(e) => {
                setReserveQty(e.target.value);
                setReserveError('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Idempotency Event Key</label>
            <input
              type="text"
              value={reserveEventKey}
              onChange={(e) => {
                setReserveEventKey(e.target.value);
                setReserveError('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-teal-600 focus:outline-none"
            />
          </div>
          {reserveError && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
              {reserveError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default function Approvals() {
  const { user, can, isDemo } = useAuth();
  const { addToast } = useToast();

  if (!isDemo) {
    return <LiveApprovalsView />;
  }

  return <DemoApprovalsView user={user} can={can} addToast={addToast} />;
}

function DemoApprovalsView({ user, can, addToast }) {
  const { data, loading, error, refetch } = useAsyncData(() => approvalService.getQueue(), []);
  const { data: invData } = useAsyncData(() => inventoryService.getInventory(), []);

  const [actionModal, setActionModal] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [validationError, setValidationError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const transfers = data?.items || [];
  const inventory = invData?.items || [];

  const pendingApprovals = transfers.filter((t) => t.status === TRANSFER_STATUS.PENDING_APPROVAL);
  const awaitingReservation = transfers.filter((t) => t.status === TRANSFER_STATUS.APPROVED);

  const findDestRisk = (transfer) =>
    inventory.find(
      (item) =>
        item.productId === transfer.productId &&
        item.warehouseId === transfer.destinationWarehouseId
    );

  const openActionModal = (transfer, type) => {
    setActionModal({ transfer, type });
    setRemarks('');
    setValidationError('');
  };

  const confirmAction = async () => {
    if (!actionModal) return;
    if (actionModal.type === 'reject' && remarks.trim().length < 5) {
      setValidationError('Please provide a rejection reason (minimum 5 characters).');
      return;
    }

    setBusyId(actionModal.transfer.id);
    try {
      if (actionModal.type === 'approve') {
        await approvalService.approve(actionModal.transfer.id, { remarks: remarks.trim() }, user);
        addToast({
          type: 'success',
          title: 'Transfer approved',
          message: `${actionModal.transfer.id} moved to APPROVED (ready for E3 reservation).`,
        });
      } else {
        await approvalService.reject(actionModal.transfer.id, { remarks: remarks.trim() }, user);
        addToast({
          type: 'warning',
          title: 'Transfer rejected',
          message: `${actionModal.transfer.id} moved to REJECTED.`,
        });
      }
      setActionModal(null);
      await refetch();
    } catch (err) {
      addToast({ type: 'error', title: 'Action failed', message: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleReserve = async (transfer) => {
    setBusyId(transfer.id);
    try {
      const res = await transferService.reserveInventory(transfer.id, user);
      addToast({
        type: 'success',
        title: res.isDemo ? 'Reservation previewed (Demo Mode)' : 'Inventory reserved by E3 Engine',
        message: res.isDemo
          ? `${transfer.id} marked RESERVED for workflow preview. Live DB stock is unchanged.`
          : `${transfer.id} stock atomically locked and ready for dispatch.`,
      });
      await refetch();
    } catch (err) {
      addToast({
        type: 'error',
        title: err?.status === 409 ? 'E3 Reservation Conflict' : 'Reservation failed',
        message: err?.message || 'Unable to reserve inventory.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Approvals & Reservations"
        badge={<Badge variant="teal">E3 / E4</Badge>}
        description="Review pending transfer approvals and trigger backend-validated E3 inventory reservations."
        actions={
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
            Refresh
          </Button>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading approval queue..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Pending Approval ({pendingApprovals.length})
            </h2>

            {pendingApprovals.length === 0 ? (
              <Card>
                <EmptyState
                  title="Approval queue is clear"
                  message="No transfers are currently waiting in PENDING_APPROVAL."
                />
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingApprovals.map((trf) => {
                  const urgencyMeta = getUrgencyMeta(trf.urgency);
                  const risk = findDestRisk(trf);
                  return (
                    <Card key={trf.id} className="flex flex-col justify-between">
                      <CardHeader
                        title={
                          <span className="flex items-center gap-2 font-mono">
                            {trf.id}
                            <Badge variant={urgencyMeta.variant}>{urgencyMeta.label}</Badge>
                          </span>
                        }
                        subtitle={`Requested ${formatDateTime(trf.requestDate)} by ${trf.requestedBy}`}
                      />
                      <CardBody className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="text-slate-500">Product</p>
                            <p className="font-semibold text-slate-900 mt-0.5">{trf.productName}</p>
                            <p className="text-[11px] font-mono text-slate-400">{trf.sku}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Required Quantity</p>
                            <p className="text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                              {formatNumber(trf.requiredQuantity)} {trf.unit}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Recommended Source</p>
                            <p className="font-medium text-teal-700 mt-0.5">
                              {trf.sourceWarehouseName || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Destination</p>
                            <p className="font-medium text-slate-800 mt-0.5">
                              {trf.destinationWarehouseName}
                            </p>
                          </div>
                        </div>

                        {risk && (
                          <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                              Destination Risk Snapshot
                            </span>
                            <span className="tabular-nums text-[11px]">
                              Avail: <strong>{formatNumber(risk.availableStock)}</strong> · Protected:{' '}
                              <strong>{formatNumber(risk.protectedStock)}</strong> · DOI:{' '}
                              <strong>{formatDOI(risk.doi)}</strong>
                            </span>
                          </div>
                        )}

                        <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-3 leading-relaxed">
                          {trf.reason}
                        </p>

                        {can('APPROVE_TRANSFERS') ? (
                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={XCircle}
                              disabled={busyId === trf.id}
                              onClick={() => openActionModal(trf, 'reject')}
                            >
                              Reject
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={CheckCircle2}
                              loading={busyId === trf.id}
                              onClick={() => openActionModal(trf, 'approve')}
                            >
                              Approve Transfer
                            </Button>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-100">
                            Read-only view — only Admin or Operations Manager can approve or reject.
                          </p>
                        )}
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Approved — Awaiting E3 Inventory Reservation ({awaitingReservation.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                The frontend never directly modifies stock balances. Atomic revalidation &amp; reservation execute inside the Flask/PostgreSQL transaction layer.
              </p>
            </div>

            {awaitingReservation.length === 0 ? (
              <Card>
                <EmptyState
                  title="No transfers awaiting reservation"
                  message="Approved transfers appear here before stock is locked for dispatch."
                />
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">Transfer ID</th>
                        <th className="px-3 py-3 font-medium">Product</th>
                        <th className="px-3 py-3 font-medium">Source → Destination</th>
                        <th className="px-3 py-3 font-medium text-right">Qty</th>
                        <th className="px-3 py-3 font-medium">Transaction Rule</th>
                        <th className="px-5 py-3 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {awaitingReservation.map((trf) => (
                        <tr key={trf.id} className="hover:bg-slate-50/80">
                          <td className="px-5 py-3 font-mono font-semibold text-slate-900">{trf.id}</td>
                          <td className="px-3 py-3 font-medium text-slate-800">{trf.productName}</td>
                          <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                            {trf.sourceShortName || '—'} → {trf.destinationShortName}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums font-semibold text-slate-900">
                            {formatNumber(trf.requiredQuantity)} {trf.unit}
                          </td>
                          <td className="px-3 py-3">
                            <Badge variant="warning">UI Preview Only</Badge>
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            {can('RESERVE_STOCK') ? (
                              <Button
                                variant="navy"
                                size="sm"
                                icon={Lock}
                                loading={busyId === trf.id}
                                onClick={() => handleReserve(trf)}
                              >
                                Preview Reserve
                              </Button>
                            ) : (
                              <span className="text-slate-400">Restricted</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </section>
        </>
      )}

      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={
          actionModal?.type === 'approve'
            ? `Approve ${actionModal?.transfer?.id}`
            : `Reject ${actionModal?.transfer?.id}`
        }
        subtitle={
          actionModal?.type === 'approve'
            ? 'Approve this transfer so it can proceed to E3 inventory reservation.'
            : 'Provide a clear reason for rejecting this redistribution request.'
        }
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setActionModal(null)}>
              Cancel
            </Button>
            <Button
              variant={actionModal?.type === 'approve' ? 'primary' : 'danger'}
              size="sm"
              loading={busyId === actionModal?.transfer?.id}
              onClick={confirmAction}
            >
              {actionModal?.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label htmlFor="approval-remarks" className="block text-xs font-medium text-slate-700">
            Remarks {actionModal?.type === 'reject' && <span className="text-rose-500">*</span>}
          </label>
          <textarea
            id="approval-remarks"
            rows={3}
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              setValidationError('');
            }}
            placeholder={
              actionModal?.type === 'approve'
                ? 'Optional operational remarks...'
                : 'Explain why this request is rejected...'
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
          {validationError && <p className="text-[11px] text-rose-600">{validationError}</p>}
        </div>
      </Modal>
    </div>
  );
}
