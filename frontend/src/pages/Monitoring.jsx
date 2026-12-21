import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  RefreshCw,
  Search,
  Server,
} from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../context/AuthContext';
import { transferService } from '../services/transferService';
import { formatDateTime, formatNumber } from '../utils/formatters';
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
  StatCard,
} from '../components/common';

const ENGINE_BADGE = {
  ONLINE: { label: 'Online', variant: 'success' },
  DEMO_PREVIEW: { label: 'Demo Preview', variant: 'warning' },
  PENDING_BACKEND: { label: 'Pending Flask Route', variant: 'info' },
  RESTRICTED: { label: 'Permission Restricted', variant: 'warning' },
  DEGRADED: { label: 'Degraded', variant: 'danger' },
};

function getSeverityMeta(severity) {
  switch (severity) {
    case 'CRITICAL':
      return { variant: 'danger', icon: AlertTriangle, color: 'text-rose-600 bg-rose-50' };
    case 'WARNING':
      return { variant: 'warning', icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' };
    case 'SUCCESS':
      return { variant: 'success', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' };
    default:
      return { variant: 'info', icon: Info, color: 'text-sky-600 bg-sky-50' };
  }
}

export default function Monitoring() {
  const { isDemo } = useAuth();
  const [engine, setEngine] = useState('ALL');
  const [severity, setSeverity] = useState('ALL');

  const [lookupId, setLookupId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState(null);
  const [lookupResult, setLookupResult] = useState(null);

  const { data, loading, error, refetch } = useAsyncData(
    () => transferService.getEvents({ engine, severity }),
    [engine, severity]
  );

  const events = data?.items || [];
  const engines = data?.engines || [];
  const summary = data?.monitoringSummary || null;
  const liveTransfers = summary?.transfers || [];

  const handleLookup = async (e) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (!cleaned) return;
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const res = await transferService.monitorTransfer(cleaned);
      setLookupResult(res.item);
    } catch (err) {
      setLookupError(err);
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Operations Monitoring"
        badge={<Badge variant="navy">E4 Telemetry</Badge>}
        description="Monitor E1–E4 engine integration status, live transfer fulfillment, and allocation discrepancies."
        actions={
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
            Refresh Feed
          </Button>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading engine status and monitoring telemetry..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <>
          {/* Engine status cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {engines.map((eng) => {
              const meta = ENGINE_BADGE[eng.status] || { label: eng.status, variant: 'neutral' };
              return (
                <Card key={eng.code}>
                  <CardBody className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                        <Cpu className="h-4 w-4 text-[#0D9488]" />
                        {eng.code}
                      </span>
                      <Badge variant={meta.variant} dot>{meta.label}</Badge>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                      {eng.name}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{eng.description}</p>
                  </CardBody>
                </Card>
              );
            })}
          </section>

          {!isDemo && (
            <>
              {/* Live backend health & summary KPIs */}
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-teal-600" />
                  <span className="font-semibold text-slate-800">Flask Health Probe:</span>
                  <Badge variant={data?.health?.online ? 'success' : 'danger'} dot>
                    {data?.health?.online ? data.health.message : 'Offline / Unreachable'}
                  </Badge>
                </div>
                <span className="font-mono text-[11px] text-slate-500">GET /api/health</span>
              </div>

              {summary && (
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <StatCard
                    label="Total Transfers"
                    value={formatNumber(summary.totalTransfers)}
                    sublabel="All transfers in PostgreSQL"
                    icon={Activity}
                    accent="navy"
                  />
                  <StatCard
                    label="Active Transfers"
                    value={formatNumber(summary.activeTransfers)}
                    sublabel="Not yet marked COMPLETED"
                    icon={Info}
                    accent="info"
                  />
                  <StatCard
                    label="Overdue Transfers"
                    value={formatNumber(summary.overdueTransfers)}
                    sublabel="Past shortage request required_by"
                    icon={AlertTriangle}
                    accent="warning"
                  />
                  <StatCard
                    label="Discrepancy Transfers"
                    value={formatNumber(summary.discrepancyTransfers)}
                    sublabel="Lost, damaged, or missing qty > 0"
                    icon={AlertTriangle}
                    accent="danger"
                    highlight={summary.discrepancyTransfers > 0}
                  />
                </section>
              )}

              {/* Direct Transfer Lookup via GET /api/monitoring/transfers/:id */}
              <Card>
                <CardHeader
                  title="Inspect Transfer by ID"
                  subtitle="Calls GET /api/monitoring/transfers/<transfer_id> (requires transfers.view_status on destination warehouse)"
                />
                <CardBody className="space-y-4">
                  <form onSubmit={handleLookup} className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={lookupId}
                      onChange={(e) => setLookupId(e.target.value)}
                      placeholder="Enter transfer ID (e.g. 1)"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:border-teal-600 focus:outline-none w-56"
                    />
                    <Button type="submit" size="sm" icon={Search} loading={lookupLoading}>
                      Inspect Transfer
                    </Button>
                  </form>

                  {lookupError && <ErrorState error={lookupError} title="Lookup Failed" />}

                  {lookupResult && (
                    <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">
                            Transfer #{lookupResult.transferId}
                          </span>
                          <Badge variant={getTransferStatusMeta(lookupResult.status).variant} dot>
                            {lookupResult.status}
                          </Badge>
                          {lookupResult.overdue && <Badge variant="danger">Overdue</Badge>}
                          {lookupResult.hasDiscrepancy && <Badge variant="warning">Discrepancy</Badge>}
                        </div>
                        <span className="font-semibold text-teal-800 tabular-nums">
                          Progress: {lookupResult.progressPercentage}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                        <div>Allocated: <strong>{formatNumber(lookupResult.quantities.allocated)}</strong></div>
                        <div>Reserved: <strong>{formatNumber(lookupResult.quantities.reserved)}</strong></div>
                        <div>Picked: <strong>{formatNumber(lookupResult.quantities.picked)}</strong></div>
                        <div>Received: <strong>{formatNumber(lookupResult.quantities.received)}</strong></div>
                      </div>
                      {lookupResult.allocations.length > 0 && (
                        <div className="overflow-x-auto bg-white rounded-lg border border-slate-200">
                          <table className="w-full text-[11px]">
                            <thead className="bg-slate-50 text-slate-500 text-left">
                              <tr>
                                <th className="px-3 py-2">Alloc ID</th>
                                <th className="px-3 py-2">Source WH</th>
                                <th className="px-3 py-2">Status</th>
                                <th className="px-3 py-2 text-right">Alloc</th>
                                <th className="px-3 py-2 text-right">Reserved</th>
                                <th className="px-3 py-2 text-right">Picked</th>
                                <th className="px-3 py-2 text-right">Received</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {lookupResult.allocations.map((a) => (
                                <tr key={a.allocationId}>
                                  <td className="px-3 py-2 font-mono font-semibold">#{a.allocationId}</td>
                                  <td className="px-3 py-2">WH #{a.sourceWarehouseId}</td>
                                  <td className="px-3 py-2">{a.status}</td>
                                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(a.allocatedQty)}</td>
                                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(a.reservedQty)}</td>
                                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(a.pickedQty)}</td>
                                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(a.receivedQty)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </CardBody>
              </Card>

              {/* Live summary transfer table */}
              <Card className="overflow-hidden">
                <CardHeader
                  title="Monitored Transfers"
                  subtitle={
                    data?.monitoringError
                      ? `GET /api/monitoring/summary returned ${data.monitoringError.status || 'ERR'}`
                      : `${liveTransfers.length} transfer record${liveTransfers.length === 1 ? '' : 's'} from PostgreSQL`
                  }
                />
                {data?.monitoringError ? (
                  <div className="p-5">
                    <ErrorState error={data.monitoringError} onRetry={refetch} />
                  </div>
                ) : liveTransfers.length === 0 ? (
                  <EmptyState
                    title="No transfers in database"
                    message="PostgreSQL returned zero transfers from /api/monitoring/summary."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                        <tr>
                          <th className="px-5 py-3 font-medium">Transfer ID</th>
                          <th className="px-3 py-3 font-medium">Status</th>
                          <th className="px-3 py-3 font-medium text-right">Allocations</th>
                          <th className="px-3 py-3 font-medium text-right">Allocated</th>
                          <th className="px-3 py-3 font-medium text-right">Reserved</th>
                          <th className="px-3 py-3 font-medium text-right">Picked</th>
                          <th className="px-3 py-3 font-medium text-right">Received</th>
                          <th className="px-3 py-3 font-medium text-right">Progress</th>
                          <th className="px-5 py-3 font-medium">Updated</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {liveTransfers.map((trf) => {
                          const meta = getTransferStatusMeta(trf.status);
                          return (
                            <tr key={trf.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3 font-mono font-semibold text-slate-900">#{trf.transferId}</td>
                              <td className="px-3 py-3">
                                <Badge variant={meta.variant} dot>{trf.status}</Badge>
                              </td>
                              <td className="px-3 py-3 text-right tabular-nums">{trf.allocationCount}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities.allocated)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities.reserved)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities.picked)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(trf.quantities.received)}</td>
                              <td className="px-3 py-3 text-right tabular-nums font-semibold text-teal-700">
                                {trf.progressPercentage}%
                              </td>
                              <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                                {trf.updatedAt ? formatDateTime(trf.updatedAt) : '—'}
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

          {isDemo && (
            <>
              {/* Filter bar */}
              <div className="flex flex-wrap items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
                <Activity className="h-4 w-4 text-teal-600" />
                <span className="text-xs font-semibold text-slate-700 mr-auto">Operational Event Stream</span>

                <select
                  value={engine}
                  onChange={(e) => setEngine(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                  aria-label="Filter by engine"
                >
                  <option value="ALL">All Engines</option>
                  <option value="E1">E1 · Risk</option>
                  <option value="E2">E2 · Source/Route</option>
                  <option value="E3">E3 · Transaction</option>
                  <option value="E4">E4 · Workflow</option>
                </select>

                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                  aria-label="Filter by severity"
                >
                  <option value="ALL">All Severities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="WARNING">Warning</option>
                  <option value="SUCCESS">Success</option>
                  <option value="INFO">Info</option>
                </select>
              </div>

              <Card className="overflow-hidden">
                <CardHeader
                  title="System Events"
                  subtitle={`${events.length} recorded event${events.length === 1 ? '' : 's'}`}
                />
                {events.length === 0 ? (
                  <EmptyState title="No events match filters" message="Try broadening engine or severity filters." />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {events.map((evt) => {
                      const meta = getSeverityMeta(evt.severity);
                      const Icon = meta.icon;
                      return (
                        <li key={evt.id} className="px-5 py-4 flex items-start gap-3 hover:bg-slate-50/70">
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-xs font-semibold text-slate-900">{evt.title}</p>
                              <Badge variant="neutral">{evt.engine}</Badge>
                              <Badge variant={meta.variant}>{evt.severity}</Badge>
                              {evt.relatedId && (
                                <span className="text-[11px] font-mono text-slate-400">{evt.relatedId}</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-1">{evt.message}</p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              Actor: {evt.actor} · {formatDateTime(evt.timestamp)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
