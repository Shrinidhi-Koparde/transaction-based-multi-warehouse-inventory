import { ArrowDown, ArrowUp, ArrowUpDown, Eye } from 'lucide-react';
import { Badge, EmptyState } from '../common';
import { formatDOI, formatNumber, getTierShortLabel } from '../../utils/formatters';
import { getStatusMeta } from '../../utils/inventoryMath';

function SortHeader({ label, sortKey, currentSort, onSort, align = 'left' }) {
  const active = currentSort.key === sortKey;
  const Icon = active ? (currentSort.dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th className={`px-3 py-3 font-medium whitespace-nowrap ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer ${
          active ? 'text-teal-700 font-semibold' : 'text-slate-500'
        }`}
      >
        {label}
        <Icon className="h-3 w-3 shrink-0" />
      </button>
    </th>
  );
}

export function InventoryTable({ items = [], sort, onSort, onSelectItem }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No matching inventory records"
        message="Try adjusting your search query or filter selections."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500">
          <tr>
            <SortHeader label="Product / ID" sortKey="productName" currentSort={sort} onSort={onSort} />
            <SortHeader label="Warehouse" sortKey="warehouseName" currentSort={sort} onSort={onSort} />
            <SortHeader label="On-hand" sortKey="onHand" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="Reserved" sortKey="reserved" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="Available" sortKey="availableStock" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="Safety" sortKey="safetyStock" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="ADD" sortKey="averageDailyDemand" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="DOI" sortKey="doi" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="Transferable" sortKey="transferableStock" currentSort={sort} onSort={onSort} align="right" />
            <SortHeader label="Status" sortKey="status" currentSort={sort} onSort={onSort} />
            <th className="px-4 py-3 font-medium text-right text-slate-500">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => {
            const meta = getStatusMeta(item.status);
            return (
              <tr
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="hover:bg-slate-50/90 transition-colors cursor-pointer"
              >
                <td className="px-3 py-3">
                  <p className="font-semibold text-slate-900 whitespace-nowrap">{item.productName}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {item.productId} · {item.sku}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <p className="font-medium text-slate-800 whitespace-nowrap">
                    {item.warehouseShortName || item.warehouseName}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {getTierShortLabel(item.tier)} · {item.warehouseId}
                  </p>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-800 font-medium">
                  {formatNumber(item.onHand)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-500">
                  {formatNumber(item.reserved)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-semibold text-slate-900">
                  {formatNumber(item.availableStock)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-500">
                  {formatNumber(item.safetyStock)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                  {item.hasValidAdd ? formatNumber(item.averageDailyDemand) : <span className="text-slate-400">—</span>}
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
                <td className="px-3 py-3 text-right tabular-nums font-medium text-teal-700">
                  {formatNumber(item.transferableStock)}
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <Badge variant={meta.variant} dot>
                    {meta.label}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectItem(item);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Eye className="h-3 w-3" />
                    Details
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
