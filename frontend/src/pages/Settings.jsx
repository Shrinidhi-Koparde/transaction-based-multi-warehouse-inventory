import { Database, Scale, ShieldCheck, UserCheck } from 'lucide-react';
import { ENV, isDemoMode } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { PERMISSIONS, ROLE_META, ROLES } from '../utils/roles';
import { SOURCE_WEIGHTS } from '../utils/sourceScoring';
import { Badge, Card, CardBody, CardHeader, PageHeader } from '../components/common';

const MATRIX_ROWS = [
  { key: 'VIEW_DASHBOARD', label: 'Dashboard' },
  { key: 'VIEW_INVENTORY', label: 'Inventory Management' },
  { key: 'CREATE_TRANSFER', label: 'Create Transfer Requests' },
  { key: 'APPROVE_TRANSFERS', label: 'Approve / Reject Transfers' },
  { key: 'RESERVE_STOCK', label: 'Trigger E3 Stock Reservation' },
  { key: 'UPDATE_SHIPMENT', label: 'Dispatch / Transit / Receive' },
  { key: 'VIEW_REPORTS', label: 'Reports & Analytics' },
  { key: 'MANAGE_USERS', label: 'User & Role Management' },
];

export default function Settings() {
  const { user, isDemo, switchDemoRole } = useAuth();
  const roles = Object.values(ROLES);

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Platform Settings"
        description="API connection configuration, E2 scoring weights reference, and RBAC permission matrix."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Backend connection config */}
        <Card>
          <CardHeader
            title="Backend Integration Configuration"
            subtitle="Configured via Vite environment variables (.env)"
          />
          <CardBody className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-slate-400" />
                Active Data Mode
              </span>
              <Badge variant={isDemoMode() ? 'warning' : 'success'} dot>
                {isDemoMode() ? 'Demo Data Mode' : 'Live Flask API'}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">VITE_API_BASE_URL</span>
              <span className="font-mono text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                {ENV.API_BASE_URL}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">Request Timeout</span>
              <span className="font-mono text-slate-900 tabular-nums">{ENV.API_TIMEOUT_MS} ms</span>
            </div>
            <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
              To connect your existing Flask backend, copy <code className="font-mono">.env.example</code> to{' '}
              <code className="font-mono">.env</code>, set <code className="font-mono">VITE_DATA_MODE=api</code>,
              and verify routes against <code className="font-mono">frontend/API_CONTRACT.md</code>.
            </p>
          </CardBody>
        </Card>

        {/* E2 Weight Reference */}
        <Card>
          <CardHeader
            title="E2 Weighted Scoring Reference"
            subtitle="Normalized factor weights used separately from Dijkstra routing"
          />
          <CardBody className="space-y-3">
            {[
              { label: 'Availability (Transferable surplus)', value: SOURCE_WEIGHTS.availability, color: 'bg-teal-600' },
              { label: 'Distance (Road proximity score)', value: SOURCE_WEIGHTS.distance, color: 'bg-sky-600' },
              { label: 'Capacity (Spare hub utilization)', value: SOURCE_WEIGHTS.capacity, color: 'bg-emerald-600' },
              { label: 'Reliability (Fulfillment reliability)', value: SOURCE_WEIGHTS.reliability, color: 'bg-slate-600' },
            ].map((w) => (
              <div key={w.label} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <Scale className="h-3 w-3 text-slate-400" />
                    {w.label}
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {(w.value * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${w.color}`} style={{ width: `${w.value * 100}%` }} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Demo Role Switcher */}
      {isDemo && (
        <Card>
          <CardHeader
            title="Demo Role Preview Switcher"
            subtitle="Test role-based sidebar navigation and action visibility without leaving Demo Mode."
          />
          <CardBody className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {roles.map((role) => {
              const meta = ROLE_META[role];
              const active = user?.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => switchDemoRole(role)}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-200'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{meta.label}</span>
                    {active && <UserCheck className="h-4 w-4 text-teal-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">{meta.description}</p>
                </button>
              );
            })}
          </CardBody>
        </Card>
      )}

      {/* Role Permission Matrix */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Role-Based Access Matrix"
          subtitle="Frontend UX visibility guide — server-side Flask authorization remains mandatory."
          action={<ShieldCheck className="h-4 w-4 text-teal-600" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Capability</th>
                {roles.map((role) => (
                  <th key={role} className="px-3 py-3 text-center font-medium whitespace-nowrap">
                    {ROLE_META[role].shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MATRIX_ROWS.map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/60">
                  <td className="px-5 py-2.5 font-medium text-slate-800 whitespace-nowrap">{row.label}</td>
                  {roles.map((role) => {
                    const allowed = (PERMISSIONS[row.key] || []).includes(role);
                    return (
                      <td key={role} className="px-3 py-2.5 text-center">
                        {allowed ? (
                          <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal-600" title="Allowed" />
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
