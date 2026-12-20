import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  CheckCircle2,
  Package,
  RefreshCw,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { formatNumber } from '../utils/formatters';
import { Button, ErrorState, LoadingState, PageHeader, StatCard } from '../components/common';
import { InventoryOverviewChart } from '../components/dashboard/InventoryOverviewChart';
import { WarehousePerformanceCard } from '../components/dashboard/WarehousePerformanceCard';
import { TransferActivityTable } from '../components/dashboard/TransferActivityTable';
import { RiskAlertsPanel } from '../components/dashboard/RiskAlertsPanel';
import { RecentEventsFeed } from '../components/dashboard/RecentEventsFeed';

export default function Dashboard() {
  const { can } = useAuth();
  const { data, loading, error, refetch } = useAsyncData(() => dashboardService.getSummary(), []);

  if (loading) {
    return <LoadingState label="Loading operational dashboard metrics..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refetch} />;
  }

  const kpis = data?.kpis || {};
  const isLiveApi = data && !data.isDemo;
  const kpiVal = (val) => (val === null || val === undefined ? '—' : formatNumber(val));

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Operational Dashboard"
        description="Real-time multi-warehouse stock health, risk alerts, and active redistribution workflows."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
            {can('CREATE_TRANSFER') && (
              <Link to="/transfers?new=1">
                <Button variant="primary" size="sm" icon={ArrowLeftRight}>
                  New Transfer Request
                </Button>
              </Link>
            )}
          </>
        }
      />

      {isLiveApi && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-teal-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Live Flask API connected:</strong> Showing real data from{' '}
            <code className="font-mono">/api/health</code> and{' '}
            <code className="font-mono">/api/monitoring/summary</code>. Inventory, warehouse, and E1
            summary counts remain blank until those Flask endpoints are exposed.
          </span>
          {data.monitoringError && (
            <span className="text-rose-700 font-medium">
              Monitoring summary unavailable ({data.monitoringError.status || 'ERR'}):{' '}
              {data.monitoringError.message}
            </span>
          )}
        </div>
      )}

      {/* 8 Operational KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Key metrics">
        <StatCard
          label="Total Warehouses"
          value={kpiVal(kpis.totalWarehouses)}
          sublabel={isLiveApi ? 'Pending GET /api/warehouses' : 'Tier 1, Tier 2 & Tier 3 network'}
          icon={Warehouse}
          accent="navy"
        />
        <StatCard
          label="Total Products"
          value={kpiVal(kpis.totalProducts)}
          sublabel={isLiveApi ? 'Pending GET /api/products' : 'Active catalog SKUs'}
          icon={Package}
          accent="teal"
        />
        <StatCard
          label="Total Inventory Units"
          value={kpiVal(kpis.totalInventoryUnits)}
          sublabel={
            isLiveApi
              ? 'Pending GET /api/inventory'
              : `${formatNumber(kpis.totalAvailableUnits)} available · ${formatNumber(kpis.totalReservedUnits)} reserved`
          }
          icon={Boxes}
          accent="info"
        />
        <StatCard
          label="Low-Stock Products"
          value={kpiVal(kpis.lowStockProducts)}
          sublabel={isLiveApi ? 'Pending GET /api/risk/summary' : 'Below protected stock threshold'}
          icon={AlertTriangle}
          accent="warning"
        />
        <StatCard
          label={isLiveApi ? 'Discrepancy Transfers' : 'Critical Inventory Alerts'}
          value={kpiVal(kpis.criticalAlerts)}
          sublabel={
            isLiveApi ? 'Live count from /api/monitoring/summary' : 'Immediate E1 replenishment attention'
          }
          icon={AlertOctagon}
          accent="danger"
          highlight={Number(kpis.criticalAlerts) > 0}
        />
        <StatCard
          label="Pending Transfer Requests"
          value={kpiVal(kpis.pendingTransfers)}
          sublabel="Proposed, requested & awaiting approval"
          icon={ArrowLeftRight}
          accent="warning"
        />
        <StatCard
          label="Transfers In Transit"
          value={kpiVal(kpis.inTransitTransfers)}
          sublabel="Dispatched & actively moving"
          icon={Truck}
          accent="info"
        />
        <StatCard
          label="Completed Transfers"
          value={kpiVal(kpis.completedTransfers)}
          sublabel="Fully received & verified"
          icon={CheckCircle2}
          accent="success"
        />
      </section>

      {isLiveApi ? (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Live Transfer Monitoring Snapshot</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Authoritative records retrieved from PostgreSQL via Flask <code className="font-mono">/api/monitoring/summary</code>
              </p>
            </div>
            <Link to="/monitoring" className="text-xs font-medium text-teal-700 hover:text-teal-800">
              Open full monitor →
            </Link>
          </div>
          {(data.recentTransfers || []).length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500">
              No transfers returned by the monitoring endpoint.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                  <tr>
                    <th className="px-5 py-3 font-medium">Transfer ID</th>
                    <th className="px-3 py-3 font-medium">Request ID</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium text-right">Allocated</th>
                    <th className="px-3 py-3 font-medium text-right">Reserved</th>
                    <th className="px-3 py-3 font-medium text-right">Picked</th>
                    <th className="px-3 py-3 font-medium text-right">Received</th>
                    <th className="px-5 py-3 font-medium text-right">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentTransfers.map((trf) => (
                    <tr key={trf.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono font-semibold text-slate-900">#{trf.transferId}</td>
                      <td className="px-3 py-3 font-mono text-slate-600">{trf.requestId ?? '—'}</td>
                      <td className="px-3 py-3 font-medium text-slate-800">{trf.status}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities?.allocated)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities?.reserved)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities?.picked)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities?.received)}</td>
                      <td className="px-5 py-3 text-right tabular-nums font-semibold text-teal-700">
                        {trf.progressPercentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Overview & Warehouse Performance */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-5">
              <InventoryOverviewChart
                distribution={data?.riskDistribution || []}
                totalAvailable={kpis.totalAvailableUnits || 0}
                totalReserved={kpis.totalReservedUnits || 0}
              />
            </div>
            <div className="xl:col-span-7">
              <WarehousePerformanceCard warehouses={data?.warehousePerformance || []} />
            </div>
          </section>

          {/* Risk Alerts & Recent Activity */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7">
              <RiskAlertsPanel alerts={data?.riskAlerts || []} />
            </div>
            <div className="xl:col-span-5">
              <RecentEventsFeed events={data?.recentEvents || []} />
            </div>
          </section>

          {/* Transfer Activity */}
          <section>
            <TransferActivityTable transfers={data?.recentTransfers || []} />
          </section>
        </>
      )}
    </div>
  );
}
