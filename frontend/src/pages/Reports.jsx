import { useState } from 'react';
import { Download, FilterX, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAsyncData } from '../hooks/useAsyncData';
import { reportService } from '../services/reportService';
import { EXCEPTION_STATUSES, PRIMARY_LIFECYCLE, getTransferStatusMeta } from '../utils/transferWorkflow';
import { formatDate, formatNumber, formatPercent } from '../utils/formatters';
import { exportRowsToCsv } from '../utils/csvExport';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../components/common';

export default function Reports() {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    warehouseId: 'ALL',
    productId: 'ALL',
    status: 'ALL',
  });

  const { data, loading, error, refetch } = useAsyncData(
    () => reportService.getReports(filters),
    [filters.startDate, filters.endDate, filters.warehouseId, filters.productId, filters.status]
  );

  const warehouses = data?.warehouses || [];
  const products = data?.products || [];
  const warehouseSummary = data?.warehouseSummary || [];
  const productDistribution = data?.productDistribution || [];
  const transferStats = data?.transferStats || [];
  const transferHistory = data?.transferHistory || [];
  const demandTrends = data?.demandTrends || [];

  const allStatuses = [...PRIMARY_LIFECYCLE, ...EXCEPTION_STATUSES];

  const handleExportTransfers = () => {
    exportRowsToCsv(
      'instock-transfer-report.csv',
      [
        { label: 'Transfer ID', key: 'id' },
        { label: 'Product', key: 'productName' },
        { label: 'SKU', key: 'sku' },
        { label: 'Required Qty', key: 'requiredQuantity' },
        { label: 'Source', key: 'sourceWarehouseId' },
        { label: 'Destination', key: 'destinationWarehouseId' },
        { label: 'Urgency', key: 'urgency' },
        { label: 'Status', key: 'status' },
        { label: 'Requested By', key: 'requestedBy' },
        { label: 'Request Date', accessor: (r) => formatDate(r.requestDate) },
      ],
      transferHistory
    );
  };

  const resetFilters = () =>
    setFilters({ startDate: '', endDate: '', warehouseId: 'ALL', productId: 'ALL', status: 'ALL' });

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Reports & Analytics"
        description="Warehouse summaries, stock distribution, transfer completion metrics, utilization, and demand trends."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Download}
              disabled={transferHistory.length === 0}
              onClick={handleExportTransfers}
            >
              Export Transfers CSV
            </Button>
          </>
        }
      />

      {/* Filter Bar */}
      <Card>
        <CardBody className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              aria-label="Start date"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              aria-label="End date"
            />
            <select
              value={filters.warehouseId}
              onChange={(e) => setFilters((p) => ({ ...p, warehouseId: e.target.value }))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              aria-label="Warehouse filter"
            >
              <option value="ALL">All Warehouses</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.shortName || w.name}</option>
              ))}
            </select>
            <select
              value={filters.productId}
              onChange={(e) => setFilters((p) => ({ ...p, productId: e.target.value }))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              aria-label="Product filter"
            >
              <option value="ALL">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              aria-label="Transfer status filter"
            >
              <option value="ALL">All Transfer Statuses</option>
              {allStatuses.map((s) => (
                <option key={s} value={s}>{getTransferStatusMeta(s).label}</option>
              ))}
            </select>
            <Button variant="ghost" size="sm" icon={FilterX} onClick={resetFilters}>
              Reset Filters
            </Button>
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <Card><LoadingState label="Generating analytics report..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {/* Demand Trend */}
            <Card>
              <CardHeader
                title="Demand Trend Overview"
                subtitle="Daily aggregate demand vs fulfilled volume"
              />
              <CardBody>
                {demandTrends.length === 0 ? (
                  <EmptyState title="No demand series available" message="Backend demand time-series data is empty." />
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={demandTrends} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Line type="monotone" dataKey="totalDemand" name="Total Demand" stroke="#172B4D" strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="fulfilled" name="Fulfilled" stroke="#0D9488" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Transfer Status Breakdown */}
            <Card>
              <CardHeader
                title="Transfer Completion Statistics"
                subtitle="Count of filtered transfers by E4 lifecycle state"
              />
              <CardBody>
                {transferStats.length === 0 ? (
                  <EmptyState title="No transfer statistics" message="Adjust filters to view transfer status counts." />
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={transferStats} margin={{ top: 8, right: 12, left: -18, bottom: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="status" tick={{ fontSize: 9, fill: '#64748b' }} interval={0} angle={-18} textAnchor="end" />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                        <Bar dataKey="count" name="Transfers" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={34} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Warehouse Summary Table */}
          <Card className="overflow-hidden">
            <CardHeader title="Warehouse-Wise Inventory Summary" subtitle="Utilization, available stock, and transferable surplus" />
            {warehouseSummary.length === 0 ? (
              <EmptyState title="No warehouse summary rows" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                    <tr>
                      <th className="px-5 py-2.5 font-medium">Warehouse</th>
                      <th className="px-3 py-2.5 font-medium text-right">Capacity</th>
                      <th className="px-3 py-2.5 font-medium text-right">On-hand</th>
                      <th className="px-3 py-2.5 font-medium text-right">Available</th>
                      <th className="px-3 py-2.5 font-medium text-right">Transferable</th>
                      <th className="px-3 py-2.5 font-medium text-right">Utilization</th>
                      <th className="px-5 py-2.5 font-medium text-right">Critical SKUs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {warehouseSummary.map((row) => (
                      <tr key={row.warehouseId} className="hover:bg-slate-50/80">
                        <td className="px-5 py-3 font-medium text-slate-900">{row.fullName}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-600">{formatNumber(row.capacity)}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-800">{formatNumber(row.onHand)}</td>
                        <td className="px-3 py-3 text-right tabular-nums font-semibold text-emerald-700">{formatNumber(row.available)}</td>
                        <td className="px-3 py-3 text-right tabular-nums font-medium text-teal-700">{formatNumber(row.transferable)}</td>
                        <td className="px-3 py-3 text-right tabular-nums font-medium text-slate-900">{formatPercent(row.utilizationPct)}</td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          <Badge variant={row.criticalCount > 0 ? 'danger' : 'success'}>
                            {row.criticalCount}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Product Distribution */}
          <Card className="overflow-hidden">
            <CardHeader title="Product-Wise Stock Distribution" subtitle="Aggregated stock across filtered facilities" />
            {productDistribution.length === 0 ? (
              <EmptyState title="No product distribution rows" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                    <tr>
                      <th className="px-5 py-2.5 font-medium">Product</th>
                      <th className="px-3 py-2.5 font-medium">Category</th>
                      <th className="px-3 py-2.5 font-medium text-right">Facilities</th>
                      <th className="px-3 py-2.5 font-medium text-right">On-hand</th>
                      <th className="px-3 py-2.5 font-medium text-right">Available</th>
                      <th className="px-5 py-2.5 font-medium text-right">Transferable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productDistribution.map((p) => (
                      <tr key={p.productId} className="hover:bg-slate-50/80">
                        <td className="px-5 py-2.5">
                          <p className="font-medium text-slate-900">{p.name}</p>
                          <p className="text-[11px] font-mono text-slate-400">{p.sku}</p>
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{p.category}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-slate-600">{p.warehousesCovered}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-slate-900">{formatNumber(p.totalOnHand)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-emerald-700">{formatNumber(p.totalAvailable)}</td>
                        <td className="px-5 py-2.5 text-right tabular-nums font-medium text-teal-700">{formatNumber(p.totalTransferable)}</td>
                      </tr>
                    ))}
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
