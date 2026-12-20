import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, User } from 'lucide-react';
import { Badge, Button, Drawer } from '../common';
import { formatDateTime, formatNumber } from '../../utils/formatters';
import { getTransferStatusMeta, getUrgencyMeta } from '../../utils/transferWorkflow';
import { TransferStatusStepper } from './TransferStatusStepper';

export function TransferDetailDrawer({ transfer, onClose }) {
  if (!transfer) return null;
  const statusMeta = getTransferStatusMeta(transfer.status);
  const urgencyMeta = getUrgencyMeta(transfer.urgency);
  const canRecommend = ['REQUESTED', 'RECOMMENDED'].includes(transfer.status);

  return (
    <Drawer
      open={Boolean(transfer)}
      onClose={onClose}
      title={transfer.id}
      subtitle={`${transfer.productName} · ${transfer.sku}`}
      widthClass="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          {canRecommend && (
            <Link
              to={`/recommendations?transferId=${transfer.id}&productId=${transfer.productId}&dest=${transfer.destinationWarehouseId}&qty=${transfer.requiredQuantity}`}
              onClick={onClose}
            >
              <Button variant="primary" size="sm" icon={ArrowRight}>
                Run E2 Source Selection
              </Button>
            </Link>
          )}
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
          <Badge variant={urgencyMeta.variant}>Urgency: {urgencyMeta.label}</Badge>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
            E4 Transfer Lifecycle
          </p>
          <TransferStatusStepper status={transfer.status} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              Source Warehouse
            </p>
            <p className="font-semibold text-slate-900 mt-1">
              {transfer.sourceWarehouseName || 'Pending E2 selection'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              Destination Warehouse
            </p>
            <p className="font-semibold text-slate-900 mt-1">{transfer.destinationWarehouseName}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500">Required Quantity</p>
            <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1">
              {formatNumber(transfer.requiredQuantity)} {transfer.unit}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-slate-500 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              Requested By
            </p>
            <p className="font-semibold text-slate-900 mt-1">{transfer.requestedBy}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(transfer.requestDate)}</p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 p-4 text-xs space-y-2">
          <p className="font-semibold text-slate-900">Reason</p>
          <p className="text-slate-600 leading-relaxed">{transfer.reason}</p>
          {transfer.remarks && (
            <>
              <p className="font-semibold text-slate-900 pt-2 border-t border-slate-100">Remarks</p>
              <p className="text-slate-600 leading-relaxed">{transfer.remarks}</p>
            </>
          )}
        </div>

        {/* History */}
        <div>
          <h3 className="text-xs font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            Lifecycle History
          </h3>
          <ol className="space-y-3 border-l-2 border-slate-200 pl-4 ml-1.5">
            {(transfer.history || []).map((entry, idx) => {
              const entryMeta = getTransferStatusMeta(entry.status);
              return (
                <li key={`${entry.status}-${idx}`} className="relative text-xs">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-teal-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={entryMeta.variant}>{entryMeta.label}</Badge>
                    <span className="text-[11px] text-slate-400">{formatDateTime(entry.at)}</span>
                  </div>
                  <p className="text-slate-600 mt-1">{entry.note}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">By {entry.by}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Drawer>
  );
}
