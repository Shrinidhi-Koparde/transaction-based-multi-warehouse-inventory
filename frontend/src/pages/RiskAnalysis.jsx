import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useDebounce } from '../hooks/useDebounce';
import { riskService } from '../services/riskService';
import { INVENTORY_STATUS, getStatusMeta } from '../utils/inventoryMath';
import { formatDOI, formatNumber } from '../utils/formatters';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  SearchInput,
  StatCard,
} from '../components/common';
import { DoiGapChart } from '../components/risk/DoiGapChart';

export default function RiskAnalysis() {
  const [search, setSearch] = useState('');
  const [warehouseId, setWarehouseId] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const debouncedSearch = useDebounce(search, 220);

  const { data, loading, error, refetch } = useAsyncData(
    () => riskService.getRiskAnalysis({ search: debouncedSearch, warehouseId, status }),
    [debouncedSearch, warehouseId, status]
  );

  const items = data?.items || [];
  const summary = data?.summary || {};
  const warehouses = data?.warehouses || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Demand & Inventory Risk"
        badge={<Badge variant="teal">E1 Engine</Badge>}
        description="Evaluates Average Daily Demand (ADD), Days of Inventory (DOI), and protected stock buffers to flag replenishment risk."
        actions={
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
            Recalculate View
          </Button>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Critical Risk SKUs"
          value={formatNumber(summary.criticalCount || 0)}
          sublabel="DOI < 2 days or below safety stock"
          icon={AlertOctagon}
          accent="danger"
          highlight={(summary.criticalCount || 0) > 0}
        />
        <StatCard
          label="Low-Stock SKUs"
          value={formatNumber(summary.lowCount || 0)}
          sublabel="Below protected stock buffer"
          icon={AlertTriangle}
          accent="warning"
        />
        <StatCard
          label="Protected Stock Deficit"
          value={formatNumber(summary.totalDeficitUnits || 0)}
          sublabel="Total units required to restore buffers"
          icon={AlertTriangle}
          accent="info"
        />
        <StatCard
          label="No-Demand Records (ADD = 0)"
          value={formatNumber(summary.noDemandCount || 0)}
          sublabel="DOI safely excluded as N/A"
          icon={HelpCircle}
          accent="navy"
        />
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search SKU, product, or warehouse..."
          />
        </div>
        <select
          value={warehouseId}
          onChange={(e) => setWarehouseId(e.target.value)}
          className="md:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          aria-label="Filter by warehouse"
        >
          <option value="ALL">All Warehouses</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.shortName || w.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="md:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          aria-label="Filter by risk status"
        >
          <option value="ALL">All Risk Levels</option>
          <option value={INVENTORY_STATUS.CRITICAL}>Critical Only</option>
          <option value={INVENTORY_STATUS.LOW}>Low Stock Only</option>
          <option value={INVENTORY_STATUS.HEALTHY}>Healthy</option>
          <option value={INVENTORY_STATUS.OVERSTOCK}>Overstock</option>
          <option value={INVENTORY_STATUS.NO_DEMAND}>No Demand</option>
        </select>
      </div>

      {loading ? (
        <Card><LoadingState label="Running E1 risk view..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <>
          <DoiGapChart items={items} />

          <Card className="overflow-hidden">
            <CardHeader
              title="SKU-Warehouse Risk Matrix"
              subtitle={`Showing ${items.length} evaluated inventory pairs sorted by buffer deficit`}
            />
            {items.length === 0 ? (
              <EmptyState title="No risk records match" message="Try clearing filters to inspect all evaluated items." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                    <tr>
                      <th className="px-5 py-3 font-medium">Product</th>
                      <th className="px-3 py-3 font-medium">Warehouse</th>
                      <th className="px-3 py-3 font-medium text-right">ADD / day</th>
                      <th className="px-3 py-3 font-medium text-right">Available</th>
                      <th className="px-3 py-3 font-medium text-right">Protected</th>
                      <th className="px-3 py-3 font-medium text-right">Deficit / Surplus</th>
                      <th className="px-3 py-3 font-medium text-right">DOI</th>
                      <th className="px-3 py-3 font-medium">Risk</th>
                      <th className="px-5 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item) => {
                      const meta = getStatusMeta(item.status);
                      const isDeficit = item.deficitStock > 0;
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-5 py-3">
                            <p className="font-semibold text-slate-900">{item.productName}</p>
                            <p className="text-[11px] font-mono text-slate-400">{item.sku}</p>
                          </td>
                          <td className="px-3 py-3 text-slate-700 whitespace-nowrap">
                            {item.warehouseShortName || item.warehouseName}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                            {item.hasValidAdd ? formatNumber(item.averageDailyDemand) : <span className="text-slate-400">Missing / 0</span>}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums font-semibold text-slate-900">
                            {formatNumber(item.availableStock)}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                            {formatNumber(item.protectedStock)}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums font-semibold whitespace-nowrap">
                            {isDeficit ? (
                              <span className="text-rose-700">−{formatNumber(item.deficitStock)}</span>
                            ) : (
                              <span className="text-emerald-700">+{formatNumber(item.transferableStock)}</span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums whitespace-nowrap">
                            <span
                              className={
                                item.doi === null
                                  ? 'text-slate-400 italic'
                                  : item.doi < 2
                                  ? 'font-semibold text-rose-700'
                                  : item.doi < 5
                                  ? 'font-medium text-amber-700'
                                  : 'text-slate-700'
                              }
                            >
                              {formatDOI(item.doi)}
                            </span>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <Badge variant={meta.variant} dot>{meta.label}</Badge>
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            {isDeficit ? (
                              <Link
                                to={`/recommendations?productId=${item.productId}&dest=${item.warehouseId}&qty=${Math.max(item.deficitStock, 40)}`}
                                className="inline-flex items-center gap-1 text-teal-700 font-medium hover:text-teal-800"
                              >
                                Source <ArrowRight className="h-3 w-3" />
                              </Link>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-400">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                Covered
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
