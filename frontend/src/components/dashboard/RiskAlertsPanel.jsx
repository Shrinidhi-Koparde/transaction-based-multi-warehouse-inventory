import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Badge, Card, CardBody, CardHeader, EmptyState } from '../common';
import { formatDOI, formatNumber } from '../../utils/formatters';
import { getStatusMeta } from '../../utils/inventoryMath';

export function RiskAlertsPanel({ alerts = [] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader
        title="Inventory Risk Alerts"
        subtitle="Critical DOI or insufficient available vs protected stock"
        action={
          <Link to="/risk" className="text-xs font-medium text-teal-700 hover:text-teal-800">
            E1 Risk View →
          </Link>
        }
      />
      <CardBody className="flex-1 p-0">
        {alerts.length === 0 ? (
          <EmptyState
            title="No active risk alerts"
            message="All evaluated SKU-warehouse pairs are above protected stock thresholds."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {alerts.map((item) => {
              const meta = getStatusMeta(item.status);
              return (
                <li
                  key={item.id}
                  className="px-5 py-3.5 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`mt-0.5 h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                        item.status === 'CRITICAL'
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.warehouseShortName || item.warehouseName}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] tabular-nums text-slate-600">
                        <span>
                          Avail: <strong className="text-slate-900">{formatNumber(item.availableStock)}</strong>
                        </span>
                        <span>
                          Protected: <strong className="text-slate-900">{formatNumber(item.protectedStock)}</strong>
                        </span>
                        <span>
                          DOI: <strong className="text-rose-700">{formatDOI(item.doi)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                    <Link
                      to={`/recommendations?productId=${item.productId}&dest=${item.warehouseId}&qty=${Math.max(item.deficitStock, 50)}`}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-800"
                    >
                      Find source <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
