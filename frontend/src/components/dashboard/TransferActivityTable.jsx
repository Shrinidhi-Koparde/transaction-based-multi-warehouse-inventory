import { Link } from 'react-router-dom';
import { Badge, Card, CardHeader, EmptyState } from '../common';
import { formatNumber, formatRelativeTime } from '../../utils/formatters';
import { getTransferStatusMeta, getUrgencyMeta } from '../../utils/transferWorkflow';

export function TransferActivityTable({ transfers = [] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Transfer Activity"
        subtitle="Recent redistribution requests and current E4 lifecycle status"
        action={
          <Link to="/transfers" className="text-xs font-medium text-teal-700 hover:text-teal-800">
            Manage transfers →
          </Link>
        }
      />
      {transfers.length === 0 ? (
        <EmptyState title="No transfer activity" message="Transfer requests will appear here once created." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-2.5 font-medium">Transfer ID</th>
                <th className="px-3 py-2.5 font-medium">Product</th>
                <th className="px-3 py-2.5 font-medium text-right">Qty</th>
                <th className="px-3 py-2.5 font-medium">Urgency</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium text-right">Requested</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transfers.map((trf) => {
                const statusMeta = getTransferStatusMeta(trf.status);
                const urgencyMeta = getUrgencyMeta(trf.urgency);
                return (
                  <tr key={trf.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                      {trf.id}
                    </td>
                    <td className="px-3 py-3 text-slate-800">
                      <p className="font-medium truncate max-w-[200px]">{trf.productName}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{trf.sku}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      {formatNumber(trf.requiredQuantity)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <Badge variant={urgencyMeta.variant}>{urgencyMeta.label}</Badge>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <Badge variant={statusMeta.variant} dot>
                        {statusMeta.label}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right text-slate-500 whitespace-nowrap">
                      {formatRelativeTime(trf.requestDate)}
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
}
