import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Warehouse as WarehouseIcon } from 'lucide-react';
import { Badge } from '../common';
import { formatNumber, getTierShortLabel } from '../../utils/formatters';
import { UtilizationBar } from './UtilizationBar';

const TIER_STYLES = {
  3: 'bg-[#F0FDFA] text-[#0D9488] border border-[#99F6E4]',
  2: 'bg-sky-50 text-sky-700 border border-sky-200',
  1: 'bg-[#F8FAFC] text-[#172B4D] border border-[#E2E8F0]',
};

export function WarehouseCard({ warehouse }) {
  return (
    <Link
      to={`/warehouses/${warehouse.id}`}
      className="group bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-[0_1px_3px_rgba(23,43,77,0.04)] hover:border-[#0D9488] hover:shadow-[0_10px_24px_-14px_rgba(13,148,136,0.2)] transition-all flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                TIER_STYLES[warehouse.tier] || TIER_STYLES[1]
              }`}
            >
              <WarehouseIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-slate-500">
                {warehouse.id} · {getTierShortLabel(warehouse.tier)}
              </p>
              <h3 className="text-sm font-semibold text-[#172B4D] group-hover:text-[#0D9488] transition-colors leading-snug mt-0.5">
                {warehouse.name}
              </h3>
            </div>
          </div>
          <Badge variant={warehouse.status === 'OPERATIONAL' ? 'success' : 'warning'} dot>
            {warehouse.status === 'OPERATIONAL' ? 'Active' : warehouse.status}
          </Badge>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{warehouse.location}</span>
        </p>

        <UtilizationBar percent={warehouse.utilizationPct} />

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Capacity</p>
            <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
              {formatNumber(warehouse.capacity)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Available</p>
            <p className="font-semibold text-emerald-700 tabular-nums mt-0.5">
              {formatNumber(warehouse.availableUnits)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Alerts</p>
            <p
              className={`font-semibold tabular-nums mt-0.5 ${
                warehouse.criticalCount > 0 ? 'text-rose-600' : 'text-slate-700'
              }`}
            >
              {warehouse.criticalCount} critical
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-medium text-teal-700">
        <span>{warehouse.skuCount} stocked SKUs</span>
        <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
          View details <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
