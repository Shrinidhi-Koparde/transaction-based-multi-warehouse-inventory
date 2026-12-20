import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, CardBody, CardHeader, EmptyState } from '../common';
import { formatNumber, getTierShortLabel } from '../../utils/formatters';

export function WarehousePerformanceCard({ warehouses = [] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader
        title="Warehouse Performance"
        subtitle="Utilization, available stock, and operational status across tiers"
        action={
          <Link to="/warehouses" className="text-xs font-medium text-teal-700 hover:text-teal-800">
            View all →
          </Link>
        }
      />
      <CardBody className="flex-1 space-y-4">
        {warehouses.length === 0 ? (
          <EmptyState title="No warehouses found" message="Warehouse metrics will appear once data loads." />
        ) : (
          <>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={warehouses} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis
                    unit="%"
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <Tooltip
                    formatter={(val) => [`${val}%`, 'Capacity Utilization']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="utilizationPct" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 text-left">
                    <th className="py-2 font-medium">Warehouse</th>
                    <th className="py-2 font-medium">Tier</th>
                    <th className="py-2 font-medium text-right">Available</th>
                    <th className="py-2 font-medium text-right">Capacity</th>
                    <th className="py-2 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {warehouses.map((wh) => (
                    <tr key={wh.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2 pr-2 font-medium text-slate-900">
                        <Link to={`/warehouses/${wh.id}`} className="hover:text-teal-700">
                          {wh.name}
                        </Link>
                      </td>
                      <td className="py-2 pr-2 text-slate-500">{getTierShortLabel(wh.tier)}</td>
                      <td className="py-2 pr-2 text-right tabular-nums text-slate-900 font-medium">
                        {formatNumber(wh.available)}
                      </td>
                      <td className="py-2 pr-2 text-right tabular-nums text-slate-500">
                        {formatNumber(wh.capacity)}
                      </td>
                      <td className="py-2 text-right">
                        <Badge
                          variant={wh.status === 'OPERATIONAL' ? 'success' : 'warning'}
                          dot
                        >
                          {wh.status === 'OPERATIONAL' ? 'Active' : wh.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
