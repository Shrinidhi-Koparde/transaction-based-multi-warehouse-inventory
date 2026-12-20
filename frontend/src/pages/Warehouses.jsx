import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { warehouseService } from '../services/warehouseService';
import { formatNumber } from '../utils/formatters';
import { Button, ErrorState, LoadingState, PageHeader, SearchInput, StatCard } from '../components/common';
import { WarehouseCard } from '../components/warehouse/WarehouseCard';
import { Building2, Layers, PackageCheck, ShieldAlert } from 'lucide-react';

const TIER_SECTIONS = [
  {
    tier: 3,
    title: 'Tier 3 — Karnataka Regional Warehouse – Bengaluru',
    subtitle: 'Primary regional reserve and bulk redistribution anchor.',
  },
  {
    tier: 2,
    title: 'Tier 2 — Mother Warehouses',
    subtitle: 'Intermediate zone hubs feeding downstream dark stores.',
  },
  {
    tier: 1,
    title: 'Tier 1 — Dark Stores',
    subtitle: 'Hyperlocal micro-fulfillment stores serving quick-commerce demand.',
  },
];

export default function Warehouses() {
  const [search, setSearch] = useState('');
  const { data, loading, error, refetch } = useAsyncData(() => warehouseService.getWarehouses(), []);

  if (loading) return <LoadingState label="Loading warehouse network..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const allWarehouses = data?.items || [];
  const filtered = allWarehouses.filter((w) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      w.id.toLowerCase().includes(q) ||
      w.name.toLowerCase().includes(q) ||
      w.location.toLowerCase().includes(q)
    );
  });

  const totalCapacity = allWarehouses.reduce((s, w) => s + w.capacity, 0);
  const totalAvailable = allWarehouses.reduce((s, w) => s + w.availableUnits, 0);
  const operationalCount = allWarehouses.filter((w) => w.status === 'OPERATIONAL').length;
  const totalCritical = allWarehouses.reduce((s, w) => s + (w.criticalCount || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Warehouse Management"
        description="Three-tier quick-commerce storage hierarchy across Bengaluru regional, mother, and dark store hubs."
        actions={
          <>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search warehouse or location..."
              className="w-60"
            />
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active Facilities"
          value={`${operationalCount} / ${allWarehouses.length}`}
          sublabel="Operational status across tiers"
          icon={Building2}
          accent="navy"
        />
        <StatCard
          label="Total Network Capacity"
          value={formatNumber(totalCapacity)}
          sublabel="Aggregate storage units"
          icon={Layers}
          accent="teal"
        />
        <StatCard
          label="Available Stock"
          value={formatNumber(totalAvailable)}
          sublabel="Unreserved units ready for orders"
          icon={PackageCheck}
          accent="success"
        />
        <StatCard
          label="Critical SKU Alerts"
          value={formatNumber(totalCritical)}
          sublabel="Across all facilities"
          icon={ShieldAlert}
          accent="danger"
          highlight={totalCritical > 0}
        />
      </div>

      {TIER_SECTIONS.map((section) => {
        const tierItems = filtered.filter((w) => Number(w.tier) === section.tier);
        if (tierItems.length === 0) return null;
        return (
          <section key={section.tier} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{section.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{section.subtitle}</p>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {tierItems.length} {tierItems.length === 1 ? 'facility' : 'facilities'}
              </span>
            </div>
            <div
              className={`grid gap-4 ${
                section.tier === 3
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
              }`}
            >
              {tierItems.map((wh) => (
                <WarehouseCard key={wh.id} warehouse={wh} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
