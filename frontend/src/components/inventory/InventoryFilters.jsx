import { FilterX } from 'lucide-react';
import { Button, SearchInput } from '../common';
import { INVENTORY_STATUS } from '../../utils/inventoryMath';

export function InventoryFilters({
  search,
  onSearchChange,
  warehouseId,
  onWarehouseChange,
  tier,
  onTierChange,
  status,
  onStatusChange,
  category,
  onCategoryChange,
  warehouses = [],
  categories = [],
  onReset,
}) {
  const hasActiveFilter =
    Boolean(search) ||
    warehouseId !== 'ALL' ||
    tier !== 'ALL' ||
    status !== 'ALL' ||
    category !== 'ALL';

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="sm:col-span-2 lg:col-span-4">
          <SearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Search product name, SKU, ID, or warehouse..."
          />
        </div>

        <select
          value={warehouseId}
          onChange={(e) => onWarehouseChange(e.target.value)}
          className="lg:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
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
          value={tier}
          onChange={(e) => onTierChange(e.target.value)}
          className="lg:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          aria-label="Filter by tier"
        >
          <option value="ALL">All Tiers</option>
          <option value="3">Tier 3 · Regional</option>
          <option value="2">Tier 2 · Mother Hub</option>
          <option value="1">Tier 1 · Dark Store</option>
        </select>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="lg:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value={INVENTORY_STATUS.CRITICAL}>Critical</option>
          <option value={INVENTORY_STATUS.LOW}>Low Stock</option>
          <option value={INVENTORY_STATUS.HEALTHY}>Healthy</option>
          <option value={INVENTORY_STATUS.OVERSTOCK}>Overstock</option>
          <option value={INVENTORY_STATUS.NO_DEMAND}>No Demand (ADD = 0)</option>
        </select>

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="lg:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          aria-label="Filter by category"
        >
          <option value="ALL">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilter && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex justify-end">
          <Button variant="ghost" size="sm" icon={FilterX} onClick={onReset}>
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}
