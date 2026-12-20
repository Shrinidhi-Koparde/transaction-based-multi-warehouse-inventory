import { Link } from 'react-router-dom';
import { Badge, Card, CardHeader, EmptyState } from '../common';
import { formatDOI, formatNumber, getTierLabel } from '../../utils/formatters';
import { getStatusMeta } from '../../utils/inventoryMath';

export function WarehouseStockMatrix({ items = [], onSelectItem }) {
  if (items.length === 0) {
    return (
      <Card>
        <EmptyState
          title="No warehouse stock to display"
          message="Adjust your filters to view warehouse-wise stock groupings."
        />
      </Card>
    );
  }

  const grouped = items.reduce((acc, item) => {
    if (!acc[item.warehouseId]) {
      acc[item.warehouseId] = {
        warehouseId: item.warehouseId,
        warehouseName: item.warehouseName,
        tier: item.tier,
        records: [],
      };
    }
    acc[item.warehouseId].records.push(item);
    return acc;
  }, {});

  const groups = Object.values(grouped).sort((a, b) => b.tier - a.tier);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {groups.map((group) => {
        const totalAvail = group.records.reduce((s, r) => s + r.availableStock, 0);
        const totalTrans = group.records.reduce((s, r) => s + r.transferableStock, 0);
        return (
          <Card key={group.warehouseId} className="overflow-hidden flex flex-col">
            <CardHeader
              title={group.warehouseName}
              subtitle={`${getTierLabel(group.tier)} · ${group.records.length} SKUs · ${formatNumber(totalAvail)} available · ${formatNumber(totalTrans)} transferable`}
              action={
                <Link
                  to={`/warehouses/${group.warehouseId}`}
                  className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
                >
                  Open hub →
                </Link>
              }
            />
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {group.records.map((rec) => {
                const meta = getStatusMeta(rec.status);
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => onSelectItem(rec)}
                    className="w-full px-5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-900 truncate">{rec.productName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        Avail: {formatNumber(rec.availableStock)} · DOI: {formatDOI(rec.doi)}
                      </p>
                    </div>
                    <Badge variant={meta.variant} dot>
                      {meta.label}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
