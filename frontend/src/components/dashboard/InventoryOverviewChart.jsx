import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card, CardBody, CardHeader, EmptyState } from '../common';
import { formatNumber } from '../../utils/formatters';

export function InventoryOverviewChart({ distribution = [], totalAvailable = 0, totalReserved = 0 }) {
  const hasData = distribution.some((d) => d.value > 0);
  const totalSkuRecords = distribution.reduce((s, d) => s + d.value, 0);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader
        title="Inventory Overview"
        subtitle="Stock availability & E1 risk distribution across warehouse-SKU records"
      />
      <CardBody className="flex-1 flex flex-col justify-between gap-4">
        {!hasData ? (
          <EmptyState title="No inventory data" message="No stock records are available to visualize." />
        ) : (
          <>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distribution.filter((d) => d.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {distribution
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.key} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} SKU-WH records`, name]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {distribution.map((item) => {
                const pct = totalSkuRecords > 0 ? ((item.value / totalSkuRecords) * 100).toFixed(0) : 0;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5 text-xs"
                  >
                    <span className="flex items-center gap-1.5 text-slate-600 truncate">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums ml-1">
                      {item.value}
                      <span className="text-[10px] text-slate-400 font-normal ml-0.5">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <p className="text-slate-500">Total Available</p>
                <p className="text-sm font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {formatNumber(totalAvailable)} units
                </p>
              </div>
              <div>
                <p className="text-slate-500">Currently Reserved</p>
                <p className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                  {formatNumber(totalReserved)} units
                </p>
              </div>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
