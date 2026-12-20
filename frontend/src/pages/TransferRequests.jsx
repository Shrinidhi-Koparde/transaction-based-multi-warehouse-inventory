import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { transferService } from '../services/transferService';
import { inventoryService } from '../services/inventoryService';
import { warehouseService } from '../services/warehouseService';
import {
  EXCEPTION_STATUSES,
  PRIMARY_LIFECYCLE,
  getTransferStatusMeta,
  getUrgencyMeta,
} from '../utils/transferWorkflow';
import { formatDateTime, formatNumber } from '../utils/formatters';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  SearchInput,
} from '../components/common';
import { CreateTransferModal } from '../components/transfers/CreateTransferModal';
import { TransferDetailDrawer } from '../components/transfers/TransferDetailDrawer';

export default function TransferRequests() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, can } = useAuth();
  const { addToast } = useToast();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [status, setStatus] = useState('ALL');
  const [urgency, setUrgency] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(searchParams.get('new') === '1');
  const [submitting, setSubmitting] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);

  const debouncedSearch = useDebounce(search, 220);

  useEffect(() => {
    if (searchParams.get('new') === '1' && can('CREATE_TRANSFER')) {
      setCreateOpen(true);
    }
    const q = searchParams.get('q');
    if (q !== null && q !== search) setSearch(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const { data, loading, error, refetch } = useAsyncData(
    () => transferService.getTransfers({ search: debouncedSearch, status, urgency }),
    [debouncedSearch, status, urgency]
  );

  const { data: productData } = useAsyncData(() => inventoryService.getProducts(), []);
  const { data: warehouseData } = useAsyncData(() => warehouseService.getWarehouses(), []);

  const transfers = data?.items || [];
  const allStatuses = [...PRIMARY_LIFECYCLE, ...EXCEPTION_STATUSES];

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const res = await transferService.createTransfer(payload, user);
      addToast({
        type: 'success',
        title: res.isDemo ? 'Transfer created (Demo Mode)' : 'Transfer request submitted',
        message: `${res.item.id} entered status REQUESTED.`,
      });
      setCreateOpen(false);
      if (searchParams.get('new')) {
        searchParams.delete('new');
        setSearchParams(searchParams, { replace: true });
      }
      await refetch();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Unable to create transfer',
        message: err?.message || 'Request failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Transfer Requests"
        description="Manage inter-warehouse replenishment requests across the complete E4 lifecycle."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
            {can('CREATE_TRANSFER') && (
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
                Create Request
              </Button>
            )}
          </>
        }
      />

      {/* Filters */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search transfer ID, product, SKU, or warehouse..."
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="md:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          aria-label="Filter by transfer status"
        >
          <option value="ALL">All Lifecycle States</option>
          {allStatuses.map((s) => (
            <option key={s} value={s}>
              {getTransferStatusMeta(s).label}
            </option>
          ))}
        </select>
        <select
          value={urgency}
          onChange={(e) => setUrgency(e.target.value)}
          className="md:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          aria-label="Filter by urgency"
        >
          <option value="ALL">All Urgencies</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
      </div>

      {loading ? (
        <Card><LoadingState label="Loading transfer requests..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : transfers.length === 0 ? (
        <Card>
          <EmptyState
            title="No transfer requests found"
            message="Adjust your filters or submit a new replenishment request."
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
                  <th className="px-3 py-3 font-medium text-right">Qty</th>
                  <th className="px-3 py-3 font-medium">Destination</th>
                  <th className="px-3 py-3 font-medium">Requested By</th>
                  <th className="px-3 py-3 font-medium">Request Date</th>
                  <th className="px-3 py-3 font-medium">Urgency</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transfers.map((trf) => {
                  const statusMeta = getTransferStatusMeta(trf.status);
                  const urgencyMeta = getUrgencyMeta(trf.urgency);
                  return (
                    <tr
                      key={trf.id}
                      onClick={() => setSelectedTransfer(trf)}
                      className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                    >
                      <td className="px-5 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {trf.id}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-slate-900 whitespace-nowrap">{trf.productName}</p>
                        <p className="text-[11px] font-mono text-slate-400">{trf.sku}</p>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatNumber(trf.requiredQuantity)}
                      </td>
                      <td className="px-3 py-3 text-slate-700 whitespace-nowrap">
                        {trf.destinationShortName || trf.destinationWarehouseName}
                      </td>
                      <td className="px-3 py-3 text-slate-600 whitespace-nowrap">{trf.requestedBy}</td>
                      <td className="px-3 py-3 text-slate-500 whitespace-nowrap">
                        {formatDateTime(trf.requestDate)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant={urgencyMeta.variant}>{urgencyMeta.label}</Badge>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <CreateTransferModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        products={productData?.items || []}
        warehouses={warehouseData?.items || []}
        onSubmit={handleCreate}
        submitting={submitting}
      />

      <TransferDetailDrawer transfer={selectedTransfer} onClose={() => setSelectedTransfer(null)} />
    </div>
  );
}
