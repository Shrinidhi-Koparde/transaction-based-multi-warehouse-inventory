import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Award, Ban, CheckCircle2, Play, Route as RouteIcon } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { inventoryService } from '../services/inventoryService';
import { warehouseService } from '../services/warehouseService';
import { recommendationService } from '../services/recommendationService';
import { transferService } from '../services/transferService';
import { formatDistance, formatNumber, getTierShortLabel } from '../utils/formatters';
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
import { ScoreBreakdownBar } from '../components/recommendations/ScoreBreakdownBar';
import { DijkstraRouteVisualizer } from '../components/recommendations/DijkstraRouteVisualizer';

export default function Recommendations() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, can } = useAuth();
  const { addToast } = useToast();

  const transferId = searchParams.get('transferId');
  const { data: productsRes } = useAsyncData(() => inventoryService.getProducts(), []);
  const { data: warehousesRes } = useAsyncData(() => warehouseService.getWarehouses(), []);

  const products = productsRes?.items || [];
  const warehouses = warehousesRes?.items || [];

  const [productId, setProductId] = useState(searchParams.get('productId') || '');
  const [destinationWarehouseId, setDestinationWarehouseId] = useState(searchParams.get('dest') || '');
  const [requiredQuantity, setRequiredQuantity] = useState(searchParams.get('qty') || '100');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectingId, setSelectingId] = useState(null);

  useEffect(() => {
    if (!productId && products.length > 0) setProductId(products[0].id);
    if (!destinationWarehouseId && warehouses.length > 0) {
      setDestinationWarehouseId(warehouses.find((w) => w.tier === 1)?.id || warehouses[0].id);
    }
  }, [products, warehouses, productId, destinationWarehouseId]);

  const runEvaluation = async (overrideParams) => {
    const pid = overrideParams?.productId || productId;
    const dest = overrideParams?.destinationWarehouseId || destinationWarehouseId;
    const qty = Number(overrideParams?.requiredQuantity ?? requiredQuantity);

    if (!pid || !dest || !Number.isFinite(qty) || qty <= 0) {
      addToast({ type: 'warning', title: 'Invalid inputs', message: 'Select product, destination, and quantity > 0.' });
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await recommendationService.getRecommendations({
        productId: pid,
        destinationWarehouseId: dest,
        requiredQuantity: qty,
        transferId,
      });
      setResult(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId && destinationWarehouseId && requiredQuantity && !result && !loading) {
      runEvaluation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, destinationWarehouseId]);

  const handleSelectSource = async (source) => {
    if (transferId) {
      setSelectingId(source.warehouseId);
      try {
        await transferService.selectSource(transferId, { sourceWarehouseId: source.warehouseId }, user);
        addToast({
          type: 'success',
          title: 'Source attached & sent to Approvals',
          message: `${source.shortName} assigned to ${transferId}.`,
        });
        navigate('/approvals');
      } catch (err) {
        addToast({ type: 'error', title: 'Unable to attach source', message: err?.message });
      } finally {
        setSelectingId(null);
      }
      return;
    }

    // No transferId — create transfer request and immediately link source
    setSelectingId(source.warehouseId);
    try {
      const created = await transferService.createTransfer(
        {
          productId,
          destinationWarehouseId,
          requiredQuantity: Number(requiredQuantity),
          urgency: 'HIGH',
          reason: `Initiated from E2 recommendation ranking (${source.weightedScore} score).`,
        },
        user
      );
      await transferService.selectSource(created.item.id, { sourceWarehouseId: source.warehouseId }, user);
      addToast({
        type: 'success',
        title: created.isDemo ? 'Transfer submitted for approval (Demo)' : 'Transfer sent for approval',
        message: `${created.item.id} queued with ${source.shortName}.`,
      });
      navigate('/approvals');
    } catch (err) {
      addToast({ type: 'error', title: 'Unable to initiate transfer', message: err?.message });
    } finally {
      setSelectingId(null);
    }
  };

  const eligible = result?.eligible || [];
  const excluded = result?.excluded || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Source Recommendations"
        badge={<Badge variant="teal">E2 Engine</Badge>}
        description="Weighted source scoring (Availability 40% · Distance 25% · Capacity 20% · Reliability 15%) separated from Dijkstra shortest-path route calculation."
      />

      {/* Parameters Card */}
      <Card>
        <CardHeader
          title="Evaluation Parameters"
          subtitle={transferId ? `Evaluating eligible source warehouses for ${transferId}` : 'Select product, destination hub, and required quantity'}
        />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">Product</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">Destination Warehouse</label>
              <select
                value={destinationWarehouseId}
                onChange={(e) => setDestinationWarehouseId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({getTierShortLabel(w.tier)})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Required Qty</label>
              <input
                type="number"
                min="1"
                value={requiredQuantity}
                onChange={(e) => setRequiredQuantity(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <Button
                variant="primary"
                className="w-full"
                icon={Play}
                loading={loading}
                onClick={() => runEvaluation()}
              >
                Rank Sources
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <Card><LoadingState label="Computing E2 weighted scores and Dijkstra routes..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={() => runEvaluation()} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Eligible Ranked Sources */}
          <div className="xl:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Eligible Source Warehouses ({eligible.length})
              </h2>
              <span className="text-[11px] text-slate-500">
                Formula: 0.40×A + 0.25×D + 0.20×C + 0.15×R
              </span>
            </div>

            {eligible.length === 0 ? (
              <Card>
                <EmptyState
                  icon={RouteIcon}
                  title="No eligible sources meet safety constraints"
                  message="All candidate warehouses were excluded due to insufficient transferable stock or operational status."
                />
              </Card>
            ) : (
              eligible.map((src) => {
                const isTop = src.rank === 1;
                return (
                  <Card
                    key={src.warehouseId}
                    className={isTop ? 'border-teal-300 ring-1 ring-teal-100' : ''}
                  >
                    <CardBody className="space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`h-9 w-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                              isTop ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            #{src.rank}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-slate-900">
                                {src.warehouseName}
                              </h3>
                              {isTop ? (
                                <Badge variant="teal">
                                  <Award className="h-3 w-3" /> Recommended
                                </Badge>
                              ) : (
                                <Badge variant="success">Eligible</Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {src.warehouseId} · {getTierShortLabel(src.tier)} · {src.location}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs">
                          <div className="text-right">
                            <p className="text-slate-400 text-[10px] uppercase">Transferable</p>
                            <p className="font-semibold text-teal-700 tabular-nums">
                              {formatNumber(src.transferableStock)} units
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-slate-400 text-[10px] uppercase">Distance</p>
                            <p className="font-semibold text-slate-900 tabular-nums">
                              {formatDistance(src.distanceKm)}
                            </p>
                          </div>
                          {can('CREATE_TRANSFER') && (
                            <Button
                              variant={isTop ? 'primary' : 'secondary'}
                              size="sm"
                              icon={CheckCircle2}
                              loading={selectingId === src.warehouseId}
                              onClick={() => handleSelectSource(src)}
                            >
                              {transferId ? 'Attach & Submit' : 'Send to Approval'}
                            </Button>
                          )}
                        </div>
                      </div>

                      <ScoreBreakdownBar
                        componentScores={src.componentScores}
                        contributions={src.contributions}
                        totalScore={src.weightedScore}
                      />

                      <DijkstraRouteVisualizer route={src.route} />
                    </CardBody>
                  </Card>
                );
              })
            )}
          </div>

          {/* Excluded Warehouses */}
          <div className="xl:col-span-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Excluded Warehouses ({excluded.length})
            </h2>
            <Card>
              <CardBody className="p-0">
                {excluded.length === 0 ? (
                  <EmptyState
                    title="No warehouses excluded"
                    message="All warehouses carrying this SKU passed protected-stock checks."
                  />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {excluded.map((ex) => (
                      <li key={ex.warehouseId} className="p-4 flex items-start gap-2.5 text-xs">
                        <Ban className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">{ex.warehouseName}</p>
                          <p className="text-[11px] font-mono text-slate-400">
                            {ex.warehouseId} · Transferable: {formatNumber(ex.transferableStock)}
                          </p>
                          <p className="text-slate-600 mt-1 leading-relaxed">{ex.reason}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
