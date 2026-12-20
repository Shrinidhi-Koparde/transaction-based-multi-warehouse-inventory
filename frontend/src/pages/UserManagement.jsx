import { useState } from 'react';
import { Plus, RefreshCw, Shield } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { ROLE_META, ROLES } from '../utils/roles';
import { formatRelativeTime } from '../utils/formatters';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
} from '../components/common';

export default function UserManagement() {
  const { addToast } = useToast();
  const { data, loading, error, refetch } = useAsyncData(() => userService.getUsers(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: ROLES.WAREHOUSE_OPERATOR, phone: '' });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const users = data?.items || [];

  const handleCreate = async () => {
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Full name is required.');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      const res = await userService.createUser(form);
      addToast({
        type: 'success',
        title: res.isDemo ? 'User added (Demo Mode)' : 'User account created',
        message: `${res.item.name} assigned role ${ROLE_META[res.item.role]?.label}.`,
      });
      setModalOpen(false);
      setForm({ name: '', email: '', role: ROLES.WAREHOUSE_OPERATOR, phone: '' });
      await refetch();
    } catch (err) {
      setFormError(err?.message || 'Unable to create user.');
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (targetUser) => {
    const nextStatus = targetUser.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await userService.updateUser(targetUser.id, { status: nextStatus });
      addToast({
        type: 'info',
        title: 'User status updated',
        message: `${targetUser.name} is now ${nextStatus}.`,
      });
      await refetch();
    } catch (err) {
      addToast({ type: 'error', title: 'Update failed', message: err?.message });
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="User Management"
        badge={<Badge variant="teal"><Shield className="h-3 w-3" /> Admin Only</Badge>}
        description="Manage operator accounts, RBAC role assignments, and warehouse scopes."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refetch}>
              Refresh
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
              Add User
            </Button>
          </>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading user directory..." /></Card>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : users.length === 0 ? (
        <Card><EmptyState title="No users found" /></Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader title="Authorized Accounts" subtitle={`${users.length} registered operators`} />
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Assigned Scope</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Last Active</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const roleMeta = ROLE_META[u.role] || { label: u.role, badgeVariant: 'neutral' };
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-[11px] text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant={roleMeta.badgeVariant}>{roleMeta.label}</Badge>
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {u.assignedWarehouseIds?.length
                          ? u.assignedWarehouseIds.join(', ')
                          : 'All / Global'}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant={u.status === 'ACTIVE' ? 'success' : 'neutral'} dot>
                          {u.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-slate-500 whitespace-nowrap">
                        {formatRelativeTime(u.lastActive)}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleStatus(u)}
                        >
                          {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Operator Account"
        subtitle="Assign a role aligned with backend RBAC policies."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" loading={busy} onClick={handleCreate}>Create User</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Role *</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              {Object.values(ROLES).map((r) => (
                <option key={r} value={r}>{ROLE_META[r].label}</option>
              ))}
            </select>
          </div>
          {formError && (
            <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              {formError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
