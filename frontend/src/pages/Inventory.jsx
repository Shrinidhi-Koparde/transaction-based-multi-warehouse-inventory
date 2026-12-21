import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, RefreshCw } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useDebounce } from '../hooks/useDebounce';
import { inventoryService } from '../services/inventoryService';
import { formatNumber } from '../utils/formatters';
import {
  Button,
  Card,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
} from '../components/common';
import { InventoryFilters } from '../components/inventory/InventoryFilters';
import { InventoryTable } from '../components/inventory/InventoryTable';
import { ProductDetailDrawer } from '../components/inventory/ProductDetailDrawer';
import { WarehouseStockMatrix } from '../components/inventory/WarehouseStockMatrix';

const PAGE_SIZE = 10;

export default function Inventory() {
  const [searchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [warehouseId, setWarehouseId] = useState('ALL');
  const [tier, setTier] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [sort, setSort] = useState({ key: 'doi', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState(null);

  const debouncedSearch = useDebounce(search, 220);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== search) {
      setSearch(q);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const { data, loading, error, refetch } = useAsyncData(
    () =>
      inventoryService.getInventory({
        search: debouncedSearch,
        warehouseId,
        tier,
        status,
        category,
        sortBy: sort.key,
        sortDir: sort.dir,
      }),
    [debouncedSearch, warehouseId, tier, status, category, sort.key, sort.dir]
  );

  const items = data?.items || [];

  const pagedItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [items, page]);

  const totals = useMemo(
    () => ({
      onHand: items.reduce((s, i) => s + i.onHand, 0),
      available: items.reduce((s, i) => s + i.availableStock, 0),
      transferable: items.reduce((s, i) => s + i.transferableStock, 0),
    }),
    [items]
  );

  const handleSort = (key) => {
    setSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setWarehouseId('ALL');
    setTier('ALL');
    setStatus('ALL');
    setCategory('ALL');
    setPage(1);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Inventory Management"
        description="Track on-hand, reserved, available, protected, and transferable stock with safe DOI calculations."
        actions={
          <>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#0D9488] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#172B4D]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'matrix'
                    ? 'bg-[#0D9488] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#172B4D]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Warehouse View
              </button>
            </div>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
          </>
        }
      />

      <InventoryFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        warehouseId={warehouseId}
        onWarehouseChange={(val) => {
          setWarehouseId(val);
          setPage(1);
        }}
        tier={tier}
        onTierChange={(val) => {
          setTier(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        category={category}
        onCategoryChange={(val) => {
          setCategory(val);
          setPage(1);
        }}
        warehouses={data?.warehouses || []}
        categories={data?.categories || []}
        onReset={resetFilters}
      />

      {/* Quick summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5">
          <span className="text-slate-500">Matched Records</span>
          <p className="text-base font-semibold text-slate-900 tabular-nums mt-0.5">{formatNumber(items.length)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5">
          <span className="text-slate-500">On-hand Total</span>
          <p className="text-base font-semibold text-slate-900 tabular-nums mt-0.5">{formatNumber(totals.onHand)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5">
          <span className="text-slate-500">Available Total</span>
          <p className="text-base font-semibold text-emerald-700 tabular-nums mt-0.5">{formatNumber(totals.available)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5">
          <span className="text-slate-500">Transferable Surplus</span>
          <p className="text-base font-semibold text-teal-700 tabular-nums mt-0.5">{formatNumber(totals.transferable)}</p>
        </div>
      </div>

      {loading ? (
        <Card>
          <LoadingState label="Loading inventory records..." />
        </Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : viewMode === 'table' ? (
        <Card className="overflow-hidden">
          <InventoryTable
            items={pagedItems}
            sort={sort}
            onSort={handleSort}
            onSelectItem={setSelectedItem}
          />
          {items.length > 0 && (
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={items.length}
              onPageChange={setPage}
            />
          )}
        </Card>
      ) : (
        <WarehouseStockMatrix items={items} onSelectItem={setSelectedItem} />
      )}

      <ProductDetailDrawer item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}
