import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { warehouseService } from '../services/warehouseService';
import { formatDOI, formatNumber, formatRelativeTime, getTierLabel } from '../utils/formatters';
import { getStatusMeta } from '../utils/inventoryMath';
import { getTransferStatusMeta } from '../utils/transferWorkflow';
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
import { UtilizationBar } from '../components/warehouse/UtilizationBar';

export default function WarehouseDetail() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useAsyncData(
    () => warehouseService.getWarehouseById(id),
    [id]
  );

  if (loading) return <LoadingState label={`Loading warehouse ${id}...`} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const { warehouse, inventory = [], transfers = [] } = data || {};
  if (!warehouse) {
    return (
      <EmptyState
        title="Warehouse not found"
        message={`No facility matches ID "${id}".`}
        action={
          <Link to="/warehouses">
            <Button variant="secondary" size="sm">Back to Warehouses</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <Link
          to="/warehouses"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-700 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Warehouse Network
        </Link>

        <PageHeader
          title={warehouse.name}
          description={`${warehouse.id} · ${getTierLabel(warehouse.tier)} · ${warehouse.location}`}
          badge={
            <Badge variant={warehouse.status === 'OPERATIONAL' ? 'success' : 'warning'} dot>
              {warehouse.status}
            </Badge>
          }
          actions={
            <Link to={`/inventory?q=${encodeURIComponent(warehouse.shortName || warehouse.name)}`}>
              <Button variant="secondary" size="sm">
                Open in Inventory
              </Button>
            </Link>
          }
        />
      </div>

      {/* Metadata & Utilization */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-5">
          <CardHeader title="Facility Profile" subtitle="Operational details & capacity metrics" />
          <CardBody className="space-y-4">
            <UtilizationBar percent={warehouse.utilizationPct} />

            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <p className="text-slate-500">On-hand Units</p>
                <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                  {formatNumber(warehouse.onHandUnits)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <p className="text-slate-500">Available Units</p>
                <p className="text-lg font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {formatNumber(warehouse.availableUnits)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <p className="text-slate-500">Transferable Surplus</p>
                <p className="text-lg font-semibold text-teal-700 tabular-nums mt-0.5">
                  {formatNumber(warehouse.transferableUnits)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <p className="text-slate-500">Capacity Limit</p>
                <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                  {formatNumber(warehouse.capacity)}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {warehouse.location}
              </p>
              <p className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Manager: <strong className="text-slate-800">{warehouse.manager || '—'}</strong>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Hours: <strong className="text-slate-800">{warehouse.operatingHours || '—'}</strong>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                Reliability Score: <strong className="text-slate-800 tabular-nums">{warehouse.reliabilityScore ?? '—'}%</strong>
              </p>
              {warehouse.contactEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {warehouse.contactEmail}
                </p>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Product-wise stock */}
        <Card className="xl:col-span-7 overflow-hidden">
          <CardHeader
            title="Product-Wise Stock"
            subtitle={`${inventory.length} SKU records stored at this facility`}
          />
          {inventory.length === 0 ? (
            <EmptyState title="No products stocked" message="No inventory records exist for this warehouse." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-left">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Product</th>
                    <th className="px-3 py-2.5 font-medium text-right">On-hand</th>
                    <th className="px-3 py-2.5 font-medium text-right">Available</th>
                    <th className="px-3 py-2.5 font-medium text-right">Transferable</th>
                    <th className="px-3 py-2.5 font-medium text-right">DOI</th>
                    <th className="px-5 py-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inventory.map((item) => {
                    const meta = getStatusMeta(item.status);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="px-5 py-2.5">
                          <p className="font-medium text-slate-900">{item.productName}</p>
                          <p className="text-[11px] font-mono text-slate-400">{item.sku}</p>
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-slate-800">{formatNumber(item.onHand)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-slate-900">{formatNumber(item.availableStock)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums font-medium text-teal-700">{formatNumber(item.transferableStock)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-slate-700 whitespace-nowrap">{formatDOI(item.doi)}</td>
                        <td className="px-5 py-2.5 text-right">
                          <Badge variant={meta.variant} dot>{meta.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Relevant transfer activity */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Transfer Activity"
          subtitle="Incoming and outgoing redistribution requests involving this facility"
          action={
            <Link to="/transfers" className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1">
              All transfers <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />
        {transfers.length === 0 ? (
          <EmptyState title="No transfer activity" message="No transfers currently involve this warehouse." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-left">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Transfer ID</th>
                  <th className="px-3 py-2.5 font-medium">Direction</th>
                  <th className="px-3 py-2.5 font-medium">Product</th>
                  <th className="px-3 py-2.5 font-medium text-right">Quantity</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-5 py-2.5 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transfers.map((trf) => {
                  const direction = trf.sourceWarehouseId === warehouse.id ? 'Outbound' : 'Inbound';
                  const statusMeta = getTransferStatusMeta(trf.status);
                  return (
                    <tr key={trf.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono font-medium text-slate-900">{trf.id}</td>
                      <td className="px-3 py-3">
                        <Badge variant={direction === 'Outbound' ? 'info' : 'teal'}>
                          {direction}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-800">{trf.productName}</td>
                      <td className="px-3 py-3 text-right tabular-nums font-medium text-slate-900">
                        {formatNumber(trf.requiredQuantity)} {trf.unit}
                      </td>
                      <td className="px-3 py-3">
                        <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
                      </td>
                      <td className="px-5 py-3 text-right text-slate-500">{formatRelativeTime(trf.requestDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
