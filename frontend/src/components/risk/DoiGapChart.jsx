import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader, EmptyState } from '../common';

export function DoiGapChart({ items = [] }) {
  const atRisk = items
    .filter((i) => i.status === 'CRITICAL' || i.status === 'LOW')
    .slice(0, 8)
    .map((i) => ({
      name: `${i.sku} · ${i.warehouseId.replace('DS-BLR-', 'DS').replace('WH-', '')}`,
      Available: i.availableStock,
      Protected: i.protectedStock,
    }));

  return (
    <Card>
      <CardHeader
        title="Available vs Protected Stock (At-Risk SKUs)"
        subtitle="E1 comparison highlighting buffer shortfalls requiring replenishment"
      />
      <CardBody>
        {atRisk.length === 0 ? (
          <EmptyState
            title="No shortfalls detected"
            message="All filtered SKUs meet or exceed their protected stock buffers."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={atRisk} margin={{ top: 8, right: 12, left: -12, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="Available" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Protected" fill="#dc2626" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
