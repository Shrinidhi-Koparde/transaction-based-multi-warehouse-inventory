import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Info } from 'lucide-react';
import { Badge, Button, Drawer } from '../common';
import { formatDOI, formatNumber, getTierLabel } from '../../utils/formatters';
import { getStatusMeta } from '../../utils/inventoryMath';

export function ProductDetailDrawer({ item, onClose }) {
  if (!item) return null;
  const meta = getStatusMeta(item.status);

  return (
    <Drawer
      open={Boolean(item)}
      onClose={onClose}
      title={item.productName}
      subtitle={`${item.productId} · SKU ${item.sku} · ${item.category}`}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          {item.deficitStock > 0 && (
            <Link
              to={`/recommendations?productId=${item.productId}&dest=${item.warehouseId}&qty=${Math.max(item.deficitStock, 25)}`}
              onClick={onClose}
            >
              <Button variant="primary" size="sm" icon={ArrowRight}>
                Find E2 Source
              </Button>
            </Link>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Warehouse Location</p>
            <Link
              to={`/warehouses/${item.warehouseId}`}
              onClick={onClose}
              className="text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              {item.warehouseName}
            </Link>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {getTierLabel(item.tier)} · {item.warehouseId}
            </p>
          </div>
          <Badge variant={meta.variant} dot>
            {meta.label}
          </Badge>
        </div>

        {/* Core stock metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'On-hand Stock', value: `${formatNumber(item.onHand)} ${item.unit}`, cls: 'text-slate-900' },
            { label: 'Reserved Stock', value: `${formatNumber(item.reserved)} ${item.unit}`, cls: 'text-slate-700' },
            { label: 'Available Stock', value: `${formatNumber(item.availableStock)} ${item.unit}`, cls: 'text-emerald-700' },
            { label: 'Safety Stock', value: `${formatNumber(item.safetyStock)} ${item.unit}`, cls: 'text-slate-700' },
            { label: 'Protected Stock', value: `${formatNumber(item.protectedStock)} ${item.unit}`, cls: 'text-slate-900' },
            { label: 'Transferable Stock', value: `${formatNumber(item.transferableStock)} ${item.unit}`, cls: 'text-teal-700' },
          ].map((metric) => (
            <div key={metric.label} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">{metric.label}</p>
              <p className={`text-sm font-semibold tabular-nums mt-1 ${metric.cls}`}>{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Demand & DOI */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <Calculator className="h-4 w-4 text-teal-600" />
            Derived Formula Breakdown
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span>Available = On-hand − Reserved</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {item.onHand} − {item.reserved} = <strong>{item.availableStock}</strong>
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span>Protected = Safety + Forecast LT ({item.leadTimeDays}d)</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {item.safetyStock} + {item.forecastDemandDuringLeadTime} = <strong>{item.protectedStock}</strong>
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span>Transferable = max(0, Available − Protected)</span>
              <span className="font-mono text-teal-700 tabular-nums font-semibold">
                {item.transferableStock} {item.unit}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span>DOI = Available / ADD ({item.hasValidAdd ? item.averageDailyDemand : '0 / missing'})</span>
              <span className={`font-mono tabular-nums font-semibold ${item.doi === null ? 'text-slate-400' : 'text-slate-900'}`}>
                {formatDOI(item.doi)}
              </span>
            </div>
          </div>

          {!item.hasValidAdd && (
            <div className="flex items-start gap-2 rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-[11px] text-slate-600">
              <Info className="h-3.5 w-3.5 text-slate-500 shrink-0 mt-0.5" />
              <span>
                Average Daily Demand (ADD) is zero or missing for this record. DOI is safely displayed as{' '}
                <strong>N/A (No Demand)</strong> to avoid invalid or infinite values.
              </span>
            </div>
          )}
        </div>

        {item.deficitStock > 0 && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            <strong>Protected Stock Deficit:</strong> Short by{' '}
            <span className="font-semibold tabular-nums">
              {formatNumber(item.deficitStock)} {item.unit}
            </span>{' '}
            relative to safety + lead-time forecast demand.
          </div>
        )}
      </div>
    </Drawer>
  );
}
